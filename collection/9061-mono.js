window.pixelBatch("9061-mono",[
function(){
const sport_basketball_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper

  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const put = (x, y, c) => {
    const xi = x | 0;
    const yi = y | 0;
    if (xi >= 2 && yi >= 2 && xi < S - 2 && yi < S - 2) buf[yi * S + xi] = c;
  };
  const line = (x0, y0, x1, y1, c, r = 0) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (dx * i) / steps);
      const cy = Math.round(y0 + (dy * i) / steps);
      if (r <= 0) put(cx, cy, c);
      else {
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r * r + 0.4) put(cx + ox, cy + oy, c);
          }
        }
      }
    }
  };

  function drawShadow(cx, cy, rx, ry, density) {
    const x0 = Math.max(4, Math.floor(cx - rx - 1));
    const x1 = Math.min(S - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1));
    const y1 = Math.min(S - 5, Math.ceil(cy + ry + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const fall = Math.pow(1 - d, 0.72);
        const shade = density * fall;
        if (shade > 0.74 || bayer(x, y) < shade) {
          buf[y * S + x] = 1;
        }
      }
    }
  }

  function drawBall(cx, cy, rx, ry, rotAngle, impact) {
    const ca = Math.cos(rotAngle);
    const sa = Math.sin(rotAngle);
    const x0 = Math.max(4, Math.floor(cx - rx - 4));
    const x1 = Math.min(S - 5, Math.ceil(cx + rx + 4));
    const y0 = Math.max(4, Math.floor(cy - ry - 4));
    const y1 = Math.min(S - 5, Math.ceil(cy + ry + 4));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const ex = (x - cx) / rx;
        const ey = (y - cy) / ry;
        const d2 = ex * ex + ey * ey;
        const dist = Math.sqrt(d2);
        if (dist > 1.0 + 3.0 / Math.min(rx, ry)) continue;

        // Crisp 3px hand-inked outline
        if (dist > 1.0 - 0.1 / Math.min(rx, ry)) {
          buf[y * S + x] = 1;
          continue;
        }
        const z = Math.sqrt(Math.max(0, 1 - d2));
        // Normal rotated softly for subtle spin
        const nx = ex * ca - ey * sa;
        const ny = ex * sa + ey * ca;

        // Classic basketball seams in unit sphere space (with slight tilt)
        const lat = ny * 0.94 + z * 0.34;
        const lon = nx * 0.97 - z * 0.24;
        const ribCenter = Math.abs(nx);
        const ribEq = Math.abs(lat);
        const ribLeft = Math.abs(Math.hypot(nx + 1.02, ny * 0.78) - 0.72);
        const ribRight = Math.abs(Math.hypot(nx - 1.02, ny * 0.78) - 0.72);

        const seamW = 0.044;
        const isSeam =
          ribCenter < seamW ||
          ribEq < seamW ||
          ribLeft < seamW * 1.05 ||
          ribRight < seamW * 1.05;
        const isSeamLit =
          !isSeam &&
          (Math.abs(nx - 0.068) < 0.022 ||
            Math.abs(lat + 0.068) < 0.022 ||
            (nx < -0.15 && Math.abs(Math.hypot(nx + 1.02, ny * 0.78) - 0.775) < 0.024) ||
            (nx > 0.15 && Math.abs(Math.hypot(nx - 1.02, ny * 0.78) - 0.775) < 0.024));

        if (isSeam) {
          buf[y * S + x] = 1;
          continue;
        }

        // Top-left lighting model
        const ndl = clamp(-0.46 * ex - 0.56 * ey + 0.69 * z, 0, 1);
        let dark = clamp(1.0 - ndl * 1.18, 0, 1);

        // Specular crisp white highlight zone
        const spec = Math.hypot(ex + 0.38, ey + 0.42);
        if (spec < 0.24 && z > 0.65) {
          buf[y * S + x] = 2;
          continue;
        }
        if (isSeamLit && ndl > 0.28) {
          buf[y * S + x] = 2;
          continue;
        }

        // Subtle rim reflection on lower right for authentic sphere volume
        const rim = dist > 0.88 && ex > 0.18 && ey > 0.18 && z < 0.48;
        if (rim) dark *= 0.48;

        // Crisp pebbled leather dimple grid mapped softly on sphere surface
        const pu = (Math.atan2(nx, z) * 14 + 40) % 1;
        const pv = (Math.asin(clamp(ny, -1, 1)) * 14 + 40) % 1;
        const pebble = Math.hypot(pu - 0.5, pv - 0.5);
        const dimple = pebble < 0.19 && ((Math.floor(x / 3) + Math.floor(y / 3)) & 1) === 0;
        const jitter = (hash(Math.floor(lon * 24), Math.floor(lat * 24)) - 0.5) * 0.08;

        // Engraving cross-hatch band in deep shadow area
        let inkPx = false;
        if (dark > 0.72) {
          const hatch1 = ((x + y) % 3) === 0;
          const hatch2 = ((x - y + 400) % 4) === 0;
          inkPx = dark > 0.88 || hatch1 || (dark > 0.78 && hatch2) || bayer(x, y) < dark;
        } else if (dark > 0.42) {
          inkPx = bayer(x, y) < dark * 0.92 + jitter || (dimple && dark > 0.48);
        } else if (dark > 0.14) {
          inkPx = bayer(x, y) < dark * 0.66 || (dimple && ndl < 0.82);
        } else {
          inkPx = dimple && spec > 0.34;
        }

        // Slight extra dark contact band at bottom during floor squash
        if (impact > 0.4 && ey > 0.84) inkPx = true;

        buf[y * S + x] = inkPx ? 1 : 2;
      }
    }
  }

  const FRAMES = 24;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    // Clean parabolic dribble bounce: starts mid-high so frame 0 reads round & lively
    const u = f / FRAMES;
    const phase = (u + 0.25) % 1;
    const tri = phase < 0.5 ? phase * 2 : (1 - phase) * 2; // 0 top, 1 floor
    const bounce = tri * tri;
    const cyBase = 58 + bounce * 30; // 58..88

    // Crisp squash at impact, slight stretch on fast descent/ascent
    let rx = 41;
    let ry = 41;
    let impact = 0;
    if (bounce > 0.9) {
      const sq = (bounce - 0.9) / 0.1;
      impact = sq;
      rx = 41 + sq * 5.2;
      ry = 41 - sq * 5.2;
    } else if (bounce > 0.35 && bounce < 0.85) {
      const st = Math.sin(((bounce - 0.35) / 0.5) * Math.PI);
      rx = 41 - st * 1.8;
      ry = 41 + st * 2.0;
    }
    const cy = Math.min(130 - ry, cyBase + impact * 2.5);
    const floorY = 131;
    const shRx = 21 + bounce * 22;
    const shRy = 4.2 + bounce * 4.2;
    const shDens = 0.32 + bounce * 0.58;

    drawShadow(78, floorY, shRx, shRy, shDens);

    // Subtle speed motion lines during fast vertical travel
    if (phase > 0.18 && phase < 0.44) {
      const len = 9 + (phase - 0.18) * 28;
      line(34, cy - ry - 4, 34, Math.max(14, cy - ry - 4 - len), 1, 0);
      line(122, cy - ry - 6, 122, Math.max(14, cy - ry - 6 - len * 0.85), 1, 0);
      line(50, cy - ry - 9, 50, Math.max(14, cy - ry - 9 - len * 0.5), 1, 0);
      line(108, cy - ry - 9, 108, Math.max(14, cy - ry - 9 - len * 0.5), 1, 0);
    } else if (phase > 0.56 && phase < 0.82) {
      const len = 8 + (0.82 - phase) * 26;
      line(35, cy + ry + 5, 35, Math.min(130, cy + ry + 5 + len * 0.6), 1, 0);
      line(121, cy + ry + 5, 121, Math.min(130, cy + ry + 5 + len * 0.6), 1, 0);
    }

    // Crisp floor impact burst marks
    if (impact > 0.25) {
      const spread = 4 + impact * 10;
      line(24 - spread * 0.5, floorY - 3, 18 - spread * 0.7, floorY - 12, 1, 0);
      line(28 - spread * 0.3, floorY + 2, 19 - spread * 0.5, floorY - 2, 1, 0);
      line(132 + spread * 0.5, floorY - 3, 138 + spread * 0.7, floorY - 12, 1, 0);
      line(128 + spread * 0.3, floorY + 2, 137 + spread * 0.5, floorY - 2, 1, 0);
    }

    const rot = Math.sin(phase * Math.PI * 2) * 0.12;
    drawBall(78, cy, rx, ry, rot, impact);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_basketball_mono;
},
function(){
const sport_baseball_glove_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper
  const tmp = new Uint8Array(N);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    cur[yi * S + xi] = c;
    if (cur === tmp) {
      if (xi < bx0) bx0 = xi;
      if (xi > bx1) bx1 = xi;
      if (yi < by0) by0 = yi;
      if (yi > by1) by1 = yi;
    }
  }

  function part(fn, edge = 2) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge);
    const x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge);
    const y1 = Math.min(S - 3, by1 + edge);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let oy = -edge; oy <= edge && !hit; oy++) {
          const ny = y + oy;
          if (ny < by0 || ny > by1) continue;
          for (let ox = -edge; ox <= edge; ox++) {
            if (ox * ox + oy * oy > edge * edge + 0.5) continue;
            const nx = x + ox;
            if (nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) {
      tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
  }

  function leatherTone(x, y, baseDark) {
    const g = (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.14;
    const d = clamp(baseDark + g, 0, 1);
    if (d > 0.78) return ((x - y + 400) % 3 === 0 || bayer(x, y) < d) ? 1 : 2;
    if (d > 0.45) return (bayer(x, y) < d * 0.92 || ((x + y) % 6 === 0 && d > 0.58)) ? 1 : 2;
    return bayer(x, y) < d * 0.85 ? 1 : 2;
  }

  function capsule(ax, ay, bx, by, r0, r1, toneFn) {
    const x0 = Math.floor(Math.min(ax, bx) - Math.max(r0, r1) - 1);
    const x1 = Math.ceil(Math.max(ax, bx) + Math.max(r0, r1) + 1);
    const y0 = Math.floor(Math.min(ay, by) - Math.max(r0, r1) - 1);
    const y1 = Math.ceil(Math.max(ay, by) + Math.max(r0, r1) + 1);
    const vx = bx - ax;
    const vy = by - ay;
    const len2 = vx * vx + vy * vy || 1;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / len2, 0, 1);
        const cx = ax + vx * t;
        const cy = ay + vy * t;
        const r = r0 + (r1 - r0) * t;
        const dx = x - cx;
        const dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
        const u = dx / (r || 1);
        const v = dy / (r || 1);
        px(x, y, toneFn(x, y, u, v, z, t));
      }
    }
  }

  function line(ax, ay, bx, by, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(ax + ((bx - ax) * i) / n);
      const cy = Math.round(ay + ((by - ay) * i) / n);
      if (r <= 0) px(cx, cy, c);
      else {
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r * r + 0.4) px(cx + ox, cy + oy, c);
          }
        }
      }
    }
  }

  function dashedStitch(ax, ay, bx, by, step = 6) {
    const dist = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.floor(dist / step));
    for (let i = 0; i <= n; i += 1) {
      const t0 = i / (n + 0.4);
      const t1 = Math.min(1, t0 + 0.42 / (n + 0.4));
      line(
        ax + (bx - ax) * t0,
        ay + (by - ay) * t0,
        ax + (bx - ax) * t1,
        ay + (by - ay) * t1,
        2,
        0
      );
    }
  }

  function drawLaceX(cx, cy, s) {
    part(() => {
      line(cx - s, cy - s, cx + s, cy + s, 2, 1);
      line(cx - s, cy + s, cx + s, cy - s, 2, 1);
    }, 1);
  }

  function drawGloveBase() {
    // Webbing back net between thumb and index finger
    part(() => {
      for (let y = 34; y <= 78; y++) {
        for (let x = 28; x <= 68; x++) {
          const dx = x - 48;
          const dy = y - 56;
          if (dx * dx * 0.8 + dy * dy * 0.65 > 290) continue;
          const grid = ((x + y) % 9 < 3) || ((x - y + 200) % 9 < 3);
          const shade = grid ? (bayer(x, y) < 0.3 ? 1 : 2) : 1;
          px(x, y, shade);
        }
      }
    }, 2);

    // 4 leather fingers (pinky to index, right to left)
    const fingers = [
      [109, 98, 120, 48, 13, 10, 0.56],
      [96, 86, 103, 30, 14, 11, 0.46],
      [80, 82, 81, 24, 14.5, 11.5, 0.36],
      [62, 82, 57, 30, 14, 11.5, 0.30]
    ];
    for (let k = 0; k < fingers.length; k++) {
      const [ax, ay, bx, by, r0, r1, base] = fingers[k];
      part(() => {
        capsule(ax, ay, bx, by, r0, r1, (x, y, u, v, z, t) => {
          const lit = clamp(-0.55 * u - 0.35 * v + 0.72 * z, 0, 1);
          let d = base + (1 - lit) * 0.48 + (1 - t) * 0.14;
          if (u < -0.58 && t > 0.25) return 2;
          return leatherTone(x, y, d);
        });
        // Knuckle crease ticks
        const mx = (ax + bx) * 0.5;
        const my = (ay + by) * 0.5;
        line(mx - 6, my + 2, mx + 6, my + 1, 1, 0);
        line(mx - 5, my + 4, mx + 5, my + 3, 2, 0);
      }, 2);
    }

    // Lacing strap connecting top tips of fingers
    part(() => {
      line(56, 36, 119, 52, 2, 2);
    }, 1);
    drawLaceX(70, 39, 3);
    drawLaceX(92, 45, 3);
    drawLaceX(111, 50, 3);

    // Thumb curved strongly on left
    part(() => {
      capsule(48, 108, 25, 58, 17, 12.5, (x, y, u, v, z, t) => {
        const lit = clamp(-0.62 * u - 0.4 * v + 0.65 * z, 0, 1);
        if (u < -0.5 && lit > 0.55) return 2;
        return leatherTone(x, y, 0.24 + (1 - lit) * 0.5 + (1 - t) * 0.1);
      });
      // Thumb tip lacing cross
      line(21, 58, 30, 56, 2, 0);
      line(22, 62, 31, 60, 1, 0);
      dashedStitch(34, 65, 51, 98, 7);
    }, 2);

    // Main padded palm & pocket bowl
    part(() => {
      for (let y = 58; y <= 134; y++) {
        for (let x = 34; x <= 123; x++) {
          const ex = (x - 77) / 44;
          const ey = (y - 96) / 37;
          const d = ex * ex + ey * ey;
          if (d > 1.0) continue;
          // Recessed darker palm pocket where ball rests
          const pxd = Math.hypot((x - 75) / 28, (y - 83) / 25);
          let tone = 0.34 + (ex * 0.22 + ey * 0.28);
          if (pxd < 1.0) {
            tone = 0.56 + (1 - pxd) * 0.32;
          }
          // Wrist heel pad highlight
          if (y > 106 && ex > -0.35 && ex < 0.65) {
            const hd = Math.abs(ey - 0.48);
            tone = hd < 0.16 ? 0.16 : 0.42 + ey * 0.2;
          }
          px(x, y, leatherTone(x, y, tone));
        }
      }
      // Pocket crease lines
      line(50, 96, 68, 108, 1, 1);
      line(68, 108, 94, 102, 1, 1);
      dashedStitch(44, 114, 106, 121, 7);
    }, 2);

    // Chunky wrist cuff & heel flap
    part(() => {
      capsule(54, 125, 108, 124, 12.5, 11.5, (x, y, u, v, z) => {
        const lit = clamp(-0.25 * u - 0.72 * v + 0.65 * z, 0, 1);
        if (v < -0.58) return 2;
        return leatherTone(x, y, 0.32 + (1 - lit) * 0.48);
      });
      // Button & lacing eyelet detail on heel strap
      for (let oy = -3; oy <= 3; oy++) {
        for (let ox = -3; ox <= 3; ox++) {
          if (ox * ox + oy * oy <= 9) px(96 + ox, 124 + oy, oy * oy + ox * ox <= 2 ? 2 : 1);
        }
      }
      dashedStitch(56, 125, 88, 125, 6);
    }, 2);

    // Decorative lacing crosses on outer palm edge
    drawLaceX(41, 88, 3);
    drawLaceX(113, 98, 3);
  }

  function drawBaseball(cx, cy, r, spin) {
    // Contact shadow inside glove pocket
    for (let y = Math.floor(cy + 8); y <= Math.ceil(cy + r + 14); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r + 6); x++) {
        const u = (x - (cx + 2)) / (r * 0.98);
        const v = (y - (cy + r * 0.85)) / 10;
        const d = u * u + v * v;
        if (d < 1 && bayer(x, y) < (1 - d) * 0.65) {
          if (x > 20 && x < S - 20 && y > 20 && y < S - 20) buf[y * S + x] = 1;
        }
      }
    }

    part(() => {
      const ca = Math.cos(spin);
      const sa = Math.sin(spin);
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const ex = (x - cx) / r;
          const ey = (y - cy) / r;
          const d2 = ex * ex + ey * ey;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          const ndl = clamp(-0.48 * ex - 0.54 * ey + 0.69 * z, 0, 1);

          // Rotated spherical coords for classic twin C-curve seams
          const rx = ex * ca - ey * sa;
          const ry = ex * sa + ey * ca;
          const leftArc = Math.abs(Math.hypot(rx + 0.98, ry * 0.86) - 0.72);
          const rightArc = Math.abs(Math.hypot(rx - 0.98, ry * 0.86) - 0.72);
          const onSeam = leftArc < 0.045 || rightArc < 0.045;

          // Bold diagonal stitch ticks along both seams
          const sAngleL = Math.atan2(ry * 0.86, rx + 0.98);
          const sAngleR = Math.atan2(ry * 0.86, rx - 0.98);
          const tickL = leftArc < 0.145 && Math.abs(((sAngleL * 6 + 20) % 1) - 0.5) < 0.14;
          const tickR = rightArc < 0.145 && Math.abs(((sAngleR * 6 + 20) % 1) - 0.5) < 0.14;

          if (onSeam || tickL || tickR) {
            px(x, y, 1);
            continue;
          }

          // Clean white baseball with crisp crescent shading
          const dark = clamp(1 - ndl * 1.24, 0, 1);
          if (dark > 0.65) {
            px(x, y, bayer(x, y) < dark * 0.82 ? 1 : 2);
          } else if (dark > 0.25) {
            px(x, y, bayer(x, y) < dark * 0.42 ? 1 : 2);
          } else {
            px(x, y, 2);
          }
        }
      }
    }, 2);
  }

  // Bake static glove so frame rendering stays ultra-fast
  const gloveLayer = new Uint8Array(N);
  buf.fill(0);
  drawGloveBase();
  gloveLayer.set(buf);

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.set(gloveLayer);

    // Ball pops softly up from pocket and settles back in
    const u = f / FRAMES;
    let pop = 0;
    if (u >= 0.15 && u <= 0.72) {
      const p = (u - 0.15) / 0.57;
      pop = Math.sin(p * Math.PI);
      pop = Math.pow(pop, 0.82);
    }
    const ballY = 82 - Math.round(pop * 26);
    const spin = pop * 0.55 - 0.18;

    // Small crisp impact/pop marks when ball lifts
    if (pop > 0.35 && pop < 0.92) {
      cur = buf;
      line(54, ballY + 26, 48, ballY + 34, 1, 0);
      line(96, ballY + 26, 102, ballY + 34, 1, 0);
      line(76, ballY - 29, 76, ballY - 35, 1, 0);
    }

    drawBaseball(76, ballY, 24, spin);

    // Subtle ground contact shadow beneath cuff
    for (let y = 136; y <= 145; y++) {
      for (let x = 44; x <= 114; x++) {
        const ex = (x - 79) / 34;
        const ey = (y - 140) / 4.2;
        const d = ex * ex + ey * ey;
        if (d < 1 && bayer(x, y) < (1 - d) * 0.55) buf[y * S + x] = 1;
      }
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_baseball_glove_mono;
},
function(){
const sport_pingpong_set_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper

  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function put(x, y, c) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi >= 3 && yi >= 3 && xi <= S - 4 && yi <= S - 4) buf[yi * S + xi] = c;
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function fillPoly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    x0 = Math.max(3, Math.floor(x0));
    y0 = Math.max(3, Math.floor(y0));
    x1 = Math.min(S - 4, Math.ceil(x1));
    y1 = Math.min(S - 4, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (inPoly(pts, x + 0.2, y + 0.2)) put(x, y, fn(x, y));
      }
    }
  }

  function line(ax, ay, bx, by, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(ax + ((bx - ax) * i) / n);
      const cy = Math.round(ay + ((by - ay) * i) / n);
      if (r <= 0) put(cx, cy, c);
      else {
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r * r + 0.4) put(cx + ox, cy + oy, c);
          }
        }
      }
    }
  }

  function polyOutline(pts, c, r = 1) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r);
    }
  }

  // Isometric tabletop corners
  const T = [78, 48];
  const R = [139, 80];
  const B = [79, 114];
  const L = [17, 81];
  const apronH = 12;
  const Rb = [139, 80 + apronH];
  const Bb = [79, 114 + apronH];
  const Lb = [17, 81 + apronH];

  // Bake table slab (net & ball drawn dynamically on top)
  const tableLayer = new Uint8Array(N);
  buf.fill(0);

  // Subtle grounded cast shadow under table corner
  const shPoly = [[18, 102], [79, 134], [139, 100], [79, 120]];
  fillPoly(shPoly, (x, y) => (bayer(x, y) < 0.34 ? 1 : 0));

  // Table legs peeking slightly beneath corners
  fillPoly([[73, 122], [85, 122], [85, 136], [73, 136]], (x, y) => (x < 78 ? (bayer(x, y) < 0.72 ? 1 : 2) : 1));
  polyOutline([[73, 122], [85, 122], [85, 136], [73, 136]], 1, 1);

  // Tabletop playing surface: rich engraved cross-hatch (reads as deep blue court in 1-bit)
  fillPoly([T, R, B, L], (x, y) => {
    const shade = 0.56 + ((x - 40) / 100) * 0.14 + ((y - 60) / 60) * 0.08;
    const h = ((x + y * 2) % 4 === 0) || bayer(x, y) < shade;
    return h ? 1 : 2;
  });

  // Crisp white painted tabletop borders
  line(T[0], T[1] + 4, R[0] - 8, R[1], 2, 1);
  line(R[0] - 8, R[1], B[0], B[1] - 4, 2, 1);
  line(B[0], B[1] - 4, L[0] + 8, L[1], 2, 1);
  line(L[0] + 8, L[1], T[0], T[1] + 4, 2, 1);

  // Center white service line running perpendicular to the net
  line(48, 65, 109, 97, 2, 1);

  // Side aprons: left mid-shaded, right deep inked woodcut shade
  fillPoly([L, B, Bb, Lb], (x, y) => (y > 92 && (x + y) % 3 === 0 ? 1 : bayer(x, y) < 0.78 ? 1 : 2));
  fillPoly([B, R, Rb, Bb], () => 1);
  // Crisp light trim stripe on left apron edge
  line(L[0] + 2, L[1] + 5, B[0] - 2, B[1] + 5, 2, 0);
  polyOutline([T, R, B, L], 1, 1);
  polyOutline([L, B, Bb, Lb], 1, 1);
  polyOutline([B, R, Rb, Bb], 1, 1);

  // Front edge bevel highlight
  line(L[0] + 2, L[1] + 1, B[0], B[1] + 1, 2, 0);
  line(B[0] + 1, B[1] + 1, R[0] - 2, R[1] + 1, 2, 0);

  tableLayer.set(buf);

  // Net posts endpoints crossing the diagonal of the table
  const nL = [41, 95];
  const nR = [115, 62];
  const netH = 31;

  function drawNet() {
    // Net top white tape band
    const lTop = [nL[0], nL[1] - netH];
    const rTop = [nR[0], nR[1] - netH];

    // Fine white/black diamond mesh grid with transparent air holes
    const cols = 14;
    const rows = 5;
    for (let c = 0; c <= cols; c++) {
      const t = c / cols;
      const bx = nL[0] + (nR[0] - nL[0]) * t;
      const by = nL[1] + (nR[1] - nL[1]) * t;
      line(bx, by, bx, by - netH + 3, 2, 0);
      line(bx + 1, by, bx + 1, by - netH + 3, 1, 0);
    }
    for (let r = 0; r <= rows; r++) {
      const k = r / rows;
      const yOff = k * (netH - 4);
      line(nL[0], nL[1] - yOff, nR[0], nR[1] - yOff, 2, 0);
      if (r < rows) line(nL[0], nL[1] - yOff + 1, nR[0], nR[1] - yOff + 1, 1, 0);
    }

    // Thick crisp white top tape rim with black outline
    line(lTop[0], lTop[1] + 2, rTop[0], rTop[1] + 2, 1, 2);
    line(lTop[0], lTop[1] + 2, rTop[0], rTop[1] + 2, 2, 1);
    line(lTop[0], lTop[1], rTop[0], rTop[1], 1, 0);
    line(lTop[0], lTop[1] + 5, rTop[0], rTop[1] + 5, 1, 0);

    // Sturdy left and right metal mounting posts & clamps
    for (const [px, py] of [nL, nR]) {
      line(px, py + 7, px, py - netH - 2, 1, 2);
      line(px - 1, py + 5, px - 1, py - netH - 1, 2, 0);
      // Base clamp foot
      fillPoly([[px - 5, py + 2], [px + 5, py + 2], [px + 5, py + 11], [px - 5, py + 11]], (x) => (x < px ? 2 : 1));
      polyOutline([[px - 5, py + 2], [px + 5, py + 2], [px + 5, py + 11], [px - 5, py + 11]], 1, 1);
    }
  }

  function drawBall(cx, cy, r) {
    const x0 = Math.floor(cx - r - 3);
    const x1 = Math.ceil(cx + r + 3);
    const y0 = Math.floor(cy - r - 3);
    const y1 = Math.ceil(cy + r + 3);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const ex = (x - cx) / r;
        const ey = (y - cy) / r;
        const d2 = ex * ex + ey * ey;
        const dist = Math.sqrt(d2);
        if (dist > 1.24) continue;
        if (dist > 0.96) {
          put(x, y, 1);
          continue;
        }
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const ndl = clamp(-0.5 * ex - 0.56 * ey + 0.66 * z, 0, 1);
        const dark = clamp(1 - ndl * 1.22, 0, 1);
        if (Math.hypot(ex + 0.35, ey + 0.35) < 0.25) put(x, y, 2);
        else if (dark > 0.62) put(x, y, bayer(x, y) < dark * 0.92 ? 1 : 2);
        else if (dark > 0.24) put(x, y, bayer(x, y) < dark * 0.45 ? 1 : 2);
        else put(x, y, 2);
      }
    }
  }

  function drawRing(cx, cy, rx, ry) {
    const n = 24;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      put(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 2);
    }
  }

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.set(tableLayer);

    // Ping-pong ball arc left <-> right over the net
    const u = f / FRAMES;
    const ping = u < 0.5 ? u * 2 : (1 - u) * 2; // 0 left bounce -> 1 right bounce
    const arcH = 4 * ping * (1 - ping); // 0 at ends, 1 high over net
    const bx = 37 + ping * 81;
    const groundY = 74 + ping * 12;
    const by = groundY - arcH * 46 - 10;

    // Shadow ellipse gliding on tabletop beneath the ball
    const shRx = 7.5 + (1 - arcH) * 2.5;
    const shRy = 3.2 + (1 - arcH) * 1.2;
    for (let y = Math.floor(groundY - shRy); y <= Math.ceil(groundY + shRy); y++) {
      for (let x = Math.floor(bx - shRx); x <= Math.ceil(bx + shRx); x++) {
        const dx = (x - bx) / shRx;
        const dy = (y - groundY) / shRy;
        if (dx * dx + dy * dy < 1 && bayer(x, y) < 0.45 + (1 - arcH) * 0.4) put(x, y, 1);
      }
    }

    // Bounce impact ring on contact ends
    if (ping < 0.14) drawRing(37, 75, 5 + ping * 42, 2.5 + ping * 18);
    if (ping > 0.86) drawRing(118, 87, 5 + (1 - ping) * 42, 2.5 + (1 - ping) * 18);

    // Motion arc dash trail behind ball
    const dir = u < 0.5 ? -1 : 1;
    for (let k = 1; k <= 3; k++) {
      const p2 = clamp(ping + dir * k * 0.085, 0, 1);
      const a2 = 4 * p2 * (1 - p2);
      const tx = 37 + p2 * 81;
      const ty = 74 + p2 * 12 - a2 * 46 - 10;
      put(tx, ty, 1);
      put(tx + 1, ty, 1);
      put(tx, ty + 1, 1);
    }

    // Draw net behind ball when ball is on near side, in front when ball is behind net
    const ballNear = u < 0.5 ? ping < 0.48 : ping < 0.48;
    if (ballNear) {
      drawNet();
      drawBall(bx, by, 10.5);
    } else {
      drawBall(bx, by, 10.5);
      drawNet();
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_pingpong_set_mono;
},
function(){
const sport_badminton_racket_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper
  const tmp = new Uint8Array(N);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function px(x, y, c) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    cur[yi * S + xi] = c;
    if (cur === tmp) {
      if (xi < bx0) bx0 = xi;
      if (xi > bx1) bx1 = xi;
      if (yi < by0) by0 = yi;
      if (yi > by1) by1 = yi;
    }
  }

  function part(fn, edge = 2) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge);
    const x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge);
    const y1 = Math.min(S - 3, by1 + edge);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let oy = -edge; oy <= edge && !hit; oy++) {
          const ny = y + oy;
          if (ny < by0 || ny > by1) continue;
          for (let ox = -edge; ox <= edge; ox++) {
            if (ox * ox + oy * oy > edge * edge + 0.5) continue;
            const nx = x + ox;
            if (nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) {
      tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
  }

  function line(ax, ay, bx, by, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(ax + ((bx - ax) * i) / n);
      const cy = Math.round(ay + ((by - ay) * i) / n);
      if (r <= 0) px(cx, cy, c);
      else {
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r * r + 0.4) px(cx + ox, cy + oy, c);
          }
        }
      }
    }
  }

  function capsule(ax, ay, bx, by, r0, r1, fn) {
    const x0 = Math.floor(Math.min(ax, bx) - Math.max(r0, r1) - 1);
    const x1 = Math.ceil(Math.max(ax, bx) + Math.max(r0, r1) + 1);
    const y0 = Math.floor(Math.min(ay, by) - Math.max(r0, r1) - 1);
    const y1 = Math.ceil(Math.max(ay, by) + Math.max(r0, r1) + 1);
    const vx = bx - ax;
    const vy = by - ay;
    const len2 = vx * vx + vy * vy || 1;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / len2, 0, 1);
        const cx = ax + vx * t;
        const cy = ay + vy * t;
        const r = r0 + (r1 - r0) * t;
        const dx = x - cx;
        const dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const n = (-vx * dy + vy * dx) / (Math.sqrt(len2) * (r || 1));
        px(x, y, fn(x, y, n, t));
      }
    }
  }

  function drawRacket(dy) {
    const hCx = 94;
    const hCy = 60 + dy;
    const ang = Math.PI * 0.25; // rotated 45 deg top-right to bottom-left
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const rx = 31;
    const ry = 38;

    // Fine orthogonal string bed inside oval frame
    cur = buf;
    for (let y = Math.floor(hCy - 42); y <= Math.ceil(hCy + 42); y++) {
      for (let x = Math.floor(hCx - 42); x <= Math.ceil(hCx + 42); x++) {
        const dx = x - hCx;
        const dy2 = y - hCy;
        const u = dx * ca + dy2 * sa;
        const v = -dx * sa + dy2 * ca;
        const d = (u * u) / ((rx - 4) * (rx - 4)) + (v * v) / ((ry - 4) * (ry - 4));
        if (d > 1) continue;
        const m1 = ((Math.round(u + 60)) % 7) === 0;
        const m2 = ((Math.round(v + 60)) % 7) === 0;
        if (m1 || m2) {
          px(x, y, (m1 && m2) ? 1 : 2);
          if (m1) px(x + 1, y, 1);
          if (m2) px(x, y + 1, 1);
        }
      }
    }

    // Racket frame ring with crisp metallic highlight bevel
    part(() => {
      for (let y = Math.floor(hCy - 44); y <= Math.ceil(hCy + 44); y++) {
        for (let x = Math.floor(hCx - 44); x <= Math.ceil(hCx + 44); x++) {
          const dx = x - hCx;
          const dy2 = y - hCy;
          const u = dx * ca + dy2 * sa;
          const v = -dx * sa + dy2 * ca;
          const dOut = (u * u) / (rx * rx) + (v * v) / (ry * ry);
          const dIn = (u * u) / ((rx - 5.2) * (rx - 5.2)) + (v * v) / ((ry - 5.2) * (ry - 5.2));
          if (dOut <= 1 && dIn >= 1) {
            const lit = (-dx - dy2) > 0;
            const band = dOut < 0.86;
            px(x, y, lit ? (band ? 2 : bayer(x, y) < 0.4 ? 1 : 2) : (bayer(x, y) < 0.72 ? 1 : 2));
          }
        }
      }
      // Subtle painted accent stripes on frame shoulders
      for (const sgn of [-1, 1]) {
        const sx = hCx + sgn * 22;
        const sy = hCy + sgn * 22;
        line(sx - 3, sy + 2, sx + 3, sy - 2, 1, 1);
      }
    }, 2);

    // T-joint & narrow shaft
    part(() => {
      capsule(69, 85 + dy, 45, 109 + dy, 3.2, 3.2, (x, y, n) => (n < -0.25 ? 2 : 1));
      capsule(70, 84 + dy, 63, 91 + dy, 5.5, 4.0, (x, y, n) => (n < 0 ? 2 : 1));
    }, 2);

    // Grip cone & taped wrapped handle with spiral hatch
    part(() => {
      capsule(48, 106 + dy, 41, 113 + dy, 4.0, 6.2, (x, y, n) => (n < 0 ? 2 : bayer(x, y) < 0.65 ? 1 : 2));
      capsule(42, 112 + dy, 23, 131 + dy, 6.4, 7.0, (x, y, n, t) => {
        const wrap = ((Math.floor(t * 28 + n * 2.2)) % 4) === 0;
        if (wrap) return 1;
        return n < -0.35 ? 2 : bayer(x, y) < 0.48 + n * 0.35 ? 1 : 2;
      });
      // Butt cap collar
      capsule(24, 130 + dy, 20, 134 + dy, 7.8, 7.5, (x, y, n) => (n < 0 ? 2 : 1));
    }, 2);
  }

  function drawShuttle(cx, cy, tilt, spread) {
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    const rot = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

    // Flared white feathers skirt (rear feathers shaded with subtle engraving lines)
    const feathers = [
      [-15 - spread * 2.5, -30, -6, 0, 0.45],
      [-8 - spread * 1.2, -33, -3, 0, 0.25],
      [0, -34, 0, 0, 0.14],
      [8 + spread * 1.2, -33, 3, 0, 0.24],
      [15 + spread * 2.5, -30, 6, 0, 0.48]
    ];

    // Rear feathers first (darker inner fan)
    part(() => {
      for (const lx of [-11, -4, 4, 11]) {
        const p0 = rot(lx * 0.42, -6);
        const p1 = rot(lx * (1.2 + spread * 0.12), -30);
        capsule(p0[0], p0[1], p1[0], p1[1], 2.5, 4.2, (x, y, n) => (bayer(x, y) < 0.55 ? 1 : 2));
      }
    }, 1);

    // Front overlapping crisp white feathers with ink quills
    for (const [tx, ty, bx, by, shade] of feathers) {
      part(() => {
        const p0 = rot(bx, by - 5);
        const p1 = rot(tx, ty);
        capsule(p0[0], p0[1], p1[0], p1[1], 2.6, 5.2, (x, y, n, t) => {
          if (Math.abs(n) < 0.16) return 1; // central quill vein
          if (n > 0.35 && bayer(x, y) < shade) return 1;
          return t < 0.2 ? 1 : 2;
        });
      }, 1);
    }

    // Two woven binding thread bands across the feather shafts
    for (const h of [-13, -21]) {
      const w = h === -13 ? 11.5 : 15 + spread * 1.4;
      const a = rot(-w, h);
      const b = rot(w, h);
      part(() => line(a[0], a[1], b[0], b[1], 2, 1), 1);
    }

    // Cork head dome & dark collar ring
    part(() => {
      const b0 = rot(0, -4);
      const b1 = rot(0, 6);
      capsule(b0[0], b0[1], b1[0], b1[1], 8.6, 7.6, (x, y, n, t) => {
        if (t < 0.32) return 1; // dark collar tape
        return n < -0.1 ? 2 : bayer(x, y) < 0.25 + n * 0.48 ? 1 : 2;
      });
    }, 2);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    cur = buf;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 1);
      px(cx + i, cy + 1, 1);
      px(cx - 1, cy + i, 1);
      px(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, 2);
      px(cx, cy + i, 2);
    }
    px(cx - r - 1, cy, 1);
    px(cx + r + 1, cy, 1);
    px(cx, cy - r - 1, 1);
    px(cx, cy + r + 1, 1);
  }

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const a = (f / FRAMES) * Math.PI * 2;
    const bob = Math.sin(a) * 6;
    const racketDy = Math.round(Math.sin(a - 0.6) * 2.5);
    const tilt = -0.32 + Math.sin(a) * 0.14;
    const spread = (Math.sin(a * 2) * 0.5 + 0.5) * 2.2;

    drawRacket(racketDy);
    drawShuttle(48, 56 + bob, tilt, spread);

    // Light crisp sparkle near racket frame & floating wind ticks
    const sp = Math.round(5 * Math.max(0, Math.sin(a)));
    sparkle(117, 29 + racketDy, sp);
    if (Math.sin(a) > 0.2) {
      cur = buf;
      line(30, 72 + bob, 26, 80 + bob, 1, 0);
      line(64, 70 + bob, 60, 78 + bob, 1, 0);
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_badminton_racket_mono;
},
function(){
const sport_bowling_pin_ball_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper
  const tmp = new Uint8Array(N);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function px(x, y, c) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    cur[yi * S + xi] = c;
    if (cur === tmp) {
      if (xi < bx0) bx0 = xi;
      if (xi > bx1) bx1 = xi;
      if (yi < by0) by0 = yi;
      if (yi > by1) by1 = yi;
    }
  }

  function part(fn, edge = 2) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge);
    const x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge);
    const y1 = Math.min(S - 3, by1 + edge);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let oy = -edge; oy <= edge && !hit; oy++) {
          const ny = y + oy;
          if (ny < by0 || ny > by1) continue;
          for (let ox = -edge; ox <= edge; ox++) {
            if (ox * ox + oy * oy > edge * edge + 0.5) continue;
            const nx = x + ox;
            if (nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) {
      tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
  }

  // Bowling pin half-width profile (t=0 top crown .. t=1 base)
  function pinRadius(t) {
    if (t < 0.14) return 10.2 * Math.sin(((t / 0.14) * Math.PI) * 0.5);
    if (t < 0.25) return 10.2 - ((t - 0.14) / 0.11) * 3.1;
    if (t < 0.40) return 7.1 + ((t - 0.25) / 0.15) * 1.4;
    if (t < 0.72) return 8.5 + Math.sin(((t - 0.40) / 0.32) * Math.PI * 0.5) * 9.8;
    if (t < 0.90) return 18.3 - ((t - 0.72) / 0.18) * 3.3;
    return 15.0 - ((t - 0.90) / 0.10) * 2.2;
  }

  function drawPin(pivotX, pivotY, height, scale, tilt) {
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    part(() => {
      for (let ly = -height; ly <= 4; ly++) {
        const t = clamp((ly + height) / height, 0, 1);
        const r = pinRadius(t) * scale;
        const stripe = (t >= 0.25 && t <= 0.31) || (t >= 0.35 && t <= 0.41);
        for (let lx = Math.floor(-r - 1); lx <= Math.ceil(r + 1); lx++) {
          if (Math.abs(lx) > r) continue;
          const u = lx / (r || 1);
          const wx = pivotX + lx * ca - ly * sa;
          const wy = pivotY + lx * sa + ly * ca;
          // Crisp cylindrical 1-bit shading
          let c = 2;
          if (stripe) {
            // Bold double neck rings curved slightly down across front
            const curve = (1 - u * u) * 0.02;
            const st = t - curve;
            const inBand = (st >= 0.24 && st <= 0.30) || (st >= 0.34 && st <= 0.40);
            if (inBand) c = u < -0.32 ? (bayer(wx, wy) < 0.62 ? 1 : 2) : 1;
            else c = u > 0.38 ? (bayer(wx, wy) < 0.3 ? 1 : 2) : 2;
          } else {
            if (u > 0.36) c = bayer(wx, wy) < (u - 0.22) * 0.85 ? 1 : 2;
            else if (u < -0.58 && u > -0.78) c = 2; // specular streak
            else if (u < -0.78) c = bayer(wx, wy) < 0.16 ? 1 : 2;
            if (t > 0.94) c = 1;
          }
          px(wx, wy, c);
        }
      }
    }, 2);
  }

  function drawBall(cx, cy, r, highlightShift) {
    part(() => {
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const ex = (x - cx) / r;
          const ey = (y - cy) / r;
          const d2 = ex * ex + ey * ey;
          if (d2 > 1) continue;
          const z = Math.sqrt(1 - d2);
          const ndl = clamp(-0.48 * ex - 0.52 * ey + 0.70 * z, 0, 1);

          // Glossy dark bowling ball: rich black core with bright specular reflections
          const hx = ex + 0.38 - highlightShift;
          const hy = ey + 0.36;
          const mainSpec = Math.hypot(hx * 1.1, hy * 1.45);
          const subSpec = Math.hypot(ex + 0.18 - highlightShift * 0.6, ey + 0.58);
          if (mainSpec < 0.24 || subSpec < 0.11) {
            px(x, y, 2);
            continue;
          }

          // Lit upper-left crescent uses clean airy Bayer dither
          let inkDark = 1.0 - ndl * 0.96;
          if (Math.hypot(ex, ey) > 0.86 && ex > 0.2 && ey > 0.2) inkDark *= 0.56; // bounce rim light

          let c = 1;
          if (inkDark < 0.34) c = bayer(x, y) < inkDark * 1.08 ? 1 : 2;
          else if (inkDark < 0.68) c = bayer(x, y) < inkDark * 0.96 ? 1 : 2;
          else c = ((x + y) % 4 === 0 && inkDark < 0.84) ? 2 : 1;
          px(x, y, c);
        }
      }

      // Three crisp finger holes with inner rim highlight
      const holes = [
        [cx - 6 + highlightShift * 7, cy - 10, 4.1],
        [cx + 6 + highlightShift * 7, cy - 10, 4.1],
        [cx + 1 + highlightShift * 5, cy + 2, 4.8]
      ];
      for (const [hx, hy, hr] of holes) {
        for (let oy = -Math.ceil(hr + 1); oy <= Math.ceil(hr + 1); oy++) {
          for (let ox = -Math.ceil(hr + 1); ox <= Math.ceil(hr + 1); ox++) {
            const d = Math.hypot(ox, oy);
            if (d <= hr) px(hx + ox, hy + oy, 1);
            else if (d <= hr + 1.3 && ox > 0 && oy > 0) px(hx + ox, hy + oy, 2);
          }
        }
      }
    }, 2);
  }

  function drawFloorShadow() {
    for (let y = 118; y <= 136; y++) {
      for (let x = 22; x <= 134; x++) {
        const u = (x - 78) / 55;
        const v = (y - 127) / 8.8;
        const d = u * u + v * v;
        if (d < 1 && bayer(x, y) < (1 - d) * 0.72) buf[y * S + x] = 1;
      }
    }
  }

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const a = (f / FRAMES) * Math.PI * 2;
    drawFloorShadow();

    // Playful staggered tilt of the 3 pins
    const tCenter = Math.sin(a) * 0.05;
    const tLeft = -0.10 + Math.sin(a + 1.2) * 0.075;
    const tRight = 0.10 + Math.sin(a - 1.2) * 0.075;

    drawPin(78, 120, 92, 1.0, tCenter);
    drawPin(45, 123, 84, 0.94, tLeft);
    drawPin(111, 123, 84, 0.94, tRight);

    // Gentle sway of foreground ball + shifting specular glint
    const bx = 78 + Math.round(Math.sin(a) * 3.5);
    const by = 100 + Math.round(Math.abs(Math.sin(a)) * 1.5);
    drawBall(bx, by, 31, Math.sin(a) * 0.08);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_bowling_pin_ball_mono;
},
function(){
const sport_dumbbell_pair_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper
  const tmp = new Uint8Array(N);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function px(x, y, c) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    cur[yi * S + xi] = c;
    if (cur === tmp) {
      if (xi < bx0) bx0 = xi;
      if (xi > bx1) bx1 = xi;
      if (yi < by0) by0 = yi;
      if (yi > by1) by1 = yi;
    }
  }

  function part(fn, edge = 2) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge);
    const x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge);
    const y1 = Math.min(S - 3, by1 + edge);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let oy = -edge; oy <= edge && !hit; oy++) {
          const ny = y + oy;
          if (ny < by0 || ny > by1) continue;
          for (let ox = -edge; ox <= edge; ox++) {
            if (ox * ox + oy * oy > edge * edge + 0.5) continue;
            const nx = x + ox;
            if (nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) {
      tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function fillPoly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (inPoly(pts, x + 0.15, y + 0.15)) px(x, y, fn(x, y));
      }
    }
  }

  function line(ax, ay, bx, by, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(ax + ((bx - ax) * i) / n);
      const cy = Math.round(ay + ((by - ay) * i) / n);
      if (r <= 0) px(cx, cy, c);
      else {
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r * r + 0.4) px(cx + ox, cy + oy, c);
          }
        }
      }
    }
  }

  function hexPoints(cx, cy, rx, ry, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return pts;
  }

  function drawHexWeight(cx, cy, dx, dy, rx, ry, rot) {
    const front = hexPoints(cx, cy, rx, ry, rot);
    const back = hexPoints(cx + dx, cy + dy, rx, ry, rot);

    part(() => {
      // Extruded side facets between back & front hex
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        const quad = [front[i], front[j], back[j], back[i]];
        const mx = (front[i][0] + front[j][0]) * 0.5 - cx;
        const my = (front[i][1] + front[j][1]) * 0.5 - cy;
        const lit = clamp((-mx * 0.55 - my * 0.8) / rx + 0.5, 0, 1);
        fillPoly(quad, (x, y) => {
          if (lit > 0.72) return bayer(x, y) < 0.14 ? 1 : 2;
          if (lit > 0.42) return bayer(x, y) < 0.58 ? 1 : 2;
          return ((x + y) % 4 === 0 && lit > 0.2) ? 2 : 1;
        });
      }

      // Outer facet seam edges
      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        line(front[i][0], front[i][1], back[i][0], back[i][1], 1, 0);
        line(back[i][0], back[i][1], back[j][0], back[j][1], 1, 0);
      }

      // Front chamfered face (cast iron texture + bright bevel rim)
      const inner = hexPoints(cx, cy, rx * 0.74, ry * 0.74, rot);
      fillPoly(front, (x, y) => {
        const rel = (-0.5 * (x - cx) - 0.65 * (y - cy)) / rx;
        const dark = clamp(0.45 - rel * 0.58, 0.08, 0.85);
        return bayer(x, y) < dark ? 1 : 2;
      });
      fillPoly(inner, (x, y) => {
        const rel = (-0.35 * (x - cx) - 0.5 * (y - cy)) / rx;
        const dark = clamp(0.58 - rel * 0.42, 0.18, 0.88);
        return (((x - y + 300) % 5 === 0 && dark > 0.5) || bayer(x, y) < dark) ? 1 : 2;
      });

      // Crisp bright bevel edge on upper-left of inner hex
      line(inner[3][0], inner[3][1], inner[4][0], inner[4][1], 2, 0);
      line(inner[4][0], inner[4][1], inner[5][0], inner[5][1], 2, 0);

      for (let i = 0; i < 6; i++) {
        const j = (i + 1) % 6;
        line(front[i][0], front[i][1], front[j][0], front[j][1], 1, 0);
        line(inner[i][0], inner[i][1], inner[j][0], inner[j][1], 1, 0);
      }

      // Central metallic bolt boss dot
      for (let oy = -4; oy <= 4; oy++) {
        for (let ox = -4; ox <= 4; ox++) {
          const d = Math.hypot(ox, oy);
          if (d <= 4.2) px(cx + ox, cy + oy, ox + oy < -1 ? 2 : 1);
        }
      }
    }, 2);
  }

  function drawDumbbell(ax, ay, bx, by, scale) {
    const ux = bx - ax;
    const uy = by - ay;
    const len = Math.hypot(ux, uy) || 1;
    const tx = ux / len;
    const ty = uy / len;
    const nx = -ty;
    const ny = tx;
    const offX = tx * 11 * scale;
    const offY = ty * 11 * scale;

    // Far hex weight
    drawHexWeight(bx, by, offX, offY, 17 * scale, 21 * scale, Math.PI / 6);

    // Knurled cylindrical metal grip handle
    part(() => {
      const r = 6.6 * scale;
      for (let s = 0; s <= len; s += 0.6) {
        const cx = ax + tx * s;
        const cy = ay + ty * s;
        const isCollar = s < 8 || s > len - 8;
        const cr = isCollar ? r + 2.5 : r;
        for (let w = -cr; w <= cr; w += 0.6) {
          const x = cx + nx * w;
          const y = cy + ny * w;
          const u = w / cr; // -1 upper lit .. +1 lower shaded
          let c = 2;
          if (isCollar) {
            c = u < -0.18 ? 2 : u < 0.35 ? (bayer(x, y) < 0.45 ? 1 : 2) : 1;
          } else {
            // Crisp knurling diamond pattern on handle center
            const knurl = ((Math.round(s) + Math.round(w)) % 4 === 0) || ((Math.round(s) - Math.round(w) + 200) % 4 === 0);
            if (u < -0.52) c = 2;
            else if (u < 0.08) c = knurl ? 1 : 2;
            else if (u < 0.55) c = (knurl || bayer(x, y) < 0.65) ? 1 : 2;
            else c = 1;
          }
          px(x, y, c);
        }
      }
    }, 2);

    // Near hex weight overlapping front of bar
    drawHexWeight(ax, ay, -offX * 0.9, -offY * 0.9, 18.5 * scale, 22.5 * scale, Math.PI / 6);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    cur = buf;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 1);
      px(cx + i, cy + 1, 1);
      px(cx - 1, cy + i, 1);
      px(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, 2);
      px(cx, cy + i, 2);
    }
  }

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const a = (f / FRAMES) * Math.PI * 2;
    const lift1 = Math.round(Math.sin(a) * 8);
    const lift2 = Math.round(Math.sin(a + Math.PI * 0.72) * 8);

    // Motion lines showing energetic curling lift
    cur = buf;
    if (Math.abs(Math.cos(a)) > 0.35) {
      const dir = Math.cos(a) > 0 ? 1 : -1;
      line(30, 56 + lift1 + dir * 18, 30, 56 + lift1 + dir * 28, 1, 0);
      line(96, 44 + lift1 + dir * 18, 96, 44 + lift1 + dir * 28, 1, 0);
    }
    if (Math.abs(Math.cos(a + Math.PI * 0.72)) > 0.35) {
      const dir = Math.cos(a + Math.PI * 0.72) > 0 ? 1 : -1;
      line(60, 108 + lift2 + dir * 16, 60, 108 + lift2 + dir * 25, 1, 0);
      line(126, 98 + lift2 + dir * 16, 126, 98 + lift2 + dir * 25, 1, 0);
    }

    // Upper-left dumbbell & lower-right dumbbell
    drawDumbbell(40, 56 + lift1, 88, 42 + lift1, 0.96);
    drawDumbbell(70, 111 + lift2, 118, 97 + lift2, 1.0);

    // Crisp metallic glint stars
    sparkle(25, 34 + lift1, Math.round(4.5 * Math.max(0, Math.sin(a + 0.5))));
    sparkle(128, 72 + lift2, Math.round(4.5 * Math.max(0, Math.sin(a - 1.2))));

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_dumbbell_pair_mono;
},
function(){
const sport_jump_rope_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper
  const tmp = new Uint8Array(N);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function px(x, y, c) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    cur[yi * S + xi] = c;
    if (cur === tmp) {
      if (xi < bx0) bx0 = xi;
      if (xi > bx1) bx1 = xi;
      if (yi < by0) by0 = yi;
      if (yi > by1) by1 = yi;
    }
  }

  function part(fn, edge = 2) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge);
    const x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge);
    const y1 = Math.min(S - 3, by1 + edge);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let oy = -edge; oy <= edge && !hit; oy++) {
          const ny = y + oy;
          if (ny < by0 || ny > by1) continue;
          for (let ox = -edge; ox <= edge; ox++) {
            if (ox * ox + oy * oy > edge * edge + 0.5) continue;
            const nx = x + ox;
            if (nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) {
      tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
  }

  function capsule(ax, ay, bx, by, r0, r1, fn) {
    const x0 = Math.floor(Math.min(ax, bx) - Math.max(r0, r1) - 1);
    const x1 = Math.ceil(Math.max(ax, bx) + Math.max(r0, r1) + 1);
    const y0 = Math.floor(Math.min(ay, by) - Math.max(r0, r1) - 1);
    const y1 = Math.ceil(Math.max(ay, by) + Math.max(r0, r1) + 1);
    const vx = bx - ax;
    const vy = by - ay;
    const len2 = vx * vx + vy * vy || 1;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const t = clamp(((x - ax) * vx + (y - ay) * vy) / len2, 0, 1);
        const cx = ax + vx * t;
        const cy = ay + vy * t;
        const r = r0 + (r1 - r0) * t;
        const dx = x - cx;
        const dy = y - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 > r * r) continue;
        const n = (-vx * dy + vy * dx) / (Math.sqrt(len2) * (r || 1));
        px(x, y, fn(x, y, n, t));
      }
    }
  }

  function drawHandle(tipX, tipY, endX, endY, isRight) {
    part(() => {
      // Turned grip barrel with horizontal anti-slip grooves & bold shading
      capsule(tipX, tipY, endX, endY, 7.2, 8.8, (x, y, n, t) => {
        const sgn = isRight ? -n : n;
        // Ribbed grip bands along middle of handle
        const groove = t > 0.22 && t < 0.78 && (Math.floor(t * 24) % 3 === 0);
        if (groove) return sgn < -0.3 ? (bayer(x, y) < 0.4 ? 1 : 2) : 1;
        if (t < 0.14 || t > 0.86) return sgn < -0.1 ? 2 : 1; // white ferrule & dark pommel cap
        if (sgn < -0.38) return 2;
        if (sgn < 0.28) return bayer(x, y) < 0.42 + sgn * 0.45 ? 1 : 2;
        return 1;
      });
      // Metal swivel cap ring connecting to rope
      const ux = endX - tipX;
      const uy = endY - tipY;
      const len = Math.hypot(ux, uy) || 1;
      const fx = tipX - (ux / len) * 5;
      const fy = tipY - (uy / len) * 5;
      capsule(fx, fy, tipX, tipY, 4.4, 6.2, (x, y, n) => {
        const sgn = isRight ? -n : n;
        return sgn < 0 ? 2 : 1;
      });
    }, 2);
  }

  function drawRope(lx, ly, rx, ry, apexY, waveAmp, wavePhase) {
    const steps = 110;
    part(() => {
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const inv = 1 - t;
        // Quadratic bezier arch with lively secondary ripple wave
        const bx = inv * inv * lx + 2 * inv * t * 78 + t * t * rx;
        const baseY = inv * inv * ly + 2 * inv * t * apexY + t * t * ry;
        const ripple = Math.sin(t * Math.PI * 2 + wavePhase) * Math.sin(t * Math.PI) * waveAmp;
        const by = baseY + ripple;

        // Radius thickens subtly when rope swings closest to viewer (lower arc)
        const depthScale = clamp((apexY - 62) / 76, -0.5, 1);
        const rad = 5.4 + depthScale * 1.4 * Math.sin(t * Math.PI);

        for (let oy = -Math.ceil(rad); oy <= Math.ceil(rad); oy++) {
          for (let ox = -Math.ceil(rad); ox <= Math.ceil(rad); ox++) {
            const d = Math.hypot(ox, oy);
            if (d > rad) continue;
            const ny = oy / rad;
            const nx = ox / rad;
            // Glossy braided rope stripe pattern + bright top-left highlight ridge
            const braid = ((Math.floor(i * 0.65) + Math.floor((ox + oy) * 0.35)) % 5) === 0;
            if (ny < -0.25 && nx < 0.35) px(bx + ox, by + oy, 2);
            else if (braid && ny > -0.1) px(bx + ox, by + oy, 1);
            else px(bx + ox, by + oy, bayer(bx + ox, by + oy) < 0.15 + Math.max(0, ny) * 0.58 ? 1 : 2);
          }
        }
      }
    }, 2);
  }

  function drawDashArc(cx, cy, rx, ry, a0, a1) {
    cur = buf;
    const n = 22;
    for (let i = 0; i <= n; i++) {
      if ((i % 4) === 2 || (i % 4) === 3) continue;
      const a = a0 + ((a1 - a0) * i) / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 1);
    }
  }

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const a = (f / FRAMES) * Math.PI * 2;
    // Start gracefully arched downward at frame 0 (classic jump-rope U silhouette)
    const swing = Math.cos(a); // +1 low front U-arch .. -1 high back arch
    const bob = Math.round(Math.sin(a) * 4.5);

    // Handle positions pump rhythmically in small circles
    const lTipX = 33 + Math.round(Math.sin(a) * 2.5);
    const lTipY = 56 + bob;
    const lEndX = 20 + Math.round(Math.sin(a) * 1.5);
    const lEndY = 94 + bob;

    const rTipX = 123 - Math.round(Math.sin(a) * 2.5);
    const rTipY = 56 + bob;
    const rEndX = 136 - Math.round(Math.sin(a) * 1.5);
    const rEndY = 94 + bob;

    // Smooth U-arch apex swings cleanly from high ~22 to low ~136
    const apexCtrl = 108 + swing * 66;
    const safeApex = clamp(apexCtrl, 34, 174);
    const ropeFront = Math.sin(a) >= -0.15;

    // Soft wind dash arcs showing rope whip
    if (swing > 0.45) drawDashArc(78, 96, 36, 26, 0.35, 2.75);
    if (swing < -0.45) drawDashArc(78, 62, 34, 24, -2.75, -0.35);

    // Grounded subtle floor shadow reacting to rope height
    const shAlpha = clamp((swing + 0.3) * 0.42, 0.12, 0.54);
    for (let y = 128; y <= 137; y++) {
      for (let x = 36; x <= 120; x++) {
        const u = (x - 78) / 40;
        const v = (y - 132.5) / 4.2;
        const d = u * u + v * v;
        if (d < 1 && bayer(x, y) < (1 - d) * shAlpha) buf[y * S + x] = 1;
      }
    }

    const waveAmp = 1.6;
    if (ropeFront) {
      drawHandle(lTipX, lTipY, lEndX, lEndY, false);
      drawHandle(rTipX, rTipY, rEndX, rEndY, true);
      drawRope(lTipX, lTipY - 4, rTipX, rTipY - 4, safeApex, waveAmp, a);
    } else {
      drawRope(lTipX, lTipY - 4, rTipX, rTipY - 4, safeApex, waveAmp, a);
      drawHandle(lTipX, lTipY, lEndX, lEndY, false);
      drawHandle(rTipX, rTipY, rEndX, rEndY, true);
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_jump_rope_mono;
},
function(){
const toy_teddy_bear_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper
  const tmp = new Uint8Array(N);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  function px(x, y, c) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    cur[yi * S + xi] = c;
    if (cur === tmp) {
      if (xi < bx0) bx0 = xi;
      if (xi > bx1) bx1 = xi;
      if (yi < by0) by0 = yi;
      if (yi > by1) by1 = yi;
    }
  }

  function part(fn, edge = 2) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge);
    const x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge);
    const y1 = Math.min(S - 3, by1 + edge);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let oy = -edge; oy <= edge && !hit; oy++) {
          const ny = y + oy;
          if (ny < by0 || ny > by1) continue;
          for (let ox = -edge; ox <= edge; ox++) {
            if (ox * ox + oy * oy > edge * edge + 0.5) continue;
            const nx = x + ox;
            if (nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) {
      tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
  }

  function furShade(x, y, dark) {
    const tuft = (hash(Math.floor(x / 3), Math.floor(y / 2)) - 0.5) * 0.14;
    const d = clamp(dark + tuft, 0, 1);
    const stroke = ((x + y * 2) % 7 === 0) && d > 0.38;
    if (d > 0.72) return (bayer(x, y) < d * 0.94 || stroke) ? 1 : 2;
    if (d > 0.28) return (bayer(x, y) < d * 0.78 || (stroke && d > 0.45)) ? 1 : 2;
    return bayer(x, y) < d * 0.45 ? 1 : 2;
  }

  function oval(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx;
        const dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        px(x, y, fn(x, y, u, v, z));
      }
    }
  }

  function line(ax, ay, bx, by, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(ax + ((bx - ax) * i) / n);
      const cy = Math.round(ay + ((by - ay) * i) / n);
      if (r <= 0) px(cx, cy, c);
      else {
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r * r + 0.4) px(cx + ox, cy + oy, c);
          }
        }
      }
    }
  }

  function drawArm(sx, sy, ang, isLeft) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const mx = sx + (isLeft ? -16 : 16) * ca;
    const my = sy + Math.abs(sa) * -10 + (isLeft ? -16 : 16) * sa * (isLeft ? 1 : -1);
    const dir = isLeft ? -1 : 1;
    const tx = sx + dir * Math.cos(ang) * 19;
    const ty = sy + Math.sin(ang) * 19;
    part(() => {
      oval(mx * 0 + tx, my * 0 + ty, 14, 10.5, (x, y, u, v, z) => {
        const ndl = clamp(-0.45 * u - 0.55 * v + 0.7 * z, 0, 1);
        return furShade(x, y, 0.24 + (1 - ndl) * 0.56);
      }, dir * ang);
      // Small pale paw pad oval on waving tip
      const px0 = sx + dir * Math.cos(ang) * 24;
      const py0 = sy + Math.sin(ang) * 24;
      oval(px0, py0, 4.5, 3.8, (x, y, u, v) => (v > 0.35 && bayer(x, y) < 0.35 ? 1 : 2), dir * ang);
    }, 2);
  }

  function drawBow(cx, cy) {
    part(() => {
      // Ribbon tails hanging cleanly down over chest
      oval(cx - 7, cy + 10, 4.2, 7.5, (x, y, u) => (u > 0.3 ? 1 : bayer(x, y) < 0.65 ? 1 : 2), 0.38);
      oval(cx + 7, cy + 10, 4.2, 7.5, (x, y, u) => (u < -0.25 ? (bayer(x, y) < 0.6 ? 1 : 2) : 1), -0.38);
      // Two sculpted ribbon bow loops (dark velvet 1-bit tone with white inner folds)
      oval(cx - 11, cy + 1, 9.5, 5.8, (x, y, u, v) => {
        if (Math.abs(v) < 0.28 && Math.abs(u) < 0.55) return 2;
        return bayer(x, y) < 0.82 ? 1 : 2;
      }, -0.22);
      oval(cx + 11, cy + 1, 9.5, 5.8, (x, y, u, v) => {
        if (Math.abs(v) < 0.28 && Math.abs(u) < 0.55) return 2;
        return bayer(x, y) < 0.86 ? 1 : 2;
      }, 0.22);
      // Center knot
      oval(cx, cy + 1, 5.2, 4.8, (x, y, u, v) => (u < -0.2 && v < -0.2 ? 2 : 1));
    }, 2);
  }

  function drawHead(cx, cy, tilt, blink) {
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    const rot = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

    // Left and right ears behind head
    for (const sgn of [-1, 1]) {
      const e = rot(sgn * 25, -24);
      part(() => {
        oval(e[0], e[1], 13.5, 13.0, (x, y, u, v, z) => {
          const ndl = clamp(-0.4 * u - 0.5 * v + 0.72 * z, 0, 1);
          return furShade(x, y, 0.28 + (1 - ndl) * 0.55);
        }, tilt);
        // Pale concave inner ear patch
        const ie = rot(sgn * 24, -23);
        oval(ie[0], ie[1], 7.4, 7.2, (x, y, u, v) => (bayer(x, y) < 0.14 + (u * sgn * -0.1 + v * 0.2) ? 1 : 2), tilt);
      }, 2);
    }

    // Round fluffy head
    part(() => {
      oval(cx, cy, 33, 28, (x, y, u, v, z) => {
        const ndl = clamp(-0.46 * u - 0.54 * v + 0.70 * z, 0, 1);
        return furShade(x, y, 0.18 + (1 - ndl) * 0.62);
      }, tilt);

      // Soft cheek blush hatching ticks
      for (const sgn of [-1, 1]) {
        const ch = rot(sgn * 19, 8);
        line(ch[0] - 4, ch[1] + 1, ch[0] - 1, ch[1] - 2, 1, 0);
        line(ch[0], ch[1] + 1, ch[0] + 3, ch[1] - 2, 1, 0);
      }

      // Stitched cream snout muzzle oval
      const mz = rot(0, 8.5);
      oval(mz[0], mz[1], 13.5, 10.2, (x, y, u, v) => (v > 0.45 && bayer(x, y) < 0.3 ? 1 : 2), tilt);

      // Cute glossy dark button nose + highlight speck
      const ns = rot(0, 4.5);
      oval(ns[0], ns[1], 5.6, 4.2, (x, y, u, v) => (u < -0.22 && v < -0.22 ? 2 : 1), tilt);

      // Stitched smiling W mouth
      const m0 = rot(0, 8.5);
      const m1 = rot(0, 12);
      const ml = rot(-5.5, 13.5);
      const mr = rot(5.5, 13.5);
      line(m0[0], m0[1], m1[0], m1[1], 1, 0);
      line(m1[0], m1[1], ml[0], ml[1], 1, 0);
      line(m1[0], m1[1], mr[0], mr[1], 1, 0);

      // Button eyes or happy blink arcs
      for (const sgn of [-1, 1]) {
        const ey = rot(sgn * 13.5, -3.5);
        if (blink) {
          line(ey[0] - 4, ey[1] + 1, ey[0], ey[1] - 2, 1, 1);
          line(ey[0], ey[1] - 2, ey[0] + 4, ey[1] + 1, 1, 1);
        } else {
          oval(ey[0], ey[1], 4.2, 4.8, (x, y, u, v) => (u < -0.15 && v < -0.25 && Math.hypot(u + 0.3, v + 0.38) < 0.45 ? 2 : 1), tilt);
        }
      }
    }, 2);
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    cur = buf;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 1);
      px(cx + i, cy + 1, 1);
      px(cx - 1, cy + i, 1);
      px(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, 2);
      px(cx, cy + i, 2);
    }
  }

  const FRAMES = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const a = (f / FRAMES) * Math.PI * 2;
    const tilt = Math.sin(a) * 0.11;
    const armWaveL = -0.35 + Math.sin(a * 2) * 0.42;
    const armWaveR = -0.35 - Math.sin(a * 2) * 0.42;
    const blink = f === 30 || f === 31 || f === 32;

    // Ground contact shadow
    for (let y = 128; y <= 140; y++) {
      for (let x = 36; x <= 120; x++) {
        const u = (x - 78) / 41;
        const v = (y - 134) / 5.5;
        const d = u * u + v * v;
        if (d < 1 && bayer(x, y) < (1 - d) * 0.56) buf[y * S + x] = 1;
      }
    }

    // Waving plush arms behind torso edge
    drawArm(55, 92, armWaveL, true);
    drawArm(101, 92, armWaveR, false);

    // Chubby seated torso & pale belly patch
    part(() => {
      oval(78, 105, 29, 27, (x, y, u, v, z) => {
        const ndl = clamp(-0.42 * u - 0.52 * v + 0.72 * z, 0, 1);
        return furShade(x, y, 0.22 + (1 - ndl) * 0.62);
      });
      // Center seam stitch along belly
      oval(78, 108, 16, 15.5, (x, y, u, v) => (v > 0.35 && bayer(x, y) < 0.22 ? 1 : 2));
      line(78, 93, 78, 122, 1, 0);
      for (let y = 96; y <= 120; y += 6) line(76, y, 80, y, 1, 0);
    }, 2);

    // Two seated stubby feet showing cute paw pads
    for (const sgn of [-1, 1]) {
      const fx = 78 + sgn * 24;
      const fy = 122;
      part(() => {
        oval(fx, fy, 13.5, 13.5, (x, y, u, v, z) => {
          const ndl = clamp(-0.4 * u - 0.5 * v + 0.7 * z, 0, 1);
          return furShade(x, y, 0.28 + (1 - ndl) * 0.54);
        });
        // Pale oval paw pad & 3 little toes
        oval(fx, fy + 3.5, 6.2, 5.2, () => 2);
        oval(fx - 5.2, fy - 4.2, 2.2, 2.4, () => 2);
        oval(fx, fy - 5.6, 2.2, 2.5, () => 2);
        oval(fx + 5.2, fy - 4.2, 2.2, 2.4, () => 2);
      }, 2);
    }

    drawBow(78, 82);
    drawHead(78, 53, tilt, blink);

    sparkle(125, 29, Math.round(5.5 * Math.max(0, Math.sin(a * 2 + 0.8))));

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_teddy_bear_mono;
},
function(){
const toy_building_blocks_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper
  const tmp = new Uint8Array(N);
  let cur = buf;
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  function px(x, y, c) {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > S - 4 || yi > S - 4) return;
    cur[yi * S + xi] = c;
    if (cur === tmp) {
      if (xi < bx0) bx0 = xi;
      if (xi > bx1) bx1 = xi;
      if (yi < by0) by0 = yi;
      if (yi > by1) by1 = yi;
    }
  }

  function part(fn, edge = 2) {
    cur = tmp;
    bx0 = by0 = S;
    bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - edge);
    const x1 = Math.min(S - 3, bx1 + edge);
    const y0 = Math.max(2, by0 - edge);
    const y1 = Math.min(S - 3, by1 + edge);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          continue;
        }
        let hit = false;
        for (let oy = -edge; oy <= edge && !hit; oy++) {
          const ny = y + oy;
          if (ny < by0 || ny > by1) continue;
          for (let ox = -edge; ox <= edge; ox++) {
            if (ox * ox + oy * oy > edge * edge + 0.5) continue;
            const nx = x + ox;
            if (nx >= bx0 && nx <= bx1 && tmp[ny * S + nx]) {
              hit = true;
              break;
            }
          }
        }
        if (hit) buf[i] = 1;
      }
    }
    for (let y = by0; y <= by1; y++) {
      tmp.fill(0, y * S + bx0, y * S + bx1 + 1);
    }
  }

  function inPoly(pts, x, y) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  function fillPoly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const [x, y] of pts) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        if (inPoly(pts, x + 0.15, y + 0.15)) px(x, y, fn(x, y));
      }
    }
  }

  function line(ax, ay, bx, by, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(ax + ((bx - ax) * i) / n);
      const cy = Math.round(ay + ((by - ay) * i) / n);
      if (r <= 0) px(cx, cy, c);
      else {
        for (let oy = -r; oy <= r; oy++) {
          for (let ox = -r; ox <= r; ox++) {
            if (ox * ox + oy * oy <= r * r + 0.4) px(cx + ox, cy + oy, c);
          }
        }
      }
    }
  }

  function polyOutline(pts, c = 1, r = 0) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, r);
    }
  }

  function drawCube(x, y, w, h, d, style) {
    const front = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const top = [[x, y], [x + d, y - d * 0.55], [x + w + d, y - d * 0.55], [x + w, y]];
    const side = [[x + w, y], [x + w + d, y - d * 0.55], [x + w + d, y + h - d * 0.55], [x + w, y + h]];

    part(() => {
      // Top lit face
      fillPoly(top, (px0, py0) => {
        const grain = ((py0 + Math.floor(Math.sin(px0 * 0.14) * 1.4)) % 7 === 0);
        if (style === 'dark') return bayer(px0, py0) < 0.24 || grain ? 1 : 2;
        if (style === 'hatch') return bayer(px0, py0) < 0.16 ? 1 : 2;
        return grain && bayer(px0, py0) < 0.35 ? 1 : 2;
      });
      // Front face with distinct wooden pattern per block color
      fillPoly(front, (px0, py0) => {
        const wave = Math.sin(px0 * 0.18 + py0 * 0.04) * 1.6;
        const grain = (Math.floor(py0 + wave) % 8 === 0);
        if (style === 'dark') return ((px0 + py0) % 4 === 0 || bayer(px0, py0) < 0.52 || grain) ? 1 : 2;
        if (style === 'hatch') return ((px0 - py0 + 300) % 5 === 0 || bayer(px0, py0) < 0.34) ? 1 : 2;
        return (grain && py0 > y + 6) || bayer(px0, py0) < 0.10 ? 1 : 2;
      });
      // Shaded right side face
      fillPoly(side, (px0, py0) => {
        if (style === 'dark') return ((px0 + py0) % 3 === 0 || bayer(px0, py0) < 0.78) ? 1 : 2;
        if (style === 'hatch') return ((px0 + py0) % 4 === 0 || bayer(px0, py0) < 0.62) ? 1 : 2;
        return bayer(px0, py0) < 0.36 ? 1 : 2;
      });

      // Decorative recessed dot / wood motif on front faces
      if (style === 'dark') {
        // Subtle wood letter/pip carved frame
        const pad = 7;
        polyOutline([[x + pad, y + pad], [x + w - pad, y + pad], [x + w - pad, y + h - pad], [x + pad, y + h - pad]], 2, 0);
      } else if (style === 'hatch') {
        // Cute engraved circle ring on green block
        const cx = x + w * 0.5;
        const cy = y + h * 0.5;
        for (let a = 0; a < 28; a++) {
          const ang = (a / 28) * Math.PI * 2;
          px(cx + Math.cos(ang) * 11, cy + Math.sin(ang) * 11, 2);
        }
      } else {
        // Light wood knots on pale middle block
        line(x + 12, y + 12, x + 22, y + 12, 1, 0);
        line(x + 28, y + 20, x + 36, y + 20, 1, 0);
      }

      // Crisp white bevel highlight along front top edge
      line(x + 2, y + 2, x + w - 2, y + 2, 2, 0);
      polyOutline(top, 1, 0);
      polyOutline(front, 1, 0);
      polyOutline(side, 1, 0);
    }, 2);
  }

  function drawRoofBlock(dy, tilt) {
    const cx = 76;
    const baseY = 66 + dy;
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    const rot = (lx, ly) => [cx + lx * ca - ly * sa, baseY + lx * sa + ly * ca];

    const fl = rot(-26, 0);
    const fr = rot(26, 0);
    const ft = rot(-4, -30);
    const bt = rot(12, -39);
    const br = rot(40, -10);

    part(() => {
      // Shaded right roof slope (deep woodcut ink hatching)
      fillPoly([ft, bt, br, fr], (x, y) => {
        const stripe = ((x + y) % 3 === 0);
        return (stripe || bayer(x, y) < 0.78) ? 1 : 2;
      });
      // Front triangular gable face (bold cross-hatch reading as red painted wood)
      fillPoly([fl, ft, fr], (x, y) => {
        const wave = Math.sin(x * 0.25) * 1.1;
        const h1 = (Math.floor(y + wave) % 4 === 0);
        const h2 = ((x - y + 300) % 6 === 0);
        return (h1 || (h2 && bayer(x, y) < 0.65) || bayer(x, y) < 0.42) ? 1 : 2;
      });
      // Crisp bright bevel edge on left sunlit slope
      line(fl[0] + 2, fl[1] - 1, ft[0], ft[1] + 2, 2, 1);
      line(ft[0] + 1, ft[1] + 1, bt[0] - 1, bt[1] + 1, 2, 0);
      polyOutline([fl, ft, fr], 1, 0);
      polyOutline([ft, bt, br, fr], 1, 0);
    }, 2);
  }

  // Bake static bottom 3 blocks
  const baseLayer = new Uint8Array(N);
  buf.fill(0);
  // Subtle cast shadow under stack
  for (let y = 123; y <= 136; y++) {
    for (let x = 22; x <= 135; x++) {
      const u = (x - 78) / 56;
      const v = (y - 129.5) / 6;
      const d = u * u + v * v;
      if (d < 1 && bayer(x, y) < (1 - d) * 0.56) buf[y * S + x] = 1;
    }
  }
  drawCube(24, 96, 46, 33, 18, 'dark');
  drawCube(70, 96, 46, 33, 18, 'hatch');
  drawCube(47, 66, 46, 30, 18, 'light');
  baseLayer.set(buf);

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.set(baseLayer);

    // Top triangle block pops cheerfully upward and settles back
    const u = f / FRAMES;
    let hop = 0;
    if (u > 0.14 && u < 0.72) {
      const p = (u - 0.14) / 0.58;
      hop = Math.sin(p * Math.PI);
    }
    const dy = -Math.round(hop * 16);
    const tilt = Math.sin(u * Math.PI * 2) * 0.08 * hop;

    // Small crisp hop burst ticks on lift & land
    if (hop > 0.35 && hop < 0.85) {
      cur = buf;
      line(38, 60 + dy, 31, 56 + dy, 1, 0);
      line(118, 56 + dy, 125, 52 + dy, 1, 0);
      line(72, 26 + dy, 72, 20 + dy, 1, 0);
    }

    drawRoofBlock(dy, tilt);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_building_blocks_mono;
},
function(){
const toy_rubber_ball_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=transparent, 1=ink, 2=paper

  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  function drawShadow(cx, cy, rx, ry, dens) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d < 1 && bayer(x, y) < dens * Math.pow(1 - d, 0.7)) buf[y * S + x] = 1;
      }
    }
  }

  function panelTone(idx, x, y, dark) {
    // 6 crisp beach-ball panel patterns so every color wedge pops in pure 1-bit
    const p = ((idx % 6) + 6) % 6;
    if (p === 0) {
      // Bright glossy white panel
      return bayer(x, y) < dark * 0.45 ? 1 : 2;
    } else if (p === 1) {
      // Rich dark woodcut panel (reads as red/navy)
      return (bayer(x, y) < 0.72 + dark * 0.25 || ((x + y) % 4 === 0 && dark > 0.25)) ? 1 : 2;
    } else if (p === 2) {
      // Crisp diagonal stripe hatch (reads as yellow/gold)
      return (((x + y) % 5 === 0) || bayer(x, y) < 0.16 + dark * 0.6) ? 1 : 2;
    } else if (p === 3) {
      // Dense stippled mid-tone (reads as blue)
      return (((x - y + 300) % 4 === 0) || bayer(x, y) < 0.48 + dark * 0.44) ? 1 : 2;
    } else if (p === 4) {
      // Airy light dot halftone (reads as bright lime)
      return bayer(x, y) < 0.24 + dark * 0.56 ? 1 : 2;
    }
    // Classic cross-hatch panel (reads as green)
    return (((x + y) % 6 === 0) || ((x - y + 300) % 6 === 0) || bayer(x, y) < 0.36 + dark * 0.5) ? 1 : 2;
  }

  function drawBall(cx, cy, rx, ry, spin) {
    // Tilted polar axis so the white top button sits prominently near upper-front
    const tilt = 0.92;
    const ct = Math.cos(tilt);
    const st = Math.sin(tilt);

    for (let y = Math.floor(cy - ry - 4); y <= Math.ceil(cy + ry + 4); y++) {
      for (let x = Math.floor(cx - rx - 4); x <= Math.ceil(cx + rx + 4); x++) {
        if (x < 3 || y < 3 || x > S - 4 || y > S - 4) continue;
        const ex = (x - cx) / rx;
        const ey = (y - cy) / ry;
        const d2 = ex * ex + ey * ey;
        const dist = Math.sqrt(d2);
        if (dist > 1 + 2.8 / Math.min(rx, ry)) continue;
        if (dist > 1 - 0.1 / Math.min(rx, ry)) {
          buf[y * S + x] = 1;
          continue;
        }

        const z = Math.sqrt(Math.max(0, 1 - d2));
        // Rotate normal around X axis to tilt the polar button toward camera
        const py = ey * ct + z * st;
        const pz = -ey * st + z * ct;
        const px = ex;

        const polarDist = Math.hypot(px, pz);
        // Classic white rubber polar button patch with crisp black ring
        if (py < -0.78 && polarDist < 0.25) {
          buf[y * S + x] = polarDist > 0.20 ? 1 : 2;
          continue;
        }

        // Curved panel longitude seams
        const lon = Math.atan2(px, pz) + spin;
        const segW = (Math.PI * 2) / 6;
        const phase = ((lon % segW) + segW) % segW;
        const idx = Math.floor((((lon % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / segW);
        const onSeam = (phase < 0.068 || phase > segW - 0.068) && polarDist > 0.12;
        if (onSeam) {
          buf[y * S + x] = 1;
          continue;
        }

        // Glossy rubber highlight crescent (top-left)
        const spec = Math.hypot(ex + 0.36, ey + 0.38);
        if (spec < 0.19 && z > 0.65) {
          buf[y * S + x] = 2;
          continue;
        }
        const ndl = clamp(-0.46 * ex - 0.56 * ey + 0.69 * z, 0, 1);
        const dark = clamp(1.0 - ndl * 1.15, 0, 1);
        buf[y * S + x] = panelTone(idx, x, y, dark);
      }
    }
  }

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const u = f / FRAMES;
    // Start mid-bounce (round!) so frame 0 displays the full beach ball nicely
    const phase = (u + 0.18) % 1;
    const bounce = Math.abs(Math.sin(phase * Math.PI * 2));
    const lift = bounce * 22;
    let rx = 43;
    let ry = 43;
    if (bounce < 0.14) {
      const sq = (0.14 - bounce) / 0.14;
      rx = 43 + sq * 3.8;
      ry = 43 - sq * 3.8;
    }
    const cy = Math.min(128 - ry, 84 - lift);
    const spin = u * Math.PI * 2 + 0.55;

    drawShadow(78, 132, 42 - bounce * 16, 7.2 - bounce * 2.6, 0.72 - bounce * 0.36);
    drawBall(78, cy, rx, ry, spin);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_rubber_ball_mono;
}
]);
