window.pixelBatch("6951-16bit",[
function(){
const porcelain_bell_wisp_16bit = (() => {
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
  const PORC = [pack("#5b668a"), pack("#8b99bd"), pack("#bfcce3"), pack("#e6edf8"), pack("#fffef9")];
  const BLUE = [pack("#22488f"), pack("#3d78c9"), pack("#7cb2f2")];
  const GOLD = [pack("#734510"), pack("#b5761c"), pack("#edb434"), pack("#ffe670"), pack("#fff7bd")];
  const CLOTH = [pack("#6c7ca1"), pack("#9cb0d4"), pack("#d2e0f5"), pack("#f5f9ff")];
  const BLUSH = pack("#f7a4be");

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
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const floatY = Math.round(Math.sin(ph) * 2.0);
    const sway = Math.sin(ph) * 2.2;
    const clapperX = Math.sin(ph - 0.9) * 4.5;
    const cx = 34 + Math.round(sway * 0.5);
    const cy = 28 + floatY;
    const blink = f === 38 || f === 39;

    // Wispy fluttering white silk ghost tail trailing beneath the porcelain bell
    layer(() => {
      const wave1 = Math.sin(ph - 0.7) * 3.0;
      const wave2 = Math.sin(ph - 1.5) * 4.0;
      poly([
        [cx - 9, cy + 11],
        [cx + 9, cy + 11],
        [cx + 8 + wave1 * 0.5, cy + 18],
        [cx + 5 + wave2, cy + 25],
        [cx + 1 + wave2 * 0.7, cy + 20],
        [cx - 4 + wave2, cy + 26],
        [cx - 8 + wave1 * 0.6, cy + 19]
      ], (x, y) => {
        const t = (y - (cy + 11)) / 16;
        const u = (x - cx) / 10;
        return shade(CLOTH, 0.78 - 0.35 * t - 0.25 * u);
      });
    }, K);

    // Braided golden hanger ribbon loop & crown ring on top of bell
    layer(() => {
      ell(cx, cy - 15, 3.8, 2.8, (x, y, u, v, d) => {
        if (d < 0.22) return 0;
        return shade(GOLD, 0.68 - 0.4 * u - 0.3 * v);
      });
      ell(cx, cy - 11, 3.2, 1.8, (x, y, u) => shade(GOLD, 0.6 - 0.35 * u));
    }, K);

    // Hanging golden brass bell clapper swaying inside rim
    layer(() => {
      const kx = Math.round(cx + clapperX);
      const ky = cy + 15;
      rect(kx - 1, cy + 10, 2, 5, GOLD[1]);
      ell(kx, ky, 2.8, 2.6, (x, y, u, v, d) => {
        const nz = Math.sqrt(Math.max(0.02, 1 - d));
        return shade(GOLD, 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * nz));
      });
      px(kx - 1, ky - 1, W);
    }, K);

    // Main round white porcelain bell monster head/body
    layer(() => {
      for (let y = cy - 11; y <= cy + 12; y++) {
        const t = (y - (cy - 11)) / 23;
        const w = t < 0.58
          ? 14.0 * Math.sin((t / 0.58) * Math.PI * 0.5)
          : 14.0 + (t - 0.58) * 12.0;
        for (let x = cx - w; x <= cx + w; x++) {
          const u = w > 0 ? (x - cx) / w : 0;
          const v = t - 0.48;
          const nz = Math.sqrt(Math.max(0.05, 1 - u * u * 0.8 - v * v * 0.5));
          const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.38 * v + 0.62 * nz);
          if (y >= cy + 10) {
            px(x, y, shade(GOLD, 0.68 - 0.38 * u));
          } else {
            px(x, y, shade(PORC, l));
          }
        }
      }
      ell(cx, cy + 12, 18.0, 2.4, (x, y, u, v) => {
        return v > 0 ? GOLD[2] : PORC[0];
      });

      // Delicate painted cobalt-blue porcelain flower blossoms on upper temples!
      const drawBlossom = (bx, by) => {
        px(bx, by, BLUE[2]);
        px(bx - 1, by, BLUE[1]); px(bx + 1, by, BLUE[1]);
        px(bx, by - 1, BLUE[1]); px(bx, by + 1, BLUE[1]);
        px(bx - 2, by + 1, BLUE[0]); px(bx + 2, by - 1, BLUE[0]);
      };
      drawBlossom(cx - 10, cy - 3);
      drawBlossom(cx + 10, cy - 5);
      px(cx - 8, cy - 6, BLUE[1]);
      px(cx + 8, cy - 1, BLUE[1]);

      // Glossy porcelain specular streak upper left
      px(cx - 6, cy - 9, W);
      px(cx - 7, cy - 8, W);
      px(cx - 8, cy - 7, W);
      px(cx - 8, cy - 6, PORC[3]);

      // Adorable rosy blush cheeks & expressive cute ghost-bell face!
      ell(cx - 9, cy + 5, 2.6, 1.4, BLUSH);
      ell(cx + 9, cy + 5, 2.6, 1.4, BLUSH);

      if (blink) {
        rect(cx - 7, cy + 2, 4, 1, K);
        rect(cx + 3, cy + 2, 4, 1, K);
      } else {
        ell(cx - 5, cy + 2, 2.2, 2.8, K);
        ell(cx + 5, cy + 2, 2.2, 2.8, K);
        px(cx - 6, cy + 1, W);
        px(cx + 4, cy + 1, W);
        px(cx - 5, cy + 3, BLUE[2]);
        px(cx + 5, cy + 3, BLUE[2]);
      }
      // Cute tiny happy chime mouth "w" / smile
      px(cx - 2, cy + 6, K);
      px(cx - 1, cy + 7, K);
      px(cx, cy + 6, K);
      px(cx + 1, cy + 7, K);
      px(cx + 2, cy + 6, K);
    }, K);

    // Golden chime sound dots & tiny star sparkles popping out as bell rings!
    const chimeP = (f + 0) % 24;
    const drawChime = (side, progress) => {
      if (progress <= 0 || progress >= 1) return;
      const dx = side * (19 + progress * 6.5);
      const dy = cy + 9 - progress * 9;
      const r = progress < 0.35 ? 2 : progress < 0.72 ? 1 : 0;
      layer(() => {
        if (r === 2) {
          ell(cx + dx, dy, 2.2, 2.2, GOLD[3]);
          px(cx + dx - 1, dy - 1, W);
        } else {
          px(cx + dx, dy, GOLD[3]);
          px(cx + dx + 1, dy, GOLD[4]);
          px(cx + dx, dy - 1, W);
        }
      }, K);
    };
    if (f >= 4 && f < 20) drawChime(1, (f - 4) / 16);
    if (f >= 28 && f < 44) drawChime(-1, (f - 28) / 16);
    // Crisp floating tiny chime note arcs
    if (f >= 8 && f < 18) {
      px(cx + 21, cy - 2, GOLD[2]);
      px(cx + 23, cy - 4, GOLD[3]);
    }
    if (f >= 32 && f < 42) {
      px(cx - 21, cy - 2, GOLD[2]);
      px(cx - 23, cy - 4, GOLD[3]);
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
return porcelain_bell_wisp_16bit;
},
function(){
const fingernail_crescent_16bit = (() => {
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
  const SKIN = [pack("#8a4a3e"), pack("#ba705d"), pack("#de9880"), pack("#f5bea5"), pack("#ffe2cf")];
  const NAIL = [pack("#913d5c"), pack("#bf5c7d"), pack("#e386a2"), pack("#f7b2c6"), pack("#ffd9e4")];
  const MOON = [pack("#c4cde0"), pack("#e3e9f5"), pack("#f7f9ff"), pack("#ffffff")];
  const TIP = [pack("#d6cbb8"), pack("#ede5d5"), pack("#fffaf0")];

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
    const bob = Math.round(Math.sin(ph) * 1.1);
    const sheenX = -10 + ((f / 48) * 32); // crisp straight gloss glides across, starts off-left on frame 0!
    const cx = 34;
    const cy = 36 + bob;

    // Gentle rounded thumb fingertip angled cleanly upright (slight 8-deg elegance via offset)
    layer(() => {
      // Lower thumb body & rounded base cut cleanly like a charming floating bust/icon
      for (let y = cy - 26; y <= cy + 22; y++) {
        const dy = y - cy;
        // Classic tapered rounded thumb contour
        let w = 16.5;
        if (dy < -7) {
          const t = (-7 - dy) / 19;
          w = 16.5 * Math.sqrt(Math.max(0, 1 - t * t * 1.02));
        } else if (dy > 14) {
          const t = (dy - 14) / 8.5;
          w = 16.5 + t * 2.5 - (t > 0.72 ? (t - 0.72) * 18 : 0);
        } else {
          w = 16.5 + Math.sin(((dy + 7) / 21) * Math.PI) * 1.8;
        }
        if (w < 1) continue;
        for (let x = cx - w; x <= cx + w; x++) {
          const u = (x - cx) / w;
          const z = Math.sqrt(Math.max(0.05, 1 - u * u));
          let l = 0.16 + 0.84 * Math.max(0, -0.45 * u + 0.65 * z - (dy * 0.008));
          // Subtle warm knuckle crease lines below nail root
          if ((dy === 12 || dy === 15) && Math.abs(u) < 0.56) {
            l -= 0.24 * (1 - Math.abs(u) * 1.3);
          }
          if (dy === 13 && Math.abs(u) < 0.42) l += 0.08;
          // Soft shadow right below bottom tip rim
          if (dy > 19) l -= 0.22;
          px(x, y, shade(SKIN, l));
        }
      }

      // Soft warm cuticle rim pocket shadow hugging nail base
      ell(cx, cy - 1, 13.8, 12.2, (x, y, u, v) => {
        if (v < 0.1) return 0;
        return SKIN[0];
      });
    }, K);

    // Sculpted glossy rounded PINK FINGERNAIL with crisp white LUNULA crescent & gliding shine!
    layer(() => {
      const ny = cy - 9;
      for (let y = ny - 14; y <= ny + 14; y++) {
        const dy = y - ny;
        const v = dy / 14;
        // Rounded squoval fingernail silhouette
        const rx = v < 0 ? 12.8 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 2.3)), 0.45) : 12.2 * Math.sqrt(Math.max(0, 1 - v * v * 0.88));
        if (rx < 1) continue;
        for (let x = cx - rx; x <= cx + rx; x++) {
          const u = (x - cx) / rx;
          const dx = x - cx;
          // Curved cylindrical specular lighting
          const z = Math.sqrt(Math.max(0.06, 1 - u * u * 0.88));
          let l = 0.24 + 0.68 * Math.max(0, -0.35 * u + 0.68 * z - v * 0.14);

          // Free white nail tip arc along top edge
          const tipCurve = -0.68 + u * u * 0.22;
          // Crisp low wide WHITE HALF-MOON (lunula) crescent seated flush at bottom root
          const moonDist = u * u * 0.92 + (v - 0.98) * (v - 0.98) * 4.4;
          let col;
          if (v < tipCurve) {
            col = shade(TIP, 0.45 + 0.55 * z - 0.25 * u);
          } else if (moonDist < 0.52) {
            col = shade(MOON, 0.6 + 0.4 * z - 0.15 * u);
          } else {
            col = shade(NAIL, l);
          }

          // Crisp straight vertical glossy reflection band sliding cleanly left -> right
          const sDist = Math.abs(dx - sheenX);
          if (sDist < 1.7) {
            col = W;
          } else if (sDist < 2.9 && moonDist >= 0.52) {
            col = v < tipCurve ? TIP[2] : NAIL[4];
          }
          px(x, y, col);
        }
      }
      // Subtle pink rim inner shadow along cuticle sides
      for (let y = ny - 6; y <= ny + 6; y++) {
        px(cx + 11, y, NAIL[0]);
      }
    }, K);

    // Tiny crisp clean sparkle glint popping at top edge when white gloss sweeps past center!
    const sp = Math.abs(sheenX - 0);
    if (sp < 6.5) {
      const r = sp < 1.8 ? 4 : sp < 3.8 ? 3 : 2;
      const sx = cx + 10;
      const sy = cy - 22;
      layer(() => {
        px(sx, sy, W);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? NAIL[4] : W;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }, K);
    }
    // Second subtle soft sheen dot bottom-left cuticle area
    if (f >= 24 && f < 34) {
      const r = [0, 1, 2, 2, 3, 2, 2, 1, 1, 0][f - 24];
      if (r > 0) {
        layer(() => {
          const sx = cx - 9, sy = cy - 2;
          px(sx, sy, W);
          for (let k = 1; k <= r; k++) {
            px(sx - k, sy, W); px(sx + k, sy, W);
            px(sx, sy - k, W); px(sx, sy + k, W);
          }
        }, K);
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
return fingernail_crescent_16bit;
},
function(){
const clockwork_monocle_visor_16bit = (() => {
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
  const BRASS = [pack("#543010"), pack("#8c541a"), pack("#c78328"), pack("#f2b844"), pack("#fff09c")];
  const LENS = [pack("#0f2b59"), pack("#1f57a3"), pack("#4298e0"), pack("#8fd4ff"), pack("#e6f8ff")];
  const RUBY = [pack("#661224"), pack("#c42b47"), pack("#ff809a")];
  const STEEL = [pack("#3b4459"), pack("#6d7a96"), pack("#aebbd4"), pack("#edf3fa")];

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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const tx = x0 + (x1 - x0) * i / n, ty = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(tx, ty, c);
      else ell(tx, ty, w / 2, w / 2, c);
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

  function drawGear(cx, cy, rOuter, rInner, teeth, rot, ramp) {
    layer(() => {
      for (let y = Math.floor(cy - rOuter - 1); y <= Math.ceil(cy + rOuter + 1); y++) {
        for (let x = Math.floor(cx - rOuter - 1); x <= Math.ceil(cx + rOuter + 1); x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r < rInner * 0.36) continue; // center axle hole
          const a = Math.atan2(dy, dx) + rot;
          const tooth = Math.cos(a * teeth) > 0.15 ? 1 : 0;
          const maxR = tooth ? rOuter : rInner;
          if (r <= maxR) {
            const u = dx / rOuter, v = dy / rOuter;
            let l = 0.56 - 0.35 * u - 0.35 * v;
            if (r > rInner - 0.8 && !tooth) l -= 0.12;
            px(x, y, shade(ramp, l));
          }
        }
      }
      // Small jewel ruby pivot stud inside center
      ell(cx, cy, 1.4, 1.4, RUBY[1]);
      px(cx - 0.5, cy - 0.5, W);
    }, K);
  }

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.9);
    const cx = 31;
    const cy = 35 + bob;
    const glint = -18 + ((f / 48) * 52);

    // Ornate curved brass temple chain / side hook curving gracefully right-down!
    layer(() => {
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const hx = 47 + t * 12;
        const hy = cy + 6 + Math.sin(t * Math.PI * 0.8) * 14;
        if (i % 2 === 0) {
          ell(hx, hy, 1.6, 1.4, (x, y, u, v) => shade(BRASS, 0.55 - 0.3 * u - 0.3 * v));
        }
      }
    }, K);

    // Large toothed upper-right rotating brass drive gear!
    drawGear(49, 21 + bob, 9.8, 7.2, 8, ph * 2, BRASS);

    // Secondary interlocking small steel-brass pinion gear lower-left!
    drawGear(15, 49 + bob, 7.2, 5.2, 6, -ph * 2.66 + 0.3, STEEL);

    // Main circular ornate brass monocle frame & glowing deep blue glass lens!
    layer(() => {
      // Heavy outer brass bezel rim
      ell(cx, cy, 18.8, 18.8, (x, y, u, v, d) => {
        const r = Math.sqrt(d);
        if (r < 0.72) return 0; // inner glass aperture
        const l = 0.58 - 0.42 * u - 0.42 * v + (r > 0.92 ? -0.15 : 0.12);
        return shade(BRASS, l);
      });
      // Bezel brass rivet studs spaced cleanly around outer ring
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.25;
        const rx = cx + Math.cos(a) * 16.0;
        const ry = cy + Math.sin(a) * 16.0;
        px(rx, ry, BRASS[4]);
        px(rx + 1, ry + 1, BRASS[0]);
      }

      // Main luminous sapphire-azure glass lens interior!
      ell(cx, cy, 13.8, 13.8, (x, y, u, v, d) => {
        let l = 0.42 - 0.28 * u - 0.38 * v + (d < 0.25 ? 0.14 : -d * 0.16);
        // Sharp diagonal specular gleam sweeping across glass!
        const diag = (x - cx) * 0.75 + (y - cy) * 0.65 - glint;
        if (Math.abs(diag) < 2.2) return W;
        if (Math.abs(diag) < 4.0) l += 0.28;
        // Fine engraved brass crosshair reticle lines
        if ((Math.abs(x - cx) === 0 && Math.abs(y - cy) > 4 && Math.abs(y - cy) < 11) ||
            (Math.abs(y - cy) === 0 && Math.abs(x - cx) > 4 && Math.abs(x - cx) < 11)) {
          return LENS[3];
        }
        return shade(LENS, l);
      });
    }, K);

    // Secondary swing-arm smaller magnifying loupe lens pivoting smoothly over main lens!
    const swingAng = Math.sin(ph) * 0.32 - 0.68;
    const pivotX = 46, pivotY = 39 + bob;
    const lx = Math.round(pivotX + Math.cos(swingAng - Math.PI * 0.78) * 12);
    const ly = Math.round(pivotY + Math.sin(swingAng - Math.PI * 0.78) * 12);

    layer(() => {
      // Brass hinged swing-arm bar connecting pivot screw to small loupe ring
      seg(pivotX, pivotY, lx, ly, BRASS[2], 3);
      seg(pivotX, pivotY - 1, lx, ly - 1, BRASS[4], 1);
      // Small brass bezel & brighter cyan magnifying lens!
      ell(lx, ly, 9.0, 9.0, (x, y, u, v, d) => {
        const r = Math.sqrt(d);
        if (r < 0.66) {
          const l = 0.56 - 0.32 * u - 0.38 * v;
          if (u < -0.25 && v < -0.25 && r < 0.55) return W;
          return shade(LENS, l + 0.14);
        }
        return shade(BRASS, 0.62 - 0.4 * u - 0.4 * v);
      });
      // Pivot screw cap
      ell(pivotX, pivotY, 3.0, 3.0, (x, y, u, v) => shade(BRASS, 0.68 - 0.35 * u - 0.35 * v));
      px(pivotX, pivotY, RUBY[1]);
    }, K);

    // Crisp sparkling white glint star flickering across the blue lenses!
    const sp = (f + 10) % 24;
    if (sp < 8) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0][sp];
      const sx = cx - 6, sy = cy - 6;
      if (r > 0) {
        layer(() => {
          px(sx, sy, W);
          for (let k = 1; k <= r; k++) {
            px(sx - k, sy, W); px(sx + k, sy, W);
            px(sx, sy - k, W); px(sx, sy + k, W);
          }
        }, K);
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
return clockwork_monocle_visor_16bit;
},
function(){
const mount_whistle_call_ui_16bit = (() => {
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
  const GOLD = [pack("#693e0e"), pack("#a86c16"), pack("#e6a828"), pack("#ffde66"), pack("#fff8ba")];
  const GRN = [pack("#0c4028"), pack("#186b42"), pack("#2aa360"), pack("#5cd483"), pack("#a8f2be")];
  const WAVE = [pack("#1e5ca6"), pack("#3d95eb"), pack("#8fd4ff"), pack("#e6f8ff")];
  const RED = [pack("#731528"), pack("#c42b47"), pack("#f5697e")];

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
          px(x, y, typeof fn === "function" ? fn(x, y, t, l) : fn);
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

  function render(f) {
    const ph = (f / 48) * Math.PI * 2;
    // Energetic joyful UI button bounce & slight squash on call pulse!
    const pulse = Math.max(0, Math.sin(ph * 2));
    const bounceY = Math.round(-pulse * 2.5);
    const sx = 24.5 + pulse * 1.4;
    const sy = 24.0 - pulse * 0.8;
    const cx = 34;
    const cy = 35 + bounceY;

    // Grounded soft shadow disc beneath floating emblem button
    ell(cx, 58, sx * 0.72, 3.0, pack("#bac4d8"));

    // Round thick green-emerald game UI button with ornate gold crest rim!
    layer(() => {
      // Lower 3D thick gold coin side edge
      ell(cx, cy + 3, sx, sy, (x, y, u, v) => shade(GOLD, 0.32 - 0.25 * u));
      // Main thick gold ornamental rim bezel
      ell(cx, cy, sx, sy, (x, y, u, v, d) => {
        const r = Math.sqrt(d);
        if (r < 0.79) return 0; // inner emerald fill drawn below
        const l = 0.62 - 0.42 * u - 0.42 * v + (r > 0.93 ? -0.14 : 0.14);
        return shade(GOLD, l);
      });
      // Four cardinal crest stud notches on gold rim
      for (const [nx, ny] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
        ell(cx + nx * (sx - 2.6), cy + ny * (sy - 2.6), 3.0, 3.0, (x, y, u, v) => shade(GOLD, 0.72 - 0.35 * u - 0.35 * v));
        px(cx + nx * (sx - 2.6) - 0.5, cy + ny * (sy - 2.6) - 0.5, W);
      }
      // Glossy radial shaded emerald green emblem face!
      ell(cx, cy, sx * 0.79, sy * 0.79, (x, y, u, v, d) => {
        let l = 0.65 - 0.25 * u - 0.32 * v - d * 0.28;
        // Subtle darker inner recessed ring
        if (d > 0.8) l -= 0.22;
        // Crisp curved glossy highlight crescent across top half of button
        if (v < -0.18 && v > -0.68 && Math.abs(u) < 0.72 && d < 0.76) {
          l += 0.26;
        }
        return shade(GRN, l);
      });
      // Tiny bright white specular pill upper-left of button face
      seg(cx - 10, cy - 11, cx - 5, cy - 13, W);
      px(cx - 11, cy - 10, GRN[4]);
    }, K);

    // Subtle crisp red tassel ribbon dangling from horn underside
    layer(() => {
      const sway = Math.round(Math.sin(ph * 2 - 0.6) * 1.4);
      seg(cx - 2, cy + 4, cx + sway, cy + 12, RED[1]);
      ell(cx + sway, cy + 13, 2.2, 2.5, (x, y, u, v) => shade(RED, 0.68 - 0.35 * u - 0.35 * v));
      px(cx + sway - 1, cy + 12, RED[2]);
    }, K);

    // Diagonal curved GOLDEN calling horn (mount whistle) boldly centered across emblem!
    layer(() => {
      const j = Math.round(pulse * -1);
      // Curved tapered brass-gold horn body (lower-left mouthpiece -> arching up-right wide bell!)
      const pts = [
        [cx - 13, cy + 8 + j, 1.8],
        [cx - 8, cy + 6 + j, 2.1],
        [cx - 2, cy + 2 + j, 2.8],
        [cx + 4, cy - 2 + j, 4.0],
        [cx + 9, cy - 6 + j, 6.2]
      ];
      for (let i = 0; i < pts.length - 1; i++) {
        cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], pts[i][2], pts[i + 1][2], (x, y, t, l) => {
          return shade(GOLD, 0.58 + l * 0.45);
        });
      }
      // Ornamental grip ring bands wrapping horn stem
      seg(cx - 7, cy + 4 + j, cx - 5, cy + 8 + j, GOLD[0]);
      seg(cx - 1, cy - 1 + j, cx + 2, cy + 4 + j, GOLD[4]);
      // Deep flared horn bell opening facing upper-right!
      ell(cx + 10, cy - 7 + j, 4.0, 6.6, (x, y, u, v) => {
        if (Math.abs(u) < 0.62 && Math.abs(v) < 0.72) return GOLD[0];
        return shade(GOLD, 0.7 - 0.3 * u - 0.3 * v);
      });
      // Crisp bright specular streak along horn curve
      seg(cx - 6, cy + 4 + j, cx + 4, cy - 4 + j, W);
    }, K);

    // Sky-blue expanding sonic call wave arcs popping brightly from the horn bell!
    const bellX = cx + 11, bellY = cy - 7;
    for (let k = 0; k < 2; k++) {
      const p = ((f / 24) + k * 0.5) % 1;
      const rad = 4.5 + p * 10.5;
      layer(() => {
        const a0 = -Math.PI * 0.78;
        const a1 = -Math.PI * 0.02;
        const steps = Math.ceil(rad * 4);
        const col = p < 0.4 ? WAVE[3] : p < 0.75 ? WAVE[2] : WAVE[1];
        for (let i = 0; i <= steps; i++) {
          const a = a0 + (a1 - a0) * i / steps;
          const ax = bellX + Math.cos(a) * rad;
          const ay = bellY + Math.sin(a) * rad;
          px(ax, ay, col);
          px(ax + 1, ay, WAVE[1]);
          if (p < 0.65) px(ax, ay - 1, W);
        }
      }, p < 0.85 ? K : 0);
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
return mount_whistle_call_ui_16bit;
},
function(){
const sonic_boom_ring_burst_16bit = (() => {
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
  const K = pack("#1c204a"); // crisp deep royal-navy outline so pale rings pop dynamically on #eef2f8!
  const W = pack("#ffffff");
  const BLUE = [pack("#1e3f9e"), pack("#2e6be0"), pack("#57b0ff"), pack("#a8e6ff"), pack("#f0fbff")];
  const CORE = [pack("#3a8ef0"), pack("#80d4ff"), pack("#d4f5ff"), pack("#ffffff")];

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
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const tx = x0 + (x1 - x0) * i / n, ty = y0 + (y1 - y0) * i / n;
      px(tx, ty, c);
      if (w > 1) { px(tx + 1, ty, c); px(tx, ty + 1, c); }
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
    const cx = 34, cy = 34;

    // 3 concentric expanding crisp cyan-and-white sonic shockwave rings
    const rings = [];
    for (let k = 0; k < 3; k++) {
      const p = ((f / 16) + k) % 3 / 3;
      const r = 6.5 + p * 18.0; // outer radius stays <= 24.5 (diameter ~52-56px -> ~80-85% occ!)
      const thick = 3.2 - p * 1.1;
      rings.push({ p, r, thick, idx: k });
    }
    rings.sort((a, b) => b.r - a.r);

    // Outer razor-sharp dynamic radial wind streaks popping symmetrically around the shockwave
    const streakCount = 8;
    layer(() => {
      for (let i = 0; i < streakCount; i++) {
        const a = (i / streakCount) * Math.PI * 2 + ph * 0.25 + (i % 2 === 0 ? 0 : 0.14);
        const phase = ((f / 16) + i * 0.37) % 1;
        const r0 = 17.5 + phase * 4.5;
        const r1 = r0 + (i % 2 === 0 ? 5.5 : 4.0);
        const x0 = cx + Math.cos(a) * r0;
        const y0 = cy + Math.sin(a) * r0;
        const x1 = cx + Math.cos(a) * Math.min(26.0, r1);
        const y1 = cy + Math.sin(a) * Math.min(26.0, r1);
        seg(x0, y0, x1, y1, BLUE[2], phase < 0.5 ? 2 : 1);
        seg(x0 + Math.cos(a) * 1.5, y0 + Math.sin(a) * 1.5, x1, y1, W, 1);
      }
    }, K);

    // Draw the 3 concentric crisp shockwave rings!
    for (const rg of rings) {
      const { p, r, thick } = rg;
      layer(() => {
        const rIn = r - thick;
        const rOut = r + thick * 0.55;
        // Slight crisp dynamic star-burst ripple wobble along circumference
        for (let y = Math.floor(cy - rOut - 2); y <= Math.ceil(cy + rOut + 2); y++) {
          for (let x = Math.floor(cx - rOut - 2); x <= Math.ceil(cx + rOut + 2); x++) {
            const dx = x - cx, dy = y - cy;
            const d = Math.hypot(dx, dy);
            const ang = Math.atan2(dy, dx);
            const wobble = Math.sin(ang * 12 + ph * 2 * (rg.idx % 2 ? 1 : -1)) * (0.45 + p * 0.65);
            const rr = d + wobble;
            if (rr < rIn || rr > rOut) continue;
            // Subtle shockwave breach dash gaps on outermost dying phase only
            if (p > 0.86 && Math.sin(ang * 6 + ph) > 0.45) continue;
            const norm = (rr - rIn) / (rOut - rIn); // 0 inner edge -> 1 outer leading edge
            if (norm > 0.62) {
              px(x, y, W);
            } else if (norm > 0.34) {
              px(x, y, p < 0.5 ? BLUE[3] : BLUE[2]);
            } else {
              px(x, y, p < 0.5 ? BLUE[1] : BLUE[0]);
            }
          }
        }
      }, K);
    }

    // Energetic pulsing cyan-white sonic blast core in center!
    const corePulse = 5.0 + Math.sin(ph * 6) * 1.3;
    layer(() => {
      // 4-point sharp shockwave star flash rays
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2 + Math.PI / 4 + Math.sin(ph * 3) * 0.1;
        const rx = cx + Math.cos(a) * (corePulse + 4.2);
        const ry = cy + Math.sin(a) * (corePulse + 4.2);
        seg(cx, cy, rx, ry, BLUE[3], 2);
        seg(cx, cy, rx, ry, W, 1);
      }
      ell(cx, cy, corePulse, corePulse, (x, y, u, v, d) => {
        if (d < 0.32) return W;
        if (d < 0.68) return CORE[2];
        return CORE[0];
      });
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
return sonic_boom_ring_burst_16bit;
},
function(){
const nine_tile_magic_square_16bit = (() => {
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
  const W = pack("#fffef8");
  const WOOD = [pack("#472614"), pack("#784522"), pack("#ad6e38"), pack("#d9985a"), pack("#f2c288")];
  const SLOT = pack("#291a19");
  const BRASS = [pack("#734510"), pack("#bd8224"), pack("#f5c64e"), pack("#fff4a8")];
  const RED = [pack("#6e1422"), pack("#b02638"), pack("#e64a52"), pack("#ff8c87"), pack("#ffd4cf")];
  const BLU = [pack("#143678"), pack("#245cb5"), pack("#4592eb"), pack("#8fd0ff"), pack("#dcf4ff")];
  const YEL = [pack("#87530e"), pack("#c98a1a"), pack("#f5be2e"), pack("#ffe46e"), pack("#fff9bd")];
  const RAMPS = [RED, BLU, YEL];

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

  // 3 symmetric color-tile puzzle patterns cycling cleanly on center tile spin!
  // 0=RED, 1=BLU, 2=YEL
  const PATTERNS = [
    // Cross symmetry
    [1, 0, 1,  0, 2, 0,  1, 0, 1],
    // Diagonal X symmetry
    [0, 2, 0,  2, 1, 2,  0, 2, 0],
    // Concentric diamond / pinwheel
    [2, 1, 2,  1, 0, 1,  2, 1, 2]
  ];

  function drawTile(cx, cy, size, colIdx, scaleX, isCenter, gleam) {
    const hw = Math.max(1, Math.round((size / 2) * scaleX));
    const hh = Math.round(size / 2);
    const ramp = RAMPS[colIdx];
    const x0 = cx - hw, y0 = cy - hh;
    const w = hw * 2 + 1, h = hh * 2 + 1;
    layer(() => {
      // Chunky 3D tile bevelled face
      rrect(x0, y0, w, h, 2, (x, y, i, j) => {
        const top = j <= 1;
        const bot = j >= h - 2;
        const lft = i <= 1;
        const rgt = i >= w - 2;
        let l = 0.62 - (i / Math.max(1, w)) * 0.25 - (j / Math.max(1, h)) * 0.28 + gleam * 0.28;
        if (top || lft) l += 0.22;
        if (bot || rgt) l -= 0.24;
        return shade(ramp, l);
      });
      // Charming embossed geometric motif in tile center (distinct per color!)
      if (scaleX > 0.45) {
        if (colIdx === 0) {
          // Red: crisp diamond pip
          px(cx, cy - 2, ramp[4]);
          px(cx - 1, cy - 1, ramp[4]); px(cx, cy - 1, W); px(cx + 1, cy - 1, ramp[3]);
          px(cx - 2, cy, ramp[3]); px(cx - 1, cy, W); px(cx, cy, W); px(cx + 1, cy, ramp[3]); px(cx + 2, cy, ramp[1]);
          px(cx - 1, cy + 1, ramp[3]); px(cx, cy + 1, ramp[2]); px(cx + 1, cy + 1, ramp[1]);
          px(cx, cy + 2, ramp[0]);
        } else if (colIdx === 1) {
          // Blue: tiny square gem frame
          rect(cx - 2, cy - 2, 5, 5, ramp[1]);
          rect(cx - 1, cy - 1, 3, 3, ramp[4]);
          px(cx - 1, cy - 1, W);
        } else {
          // Yellow: 4-point star emblem
          px(cx, cy, W);
          px(cx - 1, cy, ramp[4]); px(cx + 1, cy, ramp[4]);
          px(cx, cy - 1, ramp[4]); px(cx, cy + 1, ramp[4]);
          px(cx - 2, cy, ramp[2]); px(cx + 2, cy, ramp[2]);
          px(cx, cy - 2, ramp[2]); px(cx, cy + 2, ramp[2]);
        }
        if (isCenter) {
          px(x0 + 1, y0 + 1, W);
          px(x0 + w - 2, y0 + 1, W);
        }
      }
    }, K);
  }

  function render(f) {
    // 48 frames / 3 patterns = 16 frames per pattern transition!
    const segLen = 16;
    const pIdx = Math.floor(f / segLen) % 3;
    const nIdx = (pIdx + 1) % 3;
    const localF = f % segLen;

    // Grounded soft shadow under wooden board
    rect(11, 56, 46, 4, pack("#bac4d8"));

    // Warm carved wooden 3x3 puzzle frame tray with subtle 3D bottom lip!
    layer(() => {
      // Lower 3D thick wooden wall base
      rrect(9, 13, 50, 48, 4, (x, y, i, j) => {
        const grain = Math.sin(i * 0.25 + j * 0.1) * 0.08;
        return shade(WOOD, 0.26 - (i / 50) * 0.12 + grain);
      });
      // Main top bevelled wooden frame!
      rrect(9, 8, 50, 49, 4, (x, y, i, j) => {
        const edge = i <= 1 || j <= 1 ? 0.2 : (i >= 48 || j >= 47 ? -0.18 : 0);
        const grain = Math.sin(y * 0.45 + Math.sin(x * 0.12) * 2.0) * 0.08;
        return shade(WOOD, 0.62 - (i / 50) * 0.22 - (j / 49) * 0.18 + edge + grain);
      });
      // Inner recessed dark felt board bed for 9 color tiles
      rrect(14, 13, 40, 39, 2, SLOT);
      // Four tiny shiny brass corner pins
      for (const [bx, by] of [[12, 11], [55, 11], [12, 53], [55, 53]]) {
        px(bx, by, BRASS[3]);
        px(bx + 1, by + 1, BRASS[0]);
      }
    }, K);

    // Draw 9 tiles with center spinning first, then outer ring rippling symmetrically into next color!
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 3 + c;
        const isCenter = idx === 4;
        const tx = 21 + c * 13;
        const ty = 20 + r * 12;

        // Center spins frames 1..9; outer tiles flip shortly after (staggered cross/corner ripple!)
        const delay = isCenter ? 0 : (Math.abs(r - 1) + Math.abs(c - 1)) * 2 + 2;
        let col = PATTERNS[pIdx][idx];
        let scaleX = 1.0;
        let gleam = 0;

        const tf = localF - delay;
        if (tf >= 0 && tf < 6) {
          const t = tf / 6;
          scaleX = Math.abs(Math.cos(t * Math.PI));
          if (t >= 0.5) col = PATTERNS[nIdx][idx];
          gleam = Math.sin(t * Math.PI);
        } else if (tf >= 6) {
          col = PATTERNS[nIdx][idx];
        }

        drawTile(tx, ty, 10, col, scaleX, isCenter, gleam);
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
return nine_tile_magic_square_16bit;
},
function(){
const tuning_fork_neuro_16bit = (() => {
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
  const SLV = [pack("#47536e"), pack("#7886a3"), pack("#b0bfd6"), pack("#e3ecf7"), pack("#ffffff")];
  const WT = [pack("#303b54"), pack("#566685"), pack("#8698ba"), pack("#c4d4eb")];
  const BRASS = [pack("#734510"), pack("#bd8224"), pack("#f5c64e"), pack("#fff4a8")];
  const WAVE = [pack("#1e62a8"), pack("#44a2eb"), pack("#96dbff"), pack("#e6f8ff")];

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
          const l = (-0.58 * ex - 0.78 * ey) / (w || 1);
          px(x, y, typeof fn === "function" ? fn(x, y, t, l) : fn);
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
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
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
    const cx = 34;
    // Rapid crisp tuning-fork prong vibration oscillating left & right symmetrically!
    const vib = Math.sin(ph * 8) * 1.3;
    const vibAmp = 0.65 + 0.35 * Math.cos(ph);
    const dxTip = vib * vibAmp;

    // Expanding crisp cyan concentric sound vibration arcs radiating left & right from weighted tines
    for (let k = 0; k < 2; k++) {
      const p = ((f / 48) + k * 0.5) % 1;
      const rad = 3.5 + p * 10.5;
      const drawArcSide = (side, ox, oy) => {
        layer(() => {
          const aCenter = side < 0 ? Math.PI : 0;
          const span = 0.72 + (1 - p) * 0.12;
          const steps = Math.ceil(rad * 4);
          const col = p < 0.38 ? WAVE[3] : p < 0.72 ? WAVE[2] : WAVE[1];
          for (let i = 0; i <= steps; i++) {
            const a = aCenter - span + (span * 2) * i / steps;
            const ax = ox + Math.cos(a) * rad;
            const ay = oy + Math.sin(a) * rad * 1.05;
            if (p < 0.85 || i % 2 === 0) {
              px(ax, ay, col);
              if (p < 0.55) px(ax + side, ay, WAVE[0]);
            }
          }
        }, p < 0.88 ? K : 0);
      };
      drawArcSide(-1, 22, 19);
      drawArcSide(1, 46, 19);
    }

    // Main clinical silver medical tuning fork (with neurological removable damper weights!)
    layer(() => {
      // Flat rounded neurological resting disc base foot at bottom of stem
      ell(cx, 59, 6.2, 2.8, (x, y, u, v) => shade(SLV, 0.55 - 0.35 * u - 0.25 * v));
      // Slender knurled handle stem
      cap(cx, 39, cx, 57, 2.5, 2.5, (x, y, t, l) => {
        const knurl = (y >= 46 && y <= 55 && (x + y) % 2 === 0) ? -0.18 : 0;
        return shade(SLV, 0.58 + l * 0.45 + knurl);
      });
      // Collar ring at base of U-yoke
      ell(cx, 40, 3.8, 1.8, (x, y, u) => shade(SLV, 0.68 - 0.35 * u));

      // Rounded U-shaped fork shoulder curve
      const yokePts = [
        [cx - 9, 31], [cx - 8, 36], [cx - 4, 39], [cx, 40],
        [cx + 4, 39], [cx + 8, 36], [cx + 9, 31]
      ];
      for (let i = 0; i < yokePts.length - 1; i++) {
        cap(yokePts[i][0], yokePts[i][1], yokePts[i + 1][0], yokePts[i + 1][1], 2.5, 2.5, (x, y, t, l) => {
          return shade(SLV, 0.62 + l * 0.42);
        });
      }

      // Left & right sleek parallel vibrating silver prongs (tines)
      const lxTop = cx - 9 - dxTip;
      const rxTop = cx + 9 + dxTip;
      cap(cx - 9, 31, lxTop, 9, 2.4, 2.1, (x, y, t, l) => shade(SLV, 0.65 + l * 0.4));
      cap(cx + 9, 31, rxTop, 9, 2.4, 2.1, (x, y, t, l) => shade(SLV, 0.55 + l * 0.4));
      // Sharp crisp top metallic glint on tine tips
      px(lxTop - 1, 8, W);
      px(rxTop - 1, 8, W);

      // Iconic removable cylindrical NEUROLOGICAL DAMPER WEIGHTS clamped on both tips!
      const drawWeight = (wx, wy, side) => {
        rect(wx - 4, wy, 9, 9, (x, y, i, j) => {
          const u = (i - 4) / 4;
          const rim = j === 0 || j === 8 ? 0.16 : 0;
          return shade(WT, 0.58 - 0.32 * u + rim - j * 0.02);
        });
        // Little white crisp metallic vertical highlight bar
        rect(wx - 2, wy + 1, 1, 7, W);
        // Tiny engraved scale stripe indicator
        rect(wx + 1, wy + 4, 2, 1, BRASS[3]);
        // Brass thumb-screw clamp knob protruding gently outward!
        ell(wx + side * 6, wy + 4, 2.2, 2.2, (x, y, u, v) => shade(BRASS, 0.68 - 0.35 * u - 0.35 * v));
        px(wx + side * 6 - 0.5, wy + 3.5, W);
      };
      drawWeight(Math.round(lxTop), 14, -1);
      drawWeight(Math.round(rxTop), 14, 1);
    }, K);

    // Subtle tiny crisp vertical shimmer lines flanking vibrating tips
    if (Math.abs(dxTip) > 0.7) {
      seg(15, 13, 15, 22, WAVE[2]);
      seg(53, 13, 53, 22, WAVE[2]);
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
return tuning_fork_neuro_16bit;
},
function(){
const antique_hat_stand_mirror_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const WOOD = [rgb("#3b201c"), rgb("#593226"), rgb("#7d4933"), rgb("#a66747"), rgb("#cf8f65")];
  const BRASS = [rgb("#5c3614"), rgb("#8f591a"), rgb("#c48828"), rgb("#ebba4a"), rgb("#fff09e")];
  const GLASS = [rgb("#5b7a9e"), rgb("#86b0d6"), rgb("#b5daf2"), rgb("#dcf1fc"), rgb("#ffffff")];
  const GOLD = rgb("#ffe97d");
  const WHT = rgb("#ffffff");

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
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R - 1); y <= Math.ceil(Math.max(y0, y1) + R + 1); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R - 1); x <= Math.ceil(Math.max(x0, x1) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          if (typeof ramp === "number") px(x, y, ramp);
          else {
            const l = (-0.45 * ex - 0.72 * ey) / (w || 1);
            const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 0.9) / 1.8 * ramp.length)));
            px(x, y, ramp[idx]);
          }
        }
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = bx0 >= 0 ? y0 : 0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }
  function spark(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    px(x, y, WHT);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GOLD : WHT;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }
  function hookCurve(pts, knobX, knobY) {
    part(() => {
      for (let i = 1; i < pts.length; i++) {
        cap(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1.25, 1.05, BRASS);
      }
      oval(knobX, knobY, 2.0, 2.0, (u, v) => {
        const l = -0.5 * u - 0.6 * v + 0.62 * Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return BRASS[Math.max(0, Math.min(4, Math.floor((l + 0.15) * 4.5)))];
      });
      px(knobX - 1, knobY - 1, WHT);
    }, K);
  }

  function drawScene(f) {
    // Tripod cabriole legs at base (back leg first)
    part(() => {
      cap(34, 48, 34, 57, 2.1, 1.5, [WOOD[0], WOOD[0], WOOD[1], WOOD[2]]);
      oval(34, 57.5, 2.2, 1.4, BRASS[1]);
    }, K);
    // Left and right front curved legs
    part(() => {
      cap(31, 49, 25, 52, 2.3, 1.8, WOOD);
      cap(25, 52, 20, 58, 1.8, 1.5, WOOD);
      cap(20, 58, 18, 60.5, 1.5, 1.8, BRASS);
      oval(17.5, 61, 2.2, 1.6, (u, v) => BRASS[Math.max(0, Math.min(4, Math.floor((0.6 - u * 0.4 - v * 0.5) * 4)))]);
      cap(37, 49, 43, 52, 2.3, 1.8, WOOD);
      cap(43, 52, 48, 58, 1.8, 1.5, WOOD);
      cap(48, 58, 50, 60.5, 1.5, 1.8, BRASS);
      oval(50.5, 61, 2.2, 1.6, (u, v) => BRASS[Math.max(0, Math.min(4, Math.floor((0.6 - u * 0.4 - v * 0.5) * 4)))]);
    }, K);

    // Turned wooden central pillar
    part(() => {
      cap(34, 34, 34, 53, 2.6, 2.9, WOOD);
      for (const y of [39, 45, 50]) {
        oval(34, y, 3.8, 1.8, (u, v) => {
          const l = -0.55 * u - 0.5 * v + 0.65;
          return WOOD[Math.max(0, Math.min(4, Math.floor(l * 3.8)))];
        });
      }
      // Subtle brass collar ring midway
      oval(34, 42, 3.3, 1.2, (u, v) => BRASS[Math.max(0, Math.min(4, Math.floor((0.6 - u * 0.5 - v * 0.4) * 3.8)))]);
      // Side highlights
      for (let y = 35; y <= 52; y++) {
        px(32, y, WOOD[3]);
        if (y % 4 === 0) px(32, y, WOOD[4]);
        px(36, y, WOOD[0]);
      }
    }, K);

    // Four curved antique brass hat hooks
    hookCurve([[31, 41], [27, 43], [22, 42], [19, 39], [18, 36]], 18, 35);
    hookCurve([[37, 41], [41, 43], [46, 42], [49, 39], [50, 36]], 50, 35);
    hookCurve([[31, 35], [24, 35], [18, 31], [15, 26]], 15, 24.5);
    hookCurve([[37, 35], [44, 35], [50, 31], [53, 26]], 53, 24.5);

    // Decorative top finial crest above mirror
    part(() => {
      cap(34, 9, 34, 13, 1.8, 2.2, WOOD);
      oval(34, 8, 2.6, 2.4, (u, v) => {
        const l = -0.5 * u - 0.6 * v + 0.6;
        return BRASS[Math.max(0, Math.min(4, Math.floor((l + 0.1) * 4)))];
      });
      px(33, 7, WHT);
      oval(34, 12.5, 5.2, 2.2, (u, v) => WOOD[Math.max(0, Math.min(4, Math.floor((0.55 - 0.4 * u - 0.6 * v) * 4)))]);
      px(32, 11, WOOD[4]);
    }, K);

    // Oval mirror carved walnut frame + gold inner bezel + animated sheen glass
    const cx = 34, cy = 24, rx = 10.6, ry = 13.0;
    const sheenPos = -24 + ((f / 48) * 62);
    part(() => {
      oval(cx, cy, rx, ry, (u, v) => {
        const l = -0.45 * u - 0.62 * v + 0.55;
        return WOOD[Math.max(0, Math.min(4, Math.floor(l * 4.2)))];
      });
      // Slight carved flourishes on frame sides
      oval(cx - rx + 0.6, cy, 1.7, 3.2, WOOD[2]);
      oval(cx + rx - 0.6, cy, 1.7, 3.2, WOOD[1]);
      // Inner brass bead ring
      oval(cx, cy, rx - 2.0, ry - 2.2, (u, v) => {
        const l = -0.48 * u - 0.58 * v + 0.55;
        return BRASS[Math.max(0, Math.min(4, Math.floor(l * 4.5)))];
      });
      // Mirror glass interior
      oval(cx, cy, rx - 3.1, ry - 3.4, (u, v, x, y) => {
        const grad = (0.35 - u * 0.25 - v * 0.5);
        let idx = grad > 0.55 ? 2 : grad > 0.12 ? 1 : 0;
        const d = (x - cx) + (y - cy) * 0.85 - sheenPos;
        if (Math.abs(d) < 2.2) idx = 4;
        else if (Math.abs(d) < 4.5) idx = Math.max(idx, 3);
        else if (Math.abs(d - 6.5) < 1.3) idx = Math.max(idx, 3);
        return GLASS[idx];
      });
      // Subtle crisp rim reflection dot
      px(cx - 4, cy - 5, WHT);
      px(cx - 5, cy - 4, GLASS[3]);
      px(cx - 4, cy - 4, WHT);
    }, K);

    // Subtle specular glints on brass hooks & finial
    cur = main;
    const glints = [
      [15, 24, 4], [53, 24, 16], [18, 35, 28], [50, 35, 38], [34, 7, 22]
    ];
    for (const [gx, gy, at] of glints) {
      const t = (f - at + 48) % 48;
      if (t < 7) spark(gx, gy, [0, 1, 2, 2, 1, 1, 0][t]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return antique_hat_stand_mirror_16bit;
},
function(){
const roasted_corn_tea_cup_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const CLAY = [rgb("#3b231b"), rgb("#593727"), rgb("#7d4f34"), rgb("#a36b45"), rgb("#c98f5f"), rgb("#e6b683")];
  const GLAZE = [rgb("#5c3a21"), rgb("#87582e"), rgb("#b57e40"), rgb("#d9a95b"), rgb("#f2d085")];
  const TEA = [rgb("#8a460b"), rgb("#bd6f11"), rgb("#e39b1c"), rgb("#f7c53b"), rgb("#ffe680"), rgb("#fff8c9")];
  const WOOD = [rgb("#2b1815"), rgb("#472a21"), rgb("#663d2c"), rgb("#8c573c")];
  const CORN = [rgb("#8a500c"), rgb("#c48118"), rgb("#ebaf2d"), rgb("#ffdc61"), rgb("#fff5ad")];
  const STEAM_EDGE = rgb("#8883a8");
  const STEAM_FILL = rgb("#f6f8ff");
  const STEAM_CORE = rgb("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawScene(f) {
    const phase = (f / 36) * Math.PI * 2;

    // Dark walnut coaster saucer underneath
    part(() => {
      oval(34, 55.5, 22, 6.2, (u, v) => {
        const l = -0.35 * u - 0.55 * v + 0.45;
        return WOOD[Math.max(0, Math.min(3, Math.floor(l * 3.5)))];
      });
      oval(34, 53.6, 21.5, 5.6, (u, v) => {
        if (u * u + v * v < 0.52) return WOOD[0];
        const l = -0.45 * u - 0.5 * v + 0.55;
        return WOOD[Math.max(0, Math.min(3, Math.floor(l * 3.6)))];
      });
    }, K);

    // Rustic stoneware yunomi cup body
    part(() => {
      // Foot ring
      for (let y = 50; y <= 55; y++) {
        const hw = 10.6 - (y - 50) * 0.15;
        for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
          const u = (x - 34) / hw;
          const idx = Math.max(0, Math.min(2, Math.floor((0.55 - u * 0.5) * 3)));
          px(x, y, CLAY[idx]);
        }
      }
      // Barrel walls (y = 28..51)
      for (let y = 28; y <= 51; y++) {
        const t = (y - 28) / 23;
        const hw = 14.5 + Math.sin(t * Math.PI * 0.9) * 2.2 - t * 2.5;
        const rib = ((y % 4 === 0) ? -0.14 : (y % 4 === 1) ? 0.08 : 0);
        const dripWave = Math.sin((t * 1.2) + 0.3) * 0;
        for (let x = Math.floor(34 - hw); x <= Math.ceil(34 + hw); x++) {
          const u = (x - 34) / hw;
          if (Math.abs(u) > 1.0) continue;
          // Curving warm ochre glaze drip near upper half
          const dripLimit = 37 + Math.round(3.6 * Math.sin(u * 3.5 + 0.8) + 2.2 * Math.cos(u * 6.2 - 0.4));
          const lit = 0.56 - u * 0.48 - t * 0.14 + rib + dripWave;
          if (y < dripLimit) {
            const gi = Math.max(0, Math.min(4, Math.floor(lit * 4.8)));
            px(x, y, y === dripLimit - 1 ? GLAZE[Math.min(4, gi + 1)] : GLAZE[gi]);
          } else {
            // Subtle stoneware speckle grain
            const grain = (((x * 13 + y * 29) & 7) === 0 ? -0.12 : ((x * 7 + y * 19) & 15) === 0 ? 0.1 : 0);
            const ci = Math.max(0, Math.min(5, Math.floor((lit + grain) * 5.2)));
            px(x, y, CLAY[ci]);
          }
        }
      }
      // Upper stoneware lip thickness & soft ceramic highlight
      oval(34, 28.5, 14.8, 5.8, (u, v) => {
        const l = -0.45 * u - 0.65 * v + 0.65;
        return CLAY[Math.max(1, Math.min(5, Math.floor(l * 5.0)))];
      });
      // Inner glazed bowl wall ring
      oval(34, 28.8, 12.6, 4.7, (u, v) => {
        const l = 0.35 * u + 0.45 * v + 0.32;
        return GLAZE[Math.max(0, Math.min(3, Math.floor(l * 3.2)))];
      });
      // Bright glossy golden-brown corn tea surface with gentle animated ripples
      oval(34, 30.0, 11.7, 3.8, (u, v, x, y) => {
        const dist = Math.sqrt(u * u * 1.1 + v * v * 1.8);
        const ripple = Math.sin(dist * 9.5 - phase * 2) * 0.5 + 0.5;
        const drift = Math.sin(u * 4.2 + phase) * 0.14;
        const tone = 0.42 - v * 0.25 - u * 0.2 + ripple * 0.26 + drift;
        if (Math.abs(u + 0.42 + Math.sin(phase) * 0.08) < 0.22 && Math.abs(v + 0.12) < 0.32) return TEA[5];
        return TEA[Math.max(0, Math.min(4, Math.floor(tone * 4.6)))];
      });
      // Highlight dot on tea meniscus rim
      const rxOff = Math.round(Math.sin(phase) * 1.1);
      px(28 + rxOff, 29, TEA[5]);
      px(29 + rxOff, 29, TEA[4]);
      px(39 - rxOff, 31, TEA[4]);
    }, K);

    // Two tiny roasted golden corn kernels resting on the coaster edge
    part(() => {
      oval(18, 56.5, 2.4, 2.0, (u, v) => CORN[Math.max(0, Math.min(4, Math.floor((0.6 - u * 0.45 - v * 0.55) * 4.2)))]);
      px(17, 56, CORN[4]);
    }, K);
    part(() => {
      oval(50, 56.8, 2.3, 1.9, (u, v) => CORN[Math.max(0, Math.min(4, Math.floor((0.6 - u * 0.45 - v * 0.55) * 4.2)))]);
      px(49, 56, CORN[4]);
    }, K);

    // Crisp rim specular on the ceramic lip
    cur = main;
    px(22, 27, CLAY[5]); px(23, 26, CLAY[5]); px(24, 26, GLAZE[4]);

    // Slender aromatic white steam wisps rising smoothly (outlined in soft cool lavender)
    const steamPts = [];
    for (let s = 0; s < 2; s++) {
      const baseX = s === 0 ? 29.5 : 38.5;
      const h = s === 0 ? 18 : 15;
      for (let k = 0; k < h; k++) {
        const flow = (k - f * 0.5 + s * 9 + 72) % 14;
        if (flow >= 10.5) continue;
        const sway = Math.sin(k * 0.40 - phase + s * 2.0) * (1.1 + k * 0.12);
        const sx = Math.round(baseX + sway);
        const sy = 25 - k;
        steamPts.push([sx, sy, k < h - 5 ? 1 : 0]);
        if (k < h - 4) steamPts.push([sx + 1, sy, k < h - 8 ? 1 : 0]);
      }
    }
    // Draw soft outline behind steam pixels only on transparent cells
    for (const [sx, sy] of steamPts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const tx = sx + dx, ty = sy + dy;
        if (tx >= 2 && ty >= 2 && tx <= N - 3 && ty <= N - 3 && !main[ty * N + tx]) {
          main[ty * N + tx] = STEAM_EDGE;
        }
      }
    }
    for (const [sx, sy, bright] of steamPts) {
      if (sx >= 2 && sy >= 2 && sx <= N - 3 && sy <= N - 3) {
        main[sy * N + sx] = bright ? STEAM_CORE : STEAM_FILL;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_corn_tea_cup_16bit;
},
function(){
const paper_mill_drying_barn_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const ROOF = [rgb("#24314a"), rgb("#354769"), rgb("#4c648c"), rgb("#6d8ab5"), rgb("#9bb6d9")];
  const WOOD = [rgb("#301c1a"), rgb("#4a2d26"), rgb("#694235"), rgb("#8c5c46"), rgb("#b07b5c")];
  const PLASTER = [rgb("#aba39a"), rgb("#d1c8be"), rgb("#ebe4da"), rgb("#faf5ee")];
  const STONE = [rgb("#45424f"), rgb("#676375"), rgb("#8c8899"), rgb("#b4b0bf")];
  const GRASS = [rgb("#2b592c"), rgb("#427d3b"), rgb("#66a64c"), rgb("#98d166")];
  const BOARD = [rgb("#472a1c"), rgb("#6e442c"), rgb("#96613e"), rgb("#ba8054")];
  const PAPER = [rgb("#c9c6cf"), rgb("#e6e4ea"), rgb("#f5f4f7"), rgb("#ffffff")];
  const SHOJI = [rgb("#8a7456"), rgb("#c9b087"), rgb("#f0dfba"), rgb("#fff4d4")];
  const WATER = [rgb("#3a7ea8"), rgb("#6cb5db"), rgb("#b4e3f7")];
  const BREEZE = rgb("#b6d6ed");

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
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function poly(p, fn) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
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
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function part(draw, edge = K) {
    cur = layer; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (edge && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) main[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) layer.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function drawScene(f) {
    const phase = (f / 36) * Math.PI * 2;
    const flutter = Math.sin(phase) * 0.5 + 0.5;
    const lift = Math.round(flutter * 2.2);

    // Subtle ground patch / stone yard under the barn & drying board
    part(() => {
      oval(34, 54, 27, 7.2, (u, v) => {
        const d = u * u + v * v;
        if (d > 0.72) return GRASS[1];
        return (u < -0.1 ? GRASS[2] : GRASS[1]);
      });
      oval(42, 55, 16, 4.4, (u, v) => (v > 0.2 ? STONE[1] : STONE[2]));
      // Tiny grass tufts along left base
      px(10, 50, GRASS[3]); px(11, 51, GRASS[2]); px(13, 52, GRASS[3]);
      px(55, 51, GRASS[2]); px(56, 50, GRASS[3]);
    }, K);

    // Barn main body (white shikkui plaster upper + dark cedar plank wainscot lower)
    part(() => {
      // Foundation stones
      rect(11, 50, 34, 4, (x, y) => {
        const b = Math.floor((x - 11) / 7);
        return y === 50 ? STONE[3] : (x - 11) % 7 === 0 ? STONE[0] : (b % 2 ? STONE[1] : STONE[2]);
      });
      // Main wall face (gable pentagon)
      poly([[12, 27], [28, 13], [44, 27], [44, 50], [12, 50]], (x, y) => {
        if (y >= 38) {
          // Dark weathered vertical wood boards
          const seam = (x % 4 === 0);
          if (seam) return WOOD[0];
          const shade = y === 38 ? 0 : (x % 8 < 4 ? 2 : 1);
          return WOOD[shade];
        }
        // White plaster upper wall with subtle roof shadow
        if (y < 29 && Math.abs(x - 28) > 12 - (29 - y)) return PLASTER[0];
        if (y < 27 - Math.abs(x - 28) * 0.65) return PLASTER[1];
        return (x > 39 || y === 37) ? PLASTER[1] : ((x + y) % 11 === 0 ? PLASTER[3] : PLASTER[2]);
      });
      // Timber framing beams
      rect(12, 37, 33, 2, WOOD[1]);
      rect(12, 37, 33, 1, WOOD[3]);
      rect(12, 27, 3, 23, WOOD[1]);
      rect(13, 28, 1, 22, WOOD[2]);
      rect(42, 27, 3, 23, WOOD[0]);
      // Side barn right wall (angled narrow flank)
      poly([[44, 27], [51, 30], [51, 51], [44, 50]], (x, y) => {
        if (y >= 38) return (x % 3 === 0 ? WOOD[0] : WOOD[1]);
        return PLASTER[0];
      });
      rect(44, 37, 8, 2, WOOD[0]);

      // Small upper gable lattice vent
      rect(24, 21, 8, 6, WOOD[0]);
      rect(25, 22, 6, 4, SHOJI[0]);
      for (let x = 26; x <= 30; x += 2) seg(x, 22, x, 25, WOOD[1]);
      seg(25, 24, 30, 24, WOOD[1]);

      // Sliding workshop door & shoji lattice
      rect(17, 36, 13, 14, WOOD[0]);
      rect(18, 37, 5, 13, (x, y) => y < 44 ? SHOJI[2] : WOOD[1]);
      rect(24, 37, 5, 13, (x, y) => y < 44 ? SHOJI[1] : WOOD[1]);
      // Door lattice bars
      seg(18, 40, 22, 40, WOOD[2]); seg(20, 37, 20, 43, WOOD[2]);
      seg(24, 40, 28, 40, WOOD[1]); seg(26, 37, 26, 43, WOOD[1]);
      px(23, 44, SHOJI[3]);

      // Small side opening on barn right
      rect(33, 31, 6, 5, WOOD[0]);
      rect(34, 32, 4, 3, SHOJI[2]);
      seg(36, 32, 36, 34, WOOD[2]);
    }, K);

    // Gable slate-tiled roof with overhangs & ridge
    part(() => {
      // Back right roof slope
      poly([[28, 10], [34, 10], [54, 29], [46, 29]], (x, y) => {
        const rib = ((x - y) % 4 === 0);
        return rib ? ROOF[0] : (y < 14 ? ROOF[2] : ROOF[1]);
      });
      // Main left/front gable bargeboards
      poly([[8, 28], [28, 9], [48, 28], [45, 30], [28, 14], [11, 30]], (x, y) => {
        const left = x < 28;
        if (y < 13) return ROOF[4];
        const tileBand = ((y + (left ? -x : x)) % 5 === 0);
        if (left) return tileBand ? ROOF[1] : (y < 20 ? ROOF[3] : ROOF[2]);
        return tileBand ? ROOF[0] : ROOF[1];
      });
      // Ridge beam cap
      rect(26, 8, 9, 3, ROOF[2]);
      rect(26, 8, 9, 1, ROOF[4]);
      rect(26, 11, 9, 1, ROOF[0]);
      // Eave trim line
      seg(9, 28, 28, 10, ROOF[4]);
      seg(28, 10, 46, 27, ROOF[2]);
    }, K);

    // Tiny cedar water bucket on left side of yard
    part(() => {
      rect(10, 46, 7, 7, (x, y) => (x === 10 ? WOOD[1] : x === 16 ? WOOD[0] : y === 48 || y === 51 ? STONE[1] : WOOD[3]));
      oval(13.5, 46.2, 3.3, 1.3, (u) => u < 0 ? WATER[2] : WATER[1]);
      px(12, 46, WATER[2]);
    }, K);

    // Front yard wooden drying board angled slightly + fluttering white washi sheet!
    part(() => {
      // Rear wooden prop leg
      seg(51, 45, 55, 56, BOARD[0]);
      seg(52, 45, 56, 56, BOARD[1]);
      // Tilted cedar drying board
      poly([[38, 37], [53, 35], [58, 56], [42, 58]], (x, y) => {
        if (x % 4 === 0) return BOARD[0];
        return y < 44 ? BOARD[3] : BOARD[2];
      });
      // Left-side smaller static paper sheet
      poly([[40, 39], [46, 38.5], [49, 53], [43, 53.5]], (x, y) => {
        if (y === 39 || x === 40) return PAPER[3];
        return (x + y) % 9 === 0 ? PAPER[1] : PAPER[2];
      });
      // Right-side larger washi sheet with gently lifting/fluttering bottom-right corner
      const curlX = 56 + (lift > 0 ? 1 : 0);
      const curlY = 51 - lift;
      const sheenY = 39 + ((f % 36) * 0.36);
      // Soft shadow cast on wood board beneath fluttering edge
      poly([[50, 50], [56, 50], [56, 54], [50, 54]], BOARD[0]);
      poly([[47, 38], [53.5, 37.5], [curlX, curlY], [49.5, 52.5]], (x, y) => {
        if (Math.abs(y - sheenY) < 1.2) return PAPER[3];
        if (x > 52 && y > 47 - lift) return PAPER[3];
        if (flutter > 0.65 && (x + y) > 99 - lift) return PAPER[3];
        if (y < 41) return PAPER[3];
        return ((x * 3 + y * 5) % 13 === 0) ? PAPER[1] : PAPER[2];
      });
      // Gleaming edge highlight along the lifted edge
      if (flutter > 0.35) {
        seg(53.5, 38, curlX, curlY, PAPER[3]);
      }
      // Wooden brush handle resting neatly at bottom of drying rack
      seg(43, 56, 48, 56, WOOD[2]);
    }, K);

    // Subtle crisp breeze ribbon passing the drying washi
    cur = main;
    const bx = Math.round(58 - (f % 36) * 0.4);
    if (f >= 4 && f <= 26) {
      const yy = 32 + Math.round(Math.sin(phase) * 1.5);
      for (let i = 0; i < 6; i++) {
        const pxX = bx + i - 2;
        if (pxX >= 45 && pxX <= 62 && !main[yy * N + pxX]) {
          main[yy * N + pxX] = (i > 1 && i < 4) ? PAPER[3] : BREEZE;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    drawScene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_mill_drying_barn_16bit;
}
]);
