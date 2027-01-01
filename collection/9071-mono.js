window.pixelBatch("9071-mono",[
function(){
const toy_wooden_train_mono = (() => {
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

  function rect(x, y, w, h, fn) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) px(i, j, fn(i, j));
    }
  }

  function circle(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) px(x, y, fn(x, y));
      }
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
      else circle(cx, cy, r, () => c);
    }
  }

  function drawWheel(cx, cy, r, angle) {
    part(() => {
      circle(cx, cy, r, (x, y) => {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r - 2.6) return 1;
        if (d < 3.6) return 2;
        const a = Math.atan2(y - cy, x - cx) - angle;
        const sp = Math.abs(Math.sin(a * 2));
        if (sp < 0.22) return 2;
        return bayer(x, y) < 0.56 + (y - cy) / (r * 2.5) ? 1 : 2;
      });
      circle(cx, cy, 2.2, () => 1);
    }, 2);
  }

  function drawPuff(cx, cy, r) {
    part(() => {
      circle(cx, cy, r, (x, y) => {
        const u = (x - cx) / r;
        const v = (y - cy) / r;
        return (u + v > 0.55 && bayer(x, y) < 0.36) ? 1 : 2;
      });
      circle(cx - r * 0.35, cy + r * 0.18, r * 0.65, (x, y) => (y - cy > r * 0.45 && bayer(x, y) < 0.3 ? 1 : 2));
      circle(cx + r * 0.35, cy + r * 0.12, r * 0.6, () => 2);
    }, 2);
  }

  function drawTrain(chugY, wheelAng) {
    // Magnetic coupler link connecting locomotive & cargo car
    part(() => {
      rect(85, 108 + chugY, 15, 5, () => 1);
      circle(92, 110 + chugY, 3.2, (x, y) => (y < 110 + chugY ? 2 : 1));
    }, 1);

    // Cargo wagon chassis + stacked wooden blocks
    part(() => {
      // Curved yellow-style wooden cargo block on wagon
      rect(103, 74 + chugY, 26, 22, (x, y) => {
        const grain = ((y + Math.floor(Math.sin(x * 0.2) * 1.1)) % 6 === 0);
        return (grain && bayer(x, y) < 0.45) || bayer(x, y) < 0.14 ? 1 : 2;
      });
      fillPoly([[108, 74 + chugY], [124, 74 + chugY], [121, 64 + chugY], [111, 64 + chugY]], (x, y) => {
        return ((x + y) % 4 === 0 || bayer(x, y) < 0.42) ? 1 : 2;
      });
      // Low cargo wagon wood tray
      rect(96, 95 + chugY, 40, 14, (x, y) => {
        if (y < 99 + chugY) return 2;
        return ((x + y) % 4 === 0 || bayer(x, y) < 0.65) ? 1 : 2;
      });
      rect(94, 109 + chugY, 43, 6, () => 1);
    }, 2);

    // Locomotive body
    part(() => {
      // Front flared wooden smokestack
      fillPoly([[28, 66 + chugY], [42, 66 + chugY], [39, 82 + chugY], [31, 82 + chugY]], (x) => (x < 33 ? 2 : x < 37 ? (x % 2 ? 1 : 2) : 1));
      rect(26, 63 + chugY, 18, 4, (x) => (x < 34 ? 2 : 1));

      // Boiler horizontal cylinder (dark cross-hatched body with white top specular)
      rect(23, 81 + chugY, 34, 24, (x, y) => {
        const v = (y - (81 + chugY)) / 24;
        if (v < 0.22) return 2;
        if (x === 33 || x === 34 || x === 46 || x === 47) return v < 0.45 ? 2 : 1; // brass rings
        return (((x + y) % 4 === 0 && v > 0.35) || bayer(x, y) < 0.22 + v * 0.72) ? 1 : 2;
      });
      // Front headlamp cap
      circle(23, 93 + chugY, 6, (x, y) => (x < 22 && y < 93 + chugY ? 2 : bayer(x, y) < 0.5 ? 1 : 2));

      // Tall wooden engineer cab
      rect(52, 58 + chugY, 34, 47, (x, y) => {
        const v = (y - (58 + chugY)) / 47;
        const u = (x - 52) / 34;
        return ((x - y + 200) % 5 === 0 || bayer(x, y) < 0.34 + u * 0.34 + v * 0.16) ? 1 : 2;
      });
      // Framed bright cab glass
      rect(59, 65 + chugY, 20, 17, () => 1);
      rect(61, 67 + chugY, 16, 13, (x, y) => (x + y < 74 + 67 + chugY ? 2 : bayer(x, y) < 0.12 ? 1 : 2));
      line(64, 70 + chugY, 70, 76 + chugY, 1, 0);

      // Sloped overhanging cab roof
      fillPoly([[47, 57 + chugY], [91, 57 + chugY], [86, 51 + chugY], [52, 51 + chugY]], (x, y) => (y < 54 + chugY ? 2 : 1));

      // Cowcatcher bumper wedge on front lower left
      fillPoly([[16, 115 + chugY], [28, 102 + chugY], [28, 115 + chugY]], (x, y) => ((x + y) % 4 < 2 ? 1 : 2));
      // Lower wooden chassis beam
      rect(24, 104 + chugY, 64, 11, (x, y) => (y < 107 + chugY ? 2 : 1));
    }, 2);

    // 4 spinning wooden wheels
    drawWheel(37, 117, 11.5, wheelAng);
    drawWheel(70, 117, 13.5, wheelAng * 0.85);
    drawWheel(106, 119, 9.5, wheelAng * 1.1);
    drawWheel(127, 119, 9.5, wheelAng * 1.1);

    // Connecting drive rod linking front & rear loco wheels
    const rx = Math.cos(wheelAng) * 5;
    const ry = Math.sin(wheelAng) * 5;
    part(() => {
      line(37 + rx, 117 + ry, 70 + rx, 117 + ry, 2, 1);
    }, 1);
  }

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const u = f / FRAMES;
    const wheelAng = u * Math.PI * 2;
    const chugY = Math.round(Math.sin(u * Math.PI * 4) * 1.6);

    // Subtle railway track ground shadow
    for (let y = 128; y <= 137; y++) {
      for (let x = 14; x <= 141; x++) {
        const ex = (x - 78) / 62;
        const ey = (y - 132.5) / 4.2;
        const d = ex * ex + ey * ey;
        if (d < 1 && bayer(x, y) < (1 - d) * 0.62) buf[y * S + x] = 1;
      }
    }

    // 3 rising puffy round steam clouds drifting up-right from smokestack
    for (let k = 0; k < 3; k++) {
      const p = (u + k / 3) % 1;
      const sx = 35 + p * 38 + Math.sin(p * Math.PI * 2 + k) * 3;
      const sy = 56 - p * 36;
      const sr = 5 + Math.sin(p * Math.PI) * 7.5;
      if (sr >= 3.5) drawPuff(sx, sy, sr);
    }

    drawTrain(chugY, wheelAng);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_wooden_train_mono;
},
function(){
const toy_spinning_top_mono = (() => {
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

  function bandTone(band, x, y, dark, swirl) {
    const b = ((band % 4) + 4) % 4;
    if (b === 0) {
      // Bold ink dark stripe (reads as red/crimson)
      return (bayer(x, y) < 0.72 + dark * 0.25 || ((Math.floor(swirl * 2) & 1) === 0 && dark > 0.25)) ? 1 : 2;
    } else if (b === 1) {
      // Crisp white bright band (reads as yellow)
      return bayer(x, y) < dark * 0.36 ? 1 : 2;
    } else if (b === 2) {
      // Fine engraved diagonal hatch band (reads as blue)
      return (((x + y) % 4 === 0) || bayer(x, y) < 0.38 + dark * 0.54) ? 1 : 2;
    }
    // Airy stipple mid band
    return bayer(x, y) < 0.16 + dark * 0.6 ? 1 : 2;
  }

  function drawArcLine(cx, cy, rx, ry, a0, a1, r = 0) {
    cur = buf;
    const n = 22;
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      const x = cx + Math.cos(a) * rx;
      const y = cy + Math.sin(a) * ry;
      if (r <= 0) px(x, y, 1);
      else {
        px(x, y, 1);
        px(x + 1, y, 1);
      }
    }
  }

  const FRAMES = 24;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const u = f / FRAMES;
    const a = u * Math.PI * 2;
    const spin = u * Math.PI * 2 * 2;
    const tilt = Math.sin(a) * 0.085;
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    const pivotX = 78;
    const pivotY = 126;

    // Ground contact spin-blur shadow rings
    for (let y = 121; y <= 136; y++) {
      for (let x = 44; x <= 112; x++) {
        const ex = (x - 78) / 33;
        const ey = (y - 128.5) / 6.5;
        const d = ex * ex + ey * ey;
        if (d < 1 && bayer(x, y) < (1 - d) * 0.68) buf[y * S + x] = 1;
      }
    }

    // Crisp spinning speed arcs flanking the top disk
    const arcPhase = u * 2;
    drawArcLine(78, 63, 52, 16, 0.25 + Math.sin(a) * 0.15, 0.95 + Math.sin(a) * 0.15, 1);
    drawArcLine(78, 63, 52, 16, 2.2 - Math.sin(a) * 0.15, 2.9 - Math.sin(a) * 0.15, 1);
    if ((f % 4) < 2) {
      drawArcLine(78, 68, 48, 15, 0.45, 0.78, 0);
      drawArcLine(78, 68, 48, 15, 2.38, 2.75, 0);
    }

    const toWorld = (lx, ly) => [pivotX + lx * ca - ly * sa, pivotY + lx * sa + ly * ca];

    // Conical spinning body + steel tip + top saucer face
    part(() => {
      // Lower cone from ly=0 (tip) up to ly=-62 (widest rim)
      for (let ly = -62; ly <= 0; ly++) {
        const t = -ly / 62; // 0 tip .. 1 wide rim
        const rad = t < 0.16 ? 2.5 + t * 24 : 6.3 + Math.pow((t - 0.16) / 0.84, 0.72) * 39;
        for (let lx = -Math.ceil(rad); lx <= Math.ceil(rad); lx++) {
          const u2 = lx / (rad || 1);
          const [wx, wy] = toWorld(lx, ly);
          if (t < 0.16) {
            // Polished steel pivot tip
            px(wx, wy, u2 < -0.15 ? 2 : u2 < 0.4 ? (bayer(wx, wy) < 0.5 ? 1 : 2) : 1);
            continue;
          }
          // Cylindrical normal for top-left lighting
          const z = Math.sqrt(Math.max(0, 1 - u2 * u2));
          const ndl = clamp(-0.46 * u2 + 0.86 * z, 0, 1);
          const dark = clamp(1 - ndl * 1.15, 0, 1);
          // Rotating diagonal stripes & concentric painted bands
          const band = Math.floor(t * 7.2);
          const swirl = (Math.atan2(u2, z) + spin) * 2.5 + t * 3.0;
          px(wx, wy, bandTone(band, wx, wy, dark, swirl));
        }
      }

      // Upper flat domed saucer face showing spinning spiral rings!
      const ryTop = 17.5;
      const rxTop = 45.5;
      for (let dy = -Math.ceil(ryTop); dy <= Math.ceil(ryTop); dy++) {
        for (let dx = -Math.ceil(rxTop); dx <= Math.ceil(rxTop); dx++) {
          const ex = dx / rxTop;
          const ey = dy / ryTop;
          const d = Math.hypot(ex, ey);
          if (d > 1) continue;
          const [wx, wy] = toWorld(dx, -62 + dy);
          if (d > 0.90) {
            px(wx, wy, 1);
            continue;
          }
          const ang = Math.atan2(ey, ex) + spin + d * 4.2 + arcPhase * 0;
          const wedge = Math.floor((((ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 2));
          const dark = clamp(0.18 + ex * 0.25 + ey * 0.22, 0, 0.72);
          if (d > 0.62 && d < 0.74) px(wx, wy, 2);
          else px(wx, wy, bandTone(wedge + Math.floor(d * 3), wx, wy, dark, ang));
        }
      }

      // Central tall turned-wood handle spindle peg
      for (let ly = -102; ly <= -60; ly++) {
        const t = (ly + 102) / 42; // 0 rounded tip .. 1 base collar
        const rad = t < 0.18 ? 5.6 * Math.sin(((t / 0.18) * Math.PI) * 0.5) : 5.6 + Math.sin(t * Math.PI) * 2.0 + t * 2.5;
        for (let lx = -Math.ceil(rad); lx <= Math.ceil(rad); lx++) {
          const u2 = lx / (rad || 1);
          const [wx, wy] = toWorld(lx, ly);
          if (t > 0.86 || (t > 0.52 && t < 0.58)) {
            px(wx, wy, u2 < -0.15 ? 2 : 1);
          } else {
            px(wx, wy, u2 < -0.2 ? 2 : bayer(wx, wy) < 0.25 + (u2 + 0.2) * 0.68 ? 1 : 2);
          }
        }
      }
    }, 2);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_spinning_top_mono;
},
function(){
const toy_plush_rabbit_mono = (() => {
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

  function drawLopEar(ax, ay, swing, isLeft) {
    const dir = isLeft ? -1 : 1;
    // Negative screen rotation makes bottom droop gracefully outward from top crown
    const ang = -dir * (0.34 + swing);
    const cx = ax + dir * 13 + Math.sin(Math.abs(ang)) * dir * 4;
    const cy = ay + 24 + Math.cos(ang) * 4;
    part(() => {
      // Soft drooping long plush ear
      oval(cx, cy, 12.8, 30, (x, y, u, v, z) => {
        const ndl = clamp(-0.42 * u - 0.35 * v + 0.72 * z, 0, 1);
        const soft = clamp((1 - ndl) * 0.52, 0, 0.66);
        return (soft > 0.25 && bayer(x, y) < soft) ? 1 : 2;
      }, ang);
      // Inner soft pink-tone ear lining (airy engraved stipple)
      const ix = cx - dir * 1.2;
      const iy = cy + 3.5;
      oval(ix, iy, 7.2, 20.5, (x, y, u, v) => {
        const shade = 0.26 + v * 0.14 + Math.abs(u) * 0.12;
        return bayer(x, y) < shade ? 1 : 2;
      }, ang);
    }, 2);
  }

  function drawBow(cx, cy) {
    part(() => {
      oval(cx - 8, cy + 1, 7.8, 4.8, (x, y, u, v) => {
        if (Math.abs(v) < 0.26 && Math.abs(u) < 0.52) return 2;
        return bayer(x, y) < 0.78 ? 1 : 2;
      }, -0.2);
      oval(cx + 8, cy + 1, 7.8, 4.8, (x, y, u, v) => {
        if (Math.abs(v) < 0.26 && Math.abs(u) < 0.52) return 2;
        return bayer(x, y) < 0.84 ? 1 : 2;
      }, 0.2);
      oval(cx, cy + 1, 4.2, 4.0, (x, y, u, v) => (u < -0.2 && v < -0.2 ? 2 : 1));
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

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const a = (f / FRAMES) * Math.PI * 2;
    const earSwingL = Math.sin(a) * 0.14;
    const earSwingR = Math.sin(a + 0.55) * 0.14;
    const headBob = Math.round(Math.sin(a * 2) * 1.6);
    const blink = f === 22 || f === 23;

    // Grounded soft shadow
    for (let y = 128; y <= 139; y++) {
      for (let x = 36; x <= 122; x++) {
        const u = (x - 79) / 42;
        const v = (y - 133.5) / 5.2;
        const d = u * u + v * v;
        if (d < 1 && bayer(x, y) < (1 - d) * 0.52) buf[y * S + x] = 1;
      }
    }

    // Fluffy scalloped cotton tail peeking on the right
    part(() => {
      oval(108, 114, 11.5, 11.5, (x, y, u, v) => ((u + v > 0.35 && bayer(x, y) < 0.32) ? 1 : 2));
      oval(113, 108, 6.2, 6.2, () => 2);
      oval(114, 117, 6.0, 6.0, (x, y, u, v) => (v > 0.25 && bayer(x, y) < 0.28 ? 1 : 2));
    }, 2);

    // Chubby white plush body
    part(() => {
      oval(76, 104, 27, 25, (x, y, u, v, z) => {
        const ndl = clamp(-0.48 * u - 0.52 * v + 0.7 * z, 0, 1);
        const shade = clamp((1 - ndl) * 0.5, 0, 0.65);
        return (shade > 0.26 && bayer(x, y) < shade) ? 1 : 2;
      });
    }, 2);

    // Stubby rounded feet
    for (const sgn of [-1, 1]) {
      part(() => {
        oval(76 + sgn * 18, 123, 12, 9.5, (x, y, u, v) => (v > 0.28 && bayer(x, y) < 0.36 ? 1 : 2));
        line(76 + sgn * 18 - 3, 123, 76 + sgn * 18 - 3, 129, 1, 0);
        line(76 + sgn * 18 + 3, 123, 76 + sgn * 18 + 3, 129, 1, 0);
      }, 2);
    }

    // Little tucked front paws
    for (const sgn of [-1, 1]) {
      part(() => {
        oval(76 + sgn * 17, 102, 8.5, 11.5, (x, y, u, v) => (v > 0.4 && bayer(x, y) < 0.28 ? 1 : 2), sgn * 0.25);
      }, 2);
    }

    drawBow(76, 82 + headBob);

    // Fluffy round head
    const hy = 55 + headBob;
    part(() => {
      oval(76, hy, 28, 25, (x, y, u, v, z) => {
        const ndl = clamp(-0.46 * u - 0.54 * v + 0.7 * z, 0, 1);
        const shade = clamp((1 - ndl) * 0.46, 0, 0.58);
        return (shade > 0.26 && bayer(x, y) < shade) ? 1 : 2;
      });
      // Soft cheek blush hatching
      for (const sgn of [-1, 1]) {
        const cx = 76 + sgn * 16;
        line(cx - 3, hy + 7, cx - 1, hy + 4, 1, 0);
        line(cx + 1, hy + 7, cx + 3, hy + 4, 1, 0);
      }
      // Cute dark button eyes or blink arcs
      for (const sgn of [-1, 1]) {
        const ex = 76 + sgn * 11;
        if (blink) {
          line(ex - 4, hy + 1, ex, hy - 1, 1, 1);
          line(ex, hy - 1, ex + 4, hy + 1, 1, 1);
        } else {
          oval(ex, hy - 1, 3.6, 4.4, (x, y, u, v) => (u < -0.15 && v < -0.2 ? 2 : 1));
        }
      }
      // Tiny nose & stitched Y smile
      oval(76, hy + 5, 2.8, 2.1, () => 1);
      line(76, hy + 7, 76, hy + 10, 1, 0);
      line(76, hy + 10, 72, hy + 12, 1, 0);
      line(76, hy + 10, 80, hy + 12, 1, 0);
    }, 2);

    // Long drooping floppy ears overlapping sides of the head
    drawLopEar(54, 42 + headBob, earSwingL, true);
    drawLopEar(98, 42 + headBob, earSwingR, false);

    sparkle(126, 26, Math.round(5 * Math.max(0, Math.sin(a + 0.6))));

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_plush_rabbit_mono;
},
function(){
const toy_toy_robot_mono = (() => {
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

  function tinRect(x, y, w, h, darkBase) {
    for (let j = y; j < y + h; j++) {
      const v = (j - y) / (h || 1);
      for (let i = x; i < x + w; i++) {
        const u = (i - x) / (w || 1);
        // Glossy metallic tin bevel highlight on top/left, hatched shade on bottom/right
        if (v < 0.08 || u < 0.07) px(i, j, 2);
        else if (v > 0.90 || u > 0.90) px(i, j, 1);
        else {
          const d = darkBase + u * 0.28 + v * 0.24;
          const sheen = Math.abs((u + v) - 0.65) < 0.12;
          px(i, j, sheen ? 2 : (bayer(i, j) < d || ((i + j) % 5 === 0 && d > 0.58)) ? 1 : 2);
        }
      }
    }
  }

  function circle(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) px(x, y, fn(x, y));
      }
    }
  }

  function line(ax, ay, bx, by, c, r = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const cx = Math.round(ax + ((bx - ax) * i) / n);
      const cy = Math.round(ay + ((by - ay) * i) / n);
      if (r <= 0) px(cx, cy, c);
      else circle(cx, cy, r, () => c);
    }
  }

  function drawArm(sx, sy, swing, isLeft) {
    const dir = isLeft ? -1 : 1;
    const elbowX = sx + dir * 10;
    const elbowY = sy + 16 + swing * 0.6;
    const handX = sx + dir * 12;
    const handY = sy + 32 + swing;

    part(() => {
      // Shoulder ball joint
      circle(sx, sy, 6.2, (x, y) => (x < sx && y < sy ? 2 : 1));
      // Ribbed accordion metal arm
      line(sx, sy, elbowX, elbowY, 2, 4);
      line(elbowX, elbowY, handX, handY, 2, 4);
      for (let k = 0; k < 5; k++) {
        const t = k / 5;
        const ax = elbowX + (handX - elbowX) * t;
        const ay = elbowY + (handY - elbowY) * t;
        line(ax - 4, ay, ax + 4, ay, 1, 0);
      }
      // Classic U-shaped tin pincer claw
      circle(handX, handY + 4, 6.5, () => 1);
      circle(handX, handY + 6, 3.2, () => 0);
    }, 1);
  }

  function drawLeg(cx, topY, lift) {
    part(() => {
      // Segmented tin leg box
      tinRect(cx - 8, topY - lift, 16, 22, 0.42);
      for (let y = topY - lift + 5; y < topY - lift + 20; y += 5) {
        line(cx - 7, y, cx + 7, y, 1, 0);
      }
      // Chunky rounded tin boot foot
      tinRect(cx - 11, topY + 21 - lift, 22, 11, 0.56);
    }, 2);
  }

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const a = (f / FRAMES) * Math.PI * 2;
    const swing = Math.round(Math.sin(a) * 9);
    const stepL = Math.max(0, Math.round(Math.sin(a) * 5));
    const stepR = Math.max(0, Math.round(-Math.sin(a) * 5));
    const bob = Math.round(Math.abs(Math.sin(a)) * 2);
    const glowOn = Math.sin(a * 2) > 0.1;

    // Grounded shadow
    for (let y = 131; y <= 141; y++) {
      for (let x = 42; x <= 114; x++) {
        const u = (x - 78) / 36;
        const v = (y - 136) / 4.8;
        const d = u * u + v * v;
        if (d < 1 && bayer(x, y) < (1 - d) * 0.58) buf[y * S + x] = 1;
      }
    }

    // Marching legs
    drawLeg(64, 102 - bob, stepL);
    drawLeg(92, 102 - bob, stepR);

    // Swinging arms behind shoulder edges
    drawArm(49, 73 - bob, swing, true);
    drawArm(107, 73 - bob, -swing, false);

    // Chunky boxy tin torso with circular chest gauge meter
    part(() => {
      tinRect(52, 66 - bob, 52, 40, 0.34);
      // Corner rivets
      for (const rx of [57, 99]) {
        for (const ry of [71 - bob, 100 - bob]) circle(rx, ry, 2.0, () => 2);
      }
      // Circular retro dial meter in chest center
      circle(78, 86 - bob, 13, () => 1);
      circle(78, 86 - bob, 10.5, () => 2);
      // Gauge tick marks
      for (let k = -3; k <= 3; k++) {
        const ta = -Math.PI * 0.5 + k * 0.38;
        line(
          78 + Math.cos(ta) * 6.5,
          86 - bob + Math.sin(ta) * 6.5,
          78 + Math.cos(ta) * 9.5,
          86 - bob + Math.sin(ta) * 9.5,
          1,
          0
        );
      }
      // Sweeping meter needle
      const na = -Math.PI * 0.5 + Math.sin(a * 2) * 0.85;
      line(78, 88 - bob, 78 + Math.cos(na) * 7.8, 88 - bob + Math.sin(na) * 7.8, 1, 0);
      circle(78, 88 - bob, 2.0, () => 1);
    }, 2);

    // Ribbed short neck connector
    part(() => tinRect(69, 59 - bob, 18, 9, 0.65), 1);

    // Top antenna mast + glowing round bulb
    part(() => {
      line(78, 22 - bob, 78, 36 - bob, 1, 1);
      circle(78, 20 - bob, 6.2, (x, y) => {
        if (glowOn) return 2;
        return (x < 77 && y < 19 - bob) ? 2 : 1;
      });
    }, 2);

    if (glowOn) {
      cur = buf;
      line(78, 10 - bob, 78, 6 - bob, 1, 0);
      line(67, 13 - bob, 62, 10 - bob, 1, 0);
      line(89, 13 - bob, 94, 10 - bob, 1, 0);
      line(65, 22 - bob, 60, 22 - bob, 1, 0);
      line(91, 22 - bob, 96, 22 - bob, 1, 0);
    }

    // Side ear bolts
    for (const sgn of [-1, 1]) {
      part(() => tinRect(78 + sgn * 25 - 4, 42 - bob, 8, 11, 0.55), 1);
    }

    // Retro rectangular tin head
    part(() => {
      tinRect(55, 32 - bob, 46, 30, 0.30);
      // Glowing bright round eyes framed in dark bezels
      for (const ex of [67, 89]) {
        circle(ex, 44 - bob, 6.2, () => 1);
        circle(ex, 44 - bob, 4.1, (x, y) => (x < ex - 1 && y < 44 - bob - 1 ? 2 : glowOn ? 2 : bayer(x, y) < 0.25 ? 1 : 2));
      }
      // Grilled retro mouth bar
      for (let x = 64; x <= 92; x++) {
        for (let y = 53 - bob; y <= 57 - bob; y++) {
          px(x, y, x % 4 === 0 ? 1 : 2);
        }
      }
      line(64, 53 - bob, 92, 53 - bob, 1, 0);
      line(64, 58 - bob, 92, 58 - bob, 1, 0);
    }, 2);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_toy_robot_mono;
},
function(){
const toy_kaleidoscope_tube_mono = (() => {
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

  // Test 5-point star shape in local coordinates (r = outer radius)
  function inStar(px0, py0, r) {
    const d = Math.hypot(px0, py0);
    if (d > r) return false;
    const ang = Math.atan2(py0, px0);
    const seg = Math.abs((((ang + Math.PI) % ((Math.PI * 2) / 5)) / ((Math.PI * 2) / 5)) - 0.5) * 2;
    const limit = r * (0.44 + 0.56 * seg);
    return d <= limit;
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
    const ang = -0.785; // diagonal lower-left -> upper-right
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const cx = 77;
    const cy = 79;
    const halfLen = 58;
    const tubeR = 23;

    // Ground contact shadow beneath lower-left end
    for (let y = 114; y <= 135; y++) {
      for (let x = 22; x <= 116; x++) {
        const u = (x - 68) / 48;
        const v = (y - 125) / 9;
        const d = u * u + v * v;
        if (d < 1 && bayer(x, y) < (1 - d) * 0.24) buf[y * S + x] = 1;
      }
    }

    part(() => {
      for (let y = 16; y <= 140; y++) {
        for (let x = 16; x <= 140; x++) {
          const dx = x - cx;
          const dy = y - cy;
          // Local coords: u along tube axis (-halfLen eyepiece .. +halfLen viewing lens), v across
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (Math.abs(v) > tubeR) continue;
          if (u < -halfLen - 8 || u > halfLen + 11) continue;

          // Slightly curved elliptical endcaps
          const normV = v / tubeR;
          const z = Math.sqrt(Math.max(0, 1 - normV * normV));
          const endShift = z * 8.5;

          // Right open end face (dazzling rotating geometric kaleidoscope lens)
          if (u >= halfLen - endShift * 0.6 && u <= halfLen + endShift * 1.1) {
            const lu = (u - (halfLen + 2)) / 10.5;
            const lv = normV;
            const r2 = lu * lu + lv * lv;
            if (r2 > 1.0) continue;
            if (r2 > 0.78) {
              // Crisp gold-style beveled brass collar ring
              px(x, y, normV < -0.25 ? 2 : 1);
            } else {
              // 6-fold rotating mandala shards inside lens
              const rad = Math.sqrt(r2);
              const theta = Math.atan2(lv, lu) + a * 2;
              const sector = ((Math.floor(((theta + Math.PI) / (Math.PI * 2)) * 6) % 6) + 6) % 6;
              const tri = Math.abs((((theta + Math.PI) % (Math.PI / 3)) / (Math.PI / 3)) - 0.5) * 2;
              const shard = (rad * 4.5 + tri * 1.2) % 2;
              if (rad < 0.16) px(x, y, 2);
              else if (shard < 0.55) px(x, y, (sector & 1) === 0 ? 2 : 1);
              else if (shard < 1.15) px(x, y, bayer(x, y) < 0.52 ? 1 : 2);
              else px(x, y, (sector & 1) === 0 ? 1 : 2);
            }
            continue;
          }

          if (u < -halfLen - endShift * 0.25 || u > halfLen - endShift * 0.5) continue;

          // Left eyepiece collar cap & dark peephole ring
          if (u < -halfLen + 11) {
            const isHole = u < -halfLen + 2.5 && Math.abs(normV) < 0.42;
            if (isHole) px(x, y, 1);
            else if (normV < -0.3) px(x, y, 2);
            else px(x, y, bayer(x, y) < 0.42 + Math.max(0, normV) * 0.45 ? 1 : 2);
            continue;
          }

          // Brass collar band near upper lens
          if (u > halfLen - 16) {
            if (u > halfLen - 14 && u < halfLen - 12) { px(x, y, 1); continue; }
            px(x, y, normV < -0.2 ? 2 : bayer(x, y) < 0.34 + normV * 0.45 ? 1 : 2);
            continue;
          }

          // Main cylindrical blue-paper tube wrapped with rotating white stars!
          const phi = Math.atan2(normV, z) + a; // scrolls around cylinder smoothly
          const starU = ((u + 48) % 24) - 12;
          const rowShift = (Math.floor((u + 48) / 24) & 1) * 0.55;
          const phiWrap = ((((phi + rowShift) % 1.1) + 1.1) % 1.1) - 0.55;
          const onStar = inStar(starU, phiWrap * 17, 6.2);
          const onDot = Math.hypot(starU - 11, phiWrap * 17 - 4) < 1.9;

          if (onStar || onDot) {
            px(x, y, 2);
          } else {
            // Cylindrical dark woodcut tone with clean bright top highlight streak
            const ndl = clamp(-0.55 * normV + 0.78 * z, 0, 1);
            const dark = clamp(0.92 - ndl * 0.62, 0.22, 0.94);
            px(x, y, (bayer(x, y) < dark || ((x + y) % 5 === 0 && dark > 0.55)) ? 1 : 2);
          }
        }
      }
    }, 2);

    // Sparkling geometric light glints drifting clear of the open kaleidoscope lens
    sparkle(133, 25, Math.round(5.5 * Math.max(0, Math.sin(a * 2 + 0.5))));
    sparkle(139, 49, Math.round(4.5 * Math.max(0, Math.sin(a * 2 + 2.4))));
    sparkle(104, 17, Math.round(4.2 * Math.max(0, Math.sin(a * 2 + 4.2))));

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toy_kaleidoscope_tube_mono;
},
function(){
const play_dice_pair_mono = (() => {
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

  function bilerp(p0, p1, p2, p3, u, v) {
    const ax = p0[0] + (p1[0] - p0[0]) * u;
    const ay = p0[1] + (p1[1] - p0[1]) * u;
    const bx = p3[0] + (p2[0] - p3[0]) * u;
    const by = p3[1] + (p2[1] - p3[1]) * u;
    return [ax + (bx - ax) * v, ay + (by - ay) * v];
  }

  function pipLayout(num) {
    if (num === 1) return [[0.5, 0.5, true]];
    if (num === 2) return [[0.28, 0.28], [0.72, 0.72]];
    if (num === 3) return [[0.26, 0.26], [0.5, 0.5], [0.74, 0.74]];
    if (num === 4) return [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]];
    if (num === 5) return [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]];
    return [[0.28, 0.24], [0.72, 0.24], [0.28, 0.5], [0.72, 0.5], [0.28, 0.76], [0.72, 0.76]];
  }

  function drawFace(p0, p1, p2, p3, shadeFn, pips) {
    // Supersampled raster fill for crisp seamless isometric die faces
    for (let j = 0; j <= 56; j++) {
      const v = j / 56;
      for (let i = 0; i <= 56; i++) {
        const u = i / 56;
        // Soft rounded die corner clip
        const cx = Math.max(0, Math.abs(u - 0.5) - 0.38);
        const cy = Math.max(0, Math.abs(v - 0.5) - 0.38);
        if (cx * cx + cy * cy > 0.015) continue;
        const [x, y] = bilerp(p0, p1, p2, p3, u, v);
        // Subtle crisp bevel rim
        const edge = u < 0.05 || u > 0.95 || v < 0.05 || v > 0.95;
        px(x, y, edge ? 1 : shadeFn(x, y, u, v));
      }
    }
    // Crisp recessed pips
    for (const [pu, pv, isOne] of pips) {
      const [cx, cy] = bilerp(p0, p1, p2, p3, pu, pv);
      const rx = isOne ? 6.2 : 3.8;
      const ry = isOne ? 4.4 : 2.9;
      for (let oy = -Math.ceil(ry + 1); oy <= Math.ceil(ry + 1); oy++) {
        for (let ox = -Math.ceil(rx + 1); ox <= Math.ceil(rx + 1); ox++) {
          const d = (ox * ox) / (rx * rx) + (oy * oy) / (ry * ry);
          if (d <= 1.0) {
            // Iconic ace-one die pip gets a bold dark rim + inner dot glint (classic red-one flair!)
            if (isOne) px(cx + ox, cy + oy, (d > 0.42 || d < 0.16) ? 1 : 2);
            else px(cx + ox, cy + oy, (ox > 1 && oy > 1 && d > 0.5) ? 2 : 1);
          }
        }
      }
    }
  }

  function drawDie(cx, cy, s, topPips, leftPips, rightPips) {
    const T = [cx, cy - s * 0.92];
    const R = [cx + s * 0.92, cy - s * 0.42];
    const F = [cx, cy + s * 0.08];
    const L = [cx - s * 0.92, cy - s * 0.42];
    const RB = [cx + s * 0.92, cy + s * 0.56];
    const FB = [cx, cy + s * 1.06];
    const LB = [cx - s * 0.92, cy + s * 0.56];

    part(() => {
      // Top sunlit ivory face
      drawFace(T, R, F, L, (x, y, u, v) => (bayer(x, y) < (u + v) * 0.05 ? 1 : 2), pipLayout(topPips));
      // Left front light-shaded face
      drawFace(L, F, FB, LB, (x, y, u, v) => (u < 0.12 || v < 0.1 ? 2 : bayer(x, y) < 0.14 + v * 0.14 ? 1 : 2), pipLayout(leftPips));
      // Right front woodcut mid-shaded face
      drawFace(F, R, RB, FB, (x, y, u, v) => (u < 0.1 || v < 0.08 ? 2 : bayer(x, y) < 0.40 + v * 0.22 + u * 0.08 ? 1 : 2), pipLayout(rightPips));
    }, 2);
  }

  const FRAMES = 48;
  const states = [
    [1, 3, 2, 5, 4, 6],
    [4, 2, 6, 3, 1, 5],
    [6, 5, 3, 1, 2, 4],
    [2, 1, 4, 6, 3, 5]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const seg = Math.floor(f / 12) % 4;
    const local = (f % 12) / 12;
    const hopL = local < 0.5 ? Math.sin(local * Math.PI * 2) : 0;
    const hopR = local >= 0.35 && local < 0.85 ? Math.sin(((local - 0.35) / 0.5) * Math.PI) : 0;

    const st = states[seg];
    const liftL = Math.round(hopL * 14);
    const liftR = Math.round(hopR * 14);

    // Subtle ground shadows reacting to die bounce
    for (const [cx, cy, lift] of [[49, 123, liftL], [107, 102, liftR]]) {
      const rx = 32 - lift * 0.65;
      const ry = 12 - lift * 0.24;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const u = (x - cx) / rx;
          const v = (y - cy) / ry;
          if (u * u + v * v < 1 && bayer(x, y) < (1 - (u * u + v * v)) * (0.58 - lift * 0.018)) {
            buf[y * S + x] = 1;
          }
        }
      }
    }

    // Back-right die first, then front-left die
    drawDie(107, 71 - liftR, 31, st[3], st[4], st[5]);
    drawDie(49, 91 - liftL, 32, st[0], st[1], st[2]);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_dice_pair_mono;
},
function(){
const play_dice_cup_mono = (() => {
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

  function bilerp(p0, p1, p2, p3, u, v) {
    const ax = p0[0] + (p1[0] - p0[0]) * u;
    const ay = p0[1] + (p1[1] - p0[1]) * u;
    const bx = p3[0] + (p2[0] - p3[0]) * u;
    const by = p3[1] + (p2[1] - p3[1]) * u;
    return [ax + (bx - ax) * v, ay + (by - ay) * v];
  }

  function drawCup(cx, cy, tilt) {
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    part(() => {
      for (let y = 16; y <= 116; y++) {
        for (let x = 12; x <= 114; x++) {
          const dx = x - cx;
          const dy = y - cy;
          // Local axis u: -32 closed leather base .. +28 open flared mouth
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          if (u < -35 || u > 38) continue;
          const t = clamp((u + 32) / 60, 0, 1);
          const halfW = 19 + t * 8.5;
          if (Math.abs(v) > halfW) continue;
          const nv = v / halfW;
          const z = Math.sqrt(Math.max(0, 1 - nv * nv));

          // Open dark ellipse rim at mouth
          const mouthU = (u - (28 - z * 4.5)) / 10.5;
          if (u > 20 && mouthU * mouthU + nv * nv <= 1.0 && u >= 28 - z * 8.5) {
            const innerR = mouthU * mouthU + nv * nv;
            if (innerR > 0.72) px(x, y, nv < -0.2 ? 2 : 1); // stitched leather lip
            else px(x, y, (innerR < 0.45 && bayer(x, y) < 0.9) ? 1 : 1);
            continue;
          }
          if (u > 28 - z * 4) continue;
          if (u < -32 + z * 2.5) continue;

          // Rich embossed leather cup texture with ribbed bands & stitch lines
          const ridge = (t > 0.24 && t < 0.30) || (t > 0.68 && t < 0.74);
          const stitch = (t > 0.14 && t < 0.17) || (t > 0.84 && t < 0.87);
          const grain = (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.16;
          const ndl = clamp(-0.55 * nv + 0.76 * z, 0, 1);
          let dark = clamp(0.86 - ndl * 0.58 + grain, 0.16, 0.95);
          if (ridge) dark += 0.24;
          if (stitch && ((Math.floor(nv * 14) & 1) === 0)) {
            px(x, y, 2);
            continue;
          }
          // Specular leather crease highlight along top curve
          if (nv < -0.35 && nv > -0.62 && !ridge) {
            px(x, y, bayer(x, y) < 0.18 ? 1 : 2);
            continue;
          }
          px(x, y, (bayer(x, y) < dark || ((x + y) % 5 === 0 && dark > 0.56)) ? 1 : 2);
        }
      }
    }, 2);
  }

  function drawMiniDie(cx, cy, s, rot, pipsTop, pipsL, pipsR) {
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);
    const pt = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    const T = pt(0, -s * 0.9);
    const R = pt(s * 0.9, -s * 0.4);
    const F = pt(0, s * 0.1);
    const L = pt(-s * 0.9, -s * 0.4);
    const RB = pt(s * 0.9, s * 0.55);
    const FB = pt(0, s * 1.05);
    const LB = pt(-s * 0.9, s * 0.55);

    const drawF = (p0, p1, p2, p3, dark, count) => {
      for (let j = 0; j <= 36; j++) {
        const v = j / 36;
        for (let i = 0; i <= 36; i++) {
          const u = i / 36;
          const ax = Math.max(0, Math.abs(u - 0.5) - 0.36);
          const ay = Math.max(0, Math.abs(v - 0.5) - 0.36);
          if (ax * ax + ay * ay > 0.02) continue;
          const [x, y] = bilerp(p0, p1, p2, p3, u, v);
          px(x, y, (u < 0.06 || u > 0.94 || v < 0.06 || v > 0.94) ? 1 : bayer(x, y) < dark ? 1 : 2);
        }
      }
      const dots =
        count === 1 ? [[0.5, 0.5]] :
        count === 2 ? [[0.3, 0.3], [0.7, 0.7]] :
        count === 3 ? [[0.28, 0.28], [0.5, 0.5], [0.72, 0.72]] :
        count === 4 ? [[0.3, 0.3], [0.7, 0.3], [0.3, 0.7], [0.7, 0.7]] :
        [[0.28, 0.28], [0.72, 0.28], [0.5, 0.5], [0.28, 0.72], [0.72, 0.72]];
      for (const [pu, pv] of dots) {
        const [dx, dy] = bilerp(p0, p1, p2, p3, pu, pv);
        for (let oy = -2; oy <= 2; oy++) {
          for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 4.5) px(dx + ox, dy + oy, 1);
          }
        }
      }
    };

    part(() => {
      drawF(T, R, F, L, 0.04, pipsTop);
      drawF(L, F, FB, LB, 0.22, pipsL);
      drawF(F, R, RB, FB, 0.50, pipsR);
    }, 2);
  }

  function dash(ax, ay, bx, by) {
    cur = buf;
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    for (let i = 0; i <= n; i += 2) {
      px(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n, 1);
    }
  }

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const a = (f / FRAMES) * Math.PI * 2;
    const shake = Math.sin(a * 2) * 0.085;
    const cupX = 52 + Math.round(Math.sin(a * 2) * 3);
    const cupY = 58 + Math.round(Math.cos(a * 2) * 2.5);

    // Subtle ground shadow beneath tumbling dice
    for (let y = 114; y <= 134; y++) {
      for (let x = 66; x <= 138; x++) {
        const u = (x - 103) / 35;
        const v = (y - 124) / 9;
        if (u * u + v * v < 1 && bayer(x, y) < (1 - (u * u + v * v)) * 0.48) buf[y * S + x] = 1;
      }
    }

    // Two white dice tumbling playfully out of the cup mouth
    const p1 = (f / FRAMES);
    const b1 = Math.abs(Math.sin(p1 * Math.PI * 2));
    const b2 = Math.abs(Math.sin((p1 + 0.38) * Math.PI * 2));

    drawCup(cupX, cupY, 0.62 + shake);

    const d1x = 92 + Math.round(Math.sin(a) * 4);
    const d1y = 85 - Math.round(b1 * 12);
    const d2x = 116 + Math.round(Math.cos(a) * 4);
    const d2y = 108 - Math.round(b2 * 11);

    // Tumble dashes
    dash(78, 76, d1x - 12, d1y - 8);
    dash(84, 96, d2x - 14, d2y - 4);

    drawMiniDie(d1x, d1y, 17, Math.sin(a) * 0.25, 1, 2, 3);
    drawMiniDie(d2x, d2y, 18, Math.cos(a) * 0.22, 5, 3, 4);

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_dice_cup_mono;
},
function(){
const play_chess_board_mini_mono = (() => {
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

  // Grid mapping onto isometric 4x4 chessboard
  const T = [78, 56];
  const R = [136, 86];
  const B = [78, 118];
  const L = [20, 86];
  const boardPt = (gx, gy) => [
    T[0] + (R[0] - T[0]) * (gx / 4) + (L[0] - T[0]) * (gy / 4),
    T[1] + (R[1] - T[1]) * (gx / 4) + (L[1] - T[1]) * (gy / 4)
  ];

  // Bake static board base
  const boardLayer = new Uint8Array(N);
  buf.fill(0);
  const apronH = 14;
  // Soft shadow beneath board
  fillPoly([[20, 102], [78, 134], [136, 102], [78, 120]], (x, y) => (bayer(x, y) < 0.34 ? 1 : 0));

  part(() => {
    // 4x4 checkered top squares
    for (let gy = 0; gy < 4; gy++) {
      for (let gx = 0; gx < 4; gx++) {
        const q = [boardPt(gx, gy), boardPt(gx + 1, gy), boardPt(gx + 1, gy + 1), boardPt(gx, gy + 1)];
        const isDark = ((gx + gy) & 1) === 1;
        fillPoly(q, (x, y) => {
          if (isDark) return (((x + y) % 4 === 0) || bayer(x, y) < 0.62) ? 1 : 2;
          return bayer(x, y) < 0.08 ? 1 : 2;
        });
      }
    }
    // Thick wooden frame side aprons
    fillPoly([L, B, [B[0], B[1] + apronH], [L[0], L[1] + apronH]], (x, y) => {
      const grain = (y % 5 === 0);
      return (grain || bayer(x, y) < 0.56) ? 1 : 2;
    });
    fillPoly([B, R, [R[0], R[1] + apronH], [B[0], B[1] + apronH]], (x, y) => {
      return (((x + y) % 3 === 0) || bayer(x, y) < 0.84) ? 1 : 2;
    });
    // Crisp wood rim highlight
    line(L[0] + 2, L[1] + 2, B[0], B[1] + 2, 2, 0);
    line(B[0], B[1] + 2, R[0] - 2, R[1] + 2, 2, 0);
    line(T[0], T[1], R[0], R[1], 1, 0);
    line(R[0], R[1], B[0], B[1], 1, 0);
    line(B[0], B[1], L[0], L[1], 1, 0);
    line(L[0], L[1], T[0], T[1], 1, 0);
  }, 2);
  boardLayer.set(buf);

  function drawPiece(cx, baseY, isKing, isBlack) {
    part(() => {
      const h = isKing ? 54 : 36;
      for (let ly = -h; ly <= 4; ly++) {
        const t = (ly + h) / h; // 0 top .. 1 base
        let r = 0;
        if (isKing) {
          if (t < 0.14) r = 0; // cross handled below
          else if (t < 0.28) r = 9.0 - (t - 0.14) * 20;
          else if (t < 0.34) r = 8.4; // neck collar ring
          else if (t < 0.72) r = 5.0 + (t - 0.34) * 9.5;
          else if (t < 0.84) r = 10.6;
          else r = 11.4 + (t - 0.84) * 8;
        } else {
          // Classic cute turned pawn profile
          if (t < 0.36) r = Math.sin((t / 0.36) * Math.PI) * 7.8;
          else if (t < 0.46) r = 7.4; // neck collar
          else if (t < 0.78) r = 4.6 + (t - 0.46) * 11;
          else r = 10.2 + (t - 0.78) * 6;
        }
        if (r < 0.5) continue;
        for (let lx = -Math.ceil(r); lx <= Math.ceil(r); lx++) {
          const u = lx / (r || 1);
          let c;
          if (isBlack) {
            c = u < -0.52 ? 2 : u < -0.18 ? (bayer(cx + lx, baseY + ly) < 0.52 ? 1 : 2) : 1;
          } else {
            c = u > 0.38 ? (bayer(cx + lx, baseY + ly) < 0.48 ? 1 : 2) : 2;
          }
          px(cx + lx, baseY + ly, c);
        }
      }
      if (isKing) {
        // Bold royal cross finial at top of King crown
        const col = isBlack ? 1 : 2;
        line(cx, baseY - 58, cx, baseY - 46, col, 1);
        line(cx - 5, baseY - 53, cx + 5, baseY - 53, col, 1);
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

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.set(boardLayer);

    // Smooth forward slide & gentle hop of the white pawn from (1.2, 2.5) to (2.2, 2.5)
    const u = f / FRAMES;
    let slide = 0;
    if (u >= 0.16 && u <= 0.52) slide = (u - 0.16) / 0.36;
    else if (u > 0.52 && u <= 0.72) slide = 1;
    else if (u > 0.72) slide = 1 - (u - 0.72) / 0.28;
    const ease = slide * slide * (3 - 2 * slide);
    const hop = Math.round(Math.sin(slide * Math.PI) * (u >= 0.16 && u <= 0.52 ? 7 : 4));

    const wk = boardPt(1.0, 1.3);
    const bk = boardPt(2.9, 1.9);
    const wp = boardPt(1.25 + ease * 0.95, 2.75);

    // Small contact shadows under pieces
    for (const [px0, py0, r] of [[wk[0], wk[1], 13], [bk[0], bk[1], 13], [wp[0], wp[1], 10]]) {
      for (let oy = -4; oy <= 4; oy++) {
        for (let ox = -r; ox <= r; ox++) {
          if ((ox * ox) / (r * r) + (oy * oy) / 16 < 1 && bayer(px0 + ox, py0 + oy) < 0.55) {
            px(px0 + ox, py0 + oy, 1);
          }
        }
      }
    }

    drawPiece(wk[0], wk[1], true, false);
    drawPiece(bk[0], bk[1], true, true);
    drawPiece(wp[0], wp[1] - hop, false, false);

    // Sparkle when pawn arrives at the forward square
    if (u > 0.48 && u < 0.76) {
      const sp = Math.sin(((u - 0.48) / 0.28) * Math.PI);
      sparkle(wp[0] + 10, wp[1] - 32, Math.round(5.5 * sp));
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_chess_board_mini_mono;
},
function(){
const play_go_stones_mono = (() => {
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

  function drawStone(cx, cy, isBlack, sheenPhase) {
    // Contact shadow right under lens stone
    for (let oy = 4; oy <= 14; oy++) {
      for (let ox = -14; ox <= 16; ox++) {
        const u = ox / 14;
        const v = (oy - 8) / 5.5;
        const d = u * u + v * v;
        if (d < 1 && bayer(cx + ox, cy + oy) < (1 - d) * 0.55) {
          buf[(cy + oy) * S + (cx + ox)] = 1;
        }
      }
    }

    part(() => {
      oval(cx, cy, 13.5, 9.8, (x, y, u, v, z) => {
        const ndl = clamp(-0.48 * u - 0.56 * v + 0.68 * z, 0, 1);
        const specX = u + 0.34 - sheenPhase * 0.55;
        const specY = v + 0.32;
        const gloss = Math.hypot(specX * 1.1, specY * 1.35);

        if (isBlack) {
          // Polished obsidian/slate stone with bold gleaming specular reflection
          if (gloss < 0.25 && z > 0.65) return 2;
          if (gloss < 0.42 && v < 0.0) return bayer(x, y) < 0.32 ? 1 : 2;
          // Soft bottom rim light reflection
          if (v > 0.62 && z < 0.6) return bayer(x, y) < 0.72 ? 1 : 2;
          return 1;
        } else {
          // Clamshell white stone with subtle fine hamaguri grain & crisp lower shading
          const dark = clamp((1 - ndl) * 0.56, 0, 0.72);
          const shellGrain = ((Math.round((x + y * 0.4) * 0.5)) % 4 === 0) && v > 0.1;
          if (gloss < 0.28) return 2;
          if (dark > 0.32) return (bayer(x, y) < dark * 0.76 || (shellGrain && dark > 0.42)) ? 1 : 2;
          return (bayer(x, y) < dark * 0.3) ? 1 : 2;
        }
      });
    }, 2);
  }

  // Bake static wooden goke bowl & propped lid
  const bowlLayer = new Uint8Array(N);
  buf.fill(0);

  // Soft wide grounded shadow beneath bowl & stones
  for (let y = 96; y <= 132; y++) {
    for (let x = 18; x <= 138; x++) {
      const u = (x - 76) / 60;
      const v = (y - 114) / 16;
      const d = u * u + v * v;
      if (d < 1 && bayer(x, y) < (1 - d) * 0.38) buf[y * S + x] = 1;
    }
  }

  // Propped wooden bowl lid behind top-right of bowl
  part(() => {
    oval(69, 44, 24, 9.5, (x, y, u, v, z) => {
      const ndl = clamp(-0.4 * u - 0.6 * v + 0.68 * z, 0, 1);
      const ring = Math.abs(Math.hypot(u * 0.85, v) - 0.45) < 0.08 || Math.abs(Math.hypot(u * 0.85, v) - 0.74) < 0.07;
      if (ring && ndl < 0.8) return 1;
      return bayer(x, y) < clamp(0.18 + (1 - ndl) * 0.52, 0.08, 0.78) ? 1 : 2;
    }, 0.14);
    // Small knob on top of lid
    oval(70, 39, 7.5, 4.0, (x, y, u, v) => (u < -0.1 && v < 0 ? 2 : 1), 0.14);
  }, 2);

  // Rounded turned-wood Go bowl (goke)
  part(() => {
    oval(54, 82, 33, 27, (x, y, u, v, z) => {
      const ndl = clamp(-0.5 * u - 0.45 * v + 0.72 * z, 0, 1);
      // Horizontal curved wood grain bands following bowl contour
      const arcY = v - (1 - u * u) * 0.14;
      const grain = ((Math.floor(arcY * 14 + 30)) % 4 === 0);
      const dark = clamp(0.84 - ndl * 0.68, 0.10, 0.90);
      if (Math.hypot(u + 0.45, v + 0.08) < 0.22 && z > 0.65) return 2;
      return (bayer(x, y) < dark || (grain && dark > 0.25)) ? 1 : 2;
    });
    // Wide bowl mouth rim & brimming dark stones inside
    oval(54, 61, 24, 9.2, (x, y, u, v) => {
      const r = Math.hypot(u, v);
      if (r > 0.80) return v < 0 ? 2 : 1; // polished wooden rim edge
      // Glossy packed black stones peeking inside bowl opening
      const s1 = Math.hypot(u + 0.35, v + 0.1);
      const s2 = Math.hypot(u - 0.2, v - 0.08);
      const s3 = Math.hypot(u + 0.05, v - 0.32);
      if (Math.abs(s1 - 0.26) < 0.08 || Math.abs(s2 - 0.24) < 0.08 || Math.abs(s3 - 0.22) < 0.08) return 2;
      return 1;
    });
  }, 2);
  bowlLayer.set(buf);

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
    buf.set(bowlLayer);

    const a = (f / FRAMES) * Math.PI * 2;
    const sh = Math.sin(a) * 0.48;

    // 3 glossy black stones clustered mid-right
    drawStone(105, 86, true, sh);
    drawStone(122, 97, true, sh * 0.85 + 0.1);
    drawStone(102, 102, true, sh * 0.7 - 0.1);

    // 3 gleaming white clamshell stones in foreground arc
    drawStone(77, 114, false, sh * 0.9);
    drawStone(100, 120, false, sh);
    drawStone(121, 114, false, sh * 0.8);

    // Crisp traveling glints on glossy stones
    const s1 = Math.max(0, Math.sin(a));
    const s2 = Math.max(0, Math.sin(a + Math.PI));
    sparkle(99, 79, Math.round(5.0 * s1));
    sparkle(117, 108, Math.round(4.5 * s2));
    sparkle(41, 77, Math.round(4.0 * Math.max(0, Math.sin(a * 2 + 0.5))));

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_go_stones_mono;
},
function(){
const play_mahjong_tile_mono = (() => {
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

  function drawPin(cx, cy, r, style) {
    for (let oy = -Math.ceil(r); oy <= Math.ceil(r); oy++) {
      for (let ox = -Math.ceil(r); ox <= Math.ceil(r); ox++) {
        const d = Math.hypot(ox, oy) / r;
        if (d > 1) continue;
        const ang = Math.atan2(oy, ox);
        const spoke = Math.abs(Math.sin(ang * 4)) < 0.24;
        if (style === 'accent') {
          // Bold dark bullseye pin circle (evokes classic red center emblem)
          if (d > 0.78 || (d > 0.26 && d < 0.48)) px(cx + ox, cy + oy, 1);
          else if (d >= 0.48 && d <= 0.78) px(cx + ox, cy + oy, spoke ? 2 : 1);
          else px(cx + ox, cy + oy, 2);
        } else {
          // Engraved jade/ink radial pin circle
          if (d > 0.80) px(cx + ox, cy + oy, 1);
          else if (d > 0.52) px(cx + ox, cy + oy, spoke ? 1 : 2);
          else if (d > 0.28) px(cx + ox, cy + oy, 1);
          else px(cx + ox, cy + oy, 2);
        }
      }
    }
  }

  function drawTile(x, y, w, h, topD, backD, pinCount, sheenPos) {
    // 3/4 slanted upright tile: bright ivory front slab + darker jade-green back/side layer
    const shiftX = 11;
    const shiftY = -10;

    part(() => {
      // Top bevel face (front half ivory white, back half cross-hatched jade green)
      for (let k = 0; k <= 16; k++) {
        const t = k / 16;
        const ox = t * shiftX;
        const oy = t * shiftY;
        const isBack = t > 0.48;
        for (let i = 0; i <= w; i++) {
          if (i < 2 || i > w - 2) continue;
          const xx = x + i + ox;
          const yy = y + oy;
          if (isBack) {
            px(xx, yy, (bayer(xx, yy) < 0.72 || ((Math.round(xx + yy) % 4) === 0)) ? 1 : 2);
          } else {
            px(xx, yy, bayer(xx, yy) < 0.08 ? 1 : 2);
          }
        }
      }

      // Right side depth edge (split ivory front / dark jade back)
      for (let k = 0; k <= 16; k++) {
        const t = k / 16;
        const ox = t * shiftX;
        const oy = t * shiftY;
        const isBack = t > 0.48;
        for (let j = 0; j <= h; j++) {
          const xx = x + w + ox;
          const yy = y + j + oy;
          if (isBack) {
            px(xx, yy, ((Math.round(xx - yy + 300) % 4 === 0) || bayer(xx, yy) < 0.84) ? 1 : 2);
          } else {
            px(xx, yy, bayer(xx, yy) < 0.24 ? 1 : 2);
          }
        }
      }

      // Front snowy ivory face with subtle rounded corners
      for (let j = 0; j <= h; j++) {
        for (let i = 0; i <= w; i++) {
          const cx = Math.max(0, Math.abs(i - w * 0.5) - (w * 0.5 - 4));
          const cy = Math.max(0, Math.abs(j - h * 0.5) - (h * 0.5 - 4));
          if (cx * cx + cy * cy > 16) continue;
          const xx = x + i;
          const yy = y + j;
          // Crisp dark border line separating front ivory face
          if (i <= 1 || i >= w - 1 || j <= 1 || j >= h - 1) {
            px(xx, yy, 1);
            continue;
          }
          // Traveling diagonal glossy sheen on sliding center tile
          if (sheenPos !== null) {
            const band = (i + j * 0.5) - sheenPos;
            if (Math.abs(band) < 6.5) {
              px(xx, yy, 2);
              continue;
            }
          }
          const subtle = (j > h - 8 || i > w - 7) ? 0.14 : 0.0;
          px(xx, yy, bayer(xx, yy) < subtle ? 1 : 2);
        }
      }

      // Crisp inner beveled border frame line
      for (let i = 4; i <= w - 4; i++) {
        px(x + i, y + 4, 1);
        px(x + i, y + h - 4, 1);
      }
      for (let j = 4; j <= h - 4; j++) {
        px(x + 4, y + j, 1);
        px(x + w - 4, y + j, 1);
      }

      // Pin (dot) emblems with crisp concentric rings — zero text!
      const cx = x + w * 0.5;
      const cy = y + h * 0.5;
      if (pinCount === 2) {
        drawPin(cx, cy - 12, 8.2, 'normal');
        drawPin(cx, cy + 12, 8.2, 'accent');
      } else if (pinCount === 3) {
        drawPin(cx - 8, cy - 16, 6.2, 'normal');
        drawPin(cx, cy, 6.2, 'accent');
        drawPin(cx + 8, cy + 16, 6.2, 'normal');
      } else if (pinCount === 5) {
        drawPin(cx - 8, cy - 15, 5.2, 'normal');
        drawPin(cx + 8, cy - 15, 5.2, 'normal');
        drawPin(cx, cy, 6.6, 'accent');
        drawPin(cx - 8, cy + 15, 5.2, 'normal');
        drawPin(cx + 8, cy + 15, 5.2, 'normal');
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

  const FRAMES = 36;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    buf.fill(0);

    const u = f / FRAMES;
    let slide = 0;
    if (u >= 0.14 && u <= 0.44) slide = (u - 0.14) / 0.30;
    else if (u > 0.44 && u <= 0.68) slide = 1;
    else if (u > 0.68) slide = 1 - (u - 0.68) / 0.32;
    const ease = slide * slide * (3 - 2 * slide);
    const sx = -Math.round(ease * 3);
    const sy = Math.round(ease * 13);

    // Subtle grounded shadow beneath all 3 tiles
    for (let y = 108; y <= 134; y++) {
      for (let x = 22; x <= 138; x++) {
        const u2 = (x - 80) / 56;
        const v2 = (y - 120) / 11;
        const d = u2 * u2 + v2 * v2;
        if (d < 1 && bayer(x, y) < (1 - d) * 0.44) buf[y * S + x] = 1;
      }
    }

    // Back-to-front row of 3 mahjong tiles (right, left, sliding center)
    drawTile(94, 52, 32, 58, 0.5, 0.8, 3, null);
    drawTile(22, 58, 32, 58, 0.5, 0.8, 2, null);

    // Center sliding tile drawn last so it steps forward crisply
    const sheenPos = u > 0.35 && u < 0.72 ? -10 + ((u - 0.35) / 0.37) * 90 : null;
    drawTile(58 + sx, 55 + sy, 33, 59, 0.5, 0.8, 5, sheenPos);

    if (u > 0.42 && u < 0.72) {
      const sp = Math.sin(((u - 0.42) / 0.30) * Math.PI);
      sparkle(56 + sx, 54 + sy, Math.round(5.5 * sp));
    }

    for (let i = 0; i < N; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return play_mahjong_tile_mono;
}
]);
