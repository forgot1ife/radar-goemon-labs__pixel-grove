window.pixelBatch("6941-16bit",[
function(){
const bass_clarinet_curved_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#ffffff");
  const EBONY = [pack("#14101f"), pack("#26203a"), pack("#3d355a"), pack("#5b5280"), pack("#827aa8")];
  const SLV = [pack("#4c5875"), pack("#7d8ca8"), pack("#b5c3db"), pack("#e2eaf6"), pack("#ffffff")];
  const REED = [pack("#734a1c"), pack("#b8803c"), pack("#e6b872")];
  const WAVE_D = pack("#3a2980");
  const WAVE_M = pack("#6149c4");
  const WAVE_L = pack("#9680f0");
  const WAVE_H = pack("#d4caff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const w = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 <= w * w) {
          const l = (-0.55 * ex - 0.78 * ey) / (w || 1);
          px(x, y, typeof fn === "function" ? fn(x, y, t, l, Math.sqrt(d2) / (w || 1)) : fn);
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const pulse = Math.sin(ph * 2) * 0.6;
    const glintT = ((f % 36) / 36);

    // Expanding soft blue-violet sound wave arcs rising from the upturned silver bell
    const bellX = 48, bellY = 30;
    for (let k = 0; k < 3; k++) {
      const p = ((f / 48) + k / 3) % 1;
      const rad = 4.5 + p * 14;
      if (rad > 18.5) continue;
      const thickness = p < 0.55 ? 2 : 1;
      layer(() => {
        const a0 = -Math.PI * 0.86 + p * 0.1;
        const a1 = -Math.PI * 0.12 - p * 0.1;
        const steps = Math.ceil(rad * 4);
        const colMain = p < 0.35 ? WAVE_L : p < 0.7 ? WAVE_M : WAVE_D;
        const colHi = p < 0.45 ? WAVE_H : WAVE_L;
        for (let i = 0; i <= steps; i++) {
          const a = a0 + (a1 - a0) * i / steps;
          const ax = bellX + Math.cos(a) * rad;
          const ay = bellY + Math.sin(a) * rad * 0.9 - p * 2.5;
          if (thickness === 2) {
            px(ax, ay, colMain);
            px(ax, ay - 1, colHi);
          } else if (i % 2 === 0 || p < 0.85) {
            px(ax, ay, colMain);
          }
        }
      }, p < 0.82 ? K : 0);
    }

    // Bass clarinet body (drawn boldly diagonally from top-left mouthpiece to bottom-center bow to right upturned bell)
    layer(() => {
      // Lower curved silver bow tubing (J-bend)
      const bowPts = [
        [32, 48], [35, 52], [40, 54], [44, 52], [47, 47], [48, 41]
      ];
      for (let i = 0; i < bowPts.length - 1; i++) {
        const r0 = 3.1 + i * 0.24;
        const r1 = 3.1 + (i + 1) * 0.24;
        cap(bowPts[i][0], bowPts[i][1], bowPts[i + 1][0], bowPts[i + 1][1], r0, r1, (x, y, t, l) => {
          return shade(SLV, 0.55 + l * 0.5);
        });
      }

      // Upturned flared silver bell
      cap(48, 41, 48, 33, 4.4, 7.8 + pulse * 0.3, (x, y, t, l) => {
        const u = (x - 48) / (4.4 + t * 3.4);
        return shade(SLV, 0.56 - 0.42 * u + 0.14 * t);
      });
      // Bell lip ellipse & deep rich hollow inner bore
      ell(48, 32.5, 8.2 + pulse * 0.3, 3.2, (x, y, u, v) => {
        if (Math.abs(u) < 0.72 && Math.abs(v) < 0.65) {
          return v < -0.1 ? WAVE_D : EBONY[0];
        }
        return shade(SLV, 0.65 - 0.32 * u - 0.3 * v);
      });

      // Floor peg spike stub at bottom of J-bend
      cap(40, 54, 41, 59, 1.3, 0.9, (x, y, t, l) => shade(SLV, 0.5 + l * 0.45));
      px(41, 59, K);

      // Straight black ebony main body tube
      cap(19, 17, 32, 48, 3.2, 3.5, (x, y, t, l) => {
        // Wood sheen bands + silver ring ferrules
        if (Math.abs(t - 0.08) < 0.04 || Math.abs(t - 0.46) < 0.04 || Math.abs(t - 0.94) < 0.045) {
          return shade(SLV, 0.58 + l * 0.45);
        }
        const glint = Math.abs(t - glintT) < 0.08 ? 0.25 : 0;
        return shade(EBONY, 0.42 + l * 0.5 + glint);
      });

      // Silver keywork rods, tone hole cups & side levers along ebony tube
      for (let i = 0; i < 6; i++) {
        const t = 0.16 + i * 0.125;
        const kx = 19 + t * 13;
        const ky = 17 + t * 31;
        const isLit = Math.abs(t - glintT) < 0.12;
        px(kx + 4, ky, isLit ? W : SLV[3]);
        px(kx + 4, ky + 1, SLV[1]);
        ell(kx + 0.5, ky, 1.8, 1.3, isLit ? W : SLV[3]);
        px(kx + 1, ky + 1, SLV[0]);
        if (i % 2 === 1) {
          seg(kx - 2, ky, kx - 4, ky + 2, SLV[2]);
          px(kx - 4, ky + 2, SLV[4]);
        }
      }

      // Upper curved silver bocal neck
      cap(19, 17, 15, 11, 2.2, 2.0, (x, y, t, l) => shade(SLV, 0.62 + l * 0.42));
      cap(15, 11, 10, 12, 1.9, 1.7, (x, y, t, l) => shade(SLV, 0.58 + l * 0.4));

      // Black sloped mouthpiece + ligature + warm wooden reed
      cap(10, 12, 6.5, 14, 1.9, 0.9, (x, y, t, l) => shade(EBONY, 0.4 + l * 0.45));
      seg(9, 13, 6.5, 15, REED[2]);
      seg(10, 14, 8, 14, SLV[3]);
    }, K);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bass_clarinet_curved_16bit;
},
function(){
const desert_rain_frog_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#fffdf7");
  const SAND = [pack("#6b462e"), pack("#966542"), pack("#c48f60"), pack("#e6ba88"), pack("#fae0b4")];
  const BELLY = [pack("#9c7858"), pack("#ccb08c"), pack("#edd6b2"), pack("#fff4dc")];
  const SPOT = [pack("#4f3120"), pack("#784c30")];
  const CHEEK = pack("#e88c74");
  const PUFF = [pack("#9ec9e6"), pack("#daf2ff"), pack("#ffffff")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  function render(f) {
    // Puff curve: plump -> inhale puff BIG -> hold quiver -> snappy exhale back
    let puff = 0;
    if (f >= 8 && f < 20) {
      const t = (f - 8) / 12;
      puff = Math.sin(t * Math.PI * 0.5);
    } else if (f >= 20 && f < 30) {
      puff = 1 + Math.sin((f - 20) * 1.9) * 0.05;
    } else if (f >= 30 && f < 40) {
      const t = (f - 30) / 10;
      puff = 1 - t * t;
    }

    const cx = 34;
    const rx = 20.5 + puff * 6.0;
    const ry = 17.5 + puff * 4.5;
    const cy = 38 - puff * 2.2;
    const blink = f === 43 || f === 44;

    // Grounded soft shadow under plump tummy
    ell(cx, 56, rx * 0.9, 3.2, pack("#b8c2d4"));

    // Stubby rear little legs peeking left and right
    layer(() => {
      const lx = Math.round(cx - rx * 0.72);
      const rxp = Math.round(cx + rx * 0.72);
      ell(lx, 51, 5.2, 3.6, (x, y, u, v) => shade(SAND, 0.45 - 0.3 * u - 0.35 * v));
      ell(rxp, 51, 5.2, 3.6, (x, y, u, v) => shade(SAND, 0.32 - 0.3 * u - 0.35 * v));
      // Little stubby toes
      for (const tx of [lx - 4, lx - 2, lx, rxp, rxp + 2, rxp + 4]) {
        px(tx, 54, SAND[0]);
      }
    }, K);

    // Super round plump balloon body
    layer(() => {
      ell(cx, cy, rx, ry, (x, y, u, v, d) => {
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * nz);
        // Lighter sandy cream belly dome lower front
        if (v > 0.22 - puff * 0.08 && Math.abs(u) < 0.85) {
          const blend = (v - 0.22) * 0.9;
          return shade(BELLY, Math.min(0.95, l + 0.15 + blend * 0.1));
        }
        return shade(SAND, l);
      });

      // Organic mottled rain-frog back spots (move slightly outward as frog puffs)
      const spots = [
        [-0.55, -0.35, 3.2, 2.2], [-0.22, -0.58, 2.8, 1.9], [0.22, -0.55, 3.4, 2.1],
        [0.58, -0.25, 2.6, 2.0], [-0.72, 0.02, 2.4, 1.8], [0.7, 0.06, 2.5, 1.7],
        [0.02, -0.78, 2.6, 1.4], [-0.42, -0.1, 1.8, 1.4], [0.4, -0.05, 1.9, 1.5]
      ];
      for (const [su, sv, sr1, sr2] of spots) {
        const sx = cx + su * rx;
        const sy = cy + sv * ry;
        ell(sx, sy, sr1, sr2, (x, y, u, v) => v < -0.2 ? SPOT[1] : SPOT[0]);
      }

      // Tiny sand grains sticking adorably to dorsal skin
      px(cx - 10, cy - 11, SAND[4]);
      px(cx + 8, cy - 12, BELLY[3]);
      px(cx - 4, cy - 14, SAND[4]);
      px(cx + 14, cy - 5, SAND[4]);

      // Rosy little cheeks when puffed!
      if (puff > 0.2) {
        ell(cx - 12 - puff * 2, cy + 4, 3.2, 1.8, CHEEK);
        ell(cx + 12 + puff * 2, cy + 4, 3.2, 1.8, CHEEK);
      }

      // Grumpy downturned tiny mouth frown + chin crease
      const my = Math.round(cy + 3.5);
      for (let i = -5; i <= 5; i++) {
        const curve = Math.floor((i * i) / 9);
        px(cx + i, my + curve, K);
        if (Math.abs(i) < 4) px(cx + i, my + curve + 1, SAND[1]);
      }
      // Two tiny dot nostrils above mouth
      px(cx - 2, my - 2, K);
      px(cx + 2, my - 2, K);
    }, K);

    // Cute tiny front hands braced firmly under plump belly
    layer(() => {
      const fx = Math.round(cx - 9 - puff * 1.2);
      const frx = Math.round(cx + 9 + puff * 1.2);
      const fy = Math.round(52 - puff * 0.5);
      ell(fx, fy, 4.0, 2.8, (x, y, u, v) => shade(SAND, 0.55 - 0.3 * u - 0.35 * v));
      ell(frx, fy, 4.0, 2.8, (x, y, u, v) => shade(SAND, 0.48 - 0.3 * u - 0.35 * v));
      for (const d of [-2, 0, 2]) {
        px(fx + d, fy + 2, SAND[0]);
        px(frx + d, fy + 2, SAND[0]);
      }
    }, K);

    // Expressive big glossy worried eyes bulging at top!
    const eyeSep = 8.5 + puff * 1.5;
    const eyeY = cy - ry * 0.68;
    for (const side of [-1, 1]) {
      const ex = Math.round(cx + side * eyeSep);
      const ey = Math.round(eyeY);
      layer(() => {
        // Sandy eye ridge dome
        ell(ex, ey, 4.8, 4.4, (x, y, u, v) => shade(SAND, 0.62 - 0.3 * u - 0.4 * v));
        if (blink) {
          rect(ex - 2, ey + 1, 5, 1, K);
        } else {
          // Big dark glossy bead eye
          ell(ex + side * 0.4, ey + 0.6, 3.1, 3.0, K);
          px(ex - 1, ey - 1, W);
          px(ex, ey - 1, W);
          px(ex - 1, ey, W);
          px(ex + 1, ey + 2, pack("#6f738a"));
          // Cute worried slanted upper eyelid brow!
          for (let i = -3; i <= 3; i++) {
            const lift = side < 0 ? (i > 0 ? -1 : 0) : (i < 0 ? -1 : 0);
            px(ex + i, ey - 2 + lift, K);
          }
        }
      }, K);
    }

    // Little comical squeak air puffs popping out near mouth during peak puff / exhale
    if (f >= 30 && f < 40) {
      const t = (f - 30) / 10;
      const dx = Math.round(13 + t * 9);
      const r = t < 0.4 ? 2.5 : (t < 0.8 ? 1.8 : 1.0);
      layer(() => {
        ell(cx + 12 + dx * 0.6, cy + 2 - t * 6, r, r, (x, y, u, v) => shade(PUFF, 0.8 - 0.4 * v));
      }, K);
    }
    // Tiny worried sweat/anger squeak mark near forehead during max puff
    if (f >= 18 && f < 29) {
      const wy = Math.round(14 - (f - 18) * 0.25);
      layer(() => {
        rect(53, wy, 2, 4, PUFF[1]);
        px(53, wy + 1, W);
        px(54, wy + 4, PUFF[0]);
      }, K);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_rain_frog_16bit;
},
function(){
const limestone_karst_sink_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#fffef9");
  const LIME = [pack("#3a435a"), pack("#606c85"), pack("#8f9cb3"), pack("#c3ccd9"), pack("#eaedf2"), pack("#ffffff")];
  const WALL = [pack("#222b3d"), pack("#36455c"), pack("#526680"), pack("#788ca3")];
  const GRASS = [pack("#144225"), pack("#256e35"), pack("#44a142"), pack("#7ad452"), pack("#c2f078")];
  const DIRT = [pack("#4a3428"), pack("#755640"), pack("#9e7a5c")];
  const FLOWER = pack("#fff07c");
  const BFLY_S = pack("#a8c8f0");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function hash(x, y) {
    return ((x * 374761 + y * 668265) ^ (x * 13)) & 255;
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const cx = 34;

    // Outer limestone terrain pedestal/bowl tile (bold white rocky rim, layered strata cliff base)
    layer(() => {
      // Lower cutaway rock pedestal body
      for (let y = 34; y <= 57; y++) {
        const t = (y - 34) / 23;
        const w = 26 - t * t * 7;
        for (let x = cx - w; x <= cx + w; x++) {
          const u = (x - cx) / w;
          const crack = (hash(Math.floor(x / 3), Math.floor(y / 2)) % 17 === 0) ? -0.18 : 0;
          const strata = Math.sin(y * 0.65 + Math.sin(x * 0.16) * 1.4) * 0.1;
          const l = 0.56 - 0.32 * u - t * 0.25 + strata + crack;
          px(x, y, shade(LIME, l));
        }
      }
      // Rounded bottom rim edge rounding
      ell(cx, 51, 21, 7.5, (x, y, u, v) => {
        if (v < -0.2) return 0;
        const crack = (hash(x, y) % 19 === 0) ? -0.15 : 0;
        return shade(LIME, 0.34 - 0.26 * u - v * 0.25 + crack);
      });

      // Top jagged white limestone plateau rim
      for (let y = 18; y <= 46; y++) {
        for (let x = 7; x <= 61; x++) {
          const u = (x - cx) / 26;
          const v = (y - 33) / 14;
          const bump = Math.sin(Math.atan2(v, u) * 7 + 0.5) * 0.08 + Math.cos(Math.atan2(v, u) * 5) * 0.06;
          if (u * u + v * v <= 1 + bump) {
            const h = (hash(x, y) / 255 - 0.5) * 0.12;
            const l = 0.72 - 0.26 * u - 0.28 * v + h;
            px(x, y, shade(LIME, l));
          }
        }
      }

      // Inner deep stepped karst sinkhole funnel!
      // Upper undercut shadow ledge
      ell(cx, 33, 19.5, 10.2, (x, y, u, v) => {
        const ang = Math.atan2(v, u);
        const strata = Math.sin(y * 0.8 + Math.cos(ang * 4) * 0.9) * 0.14;
        const crack = (Math.abs(Math.sin(ang * 6)) > 0.94 && v < 0.3) ? -0.2 : 0;
        // Back wall gets cool limestone depth; front rim edge shows thickness
        const l = 0.56 - 0.24 * v + 0.16 * u + strata + crack;
        if (v > 0.65) return shade(LIME, 0.25 - 0.1 * u);
        return shade(WALL, l);
      });

      // Deep cool rim ledge ring right above the green basin
      ell(cx, 36.5, 15.8, 7.2, (x, y, u, v) => {
        if (v < -0.1) return shade(WALL, 0.18 + (v + 1) * 0.12);
        return shade(GRASS, 0.2 + 0.1 * (1 - u * u));
      });

      // Lush vibrant sunlit grass floor tucked deep inside the karst sinkhole!
      ell(cx, 38, 14.5, 6.2, (x, y, u, v) => {
        const tuft = (hash(x, y) % 11 === 0) ? 0.18 : 0;
        const l = 0.64 - 0.18 * u - 0.15 * v + tuft;
        if (v < -0.58) return shade(GRASS, 0.22); // cliff cast shadow
        if (Math.abs(u + 0.25) < 0.16 && Math.abs(v - 0.25) < 0.22) return shade(DIRT, 0.5 + 0.2 * u);
        return shade(GRASS, l);
      });

      // Tiny limestone crag stones resting around the rim edge
      const crags = [[15, 25, 3, 2], [23, 20, 4, 2], [44, 20, 4, 2.2], [53, 27, 3.2, 2.2], [18, 44, 3, 1.8], [49, 43, 3.4, 2]];
      for (const [rx, ry, rw, rh] of crags) {
        ell(rx, ry, rw, rh, (x, y, u, v) => shade(LIME, 0.78 - 0.35 * u - 0.35 * v));
      }
    }, K);

    // Lush swaying grass blades & tiny yellow wildflowers rising inside the basin
    const blades = [
      [23, 37, 5], [27, 38, 6], [31, 36, 7], [36, 39, 5], [41, 37, 6], [44, 38, 5], [34, 41, 4]
    ];
    for (let i = 0; i < blades.length; i++) {
      const [bx, by, h] = blades[i];
      const sw = Math.round(Math.sin(ph + i * 1.1) * 1.1);
      seg(bx, by, bx + sw, by - h, GRASS[i % 2 === 0 ? 3 : 2]);
      px(bx + sw, by - h, GRASS[4]);
      px(bx + 1, by - Math.floor(h / 2), GRASS[2]);
    }
    // Two tiny sunlit wildflower dots peeking from green floor
    px(26, 36, FLOWER);
    px(40, 36, FLOWER);
    px(38, 40, W);

    // Delicate white butterfly fluttering upward out of the green hollow and looping smoothly!
    const bx = Math.round(34 + Math.sin(ph) * 9.5 + Math.sin(ph * 2) * 3.0);
    const by = Math.round(21 - Math.cos(ph) * 8.5 - Math.sin(ph * 2) * 2.0);
    const flap = Math.sin(ph * 8); // fast delicate wingbeats!
    const ws = flap > 0.2 ? 3 : flap > -0.35 ? 2 : 1;
    layer(() => {
      // Left & right white wings
      px(bx, by, K);
      px(bx, by + 1, K);
      for (let d = 1; d <= ws; d++) {
        px(bx - d, by - (d > 1 ? 1 : 0), d === ws ? W : BFLY_S);
        px(bx - d, by + (d === 1 ? 0 : 1), W);
        px(bx + d, by - (d > 1 ? 1 : 0), W);
        px(bx + d, by + (d === 1 ? 0 : 1), d === ws ? BFLY_S : W);
      }
      if (ws >= 2) {
        px(bx - 1, by - 1, W);
        px(bx + 1, by - 1, W);
      }
    }, K);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return limestone_karst_sink_16bit;
},
function(){
const split_ergo_keyboard_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#ffffff");
  const BODY = [pack("#191b29"), pack("#282c42"), pack("#3d4261"), pack("#565e85"), pack("#7782ad")];
  const KEYD = [pack("#22273a"), pack("#353c57"), pack("#4e587d"), pack("#6e7ba6")];
  const CYAN = [pack("#17597a"), pack("#278cb8"), pack("#4ec2eb"), pack("#9ce7ff"), pack("#e3fbff")];
  const CABLE = [pack("#1a4d6b"), pack("#2c82ad"), pack("#56bae3"), pack("#b0ecff")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  function xf(cx, cy, ang, u, v) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [cx + u * ca - v * sa, cy + u * sa + v * ca];
  }

  function drawHalf(cx, cy, ang, side, wavePos, bounceY) {
    // side: -1 left half, +1 right half
    const hw = 11.2, hh = 9.8;
    const ty = cy + bounceY;
    const depth = 5;
    const cornersTop = [
      xf(cx, ty, ang, -hw, -hh),
      xf(cx, ty, ang, hw, -hh),
      xf(cx, ty, ang, hw, hh),
      xf(cx, ty, ang, -hw, hh)
    ];
    const thumbA = xf(cx, ty, ang, side < 0 ? hw - 4.5 : -hw + 4.5, hh + 2.8);
    const thumbB = xf(cx, ty, ang, side < 0 ? hw + 1.0 : -hw - 1.0, hh - 0.8);

    const chassisPoly = side < 0
      ? [cornersTop[0], cornersTop[1], thumbB, thumbA, cornersTop[3]]
      : [cornersTop[0], cornersTop[1], cornersTop[2], thumbA, thumbB];

    layer(() => {
      for (let dy = depth; dy >= 1; dy--) {
        const shifted = chassisPoly.map(p => [p[0], p[1] + dy]);
        poly(shifted, (x, y) => {
          if (dy === depth - 2) {
            return Math.abs(x - wavePos) < 9 ? CYAN[3] : CYAN[1];
          }
          return shade(BODY, dy < 3 ? 0.35 : 0.14);
        });
      }
      poly(chassisPoly, (x, y) => {
        const l = 0.42 - (x - 34) * 0.006 - (y - ty) * 0.01;
        return shade(BODY, l);
      });
      const p0 = cornersTop[0], p1 = cornersTop[1];
      for (let i = 0; i <= 18; i++) {
        px(p0[0] + (p1[0] - p0[0]) * i / 18, p0[1] + (p1[1] - p0[1]) * i / 18, BODY[4]);
      }

      // 4x3 crisp distinct sculpted keycaps with dark gaps for clean readability
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          const u = -7.6 + c * 5.05;
          const stag = Math.sin((c + 1) * 0.9) * -0.6;
          const v = -5.6 + r * 5.0 + stag;
          const kp = [
            xf(cx, ty, ang, u - 1.8, v - 1.7),
            xf(cx, ty, ang, u + 1.8, v - 1.7),
            xf(cx, ty, ang, u + 1.8, v + 1.7),
            xf(cx, ty, ang, u - 1.8, v + 1.7)
          ];
          const midX = cx + u * Math.cos(ang) - v * Math.sin(ang);
          const dist = Math.abs(midX - wavePos);
          const glow = Math.max(0, 1 - dist / 9.5);
          const isAccent = (side < 0 && c === 0 && r === 0) || (side > 0 && c === 3 && r === 2);
          const baseRamp = isAccent ? CYAN : KEYD;

          poly(kp.map(p => [p[0], p[1] + 1.2]), K);
          poly(kp, (x, y) => {
            if (glow > 0.65) return CYAN[4];
            if (glow > 0.35) return CYAN[3];
            if (glow > 0.12) return CYAN[2];
            return shade(baseRamp, 0.72 - (y - kp[0][1]) * 0.1);
          });
          if (glow > 0.25) px(midX, (kp[0][1] + kp[2][1]) / 2, W);
        }
      }

      // Two tilted cyan thumb cluster keys
      for (let t = 0; t < 2; t++) {
        const u = side < 0 ? (hw - 6.6 + t * 4.4) : (-hw + 2.2 + t * 4.4);
        const v = hh - 0.8 + (t === 1 ? 0.9 : 0) * (side < 0 ? 1 : -1);
        const kp = [
          xf(cx, ty, ang, u - 1.7, v - 1.4),
          xf(cx, ty, ang, u + 1.7, v - 1.4),
          xf(cx, ty, ang, u + 1.7, v + 1.4),
          xf(cx, ty, ang, u - 1.7, v + 1.4)
        ];
        const midX = (kp[0][0] + kp[2][0]) / 2;
        const glow = Math.max(0, 1 - Math.abs(midX - wavePos) / 9.5);
        poly(kp.map(p => [p[0], p[1] + 1.2]), K);
        poly(kp, () => glow > 0.5 ? W : glow > 0.18 ? CYAN[3] : CYAN[2]);
      }
    }, K);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const wavePos = 8 + (f / 48) * 60;
    const bounceL = Math.round(Math.sin(ph) * 0.9);
    const bounceR = Math.round(Math.sin(ph + 0.6) * 0.9);

    // Coiled braided cyan TRRS bridge cable arching cleanly between the two halves
    layer(() => {
      const steps = 60;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = 22 + t * 24;
        const arch = -Math.sin(t * Math.PI) * 12;
        const coil = t > 0.25 && t < 0.75 ? Math.sin(t * Math.PI * 14) * 1.8 : 0;
        const y = 26 + arch + coil + (Math.sin(ph) * 0.5);
        const lit = Math.abs(x - wavePos) < 8;
        px(x, y, lit ? W : CABLE[2]);
        px(x, y + 1, lit ? CYAN[3] : CABLE[1]);
        px(x, y + 2, CABLE[0]);
      }
      for (const px0 of [21, 45]) {
        for (let dy = 0; dy < 4; dy++) {
          px(px0, 24 + dy, BODY[3]);
          px(px0 + 1, 24 + dy, BODY[2]);
        }
      }
    }, K);

    for (const sx of [20, 48]) {
      for (let y = 51; y <= 55; y++) {
        const w = 10 - Math.abs(y - 53) * 2;
        for (let x = sx - w; x <= sx + w; x++) px(x, y, pack("#c4cde0"));
      }
    }

    drawHalf(20.5, 39, -0.32, -1, wavePos, bounceL);
    drawHalf(47.5, 39, 0.32, 1, wavePos, bounceR);

    if (wavePos > 56) {
      const wrap = wavePos - 60;
      if (wrap > 0) drawHalf(20.5, 39, -0.32, -1, wrap, bounceL);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return split_ergo_keyboard_16bit;
},
function(){
const electric_raclette_grill_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#fffdf5");
  const IRON = [pack("#191724"), pack("#2a293b"), pack("#414159"), pack("#5e5e7d"), pack("#8282a8")];
  const WOOD = [pack("#472716"), pack("#784523"), pack("#ab6a36"), pack("#d49456")];
  const HEAT = [pack("#7d1810"), pack("#c43318"), pack("#f56622"), pack("#ffaa3d"), pack("#fff09c")];
  const CHZ = [pack("#a66014"), pack("#db921f"), pack("#ffc83d"), pack("#ffea82"), pack("#fff9d4")];
  const GRILL_M = [pack("#5e2d1a"), pack("#a84e2b"), pack("#e67c4c")];
  const STEAM_O = pack("#9ea8c4");
  const STEAM_I = pack("#f7f9ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    // Subtle soft table shadow under grill
    ell(34, 57, 24, 3.5, pack("#c0cadc"));

    // Main raclette appliance frame (lower tray floor, left/right pillars, recessed glowing chamber)
    layer(() => {
      // Lower sturdy base tray
      poly([[11, 49], [57, 49], [59, 55], [9, 55]], (x, y) => shade(IRON, 0.45 - (y - 49) * 0.06 - (x - 34) * 0.008));
      // Front power dial knob glowing softly red
      ell(34, 52, 2.2, 1.8, shade(IRON, 0.6));
      px(34, 52, glow > 0.45 ? HEAT[3] : HEAT[1]);

      // Small rubber feet
      rect(13, 55, 5, 2, IRON[0]);
      rect(50, 55, 5, 2, IRON[0]);

      // Left & right side pillar columns supporting top grill plate
      rect(10, 32, 6, 18, (x, y, i) => shade(IRON, 0.58 - i * 0.08));
      rect(52, 32, 6, 18, (x, y, i) => shade(IRON, 0.40 - i * 0.06));

      // Warm dark back interior wall illuminated by the red-hot heater coil
      rect(16, 33, 36, 16, (x, y) => {
        const distTop = y - 33;
        const l = Math.max(0.05, 0.65 + glow * 0.25 - distTop * 0.055);
        return shade(HEAT, l * 0.62);
      });

      // Glowing red-orange coiled electric heating element tubes under grill!
      for (const hy of [36, 39]) {
        for (let x = 18; x <= 50; x++) {
          const wave = Math.sin((x - 18) * 0.42 + (hy === 39 ? 1.5 : 0)) * 0.14;
          const intensity = 0.6 + glow * 0.35 + wave;
          px(x, hy, shade(HEAT, intensity));
          if (x % 3 !== 0) px(x, hy - 1, shade(HEAT, intensity + 0.18));
        }
      }
    }, K);

    // Side wooden carry handles mounted cleanly left & right
    layer(() => {
      rect(5, 31, 6, 4, (x, y, i, j) => shade(WOOD, 0.72 - j * 0.2 + (i < 2 ? 0.1 : -0.1)));
      rect(57, 31, 6, 4, (x, y, i, j) => shade(WOOD, 0.55 - j * 0.2));
    }, K);

    // TWO miniature cheese-melting raclette pans (mini-skillets) sitting neatly on lower shelf!
    const drawMiniPan = (cx, side, bubblePhase) => {
      const pull = Math.round(Math.sin(ph + (side < 0 ? 0 : Math.PI)) * 1.0);
      const px0 = cx;
      const py0 = 46 + pull;
      layer(() => {
        // Rectangular mini steel skillet tray
        poly([[px0 - 8, py0 - 2], [px0 + 8, py0 - 2], [px0 + 9, py0 + 4], [px0 - 9, py0 + 4]], (x, y) => {
          if (y >= py0 + 2) return shade(IRON, 0.3 - (x - px0) * 0.02);
          return IRON[1];
        });
        // Bubbly golden melted raclette cheese overflowing gently inside!
        poly([[px0 - 7, py0 - 2], [px0 + 7, py0 - 2], [px0 + 7, py0 + 2], [px0 - 7, py0 + 2]], (x, y) => {
          const u = (x - px0) / 7;
          const b = Math.sin(u * 4 + bubblePhase) * 0.16;
          return shade(CHZ, 0.62 + b + glow * 0.12 - (y - py0) * 0.12);
        });
        // Little cheese drip lip over front edge
        rect(px0 - 2 + (side < 0 ? 1 : -1), py0 + 1, 3, 2, CHZ[2]);
        px(px0 + (side < 0 ? 0 : -1), py0 + 1, CHZ[4]);
        // Cute bubbling specular pop
        const bx = px0 + Math.round(Math.sin(bubblePhase) * 3.5);
        px(bx, py0 - 1, W);

        // Wooden angled handle sticking forward clearly past lower tray lip!
        const hx0 = px0 + side * 1;
        const hy0 = py0 + 3;
        const hx1 = px0 + side * 8;
        const hy1 = py0 + 11;
        for (let k = 0; k <= 10; k++) {
          const t = k / 10;
          const hx = hx0 + (hx1 - hx0) * t;
          const hy = hy0 + (hy1 - hy0) * t;
          px(hx, hy, WOOD[2]);
          px(hx + 1, hy, WOOD[1]);
          px(hx, hy - 1, WOOD[3]);
          px(hx - 1, hy + 1, WOOD[0]);
        }
      }, K);
    };
    drawMiniPan(25, -1, ph * 2);
    drawMiniPan(43, 1, ph * 2 + 2.4);

    // Top ridged cast-iron grill plate!
    layer(() => {
      // Front vertical thick lip of plate
      poly([[9, 29], [59, 29], [58, 34], [10, 34]], (x, y) => shade(IRON, 0.48 - (y - 29) * 0.08 - (x - 34) * 0.008));
      // Top bevelled perspective grilling surface
      poly([[12, 21], [56, 21], [59, 29], [9, 29]], (x, y) => {
        const u = (x - 34) / 25;
        const ridge = ((Math.floor(x + (y - 21) * 0.4)) % 4 === 0) ? 0.24 : -0.1;
        // Subtle warm sizzle tint near center above coil
        const l = 0.45 - u * 0.16 + ridge - (y - 21) * 0.01;
        return shade(IRON, l);
      });
      // Two tiny sizzling grilled veggies / bacon strips on top for unmistakable charm!
      ell(24, 24.5, 5.2, 2.0, (x, y, u, v) => {
        const char = (x + y) % 5 === 0 ? -0.35 : 0;
        return shade(GRILL_M, 0.65 - 0.3 * v + char);
      });
      ell(42, 25.0, 4.8, 1.8, (x, y, u, v) => {
        return shade(CHZ, 0.72 - 0.25 * u - 0.25 * v);
      });
      // Crisp bright iron front rim specular
      for (let x = 11; x <= 57; x++) px(x, 29, IRON[4]);
    }, K);

    // Soft curling white steam wisps drifting gently upward from grill & cheese!
    const mist = [];
    const steamStreams = [[21, 20, 11, 0], [34, 19, 13, 1.8], [46, 20, 10, 3.6]];
    for (const [sx0, sy0, h, seed] of steamStreams) {
      for (let k = 0; k < h; k++) {
        const cyc = (k - Math.floor(f / 3) + Math.round(seed * 3) + 48) % 12;
        if (cyc >= 7) continue;
        const sx = Math.round(sx0 + Math.sin(k * 0.55 - ph + seed) * 1.8);
        const sy = Math.round(sy0 - k);
        mist.push([sx, sy]);
        if (k < h - 3) mist.push([sx + 1, sy]);
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = mx + dx, ny = my + dy;
        if (nx > 2 && ny > 2 && nx < N - 3 && ny < N - 3 && !buf[ny * N + nx]) {
          buf[ny * N + nx] = STEAM_O;
        }
      }
    }
    for (const [mx, my] of mist) px(mx, my, STEAM_I);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_raclette_grill_16bit;
},
function(){
const tin_windup_ladybug_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#ffffff");
  const RED = [pack("#5e0d1c"), pack("#9e1828"), pack("#d92b36"), pack("#f5564e"), pack("#ff948a")];
  const TIN = [pack("#191724"), pack("#2e2c40"), pack("#4b4963"), pack("#727091")];
  const SLV = [pack("#4b5873"), pack("#7f8fa8"), pack("#b7c6de"), pack("#e6eef8"), pack("#ffffff")];
  const BRASS = [pack("#734812"), pack("#b87c24"), pack("#f0be4a"), pack("#fff09c")];
  const EYE = pack("#fff382");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const waddleX = Math.round(Math.sin(ph * 2) * 1.4);
    const bounceY = Math.round(Math.abs(Math.sin(ph * 4)) * -1.8);
    const keySpin = ph * 4; // 4 full turns per 48 frames (lively mechanical wind-up spin!)
    const kw = Math.abs(Math.cos(keySpin));
    const cx = 36 + waddleX;
    const cy = 41 + bounceY;

    // Grounded soft floor shadow
    ell(36, 56, 20, 3.2, pack("#bac4d8"));

    // Six adorable short stamped-tin legs toddling in alternating gait!
    const legSpecs = [
      [-12, 10, 0], [-2, 11, Math.PI], [9, 10, 0],
      [16, 8, Math.PI]
    ];
    for (let i = 0; i < legSpecs.length; i++) {
      const [ox, oy, phase] = legSpecs[i];
      const swing = Math.round(Math.sin(ph * 4 + phase) * 2.4);
      const lift = Math.max(0, Math.sin(ph * 4 + phase)) * 2;
      layer(() => {
        const lx0 = cx + ox;
        const ly0 = cy + oy - 1;
        const lx1 = lx0 + swing - 1;
        const ly1 = 55 - Math.round(lift);
        seg(lx0, ly0, lx1, ly1, TIN[2]);
        seg(lx0 + 1, ly0, lx1 + 1, ly1, TIN[1]);
        px(lx1, ly1, BRASS[2]);
        px(lx1 - 1, ly1, BRASS[1]);
      }, K);
    }

    // Iconic spinning SILVER WIND-UP KEY protruding directly from domed red shell!
    const kx = cx + 4;
    const ky = cy - 12;
    layer(() => {
      // Brass collar grommet anchored squarely on shell top
      ell(kx, ky + 1, 3.8, 2.0, (x, y, u) => shade(BRASS, 0.55 - 0.35 * u));
      // Thick gleaming silver stem solidly bridging collar to bow
      rect(kx - 1, ky - 11, 3, 13, (x, y, i) => shade(SLV, 0.78 - i * 0.25));
      // Double butterfly-bow thumb wing spinning with foreshortening!
      const wingW = Math.max(2.6, kw * 10.2);
      const leftSide = Math.cos(keySpin) >= 0;
      ell(kx - wingW * 0.62, ky - 14, wingW * 0.56 + 1.2, 4.6, (x, y, u, v, d) => {
        if (d < 0.2 && kw > 0.45) return 0;
        return shade(SLV, leftSide ? (0.76 - 0.3 * u - 0.25 * v) : (0.5 - 0.3 * u - 0.25 * v));
      });
      ell(kx + wingW * 0.62, ky - 14, wingW * 0.56 + 1.2, 4.6, (x, y, u, v, d) => {
        if (d < 0.2 && kw > 0.45) return 0;
        return shade(SLV, leftSide ? (0.56 - 0.3 * u - 0.25 * v) : (0.8 - 0.3 * u - 0.25 * v));
      });
      // Center pin highlight connecting stem cleanly into bow
      rect(kx - 1, ky - 17, 3, 6, (x, y, i) => shade(SLV, i === 0 ? 0.95 : 0.65));
    }, K);

    // Tin belly chassis plate with brass wind-up rivets underneath the red dome
    layer(() => {
      ell(cx + 2, cy + 9, 17.5, 4.2, (x, y, u, v) => shade(TIN, 0.42 - 0.25 * u - 0.25 * v));
      for (const rx of [-9, -1, 8, 15]) {
        px(cx + rx, cy + 10, BRASS[3]);
        px(cx + rx + 1, cy + 10, BRASS[1]);
      }
    }, K);

    // Glossy lacquered CHERRY-RED domed tin ladybug shell!
    layer(() => {
      ell(cx + 2, cy + 3, 18.5, 13.8, (x, y, u, v, d) => {
        if (v > 0.58) return 0; // flat bottom rim
        const nz = Math.sqrt(Math.max(0.02, 1 - d));
        let l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.68 * nz);
        // Subtle glossy sheen wobble as toy rocks
        l += Math.sin(ph * 4) * 0.04;
        // Center wing-split tin groove line curved along side-3/4 view
        if (Math.abs(v - (-0.05 + u * 0.22)) < 0.06 && u > -0.65) return TIN[0];
        return shade(RED, l);
      });

      // Bold vintage painted black enamel polka dots on red shell!
      const dots = [
        [cx - 4, cy - 3, 3.0, 2.5],
        [cx + 6, cy - 5, 3.4, 2.8],
        [cx + 14, cy - 1, 2.8, 2.5],
        [cx + 1, cy + 4, 3.1, 2.3],
        [cx + 11, cy + 5, 3.0, 2.2]
      ];
      for (const [dx, dy, drx, dry] of dots) {
        ell(dx, dy, drx, dry, (x, y, u, v) => (u < -0.2 && v < -0.2) ? TIN[2] : TIN[0]);
      }

      // Crisp curved glossy enamel white reflection arc upper-left
      const shineX = cx - 6 + Math.round(Math.sin(ph * 2) * 0.6);
      seg(shineX, cy - 7, shineX + 4, cy - 9, W);
      seg(shineX - 1, cy - 6, shineX + 2, cy - 8, RED[4]);
      px(shineX + 6, cy - 9, W);
    }, K);

    // Cute retro black tin head facing left-front + antennae + cheerful button eyes!
    const hx = cx - 15;
    const hy = cy + 2;
    layer(() => {
      // Wire antennae bobbing cheerfully
      const antB = Math.round(Math.sin(ph * 4) * 1.4);
      seg(hx - 2, hy - 5, hx - 7, hy - 11 + antB, TIN[2]);
      ell(hx - 8, hy - 12 + antB, 1.8, 1.8, RED[3]);
      px(hx - 9, hy - 13 + antB, W);
      seg(hx + 2, hy - 6, hx - 1, hy - 13 - antB, TIN[2]);
      ell(hx - 1, hy - 14 - antB, 1.8, 1.8, RED[3]);

      // Plump rounded tin head
      ell(hx, hy + 1, 6.8, 7.0, (x, y, u, v, d) => {
        const nz = Math.sqrt(Math.max(0.02, 1 - d));
        const l = 0.15 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.6 * nz);
        return shade(TIN, l);
      });
      // Painted vintage cream-yellow round button eye
      ell(hx - 3, hy, 2.7, 2.8, EYE);
      px(hx - 4, hy, K);
      px(hx - 3, hy, K);
      px(hx - 4, hy + 1, K);
      px(hx - 4, hy - 1, W); // crisp specular spark
      // Cute tiny happy tin smile arc
      px(hx - 5, hy + 4, RED[3]);
      px(hx - 4, hy + 5, RED[3]);
      px(hx - 3, hy + 4, RED[3]);
      // Subtle metallic collar rim where head joins shell
      seg(hx + 4, hy - 5, hx + 5, hy + 6, SLV[2]);
    }, K);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_windup_ladybug_16bit;
},
function(){
const ceramic_butter_bell_crock_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#fffef9");
  const CRM = [pack("#6e6156"), pack("#9e8f7f"), pack("#cbbca7"), pack("#eae0ce"), pack("#fff9ed")];
  const BLU = [pack("#19386b"), pack("#295da8"), pack("#488de0"), pack("#82c0f7"), pack("#d1eeff")];
  const WAT = [pack("#2f7ba8"), pack("#5bb2db"), pack("#a2e0fa"), pack("#e8faff")];
  const BUTR = [pack("#b38418"), pack("#e0b02e"), pack("#ffdc61"), pack("#fff5b8")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    // Smooth lid lift cycle showing the golden butter dome & water seal!
    const lift = Math.round((0.5 - 0.5 * Math.cos(ph)) * 6.5);
    const sheenShift = Math.sin(ph) * 4.5;
    const cx = 34;

    // Grounded soft shadow
    ell(cx, 57, 18, 3.0, pack("#bac4d8"));

    // Rounded cream glazed ceramic base crock cup (holds cold water seal inside)
    layer(() => {
      for (let y = 38; y <= 56; y++) {
        const t = (y - 38) / 18;
        const w = 17.5 + Math.sin(t * Math.PI * 0.85) * 3.2 - (t > 0.78 ? (t - 0.78) * 16 : 0);
        for (let x = cx - w; x <= cx + w; x++) {
          const u = (x - cx) / w;
          const shine = Math.abs((x - cx) + 7.5 - sheenShift * 0.55) < 2.0 ? 0.24 : 0;
          const band = (y >= 46 && y <= 49) ? 1 : 0;
          const l = 0.60 - 0.42 * u - t * 0.14 + shine;
          if (y === 55 || y === 56) {
            px(x, y, shade(CRM, 0.24 - 0.18 * u));
          } else if (band) {
            px(x, y, shade(BLU, l));
          } else {
            px(x, y, shade(CRM, l));
          }
        }
      }
      // Curved glossy glaze specular highlight on left belly of opaque crock
      for (let y = 42; y <= 51; y++) {
        const gx = Math.round(cx - 11 + Math.sin((y - 42) * 0.28) * -1.2 + sheenShift * 0.35);
        px(gx, y, W);
        px(gx + 1, y, y >= 46 && y <= 49 ? BLU[4] : CRM[4]);
      }

      // Flared ceramic lip rim + interior cool clear water basin visible on top plane!
      ell(cx, 38, 18.2, 4.4, (x, y, u, v) => {
        const r2 = u * u + v * v;
        if (r2 > 0.68 || v > 0.55) {
          return shade(CRM, 0.72 - 0.35 * u - 0.16 * v);
        }
        const ripple = Math.sin(u * 6 + ph * 2) * 0.12 + Math.cos(v * 5 - ph) * 0.08;
        const ring = Math.abs(r2 - 0.32 - 0.1 * Math.sin(ph * 2)) < 0.06 ? 0.28 : 0;
        return shade(WAT, 0.56 + ripple + ring - 0.14 * v);
      });
      if (lift >= 2) {
        px(cx - 6, 37.5, W);
        px(cx + 7, 38.5, W);
      }
    }, K);

    // Inverted butter-bell cup underside + packed golden-yellow butter mound peeking beneath lid!
    const ly = 28 - lift;
    layer(() => {
      if (lift >= 1) {
        ell(cx, ly + 8, 11.5, 3.8, (x, y, u, v) => {
          return shade(BUTR, 0.68 - 0.3 * u - 0.3 * v);
        });
      }
      for (let y = ly + 2; y <= ly + 9; y++) {
        const t = (y - (ly + 2)) / 7;
        const w = 14.5 - t * 2.0;
        for (let x = cx - w; x <= cx + w; x++) {
          const u = (x - cx) / w;
          px(x, y, shade(CRM, 0.58 - 0.35 * u - t * 0.1));
        }
      }
    }, lift >= 1 ? K : 0);

    // Glossy COBALT/SKY-BLUE dipped dome lid sitting gracefully above crock!
    layer(() => {
      for (let y = ly - 4; y <= ly + 5; y++) {
        const t = (y - (ly - 4)) / 9;
        const w = Math.round(19.0 * Math.sin(Math.min(1, t * 0.85 + 0.15) * Math.PI * 0.52));
        for (let x = cx - w; x <= cx + w; x++) {
          const u = w > 0 ? (x - cx) / w : 0;
          const shine = Math.abs(u + 0.45 - sheenShift * 0.04) < 0.14 ? 0.28 : 0;
          const l = 0.22 + 0.72 * Math.max(0, 0.65 - 0.45 * u - 0.25 * (t - 0.5)) + shine;
          px(x, y, shade(BLU, l));
        }
      }
      ell(cx, ly + 5, 19.2, 2.8, (x, y, u, v) => {
        if (v < -0.1) return shade(BLU, 0.68 - 0.35 * u);
        return shade(BLU, 0.35 - 0.25 * u);
      });
      const sx = Math.round(cx - 9 + sheenShift * 0.55);
      seg(sx, ly - 1, sx - 2, ly + 2.5, W);
      px(sx + 1, ly - 2, W);
      px(sx + 2, ly - 2, BLU[4]);

      for (let y = ly - 9; y <= ly - 4; y++) {
        const w = y < ly - 6 ? 4.2 : 3.0;
        for (let x = cx - w; x <= cx + w; x++) {
          const u = (x - cx) / w;
          px(x, y, shade(BLU, 0.55 - 0.38 * u));
        }
      }
      ell(cx, ly - 11, 5.6, 4.4, (x, y, u, v, d) => {
        const nz = Math.sqrt(Math.max(0.02, 1 - d));
        const l = 0.15 + 0.85 * Math.max(0, -0.42 * u - 0.52 * v + 0.68 * nz);
        return shade(BLU, l);
      });
      px(cx - 2, ly - 13, W);
      px(cx - 1, ly - 13, W);
      px(cx - 2, ly - 12, BLU[4]);
    }, K);

    // Subtle crisp sparkle glint echoing the glossy ceramic polish
    const sp = (f + 12) % 48;
    if (sp < 12) {
      const r = [0, 1, 2, 2, 3, 2, 2, 1, 1, 0, 0, 0][sp];
      const sx = 17, sy = Math.max(10, ly - 2);
      if (r > 0) {
        px(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          const col = k === r ? BLU[4] : W;
          px(sx - k, sy, col); px(sx + k, sy, col);
          px(sx, sy - k, col); px(sx, sy + k, col);
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_butter_bell_crock_16bit;
},
function(){
const gymnastic_hoop_spin_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#ffffff");
  const GOLD = [pack("#6e430c"), pack("#ab6d16"), pack("#e6a728"), pack("#ffda5c"), pack("#fff6b0")];
  const CYAN = [pack("#16527d"), pack("#2986c4"), pack("#57bcf0"), pack("#a8e5ff"), pack("#ebfbff")];
  const TRAIL = pack("#b3dcff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function drawStar(cx, cy, r, c) {
    if (r <= 0) return;
    layer(() => {
      px(cx, cy, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : W;
        px(cx - k, cy, col); px(cx + k, cy, col);
        px(cx, cy - k, col); px(cx, cy + k, col);
      }
    }, K);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const cx = 34, cy = 34;

    // Rhythmic hoop stays big and dramatic while rotating tilt AND yaw smoothly in 3D!
    const tilt = Math.sin(ph) * 0.42 - 0.35;
    const yaw = ph; // spins smoothly with gentle tilt-foreshortening keeping hoop legible
    const cosY = 0.66 + 0.32 * Math.cos(yaw * 2); // spins smoothly while staying lush & readable!
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const R = 25.0;
    const tubeR = 3.2;

    // Subtle crisp spinning air-streak motion arcs trailing outside hoop
    for (let k = 0; k < 2; k++) {
      const baseA = ph * 2 + k * Math.PI;
      for (let i = 0; i < 14; i++) {
        const a = baseA - i * 0.08;
        const lx = Math.cos(a) * (R + 4.2) * cosY;
        const ly = Math.sin(a) * (R + 4.2);
        const sx = cx + lx * ct - ly * st;
        const sy = cy + lx * st + ly * ct;
        if (i % 2 === 0 || i < 6) px(sx, sy, i < 5 ? W : TRAIL);
      }
    }

    // Back half of 3D hoop first, then front half so crossings/depth feel sculptural
    const samples = [];
    const total = 180;
    for (let i = 0; i < total; i++) {
      const a = (i / total) * Math.PI * 2;
      const lx = Math.cos(a) * R * cosY;
      const ly = Math.sin(a) * R;
      const z = Math.cos(a) * Math.sin(yaw * 2);
      const sx = cx + lx * ct - ly * st;
      const sy = cy + lx * st + ly * ct;
      samples.push({ a, sx, sy, z });
    }

    const drawPass = (isFront) => {
      layer(() => {
        for (const pt of samples) {
          if ((pt.z >= 0) !== isFront) continue;
          // Draw round tube cross-section stamp at each hoop sample
          const rad = tubeR + pt.z * 0.4;
          const rInt = Math.ceil(rad);
          for (let dy = -rInt; dy <= rInt; dy++) {
            for (let dx = -rInt; dx <= rInt; dx++) {
              const d2 = dx * dx + dy * dy;
              if (d2 > rad * rad) continue;
              const nz = Math.sqrt(Math.max(0.05, 1 - d2 / (rad * rad)));
              const nx = dx / rad, ny = dy / rad;
              // Spiral gold & bright sky-cyan tape ribbon rotating crisply along tube!
              const spiral = pt.a * 10 + (nx * 0.9 + ny * 0.7) * 1.8 - ph * 4;
              const isCyan = Math.sin(spiral) > 0.22;
              const ramp = isCyan ? CYAN : GOLD;
              // Specular gleam traveling smoothly around spinning hoop
              const spec = Math.pow(Math.max(0, Math.cos(pt.a - ph * 2 - 2.3)), 8) * 0.42;
              const l = 0.2 + 0.78 * Math.max(0, -0.45 * nx - 0.52 * ny + 0.7 * nz) + spec + (isFront ? 0.08 : -0.1);
              let col = shade(ramp, l);
              if (l > 1.02) col = W;
              px(pt.sx + dx, pt.sy + dy, col);
            }
          }
        }
      }, K);
    };

    drawPass(false);
    drawPass(true);

    // Sparkling rhythmic star glints popping dynamically on the gleaming edges
    const t1 = (f + 0) % 24;
    const t2 = (f + 12) % 24;
    const p1 = samples[Math.floor((f * 3.7) % total)];
    const p2 = samples[Math.floor(((f + 16) * 3.7) % total)];
    const s1 = t1 < 9 ? [0, 1, 2, 3, 4, 3, 2, 1, 0][t1] : 0;
    const s2 = t2 < 9 ? [0, 1, 2, 3, 3, 2, 1, 1, 0][t2] : 0;
    drawStar(Math.round(p1.sx), Math.round(p1.sy), s1, GOLD[4]);
    drawStar(Math.round(p2.sx), Math.round(p2.sy), s2, CYAN[4]);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gymnastic_hoop_spin_16bit;
},
function(){
const pedestrian_count_clock_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const BOX = [pack("#161824"), pack("#25293b"), pack("#3c435e"), pack("#5b6485"), pack("#828db0")];
  const GLASS = [pack("#0b1718"), pack("#122626"), pack("#1b3836")];
  const GRN = [pack("#156142"), pack("#24b06b"), pack("#57f09a"), pack("#c9ffe0")];
  const AMB = [pack("#874d0f"), pack("#db921c"), pack("#ffd242"), pack("#fff8b8")];
  const OFF = pack("#1a2626");
  const POLE = [pack("#292f42"), pack("#49536e"), pack("#7682a1")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }
  function rrect(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 0.5); y <= Math.ceil(cy + ry + 0.5); y++) {
      for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry, d = u * u + v * v;
        if (d <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, thick = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const tx = x0 + (x1 - x0) * i / n, ty = y0 + (y1 - y0) * i / n;
      if (thick <= 1) px(tx, ty, c);
      else rect(Math.round(tx), Math.round(ty), thick, thick, c);
    }
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }

  function render(f) {
    // 6-segment countdown bar smoothly dropping 6 -> 5 -> 4 -> 3 -> 2 -> 1 -> flash!
    let litCount = 6;
    let blinkOn = true;
    if (f < 6) litCount = 6;
    else if (f < 12) litCount = 5;
    else if (f < 18) litCount = 4;
    else if (f < 24) litCount = 3;
    else if (f < 30) litCount = 2;
    else if (f < 36) { litCount = 1; blinkOn = (Math.floor(f / 2) % 2) === 0; }
    else if (f < 44) { litCount = 1; blinkOn = (Math.floor(f / 2) % 2) === 0; }
    else { litCount = 6; blinkOn = (f % 2) === 0; }

    const urgent = litCount <= 2;
    const walkPhase = Math.floor(f / 6) % 2;

    // Steel mount pole underneath + top right mounting bracket arms
    layer(() => {
      rect(30, 54, 8, 9, (x, y, i) => shade(POLE, 0.72 - i * 0.08));
      rect(27, 52, 14, 3, (x, y, i) => shade(BOX, 0.52 - i * 0.03));
      // Side mounting bolt brackets
      rect(14, 15, 6, 4, BOX[2]);
      rect(14, 42, 6, 4, BOX[2]);
      rect(48, 15, 6, 4, BOX[1]);
      rect(48, 42, 6, 4, BOX[1]);
    }, K);

    // Main vertical dark charcoal pedestrian signal box with chunky 3D side bevel
    layer(() => {
      rrect(19, 6, 30, 48, 4, (x, y, i, j) => {
        const u = i / 29;
        const rim = (i <= 2 || j <= 1) ? 0.2 : (i >= 27 || j >= 46) ? -0.18 : 0;
        return shade(BOX, 0.56 - u * 0.28 - j * 0.004 + rim);
      });
      // Slight rounded signal cap hood top highlight
      rect(23, 6, 22, 2, BOX[4]);

      // Two crisp recessed LED lens frame bezels
      rrect(23, 10, 22, 19, 3, (x, y, i, j) => {
        if (i === 0 || j === 0) return BOX[0];
        if (i === 21 || j === 18) return BOX[3];
        return GLASS[j < 5 ? 0 : j < 13 ? 1 : 2];
      });
      rrect(23, 32, 22, 18, 3, (x, y, i, j) => {
        if (i === 0 || j === 0) return BOX[0];
        if (i === 21 || j === 17) return BOX[3];
        return GLASS[j < 5 ? 0 : j < 12 ? 1 : 2];
      });
      // Subtle center divider ridge & rivets
      rect(22, 30, 24, 2, BOX[3]);
      px(21, 8, BOX[4]); px(46, 8, BOX[1]);
      px(21, 51, BOX[4]); px(46, 51, BOX[1]);
    }, K);

    // Glowing GREEN walking person icon in top chamber (ZERO text/digits!)
    const showWalker = !urgent || blinkOn;
    if (showWalker) {
      const figMain = GRN[2], figHi = GRN[3], figEdge = GRN[1];
      // Head
      ell(34, 14, 2.1, 2.1, figHi);
      px(35, 15, figMain);
      // Torso (slightly leaning forward)
      seg(34, 17, 33, 22, figMain, 2);
      px(34, 17, figHi);
      // Arms swinging softly in 2-step walk cadence
      if (walkPhase === 0) {
        seg(33, 18, 30, 21, figEdge, 1);
        seg(35, 18, 38, 20, figMain, 1);
        // Striding legs
        seg(33, 22, 30, 27, figMain, 2);
        seg(35, 22, 38, 27, figEdge, 2);
      } else {
        seg(33, 18, 31, 20, figMain, 1);
        seg(35, 18, 37, 22, figEdge, 1);
        // Passing legs
        seg(33, 22, 32, 27, figMain, 2);
        seg(35, 22, 36, 26, figEdge, 2);
      }
      // Subtle glass shine diagonal line inside upper box
      seg(25, 13, 29, 11, pack("#2f5c52"));
    }

    // Lower chamber: 6 crisp glowing horizontal countdown meter bars with traveling LED scan shimmer (ZERO digits!)
    const barRamp = urgent ? AMB : GRN;
    const scanX = (f % 16);
    for (let i = 0; i < 6; i++) {
      const yInt = Math.round(46 - i * 2 - (i >= 3 ? 1 : 0));
      const lit = i < litCount && (litCount > 1 || blinkOn);
      const col = lit ? barRamp[i >= 4 ? 2 : (blinkOn ? 2 : 1)] : OFF;
      const colHi = lit ? barRamp[3] : OFF;
      rect(26, yInt, 16, 1, (x, y, k) => {
        if (!lit) return OFF;
        if (Math.abs(k - scanX) <= 1) return colHi;
        if (k >= 2 && k <= 13) return i === litCount - 1 && (f % 4 < 2) ? colHi : col;
        return barRamp[1];
      });
      if (lit) {
        px(25, yInt, barRamp[0]);
        px(42, yInt, barRamp[0]);
      }
    }

    // Clean crisp overhanging dark sun visors arching over both chambers!
    layer(() => {
      rect(21, 9, 26, 2, BOX[3]);
      rect(20, 10, 2, 7, BOX[1]);
      rect(46, 10, 2, 7, BOX[0]);
      rect(22, 10, 24, 1, BOX[0]);

      rect(21, 31, 26, 2, BOX[3]);
      rect(20, 32, 2, 7, BOX[1]);
      rect(46, 32, 2, 7, BOX[0]);
      rect(22, 32, 24, 1, BOX[0]);
    }, K);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pedestrian_count_clock_16bit;
},
function(){
const stained_glass_cullet_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const pack = (h) => {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  };
  const K = pack("#251728");
  const W = pack("#ffffff");
  const BLU = [pack("#142f78"), pack("#1f59b8"), pack("#3d95eb"), pack("#8fd4ff"), pack("#e6f7ff")];
  const RED = [pack("#660e22"), pack("#a81c36"), pack("#e33952"), pack("#ff8aa0"), pack("#ffe6ec")];
  const AMB = [pack("#733708"), pack("#bd6614"), pack("#f29d22"), pack("#ffd966"), pack("#fff8cc")];
  const GRN = [pack("#0c4f38"), pack("#1b8a60"), pack("#38c488"), pack("#8af0c4"), pack("#e6fff4")];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function layer(fn, edge = K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function shade(ramp, l) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length)))];
  }
  function drawFacetShard(facets, ramp, gleamLevel, edgePair) {
    layer(() => {
      for (const [pts, bright] of facets) {
        const col = shade(ramp, bright + gleamLevel * 0.25);
        poly(pts, (x, y) => {
          // Subtle diagonal glass striation sheen
          const sheen = ((x + y) % 9 === 0) ? 0.08 : 0;
          return gleamLevel > 0.78 && bright > 0.65 ? W : shade(ramp, bright + sheen + gleamLevel * 0.2);
        });
      }
      // Razor-sharp translucent white glass ridge edge!
      if (edgePair) {
        const [p0, p1] = edgePair;
        seg(p0[0], p0[1], p1[0], p1[1], gleamLevel > 0.35 ? W : ramp[3]);
      }
    }, K);
  }
  function sparkle(cx, cy, r) {
    if (r <= 0) return;
    layer(() => {
      px(cx, cy, W);
      for (let k = 1; k <= r; k++) {
        px(cx - k, cy, W); px(cx + k, cy, W);
        px(cx, cy - k, W); px(cx, cy + k, W);
      }
    }, K);
  }

  function render(f) {
    // 4 staggered sequential jewel-like white glint peaks across the pile!
    const pulseAt = (offset) => {
      const d = ((f - offset + 48) % 48);
      if (d > 11) return 0;
      return Math.sin((d / 11) * Math.PI);
    };
    const gB = pulseAt(2), gR = pulseAt(14), gA = pulseAt(26), gG = pulseAt(38);

    // Subtle colored refracted cast shadow under glass mound
    for (let y = 51; y <= 57; y++) {
      const w = 23 - Math.abs(y - 54) * 3;
      for (let x = 34 - w; x <= 34 + w; x++) {
        const c = x < 24 ? pack("#9cbde0") : x < 34 ? pack("#d6b2bf") : x < 45 ? pack("#e3cfa6") : pack("#a6d6c3");
        px(x, y, c);
      }
    }

    // Back-left tall emerald green shard
    drawFacetShard([
      [[[14, 24], [24, 18], [26, 36], [13, 40]], 0.72],
      [[[24, 18], [32, 26], [26, 36]], 0.45],
      [[[13, 40], [26, 36], [23, 47]], 0.25]
    ], GRN, gG, [[14, 24], [24, 18]]);

    // Back-right tall sapphire royal-blue cullet crystal chunk
    drawFacetShard([
      [[[32, 13], [46, 17], [43, 36], [30, 32]], 0.68],
      [[[46, 17], [55, 29], [43, 36]], 0.35],
      [[[30, 32], [43, 36], [36, 46]], 0.22]
    ], BLU, gB, [[32, 13], [46, 17]]);

    // Far-left sharp amber wedge resting at base
    drawFacetShard([
      [[[8, 36], [19, 32], [22, 47], [9, 49]], 0.78],
      [[[19, 32], [27, 43], [22, 47]], 0.42],
      [[[9, 49], [22, 47], [17, 54]], 0.24]
    ], AMB, gA, [[8, 36], [19, 32]]);

    // Center-front hero RUBY CRIMSON faceted stained glass chunk
    drawFacetShard([
      [[[22, 28], [37, 25], [40, 41], [23, 44]], 0.76],
      [[[37, 25], [45, 38], [40, 41]], 0.38],
      [[[23, 44], [40, 41], [35, 54], [21, 53]], 0.22]
    ], RED, gR, [[22, 28], [37, 25]]);

    // Right-front glowing HONEY-AMBER sharp shard
    drawFacetShard([
      [[[43, 31], [58, 33], [56, 47], [42, 44]], 0.80],
      [[[58, 33], [60, 46], [56, 47]], 0.36],
      [[[42, 44], [56, 47], [49, 54], [38, 52]], 0.28]
    ], AMB, gA, [[43, 31], [58, 33]]);

    // Small glistening jewel emerald sliver resting upfront
    drawFacetShard([
      [[[27, 45], [38, 43], [43, 53], [29, 55]], 0.82],
      [[[38, 43], [45, 49], [43, 53]], 0.38]
    ], GRN, gG, [[27, 45], [38, 43]]);

    // Tiny bright blue shard resting top-center left ridge
    drawFacetShard([
      [[[17, 20], [28, 12], [35, 22], [23, 25]], 0.82],
      [[[28, 12], [36, 17], [35, 22]], 0.44]
    ], BLU, gB, [[17, 20], [28, 12]]);

    // Sharp sparkling jewel white glint stars dancing sequentially!
    if (gB > 0.3) sparkle(31, 14, gB > 0.72 ? 4 : gB > 0.48 ? 3 : 2);
    if (gR > 0.3) sparkle(34, 27, gR > 0.72 ? 4 : gR > 0.48 ? 3 : 2);
    if (gA > 0.3) sparkle(52, 34, gA > 0.72 ? 3 : 2);
    if (gG > 0.3) sparkle(19, 25, gG > 0.72 ? 3 : 2);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_cullet_16bit;
}
]);
