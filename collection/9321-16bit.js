window.pixelBatch("9321-16bit",[
function(){
const dev_laptop_open_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    A0: "#3e465c", A1: "#63708a", A2: "#95a2b8", A3: "#c5d0df", A4: "#e6edf6", A5: "#f9fbff",
    B0: "#1c2030", B1: "#2a3147", B2: "#3d4661",
    D0: "#17203d", D1: "#223057", D2: "#2e4273", D3: "#3d5894",
    C0: "#1f7a6d", C1: "#34b898", C2: "#7ff0c8",
    R0: "#9e2d48", R1: "#e64f68", R2: "#ff9bb0",
    Y0: "#b87416", Y1: "#f5b82e", Y2: "#ffe87a",
    S0: "#245ea8", S1: "#4aa3f5", S2: "#a8e0ff",
    P0: "#5d3596", P1: "#9d63e0", P2: "#dab8ff",
    G0: "#232636", G1: "#383d54", G2: "#505773", G3: "#7c86a6",
    L0: "#1f6b3a", L1: "#52e07c", L2: "#d4ffe0",
    W: "#fffefd"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function rbox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r && (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i >= w - r && j < r && (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i < r && j >= h - r && (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (i >= w - r && j >= h - r && (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      dot(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), c);
    }
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r + 0.25) {
          dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
        }
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) {
          buf[idx] = tmp[idx];
        } else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) {
          buf[idx] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  function drawScene(f) {
    const P = 48;
    const t = f / P * Math.PI * 2;

    // 1. Lower aluminum chassis front skirt and angled deck
    layer(() => {
      // Base bottom shadow edge
      poly([[5, 53], [62, 53], [60, 57], [7, 57]], (x, y) => {
        if (y === 56) return C.A0;
        if (x < 12) return C.A2;
        if (x > 55) return C.A0;
        return C.A1;
      });
      // Center thumb notch
      box(29, 53, 9, 2, C.B1);
      box(30, 53, 7, 1, C.B0);
      // Tiny front side ports/feet details
      box(9, 54, 3, 2, C.A0);
      box(55, 54, 3, 2, C.A0);

      // Sloped keyboard deck
      poly([[11, 41], [56, 41], [62, 53], [5, 53]], (x, y) => {
        if (y === 41) return C.A1;
        if (y === 52) return C.A5;
        const gx = (x - 5) / 57;
        const gy = (y - 41) / 12;
        if (gx < 0.25 && gy < 0.65) return C.A4;
        if (gx > 0.8) return C.A2;
        return gy < 0.2 ? C.A2 : C.A3;
      });

      // Slight metallic specular diagonal on deck
      const dWave = (f % 48) * 1.4 - 6;
      for (let y = 42; y <= 51; y++) {
        const sx = Math.round(dWave + (y - 42) * 0.9);
        if (sx >= 9 && sx <= 58) dot(sx, y, C.A4);
      }

      // Keyboard recessed well
      poly([[13, 42], [54, 42], [57, 48], [10, 48]], C.B0);

      // 3 rows of perspective chiclet keys + spacebar row
      const shineX = 11 + ((f % 48) / 48) * 52;
      const rows = [
        { y: 42, h: 1, xL: 14, xR: 53, n: 10 },
        { y: 44, h: 1, xL: 13, xR: 54, n: 10 },
        { y: 46, h: 2, xL: 11, xR: 56, n: 7 }
      ];
      rows.forEach((rw, rIdx) => {
        const span = rw.xR - rw.xL;
        for (let k = 0; k < rw.n; k++) {
          let kx0 = Math.round(rw.xL + k * span / rw.n);
          let kx1 = Math.round(rw.xL + (k + 1) * span / rw.n) - 1;
          if (rIdx === 2 && k === 3) {
            kx0 -= 1; kx1 += 1;
          }
          const near = Math.abs((kx0 + kx1) * 0.5 - shineX);
          const lit = near < 4.5 && ((k + rIdx + Math.floor(f / 6)) % 2 === 0);
          for (let yy = 0; yy < rw.h; yy++) {
            for (let xx = kx0; xx <= kx1; xx++) {
              if (yy === 0 && (xx === kx0 || xx === kx1)) {
                dot(xx, rw.y + yy, lit ? C.A4 : C.G2);
              } else {
                dot(xx, rw.y + yy, near < 2.5 ? C.S2 : lit ? C.G3 : yy === 0 ? C.G2 : C.G1);
              }
            }
          }
        }
      });

      // Trackpad
      poly([[27, 49], [40, 49], [41, 52], [26, 52]], (x, y) => {
        if (y === 49 || x === 27 || x === 40) return C.A1;
        return y === 50 && x < 34 ? C.A3 : C.A2;
      });
      dot(29, 50, C.A4);
      dot(30, 50, C.A4);
    });

    // 2. Outer aluminum lid shell
    layer(() => {
      rbox(10, 10, 48, 32, 3, (x, y) => {
        if (y === 10) return C.A5;
        if (y === 11) return C.A4;
        if (x <= 11) return C.A4;
        if (x >= 56) return C.A1;
        if (y >= 40) return C.A0;
        return C.A3;
      });
      // Hinge bar connecting lid and base
      box(14, 40, 40, 2, C.B1);
      box(15, 40, 38, 1, C.B2);
      // Dark inner display bezel
      rbox(12, 12, 44, 27, 2, (x, y) => (y === 12 || x === 12) ? C.B0 : C.B1);
      // Tiny webcam + pulsing green active LED
      dot(33, 13, C.B0);
      dot(34, 13, C.B0);
      dot(35, 13, (f % 24 < 18) ? C.L1 : C.L0);
    });

    // 3. Vibrant dashboard screen (no text)
    const sx = 14, sy = 15, sw = 40, sh = 22;
    for (let j = 0; j < sh; j++) {
      for (let i = 0; i < sw; i++) {
        // Subtle vertical gradient + fine scan-grid lines
        let col = j < 7 ? C.D2 : j < 15 ? C.D1 : C.D0;
        if (j === 4) col = C.D3;
        if ((j === 9 || j === 14 || j === 19) && i >= 3 && i <= 26) col = C.D3;
        if (i === 28 && j >= 5 && j <= 20) col = C.D2;
        dot(sx + i, sy + j, col);
      }
    }
    // Top minimal app header dots (no text)
    dot(sx + 2, sy + 2, C.R1);
    dot(sx + 4, sy + 2, C.Y1);
    dot(sx + 6, sy + 2, C.C1);
    box(sx + 10, sy + 2, 11, 1, C.D3);
    box(sx + 31, sy + 2, 6, 1, C.S1);

    // Colorful animated vertical bar chart (left area)
    const bars = [
      { x: sx + 3, w: 3, base: 7, amp: 2.5, ph: 0.0, c0: C.R0, c1: C.R1, c2: C.R2 },
      { x: sx + 8, w: 3, base: 11, amp: 2.5, ph: 1.2, c0: C.Y0, c1: C.Y1, c2: C.Y2 },
      { x: sx + 13, w: 3, base: 9, amp: 3.0, ph: 2.3, c0: C.C0, c1: C.C1, c2: C.C2 },
      { x: sx + 18, w: 3, base: 13, amp: 2.2, ph: 3.6, c0: C.S0, c1: C.S1, c2: C.S2 },
      { x: sx + 23, w: 3, base: 10, amp: 2.8, ph: 4.8, c0: C.P0, c1: C.P1, c2: C.P2 }
    ];
    const barPts = [];
    for (const b of bars) {
      const h = Math.max(4, Math.min(14, Math.round(b.base + Math.sin(t + b.ph) * b.amp)));
      const topY = sy + 20 - h;
      barPts.push([b.x + 1, topY - 1]);
      for (let yy = topY; yy < sy + 20; yy++) {
        dot(b.x, yy, yy === topY ? b.c2 : b.c1);
        dot(b.x + 1, yy, yy === topY ? b.c2 : b.c1);
        dot(b.x + 2, yy, yy === topY ? b.c1 : b.c0);
      }
    }
    // Thin white sparkline curve floating across bars with moving dot
    for (let i = 1; i < barPts.length; i++) {
      seg(barPts[i - 1][0], Math.max(sy + 5, barPts[i - 1][1] - 1), barPts[i][0], Math.max(sy + 5, barPts[i][1] - 1), C.W);
    }
    const markerIdx = f / P * (barPts.length - 1);
    const mi0 = Math.floor(markerIdx);
    const mi1 = Math.min(barPts.length - 1, mi0 + 1);
    const mf = markerIdx - mi0;
    const mx = Math.round(barPts[mi0][0] + (barPts[mi1][0] - barPts[mi0][0]) * mf);
    const my = Math.max(sy + 5, Math.round(barPts[mi0][1] + (barPts[mi1][1] - barPts[mi0][1]) * mf) - 1);
    dot(mx, my, C.Y2);
    dot(mx - 1, my, C.Y1); dot(mx + 1, my, C.Y1);
    dot(mx, my - 1, C.Y1); dot(mx, my + 1, C.Y1);

    // Right side mini donut chart (no text)
    const cx = sx + 34, cy = sy + 11;
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 >= 4 && d2 <= 17) {
          const ang = (Math.atan2(dy, dx) + Math.PI * 2 + t) % (Math.PI * 2);
          let col = C.S1;
          if (ang < 1.6) col = C.C1;
          else if (ang < 3.1) col = C.Y1;
          else if (ang < 4.5) col = C.R1;
          else col = C.S1;
          dot(cx + dx, cy + dy, col);
        } else if (d2 < 4) {
          dot(cx + dx, cy + dy, C.D1);
        }
      }
    }
    // Two mini status pill bars under donut
    box(sx + 30, sy + 17, 7, 1, C.C1);
    box(sx + 30, sy + 19, 5, 1, C.Y1);
    dot(sx + 38, sy + 17, C.C2);
    dot(sx + 38, sy + 19, C.Y2);

    // Diagonal glossy reflection band gliding smoothly across screen
    const band = (f % 48) * 1.45 - 8;
    for (let j = 0; j < sh; j++) {
      for (let w = 0; w < 3; w++) {
        const gx = sx + Math.round(band - j * 0.65) + w;
        if (gx >= sx && gx < sx + sw) {
          const idx = (sy + j) * S + gx;
          if (buf[idx] === C.D0 || buf[idx] === C.D1 || buf[idx] === C.D2) {
            buf[idx] = w === 1 ? C.S1 : C.D3;
          }
        }
      }
    }

    // Sparkles on screen lid & keyboard corner
    const sp1 = f % 24;
    if (sp1 >= 4 && sp1 <= 11) {
      cross(52, 13, [0, 1, 2, 3, 2, 1, 0, 0][sp1 - 4], C.Y2);
    }
    const sp2 = (f + 16) % 36;
    if (sp2 >= 0 && sp2 <= 6) {
      cross(11, 50, [0, 1, 2, 2, 1, 0, 0][sp2], C.S2);
    }
    // Crisp dark screen edge reinforcement
    for (let i = 0; i < sw; i++) {
      dot(sx + i, sy - 1, C.B0);
      dot(sx + i, sy + sh, C.B2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_laptop_open_16bit;
},
function(){
const dev_smartphone_blue_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    B0: "#122b66", B1: "#1d499e", B2: "#2e73d6", B3: "#5ea3ff", B4: "#a8d2ff", B5: "#e0f1ff",
    N0: "#151a2e", N1: "#212947", N2: "#303d66",
    G0: "#1a2852", G1: "#233d7a", G2: "#2f57ab", G3: "#487fd6", G4: "#76b2f5",
    R0: "#9e243e", R1: "#e8485c", R2: "#ff9eae",
    O0: "#a84a14", O1: "#f5852a", O2: "#ffd17a",
    Y0: "#a8780f", Y1: "#ffd02e", Y2: "#fff29e",
    E0: "#166b43", E1: "#2ecc71", E2: "#99f7be",
    C0: "#166e8f", C1: "#33b8e8", C2: "#a8ecff",
    P0: "#6a2e8c", P1: "#b25ce0", P2: "#e8b8ff",
    M0: "#9e286b", M1: "#ed5ea7", M2: "#ffb8da",
    S0: "#586885", S1: "#8d9eb8", S2: "#d2deee",
    W: "#fffefd"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function rbox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r && (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i >= w - r && j < r && (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i < r && j >= h - r && (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (i >= w - r && j >= h - r && (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  function drawMiniIcon(x, y, type, cols) {
    const [d, m, l] = cols;
    rbox(x, y, 7, 7, 1.5, (px, py) => {
      if (py === y) return l;
      if (py === y + 6 || px === x + 6) return d;
      return m;
    });
    if (type === 0) { // Heart
      box(x + 2, y + 2, 1, 2, C.W); box(x + 4, y + 2, 1, 2, C.W);
      box(x + 2, y + 3, 3, 1, C.W); dot(x + 3, y + 4, C.W);
    } else if (type === 1) { // Cloud
      box(x + 2, y + 3, 3, 2, C.W); dot(x + 3, y + 2, C.W); dot(x + 1, y + 4, C.W); dot(x + 5, y + 4, C.W);
    } else if (type === 2) { // Note
      box(x + 2, y + 2, 3, 1, C.W); box(x + 2, y + 3, 1, 2, C.W); box(x + 4, y + 3, 1, 2, C.W);
      dot(x + 1, y + 4, C.W); dot(x + 3, y + 4, C.W);
    } else if (type === 3) { // Star
      dot(x + 3, y + 1, C.W); box(x + 1, y + 3, 5, 1, C.W); box(x + 2, y + 2, 3, 3, C.W);
      dot(x + 2, y + 5, C.W); dot(x + 4, y + 5, C.W); dot(x + 3, y + 4, m);
    } else if (type === 4) { // Mail
      box(x + 1, y + 2, 5, 3, C.W); dot(x + 2, y + 2, m); dot(x + 4, y + 2, m); dot(x + 3, y + 3, m);
    } else if (type === 5) { // Camera
      box(x + 1, y + 2, 5, 3, C.W); dot(x + 2, y + 1, C.W); box(x + 3, y + 3, 1, 1, d);
    } else if (type === 6) { // Pin
      box(x + 2, y + 1, 3, 3, C.W); dot(x + 3, y + 4, C.W); dot(x + 3, y + 2, m);
    } else if (type === 7) { // Sun
      box(x + 2, y + 2, 3, 3, C.W); dot(x + 3, y + 1, C.W); dot(x + 3, y + 5, C.W);
      dot(x + 1, y + 3, C.W); dot(x + 5, y + 3, C.W);
    } else if (type === 8) { // Gear
      box(x + 2, y + 2, 3, 3, C.W); dot(x + 3, y + 3, d);
      dot(x + 3, y + 1, C.W); dot(x + 3, y + 5, C.W); dot(x + 1, y + 3, C.W); dot(x + 5, y + 3, C.W);
    } else if (type === 9) { // Chat bubble
      box(x + 1, y + 2, 5, 3, C.W); dot(x + 2, y + 5, C.W);
    } else if (type === 10) { // Phone handset
      box(x + 2, y + 2, 1, 3, C.W); box(x + 3, y + 4, 2, 1, C.W);
    } else { // Gallery peaks
      box(x + 1, y + 4, 5, 1, C.W); dot(x + 2, y + 3, C.W); dot(x + 4, y + 2, C.W); dot(x + 5, y + 3, C.W);
    }
  }

  function drawScene(f) {
    const P = 36;
    const t = f / P * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(t);

    // Side metallic buttons protruding left/right
    layer(() => {
      box(14, 18, 2, 6, C.B2);
      dot(14, 18, C.B4);
      box(14, 26, 2, 5, C.B2);
      dot(14, 26, C.B4);
      box(52, 21, 2, 8, C.B1);
      dot(53, 22, C.B0);
    });

    // Main blue titanium smartphone body with 3D right thickness
    layer(() => {
      // Right 3D extruded rail
      rbox(20, 7, 33, 55, 5, (x, y) => {
        if (y > 57) return C.B0;
        if (y < 14) return C.B3;
        if (x > 50) return C.B0;
        return C.B1;
      });
      // Front face blue frame
      rbox(16, 6, 33, 55, 5, (x, y) => {
        if (y === 6) return C.B5;
        if (y === 7 && x < 44) return C.B4;
        if (x === 16) return C.B4;
        if (x === 17 && y < 48) return C.B3;
        if (x >= 47 || y >= 59) return C.B1;
        return C.B2;
      });
      // Tiny rim antenna breaks
      box(16, 13, 1, 1, C.B0);
      box(16, 53, 1, 1, C.B0);
      // Bottom side speaker dots & port
      box(49, 51, 2, 1, C.N0);
      box(49, 53, 2, 1, C.N0);
      box(49, 55, 2, 1, C.N0);
    });

    // Inner thin dark bezel
    rbox(18, 8, 29, 51, 3.5, (x, y) => (x === 18 || y === 8) ? C.N0 : C.N1);

    // Bright sky-blue wallpaper screen
    rbox(19, 9, 27, 49, 2.5, (x, y) => {
      const u = (x - 19) / 27;
      const v = (y - 9) / 49;
      const wave = Math.sin(u * 4.5 + v * 2.5) * 0.08;
      if (v + wave < 0.28) return C.G4;
      if (v + wave < 0.56) return C.G3;
      if (v + wave < 0.80) return C.G2;
      return C.G1;
    });

    // Soft bright bokeh circles in wallpaper
    box(23, 16, 5, 3, C.G4);
    box(36, 25, 6, 4, C.G3);
    box(21, 38, 4, 3, C.G2);

    // Dynamic notch pill at top
    rbox(26, 10, 13, 4, 2, C.N0);
    dot(29, 11, C.N2);
    // Front camera glint inside pill
    dot(30, 11, C.C1);
    // Notification light dot inside pill pulsing brightly!
    const ledLit = pulse > 0.35;
    box(34, 11, 2, 2, ledLit ? (pulse > 0.72 ? C.W : C.C2) : C.C0);

    // 3x3 colorful app icons grid (no text!)
    const icons = [
      { cx: 21, cy: 17, t: 0, c: [C.R0, C.R1, C.R2] },
      { cx: 29, cy: 17, t: 1, c: [C.C0, C.C1, C.C2] },
      { cx: 37, cy: 17, t: 2, c: [C.P0, C.P1, C.P2] },
      { cx: 21, cy: 26, t: 3, c: [C.Y0, C.Y1, C.Y2] },
      { cx: 29, cy: 26, t: 4, c: [C.E0, C.E1, C.E2] },
      { cx: 37, cy: 26, t: 5, c: [C.O0, C.O1, C.O2] },
      { cx: 21, cy: 35, t: 6, c: [C.M0, C.M1, C.M2] },
      { cx: 29, cy: 35, t: 7, c: [C.B0, C.B3, C.B5] },
      { cx: 37, cy: 35, t: 8, c: [C.S0, C.S1, C.S2] }
    ];
    icons.forEach((ic, idx) => {
      const bob = (Math.floor(f / 4) % 9 === idx) ? -1 : 0;
      drawMiniIcon(ic.cx, ic.cy + bob, ic.t, ic.c);
    });

    // Little red notification badge pip on top-right of mail icon
    if (pulse > 0.25) {
      box(35, 25, 3, 3, C.R1);
      dot(36, 26, C.W);
    }

    // Mini dock area at bottom of screen
    rbox(20, 46, 25, 9, 2, (x, y) => y === 46 ? C.G4 : C.G0);
    drawMiniIcon(21, 47, 10, [C.E0, C.E1, C.E2]);
    drawMiniIcon(29, 47, 9, [C.C0, C.C1, C.C2]);
    drawMiniIcon(37, 47, 11, [C.R0, C.R1, C.R2]);
    // Home gesture pill bar
    box(28, 56, 9, 1, C.W);

    // Sweeping diagonal glass glare
    const band = (f % 36) * 2.1 - 12;
    for (let y = 10; y <= 56; y++) {
      for (let w = 0; w < 2; w++) {
        const gx = Math.round(band - y * 0.45) + w;
        if (gx >= 19 && gx <= 45) {
          const i = y * S + gx;
          if (buf[i] === C.G1 || buf[i] === C.G2 || buf[i] === C.G3) {
            buf[i] = w === 0 ? C.B4 : C.G4;
          }
        }
      }
    }

    // Bright notification sparkle burst popping out near top-right corner
    const nt = (f + 4) % 36;
    if (nt < 16) {
      const r = [0, 1, 2, 3, 4, 5, 5, 4, 3, 2, 2, 1, 1, 0, 0, 0][nt];
      cross(52, 11, r, C.C2);
    }
    // Secondary crisp twinkle beside notification pill
    const nt2 = (f + 22) % 36;
    if (nt2 < 12) {
      const r = [0, 1, 2, 3, 3, 2, 2, 1, 1, 0, 0, 0][nt2];
      cross(12, 12, r, C.Y2);
    }
    // Small curved cyan pulse arc outside top-right frame when LED flashes
    if (nt >= 2 && nt <= 13) {
      const rad = 4 + Math.floor((nt - 2) * 0.5);
      for (let a = -0.9; a <= 0.35; a += 0.25) {
        const ax = Math.round(36 + Math.cos(a) * (rad + 14));
        const ay = Math.round(13 + Math.sin(a) * rad);
        dot(ax, ay, nt < 8 ? C.C2 : C.B4);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_smartphone_blue_16bit;
},
function(){
const dev_blue_headphones_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    B0: "#142966", B1: "#1e4ba3", B2: "#2f74db", B3: "#5ba4ff", B4: "#a3d0ff", B5: "#def0ff",
    P0: "#8a99b3", P1: "#bcc8db", P2: "#e1e8f2", P3: "#f7faff", P4: "#fffefd",
    M0: "#3c465c", M1: "#6d7b96", M2: "#a8b6cc", M3: "#e1ebf7",
    N0: "#1b1d33", N1: "#303554",
    C0: "#1c7ad9", C1: "#45c4ff", C2: "#bdf0ff",
    W: "#fffefd"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function cap(ax, ay, bx, by, r, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy;
        const d = Math.sqrt(ex * ex + ey * ey) / r;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, ex / r, ey / r, t) : fn);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function arcBand(cx, cy, r, a0, a1, thick, cOuter, cInner) {
    const steps = Math.ceil((a1 - a0) * r * 2.5);
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      const dx = Math.cos(a), dy = Math.sin(a);
      for (let k = -thick * 0.5; k <= thick * 0.5; k += 0.5) {
        const x = Math.round(cx + dx * (r + k));
        const y = Math.round(cy + dy * (r + k));
        dot(x, y, Math.abs(k) < 0.55 ? cInner : cOuter);
      }
    }
  }

  function drawScene(f) {
    const P = 24;
    const t = f / P * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 1.3);
    const beat = Math.pow(Math.max(0, Math.sin(t * 2)), 2);
    const oy = bob;

    // 1. Padded white inner underside of headband arch
    layer(() => {
      for (let a = Math.PI + 0.35; a <= Math.PI * 2 - 0.35; a += 0.04) {
        const px = 34 + Math.cos(a) * 15.2;
        const py = 31 + oy + Math.sin(a) * 14.0;
        ell(px, py, 2.5, 2.5, (x, y, u, v) => v < -0.1 ? C.P3 : v > 0.35 ? C.P0 : C.P1);
      }
    });

    // 2. Blue over-ear headband arch (chunky sculpted 3D crescent)
    layer(() => {
      for (let a = Math.PI - 0.05; a <= Math.PI * 2 + 0.05; a += 0.03) {
        const cx = 34 + Math.cos(a) * 17.5;
        const cy = 32 + oy + Math.sin(a) * 17.0;
        const topLight = -Math.sin(a);
        const sideLight = -Math.cos(a) * 0.4;
        ell(cx, cy, 3.3, 3.3, (x, y, u, v) => {
          const l = -0.35 * u - 0.7 * v + 0.35 * topLight + 0.25 * sideLight;
          if (l > 0.65) return C.B5;
          if (l > 0.35) return C.B4;
          if (l > 0.02) return C.B3;
          if (l > -0.35) return C.B2;
          if (l > -0.68) return C.B1;
          return C.B0;
        });
      }
      // Subtle seam highlight along crown
      for (let a = Math.PI + 0.65; a <= Math.PI * 2 - 0.65; a += 0.06) {
        dot(Math.round(34 + Math.cos(a) * 19.2), Math.round(32 + oy + Math.sin(a) * 18.6), C.B5);
      }
    });

    // 3. Silver telescoping slider arms + yokes
    layer(() => {
      cap(16.5, 32 + oy, 18.5, 41 + oy, 2.0, (x, y, u, v) => u < -0.2 ? C.M3 : u < 0.25 ? C.M2 : C.M0);
      cap(51.5, 32 + oy, 49.5, 41 + oy, 2.0, (x, y, u, v) => u < -0.1 ? C.M2 : u < 0.35 ? C.M1 : C.M0);
      // Small hinge collars
      ell(16.5, 32 + oy, 2.8, 2.0, (x, y, u, v) => v < 0 ? C.M3 : C.M1);
      ell(51.5, 32 + oy, 2.8, 2.0, (x, y, u, v) => v < 0 ? C.M2 : C.M0);
    });

    // 4. Inner plush white ear cushions (facing slightly inward)
    layer(() => {
      ell(24, 45 + oy, 5.4, 9.4, (x, y, u, v, d) => {
        const l = -0.5 * u - 0.5 * v + 0.7 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.72) return C.P4;
        if (l > 0.42) return C.P3;
        if (l > 0.12) return C.P2;
        if (l > -0.25) return C.P1;
        return C.P0;
      });
      // Recessed speaker driver cavity slightly visible inside left cushion
      ell(25.2, 45 + oy, 1.8, 5.0, C.N0);
      ell(25.2, 45 + oy, 0.9, 3.0, C.N1);
    });
    layer(() => {
      ell(44, 45 + oy, 5.4, 9.4, (x, y, u, v, d) => {
        const l = -0.5 * u - 0.5 * v + 0.7 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.68) return C.P3;
        if (l > 0.32) return C.P2;
        if (l > -0.02) return C.P1;
        return C.P0;
      });
      ell(42.8, 45 + oy, 1.8, 5.0, C.N0);
      ell(42.8, 45 + oy, 0.9, 3.0, C.N1);
    });

    // 5. Plump cobalt-blue outer earcup shells (left & right)
    layer(() => {
      ell(18.5, 45 + oy, 5.8, 9.8, (x, y, u, v, d) => {
        const l = -0.55 * u - 0.55 * v + 0.72 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.80) return C.B5;
        if (l > 0.55) return C.B4;
        if (l > 0.25) return C.B3;
        if (l > -0.08) return C.B2;
        if (l > -0.45) return C.B1;
        return C.B0;
      });
      // Metallic silver accent ring on cup outer face
      const glow = beat > 0.55 ? C.C2 : C.M3;
      ell(16.0, 45 + oy, 2.3, 4.4, (x, y, u, v, d) => {
        if (d > 0.45) return glow;
        return C.B1;
      });
      dot(15.5, 43 + oy, C.B4);
      // Tiny power LED pin
      dot(17.5, 51 + oy, beat > 0.4 ? C.C2 : C.C0);
    });

    layer(() => {
      ell(49.5, 45 + oy, 5.8, 9.8, (x, y, u, v, d) => {
        const l = -0.45 * u - 0.55 * v + 0.70 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.78) return C.B4;
        if (l > 0.45) return C.B3;
        if (l > 0.10) return C.B2;
        if (l > -0.30) return C.B1;
        return C.B0;
      });
      const glow = beat > 0.55 ? C.C2 : C.M2;
      ell(52.0, 45 + oy, 2.3, 4.4, (x, y, u, v, d) => {
        if (d > 0.45) return glow;
        return C.B0;
      });
      dot(51.5, 43 + oy, C.B3);
    });

    // 6. Rhythmic blue sound-wave arcs pulsing outward from both earcups
    for (let k = 0; k < 2; k++) {
      const ph = ((f / P) + k * 0.5) % 1.0;
      const dist = 3.0 + ph * 6.2;
      const span = 0.52 + ph * 0.14;
      const cOut = ph < 0.35 ? C.C0 : ph < 0.72 ? C.C1 : C.B3;
      const cIn = ph < 0.35 ? C.W : ph < 0.72 ? C.C2 : C.B4;
      const thick = ph < 0.65 ? 1.1 : 0.7;
      // Left waves
      arcBand(14.5, 45 + oy, dist, Math.PI - span, Math.PI + span, thick, cOut, cIn);
      // Right waves
      arcBand(53.5, 45 + oy, dist, -span, span, thick, cOut, cIn);
    }

    // Floating crisp little sparkle above headband when beat peaks
    if (beat > 0.5) {
      const r = beat > 0.8 ? 2 : 1;
      const sy = 9 + oy;
      dot(34, sy, C.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? C.C2 : C.W;
        dot(34 - k, sy, col); dot(34 + k, sy, col);
        dot(34, sy - k, col); dot(34, sy + k, col);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_blue_headphones_16bit;
},
function(){
const dev_portable_speaker_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    R0: "#541127", R1: "#8f1b30", R2: "#cc2a38", R3: "#ed4c4c", R4: "#ff8273", R5: "#ffc4ba",
    D0: "#1e1d2e", D1: "#302f47", D2: "#484866", D3: "#6b6e91", D4: "#9fa5c4",
    M0: "#353f59", M1: "#5e6c8c", M2: "#99a9c7", M3: "#dce6f5",
    Y0: "#b85c12", Y1: "#f59d2a", Y2: "#ffe066",
    C0: "#1873c4", C1: "#45c4ff", C2: "#c9f4ff",
    W: "#fffefd"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function cap(ax, ay, bx, by, r, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy;
        const d = Math.sqrt(ex * ex + ey * ey) / r;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, ex / r, ey / r, t) : fn);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function arcBand(cx, cy, rx, ry, a0, a1, thick, cOuter, cInner) {
    const steps = Math.ceil((a1 - a0) * Math.max(rx, ry) * 2.5);
    for (let i = 0; i <= steps; i++) {
      const a = a0 + (a1 - a0) * i / steps;
      const dx = Math.cos(a), dy = Math.sin(a);
      for (let k = -thick * 0.5; k <= thick * 0.5; k += 0.5) {
        const x = Math.round(cx + dx * (rx + k));
        const y = Math.round(cy + dy * (ry + k));
        dot(x, y, Math.abs(k) < 0.55 ? cInner : cOuter);
      }
    }
  }

  function drawScene(f) {
    const P = 24;
    const hit = ((f % 12) < 3) ? 1 : 0;
    const thump = [1, 1, 0, -1, 0, 0, 0, 0, 0, 0, 0, 0][f % 12];
    const bounce = thump > 0 ? 1 : 0;
    const oy = bounce;

    // 1. Braided dark carrying strap loop on left end
    layer(() => {
      for (let a = 0.5; a <= Math.PI * 2 - 0.5; a += 0.1) {
        const sx = 9 + Math.cos(a) * 4.2;
        const sy = 36 + oy + Math.sin(a) * 3.8;
        ell(sx, sy, 1.3, 1.3, Math.sin(a) < 0 ? C.D3 : C.D1);
      }
    });

    // 2. Left dark matte rubber end-cap rim
    layer(() => {
      ell(17, 36 + oy, 7.2, 13.0 + (hit ? 1 : 0), (x, y, u, v, d) => {
        const l = -0.5 * u - 0.65 * v + 0.5 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.62) return C.D4;
        if (l > 0.28) return C.D3;
        if (l > -0.1) return C.D2;
        return C.D0;
      });
    });

    // 3. Vibrant crimson woven fabric cylindrical body
    layer(() => {
      const rBody = 12.6 + (hit ? 1 : 0);
      cap(17, 36 + oy, 41, 36 + oy, rBody, (x, y, u, v, t) => {
        // Woven mesh diamond pattern modulating luminance
        const weave = (((x + y) & 1) === 0 ? 1 : -1) * 0.08 + (((x - y) & 3) === 0 ? 0.07 : 0);
        const ny = (y - (36 + oy)) / rBody;
        const l = -0.78 * ny + 0.35 * (1 - Math.abs(ny)) - 0.15 * t + weave;
        if (l > 0.80) return C.R5;
        if (l > 0.56) return C.R4;
        if (l > 0.24) return C.R3;
        if (l > -0.12) return C.R2;
        if (l > -0.48) return C.R1;
        return C.R0;
      });

      // Top dark rubber button strip along crown
      box(23, 25 + oy, 13, 3, C.D1);
      box(24, 24 + oy, 11, 1, C.D2);
      // Plus, Minus, and tiny Play dot buttons (no text)
      dot(25, 26 + oy, C.D4); dot(26, 26 + oy, C.D4);
      dot(29, 25 + oy, hit ? C.W : C.C2); dot(29, 26 + oy, hit ? C.C1 : C.C0);
      dot(32, 26 + oy, C.D4); dot(33, 26 + oy, C.D4); dot(34, 26 + oy, C.D4);

      // Subtle glossy horizontal rim highlights near rubber seams
      for (let i = 0; i < 6; i++) {
        dot(20 + i * 3, 27 + oy, C.R5);
      }
      // Small glowing status LED near front lower side
      box(24, 43 + oy, 3, 1, hit ? C.W : C.C1);
    });

    // 4. Right thick matte-black rubber endcap & pumping bass radiator woofer
    layer(() => {
      const rx = 8.4 + (hit ? 0.6 : 0);
      const ry = 13.4 + (hit ? 0.8 : 0);
      ell(41, 36 + oy, rx, ry, (x, y, u, v, d) => {
        if (d > 0.72 && u > -0.2) return C.D0;
        const l = -0.45 * u - 0.65 * v + 0.55 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.68) return C.D4;
        if (l > 0.32) return C.D3;
        if (l > -0.05) return C.D2;
        return C.D1;
      });
      // Recessed bevel ring
      ell(42.5, 36 + oy, 6.2, 10.2, C.D0);
      // Silver woofer surround ring
      ell(42.5, 36 + oy, 5.4, 9.0, (x, y, u, v) => {
        if (v < -0.4) return C.M3;
        if (v < 0.25) return C.M2;
        return C.M0;
      });
      // Inner pumping bass cone (shifts left/right with beat!)
      const coneShift = hit ? 1.5 : -0.5;
      ell(42.5 + coneShift * 0.4, 36 + oy, 4.0 + coneShift * 0.35, 6.8 + coneShift * 0.5, (x, y, u, v, d) => {
        if (d < 0.18) return hit ? C.W : C.C2;
        if (d < 0.36) return hit ? C.C1 : C.M2;
        if (u < -0.15 && v < -0.15) return C.D3;
        if (v > 0.3) return C.D0;
        return C.D1;
      });
    });

    // 5. Little chunky rubberized feet strip underneath
    layer(() => {
      box(19, 49 + oy, 7, 2, C.D1);
      box(31, 49 + oy, 7, 2, C.D1);
      dot(20, 49 + oy, C.D2);
      dot(32, 49 + oy, C.D2);
    });

    // 6. Bouncing concentric sound-wave rings from front woofer
    for (let k = 0; k < 2; k++) {
      const ph = (((f + k * 6) % 12) / 12);
      const radX = 2.8 + ph * 8.8;
      const radY = 5.0 + ph * 14.5;
      const span = 0.48 + ph * 0.16;
      const cOut = ph < 0.4 ? C.Y0 : C.C0;
      const cIn = ph < 0.4 ? C.Y2 : ph < 0.78 ? C.C2 : C.C1;
      const thick = ph < 0.55 ? 1.3 : 0.8;
      arcBand(47, 36 + oy, radX, radY, -span, span, thick, cOut, cIn);
    }
    // Small cheerful top pulse wave rising above the speaker body
    const topPh = (f % 12) / 12;
    if (topPh < 0.78) {
      arcBand(29, 23 + oy, 4 + topPh * 5, 3 + topPh * 7, Math.PI + 0.75, Math.PI * 2 - 0.75, 1.0, C.Y0, topPh < 0.35 ? C.W : C.Y2);
    }
    // Tiny popping audio sparkles on beat hits
    if (hit) {
      dot(56, 22, C.W); dot(55, 22, C.Y2); dot(57, 22, C.Y2);
      dot(56, 21, C.Y2); dot(56, 23, C.Y2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_portable_speaker_16bit;
},
function(){
const dev_webcam_clip_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    B0: "#1e1c2e", B1: "#2f2e47", B2: "#474769", B3: "#6b6e94", B4: "#9ea4c4", B5: "#d6dcf0",
    M0: "#49546e", M1: "#7e8ca8", M2: "#b9c6db", M3: "#eef4fc",
    L0: "#0c1326", L1: "#16294d", L2: "#224a78", L3: "#3580a8", L4: "#6ec5de", L5: "#cef6ff",
    P1: "#9f5fe8",
    E0: "#114d29", E1: "#22a84c", E2: "#6cf792", E3: "#dcffe5",
    W: "#fffefd"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function rbox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r && (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i >= w - r && j < r && (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i < r && j >= h - r && (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (i >= w - r && j >= h - r && (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  function drawScene(f) {
    const P = 36;
    const t = f / P * Math.PI * 2;
    const ledOn = (f % 18) < 12;
    const ledPeak = (f % 18) >= 3 && (f % 18) <= 7;

    // 1. Rear folding monitor-clip support arm & lower rubber pad
    layer(() => {
      // Rear hinged leg sloping back-right
      poly([[27, 45], [47, 45], [53, 55], [22, 55]], (x, y) => {
        if (y === 45) return C.B3;
        if (y >= 53) return C.B0;
        return x < 34 ? C.B2 : C.B1;
      });
      // Lower flat clip base bar with front lip hook
      rbox(14, 53, 40, 6, 2, (x, y) => {
        if (y === 53) return C.B4;
        if (y === 54) return C.B3;
        if (y >= 57) return C.B0;
        return x > 45 ? C.B1 : C.B2;
      });
      // Dark rubberized grip lining under clip
      box(17, 56, 34, 2, C.B0);
      // Tiny silver pivot hinge pins on neck
      box(22, 41, 24, 5, C.B1);
      box(24, 41, 20, 2, C.B2);
      ell(24, 43, 2, 2, C.M2);
      ell(44, 43, 2, 2, C.M1);
    });

    // 2. Sculpted rounded black webcam head casing
    layer(() => {
      // Rear extruded depth side
      rbox(14, 14, 43, 27, 13, (x, y) => {
        if (y < 20) return C.B2;
        if (y > 35) return C.B0;
        return C.B1;
      });
      // Main rounded front pill body
      rbox(10, 13, 44, 27, 13, (x, y) => {
        if (y === 13) return C.B5;
        if (y === 14) return C.B4;
        if (y <= 18 && x < 42) return C.B3;
        if (y >= 36) return C.B0;
        if (x >= 49) return C.B1;
        return C.B2;
      });
      // Smooth recessed glossy front bezel plate
      rbox(13, 16, 38, 21, 10, (x, y) => {
        if (y === 16) return C.B0;
        return y > 33 ? C.B1 : C.B0;
      });
    });

    // 3. Tiny side mic grill holes (left & right of lens)
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        dot(17 + c * 2, 25 + r * 2, C.B2);
        dot(45 + c * 2, 25 + r * 2, C.B2);
      }
    }

    // 4. Stepped metallic silver lens barrel + deep glossy glass optic
    const lx = 31, ly = 26;
    layer(() => {
      ell(lx, ly, 10.6, 10.6, (x, y, u, v, d) => {
        const l = -0.5 * u - 0.65 * v;
        if (l > 0.52) return C.M3;
        if (l > 0.12) return C.M2;
        if (l > -0.30) return C.M1;
        return C.M0;
      });
      ell(lx, ly, 8.6, 8.6, (x, y, u, v) => (u < -0.1 && v < -0.1) ? C.B0 : C.B1);
    });

    // Deep sapphire-teal anti-reflective glass lens sphere
    ell(lx, ly, 7.2, 7.2, (x, y, u, v, d) => {
      const l = -0.45 * u - 0.55 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d));
      if (d < 0.16) return C.L0;
      if (d < 0.34 && u > 0.05 && v > 0.05) return C.L2;
      if (d < 0.52 && u < -0.15 && v < -0.1) return C.P1;
      if (l > 0.72) return C.L4;
      if (l > 0.45) return C.L3;
      if (l > 0.18) return C.L2;
      return C.L1;
    });

    // Sweeping specular curved glint across glass
    const sweep = ((f % 36) / 36) * 20 - 10;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        if (dx * dx + dy * dy <= 44) {
          const band = dx + dy * 0.7 - sweep;
          if (Math.abs(band) < 1.1) {
            dot(lx + dx, ly + dy, Math.abs(band) < 0.45 ? C.W : C.L5);
          }
        }
      }
    }
    // Crisp fixed optical catchlights
    box(lx - 4, ly - 4, 2, 2, C.W);
    dot(lx - 2, ly - 5, C.L5);
    dot(lx + 3, ly + 4, C.L4);

    // 5. Glowing active green LED indicator right of lens
    const ledX = 43, ledY = 20;
    if (ledOn) {
      // Soft opaque halo ring
      ell(ledX, ledY, ledPeak ? 3.1 : 2.1, ledPeak ? 3.1 : 2.1, (x, y, u, v, d) => {
        if (d < 0.35) return ledPeak ? C.E3 : C.E2;
        return ledPeak ? C.E2 : C.E1;
      });
    } else {
      ell(ledX, ledY, 1.5, 1.5, C.E0);
    }

    // Subtle tiny specular glint on top plastic rim
    const topGlint = Math.round(24 + Math.sin(t) * 8);
    box(topGlint, 13, 3, 1, C.W);

    // Star sparkle popping off lens upper-left when glint crosses
    if (f >= 10 && f <= 19) {
      cross(25, 20, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][f - 10], C.L5);
    }
    if (ledPeak) {
      cross(47, 17, 2, C.E2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_webcam_clip_16bit;
},
function(){
const dev_game_controller_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    W0: "#7a84a1", W1: "#a9b5cc", W2: "#d6dfed", W3: "#f0f5fb", W4: "#fffefd",
    D0: "#1e1f30", D1: "#33364f", D2: "#4f5473", D3: "#7c84a6", D4: "#b0b8d1",
    R0: "#851930", R1: "#e63946", R2: "#ff8c9e", R3: "#fff0f2",
    B0: "#173c8a", B1: "#2f7dff", B2: "#85c2ff", B3: "#eaf5ff",
    Y0: "#9c600b", Y1: "#ffc61f", Y2: "#ffe97a", Y3: "#fffbe0",
    G0: "#136339", G1: "#26c96c", G2: "#82f2ad", G3: "#e8fff0",
    C1: "#5cc9ff", C2: "#dcf5ff"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function cap(ax, ay, bx, by, r0, r1, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const R = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(ay, by) - R - 1); y <= Math.ceil(Math.max(ay, by) + R + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R - 1); x <= Math.ceil(Math.max(ax, bx) + R + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const r = r0 + (r1 - r0) * t;
        const ex = x - ax - t * dx, ey = y - ay - t * dy;
        const d = (ex * ex + ey * ey) / (r * r);
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, ex / r, ey / r, t, d) : fn);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.W4);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W4;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  function drawScene(f) {
    const P = 36;
    const t = f / P * Math.PI * 2;
    const activeIdx = Math.floor(f / 9) % 4;
    const localF = f % 9;
    const pop = localF < 5 ? [1, 2, 2, 1, 0][localF] : 0;
    const sheenX = 6 + ((f % 36) / 36) * 58;

    // 1. Dark ergonomic shoulder bumper buttons L / R at top
    layer(() => {
      cap(14, 18, 25, 17, 3.0, 2.8, (x, y, u, v) => v < -0.2 ? C.D3 : v < 0.3 ? C.D2 : C.D0);
      cap(43, 17, 54, 18, 2.8, 3.0, (x, y, u, v) => v < -0.2 ? C.D3 : v < 0.3 ? C.D2 : C.D0);
      // Small top USB recess plate
      box(30, 17, 8, 3, C.D1);
      box(32, 18, 4, 1, C.D0);
    });

    // 2. Sculpted dark-charcoal lower grip undersides peeking below white shell
    layer(() => {
      cap(17, 34, 14, 46, 6.2, 5.2, (x, y, u, v) => u < -0.25 ? C.D2 : u > 0.3 ? C.D0 : C.D1);
      cap(51, 34, 54, 46, 6.2, 5.2, (x, y, u, v) => u < -0.25 ? C.D2 : u > 0.3 ? C.D0 : C.D1);
    });

    // 3. Main sleek rounded matte-white controller body
    layer(() => {
      // Left ergonomic handle
      cap(18, 30, 14, 45, 8.8, 5.0, (x, y, u, v, tt, d) => {
        const l = -0.45 * u - 0.55 * v + 0.5 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.72) return C.W4;
        if (l > 0.42) return C.W3;
        if (l > 0.08) return C.W2;
        if (l > -0.28) return C.W1;
        return C.W0;
      });
      // Right ergonomic handle
      cap(50, 30, 54, 45, 8.8, 5.0, (x, y, u, v, tt, d) => {
        const l = -0.45 * u - 0.55 * v + 0.5 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.68) return C.W3;
        if (l > 0.32) return C.W2;
        if (l > -0.05) return C.W1;
        return C.W0;
      });
      // Center bridge & rounded shoulder body
      ell(21, 29, 10.6, 10.5, (x, y, u, v, d) => {
        const l = -0.4 * u - 0.65 * v + 0.45 * Math.sqrt(Math.max(0, 1 - d));
        return l > 0.68 ? C.W4 : l > 0.35 ? C.W3 : l > 0.0 ? C.W2 : l > -0.35 ? C.W1 : C.W0;
      });
      ell(47, 29, 10.6, 10.5, (x, y, u, v, d) => {
        const l = -0.4 * u - 0.65 * v + 0.45 * Math.sqrt(Math.max(0, 1 - d));
        return l > 0.65 ? C.W3 : l > 0.25 ? C.W2 : l > -0.1 ? C.W1 : C.W0;
      });
      cap(20, 28, 48, 28, 10.0, 10.0, (x, y, u, v) => {
        const ny = (y - 28) / 10.0;
        if (Math.abs(x - sheenX) < 2.2 && ny < -0.2) return C.W4;
        if (ny < -0.58) return C.W4;
        if (ny < -0.18) return C.W3;
        if (ny < 0.32) return C.W2;
        if (ny < 0.68) return C.W1;
        return C.W0;
      });
      // Lower charcoal center seam trim between handles
      ell(34, 37.5, 9.0, 2.8, C.D1);
      // Glowing player indicator LED dot strip
      const ledOn = Math.sin(t) > -0.3;
      box(31, 36, 6, 1, ledOn ? C.C1 : C.B0);
      dot(33, 36, ledOn ? C.C2 : C.B1);
      dot(34, 36, ledOn ? C.C2 : C.B1);
      // Tiny recessed palm contour creases
      dot(17, 37, C.W0); dot(16, 39, C.W0);
      dot(51, 37, C.W0); dot(52, 39, C.W0);
    });

    // 4. Center mini menu dots (no text)
    ell(29, 25, 1.4, 1.4, C.D2); dot(29, 24, C.D3);
    ell(39, 25, 1.4, 1.4, C.D2); dot(39, 24, C.D3);
    ell(34, 31, 2.2, 2.2, (x, y, u, v) => v < 0 ? C.D3 : C.D1);
    dot(34, 31, C.D0);

    // 5. Left sculpted analog thumbstick (offset high) + D-pad below
    layer(() => {
      ell(19, 26, 4.4, 4.4, (x, y, u, v, d) => {
        if (d > 0.72) return v < 0 ? C.D3 : C.D0;
        if (d < 0.35 && u < 0 && v < 0) return C.D2;
        return C.D1;
      });
      dot(18, 25, C.D3);
    });

    // Classic chunky sculpted D-pad
    layer(() => {
      box(24, 30, 3, 9, C.D1);
      box(21, 33, 9, 3, C.D1);
      box(24, 30, 2, 1, C.D3);
      box(21, 33, 3, 1, C.D3);
      box(26, 33, 4, 1, C.D2);
      box(25, 38, 2, 1, C.D0);
      dot(25, 34, C.D0);
    });

    // 6. Right sculpted analog thumbstick (lower offset)
    layer(() => {
      ell(41, 34, 4.4, 4.4, (x, y, u, v, d) => {
        if (d > 0.72) return v < 0 ? C.D3 : C.D0;
        if (d < 0.35 && u < 0 && v < 0) return C.D2;
        return C.D1;
      });
      dot(40, 33, C.D3);
    });

    // 7. Four glossy jewel-like ABXY face buttons (no letters!)
    // Order: Red (right), Blue (left), Yellow (top), Green (bottom)
    const btns = [
      { cx: 51, cy: 26, col: [C.R0, C.R1, C.R2, C.R3] }, // Red
      { cx: 43, cy: 26, col: [C.B0, C.B1, C.B2, C.B3] }, // Blue
      { cx: 47, cy: 22, col: [C.Y0, C.Y1, C.Y2, C.Y3] }, // Yellow
      { cx: 47, cy: 30, col: [C.G0, C.G1, C.G2, C.G3] }  // Green
    ];
    // Dark recessed bezel halo under each button
    for (const b of btns) {
      ell(b.cx, b.cy, 2.9, 2.9, C.D1);
    }
    btns.forEach((b, idx) => {
      const lit = idx === activeIdx && localF < 7;
      const dy = lit && pop > 0 ? -1 : 0;
      const [c0, c1, c2, c3] = b.col;
      ell(b.cx, b.cy + dy, 2.4, 2.4, (x, y, u, v, d) => {
        if (lit) return d < 0.25 ? C.W4 : d < 0.65 ? c3 : c2;
        if (u < -0.15 && v < -0.15) return c3;
        if (u + v < 0.05) return c2;
        if (u + v < 0.65) return c1;
        return c0;
      });
      if (lit && localF >= 1 && localF <= 5) {
        const sr = localF <= 3 ? localF : 6 - localF;
        cross(b.cx + (idx === 0 ? 4 : idx === 1 ? -4 : 0), b.cy - (idx === 2 ? 5 : 4), sr, c2);
      }
    });

    // Subtle tiny floating sheen sparkle near top-left white shoulder
    const sp = (f + 18) % 36;
    if (sp < 7) {
      cross(13, 19, [0, 1, 2, 2, 1, 0, 0][sp], C.C2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_game_controller_16bit;
},
function(){
const dev_mechanical_keyboard_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    A0: "#191926", A1: "#292a3d", A2: "#3d3f59", A3: "#5c6082", A4: "#888eb0", A5: "#bac0db",
    P0: "#242536", P1: "#383b54", P2: "#505575", P3: "#757ca1",
    W: "#fffefd"
  };
  const RAINBOW = [
    "#ff3b5c", "#ff6b35", "#ffaa22", "#ffe033",
    "#8ce62e", "#26e07f", "#24e0d0", "#2ea8ff",
    "#4f6dff", "#8c52ff", "#d44dff", "#ff4da6"
  ];
  const RAINBOW_HI = [
    "#ffb3c1", "#ffc9a8", "#ffe0a3", "#fff5a8",
    "#d4ffad", "#a6ffd1", "#a6fff7", "#b0e0ff",
    "#b8c6ff", "#d6b8ff", "#f0b8ff", "#ffb8dc"
  ];
  function hexU32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {};
  for (const k in HEX) C[k] = hexU32(HEX[k]);
  const RB = RAINBOW.map(hexU32);
  const RH = RAINBOW_HI.map(hexU32);

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function poly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function cap(ax, ay, bx, by, r, c) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy;
        if (ex * ex + ey * ey <= r * r) dot(x, y, typeof c === "function" ? c(x, y, ex, ey) : c);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function colorAt(x, f, hi) {
    const phase = ((x - 8) * 0.24 - f * (12 / 48) + 120) % 12;
    const idx = Math.floor(phase) % 12;
    return hi ? RH[idx] : RB[idx];
  }

  function drawScene(f) {
    // 1. Braided coiled USB cable curving gracefully from top edge
    layer(() => {
      for (let i = 0; i < 20; i++) {
        const s = i / 19;
        const cx = 24 - Math.sin(s * Math.PI * 1.4) * 8 - s * 4;
        const cy = 24 - s * 10;
        cap(cx, cy, cx + 0.5, cy, 1.3, (i & 1) ? C.A3 : C.A1);
      }
      box(22, 21, 5, 4, C.A2);
      box(23, 21, 3, 1, C.A4);
    });

    // 2. Main compact 65% mechanical keyboard chassis (3/4 perspective)
    layer(() => {
      // Bottom front thick aluminum side skirt with glowing underglow strip!
      poly([[5, 46], [62, 46], [60, 52], [7, 52]], (x, y) => {
        if (y === 50) return colorAt(x, f, false);
        if (y === 51) return C.A0;
        if (y === 46) return C.A4;
        return x < 18 ? C.A3 : x > 50 ? C.A1 : C.A2;
      });
      // Top perspective tray surface
      poly([[11, 24], [56, 24], [62, 46], [5, 46]], (x, y) => {
        if (y === 24) return C.A5;
        if (y === 45) return C.A4;
        if (x < 13 && y < 38) return C.A3;
        return C.A2;
      });
      // Recessed backlit plate area glowing brightly with rainbow wave!
      poly([[13, 26], [54, 26], [59, 44], [8, 44]], (x, y) => {
        const isEdge = (y === 26 || y === 43);
        return colorAt(x + (y - 34) * 0.15, f, isEdge);
      });
    });

    // 3. Sculpted 3D blank mechanical keycaps arranged in 4 perspective rows
    // Pressing animation: a couple of keys tap downward rhythmically
    const tapA = (f >= 6 && f <= 9) ? 1 : 0;
    const tapB = (f >= 20 && f <= 23) ? 1 : 0;
    const tapC = (f >= 34 && f <= 37) ? 1 : 0;

    const layout = [
      { y: 26, h: 4, xL: 13.5, xR: 53.5, units: [1,1,1,1,1,1,1,1,1,1,1,1.3] },
      { y: 31, h: 4, xL: 12.2, xR: 54.8, units: [1.3,1,1,1,1,1,1,1,1,1,1,1.2] },
      { y: 36, h: 4, xL: 10.8, xR: 56.2, units: [1.5,1,1,1,1,1,1,1,1,1,1.6] },
      { y: 40, h: 4, xL: 9.2, xR: 57.8, units: [1.2,1.1,1.1,4.6,1.1,1.1,1.1,1.1] }
    ];

    layout.forEach((row, rIdx) => {
      const total = row.units.reduce((a, b) => a + b, 0);
      let acc = 0;
      row.units.forEach((u, kIdx) => {
        const ux0 = acc / total;
        const ux1 = (acc + u) / total;
        acc += u;
        const px0 = Math.round(row.xL + (row.xR - row.xL) * ux0);
        const px1 = Math.round(row.xL + (row.xR - row.xL) * ux1) - 1;
        const down = (rIdx === 1 && kIdx === 3 && tapA) || (rIdx === 2 && kIdx === 8 && tapB) || (rIdx === 3 && kIdx === 3 && tapC) ? 1 : 0;
        const ky = row.y + down;
        const keyMidX = (px0 + px1) * 0.5;
        const under = colorAt(keyMidX, f, down > 0);
        const underHi = colorAt(keyMidX, f, true);

        // Glowing key under-rim halo right around base of keycap
        for (let x = px0; x <= px1; x++) {
          dot(x, ky + row.h - 1, underHi);
        }
        // Dark sculpted keycap front skirt & top face
        for (let j = 0; j < row.h - 1; j++) {
          for (let x = px0; x <= px1; x++) {
            let col;
            if (j === 0) {
              col = (x === px0) ? C.P3 : (x === px1) ? C.P1 : C.P2;
            } else if (j === 1) {
              col = (x === px0) ? C.P2 : (x === px1) ? C.P0 : C.P1;
            } else {
              col = (j === row.h - 2 && down) ? underHi : C.P0;
            }
            dot(x, ky + j, col);
          }
        }
        // Tiny subtle top-edge rainbow bounce tint or legend-free glint bar
        if (px1 - px0 >= 2) {
          dot(px0 + 1, ky, down ? C.W : under);
          if (px1 - px0 >= 5) {
            box(px0 + 2, ky, Math.min(8, px1 - px0 - 3), 1, down ? C.W : underHi);
          }
        }
      });
    });

    // Floating rainbow sparkle pops above tapped key
    function popSpark(x, y, c) {
      dot(x, y, C.W);
      dot(x - 1, y, c); dot(x + 1, y, c);
      dot(x, y - 1, c); dot(x, y + 1, c);
    }
    if (tapA) popSpark(24, 29, colorAt(24, f, true));
    if (tapB) popSpark(45, 34, colorAt(45, f, true));
    if (tapC) popSpark(32, 38, colorAt(32, f, true));
    // Subtle corner metallic glint on aluminum frame
    const gs = f % 24;
    if (gs < 6) {
      const r = [0, 1, 2, 2, 1, 0][gs];
      const sx = 57, sy = 25;
      dot(sx, sy, C.W);
      for (let k = 1; k <= r; k++) {
        dot(sx - k, sy, C.A5); dot(sx + k, sy, C.A5);
        dot(sx, sy - k, C.A5); dot(sx, sy + k, C.A5);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_mechanical_keyboard_16bit;
},
function(){
const dev_projector_mini_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    W0: "#7e8aa6", W1: "#aebad1", W2: "#d8e2f0", W3: "#f0f5fc", W4: "#fffefd",
    D0: "#1e2133", D1: "#333852", D2: "#525b7a", D3: "#828fb0", D4: "#c0cde0",
    B0: "#1d5fa8", B1: "#3b92eb", B2: "#6fc5ff", B3: "#a8e3ff", B4: "#dcf7ff",
    E1: "#2dd97a", E2: "#a8ffd0"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawScene(f) {
    const P = 36;
    const t = f / P * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(t);

    // 1. Conical translucent-illusion blue light beam (ordered Bayer dither, pure alpha=255!)
    const ox = 31, oy = 37;
    const beamLen = 30;
    for (let x = ox + 1; x <= ox + beamLen; x++) {
      const s = (x - ox) / beamLen;
      const midY = oy - s * 7;
      const halfH = 4.6 + s * 16.5;
      for (let y = Math.floor(midY - halfH); y <= Math.ceil(midY + halfH); y++) {
        if (y < 6 || y > 61 || x > 62) continue;
        const v = Math.abs(y - midY) / halfH;
        const fade = (1 - s * 0.72) * (1 - v * v * 0.85);
        // Subtle animated diagonal shimmer ray bands inside the cone
        const ray = 0.14 * Math.sin(v * 8.0 - t * 2.0 + s * 4.0);
        const val = fade + ray;
        const dither = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (val > dither * 0.88) {
          if (val > 0.72) dot(x, y, C.W4);
          else if (val > 0.52) dot(x, y, C.B4);
          else if (val > 0.34) dot(x, y, C.B3);
          else if (val > 0.18) dot(x, y, C.B2);
          else dot(x, y, C.B1);
        }
      }
    }

    // Crisp floating light-dust motes drifting inside the beam cone
    const motes = [
      { s: 0.25, u: -0.35, ph: 0.2, sp: 1 },
      { s: 0.42, u: 0.20, ph: 1.5, sp: 1 },
      { s: 0.58, u: -0.55, ph: 2.8, sp: 2 },
      { s: 0.72, u: 0.05, ph: 3.9, sp: 1 },
      { s: 0.85, u: 0.42, ph: 4.8, sp: 2 },
      { s: 0.35, u: 0.50, ph: 5.5, sp: 1 },
      { s: 0.65, u: -0.15, ph: 0.9, sp: 1 },
      { s: 0.90, u: -0.38, ph: 2.1, sp: 1 },
      { s: 0.50, u: -0.65, ph: 4.1, sp: 2 }
    ];
    motes.forEach((m, idx) => {
      const drift = (m.s + (f / P) * 0.35 * m.sp) % 0.95;
      const sx = ox + 3 + drift * (beamLen - 4);
      const midY = oy - drift * 7;
      const halfH = 4 + drift * 15;
      const sy = midY + m.u * halfH + Math.sin(t + m.ph) * 2.1;
      const mx = Math.round(sx), my = Math.round(sy);
      const bright = Math.sin(t * 2 + m.ph) > 0.25;
      dot(mx, my, C.W4);
      if (bright && idx % 2 === 0) {
        dot(mx - 1, my, C.B4); dot(mx + 1, my, C.B4);
        dot(mx, my - 1, C.B4); dot(mx, my + 1, C.B4);
      }
    });

    // 2. Cute rubberized mini feet under white projector
    layer(() => {
      box(10, 51, 5, 3, C.D1);
      dot(11, 51, C.D2);
      box(26, 51, 5, 3, C.D1);
      dot(27, 51, C.D2);
      box(19, 53, 5, 2, C.D0);
    });

    // 3. Compact chunky white rounded-cube projector housing (3/4 view)
    layer(() => {
      // Top slanted lid face
      poly([[15, 23], [35, 23], [28, 30], [6, 30]], (x, y) => {
        if (y === 23) return C.W4;
        if (y === 29) return C.W4;
        return x < 24 ? C.W3 : C.W2;
      });
      // Left side wall (facing viewer-left with louver vents)
      poly([[6, 30], [28, 30], [28, 51], [6, 51]], (x, y) => {
        if (x === 6) return C.W4;
        if (y >= 49) return C.W0;
        if (y >= 45) return C.W1;
        return x < 16 ? C.W3 : C.W2;
      });
      // Right-facing front lens panel (slightly foreshortened)
      poly([[28, 30], [35, 23], [35, 45], [28, 51]], (x, y) => {
        if (y > 46) return C.W0;
        return x < 31 ? C.W1 : C.W2;
      });

      // Tiny recessed control pad buttons on top face
      dot(19, 25, C.D2); dot(22, 25, C.D2); dot(25, 25, C.D2);
      dot(22, 27, pulse > 0.4 ? C.B2 : C.D2);

      // Sleek ventilation louver slots on left side
      for (let i = 0; i < 4; i++) {
        box(9, 36 + i * 3, 12, 1, C.D2);
        box(9, 37 + i * 3, 12, 1, C.W4);
      }
      // Side accent band & pulsing green/cyan power LED
      box(23, 47, 2, 2, pulse > 0.35 ? C.E2 : C.E1);
      dot(24, 47, C.W4);
    });

    // 4. Protruding dark-silver optical lens barrel aimed slightly upward-right
    layer(() => {
      ell(31, 36, 5.2, 6.8, (x, y, u, v) => {
        if (v < -0.45) return C.D4;
        if (v < 0.05) return C.D2;
        if (v < 0.5) return C.D1;
        return C.D0;
      });
      // Inner gleaming projection lens glass
      ell(32.5, 36, 3.6, 5.2, (x, y, u, v, d) => {
        if (d < 0.25) return C.W4;
        if (d < 0.58) return pulse > 0.5 ? C.B4 : C.B3;
        return C.B1;
      });
      dot(32, 33, C.W4);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_projector_mini_16bit;
},
function(){
const street_bus_sign_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    W0: "#7a86a3", W1: "#b0bcd4", W2: "#dbe4f2", W3: "#f2f6fc", W4: "#fffefd",
    B0: "#142f66", B1: "#1f50a8", B2: "#2f78e6", B3: "#68abff", B4: "#c7e2ff",
    R0: "#8c1d30", R1: "#de3a43", R2: "#ff8878",
    C0: "#474c61", C1: "#6b728a", C2: "#99a2ba", C3: "#ccd4e3",
    Y0: "#b87414", Y1: "#ffcb3b", Y2: "#fff2a8",
    G1: "#4ec2a8"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function rbox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r && (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i >= w - r && j < r && (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i < r && j >= h - r && (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (i >= w - r && j >= h - r && (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.W4);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W4;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  function drawScene(f) {
    // 1. Sturdy heavy cast-iron/concrete flared pedestal base
    layer(() => {
      // Lower wide rounded disc
      ell(34, 57, 13.5, 4.4, (x, y, u, v) => {
        if (v > 0.35) return C.C0;
        if (v < -0.35 && u < 0.2) return C.C3;
        return u < 0 ? C.C2 : C.C1;
      });
      // Stepped collar top
      ell(34, 54, 10.5, 3.6, (x, y, u, v) => {
        if (v < -0.25 && u < 0.25) return C.C3;
        return u < 0.1 ? C.C2 : C.C1;
      });
      // Corner anchor bolts
      dot(25, 57, C.C3); dot(43, 57, C.C0);
      dot(34, 58, C.C0); dot(30, 56, C.C3);
      // Pole flange sleeve
      rbox(30, 48, 8, 6, 1.5, (x, y) => x < 33 ? C.C2 : x > 35 ? C.C0 : C.C1);
      box(31, 49, 2, 4, C.C3);
    });

    // 2. Crisp straight tubular white metal pole
    layer(() => {
      box(32, 29, 4, 21, C.W2);
      box(32, 29, 1, 21, C.W4);
      box(33, 29, 1, 21, C.W3);
      box(35, 29, 1, 21, C.W0);
      // Small mounting clamp rings for timetable box
      box(31, 33, 6, 2, C.C1);
      dot(32, 33, C.C3);
      box(31, 45, 6, 2, C.C1);
      dot(32, 45, C.C3);
    });

    // 3. Framed timetable box (abstract bars only, NO text!)
    layer(() => {
      rbox(26, 33, 16, 14, 1.5, (x, y) => {
        if (y === 33 || x === 26) return C.B3;
        if (y === 46 || x === 41) return C.B0;
        return C.B1;
      });
      // Off-white schedule plate inside
      box(28, 35, 12, 10, C.W3);
      box(28, 35, 12, 2, C.B2);
      // Tiny abstract colored timetable stripes (no letters/digits!)
      box(29, 38, 10, 1, C.W1);
      box(29, 40, 8, 1, C.G1);
      box(29, 42, 9, 1, C.Y0);
      box(29, 44, 6, 1, C.R1);
      // Delayed glass sheen sweep across timetable plate
      const tBand = ((f + 20) % 36) * 0.9 - 6;
      for (let j = 0; j < 10; j++) {
        const gx = 28 + Math.round(tBand - j * 0.5);
        if (gx >= 28 && gx < 40) dot(gx, 35 + j, C.W4);
      }
    });

    // 4. Small top amber finial cap blinking gently
    const beacon = (f % 18) < 8;
    layer(() => {
      ell(34, 7.5, 2.6, 1.6, beacon ? C.Y2 : C.Y1);
      dot(33, 7, C.W4);
    });

    // 5. Iconic Japanese round blue & white enamel bus-stop sign disc!
    const cx = 34, cy = 19;
    layer(() => {
      // Back slight 3D rim edge right-bottom
      ell(cx + 1, cy + 0.5, 11.4, 11.4, C.B0);
      // Outer cobalt blue enamel disc
      ell(cx, cy, 11.2, 11.2, (x, y, u, v, d) => {
        if (d > 0.78) {
          return (-u - v) > 0.35 ? C.B3 : (u + v) > 0.55 ? C.B0 : C.B1;
        }
        return C.W4;
      });
      // Center white-and-blue classic split bands
      ell(cx, cy, 9.2, 9.2, (x, y, u, v) => {
        if (v < -0.25) return C.B2;
        if (v > 0.35) return C.B1;
        return C.W3;
      });
      // Thin crisp red horizon divider line
      box(cx - 9, cy + 3, 18, 1, C.R1);

      // Cute miniature pixel bus icon in upper blue half (NO text!)
      box(cx - 5, cy - 4, 10, 5, C.W4);
      box(cx - 5, cy - 1, 10, 1, C.R1);
      // Bus windshield & side windows
      box(cx - 4, cy - 3, 2, 2, C.B3);
      box(cx - 1, cy - 3, 2, 2, C.B3);
      box(cx + 2, cy - 3, 2, 2, C.B3);
      // Bus tiny wheels
      box(cx - 3, cy + 1, 2, 1, C.K);
      box(cx + 2, cy + 1, 2, 1, C.K);
      // Cute abstract route dot bar in bottom half (no letters!)
      box(cx - 4, cy + 5, 8, 1, C.W4);
      dot(cx - 2, cy + 7, C.Y1); dot(cx, cy + 7, C.W4); dot(cx + 2, cy + 7, C.Y1);

      // Glossy diagonal light glint sweep across the round enamel sign plate
      const band = (f % 36) * 1.4 - 14;
      for (let dy = -10; dy <= 10; dy++) {
        for (let dx = -10; dx <= 10; dx++) {
          if (dx * dx + dy * dy <= 100) {
            const dist = (dx + dy * 0.65) - band;
            if (Math.abs(dist) < 1.35) {
              dot(cx + dx, cy + dy, Math.abs(dist) < 0.55 ? C.W4 : C.B4);
            }
          }
        }
      }
    });

    // Crisp enamel rim sparkle burst
    const sp = (f + 4) % 36;
    if (sp >= 8 && sp <= 17) {
      cross(43, 12, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][sp - 8], C.Y2);
    }
    const sp2 = (f + 22) % 36;
    if (sp2 < 9) {
      cross(24, 24, [0, 1, 2, 3, 2, 1, 0, 0, 0][sp2], C.B4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bus_sign_16bit;
},
function(){
const street_recycle_bin_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    W0: "#75819e", W1: "#a6b3cc", W2: "#d6dfed", W3: "#eff4fc", W4: "#fffefd",
    B0: "#122f6b", B1: "#1d52b0", B2: "#2f7fe8", B3: "#6eb3ff", B4: "#cce5ff",
    G0: "#134a31", G1: "#1c804c", G2: "#2bc26a", G3: "#75eb9b", G4: "#d6ffe1",
    L0: "#1f5e32", L1: "#42bf59", L2: "#a8f582",
    D0: "#141321", D1: "#25273b", D2: "#3c425c",
    M0: "#5d6882", M1: "#9aa7bf", M2: "#e1eaf7",
    Y1: "#ffe875"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function rbox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r && (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i >= w - r && j < r && (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i < r && j >= h - r && (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (i >= w - r && j >= h - r && (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function cap(ax, ay, bx, by, r, c) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy;
        if (ex * ex + ey * ey <= r * r) dot(x, y, c);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.W4);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W4;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  function drawBin(bx, by, ramp, isLeft, f) {
    const [d0, d1, d2, d3, d4] = ramp;
    // Lower clean white body cabinet
    layer(() => {
      rbox(bx, by + 13, 23, 25, 2, (x, y) => {
        if (x === bx) return C.W4;
        if (x >= bx + 21) return C.W0;
        if (y >= by + 35) return C.W0;
        if (y === by + 13) return C.W0;
        return x < bx + 11 ? C.W3 : C.W2;
      });
      // Colored lower accent band
      box(bx + 1, by + 32, 21, 3, d2);
      box(bx + 1, by + 32, 21, 1, d3);
      box(bx + 1, by + 34, 21, 1, d1);
      // Recessed front seam & key dot
      dot(bx + 19, by + 16, C.M0);
      box(bx + 2, by + 16, 1, 14, C.W1);

      // Cute symbol icon centered on front door (NO text!)
      const ix = bx + 11, iy = by + 23;
      if (isLeft) {
        // Stylized bottle silhouette
        box(ix - 1, iy - 4, 2, 2, d0);
        rbox(ix - 2, iy - 2, 4, 7, 1, (x, y) => x < ix ? d2 : d1);
        box(ix - 1, iy - 4, 2, 1, d2);
        dot(ix - 1, iy + 1, C.W4);
      } else {
        // Stylized eco leaf / triangle emblem
        ell(ix, iy, 3.8, 3.8, (x, y, u, v, d) => d > 0.5 ? d1 : C.W3);
        dot(ix, iy - 1, d2); dot(ix - 1, iy, d1); dot(ix + 1, iy, d1);
        dot(ix, iy + 1, d0);
      }
    });

    // Domed colored hooded top cap with round slot hole
    layer(() => {
      // Domed hood body
      rbox(bx - 1, by, 25, 15, 4, (x, y) => {
        if (y === by) return d4;
        if (y === by + 1) return d3;
        if (x <= bx + 1) return d3;
        if (x >= bx + 22) return d0;
        if (y >= by + 12) return d0;
        return y < by + 7 ? d2 : d1;
      });
      // Slight glossy hood crest highlight
      box(bx + 4, by + 1, 10, 1, d4);
      // Round recessed metallic-ring throw hole
      const hx = bx + 11, hy = by + 8;
      ell(hx, hy, 5.2, 4.4, (x, y, u, v) => {
        const ang = (Math.atan2(v, u) + Math.PI * 2) % (Math.PI * 2);
        const phase = ((f + (isLeft ? 0 : 24)) % 48) / 48 * Math.PI * 2;
        const diff = Math.abs(Math.atan2(Math.sin(ang - phase), Math.cos(ang - phase)));
        if (diff < 0.55) return C.W4;
        return v < -0.2 ? C.M2 : v > 0.35 ? C.M0 : C.M1;
      });
      // Dark deep interior cavity
      ell(hx, hy + 0.3, 3.8, 3.1, (x, y, u, v) => v < -0.25 ? C.D2 : v > 0.25 ? C.D0 : C.D1);
    });
  }

  function drawScene(f) {
    const P = 48;
    const t = f / P * Math.PI * 2;

    // 1. Dark-slate base plinth connecting both bins
    layer(() => {
      rbox(7, 54, 54, 5, 1.5, (x, y) => {
        if (y === 54) return C.D2;
        if (y >= 57) return C.D0;
        return C.D1;
      });
      // Subtle floor mounting bolts
      dot(10, 56, C.M1); dot(57, 56, C.M1);
    });

    // 2. Twin recycling bins (Left: Blue, Right: Green)
    drawBin(9, 18, [C.B0, C.B1, C.B2, C.B3, C.B4], true, f);
    drawBin(36, 18, [C.G0, C.G1, C.G2, C.G3, C.G4], false, f);

    // 3. Charming swaying green eco-sprout perched between the twin bin hoods!
    const sway = Math.round(Math.sin(t) * 2.2);
    const sway2 = Math.round(Math.sin(t - 0.5) * 1.4);
    layer(() => {
      // Curved stem rising up from gap between lids
      cap(34, 21, 34 + sway2, 13, 1.0, C.L0);
      // Left heart-like sprout leaf
      ell(30 + sway * 0.7, 13 + Math.abs(sway) * 0.2, 4.0, 2.2, (x, y, u, v) => {
        if (v < -0.2 && u < 0.2) return C.L2;
        if (v > 0.3) return C.L0;
        return C.L1;
      });
      // Right smaller sprout leaf
      ell(38 + sway * 0.8, 11 + Math.abs(sway) * 0.2, 3.6, 2.0, (x, y, u, v) => {
        if (v < -0.2) return C.L2;
        return C.L1;
      });
      dot(30 + sway * 0.7, 12, C.W4);
    });

    // 4. Rim sparkle pops on blue & green holes alternately
    const bSp = (f + 4) % 48;
    if (bSp < 10) {
      cross(24, 23, [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][bSp], C.B4);
    }
    const gSp = (f + 28) % 48;
    if (gSp < 10) {
      cross(51, 23, [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][gSp], C.G4);
    }
    // Tiny floating leaf-breeze glint
    const fSp = (f + 16) % 48;
    if (fSp < 14) {
      const fx = 39 + Math.round(Math.sin(fSp * 0.4) * 2);
      const fy = 10 - Math.floor(fSp * 0.35);
      dot(fx, fy, C.L2);
      if (fSp < 8) dot(fx + 1, fy, C.Y1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_recycle_bin_16bit;
}
]);
