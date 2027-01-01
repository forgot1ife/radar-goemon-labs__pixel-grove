window.pixelBatch("9021-mono",[
function(){
const dev_desktop_pc_mono = (() => {
  // デスクトップPC　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL); // 0=透明 1=黒 2=白
  const tmp = new Uint8Array(TOTAL);

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, mode) {
    const k = mode === 1 ? (x + y) : mode === 2 ? (x - y) : mode === 3 ? y : x;
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function rect(arr, x, y, w, h, fn) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function line(arr, x0, y0, x1, y1, v, thick) {
    const r = Math.max(0, (thick || 1) - 1);
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(x0 + (x1 - x0) * s / steps);
      const y = Math.round(y0 + (y1 - y0) * s / steps);
      if (r === 0) put(arr, x, y, v);
      else for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.5) put(arr, x + dx, y + dy, v);
      }
    }
  }
  function inPoly(px, py, pts) {
    let hit = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1] - 0.01;
      const xj = pts[j][0], yj = pts[j][1] - 0.01;
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        if (inPoly(x, y, pts)) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
        } else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  // Static hardware shell baked once for speed
  const staticBuf = new Uint8Array(TOTAL);
  {
    buf.fill(0);
    // connecting cord behind keyboard and tower
    commitLayer(g => {
      line(g, 83, 108, 95, 108, 2, 1);
      line(g, 95, 108, 97, 102, 2, 1);
    }, 2);

    // 1) Matte-black desktop tower on right side
    commitLayer(g => {
      // rubber feet
      rect(g, 101, 118, 9, 5, 1);
      rect(g, 130, 112, 9, 5, 1);
      line(g, 102, 121, 108, 121, 2, 1);
      line(g, 131, 115, 137, 115, 2, 1);

      // right shaded side panel with classic diagonal woodcut vents
      poly(g, [[125, 31], [142, 26], [142, 110], [125, 118]], (x, y) => {
        if (y < 35) return 2;
        if (x === 127 && y > 36 && y < 112) return 1;
        if (x > 139) return 1;
        return b4(x, y) < 0.22 ? 2 : 1;
      });
      // white engraved rim along side panel edges
      line(g, 126, 32, 126, 116, 1, 1);
      line(g, 141, 28, 141, 109, 2, 1);
      // angled cooling vent slats on side panel
      for (let i = 0; i < 6; i++) {
        const vy = 67 + i * 5;
        line(g, 129, vy, 138, vy - 4, 1, 1);
        line(g, 129, vy + 1, 138, vy - 3, 2, 1);
      }

      // top lit bevel panel
      poly(g, [[96, 26], [114, 21], [142, 26], [125, 31]], (x, y) => {
        if (y <= 23) return 2;
        return tone(x, y, 0.82 - (x - 96) * 0.005);
      });
      line(g, 97, 26, 124, 31, 2, 1);

      // front bezel face (deep engraved black-grey panel with crisp white left chamfer)
      poly(g, [[96, 26], [125, 31], [125, 118], [96, 118]], (x, y) => {
        if (x <= 98) return tone(x, y, y < 65 ? 0.85 : 0.62);
        if (y <= 29) return 2;
        if (x >= 123) return 1;
        if (y >= 114) return 1;
        return ((x + y) % 4 === 0 && (x % 2 === 0)) ? 2 : 1;
      });
      // inner chamfer groove
      line(g, 100, 34, 120, 34, 2, 1);
      rect(g, 100, 36, 21, 10, (x, y) => hatch(x, y, 4, 1, 1) === 1 ? 1 : tone(x, y, 0.25));
      rect(g, 101, 39, 19, 1, 2); // optical bay lip
      rect(g, 115, 42, 4, 2, 2);  // eject button
      line(g, 100, 48, 120, 48, 2, 1);

      // front USB / audio IO ports
      rect(g, 101, 51, 5, 3, 1);
      rect(g, 108, 51, 5, 3, 1);
      line(g, 101, 54, 105, 54, 2, 1);
      line(g, 108, 54, 112, 54, 2, 1);
      rect(g, 116, 51, 3, 4, 1);
      put(g, 117, 52, 2);

      // power button recessed collar
      rect(g, 104, 59, 11, 10, 1);
      line(g, 104, 59, 114, 59, 2, 1);
      line(g, 104, 59, 104, 68, 2, 1);

      // lower intake grille frame
      rect(g, 100, 76, 21, 35, 1);
      for (let y = 78; y <= 108; y += 4) {
        rect(g, 102, y, 17, 2, (x) => (x < 106 || x > 115) ? 2 : tone(x, y, 0.65));
      }
      // crisp upper corner specular
      put(g, 99, 30, 2); put(g, 100, 30, 2); put(g, 99, 31, 2);
    }, 2);

    // 2) Monitor stand & slim LCD monitor bezel
    commitLayer(g => {
      // stand base plate (3/4 rounded trapezoid)
      poly(g, [[37, 105], [79, 105], [84, 113], [32, 113]], (x, y) => {
        if (y === 105 || y === 106) return 2;
        if (y >= 111) return 1;
        return tone(x, y, 0.78 - (x - 32) * 0.008);
      });
      line(g, 33, 112, 83, 112, 1, 1);
      // monitor neck column
      poly(g, [[51, 88], [65, 88], [67, 106], [49, 106]], (x, y) => {
        if (y < 92) return 1;
        if (x < 57) return 2;
        return hatch(x, y, 3, 1, 0);
      });
      // back depth on right edge of monitor
      poly(g, [[95, 29], [100, 32], [100, 88], [95, 91]], (x, y) => hatch(x, y, 3, 2, 1));
      // main monitor front bezel
      rect(g, 15, 27, 81, 64, (x, y) => {
        if (y <= 29) return x < 72 ? 2 : tone(x, y, 0.6);
        if (x <= 17) return y < 65 ? 2 : tone(x, y, 0.6);
        if (x >= 93 || y >= 89) return 1;
        if (y >= 82) return tone(x, y, x < 50 ? 0.35 : 0.15);
        return b4(x, y) < 0.16 ? 2 : 1;
      });
      // bottom chin metallic highlight strip & logo dot
      line(g, 18, 82, 92, 82, 2, 1);
      rect(g, 53, 85, 5, 2, 2);
      // recessed inner screen cavity
      rect(g, 20, 32, 71, 47, 1);
      // subtle white bottom-right inner bezel bevel so recess feels crisp
      line(g, 20, 79, 90, 79, 2, 1);
      line(g, 90, 32, 90, 79, 2, 1);
    }, 2);

    // 3) Keyboard in crisp 3/4 trapezoid perspective
    commitLayer(g => {
      poly(g, [[17, 113], [98, 113], [105, 131], [11, 131]], (x, y) => {
        if (y === 113 || y === 114) return 2;
        if (y >= 129) return 1;
        return tone(x, y, 0.35);
      });
      // front edge thickness
      rect(g, 11, 131, 95, 4, (x, y) => y === 131 ? 2 : 1);
      // rows of crisp white keycaps separated by ink wells
      const rows = [
        { y: 116, x0: 20, x1: 94, w: 5, gap: 2, h: 3 },
        { y: 121, x0: 17, x1: 97, w: 5, gap: 2, h: 3 },
        { y: 126, x0: 15, x1: 99, w: 5, gap: 2, h: 3 }
      ];
      rows.forEach((r, ri) => {
        for (let x = r.x0; x < r.x1 - 3; x += r.w + r.gap) {
          if (ri === 2 && x >= 36 && x <= 68) continue;
          const isAccent = (ri === 0 && x === r.x0) || (ri === 1 && x >= r.x1 - 10);
          rect(g, x, r.y, r.w, r.h, (px, py) => isAccent ? tone(px, py, 0.55) : 2);
          line(g, x, r.y + r.h, x + r.w - 1, r.y + r.h, 1, 1);
        }
      });
      // spacebar
      rect(g, 36, 126, 32, 3, 2);
      line(g, 36, 129, 67, 129, 1, 1);
    }, 2);

    staticBuf.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(staticBuf);

    // Animate monitor oscilloscope screen (x: 22..88, y: 34..76)
    const ph = f * Math.PI / 24;
    for (let y = 34; y <= 76; y++) {
      for (let x = 22; x <= 88; x++) {
        let v = 1;
        // faint dotted scope grid
        if ((x - 22) % 11 === 0 && (y & 1) === 0) v = 2;
        if ((y - 34) % 10 === 0 && (x & 1) === 0) v = 2;
        if (y === 55 && (x % 3 !== 0)) v = 2;
        buf[y * N + x] = v;
      }
    }

    // Animated sweeping glass reflection band inside monitor
    const sw = (f % 48) * 2.1 - 18;
    for (let y = 34; y <= 76; y++) {
      const sx = Math.round(22 + sw - (y - 34) * 0.55);
      for (let d = 0; d < 5; d++) {
        const px = sx + d;
        if (px >= 22 && px <= 88) {
          if (d >= 1 && d <= 2 ? b4(px, y) < 0.32 : b4(px, y) < 0.16) {
            buf[y * N + px] = 2;
          }
        }
      }
    }

    // Animated level meter bars on left inside screen
    for (let b = 0; b < 4; b++) {
      const bx = 24 + b * 4;
      const bh = 5 + Math.round((Math.sin(f * Math.PI / 12 + b * 1.15) * 0.5 + 0.5) * 10);
      for (let k = 0; k < bh; k++) {
        const by = 74 - k;
        if ((k & 1) === 0) {
          buf[by * N + bx] = 2;
          buf[by * N + bx + 1] = 2;
        }
      }
    }

    // Secondary dotted wave trace
    for (let x = 22; x <= 88; x += 2) {
      const wy = clamp(Math.round(55 + Math.sin((x - 22) * 0.17 - ph * 2) * 9), 36, 74);
      buf[wy * N + x] = 2;
    }

    // Primary crisp double-thick white waveform trace
    let pyPrev = null;
    for (let x = 22; x <= 88; x++) {
      const s1 = Math.sin((x - 22) * 0.16 - ph * 4);
      const s2 = Math.sin((x - 22) * 0.08 + ph * 2) * 0.42;
      const wy = clamp(Math.round(55 + (s1 + s2) * 11), 36, 74);
      if (pyPrev !== null) line(buf, x - 1, pyPrev, x, wy, 2, 2);
      else put(buf, x, wy, 2);
      pyPrev = wy;
    }

    // Bright scanning dot riding waveform
    const cx = 22 + Math.round((f / 48) * 66);
    const cs1 = Math.sin((cx - 22) * 0.16 - ph * 4);
    const cs2 = Math.sin((cx - 22) * 0.08 + ph * 2) * 0.42;
    const cy = clamp(Math.round(55 + (cs1 + cs2) * 11), 37, 73);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 9) put(buf, cx + dx, cy + dy, 2);
      }
    }

    // Monitor corner LED & keyboard LED
    const monLed = (f % 24) < 16;
    rect(buf, 86, 85, 4, 2, monLed ? 2 : 1);
    rect(buf, 92, 116, 3, 2, (f % 24) < 12 ? 2 : 1);

    // Tower pulsing power LED + intake glow bar + HDD flicker
    const pwr = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    rect(buf, 106, 61, 7, 6, pwr > 0.35 ? 2 : 1);
    if (pwr > 0.65) {
      put(buf, 105, 62, 2); put(buf, 113, 62, 2);
      put(buf, 109, 60, 2); put(buf, 109, 67, 2);
    }
    const hdd = ((f * 5 + (f >> 2) * 3) % 11) < 4;
    rect(buf, 117, 62, 2, 3, hdd ? 2 : 1);

    for (let y = 78; y <= 106; y += 4) {
      if (pwr > 0.45) {
        rect(buf, 109, y, 3, 2, 2);
      } else {
        put(buf, 110, y, 2);
      }
    }

    // Subtle sparkle on power button peak and scope scan
    if (f >= 4 && f <= 12) {
      const r = [2, 3, 4, 5, 4, 3, 2, 2, 0][f - 4];
      spark(109, 64, r);
    }
    if (f >= 26 && f <= 34) {
      const r = [2, 3, 4, 3, 2, 2, 0, 0, 0][f - 26];
      spark(30, 38, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_desktop_pc_mono;
},
function(){
const dev_tablet_stylus_mono = (() => {
  // タブレットとペン　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function roundBox(arr, x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) put(arr, x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) {
          put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
        }
      }
    }
  }
  function seg(arr, x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      disc(arr, cx, cy, r, (x, y, dx, dy) => typeof fn === "function" ? fn(x, y, t, dx, dy) : fn);
    }
  }
  function tri(arr, a, b, c, fn) {
    const minX = Math.floor(Math.min(a[0], b[0], c[0]));
    const maxX = Math.ceil(Math.max(a[0], b[0], c[0]));
    const minY = Math.floor(Math.min(a[1], b[1], c[1]));
    const maxY = Math.ceil(Math.max(a[1], b[1], c[1]));
    const cross = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const p = [x, y];
        const s1 = cross(a, b, p), s2 = cross(b, c, p), s3 = cross(c, a, p);
        if ((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0)) {
          put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  // Static tablet outer chassis baked once
  const tabletBase = new Uint8Array(TOTAL);
  {
    buf.fill(0);
    // side hardware buttons
    commitLayer(g => {
      roundBox(g, 38, 22, 12, 4, 1, 2);
      roundBox(g, 54, 22, 10, 4, 1, (x, y) => tone(x, y, 0.65));
    }, 2);

    commitLayer(g => {
      // thick bottom-right metallic depth rim
      roundBox(g, 19, 31, 106, 102, 14, (x, y) => {
        if (y > 125 || x > 118) return hatch(x, y, 3, 2, 1);
        return 2;
      });
      // main rounded matte-black tablet bezel
      roundBox(g, 19, 25, 106, 99, 14, (x, y) => {
        if (y <= 27 && x < 92) return 2;
        if (x <= 21 && y < 78) return 2;
        if (y >= 121 || x >= 122) return 1;
        return b4(x, y) < 0.14 ? 2 : 1;
      });
      // front webcam jewel dot on top bezel
      disc(g, 71, 30, 2.3, 1);
      put(g, 70, 29, 2);
      // inner recessed screen rim
      roundBox(g, 28, 35, 88, 79, 5, 1);
      // crisp white bottom-right glass bevel line
      for (let x = 33; x <= 110; x++) put(g, x, 114, 2);
      for (let y = 40; y <= 109; y++) put(g, 116, y, 2);
      // subtle home indicator bar
      roundBox(g, 60, 118, 24, 3, 1, 2);
    }, 2);
    tabletBase.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    const bob = Math.sin(ph);
    buf.set(tabletBase);

    // Light stippled digital art canvas inside tablet screen (x: 30..113, y: 37..111)
    roundBox(buf, 30, 37, 84, 75, 4, (x, y) => {
      if ((x - 32) % 10 === 0 && (y - 39) % 10 === 0) return 1;
      return b4(x, y) < 0.88 ? 2 : 1;
    });

    // Subtle glass sheen sweeping diagonally across canvas
    const sw = (f % 48) * 3.1 - 36;
    for (let y = 37; y <= 111; y++) {
      const sx = Math.round(30 + sw + (y - 37) * -0.65);
      for (let d = 0; d < 9; d++) {
        const px = sx + d;
        if (px >= 30 && px <= 113 && d < 6) buf[y * N + px] = 2;
      }
    }

    // 1) Floating orb sphere on top-left (crisp woodcut Bayer sphere)
    const sy = Math.round(58 + bob * 1.8);
    disc(buf, 52, sy, 13.5, 1);
    disc(buf, 52, sy, 11.2, (x, y, dx, dy) => {
      const r = Math.hypot(dx, dy) / 11.2;
      const z = Math.sqrt(Math.max(0, 1 - r * r));
      const lit = clamp01(0.2 + 0.85 * (-dx / 11.2 * 0.5 - dy / 11.2 * 0.55 + z * 0.72));
      return tone(x, y, lit);
    });
    // bright specular dot
    disc(buf, 48, sy - 4, 2.2, 2);

    // 2) Bold hatched triangle center-right
    const ty = Math.round(-bob * 1.6);
    tri(buf, [82, 46 + ty], [107, 83 + ty], [57, 83 + ty], 1);
    tri(buf, [82, 50 + ty], [102, 80 + ty], [62, 80 + ty], (x, y) => {
      if (x < 78) return hatch(x, y, 4, 1, 0);
      return hatch(x, y, 3, 2, 1);
    });
    seg(buf, 82, 51 + ty, 63, 79 + ty, 0.9, 2);

    // 3) Crisp faceted diamond bottom-left
    const dyOff = Math.round(bob * 1.5);
    const dcx = 49, dcy = 85 + dyOff;
    for (let j = -13; j <= 13; j++) {
      const w = 13 - Math.abs(j);
      for (let i = -w; i <= w; i++) {
        let v = 1;
        if (Math.abs(i) + Math.abs(j) <= 10) {
          if (i + j < -2) v = 2;
          else if (i <= 0) v = tone(dcx + i, dcy + j, 0.65);
          else v = hatch(dcx + i, dcy + j, 3, 2, 1);
        }
        put(buf, dcx + i, dcy + j, v);
      }
    }

    // 4) Flowing sinusoidal ribbon stroke across lower-right screen
    for (let x = 62; x <= 107; x++) {
      const ry = Math.round(92 + Math.sin((x - 62) * 0.17 + ph) * 4.2);
      put(buf, x, ry - 3, 1);
      put(buf, x, ry - 2, 2);
      put(buf, x, ry - 1, 2);
      put(buf, x, ry, 2);
      put(buf, x, ry + 1, tone(x, ry, 0.4));
      put(buf, x, ry + 2, 1);
    }

    // 5) Bottom graphic palette swatch bar (zero text!)
    roundBox(buf, 34, 100, 76, 9, 2, 1);
    for (let s = 0; s < 6; s++) {
      const sx = 37 + s * 12;
      roundBox(buf, sx, 102, 9, 5, 1, (x, y) => {
        if (s === 0) return 1;
        if (s === 1) return hatch(x, y, 2, 1, 1);
        if (s === 2) return tone(x, y, 0.45);
        if (s === 3) return hatch(x, y, 3, 1, 0);
        if (s === 4) return tone(x, y, 0.78);
        return 2;
      });
    }

    // Stylus tip hovering & gliding across screen
    const tx = 92 + Math.sin(ph) * 5.8;
    const tyTip = 77 + Math.cos(ph * 2) * 3.4;
    const bx = tx + 38;
    const by = tyTip - 48;

    // Animated ink-framed white ripple ring on screen under nib
    const ringR = 5 + ((Math.sin(ph * 2) * 0.5 + 0.5) * 6);
    for (let a = 0; a < Math.PI * 2; a += 0.16) {
      const rx = Math.round(tx + Math.cos(a) * ringR);
      const ry = Math.round(tyTip + Math.sin(a) * ringR * 0.7);
      if (rx >= 31 && rx <= 112 && ry >= 38 && ry <= 100) {
        put(buf, rx, ry, 1);
        put(buf, rx, ry - 1, 2);
      }
    }

    // Draw hero glossy white stylus pen in its own bold outlined layer
    commitLayer(g => {
      // flat rounded cylindrical barrel
      seg(g, tx + 8, tyTip - 10, bx, by, 6.2, (x, y, t, dx, dy) => {
        const side = dx * 0.76 + dy * 0.65;
        if (t > 0.78 && t < 0.85) return side < -0.5 ? 2 : hatch(x, y, 2, 1, 1); // metallic ring band
        if (side < -1.0) return 2;
        if (side < 2.2) return tone(x, y, 0.86 - (side + 1) * 0.16);
        return hatch(x, y, 3, 2, 0);
      });
      // end cap highlight
      disc(g, bx, by, 6.2, (x, y, dx, dy) => dx + dy < 0 ? 2 : tone(x, y, 0.45));
      // tapered nose cone
      seg(g, tx + 3, tyTip - 3.6, tx + 8.5, tyTip - 10.6, 3.6, (x, y, t, dx, dy) => {
        return dx + dy < 0 ? 2 : tone(x, y, 0.38);
      });
      // fine dark graphite nib
      seg(g, tx, tyTip, tx + 3.5, tyTip - 4.3, 1.8, 1);
      put(g, Math.round(tx), Math.round(tyTip), 2);
      // subtle side flat groove detail
      const mx = tx + 16, my = tyTip - 20;
      seg(g, mx, my, mx + 6.5, my - 8.2, 0.9, 1);
    }, 2);

    // Twinkling diamond sparkles near nib and stylus cap
    const sp1 = f % 24;
    if (sp1 < 10) {
      const r = [2, 3, 5, 6, 5, 4, 3, 2, 0, 0][sp1];
      spark(Math.round(tx) - 4, Math.round(tyTip) + 2, r);
    }
    const sp2 = (f + 12) % 24;
    if (sp2 < 8) {
      const r = [2, 3, 4, 4, 3, 2, 0, 0][sp2];
      spark(Math.round(bx) - 9, Math.round(by) + 2, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
})();
return dev_tablet_stylus_mono;
},
function(){
const dev_wireless_mouse_mono = (() => {
  // ワイヤレスマウス　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  const DISC_OFF = {};
  function getOff(r) {
    if (DISC_OFF[r]) return DISC_OFF[r];
    const o = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if ((dx || dy) && dx * dx + dy * dy <= r * r + 1) o.push(dy * N + dx);
    }
    return (DISC_OFF[r] = o);
  }
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) {
      arr[iy * N + ix] = v;
      if (ix < bx0) bx0 = ix;
      if (ix > bx1) bx1 = ix;
      if (iy < by0) by0 = iy;
      if (iy > by1) by1 = iy;
    }
  }
  function seg(arr, x0, y0, x1, y1, v, w) {
    const r = w ? w - 1 : 0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.5) put(arr, cx + dx, cy + dy, v);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn(tmp);
    if (bx1 < bx0) return;
    const e = edgePx === undefined ? 2 : edgePx;
    const off = e > 0 ? getOff(e) : null;
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const val = tmp[i];
        if (!val) continue;
        buf[i] = val;
        if (off && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - N] || !tmp[i + N])) {
          for (let k = 0; k < off.length; k++) {
            const ni = i + off[k];
            if (!tmp[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  const CX = 82, CY = 80;
  const ANG = 0.66; // nose points cleanly up-left toward wireless arcs
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  const RX = 57.5, RY = 44.5;
  function uvToXY(u, v) {
    const lx = u * RX, ly = v * RY;
    return [CX + lx * CA - ly * SA, CY + lx * SA + ly * CA];
  }
  const [WX, WY] = uvToXY(-0.48, 0);
  const [D1X, D1Y] = uvToXY(-0.10, -0.04);
  const [D2X, D2Y] = uvToXY(-0.10, 0.04);
  const [EMX, EMY] = uvToXY(0.45, 0);
  const [TB1A_X, TB1A_Y] = uvToXY(-0.22, 0.90);
  const [TB1B_X, TB1B_Y] = uvToXY(0.06, 0.90);
  const [TB2A_X, TB2A_Y] = uvToXY(0.14, 0.88);
  const [TB2B_X, TB2B_Y] = uvToXY(0.40, 0.82);

  function ergoProfile(u, v) {
    const wid = u < 0 ? 0.88 + 0.12 * (1 - u * u) : 0.94 + 0.10 * Math.sin(u * 1.35);
    const thumb = (u > -0.22 && u < 0.7 && v > 0) ? 0.08 * Math.sin((u + 0.22) * Math.PI / 0.92) : 0;
    const vv = (v - thumb) / wid;
    const d = u * u + vv * vv * 1.38;
    return { ok: d <= 1.0, d, vv };
  }

  // Bake dark rubberized skirt & thumb grip shelf once
  const skirtBase = new Uint8Array(TOTAL);
  {
    buf.fill(0);
    commitLayer(g => {
      for (let y = 18; y <= 145; y++) {
        for (let x = 14; x <= 146; x++) {
          const dx = x - CX, dy = y - (CY + 12);
          const u = (dx * CA + dy * SA) / (RX + 2);
          const v = (-dx * SA + dy * CA) / (RY + 2);
          const s = ergoProfile(u, v);
          if (!s.ok) continue;
          const z = Math.sqrt(Math.max(0, 1 - s.d));
          const lit = clamp(0.16 + 0.52 * (-0.35 * u - 0.5 * v + 0.55 * z), 0.08, 0.48);
          let c = b4(x, y) < lit ? 2 : 1;
          if (v > 0.4 && u > -0.35 && u < 0.65 && (x + y) % 5 === 0 && (x - y) % 3 === 0) c = 2;
          put(g, x, y, c);
        }
      }
      // silver forward/back thumb side buttons along lower-left flank
      seg(g, TB1A_X, TB1A_Y + 9, TB1B_X, TB1B_Y + 9, 2, 3);
      seg(g, TB1A_X, TB1A_Y + 11, TB1B_X, TB1B_Y + 11, 1, 2);
      seg(g, TB2A_X, TB2A_Y + 9, TB2B_X, TB2B_Y + 9, 2, 3);
      seg(g, TB2A_X, TB2A_Y + 11, TB2B_X, TB2B_Y + 11, 1, 2);
    }, 3);
    skirtBase.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(skirtBase);

    const beat = f % 24;
    const clickPulse = beat < 12 ? Math.max(0, Math.sin(beat * Math.PI / 12)) : 0;
    const rightFlash = f >= 24 && f < 34;
    const spin = (f % 16) * 0.5;

    // 2) Sculpted white ergonomic top shell with engraved curves & centered scroll wheel
    commitLayer(g => {
      for (let y = 14; y <= 140; y++) {
        for (let x = 14; x <= 146; x++) {
          const dx = x - CX, dy = y - CY;
          const u = (dx * CA + dy * SA) / RX;
          const v = (-dx * SA + dy * CA) / RY;
          const s = ergoProfile(u, v);
          if (!s.ok) continue;

          const z = Math.sqrt(Math.max(0, 1 - s.d));
          let lit = 0.36 + 0.85 * (-0.32 * u - 0.38 * v + 0.72 * z);
          let c = tone(x, y, clamp(lit, 0.22, 1.0));

          if (u > 0.32 && v > 0.15 && lit < 0.52) {
            c = hatch(x, y, 4, 1, 1) === 1 ? 1 : c;
          }

          // subtle specular halo reflected around scroll wheel
          const wx = u + 0.48;
          if (wx * wx * 9 + v * v * 20 < 2.1 && Math.abs(v) < 0.32 && u > -0.82 && u < -0.18) {
            if (b4(x, y) < 0.82) c = 2;
          }

          // crisp split button arc seam
          const arcU = -0.18 + v * v * 0.20;
          if (Math.abs(u - arcU) < 0.032) c = 1;
          else if (u < arcU && Math.abs(v) < 0.032) c = 1;

          // animated click highlight pulse on left button (lower-left half)
          if (u < arcU - 0.03 && v > 0.045 && clickPulse > 0.22) {
            if (s.d > 0.76) c = (x + y + f) % 4 < 2 ? 1 : 2;
            else c = 2;
          }
          // subtle alternate pulse on right button (upper-right half)
          if (u < arcU - 0.03 && v < -0.045 && rightFlash) {
            c = s.d > 0.78 ? 1 : 2;
          }

          // recessed dark slot housing scroll wheel (dead-center on axis!)
          if (u > -0.74 && u < -0.22 && Math.abs(v) < 0.175) {
            c = 1;
          }

          put(g, x, y, c);
        }
      }

      // minimalist crest emblem centered on palm rest
      const ex = Math.round(EMX), ey = Math.round(EMY);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (Math.abs(dx) + Math.abs(dy) === 3) put(g, ex + dx, ey + dy, 1);
          else if (Math.abs(dx) + Math.abs(dy) <= 1) put(g, ex + dx, ey + dy, 2);
        }
      }

      // DPI switch capsule directly behind button seam on center axis
      seg(g, D1X, D1Y, D2X, D2Y, 1, 4);
      seg(g, D1X, D1Y, D2X, D2Y, beat < 12 ? 2 : 1, 2);

      // spinning ribbed scroll wheel seated dead-center inside cavity!
      const wMinX = Math.floor(WX - 20), wMaxX = Math.ceil(WX + 20);
      const wMinY = Math.floor(WY - 20), wMaxY = Math.ceil(WY + 20);
      for (let y = wMinY; y <= wMaxY; y++) {
        for (let x = wMinX; x <= wMaxX; x++) {
          const dx = x - WX, dy = y - WY;
          const u = (dx * CA + dy * SA) / 14.5;
          const v = (-dx * SA + dy * CA) / 6.8;
          if (u * u + v * v > 1.0) continue;
          const groove = (((u * 4.5 + spin) % 1) + 1) % 1;
          let wc = 2;
          if (u * u + v * v > 0.78) wc = 1;
          else if (groove < 0.36) wc = 1;
          else if (groove < 0.56) wc = tone(x, y, 0.5);
          else wc = 2;
          put(g, x, y, wc);
        }
      }
    }, 3);

    // 3) Wireless radio wave arcs radiating from upper-left front nose (ink-framed white arcs!)
    const wp = (f % 24) / 24;
    commitLayer(g => {
      for (let w = 0; w < 2; w++) {
        const ph = (wp + w * 0.5) % 1;
        if (ph > 0.82) continue;
        const rr = 14 + ph * 16;
        for (let a = -0.68; a <= 0.44; a += 0.08) {
          const ax = 41 + Math.cos(a - 2.35) * rr;
          const ay = 44 + Math.sin(a - 2.35) * rr;
          if (ax >= 8 && ay >= 8) {
            put(g, ax, ay, 2);
            if (ph < 0.5) {
              put(g, ax + 1, ay, 2);
              put(g, ax, ay + 1, 2);
            }
          }
        }
      }
    }, 2);

    // Click starburst glint
    if (clickPulse > 0.25) {
      const r = clickPulse > 0.72 ? 6 : 4;
      spark(38, 45, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_wireless_mouse_mono;
},
function(){
const dev_gaming_headset_mono = (() => {
  // ヘッドセット　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function ellipse(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(arr, x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(arr, x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      disc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, (x, y, dx, dy) => typeof fn === "function" ? fn(x, y, t, dx, dy) : fn);
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }

  // Bake static headset chassis once
  const frameBase = new Uint8Array(TOTAL);
  {
    buf.fill(0);

    // 1) Inner plush headband cushion & silver sliding steel forks
    commitLayer(g => {
      for (let a = -Math.PI + 0.25; a <= -0.25; a += 0.03) {
        const cx = 78 + Math.cos(a) * 44;
        const cy = 76 + Math.sin(a) * 44;
        disc(g, cx, cy, 4.9, (x, y, dx, dy) => {
          if (dy > 1.2) return 1;
          return hatch(x, y, 4, 2, 1) === 1 ? 1 : tone(x, y, 0.55);
        });
      }
      // steel adjustment forks
      seg(g, 35, 55, 35, 72, 3.0, (x, y, t, dx) => dx < -0.5 ? 2 : tone(x, y, 0.42));
      seg(g, 121, 55, 121, 72, 3.0, (x, y, t, dx) => dx < -0.5 ? 2 : tone(x, y, 0.36));
      disc(g, 35, 72, 4.2, (x, y, dx, dy) => dx + dy < 0 ? 2 : 1);
      disc(g, 121, 72, 4.2, (x, y, dx, dy) => dx + dy < 0 ? 2 : 1);
    }, 2);

    // 2) Outer padded matte-black headband shell with crisp white crown specular
    commitLayer(g => {
      for (let a = -Math.PI + 0.14; a <= -0.14; a += 0.025) {
        const cx = 78 + Math.cos(a) * 47.5;
        const cy = 69 + Math.sin(a) * 46;
        const top = -Math.sin(a);
        disc(g, cx, cy, 7.2 + top * 1.4, (x, y, dx, dy) => {
          const lit = -dx * 0.2 - dy * 0.8 + top * 2.2;
          if (lit > 5.0 && a < -0.5 && a > -2.6) return 2;
          if (lit > 2.2) return tone(x, y, 0.48);
          if (lit > -1.0) return tone(x, y, 0.18);
          return 1;
        });
      }
      // crisp glossy twin white reflection stripes across crown
      for (let a = -2.32; a <= -0.82; a += 0.03) {
        put(g, 78 + Math.cos(a) * 53.2, 69 + Math.sin(a) * 51.2, 2);
        put(g, 78 + Math.cos(a) * 50.8, 69 + Math.sin(a) * 48.8, 2);
      }
      // side adjuster blocks
      ellipse(g, 34, 58, 7.5, 5.2, (x, y, u, v) => v < -0.25 ? 2 : v > 0.35 ? 1 : tone(x, y, 0.42));
      ellipse(g, 122, 58, 7.5, 5.2, (x, y, u, v) => v < -0.25 ? 2 : v > 0.35 ? 1 : tone(x, y, 0.36));
    }, 3);

    // 3) Plush leatherette inner earcup cushions with subtle pleats
    commitLayer(g => {
      ellipse(g, 52, 90, 12, 25.5, (x, y, u, v) => {
        if (Math.abs(v) > 0.86 || u > 0.32) return 1;
        if (u < -0.35 && Math.abs(v) < 0.65) return tone(x, y, 0.68);
        return hatch(x, y, 4, 2, 0) === 1 ? 1 : tone(x, y, 0.35);
      });
      ellipse(g, 104, 90, 12, 25.5, (x, y, u, v) => {
        if (Math.abs(v) > 0.86 || u < -0.32) return 1;
        if (u > 0.35 && Math.abs(v) < 0.65) return tone(x, y, 0.55);
        return hatch(x, y, 4, 2, 0) === 1 ? 1 : tone(x, y, 0.3);
      });
      // leather pleats
      for (let k = -15; k <= 15; k += 8) {
        seg(g, 55, 90 + k, 59, 90 + k, 0.9, 1);
        seg(g, 97, 90 + k, 101, 90 + k, 0.9, 1);
      }
    }, 2);

    // 4) Chunky outer earcup housings
    commitLayer(g => {
      ellipse(g, 38, 90, 14.5, 27, (x, y, u, v) => {
        const lit = -u * 0.65 - v * 0.45;
        if (lit > 0.62) return 2;
        if (lit > 0.1) return tone(x, y, 0.36);
        return b4(x, y) < 0.12 ? 2 : 1;
      });
      ellipse(g, 118, 90, 14.5, 27, (x, y, u, v) => {
        const lit = -u * 0.5 - v * 0.45;
        if (lit > 0.6) return 2;
        if (lit > 0.08) return tone(x, y, 0.32);
        return b4(x, y) < 0.1 ? 2 : 1;
      });
      // center metallic hub caps
      ellipse(g, 36, 90, 5.2, 10.5, (x, y, u, v) => u + v < -0.35 ? 2 : tone(x, y, 0.3));
      ellipse(g, 120, 90, 5.2, 10.5, (x, y, u, v) => u + v < -0.35 ? 2 : tone(x, y, 0.28));
      disc(g, 34, 85, 1.5, 2);
      disc(g, 118, 85, 1.5, 2);
    }, 3);

    // 5) Flexible boom microphone curving cleanly down from left earcup
    commitLayer(g => {
      let px = 39, py = 108;
      for (let i = 1; i <= 16; i++) {
        const t = i / 16;
        const nx = 39 + t * 33;
        const ny = 108 + Math.sin(t * Math.PI * 0.65) * 21.5;
        seg(g, px, py, nx, ny, 2.7, (x, y, st, dx, dy) => dy < -0.6 ? 2 : tone(x, y, 0.25));
        px = nx; py = ny;
      }
      disc(g, 39, 106, 4.5, (x, y, dx, dy) => dx + dy < -0.5 ? 2 : tone(x, y, 0.45));
      ellipse(g, 76, 128, 9.6, 6.2, (x, y, u, v) => {
        if (v < -0.45) return 2;
        return ((x + y) % 3 === 0) ? 1 : tone(x, y, 0.38);
      });
    }, 2);

    frameBase.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const pulse = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    buf.set(frameBase);

    // Animate glowing LED rings on both earcups + mic status dot
    const ringThick = pulse > 0.6 ? 2.2 : pulse > 0.3 ? 1.5 : 0.9;
    const drawLedRing = (cx, cy) => {
      for (let a = 0; a < Math.PI * 2; a += 0.04) {
        const rx = cx + Math.cos(a) * 8.2;
        const ry = cy + Math.sin(a) * 16.0;
        const show = pulse > 0.25 || ((Math.round(a * 6) & 1) === 0);
        disc(buf, rx, ry, ringThick, show ? 2 : 1);
      }
    };
    drawLedRing(36, 90);
    drawLedRing(120, 90);

    // Mic tip glowing indicator
    disc(buf, 82, 128, pulse > 0.5 ? 2.2 : 1.4, pulse > 0.2 ? 2 : 1);

    // Symmetrical animated sound wave arcs outside both earcups (ink-framed white arcs!)
    commitLayer(g => {
      for (let w = 0; w < 2; w++) {
        const ph = ((f / 24) + w * 0.5) % 1;
        const dist = 1.5 + ph * 6.0;
        const thick = ph < 0.45 ? 1.5 : 1.0;
        for (let a = -0.82; a <= 0.82; a += 0.08) {
          const lx = 22 - dist * Math.cos(a * 0.65);
          const rx = 134 + dist * Math.cos(a * 0.65);
          const y = 88 + Math.sin(a) * (16 + dist * 0.9);
          disc(g, lx, y, thick, 2);
          disc(g, rx, y, thick, 2);
        }
      }
    }, 2);

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_gaming_headset_mono;
},
function(){
const dev_sd_card_reader_mono = (() => {
  // SDカードリーダー　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function rect(arr, x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function seg(arr, x0, y0, x1, y1, v, w) {
    const r = w ? w - 1 : 0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.5) put(arr, cx + dx, cy + dy, v);
      }
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  const readerBase = new Uint8Array(TOTAL);
  {
    buf.fill(0);
    // 1) Braided USB cable stub and angled connector plug on right
    commitLayer(g => {
      seg(g, 118, 61, 130, 56, 1, 4);
      seg(g, 118, 60, 130, 55, 2, 2);
      poly(g, [[124, 52], [137, 46], [139, 58], [126, 64]], (x, y) => {
        if (y < 54) return 2;
        if (y > 59) return hatch(x, y, 3, 2, 1);
        return tone(x, y, 0.72);
      });
      rect(g, 130, 54, 2, 2, 1);
      rect(g, 133, 57, 2, 2, 1);
    }, 2);

    // 2) Sleek brushed-aluminum horizontal 3/4 card reader body
    commitLayer(g => {
      // right chamfered silver side wall
      poly(g, [[117, 49], [126, 56], [126, 89], [117, 96]], (x, y) => {
        if (y < 62) return hatch(x, y, 4, 1, 1);
        return hatch(x, y, 3, 2, 1);
      });
      // front vertical face
      poly(g, [[23, 62], [117, 62], [117, 96], [23, 96]], (x, y) => {
        if (y <= 64) return 2;
        if (y >= 93) return hatch(x, y, 2, 1, 1);
        if (y >= 89) return tone(x, y, 0.45);
        return tone(x, y, x < 68 ? 0.78 : 0.65);
      });
      // main dark recessed SD slot
      rect(g, 30, 72, 56, 12, 1);
      seg(g, 30, 84, 85, 84, 2, 1);
      // secondary microSD slot on right
      rect(g, 95, 76, 15, 7, 1);
      seg(g, 95, 83, 109, 83, 2, 1);

      // top brushed-aluminum parallelogram deck
      poly(g, [[37, 42], [125, 42], [117, 62], [23, 62]], (x, y) => {
        if (y <= 45) return 2;
        const brushed = ((x + y * 3) % 9 === 0);
        return brushed ? 1 : (y < 53 ? 2 : tone(x, y, 0.88));
      });
      // crisp top-front specular edge line
      seg(g, 24, 62, 116, 62, 2, 2);
      // LED recess housing on right top deck
      rect(g, 92, 49, 15, 7, 1);
    }, 3);
    readerBase.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(readerBase);

    let slide = 0;
    if (f < 12) slide = easeOutCubic(f / 12);
    else if (f < 30) slide = 1;
    else if (f < 42) slide = 1 - easeOutCubic((f - 30) / 12);

    const cardShift = Math.round(slide * 24);
    const ledOn = f >= 10 && f <= 31;
    const ledPeak = f >= 12 && f <= 22;

    // Brushed top deck sheen sweep while card is seated
    if (f >= 13 && f <= 27) {
      const sw = 34 + (f - 13) * 6.5;
      for (let y = 43; y <= 60; y++) {
        const sx = Math.round(sw + (y - 43) * 0.7);
        for (let d = 0; d < 6; d++) {
          const px = sx + d;
          if (px >= 34 && px <= 116 && !(px >= 91 && px <= 107 && y >= 48 && y <= 56)) {
            buf[y * N + px] = 2;
          }
        }
      }
    }

    // Status jewel LED on top deck
    if (ledOn) {
      rect(buf, 94, 51, 11, 3, 2);
      if (ledPeak) {
        put(buf, 99, 50, 2); put(buf, 100, 50, 2);
        put(buf, 99, 54, 2); put(buf, 100, 54, 2);
      }
    } else {
      rect(buf, 94, 51, 11, 3, (x, y) => tone(x, y, 0.25));
    }

    // Animated SD card gliding UP into front horizontal slot!
    const topY = 82 - cardShift;
    commitLayer(g => {
      for (let j = 0; j < 52; j++) {
        const py = topY + j;
        if (py < 76 || py > 134) continue;
        const slant = Math.round((py - 82) * -0.18);
        const w = 54;
        for (let i = 0; i < w; i++) {
          // clipped classic SD corner on upper-right edge
          if (i >= 44 && j < 10 && (i - 44) + (9 - j) > 9) continue;
          // tiny side write-protect lock notch
          if (i < 3 && j >= 28 && j <= 36) continue;

          const px = 31 + i + slant;
          let c = 1;
          if (j <= 5) {
            c = 1;
          } else if (i <= 2) {
            c = 2;
          } else if (i >= w - 3 || j >= 49) {
            c = hatch(px, py, 3, 2, 1);
          } else {
            c = tone(px, py, 0.36);
          }

          // contact pins peeking near top edge before entering slot
          if (j >= 2 && j <= 10 && i >= 7 && i <= 40) {
            c = (i % 6 < 2) ? 1 : (j % 2 === 0 ? 2 : tone(px, py, 0.65));
          }

          // clean graphic label band on front of card (zero text!)
          if (j >= 16 && j <= 42 && i >= 7 && i <= 45) {
            if (j <= 24) c = 2;
            else if (j <= 31) c = hatch(px, py, 4, 1, 0);
            else c = tone(px, py, 0.28);
            // geometric emblem stripe bar
            if (i >= 11 && i <= 24 && j >= 18 && j <= 21) c = 1;
            if (i >= 34 && i <= 37 && j >= 18 && j <= 39) c = 2;
          }

          // white write-protect lock switch tab
          if (i >= 3 && i <= 5 && j >= 28 && j <= 36) c = 2;

          put(g, px, py, c);
        }
      }
      // thick bottom bevel edge on exposed end of card
      const botY = topY + 52;
      if (botY <= 136) {
        const s = Math.round((botY - 82) * -0.18);
        for (let i = 0; i < 54; i++) put(g, 31 + i + s, botY, 1);
      }
    }, 2);

    // Re-draw crisp overhanging slot lip across top so SD card genuinely passes inside slot
    rect(buf, 30, 72, 56, 4, 1);
    seg(buf, 28, 70, 87, 70, 2, 2);

    // Star sparkle when card clicks in
    if (ledOn) {
      const r = f >= 12 && f <= 18 ? [2, 4, 6, 5, 4, 3, 2][f - 12]
        : (f >= 21 && f <= 26 ? [2, 3, 4, 3, 2, 0][f - 21] : 0);
      if (r >= 2) spark(100, 44, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_sd_card_reader_mono;
},
function(){
const dev_charging_dock_mono = (() => {
  // スマホ充電スタンド　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function rect(arr, x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function roundBox(arr, x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) put(arr, x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  const BOLT = [
    "......XX..",
    ".....XXX..",
    "....XXXX..",
    "...XXXX...",
    "..XXXXX...",
    ".XXXXXXXX.",
    ".XXXXXXXX.",
    "....XXXX..",
    "...XXXX...",
    "...XXX....",
    "..XXX.....",
    "..XX......"
  ];

  const dockStatic = new Uint8Array(TOTAL);
  {
    buf.fill(0);

    // 1) White charging cord curving cleanly behind dock right side
    commitLayer(g => {
      for (let i = 0; i <= 30; i++) {
        const x = 112 + i * 1.05;
        const y = 112 + Math.sin(i * 0.22) * 3.0 - (i > 20 ? (i - 20) * 1.6 : 0);
        put(g, x, y - 2, 2);
        put(g, x, y - 1, 2);
        put(g, x, y, tone(x, y, 0.72));
        put(g, x, y + 1, 1);
        put(g, x, y + 2, 1);
      }
    }, 2);

    // 2) Angled white charging dock backrest & pedestal base
    commitLayer(g => {
      // rear white angled support slab
      poly(g, [[61, 27], [105, 32], [119, 108], [86, 112]], (x, y) => {
        if (x < 78) return 2;
        if (x > 109) return hatch(x, y, 3, 1, 1);
        return tone(x, y, 0.88 - (y - 27) * 0.002);
      });
      // top thickness edge
      poly(g, [[61, 27], [105, 32], [101, 25], [58, 22]], 2);

      // wide rounded white pedestal deck
      poly(g, [[34, 103], [112, 103], [126, 126], [26, 126]], (x, y) => {
        if (y <= 107) return 2;
        return tone(x, y, 0.9 - (x - 26) * 0.0025);
      });
      // front thick beveled edge
      rect(g, 26, 126, 101, 9, (x, y) => {
        if (y === 126 || y === 127) return 2;
        if (y >= 133) return 1;
        return tone(x, y, 0.65);
      });
      // rubberized bottom anti-slip strip
      rect(g, 31, 135, 91, 3, 1);
      // phone cradle slot recess
      poly(g, [[36, 110], [105, 110], [110, 117], [34, 117]], (x, y) => hatch(x, y, 3, 1, 1));
    }, 3);

    // 3) Upright rounded dark smartphone seated on the dock
    commitLayer(g => {
      // metallic right side depth edge
      poly(g, [[96, 20], [103, 23], [100, 110], [93, 112]], (x, y) => hatch(x, y, 3, 1, 1));
      // dark smartphone body
      roundBox(g, 45, 18, 53, 94, 9, (x, y) => {
        if (y <= 20) return 2;
        if (x <= 47) return y < 65 ? 2 : tone(x, y, 0.55);
        if (x >= 94 || y >= 109) return 1;
        return b4(x, y) < 0.14 ? 2 : 1;
      });
      // side volume & power buttons
      rect(g, 99, 39, 3, 11, 2);
      rect(g, 99, 55, 3, 9, (x, y) => tone(x, y, 0.65));
      // speaker slit & front camera dot
      rect(g, 66, 23, 12, 2, 2);
      put(g, 62, 23, 2);
      // screen recess frame
      roundBox(g, 50, 28, 43, 76, 4, 1);
      // bottom home indicator bar
      rect(g, 66, 107, 12, 2, 2);
    }, 3);

    // 4) White front cradle lip holding phone bottom
    commitLayer(g => {
      poly(g, [[43, 105], [100, 105], [103, 117], [40, 117]], (x, y) => {
        if (y <= 107) return 2;
        if (y >= 114) return tone(x, y, 0.58);
        return tone(x, y, 0.88);
      });
      rect(g, 46, 105, 51, 2, (x, y) => tone(x, y, 0.55));
    }, 2);

    dockStatic.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const pulse = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    const ledGlow = Math.sin(f * Math.PI / 24) * 0.5 + 0.5;
    buf.set(dockStatic);

    // Deep dark phone screen background with soft pulsing core tone (x: 52..90, y: 30..101)
    roundBox(buf, 52, 30, 39, 72, 3, (x, y) => {
      const dist = Math.hypot((x - 71.5) / 18, (y - 64) / 28);
      if (dist < 0.5 + pulse * 0.12) return tone(x, y, 0.24 + pulse * 0.12);
      return 1;
    });

    // Subtle glass sheen sweeping diagonally across phone display
    const sw = (f % 48) * 1.9 - 22;
    for (let y = 30; y <= 101; y++) {
      const sx = Math.round(52 + sw - (y - 30) * 0.45);
      for (let d = 0; d < 4; d++) {
        const px = sx + d;
        if (px >= 52 && px <= 90 && b4(px, y) < 0.22) buf[y * N + px] = 2;
      }
    }

    // Expanding circular charging energy ring on screen
    const rr = 12 + pulse * 9;
    for (let a = 0; a < Math.PI * 2; a += 0.12) {
      const rx = Math.round(71 + Math.cos(a) * rr);
      const ry = Math.round(64 + Math.sin(a) * rr * 1.05);
      if (rx >= 54 && rx <= 88 && ry >= 33 && ry <= 94) {
        if (pulse > 0.35 || ((Math.round(a * 8) & 1) === 0)) put(buf, rx, ry, 2);
      }
    }

    // Rising charge bars near bottom of phone screen
    const bars = 1 + Math.floor(f / 12);
    for (let b = 0; b < 3; b++) {
      const by = 96 - b * 5;
      const lit = b < bars;
      rect(buf, 59, by, 25, 3, (x, y) => {
        if (lit) return 2;
        return ((x + y) & 1) === 0 ? 1 : tone(x, y, 0.2);
      });
    }

    // Rising energy spark pixels inside screen
    for (let s = 0; s < 3; s++) {
      const sy = 92 - ((f * 1.2 + s * 22) % 58);
      const sx = 57 + s * 13 + Math.round(Math.sin((f + s * 9) * 0.22) * 3);
      if (sy > 33 && sy < 90) {
        put(buf, sx, sy, 2);
        put(buf, sx + 1, sy, 2);
      }
    }

    // Crisp glowing white lightning bolt icon centered on screen!
    const scale = 2.6;
    const ox = 58, oy = 47;
    for (let j = 0; j < BOLT.length; j++) {
      for (let i = 0; i < BOLT[j].length; i++) {
        if (BOLT[j][i] !== "X") continue;
        const x0 = Math.round(ox + i * scale);
        const y0 = Math.round(oy + j * scale);
        const x1 = Math.round(ox + (i + 1) * scale);
        const y1 = Math.round(oy + (j + 1) * scale);
        for (let py = y0; py < y1; py++) {
          for (let px = x0; px < x1; px++) {
            const isRim = i >= 6 && j >= 6;
            put(buf, px, py, pulse > 0.35 || !isRim ? 2 : tone(px, py, 0.72));
          }
        }
      }
    }
    // ink shadow offset along right-bottom of bolt for razor-sharp pop
    for (let j = 0; j < BOLT.length; j++) {
      for (let i = 0; i < BOLT[j].length; i++) {
        if (BOLT[j][i] !== "X") continue;
        if (i + 1 >= BOLT[j].length || BOLT[j][i + 1] !== "X") {
          const x1 = Math.round(ox + (i + 1) * scale);
          const y0 = Math.round(oy + j * scale);
          put(buf, x1, y0, 1); put(buf, x1, y0 + 1, 1);
        }
      }
    }

    // Glowing front LED bar on pedestal base
    rect(buf, 58, 128, 36, 4, 1);
    if (ledGlow > 0.28) {
      const litW = ledGlow > 0.65 ? 32 : 20;
      const sx = Math.round(76 - litW / 2);
      rect(buf, sx, 129, litW, 2, 2);
      if (ledGlow > 0.72) {
        rect(buf, 68, 127, 16, 1, 2);
        rect(buf, 68, 132, 16, 1, 2);
      }
    } else {
      rect(buf, 64, 129, 24, 2, (x, y) => tone(x, y, 0.35));
    }

    // Twinkling sparkle near top-left of phone at peak charge pulse
    if (pulse > 0.72) {
      const r = pulse > 0.9 ? 6 : 4;
      spark(36, 36, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_charging_dock_mono;
},
function(){
const dev_wifi_router_mono = (() => {
  // Wi-Fiルーター　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function rect(arr, x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function seg(arr, x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      disc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, (x, y, dx, dy) => typeof fn === "function" ? fn(x, y, t, dx, dy) : fn);
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }

  const routerStatic = new Uint8Array(TOTAL);
  {
    buf.fill(0);

    // 1) Two tall matte-black hinged antennas with crisp white specular ridge
    const drawAntenna = (bx, by, tx, ty) => {
      commitLayer(g => {
        seg(g, bx, by, tx, ty, 5.2, (x, y, t, dx) => {
          if (t > 0.85) return dx < 0 ? 2 : tone(x, y, 0.32); // collar ring hint
          if (dx < -1.8) return 2;
          if (dx < 0.6) return tone(x, y, 0.36);
          return 1;
        });
        disc(g, tx, ty, 5.2, (x, y, dx, dy) => dx + dy < -1.2 ? 2 : dx + dy < 1.2 ? tone(x, y, 0.38) : 1);
        disc(g, bx, by, 7.0, (x, y, dx, dy) => (dx < -1 && dy < -1) ? 2 : tone(x, y, 0.28));
      }, 3);
    };
    drawAntenna(49, 77, 43, 36);
    drawAntenna(107, 77, 113, 36);

    // 2) Sleek white wireless router body in 3/4 view
    commitLayer(g => {
      // dark rubber feet
      rect(g, 27, 123, 14, 7, 1);
      rect(g, 115, 123, 14, 7, 1);

      // right tapered side panel (woodcut hatch shadow)
      poly(g, [[129, 74], [139, 97], [139, 124], [129, 124]], (x, y) => {
        if (y < 100) return tone(x, y, 0.72);
        return hatch(x, y, 3, 1, 1);
      });
      // left side bevel
      poly(g, [[27, 74], [17, 97], [17, 124], [27, 124]], (x, y) => {
        if (y < 100) return 2;
        return tone(x, y, 0.78);
      });

      // sloped crisp white top deck
      poly(g, [[27, 74], [129, 74], [139, 99], [17, 99]], (x, y) => {
        if (y <= 79) return 2;
        return tone(x, y, 0.94 - (x - 17) * 0.0012);
      });
      // front specular bevel edge line
      for (let x = 19; x <= 137; x++) {
        put(g, x, 99, 2);
        put(g, x, 100, 2);
      }

      // sculpted cooling vent slots across top deck
      for (let i = 0; i < 9; i++) {
        const vx = 36 + i * 9;
        rect(g, vx, 83, 4, 9, 1);
        put(g, vx, 92, 2);
        put(g, vx + 1, 92, 2);
      }

      // front rounded vertical panel
      poly(g, [[17, 101], [139, 101], [136, 124], [20, 124]], (x, y) => {
        if (y <= 103) return 2;
        if (y >= 121) return tone(x, y, 0.55);
        return tone(x, y, 0.86 - (x - 17) * 0.0015);
      });

      // recessed dark status LED visor band
      poly(g, [[28, 106], [128, 106], [126, 118], [30, 118]], (x, y) => {
        if (y === 106) return 1;
        if (y === 117) return 2;
        return b4(x, y) < 0.14 ? 2 : 1;
      });

      // minimal geometric signal dots between LEDs (no text)
      put(g, 61, 113, 2); put(g, 63, 111, 2);
      put(g, 92, 113, 2); put(g, 94, 111, 2);
    }, 3);

    routerStatic.set(buf);
  }

  const SEQ = [
    [2, 1, 0], [2, 2, 0], [1, 2, 1], [0, 2, 2],
    [0, 1, 2], [1, 0, 2], [2, 1, 1], [2, 2, 2]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(routerStatic);

    // Animated glossy diagonal sweep across white front panel (outside LED visor)
    const sw = (f % 48) * 3.4 - 18;
    for (let y = 101; y <= 123; y++) {
      if (y >= 106 && y <= 118) continue;
      const sx = Math.round(sw + (y - 101) * 0.8);
      for (let d = 0; d < 6; d++) {
        const px = sx + d;
        if (px >= 22 && px <= 134) buf[y * N + px] = 2;
      }
    }

    // Three alternating status LEDs on dark visor
    const st = SEQ[Math.floor(f / 6) % SEQ.length];
    const ledXs = [48, 78, 108];
    ledXs.forEach((lx, idx) => {
      const lv = st[idx];
      if (lv === 2) {
        // glowing bright LED + outer crisp halo
        rect(buf, lx - 5, 109, 10, 6, 2);
        put(buf, lx - 6, 111, 2); put(buf, lx - 6, 112, 2);
        put(buf, lx + 5, 111, 2); put(buf, lx + 5, 112, 2);
        put(buf, lx, 108, 2); put(buf, lx - 1, 108, 2);
        put(buf, lx, 115, 2); put(buf, lx - 1, 115, 2);
      } else if (lv === 1) {
        rect(buf, lx - 4, 110, 8, 4, (x, y) => tone(x, y, 0.72));
      } else {
        rect(buf, lx - 4, 110, 8, 4, (x, y) => ((x + y) & 1) === 0 ? 1 : tone(x, y, 0.25));
      }
    });

    // Tiny pulsing glow dots at antenna tips
    if (Math.sin(f * Math.PI / 12 + 43) > 0.1) disc(buf, 43, 34, 2.1, 2);
    if (Math.sin(f * Math.PI / 12 + 113) > 0.1) disc(buf, 113, 34, 2.1, 2);

    // Radiating radio wave arcs above both antenna tips (crisp ink-framed white arcs!)
    const drawWaves = (tx, ty, phaseOff) => {
      commitLayer(g => {
        for (let w = 0; w < 2; w++) {
          const ph = ((f / 24) + w * 0.5 + phaseOff) % 1;
          if (ph > 0.85) continue;
          const r = 9 + ph * 17;
          const thick = ph < 0.45 ? 1.8 : 1.1;
          for (let a = -0.92; a <= 0.92; a += 0.09) {
            const ax = tx + Math.sin(a) * r;
            const ay = ty - Math.cos(a) * r * 0.72;
            if (ax >= 8 && ax <= N - 9 && ay >= 8) disc(g, ax, ay, thick, 2);
          }
          if (r > 14) {
            for (const side of [-1, 1]) {
              for (let a = -0.35; a <= 0.45; a += 0.18) {
                const ax = tx + side * r * 0.96;
                const ay = ty + Math.sin(a) * r * 0.55;
                if (ax >= 8 && ax <= N - 9 && ay >= 8) disc(g, ax, ay, 1.1, 2);
              }
            }
          }
        }
      }, 2);
    };
    drawWaves(43, 35, 0);
    drawWaves(113, 35, 0.25);

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_wifi_router_mono;
},
function(){
const dev_mirrorless_camera_mono = (() => {
  // ミラーレスカメラ　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  const DISC_OFF = {};
  function getOff(r) {
    if (DISC_OFF[r]) return DISC_OFF[r];
    const o = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if ((dx || dy) && dx * dx + dy * dy <= r * r + 1) o.push(dy * N + dx);
    }
    return (DISC_OFF[r] = o);
  }
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) {
      arr[iy * N + ix] = v;
      if (ix < bx0) bx0 = ix;
      if (ix > bx1) bx1 = ix;
      if (iy < by0) by0 = iy;
      if (iy > by1) by1 = iy;
    }
  }
  function rect(arr, x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function roundBox(arr, x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) put(arr, x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn(tmp);
    if (bx1 < bx0) return;
    const e = edgePx === undefined ? 2 : edgePx;
    const off = e > 0 ? getOff(e) : null;
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const val = tmp[i];
        if (!val) continue;
        buf[i] = val;
        if (off && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - N] || !tmp[i + N])) {
          for (let k = 0; k < off.length; k++) {
            const ni = i + off[k];
            if (!tmp[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    const lampOn = f >= 14 && f <= 26 && (Math.floor(f / 3) % 2 === 0);
    const shutterDip = (f === 24 || f === 25) ? 3 : 0;

    // 1) Top dials, shutter button, EVF prism hump & side strap lugs
    commitLayer(g => {
      // side metallic strap lugs
      rect(g, 15, 65, 7, 12, (x, y) => y < 71 ? 2 : tone(x, y, 0.55));
      rect(g, 134, 65, 7, 12, (x, y) => y < 71 ? 2 : tone(x, y, 0.45));

      // ribbed metallic exposure dial (right top)
      rect(g, 105, 38, 21, 10, (x, y) => {
        if (y === 38) return 2;
        return ((x - 105) % 4 < 2) ? 2 : 1;
      });

      // glossy shutter button (left top) — dips slightly on frame 24-25!
      rect(g, 31, 41 + shutterDip, 17, 6, (x, y) => x < 39 ? 2 : tone(x, y, 0.45));
      roundBox(g, 31, 31 + shutterDip, 17, 12, 4, (x, y) => {
        if (y <= 34 + shutterDip && x <= 41) return 2;
        if (x >= 44 || y >= 40 + shutterDip) return 1;
        return tone(x, y, 0.55);
      });

      // classic EVF pentaprism hump centered on top
      for (let y = 29; y <= 50; y++) {
        const w = y < 36 ? 26 + (y - 29) * 4 : 52;
        const x0 = Math.round(78 - w / 2);
        for (let x = x0; x < x0 + w; x++) {
          let c = 1;
          if (y <= 33) c = 2;
          else if (y <= 41) c = x < 82 ? tone(x, y, 0.85) : tone(x, y, 0.62);
          else if (x < x0 + 6) c = tone(x, y, 0.5);
          else c = hatch(x, y, 3, 2, 1);
          put(g, x, y, c);
        }
      }
      // metallic hot-shoe bracket atop prism hump
      rect(g, 66, 26, 24, 5, 2);
      rect(g, 69, 28, 18, 2, 1);
    }, 3);

    // 2) Main retro-modern silver & matte-black leatherette camera body
    commitLayer(g => {
      // brushed silver top plate
      roundBox(g, 22, 45, 112, 19, 7, (x, y) => {
        if (y <= 48) return 2;
        if (y >= 61) return tone(x, y, 0.48);
        if ((x + y * 3) % 11 === 0) return 1;
        return tone(x, y, x < 82 ? 0.92 : 0.78);
      });

      // matte-black stippled leatherette lower chassis
      roundBox(g, 22, 60, 112, 63, 9, (x, y) => {
        if (x <= 25) return y < 105 ? 2 : tone(x, y, 0.5);
        if (x >= 130 || y >= 119) return 1;
        if (y <= 63) return 2;
        // classic camera leatherette pebble grain texture
        return (((x * 5 + y * 9) % 7 === 0) || ((x + y) % 5 === 0 && (x & 1) === 0)) ? 2 : 1;
      });

      // sculpted front grip (left side)
      roundBox(g, 22, 60, 26, 63, 7, (x, y) => {
        if (x <= 26) return 2;
        if (x >= 45) return 1;
        return hatch(x, y, 4, 2, 1) === 1 ? 1 : tone(x, y, 0.25);
      });
      // classic accent stripe on grip edge (white-and-hatched)
      rect(g, 41, 64, 4, 26, (x, y) => y < 68 ? 2 : hatch(x, y, 3, 1, 0));

      // brushed silver bottom baseplate
      roundBox(g, 22, 117, 112, 9, 4, (x, y) => {
        if (y === 117 || y === 118) return 2;
        if (y >= 124) return 1;
        return tone(x, y, 0.75);
      });

      // optical viewfinder rectangle on silver top plate
      rect(g, 108, 49, 14, 10, 1);
      rect(g, 110, 51, 10, 6, (x, y) => (x < 115 && y < 54) ? 2 : tone(x, y, 0.35));

      // self-timer / AF assist lamp jewel
      rect(g, 110, 66, 10, 10, 1);
      if (lampOn) {
        rect(g, 112, 68, 6, 6, 2);
      } else {
        rect(g, 112, 68, 6, 6, (x, y) => (x === 112 && y === 68) ? 2 : tone(x, y, 0.3));
      }

      // small lens release button dot
      disc(g, 50, 106, 3.6, (x, y, dx, dy) => dx + dy < 0 ? 2 : tone(x, y, 0.5));
    }, 3);

    // 3) Large protruding round glass lens barrel!
    const lx = 80, ly = 91;
    commitLayer(g => {
      // outer metallic mount flange
      disc(g, lx, ly, 36.5, (x, y, dx, dy) => {
        const l = -dx * 0.5 - dy * 0.6;
        if (l > 16) return 2;
        if (l > 2) return tone(x, y, 0.72);
        if (l > -12) return tone(x, y, 0.38);
        return 1;
      });
      // knurled matte-black focus barrel
      disc(g, lx, ly, 31.5, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (d > 26) {
          const ang = Math.atan2(dy, dx);
          const rib = Math.sin(ang * 28) > 0;
          if (dx + dy < -14) return rib ? 2 : tone(x, y, 0.35);
          return rib ? tone(x, y, 0.25) : 1;
        }
        return dx + dy < -10 ? tone(x, y, 0.42) : 1;
      });
      // crisp silver inner accent ring
      disc(g, lx, ly, 24.5, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (d > 21.5) return (-dx * 0.5 - dy * 0.6 > 0) ? 2 : tone(x, y, 0.48);
        return 1;
      });
      // deep curved glass lens element with crescent reflections
      disc(g, lx, ly, 20.2, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (d > 17.5 || d < 7.8) return 1;
        if (dx + dy < -10) return tone(x, y, 0.75);
        if (dx + dy < -2) return tone(x, y, 0.28);
        if (dx > 5 && dy > 5) return tone(x, y, 0.38);
        return 1;
      });
      // lower-right subtle internal coating reflection spot
      disc(g, lx + 8, ly + 8, 4.2, (x, y, dx, dy) => tone(x, y, 0.62));
      // primary glossy white curved reflection highlight (top-left)
      disc(g, lx - 9, ly - 9, 4.6, 2);
      disc(g, lx - 6, ly - 12, 2.8, 2);
      disc(g, lx - 12, ly - 6, 2.4, 2);
      // secondary inner glint dot
      disc(g, lx - 3, ly - 4, 1.8, 2);

      // animated sweeping glass glint across lens surface
      if (f >= 18 && f <= 36) {
        const sw = (f - 18) * 2.6 - 23;
        for (let dy = -16; dy <= 16; dy++) {
          for (let dx = -16; dx <= 16; dx++) {
            if (dx * dx + dy * dy <= 340 && Math.abs((dx - dy * 0.7) - sw) < 2.6) {
              put(g, lx + dx, ly + dy, 2);
            }
          }
        }
      }
    }, 3);

    // Crisp star sparkles at lens glint and AF assist lamp
    if (f >= 23 && f <= 31) {
      const r = [2, 3, 5, 6, 7, 6, 5, 3, 2][f - 23];
      spark(lx - 9, ly - 10, r);
    }
    if (lampOn) {
      spark(115, 71, 4);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_mirrorless_camera_mono;
},
function(){
const street_crosswalk_button_mono = (() => {
  // 横断押しボタン箱　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function rect(arr, x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function roundBox(arr, x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) put(arr, x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  const staticBase = new Uint8Array(TOTAL);
  {
    buf.fill(0);

    // 1) Brushed steel street pole mounted behind-right
    commitLayer(g => {
      for (let y = 16; y <= 140; y++) {
        for (let x = 96; x <= 118; x++) {
          if ((y === 16 || y === 140) && (x === 96 || x === 118)) continue;
          const u = (x - 107) / 11;
          let c = tone(x, y, 0.58 - u * 0.42);
          if (x >= 99 && x <= 104) c = 2;
          if (x >= 115) c = 1;
          if (y <= 18 || y >= 138) c = u < 0 ? 2 : hatch(x, y, 3, 1, 1);
          put(g, x, y, c);
        }
      }
      // top & bottom clamp bands
      for (const cy of [46, 102]) {
        rect(g, 88, cy, 34, 11, (x, y) => {
          if (y <= cy + 1) return 2;
          if (y >= cy + 9) return 1;
          return hatch(x, y, 4, 1, 0);
        });
        disc(g, 116, cy + 5, 2.2, 2);
      }
    }, 3);

    // 2) Chunky rounded crosswalk push-button box in 3/4 view
    commitLayer(g => {
      // right shaded depth wall
      poly(g, [[87, 27], [102, 32], [102, 120], [87, 126]], (x, y) => {
        if (y < 40) return tone(x, y, 0.65);
        return hatch(x, y, 3, 2, 1);
      });
      // main rounded yellow front housing (bright airy paper with stipple)
      roundBox(g, 33, 25, 61, 103, 9, (x, y) => {
        if (y <= 28 || x <= 36) return 2;
        if (y >= 123 || x >= 90) return hatch(x, y, 3, 1, 1);
        return tone(x, y, 0.9 - (x - 33) * 0.002);
      });
      // recessed front face plate rim
      roundBox(g, 38, 30, 51, 93, 6, 1);
      roundBox(g, 40, 32, 47, 89, 5, (x, y) => {
        if (y <= 34 || x <= 42) return 2;
        return tone(x, y, 0.92);
      });
      // corner bolt rivets
      for (const [rx, ry] of [[44, 37], [82, 37], [44, 115], [82, 115]]) {
        disc(g, rx, ry, 2.1, 1);
        put(g, rx - 1, ry - 1, 2);
      }
      // protective overhang hood above indicator lamp
      poly(g, [[40, 39], [87, 39], [90, 46], [37, 46]], (x, y) => {
        if (y <= 41) return 2;
        return hatch(x, y, 3, 1, 1);
      });
      rect(g, 40, 46, 47, 3, 1);

      // dark divider rib separating indicator lamp and button
      rect(g, 42, 78, 43, 2, 1);
      rect(g, 42, 80, 43, 2, 2);
    }, 3);

    staticBase.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(staticBase);

    let press = 0;
    if (f >= 11 && f < 15) press = (f - 11) / 4;
    else if (f >= 15 && f < 35) press = 1;
    else if (f >= 35 && f < 41) press = 1 - (f - 35) / 6;
    const pressPx = Math.round(press * 4);
    const lit = f >= 14 && f <= 35;

    // Top indicator lamp display box (x: 42..85, y: 48..76)
    roundBox(buf, 42, 48, 43, 29, 4, 1);
    if (lit) {
      // Bright glowing lamp with radiating crisp contrast frame!
      roundBox(buf, 45, 51, 37, 23, 2, 2);
      // stylized geometric waiting bars inside lit panel (zero text!)
      roundBox(buf, 50, 58, 27, 9, 2, 1);
      rect(buf, 53, 61, 6, 3, 2);
      rect(buf, 61, 61, 6, 3, 2);
      rect(buf, 69, 61, 5, 3, 2);
      // outer crisp light-glow ticks
      for (const tx of [53, 63, 73]) {
        put(buf, tx, 49, 2); put(buf, tx + 1, 49, 2);
        put(buf, tx, 75, 2); put(buf, tx + 1, 75, 2);
      }
    } else {
      // Dark unlit glass pane with diagonal reflection glint
      roundBox(buf, 45, 51, 37, 23, 2, (x, y) => {
        if ((x - 45) + (y - 51) >= 4 && (x - 45) + (y - 51) <= 8) return 2;
        return b4(x, y) < 0.14 ? 2 : 1;
      });
      rect(buf, 53, 61, 6, 3, (x, y) => tone(x, y, 0.35));
      rect(buf, 61, 61, 6, 3, (x, y) => tone(x, y, 0.35));
      rect(buf, 69, 61, 5, 3, (x, y) => tone(x, y, 0.35));
    }

    // Tactile big round push-button socket & movable cap
    const bx = 63.5, by = 100;
    disc(buf, bx, by, 17.6, (x, y, dx, dy) => {
      const d = Math.hypot(dx, dy);
      if (d > 14.5) return dx + dy < -5 ? tone(x, y, 0.35) : (dx + dy > 5 ? 2 : 1);
      return 1;
    });
    if (pressPx < 4) {
      disc(buf, bx + 2.5, by + 3.2, 13.5, 1);
    }
    const px = bx + pressPx * 0.7;
    const py = by + pressPx * 1.1;
    disc(buf, px, py, 12.6, (x, y, dx, dy) => {
      const d = Math.hypot(dx, dy);
      if (d > 10.2) return dx + dy < 0 ? 2 : tone(x, y, 0.45);
      const l = 0.25 + 0.78 * (-dx / 12 * 0.55 - dy / 12 * 0.55 + Math.sqrt(Math.max(0, 1 - (d / 12.6) ** 2)) * 0.65);
      return press > 0.6 ? tone(x, y, l + 0.14) : tone(x, y, l);
    });
    // glossy dome highlight crescent
    disc(buf, px - 4, py - 4, 2.8, 2);
    put(buf, px - 6, py - 2, 2);

    // Push ripple & lamp sparkle bursts
    if (f >= 12 && f <= 18) {
      const r = [2, 3, 5, 6, 5, 3, 2][f - 12];
      spark(44, 92, r);
    }
    if (lit) {
      const sp = (f - 14) % 12;
      if (sp < 8) {
        const r = [2, 3, 5, 6, 5, 3, 2, 0][sp];
        if (r >= 2) spark(85, 42, r);
      }
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_crosswalk_button_mono;
},
function(){
const street_postbox_red_mono = (() => {
  // 赤い郵便ポスト　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function rect(arr, x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  const CX = 80;
  const staticPostbox = new Uint8Array(TOTAL);
  {
    buf.fill(0);

    // 1) Chamfered dark stone plinth base
    commitLayer(g => {
      for (let y = 120; y <= 137; y++) {
        const rx = y < 127 ? 45 : 48;
        const cy = y < 127 ? 125 : 130;
        for (let x = CX - rx; x <= CX + rx; x++) {
          const u = (x - CX) / rx;
          if (Math.abs(u) > 1) continue;
          const rimY = cy + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 8);
          if (y <= rimY) {
            let c = hatch(x, y, 3, 2, 1);
            if (y <= 122) c = u < 0 ? 2 : tone(x, y, 0.52);
            else if (u < -0.45) c = tone(x, y, 0.42);
            else if (u > 0.45) c = 1;
            put(g, x, y, c);
          }
        }
      }
    }, 3);

    // 2) Iconic round red pillar postbox rendered as engraved lacquered cylinder
    commitLayer(g => {
      // flared lower skirt ring
      for (let y = 111; y <= 126; y++) {
        const rx = 38 + (y - 111) * 0.65;
        for (let x = Math.ceil(CX - rx); x <= Math.floor(CX + rx); x++) {
          const u = (x - CX) / rx;
          const bend = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 5.8);
          if (y > 121 + bend) continue;
          const l = clamp(0.5 - u * 0.48 + (y <= 113 ? 0.25 : -0.06), 0.1, 0.9);
          put(g, x, y, tone(x, y, l));
        }
      }

      // main upright cylindrical trunk (y: 49..117)
      for (let y = 49; y <= 117; y++) {
        const rx = 35;
        for (let x = Math.ceil(CX - rx); x <= Math.floor(CX + rx); x++) {
          const u = (x - CX) / rx;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          const curveY = y - 49 + Math.round(z * 5);

          // crisp white waist band with stylized postal-mark double-bar emblem!
          const bandTop = 79 + Math.round(z * 3.2);
          const bandBot = 95 + Math.round(z * 3.2);
          if (y >= bandTop && y <= bandBot) {
            const by = y - bandTop;
            let c = u < 0.3 ? 2 : tone(x, y, 0.72);
            if (by === 0 || by === 1 || by === 15 || by === 16) c = 1;
            // bold dark postal-mark glyph (two horizontal bars + stem, zero text)
            if ((by === 3 || by === 4 || by === 7 || by === 8) && Math.abs(u) < 0.34) c = 1;
            if (by >= 8 && by <= 13 && Math.abs(u) < 0.085) c = 1;
            put(g, x, y, c);
            continue;
          }

          // lacquered cylindrical body shading with cast overhang shadow under lid
          let l = 0.22 + 0.68 * Math.max(0, -0.52 * u + 0.74 * z);
          if (curveY < 8) l -= 0.36;
          if (y >= 113) l -= 0.16;
          let c = tone(x, y, clamp(l, 0.08, 0.86));
          // woodcut shading strokes on right shadow flank
          if (u > 0.45 && curveY > 9 && (y % 4 === 0)) c = 1;
          // bold vertical glossy white specular stripe down left-front curve
          if (u > -0.58 && u < -0.44 && curveY > 8 && y < 111) c = 2;
          put(g, x, y, c);
        }
      }

      // Twin recessed mail slots with raised rain hoods
      for (const sx of [60, 85]) {
        rect(g, sx, 62, 18, 9, 1);
        rect(g, sx - 2, 58, 22, 4, (x, y) => y <= 59 ? 2 : tone(x, y, 0.62));
        rect(g, sx, 71, 18, 2, 2);
      }

      // Lower service door panel outline & brass keyhole dot
      rect(g, 66, 101, 28, 12, 1);
      rect(g, 68, 103, 24, 8, (x, y) => tone(x, y, 0.45));
      rect(g, 85, 106, 4, 3, 2);
      put(g, 87, 107, 1);

      // Plump glossy domed top lid overhanging the trunk
      for (let y = 17; y <= 53; y++) {
        const v = (y - 46) / 29;
        const wFactor = y <= 46 ? Math.sqrt(Math.max(0, 1 - v * v)) : 1.0 - (y - 46) * 0.04;
        const rx = 40.5 * wFactor;
        if (rx < 1) continue;
        for (let x = Math.ceil(CX - rx); x <= Math.floor(CX + rx); x++) {
          const u = (x - CX) / 40.5;
          const z = Math.sqrt(Math.max(0, 1 - u * u - Math.min(1, v * v)));
          let l = 0.22 + 0.85 * Math.max(0, -0.46 * u - 0.52 * v + 0.72 * z);
          if (y >= 49) l = -0.35 * u + 0.48;
          let c = tone(x, y, clamp(l, 0.08, 0.96));
          // bright oval lacquer highlight on upper-left dome
          if (y >= 26 && y <= 34 && u > -0.58 && u < -0.22) {
            c = 2;
          }
          put(g, x, y, c);
        }
      }
      // cute top finial bump
      rect(g, CX - 5, 16, 10, 4, (x) => x < CX ? 2 : tone(x, 16, 0.55));
    }, 3);

    staticPostbox.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(staticPostbox);

    // Subtle animated flap glint inside left mail slot
    const glint = (f >= 18 && f <= 28) || (f >= 38 && f <= 44);
    rect(buf, 62, 65, 14, 2, glint ? 2 : 1);

    // Cute tiny white envelope bobbing & sliding right into the left mail slot!
    if (f < 28 || f >= 38) {
      let ex = 30, ey = 58, enter = 0;
      if (f < 15) {
        ex = 22 + Math.sin(f * Math.PI / 7) * 3.2;
        ey = 57 + Math.sin(f * Math.PI / 5) * 4.0;
      } else if (f < 28) {
        const t = (f - 15) / 13;
        enter = t;
        ex = 22 + t * 38;
        ey = 57 + t * 6.5;
      } else {
        const t = (f - 38) / 10;
        ex = 14 + t * 8;
        ey = 52 + t * 5 + Math.sin(t * Math.PI) * -4.5;
      }
      const iw = Math.round(24 * (1 - enter * 0.55));
      const ih = Math.round(16 * (1 - enter * 0.25));
      if (iw >= 6) {
        commitLayer(g => {
          const x0 = Math.round(ex);
          const y0 = Math.round(ey);
          for (let j = 0; j < ih; j++) {
            for (let i = 0; i < iw; i++) {
              const px = x0 + i;
              const py = y0 + j;
              if (enter > 0.25 && px >= 62) continue; // cleanly enters left mail slot!
              let c = 2;
              if (j >= ih - 2 || i >= iw - 2) c = tone(px, py, 0.65);
              // diagonal envelope flap crease
              if (Math.abs(j - Math.min(i, iw - 1 - i) * 0.68) < 1.1 && j <= ih * 0.56) {
                c = 1;
              }
              put(g, px, py, c);
            }
          }
          // tiny ink wax seal dot in center
          if (enter < 0.45) {
            const sx = x0 + Math.floor(iw / 2);
            const sy = y0 + Math.floor(ih / 2);
            rect(g, sx - 1, sy - 1, 3, 3, 1);
          }
        }, 2);
      }
    }

    // Sparkles around mail slot & dome
    if (f >= 23 && f <= 35) {
      const r = [2, 3, 5, 6, 5, 3, 2, 3, 4, 3, 2, 0, 0][f - 23];
      if (r >= 2) spark(67, 58, r);
    }
    const sp2 = (f + 24) % 48;
    if (sp2 < 8) {
      const r = [2, 3, 5, 4, 3, 2, 0, 0][sp2];
      if (r >= 2) spark(50, 29, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_postbox_red_mono;
}
]);
