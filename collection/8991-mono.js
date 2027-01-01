window.pixelBatch("8991-mono",[
function(){
const daily_umbrella_red_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, t, ex, ey, r) : fn);
      }
    }
  }

  function drawDrop(cx, cy, r, falling) {
    paintLayer(() => {
      for (let y = Math.floor(cy - r * 1.6); y <= Math.ceil(cy + r + 1); y++) {
        for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
          const dy = y - cy;
          const dx = x - cx;
          let inside = false;
          if (dy >= 0) inside = dx * dx + dy * dy <= r * r;
          else {
            const p = -dy / (r * (falling ? 1.55 : 1.15));
            if (p <= 1) inside = Math.abs(dx) <= r * Math.pow(1 - p, 0.72);
          }
          if (inside) {
            if (dx < 0 && dy < 0.5) dot(x, y, 1);
            else dot(x, y, ink(clamp(0.18 + (dx / r) * 0.25 + (dy / r) * 0.25, 0, 0.75), x, y));
          }
        }
      }
      dot(Math.round(cx - r * 0.3), Math.round(cy - r * 0.15), 1);
    }, 1);
  }

  function drawUmbrella(t) {
    const phase = (t / 36) * Math.PI * 2;
    const tilt = Math.sin(phase) * 0.065;
    const pivX = 78, pivY = 82;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const xf = (x, y) => [pivX + (x - pivX) * ca - (y - pivY) * sa, pivY + (x - pivX) * sa + (y - pivY) * ca];

    // Slim metal shaft & cute J-curved handle underneath canopy
    paintLayer(() => {
      const s0 = xf(78, 72), s1 = xf(78, 122);
      cap(s0[0], s0[1], s1[0], s1[1], 2.6, 2.6, (x, y, tt, ex) => ex < 0 ? 1 : ink(0.65, x, y));
      // J-hook curved handle
      for (let a = Math.PI; a >= 0; a -= 0.06) {
        const p = xf(88 + Math.cos(a) * 10, 124 + Math.sin(a) * 11);
        oval(p[0], p[1], 4.2, 4.2, (x, y, u, v) => {
          let d = 0.52 + u * 0.22 + v * 0.24;
          if (u < -0.35 && v < -0.35) return 1;
          return ink(clamp(d, 0.1, 0.92), x, y);
        });
      }
      // Small tip cap on hook end
      const hEnd = xf(98, 121);
      oval(hEnd[0], hEnd[1], 4.0, 3.0, 2);
    }, 2);

    // Dark recessed underside interior of open umbrella canopy
    paintLayer(() => {
      const c = xf(78, 81);
      for (let y = Math.floor(c[1] - 12); y <= Math.ceil(c[1] + 18); y++) {
        for (let x = Math.floor(c[0] - 59); x <= Math.ceil(c[0] + 59); x++) {
          const dx = x - c[0], dy = y - c[1];
          const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca;
          const u = lx / 56;
          if (Math.abs(u) <= 1 && ly >= -6 && ly <= 10 + Math.cos(u * 4.5) * 2.5) {
            // Alternating dark radial underside ribs
            const rib = Math.abs(Math.sin(u * Math.PI * 2.5)) < 0.08;
            dot(x, y, rib ? 1 : ink(0.84 + Math.max(0, ly * 0.01), x, y));
          }
        }
      }
    }, 2);

    // Main scalloped red canopy (5 curved gores with rich woodcut red hatch + bright sheen ribs!)
    paintLayer(() => {
      const cx = 78, cy = 82, R = 58, H = 56;
      const yMin = Math.floor(cy - H - 14), yMax = Math.ceil(cy + 24);
      const xMin = Math.floor(cx - R - 14), xMax = Math.ceil(cx + R + 14);
      for (let y = yMin; y <= yMax; y++) {
        for (let x = xMin; x <= xMax; x++) {
          // Inverse rotate into umbrella local coordinates
          const dx = x - pivX, dy = y - pivY;
          const lx = dx * ca + dy * sa + pivX;
          const ly = -dx * sa + dy * ca + pivY;
          const u = (lx - cx) / R;
          if (Math.abs(u) > 1) continue;
          const topY = cy - Math.sqrt(Math.max(0, 1 - u * u)) * H;
          // 5 crisp scalloped bottom arches across [-1..1]
          const gorePos = (u + 1) * 2.5; // 0..5
          const goreIdx = Math.min(4, Math.floor(gorePos));
          const gf = gorePos - goreIdx; // 0..1 inside each gore
          const scallop = Math.sin(gf * Math.PI) * 7.2;
          const botY = cy + 6 - scallop + (u * u) * 2;
          if (ly < topY || ly > botY) continue;
          const v = (ly - topY) / Math.max(1, botY - topY);

          // Gore rib seam lines separating panels
          const nearRib = Math.min(gf, 1 - gf) < 0.045;
          if (nearRib && v > 0.06) { dot(x, y, 2); continue; }

          // Rich red canopy value per gore (left gores brighter, right gores deeply engraved!)
          let d = 0.30 + goreIdx * 0.08 + v * 0.14;
          // Glossy white plastic/vinyl highlight band curving down left-front gores!
          if (goreIdx === 1 && gf > 0.22 && gf < 0.56 && v > 0.16 && v < 0.72) d = 0.0;
          else if (goreIdx === 0 && gf > 0.35 && gf < 0.65 && v > 0.28 && v < 0.65) d = 0.06;
          else if (goreIdx === 2 && gf > 0.18 && gf < 0.34 && v > 0.2 && v < 0.52) d = 0.10;
          // Subtle diagonal woodcut engraving lines suggesting rich red vinyl
          if (d > 0.24 && ((x + y) % 4) === 0) d += 0.14;
          // Crisp dark rim edge at scalloped bottom hem
          if (botY - ly < 2.2) d = 0.88;
          dot(x, y, ink(clamp(d, 0, 0.92), x, y));
        }
      }
      // Small rounded dark bead tips at each scalloped gore rib point
      for (let i = 0; i <= 5; i++) {
        const u = -1 + i * 0.4;
        const tip = xf(cx + u * R, cy + 8 + u * u * 2);
        oval(tip[0], tip[1], 2.2, 2.2, 2);
      }
      // Slim dark top ferrule finial spike
      const f0 = xf(cx, cy - H), f1 = xf(cx, cy - H - 10);
      cap(f0[0], f0[1], f1[0], f1[1], 3.2, 1.8, (x, y, tt, ex) => ex < 0 ? 1 : 2);
    }, 3);

    // 4 glossy raindrops rolling down the curved canopy and dripping off scalloped tips!
    const drops = [
      { u: -0.68, off: 0.0, r: 4.5 },
      { u: -0.18, off: 0.32, r: 5.0 },
      { u:  0.34, off: 0.62, r: 4.4 },
      { u:  0.76, off: 0.84, r: 3.8 }
    ];
    for (const dr of drops) {
      const p = ((t / 36) + dr.off) % 1;
      if (p < 0.68) {
        const slide = p / 0.68;
        const uu = dr.u * (0.45 + slide * 0.55);
        const topY = 82 - Math.sqrt(Math.max(0, 1 - uu * uu)) * 56;
        const ly = topY + 6 + slide * (82 - topY - 2);
        const pos = xf(78 + uu * 58, ly);
        drawDrop(pos[0], pos[1], dr.r * (0.75 + slide * 0.3), false);
      } else {
        const fall = (p - 0.68) / 0.32;
        const startPos = xf(78 + dr.u * 58, 90);
        const fy = startPos[1] + fall * fall * 38;
        if (fy < 138) drawDrop(startPos[0], fy, dr.r * 0.72, true);
      }
    }
    // Cute raindrop sparkle glint on upper left canopy
    if (t < 14) {
      const sr = Math.round(4 * Math.sin((t / 14) * Math.PI));
      if (sr >= 2) {
        const sp = xf(52, 42);
        paintLayer(() => {
          for (let i = -sr; i <= sr; i++) { dot(sp[0] + i, sp[1], 1); dot(sp[0], sp[1] + i, 1); }
        }, 1);
      }
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawUmbrella(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_umbrella_red_mono;
},
function(){
const daily_lint_roller_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, t, ex, ey, r) : fn);
      }
    }
  }

  // Roller geometry: diagonal cylinder oriented from upper-left (69, 39) to lower-right (109, 77)
  const RX0 = 70, RY0 = 38, RX1 = 109, RY1 = 76;
  const RRAD = 20.5;
  const rLen = Math.hypot(RX1 - RX0, RY1 - RY0);
  const ux = (RX1 - RX0) / rLen, uy = (RY1 - RY0) / rLen; // axis unit vector
  const vx = -uy, vy = ux; // perpendicular normal (points down-left!)

  function buildHandleAndFork() {
    // Bent chrome wire arm hooking from handle into left roller endcap
    paintLayer(() => {
      cap(61, 90, 68, 79, 3.2, 3.2, (x, y, t, ex) => ex < 0 ? 1 : ink(0.62, x, y));
      cap(68, 79, 98, 69, 3.2, 3.0, (x, y, t, ex, ey) => ey < 0 ? 1 : ink(0.58, x, y));
    }, 2);

    // Ergonomic white handle extending down-left
    paintLayer(() => {
      cap(63, 88, 30, 129, 8.2, 9.6, (x, y, t, ex, ey, r) => {
        // Light from upper-left: crisp white top edge, soft shadow bottom-right
        const side = (ex * 0.7 + ey * 0.7) / (r || 1);
        let d = 0.05 + Math.max(0, side * 0.34);
        if (side < -0.35) d = 0.0;
        if (side > 0.58) d = 0.44;
        // Subtle light-blue decorative accent grip stripe
        if (t > 0.42 && t < 0.62 && side < 0.4) d = Math.max(d, 0.36);
        return ink(clamp(d, 0, 0.85), x, y);
      });
      // Collar ferrule joining handle to metal wire arm
      cap(65, 85, 59, 93, 6.2, 8.2, (x, y, t, ex, ey) => ink(clamp(0.45 + (ex + ey) * 0.04, 0.2, 0.88), x, y));
      // Hanging hole near bottom of white handle
      oval(31, 128, 3.6, 4.0, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.65) return 0;
        return 2;
      });
    }, 3);
  }

  function drawRoller(t) {
    const phase = (t / 36) * Math.PI * 2;
    // Slight playful bounce/wobble when rotating
    const ox = 0, oy = Math.sin(phase * 2) * 1.1;

    paintLayer(() => {
      // Main blue adhesive tape cylindrical body
      const pad = 28;
      for (let y = Math.floor(RY0 - pad + oy); y <= Math.ceil(RY1 + pad + oy); y++) {
        for (let x = Math.floor(RX0 - pad); x <= Math.ceil(RX1 + pad); x++) {
          const dx = x - (RX0 + ox), dy = y - (RY0 + oy);
          const s = dx * ux + dy * uy; // axial distance along roller [0..rLen]
          const w = dx * vx + dy * vy; // radial offset [-RRAD..RRAD]
          if (Math.abs(w) > RRAD) continue;
          // Rounded curved endcaps (elliptical projection)
          const capOffset = Math.sqrt(Math.max(0, 1 - (w / RRAD) * (w / RRAD))) * 8.5;
          if (s < -capOffset * 0.9 || s > rLen + capOffset) continue;
          const wn = w / RRAD;
          // Cylindrical shading: upper-right lit side (wn < 0), lower-left shadow (wn > 0)
          let d = 0.34 + wn * 0.28;
          // Crisp gleaming white reflection band rolling subtly around cylinder
          const gloss = Math.sin(wn * 2.2 + phase * 0.5) * 0.08 - 0.52;
          if (Math.abs(wn - gloss) < 0.22) d = 0.0;
          if (wn > 0.64) d = 0.66;
          // Rotating helical adhesive tape seam stripes!
          const angle = Math.asin(clamp(wn, -1, 1)) + phase;
          const spiral = ((s * 0.16 + angle) % (Math.PI * 0.85) + Math.PI * 4) % (Math.PI * 0.85);
          if (spiral < 0.16) d = Math.max(d, 0.78);
          else if (spiral < 0.28 && wn < 0.45) d = Math.min(d, 0.12);
          dot(x, y, ink(clamp(d, 0, 0.94), x, y));
        }
      }

      // Hollow circular right endcap showing stacked tape layers & dark cardboard core bore!
      oval(RX1 + ox, RY1 + oy, RRAD, 9.2, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.48) return ink(0.84, x, y); // deep hollow core hole
        if (r < 0.62) return ink(0.32 + u * 0.2, x, y); // cardboard inner rim
        // Concentric tape layer rings
        const ring = (r * 9) % 1;
        return ink(clamp(0.18 + (ring > 0.7 ? 0.35 : 0) + v * 0.2, 0.06, 0.88), x, y);
      }, Math.atan2(vy, vx));
    }, 3);

    // Front bracket pin axle entering center of right hollow endcap!
    paintLayer(() => {
      cap(106 + ox, 74 + oy, 114 + ox, 84 + oy, 3.2, 3.2, (x, y, tt, ex) => ex < 0 ? 1 : ink(0.55, x, y));
    }, 2);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    paintLayer(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, 1); dot(cx, cy + i, 1); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k) dot(cx + dx, cy + dy, 1);
      }
    }, 2);
  }

  function drawSparkles(t) {
    const p1 = Math.sin(Math.max(0, Math.min(1, t / 24)) * Math.PI);
    const p2 = Math.sin(Math.max(0, Math.min(1, ((t + 16) % 36) / 20)) * Math.PI);
    drawSparkle(125, 29, Math.round(p1 * 10));
    drawSparkle(43, 47, Math.round(p2 * 6));
    drawSparkle(98, 112, Math.round(Math.max(0, Math.sin((t / 36) * Math.PI * 2 + 1)) * 5));
  }

  buildHandleAndFork();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.set(base);
    drawRoller(t);
    drawSparkles(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_lint_roller_mono;
},
function(){
const daily_dish_soap_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, t, ex, ey, r) : fn);
      }
    }
  }

  function buildBottle() {
    // Rounded translucent green dish-soap bottle body
    paintLayer(() => {
      for (let y = 55; y <= 136; y++) {
        const p = (y - 55) / 81;
        let hw = 31;
        if (p < 0.22) hw = 14 + Math.pow(Math.sin((p / 0.22) * Math.PI * 0.5), 0.9) * 17;
        else if (p > 0.88) hw = 31 - Math.pow((p - 0.88) / 0.12, 1.8) * 5;
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const nx = (x - 78) / (hw || 1);
          // Translucent green liquid inside bottle (clear pale top air space above y=66!)
          let d = 0.04 + Math.max(0, nx * 0.22);
          if (y >= 67) {
            d = 0.30 + nx * 0.26 + Math.max(0, p - 0.72) * 0.26;
            // Subtle curved liquid surface meniscus highlight
            if (y < 71) d = y === 67 ? 0.76 : 0.08;
            // Bold vertical glass reflection sheen on left side!
            if (nx > -0.68 && nx < -0.38 && y > 72 && y < 126) d = 0.0;
            // Secondary crisp thin rim highlight along far right wall
            if (nx > 0.78 && nx < 0.9 && y > 72 && y < 124) d = 0.06;
            // Deep darker green heel pool near bottle base
            if (p > 0.88) d = 0.58 + Math.max(0, nx * 0.2);
          } else {
            // Clear plastic upper shoulder reflections
            if (nx > -0.6 && nx < -0.25) d = 0.0;
          }
          dot(x, y, ink(clamp(d, 0, 0.94), x, y));
        }
      }
      // Crisp elliptical bottom heel seam
      oval(78, 134, 26, 4.5, (x, y, u, v) => ink(clamp(0.46 + u * 0.2 + v * 0.28, 0.2, 0.92), x, y));
    }, 3);

    // Simple crisp white graphic water-drop emblem on front belly (NO text!)
    paintLayer(() => {
      const cx = 78, cy = 104, r = 10.5;
      for (let y = cy - 16; y <= cy + 12; y++) {
        for (let x = cx - 12; x <= cx + 12; x++) {
          const dx = x - cx, dy = y - cy;
          let hit = false;
          if (dy >= 0) hit = dx * dx + dy * dy <= r * r;
          else {
            const q = -dy / 16;
            if (q <= 1) hit = Math.abs(dx) <= r * Math.pow(1 - q, 0.75);
          }
          if (hit) dot(x, y, 1);
        }
      }
      // Subtle tiny inner shadow crescent inside white droplet
      oval(cx + 2, cy + 4, 4.2, 4.2, (x, y, u, v) => u + v > 0.3 ? ink(0.28, x, y) : 1);
    }, 1);

    // Ribbed white pump collar & neck shaft
    paintLayer(() => {
      rrect(64, 44, 92, 57, 3, (x, y) => {
        const nx = (x - 78) / 14;
        let d = 0.04 + Math.max(0, nx * 0.28);
        if ((x & 3) === 0 && y > 46 && y < 56) d += 0.24; // vertical grip ridges
        if (y > 54) d += 0.22;
        return ink(clamp(d, 0, 0.8), x, y);
      });
      // Vertical pump stem plunger
      rrect(72, 32, 84, 44, 2, (x, y) => x < 77 ? 1 : ink(0.28, x, y));
    }, 2);

    // Ergonomic white pump dispenser head & curved spout pointing right
    paintLayer(() => {
      cap(68, 25, 102, 29, 6.2, 4.8, (x, y, t, ex, ey) => {
        let d = 0.03 + Math.max(0, ey * 0.08 + t * 0.08);
        if (ey < -1.8) d = 0.0;
        if (ey > 2.2) d = 0.38;
        return ink(clamp(d, 0, 0.78), x, y);
      });
      // Turned down nozzle tip
      cap(101, 29, 105, 36, 4.4, 3.4, (x, y, t, ex) => ex < 0 ? 1 : ink(0.32, x, y));
    }, 3);
  }

  function drawBubble(cx, cy, r) {
    if (r < 2) return;
    paintLayer(() => {
      oval(cx, cy, r, r, (x, y, u, v) => {
        const rr = Math.hypot(u, v);
        // Glossy soap bubble: crisp white rim, light airy interior, dark crescent bottom shadow
        if (rr > 0.82) return 1;
        if (u < -0.22 && v < -0.22 && rr < 0.72) return 1; // cute white catchlight crescent!
        if (v > 0.35 && u > -0.2) return ink(0.28, x, y);
        return ink(0.06, x, y);
      });
    }, 1);
  }

  function drawPop(cx, cy, p) {
    const r = Math.round(3 + p * 6);
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3);
      const bx = Math.round(cx + Math.cos(a) * r);
      const by = Math.round(cy + Math.sin(a) * r);
      dot(bx, by, 2);
      dot(bx - Math.round(Math.cos(a)), by - Math.round(Math.sin(a)), 1);
    }
  }

  function drawScene(t) {
    const phase = (t / 48) * Math.PI * 2;
    // Gentle rising sheen band inside the translucent green soap liquid
    const sheenY = 74 + ((t / 48) * 52);
    for (let x = 52; x <= 61; x++) {
      const y = Math.round(sheenY + (x - 52) * 0.4);
      if (y > 72 && y < 126) { dot(x, y, 1); dot(x, y + 1, 1); }
    }

    // Floating soap bubbles rising & popping gracefully on both sides of the bottle!
    const bubbles = [
      { bx: 31, off: 0.00, r: 9.0, y0: 112, y1: 30 },
      { bx: 41, off: 0.38, r: 5.5, y0: 126, y1: 58 },
      { bx: 123, off: 0.16, r: 10.2, y0: 108, y1: 24 },
      { bx: 116, off: 0.62, r: 6.2, y0: 128, y1: 60 },
      { bx: 36, off: 0.78, r: 7.0, y0: 98, y1: 26 }
    ];
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const prog = ((t / 48) + b.off) % 1;
      const cx = b.bx + Math.sin(phase * 2 + i * 1.7) * 3.5;
      const cy = b.y0 - prog * (b.y0 - b.y1);
      if (prog < 0.85) {
        const s = Math.min(1, prog * 5);
        drawBubble(cx, cy, b.r * s);
      } else {
        drawPop(cx, cy, (prog - 0.85) / 0.15);
      }
    }

    // Tiny glistening droplet hanging beneath nozzle spout
    const dropP = (t % 24) / 24;
    if (dropP > 0.2 && dropP < 0.85) {
      const dy = 41 + Math.round(Math.pow((dropP - 0.2) / 0.65, 2) * 14);
      if (dy < 56) paintLayer(() => oval(105, dy, 2.2, 2.8, 1), 1);
    }
  }

  buildBottle();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);
    drawScene(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_dish_soap_mono;
},
function(){
const daily_trash_can_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  // Brushed stainless steel vertical band shading curve!
  function steelTone(nx, y) {
    // Signature crisp metal reflections: pure white specular band, deep ink dark band, soft mid transitions
    let d = 0.34;
    if (nx < -0.58) d = 0.24;
    if (nx >= -0.58 && nx < -0.22) d = 0.0;      // bright gleaming highlight band!
    if (nx >= -0.22 && nx < -0.05) d = 0.22;
    if (nx >= -0.05 && nx < 0.16) d = 0.42;
    if (nx >= 0.16 && nx < 0.56) d = 0.68;       // deep dark reflection band
    if (nx >= 0.56 && nx < 0.78) d = 0.40;
    if (nx >= 0.78) d = 0.22;                    // bright back-reflection edge!
    // Fine horizontal brushed metal grain ticks
    if (((y * 7) % 11 === 0) && d > 0.12 && d < 0.85) d += 0.08;
    return d;
  }

  function buildCan() {
    // Sturdy dark bottom rubber base skirt
    paintLayer(() => {
      oval(78, 125, 42, 11, (x, y, u, v) => ink(clamp(0.76 + v * 0.16, 0.55, 0.96), x, y));
    }, 2);

    // Tall brushed stainless-steel cylindrical trash can body
    paintLayer(() => {
      for (let y = 56; y <= 124; y++) {
        const p = (y - 56) / 68;
        const hw = 42 - p * 2; // subtle stylish taper downward
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const nx = (x - 78) / hw;
          let d = steelTone(nx, y);
          if (p > 0.86) d += 0.16; // soft bottom bevel shadow
          if (p < 0.06) d = 0.72;  // deep rim lip shadow under lid
          dot(x, y, ink(clamp(d, 0, 0.96), x, y));
        }
      }
      // Crisp lower elliptical curve
      oval(78, 122, 40, 9.0, (x, y, u, v) => {
        if (v < 0.15) return ink(steelTone(u, 122), x, y);
        return ink(clamp(0.68 + u * 0.15 + v * 0.2, 0.4, 0.95), x, y);
      });
      // Thick rolled metal top rim lip around mouth
      oval(78, 56, 44, 12.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.82) return ink(clamp(0.84 - v * 0.1, 0.65, 0.98), x, y); // deep dark interior bin opening!
        return ink(clamp(steelTone(u, 56), 0, 0.92), x, y);
      });
      // Subtle horizontal brushed groove rings near top & bottom
      for (let x = 37; x <= 119; x++) {
        const u = (x - 78) / 42;
        const sy = Math.round(62 + Math.sqrt(Math.max(0, 1 - u * u)) * 8.5);
        dot(x, sy, 2);
      }
    }, 3);
  }

  function drawAnimated(t) {
    // Smooth rhythmic pedal-press + lid pop-open / settle / close cycle (36 frames)
    // Open starts at t=6, peaks fully open around t=14..22, shuts cleanly at t=28..35!
    let open = 0;
    if (t < 6) open = 0;
    else if (t < 12) open = Math.sin(((t - 6) / 6) * Math.PI * 0.5);
    else if (t < 22) open = 1;
    else if (t < 30) open = Math.cos(((t - 22) / 8) * Math.PI * 0.5);
    else open = 0;

    // Slight bounce overshoot when snapping shut!
    const closeBounce = (t >= 30 && t <= 32) ? (t === 31 ? 1.5 : 0.7) : 0;
    const angle = -open * 0.62; // tilts hinged lid cleanly up-left/back!
    const pedalDrop = Math.round(open * 5);

    // Little dark foot pedal sticking out at bottom front!
    paintLayer(() => {
      rrect(62, 124 + pedalDrop, 94, 130 + pedalDrop, 2, (x, y) => {
        if (y === 125 + pedalDrop) return 1;
        return ink(0.76, x, y);
      });
    }, 2);

    // Hinged domed stainless steel lid rotating smoothly around rear hinge!
    const hingeX = 78, hingeY = 48 - closeBounce;
    paintLayer(() => {
      const ca = Math.cos(angle), sa = Math.sin(angle);
      const lidOffY = -open * 10;
      const lidOffX = open * 5;
      // Draw underside rim thickness when lid tilts open!
      if (open > 0.15) {
        oval(hingeX + lidOffX, hingeY + 8 + lidOffY, 43, 10.5 + open * 3.0, (x, y, u, v) => {
          if (Math.hypot(u, v) < 0.78) return ink(0.78, x, y);
          return ink(clamp(steelTone(u, y), 0, 0.92), x, y);
        }, angle * 0.55);
      }
      // Dome lid top shell!
      for (let ly = -22; ly <= 12; ly++) {
        for (let lx = -44; lx <= 44; lx++) {
          const u = lx / 44;
          if (Math.abs(u) > 1) continue;
          const domeTop = -Math.sqrt(Math.max(0, 1 - u * u)) * 16;
          const rimBot = Math.sqrt(Math.max(0, 1 - u * u)) * 11;
          if (ly < domeTop || ly > rimBot) continue;
          const px = Math.round(hingeX + lidOffX + lx * ca - ly * sa);
          const py = Math.round(hingeY + lidOffY + lx * sa + ly * ca);
          let d = steelTone(u, ly + 40);
          if (ly < domeTop + 2.5 && u < 0.2) d = 0.0; // gleaming dome edge highlight
          if (ly > rimBot - 2.2) d = 0.78;
          dot(px, py, ink(clamp(d, 0, 0.96), px, py));
        }
      }
      // Subtle top center lift notch glint
      const top = [hingeX + lidOffX + 15 * sa, hingeY + lidOffY - 15 * ca];
      oval(top[0], top[1], 7.0, 2.6, (x, y, u, v) => v < 0 ? 1 : 2, angle);
    }, 3);

    // Cute subtle sparkle puff popping above rim when lid bursts open!
    if (open > 0.75) {
      const spR = Math.round(5 * Math.sin(((t - 10) / 14) * Math.PI));
      if (spR >= 2) {
        paintLayer(() => {
          for (let i = -spR; i <= spR; i++) { dot(54 + i, 44, 1); dot(54, 44 + i, 1); }
        }, 1);
      }
      // Comic open motion tick arcs on right side
      dot(128, 30, 2); dot(131, 27, 2); dot(134, 34, 2); dot(137, 32, 2);
    }
  }

  buildCan();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.set(base);
    drawAnimated(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_trash_can_mono;
},
function(){
const daily_tissue_pack_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function buildPouchFront() {
    // Plump light-blue vinyl pocket tissue pouch with pinched side seams & cute polka-dots (NO text!)
    paintLayer(() => {
      // Back lower shadow bulge
      rrect(21, 70, 135, 134, 14, (x, y) => {
        const u = (x - 78) / 57, v = (y - 102) / 32;
        // Soft sky-blue vinyl pack gradient
        let d = 0.24 + Math.max(0, u * 0.16 + v * 0.24);
        // Glossy crinkled plastic white diagonal sheen streaks!
        if (Math.abs((x * 0.6 + y * 0.8) - 122) < 5.5 && v < 0.35) d = 0.0;
        if (Math.abs((x * 0.6 + y * 0.8) - 155) < 3.5 && v > -0.2 && v < 0.5) d = 0.04;
        // Bright plump rounded shoulder highlight across top
        if (v < -0.68) d = 0.02 + Math.max(0, u * 0.14);
        // Deeper shadow fold along lower belly
        if (v > 0.66) d = 0.48 + Math.max(0, u * 0.18);
        // Cute pinched crimped side seams on left & right ends!
        if (Math.abs(u) > 0.86) {
          d = ((y % 4) < 2) ? 0.64 : 0.24;
        }
        return ink(clamp(d, 0, 0.9), x, y);
      });

      // Cute crisp white oval polka-dot / daisy-oval vinyl pattern across lower wrapper (NO text!)
      const dots = [[44, 102, 5.2], [58, 121, 4.4], [96, 118, 5.8], [116, 103, 4.2], [77, 124, 3.6]];
      for (const [dx, dy, dr] of dots) {
        oval(dx, dy, dr, dr * 0.78, 1);
      }

      // Crisp dark inner oval slit seam opening on top of pouch
      oval(78, 72, 24, 5.8, (x, y, u, v) => {
        if (v > -0.2) return 2;
        return ink(0.68, x, y);
      });
    }, 3);
  }

  // Tissue sheet is drawn behind front lip & over back rim, so bake back rim & front pouch separately
  const backBuf = new Uint8Array(N);
  const frontLipBuf = new Uint8Array(N);

  function buildLayers() {
    // Back upper rim of blue vinyl pouch
    buf.fill(0);
    paintLayer(() => {
      rrect(23, 62, 133, 86, 12, (x, y) => {
        const u = (x - 78) / 55;
        return ink(clamp(0.32 + u * 0.14, 0.1, 0.68), x, y);
      });
      oval(78, 69, 25, 7, 2);
    }, 3);
    backBuf.set(buf);

    // Front pouch face (masking out upper rear opening where tissue pops through!)
    buf.fill(0);
    buildPouchFront();
    // Clear pixels above the dark slit center opening so the tissue emerges cleanly!
    for (let y = 0; y <= 73; y++) {
      for (let x = 52; x <= 104; x++) {
        const u = (x - 78) / 25, v = (y - 72) / 5.5;
        if (y < 71 || (u * u + v * v < 0.72)) buf[y * S + x] = 0;
      }
    }
    frontLipBuf.set(buf);
  }

  function drawTissue(t) {
    const phase = (t / 48) * Math.PI * 2;
    // Fluttering snowy white folded tissue sheet rising playfully from center slit!
    paintLayer(() => {
      // Back secondary tissue pleat fold
      for (let y = 30; y <= 74; y++) {
        const p = (74 - y) / 44; // 0 at slit, 1 at fluttering tip
        const wave = Math.sin(phase - p * 2.5 + 0.6) * (1.2 + p * 8.5);
        const lx = 56 - p * 8 + wave;
        const rx = 86 - p * 4 + wave * 0.85;
        for (let x = Math.round(lx); x <= Math.round(rx); x++) {
          const nx = (x - lx) / (rx - lx || 1);
          // Delicate stippled cool fold shadow on back sheet
          let d = 0.08 + nx * 0.14 + (1 - p) * 0.08;
          if (Math.abs(nx - 0.6) < 0.06) d = 0.36;
          dot(x, y, ink(clamp(d, 0, 0.72), x, y));
        }
      }
      // Front crisp bright white tissue wave sheet fluttering gracefully!
      for (let y = 20; y <= 76; y++) {
        const p = (76 - y) / 56; // 0 at slit, 1 at upper fluttering peak
        const flutter = Math.sin(phase - p * 2.8) * (1.5 + p * 11.5);
        // Sculpted flared top corner silhouette
        const halfW = 19 + p * 14 - (p > 0.82 ? (p - 0.82) * 35 : 0);
        const cx = 78 + p * 6 + flutter;
        for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x++) {
          const nx = (x - cx) / (halfW || 1);
          // Pure crisp snowy white paper with delicate vertical fold crease shading!
          let d = 0.0;
          if (nx > 0.45 && p < 0.75) d = 0.1 + (nx - 0.45) * 0.25;
          if (Math.abs(nx + 0.25 - Math.sin(p * 3) * 0.15) < 0.07 && p > 0.15 && p < 0.88) d = 0.28;
          if (p < 0.14) d = Math.max(d, (0.14 - p) * 1.4); // tucked slit shadow
          // Sculpted soft wavy top edge
          const topDrop = Math.sin(nx * Math.PI * 1.6 + phase * 0.4) * 3.2;
          if (y < 23 + topDrop) continue;
          dot(x, y, ink(clamp(d, 0, 0.7), x, y));
        }
      }
    }, 3);
  }

  function drawBreezeAndSpark(t) {
    const phase = (t / 48) * Math.PI * 2;
    // Soft breeze whisper arcs wafting past tissue
    for (let k = 0; k < 2; k++) {
      const pr = ((t / 48) + k * 0.5) % 1;
      const sx = 24 + k * 84 + Math.sin(phase + k * 2) * 5;
      const sy = 36 + k * 14;
      const len = 10 + Math.round(Math.sin(pr * Math.PI) * 5);
      for (let i = 0; i < len; i++) {
        const yy = Math.round(sy + Math.sin(i * 0.5 + pr * 6) * 1.4);
        dot(Math.round(sx + i), yy, 2);
        dot(Math.round(sx + i), yy - 1, 1);
      }
    }
    // Tiny sparkle glint on glossy blue vinyl wrapper
    const sr = Math.round(4 * Math.sin(((t + 10) % 24) / 24 * Math.PI));
    if (sr >= 2) {
      paintLayer(() => {
        for (let i = -sr; i <= sr; i++) { dot(39 + i, 86, 1); dot(39, 86 + i, 1); }
      }, 1);
    }
  }

  buildLayers();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(backBuf);
    drawTissue(t);
    for (let i = 0; i < N; i++) if (frontLipBuf[i]) buf[i] = frontLipBuf[i];
    drawBreezeAndSpark(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_tissue_pack_mono;
},
function(){
const daily_keychain_house_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, t, ex, ey, r) : fn);
      }
    }
  }

  function xfPt(px, py, ox, oy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [ox + (px - ox) * ca - (py - oy) * sa, oy + (px - ox) * sa + (py - oy) * ca];
  }

  // Draw one classic metal key rotating around pivot (px, py)
  function drawKey(pivX, pivY, ang, isBrass) {
    const xf = (x, y) => xfPt(x, y, pivX, pivY, ang);
    const toneBase = isBrass ? 0.44 : 0.16;
    paintLayer(() => {
      // Key hanging shaft
      const b0 = xf(pivX, pivY + 24), b1 = xf(pivX, pivY + 72);
      cap(b0[0], b0[1], b1[0], b1[1], 4.2, 3.6, (x, y, tt, ex) => {
        let d = toneBase + (ex > 0 ? 0.28 : -0.1);
        if (Math.abs(ex + 1) < 1.0) d = 0.0;
        if (isBrass && ((x + y) % 3) === 0) d += 0.18;
        return ink(clamp(d, 0, 0.92), x, y);
      });
      // Notched bitting teeth sticking out right/left!
      const side = isBrass ? 1 : -1;
      for (const [ty, tw] of [[49, 9], [57, 6], [64, 10]]) {
        const p0 = xf(pivX, pivY + ty), p1 = xf(pivX + side * tw, pivY + ty);
        const p2 = xf(pivX + side * tw, pivY + ty + 5), p3 = xf(pivX, pivY + ty + 5);
        poly([p0, p1, p2, p3], (x, y) => ink(clamp(toneBase + 0.18 + (isBrass && ((x - y) % 3 === 0) ? 0.15 : 0), 0.1, 0.9), x, y));
      }
      // Scalloped rounded key bow head
      const headC = xf(pivX, pivY + 17);
      oval(headC[0], headC[1], 13.5, 13.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        // Cute inner keyhole cutout
        if (Math.hypot(u, v + 0.25) < 0.28) return 0;
        let d = toneBase + u * 0.2 + v * 0.2;
        if (u < -0.35 && v < -0.35) d = 0.0;
        if (isBrass && ((x + y) % 3) === 0 && d > 0.2) d += 0.2;
        if (r > 0.85) d += 0.25;
        return ink(clamp(d, 0, 0.92), x, y);
      });
    }, 2);
  }

  // Draw cute tiny house charm swinging from pivot (78, 52)
  function drawHouse(pivX, pivY, ang) {
    const xf = (x, y) => xfPt(x, y, pivX, pivY, ang);
    paintLayer(() => {
      // Little eyelet jump ring loop connecting house chimney/peak to split ring
      const lp = xf(78, 58);
      oval(lp[0], lp[1], 4.8, 5.2, (x, y, u, v) => Math.hypot(u, v) < 0.45 ? 0 : ink(0.35 + v * 0.3, x, y));

      // House walls (warm cream lit left face, softly hatched shaded right face!)
      const w0 = xf(56, 86), w1 = xf(100, 86), w2 = xf(100, 128), w3 = xf(56, 128);
      poly([w0, w1, w2, w3], (x, y) => {
        const dx = x - pivX, dy = y - pivY;
        const lx = dx * Math.cos(-ang) - dy * Math.sin(-ang) + pivX;
        const rightSide = lx > 83;
        let d = rightSide ? 0.28 : 0.03;
        if (rightSide && ((x + y) % 4 === 0)) d += 0.14;
        if (y > 120) d += 0.12;
        return ink(clamp(d, 0, 0.82), x, y);
      });

      // Tiny chimney stub on right roof slope
      poly([xf(88, 62), xf(96, 62), xf(96, 79), xf(88, 79)], (x, y) => ink(0.45 + (((x + y) % 3) ? 0.15 : 0), x, y));

      // Arched wooden front door (dark hatched wood with cute white knob dot!)
      const dc = xf(70, 114);
      oval(dc[0], dc[1] - 4, 7.2, 8.2, (x, y, u, v) => ink(clamp(0.62 + u * 0.16, 0.35, 0.92), x, y));
      poly([xf(63, 110), xf(77, 110), xf(77, 127), xf(63, 127)], (x, y) => {
        let d = 0.62;
        if ((x & 3) === 0) d = 0.88; // vertical wood plank seams!
        return ink(d, x, y);
      });
      const dk = xf(74, 116);
      oval(dk[0], dk[1], 1.8, 1.8, 1);

      // Cute glowing house pane with crisp black mullions!
      poly([xf(83, 98), xf(94, 98), xf(94, 111), xf(83, 111)], 2);
      poly([xf(85, 100), xf(92, 100), xf(92, 109), xf(85, 109)], 1);
      const wm0 = xf(88.5, 100), wm1 = xf(88.5, 109);
      cap(wm0[0], wm0[1], wm1[0], wm1[1], 0.9, 0.9, 2);
      const wh0 = xf(85, 104.5), wh1 = xf(92, 104.5);
      cap(wh0[0], wh0[1], wh1[0], wh1[1], 0.9, 0.9, 2);

      // Iconic pitched RED shingled house roof (rich woodcut shingle hatch!)
      poly([xf(78, 59), xf(108, 88), xf(103, 92), xf(78, 70), xf(53, 92), xf(48, 88)], (x, y) => {
        const dx = x - pivX, dy = y - pivY;
        const lx = dx * Math.cos(-ang) - dy * Math.sin(-ang) + pivX;
        const ly = dx * Math.sin(-ang) + dy * Math.cos(-ang) + pivY;
        let d = lx < 78 ? 0.42 : 0.62;
        // Scalloped roof shingle rows!
        if (Math.floor(ly / 5) !== Math.floor((ly + 1) / 5)) d = 0.92;
        else if (Math.abs((Math.round(lx) + ((ly / 5) | 0) * 4) % 8) === 0) d = 0.85;
        // Crisp bright white roof ridge highlight left slope
        if (lx > 56 && lx < 77 && Math.abs((ly - 59) - (78 - lx) * 0.92) < 3.2) d = 0.08;
        return ink(clamp(d, 0, 0.96), x, y);
      });
      // Crisp eave shadow strip along underside of roof
      poly([xf(78, 70), xf(100, 90), xf(100, 93), xf(78, 73), xf(56, 93), xf(56, 90)], 2);
    }, 3);
  }

  function drawRing() {
    // Glossy metallic silver split key ring at top!
    paintLayer(() => {
      oval(78, 36, 20.5, 20.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.62) return 0; // transparent hole inside split ring!
        const ang = Math.atan2(v, u);
        // High-contrast metallic silver torus sheen!
        let d = 0.34 + Math.sin(ang * 2 - 0.9) * 0.4;
        if (u < -0.3 && v < -0.3) d = 0.0;
        // Crisp inner split-ring groove line
        if (Math.abs(r - 0.82) < 0.06) d = 0.82;
        return ink(clamp(d, 0, 0.96), x, y);
      });
    }, 3);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    paintLayer(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, 1); dot(cx, cy + i, 1); }
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Subtle chime-like offset pendulum swings around the split ring!
    drawKey(58, 52, 0.38 + Math.sin(phase - 0.7) * 0.075, false);
    drawKey(98, 52, -0.34 + Math.sin(phase + 0.9) * 0.075, true);
    drawHouse(78, 52, Math.sin(phase) * 0.06);
    drawRing();

    // Cute metallic glint sparkles!
    const p1 = Math.sin(Math.max(0, Math.min(1, t / 20)) * Math.PI);
    const p2 = Math.sin(Math.max(0, Math.min(1, ((t + 22) % 48) / 20)) * Math.PI);
    drawSparkle(63, 21, Math.round(p1 * 6));
    drawSparkle(120, 108, Math.round(p2 * 5));

    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_keychain_house_mono;
},
function(){
const daily_slippers_pair_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  // Classic cozy tartan / check plaid weave pattern mapped to 1-bit textile craft!
  function plaidTone(lu, lv, baseShade) {
    const gx = Math.abs(Math.sin(lu * Math.PI * 3.1));
    const gy = Math.abs(Math.sin(lv * Math.PI * 3.1));
    let d = baseShade;
    if (gx > 0.85 || gy > 0.85) d += 0.30; // bold dark woven check lines
    if (gx > 0.85 && gy > 0.85) d += 0.22; // crisp darker crossing intersections!
    // Secondary fine thin tartan accent thread
    if ((Math.abs(Math.sin(lu * Math.PI * 3.1 + 1.57)) > 0.94) ||
        (Math.abs(Math.sin(lv * Math.PI * 3.1 + 1.57)) > 0.94)) {
      d += 0.20;
    }
    return clamp(d, 0, 0.94);
  }

  function drawSlipper(cx, cy, angle, toeLift, backShade) {
    const ca = Math.cos(angle), sa = Math.sin(angle);
    // Shift entire toe slightly up when happily bouncing!
    paintLayer(() => {
      // Soft dark cushioned rubber sole base underneath slipper
      oval(cx, cy + 9, 43, 18, (x, y, u, v) => {
        let d = 0.72 + v * 0.16 + backShade * 0.08;
        if (v > 0.6) d = 0.88;
        return ink(clamp(d, 0.4, 0.96), x, y);
      }, angle - toeLift * 0.02);

      // Soft warm beige stitched footbed sole rim
      oval(cx, cy + 3, 43, 18.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.88) return ink(clamp(0.45 + v * 0.25, 0.2, 0.88), x, y);
        // Fluffy lined heel insole!
        let d = 0.06 + backShade * 0.12 + Math.max(0, v * 0.15);
        if (u < -0.55) d = 0.02;
        return ink(clamp(d, 0, 0.65), x, y);
      }, angle - toeLift * 0.02);

      // Dark cozy foot cavity recessed inside the opening collar
      const openingX = cx - 8 * ca, openingY = cy - 8 * sa - 2;
      oval(openingX, openingY, 17, 13.5, (x, y, u, v) => {
        return ink(clamp(0.72 + u * 0.18 + v * 0.1, 0.5, 0.96), x, y);
      }, angle);

      // Domed plaid fabric toe upper hood (covering front 60% of slipper!)
      const hoodX = cx + 14 * ca, hoodY = cy + 14 * sa - 4 - toeLift;
      for (let y = Math.floor(hoodY - 26); y <= Math.ceil(hoodY + 26); y++) {
        for (let x = Math.floor(hoodX - 36); x <= Math.ceil(hoodX + 36); x++) {
          const dx = x - hoodX, dy = y - hoodY;
          const lu = (dx * ca + dy * sa) / 28;
          const lv = (-dx * sa + dy * ca) / 18;
          const rr = lu * lu + lv * lv;
          if (rr > 1) continue;
          // Carve curved collar opening facing back-left!
          if (lu < -0.25 && Math.hypot(lu + 0.88, lv * 0.85) < 0.72) continue;
          // Fluffy rounded shading across domed toe cap + cozy woven plaid check!
          let d = plaidTone(lu + 0.3, lv, 0.14 + backShade * 0.1);
          d += Math.max(0, lu * 0.16 + lv * 0.22);
          // Crisp sunny upper-left dome highlight
          if (lu < -0.05 && lv < -0.25 && rr < 0.65) d -= 0.14;
          // Soft bottom hem stitch edge where upper meets sole
          if (lv > 0.76 || lu > 0.86) d = 0.78;
          dot(x, y, ink(clamp(d, 0, 0.95), x, y));
        }
      }

      // Plush fluffy white rolled fabric collar rim framing the foot opening!
      for (let a = -1.75; a <= 1.75; a += 0.08) {
        const px = hoodX - Math.cos(a) * 14 * ca - Math.sin(a) * 15 * sa;
        const py = hoodY - Math.cos(a) * 14 * sa + Math.sin(a) * 15 * ca;
        oval(px, py, 3.8, 3.8, (x, y, u, v) => {
          return v > 0.35 ? ink(0.26, x, y) : 1;
        });
      }
    }, 3);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const phase = (t / 24) * Math.PI * 2;
    buf.fill(0);

    // Cozy slightly offset bounce rhythms on both slippers!
    const liftBack = Math.max(0, Math.sin(phase + Math.PI)) * 3.5;
    const liftFront = Math.max(0, Math.sin(phase)) * 4.5;

    // Back-upper slipper slightly tucked behind, slightly darker value for crisp overlap
    drawSlipper(77, 55 - liftBack * 0.4, -0.46, liftBack, 0.7);
    // Front-lower slipper prominent & bright
    drawSlipper(79, 102 - liftFront * 0.4, -0.44, liftFront, 0.0);

    // Tiny cheerful bounce motion ticks beside toe when popping up!
    if (liftFront > 2.2) {
      dot(126, 74, 2); dot(129, 71, 2); dot(132, 79, 2);
    }
    if (liftBack > 2.0) {
      dot(124, 28, 2); dot(127, 25, 2);
    }

    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_slippers_pair_mono;
},
function(){
const daily_water_bottle_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const base = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function rrect(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = clamp(x, x0 + r, x1 - r), cy = clamp(y, y0 + r, y1 - r);
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function buildBottle() {
    // Hinged metallic carry-loop handle arched off right side of cap!
    paintLayer(() => {
      oval(99, 29, 10.5, 11.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r < 0.56) return 0; // open loop hole!
        return ink(clamp(0.28 + u * 0.25 + v * 0.22, 0.05, 0.88), x, y);
      });
    }, 2);

    // Tall sleek matte sky-blue stainless cylindrical water bottle body
    paintLayer(() => {
      for (let y = 44; y <= 136; y++) {
        const p = (y - 44) / 92;
        let hw = 25.5;
        if (p < 0.14) hw = 18 + Math.pow(Math.sin((p / 0.14) * Math.PI * 0.5), 0.8) * 7.5;
        for (let x = Math.round(74 - hw); x <= Math.round(74 + hw); x++) {
          const nx = (x - 74) / (hw || 1);
          // Velvety matte sky-blue cylindrical shading!
          let d = 0.28 + nx * 0.30;
          if (nx > -0.68 && nx < -0.32) d = 0.04; // soft diffused left highlight band
          if (nx > 0.62) d = 0.56 + (nx - 0.62) * 0.3;
          if (nx > 0.86) d = 0.32; // subtle cool rim bounce on far right
          // Dark protective rubberized bottom bumper base (y >= 127)
          if (y >= 127) {
            d = 0.68 + nx * 0.18;
            if (y === 127) d = 0.92;
            if (nx > -0.65 && nx < -0.4 && y > 128) d = 0.26;
          }
          // Neck shoulder lip shadow under cap
          if (y < 48) d += 0.22;
          dot(x, y, ink(clamp(d, 0, 0.96), x, y));
        }
      }
      // Rounded bottom ellipse bumper rim
      oval(74, 134, 25.2, 5.2, (x, y, u, v) => ink(clamp(0.68 + u * 0.16 + v * 0.24, 0.35, 0.96), x, y));
    }, 3);

    // Clean white/silver water-drop graphic emblem centered on bottle (NO text!)
    paintLayer(() => {
      const cx = 74, cy = 95, r = 9.2;
      for (let y = cy - 14; y <= cy + 11; y++) {
        for (let x = cx - 11; x <= cx + 11; x++) {
          const dx = x - cx, dy = y - cy;
          let hit = false;
          if (dy >= 0) hit = dx * dx + dy * dy <= r * r;
          else {
            const q = -dy / 14;
            if (q <= 1) hit = Math.abs(dx) <= r * Math.pow(1 - q, 0.78);
          }
          if (hit) dot(x, y, 1);
        }
      }
      oval(cx + 2, cy + 3, 3.6, 3.6, (x, y, u, v) => (u + v > 0.35) ? ink(0.28, x, y) : 1);
    }, 1);

    // Metallic tapered silver neck collar ring
    paintLayer(() => {
      rrect(55, 39, 93, 47, 2, (x, y) => {
        const nx = (x - 74) / 19;
        let d = 0.26 + nx * 0.28;
        if (nx > -0.58 && nx < -0.25) d = 0.0;
        if (y === 46) d = 0.85;
        return ink(clamp(d, 0, 0.9), x, y);
      });
    }, 2);

    // Chunky silver stainless screw cap with vertical knurled grip ribs!
    paintLayer(() => {
      rrect(54, 17, 94, 41, 6, (x, y) => {
        const nx = (x - 74) / 20;
        let d = 0.22 + nx * 0.32;
        if (nx > -0.62 && nx < -0.22) d = 0.0;
        if (y < 22) d = 0.04 + Math.max(0, nx * 0.25); // shiny cap crown bevel
        // Fine vertical knurled grip ticks across cap body
        if (y > 24 && y < 37 && ((x - 54) % 4 === 0)) d += 0.22;
        return ink(clamp(d, 0, 0.92), x, y);
      });
      // Top bevel ellipse highlight
      for (let x = 58; x <= 90; x++) {
        dot(x, 22, 2);
        if (x < 78) dot(x, 21, 1);
      }
    }, 3);
  }

  function drawSparkle(cx, cy, r) {
    if (r < 2) return;
    paintLayer(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, 1); dot(cx, cy + i, 1); }
    }, 2);
  }

  function drawSheen(t) {
    // Crisp diagonal glossy light sheen gliding smoothly down the water bottle body!
    const sweep = ((t / 48) * 160) + 22;
    for (let y = 50; y <= 125; y++) {
      const p = (y - 44) / 92;
      const hw = p < 0.14 ? 18 + Math.pow(Math.sin((p / 0.14) * Math.PI * 0.5), 0.8) * 7.5 : 25.5;
      for (let x = Math.round(74 - hw + 3); x <= Math.round(74 + hw - 3); x++) {
        // Keep crisp emblem clean while sheen sweeps past
        if (Math.hypot(x - 74, y - 95) < 12) continue;
        const d = Math.abs((y + x * 0.6) - sweep);
        if (d < 4.8) dot(x, y, 1);
        else if (d < 6.8 && ((x + y) & 1) === 0) dot(x, y, 1);
      }
    }
    // Crisp refreshing sparkle stars on shoulder and right side
    const p1 = Math.sin(Math.max(0, Math.min(1, t / 22)) * Math.PI);
    const p2 = Math.sin(Math.max(0, Math.min(1, ((t + 22) % 48) / 22)) * Math.PI);
    drawSparkle(36, 56, Math.round(p1 * 9));
    drawSparkle(117, 78, Math.round(p2 * 7));
  }

  buildBottle();
  base.set(buf);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(base);
    drawSheen(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_water_bottle_mono;
},
function(){
const daily_alarm_clock_blue_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = clamp(((x - x0) * ax + (y - y0) * ay) / L, 0, 1);
        const ex = x - (x0 + ax * t), ey = y - (y0 + ay * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, t, ex, ey, r) : fn);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (w <= 1) dot(x, y, c);
      else for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (dx * dx + dy * dy <= (w * w) / 3) dot(x + dx, y + dy, c);
      }
    }
  }

  function drawBell(cx, cy, ang, jitterX) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    paintLayer(() => {
      // Domed glossy metallic silver twin bell!
      for (let ly = -17; ly <= 7; ly++) {
        for (let lx = -21; lx <= 21; lx++) {
          const u = lx / 21;
          if (Math.abs(u) > 1) continue;
          const dome = -Math.sqrt(Math.max(0, 1 - u * u)) * 16;
          if (ly < dome || ly > 5) continue;
          const px = Math.round(cx + jitterX + lx * ca - ly * sa);
          const py = Math.round(cy + lx * sa + ly * ca);
          let d = 0.28 + u * 0.34 + (ly / 16) * 0.2;
          // Mirror-bright curved silver highlight on upper-left dome
          if (u > -0.68 && u < -0.18 && ly < -2) d = 0.0;
          if (ly > 2) d = 0.72; // crisp rim shadow under bell lip
          dot(px, py, ink(clamp(d, 0, 0.94), px, py));
        }
      }
    }, 3);
  }

  function drawClock(t) {
    const phase = (t / 24) * Math.PI * 2;
    // Energetic alternating bell jitter & center hammer striking!
    const bellJit = (t % 2 === 0 ? 1.8 : -1.8) * (Math.sin(phase) > -0.35 ? 1 : 0.4);
    const bodyBob = (t % 4 === 0) ? -1 : 0;
    const cx = 78, cy = 86 + bodyBob;
    const hammerAng = Math.sin(phase * 6) * 0.52;

    // Two angled shiny silver legs at bottom
    paintLayer(() => {
      cap(cx - 28, cy + 36, cx - 37, cy + 49, 4.8, 3.8, (x, y, tt, ex) => ex < 0 ? 1 : ink(0.6, x, y));
      cap(cx + 28, cy + 36, cx + 37, cy + 49, 4.8, 3.8, (x, y, tt, ex) => ex < 0 ? 1 : ink(0.68, x, y));
      oval(cx - 37, cy + 50, 4.8, 2.8, 2);
      oval(cx + 37, cy + 50, 4.8, 2.8, 2);
    }, 2);

    // Metallic bell mounting posts & central top arch bridge
    paintLayer(() => {
      cap(cx - 24, cy - 34, cx - 31, cy - 48, 3.6, 3.6, (x, y, tt, ex) => ex < 0 ? 1 : 2);
      cap(cx + 24, cy - 34, cx + 31, cy - 48, 3.6, 3.6, (x, y, tt, ex) => ex < 0 ? 1 : 2);
      // Central hammer shaft & ball striker swinging back and forth!
      const hx = cx + Math.sin(hammerAng) * 18;
      const hy = cy - 42 - Math.cos(hammerAng) * 18;
      cap(cx, cy - 40, hx, hy, 2.2, 2.2, 2);
      oval(hx, hy, 4.6, 4.6, (x, y, u, v) => (u < -0.2 && v < -0.2) ? 1 : ink(0.45 + u * 0.25, x, y));
    }, 2);

    // Two glossy domed silver twin bells vibrating side-to-side!
    drawBell(cx - 33, cy - 46, -0.58, bellJit);
    drawBell(cx + 33, cy - 46,  0.58, -bellJit);

    // Crisp comic ringing vibration arcs radiating outward from both bells!
    if (t % 2 === 0 || Math.sin(phase) > -0.2) {
      for (const side of [-1, 1]) {
        const bx = cx + side * 49, by = cy - 52;
        const spread = (t & 1) ? 4 : 0;
        for (let a = -0.65; a <= 0.65; a += 0.14) {
          const rx = side > 0 ? Math.cos(a) : -Math.cos(a);
          const ry = Math.sin(a);
          dot(Math.round(bx + rx * (6 + spread)), Math.round(by + ry * 12), 2);
          dot(Math.round(bx + rx * (12 + spread)), Math.round(by + ry * 15), 2);
        }
      }
    }

    // Thick iconic BLUE rounded analog clock outer body casing!
    paintLayer(() => {
      oval(cx, cy, 45.5, 45.5, (x, y, u, v) => {
        const r = Math.hypot(u, v);
        if (r > 0.78) {
          // Rich blue glossy casing ring (48-68% Bayer dither + crisp white rim sheen!)
          let d = 0.48 + u * 0.24 + v * 0.22;
          if (u < -0.4 && v < -0.35 && r < 0.92) d = 0.0;
          if (r > 0.93) d += 0.22;
          return ink(clamp(d, 0, 0.95), x, y);
        }
        // Dark metallic inner bezel ring surrounding dial face
        if (r > 0.73) return 2;
        // Luminous pure-white circular analog clock face!
        if (v < -0.58 && r > 0.56) return ink(0.12, x, y); // crisp subtle inner rim shadow
        return 1;
      });
    }, 3);

    // 12 crisp hour tick marks (NO numbers/text!)
    for (let h = 0; h < 12; h++) {
      const a = h * (Math.PI / 6);
      const r0 = (h % 3 === 0) ? 24 : 27;
      const r1 = 30.5;
      line(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, 2, h % 3 === 0 ? 2 : 1);
    }

    // Classic thick hour hand, long minute hand, & sweeping thin second hand!
    line(cx, cy, cx - 12, cy - 11, 2, 3); // hour hand (~10 o'clock)
    line(cx, cy, cx + 15, cy - 16, 2, 2); // minute hand (~10:10)
    // Animated thin sweeping second/alarm hand ticking briskly!
    const secAng = phase - Math.PI / 2;
    line(cx, cy, cx + Math.cos(secAng) * 23, cy + Math.sin(secAng) * 23, 2, 1);

    // Central glossy brass-dark pivot hub pin
    oval(cx, cy, 4.0, 4.0, 2);
    dot(cx - 1, cy - 1, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);
    drawClock(t);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_alarm_clock_blue_mono;
},
function(){
const daily_bath_duck_mono = (() => {
  const S = 156, N = S * S;
  const BLACK = 0xff1a1010, WHITE = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const bayer = (x, y) => (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ink = (d, x, y) => bayer(x, y) < d ? 2 : 1;

  let cur = buf, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function paintLayer(fn, edge = 2) {
    cur = tmp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge), x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge), y1 = Math.min(S - 3, by1 + edge);
    const r2 = edge * edge + 0.4;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let dy = -edge; dy <= edge && !hit; dy++) {
          const yy = y + dy;
          if (yy < by0 || yy > by1) continue;
          for (let dx = -edge; dx <= edge; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const xx = x + dx;
            if (xx >= bx0 && xx <= bx1 && tmp[yy * S + xx]) { hit = true; break; }
          }
        }
        if (hit) buf[i] = 2;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = S, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function xfPt(x, y, ox, oy, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [ox + (x - ox) * ca - (y - oy) * sa, oy + (x - ox) * sa + (y - oy) * ca];
  }

  function drawDuck(bobY, tilt) {
    const px = 78, py = 92 + bobY;
    const xf = (x, y) => xfPt(x, y + bobY, px, py, tilt);

    paintLayer(() => {
      // Back orange duck bill lip (medium-dark hatched orange tone contrasting with light yellow body!)
      const b0 = xf(106, 56), b1 = xf(124, 59), b2 = xf(121, 66), b3 = xf(104, 65);
      poly([b0, b1, b2, b3], (x, y) => ink(clamp(0.46 + (((x + y) % 3) === 0 ? 0.2 : 0), 0.25, 0.88), x, y));

      // Plump rounded yellow rubber duck body! (Bright airy sunny stipple so yellow reads bright!)
      const tailP = xf(37, 81);
      poly([xf(32, 69), xf(52, 77), xf(45, 96), xf(34, 88)], (x, y) => ink(clamp(0.06 + (y - 72) * 0.008, 0, 0.4), x, y));
      const bd = xf(72, 92);
      oval(bd[0], bd[1], 36.5, 25.5, (x, y, u, v) => {
        // Airy cheerful yellow rubber shading: clean bright white crown, light stipple lower curve
        let d = 0.03 + Math.max(0, v * 0.26 + u * 0.14);
        if (v < -0.35 && u < 0.25) d = 0.0; // crisp rubber duck gloss highlight
        if (v > 0.55) d = 0.28 + u * 0.14;
        return ink(clamp(d, 0, 0.72), x, y);
      }, tilt);

      // Cute plump neck & rounded head
      const hd = xf(92, 54);
      oval(hd[0], hd[1], 24.5, 22.8, (x, y, u, v) => {
        let d = 0.02 + Math.max(0, v * 0.22 + u * 0.18);
        if (u < -0.1 && v < -0.3) d = 0.0; // sunny glossy crown sheen!
        if (v > 0.62) d = 0.24 + u * 0.1;
        return ink(clamp(d, 0, 0.68), x, y);
      }, tilt);

      // Upper sculpted curved orange duck bill pointing right
      const ub = xf(114, 58);
      oval(ub[0], ub[1], 11.8, 6.2, (x, y, u, v) => {
        let d = 0.48 + u * 0.14 + v * 0.22;
        if (u < -0.2 && v < -0.35) d = 0.14; // bright upper bill sheen
        if (v > 0.45) d = 0.72;
        if (((x + y) % 3) === 0 && d > 0.25) d += 0.16;
        return ink(clamp(d, 0.06, 0.94), x, y);
      }, tilt + 0.08);
      // Smile mouth line dividing upper & lower bill
      const m0 = xf(105, 61), m1 = xf(123, 61);
      for (let i = 0; i <= 18; i++) {
        dot(Math.round(m0[0] + (m1[0] - m0[0]) * i / 18), Math.round(m0[1] + (m1[1] - m0[1]) * i / 18), 2);
      }

      // Cute soft cheek blush stipple patch under eye
      const ck = xf(98, 62);
      oval(ck[0], ck[1], 4.8, 2.8, (x, y) => ink(0.32, x, y), tilt);

      // Glossy round black eye with bright playful catchlight!
      const ey = xf(101, 49);
      oval(ey[0], ey[1], 4.8, 5.2, 2);
      oval(ey[0] - 1.4, ey[1] - 1.6, 1.8, 1.8, 1);

      // Sculpted little rubber wing ridge on side of duck body!
      const wg = xf(66, 92);
      oval(wg[0], wg[1], 18.5, 11.2, (x, y, u, v) => {
        const rr = Math.hypot(u, v);
        // Clean dark feather-arc underside outline separating wing from plump belly
        if (v > 0.65 || (u < -0.7 && v > -0.1) || (rr > 0.85 && v > 0.15)) return 2;
        let d = 0.04 + Math.max(0, v * 0.18 + u * 0.12);
        if (v < -0.35 && u < 0.2) d = 0.0;
        return ink(clamp(d, 0, 0.55), x, y);
      }, tilt - 0.18);

      // Tiny tail curl gloss dot
      oval(tailP[0] + 1, tailP[1] - 3, 2.5, 2.5, 1);
    }, 3);
  }

  function drawFoamBubble(cx, cy, r) {
    paintLayer(() => {
      oval(cx, cy, r, r * 0.92, (x, y, u, v) => {
        if (v > 0.45 && u > -0.45) return ink(0.24 + (v - 0.45) * 0.4, x, y);
        return 1;
      });
    }, 2);
  }

  function drawFloatingBubble(cx, cy, r) {
    if (r < 2) return;
    paintLayer(() => {
      oval(cx, cy, r, r, (x, y, u, v) => {
        const rr = Math.hypot(u, v);
        if (rr > 0.8) return 1;
        if (u < -0.22 && v < -0.22 && rr < 0.72) return 1;
        if (v > 0.32 && u > -0.15) return ink(0.26, x, y);
        return ink(0.05, x, y);
      });
    }, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    const phase = (t / 48) * Math.PI * 2;
    buf.fill(0);

    // Cheerful buoyant bobbing & gentle rocking pitch on bath foam!
    const bob = Math.sin(phase * 2) * 3.8;
    const tilt = Math.sin(phase) * 0.06;

    // Back foam bank peaking slightly behind the duck
    drawFoamBubble(30, 103 + Math.sin(phase) * 1.5, 12);
    drawFoamBubble(125, 103 + Math.cos(phase) * 1.5, 13);

    // Main cute yellow rubber ducky!
    drawDuck(bob, tilt);

    // Dark bathwater ripple band underneath front foam mound!
    paintLayer(() => {
      oval(78, 120, 56, 13, (x, y, u, v) => {
        let d = 0.46 + Math.max(0, v * 0.35);
        if (((x + Math.round(t * 0.6)) % 12) < 4 && v > 0.1) d = 0.12; // shimmering water ripples!
        return ink(clamp(d, 0.08, 0.88), x, y);
      });
    }, 2);

    // Fluffy billowing foreground ring of white bath soap foam bubbles!
    const foam = [
      [25, 113, 12], [41, 117, 13], [59, 120, 12.5], [78, 122, 13.5],
      [97, 119, 12.5], [116, 116, 13], [131, 111, 11.5]
    ];
    for (let i = 0; i < foam.length; i++) {
      const [fx, fy, fr] = foam[i];
      const swell = Math.sin(phase * 2 + i * 0.9) * 1.2;
      drawFoamBubble(fx, fy + swell, fr + (i & 1 ? 0.6 : 0));
    }

    // Floating soap bubbles rising gently on left & right & popping!
    const orbs = [
      { x: 26, off: 0.0, r: 7.5, y0: 96, y1: 30 },
      { x: 132, off: 0.35, r: 8.2, y0: 92, y1: 28 },
      { x: 40, off: 0.68, r: 5.0, y0: 88, y1: 42 }
    ];
    for (let i = 0; i < orbs.length; i++) {
      const b = orbs[i];
      const pr = ((t / 48) + b.off) % 1;
      const cx = b.x + Math.sin(phase * 2 + i * 1.8) * 3;
      const cy = b.y0 - pr * (b.y0 - b.y1);
      if (pr < 0.86) drawFloatingBubble(cx, cy, b.r * Math.min(1, pr * 5));
      else {
        const rr = Math.round(3 + ((pr - 0.86) / 0.14) * 5);
        for (let k = 0; k < 6; k++) {
          const a = k * (Math.PI / 3);
          dot(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr), 2);
        }
      }
    }

    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? BLACK : buf[i] === 1 ? WHITE : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return daily_bath_duck_mono;
}
]);
