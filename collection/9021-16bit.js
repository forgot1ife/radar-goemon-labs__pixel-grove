window.pixelBatch("9021-16bit",[
function(){
const dev_desktop_pc_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function span(x0, y0, x1, y1, c) {
    const s = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= s; i++) dot(x0 + (x1 - x0) * i / s, y0 + (y1 - y0) * i / s, c);
  }
  function quad(pts, fillFn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fillFn === "function" ? fillFn(x, y) : fillFn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
        } else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) {
          buf[i] = edge;
        }
      }
    }
  }

  function drawTower(f) {
    const pwr = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    const hdd = (f * 7 + (f >> 2) * 3) % 11 < 4;
    layer(() => {
      // rubber feet
      box(43, 52, 4, 2, "#1c1f2e");
      box(56, 49, 4, 2, "#1c1f2e");
      // right side panel (darker cool slate)
      quad([[54, 15], [61, 13], [61, 48], [54, 52]], (x, y) => {
        if (y < 18) return "#363e57";
        if (x === 55 && y > 18 && y < 48) return "#1f2436";
        if (y > 44) return "#1c2030";
        return ((x + y) % 7 === 0 && x > 56 && y > 22 && y < 42) ? "#293045" : "#24293d";
      });
      // recessed side vents
      for (let i = 0; i < 6; i++) {
        span(56, 30 + i * 2, 59, 28 + i * 2, "#151826");
        span(56, 31 + i * 2, 59, 29 + i * 2, "#353d56");
      }
      // top panel (lit)
      quad([[41, 13], [49, 11], [61, 13], [54, 15]], (x, y) => {
        if (y === 12 && x > 45 && x < 55) return "#7480a6";
        return y <= 13 ? "#5a6485" : "#444d6b";
      });
      // top panel specular edge
      span(42, 13, 53, 15, "#8390b8");
      // front bezel
      quad([[41, 13], [54, 15], [54, 52], [41, 52]], (x, y) => {
        if (x === 41 || x === 42) return y < 24 ? "#596385" : "#454e6e";
        if (x === 53) return "#202536";
        if (y === 14) return "#6b7699";
        if (y > 48) return "#222738";
        return "#2e354d";
      });
      // inner chamfer groove on front bezel
      box(43, 17, 9, 1, "#1b1f30");
      box(43, 18, 9, 4, "#23283b");
      // drive bay line + eject button
      box(44, 19, 7, 1, "#3b435e");
      box(49, 20, 2, 1, "#5d688a");
      box(43, 23, 9, 1, "#1b1f30");
      // front IO ports
      box(44, 25, 2, 1, "#141824");
      box(47, 25, 2, 1, "#141824");
      box(44, 26, 2, 1, "#4c5c7a");
      box(47, 26, 2, 1, "#4c5c7a");
      box(50, 25, 1, 2, "#141824");
      // power button + glowing LED ring
      box(45, 29, 4, 4, "#1a1e2e");
      const ledMain = pwr > 0.65 ? "#c8ffff" : pwr > 0.35 ? "#5ce4ff" : "#2aa8f0";
      const ledGlow = pwr > 0.5 ? "#38c6ff" : "#1c6eb8";
      box(46, 30, 2, 2, ledMain);
      dot(45, 30, ledGlow); dot(48, 30, ledGlow);
      dot(45, 31, ledGlow); dot(48, 31, ledGlow);
      dot(46, 29, ledGlow); dot(47, 29, ledGlow);
      // HDD flicker dot
      dot(50, 31, hdd ? "#78ff9b" : "#1e3d35");
      dot(50, 30, hdd ? "#d6ffe0" : "#182924");
      // lower intake grille slats
      box(43, 35, 9, 14, "#191d2c");
      for (let y = 36; y <= 47; y += 2) {
        box(44, y, 7, 1, y === 36 ? "#495373" : "#384059");
        dot(44, y, "#596488");
      }
      // glowing blue strip along inner vent
      const strip = pwr > 0.5 ? "#30a6f5" : "#1a5b9c";
      for (let y = 36; y <= 46; y += 2) dot(47, y, strip);
      // glint near corner
      dot(42, 15, "#a6b5db");
      dot(43, 15, "#7e8bb3");
    });
  }

  function drawMonitor(f) {
    layer(() => {
      // stand base (3/4 rounded trapezoid)
      quad([[17, 46], [35, 46], [37, 49], [14, 49]], (x, y) => {
        if (y === 46) return "#b7c4db";
        if (y === 47) return x < 24 ? "#d9e4f5" : "#8998b5";
        if (y === 48) return "#5d6a87";
        return "#3b445c";
      });
      // monitor neck
      quad([[23, 39], [29, 39], [30, 47], [22, 47]], (x, y) => {
        if (y < 41) return "#272d40";
        if (x < 25) return "#7f8fad";
        if (x < 27) return "#a8b7d1";
        return "#4a5570";
      });
      // back edge depth of monitor on right
      quad([[41, 15], [43, 16], [43, 40], [41, 41]], "#1d2233");
      // main bezel
      quad([[8, 14], [42, 14], [42, 41], [8, 41]], (x, y) => {
        if (y === 14) return x < 28 ? "#6c779c" : "#4f5878";
        if (x === 8) return y < 28 ? "#5c678a" : "#424a69";
        if (x === 41) return "#212638";
        if (y === 40) return "#252b40";
        if (y >= 37) return x < 20 ? "#3c445e" : "#2f354d";
        return "#272d42";
      });
      // bottom chin metallic trim + status LED
      box(9, 37, 32, 1, "#4d5775");
      dot(25, 39, "#7d8aad");
      dot(38, 39, (f % 24) < 16 ? "#58f2ff" : "#1e7a99");
      dot(39, 39, (f % 24) < 16 ? "#c4fbff" : "#174b63");
      // screen recess frame
      box(10, 16, 30, 20, "#0b1326");
      // screen deep navy-blue gradient + faint scope grid
      for (let y = 17; y <= 34; y++) {
        for (let x = 11; x <= 38; x++) {
          const baseC = y < 21 ? "#0e2240" : y < 28 ? "#102a4f" : "#0c1f3b";
          let c = baseC;
          if ((x - 11) % 7 === 0 || (y - 17) % 6 === 0) c = "#173c6b";
          if (y === 26) c = "#1f4e82";
          dot(x, y, c);
        }
      }
      // animated vertical level bars in background
      for (let b = 0; b < 4; b++) {
        const bx = 12 + b * 2;
        const bh = 2 + Math.round((Math.sin(f * Math.PI / 12 + b * 1.1) * 0.5 + 0.5) * 4);
        for (let k = 0; k < bh; k++) {
          dot(bx, 34 - k, k > 3 ? "#5ff0ff" : "#1c6ab5");
        }
      }
      // secondary subtle sine wave
      const ph = f * Math.PI / 24;
      let prevY2 = null;
      for (let x = 11; x <= 38; x++) {
        const wy = Math.round(25.5 + Math.sin((x - 11) * 0.34 - ph * 2) * 3.5);
        if (prevY2 !== null) span(x - 1, prevY2, x, wy, "#1c64b0");
        else dot(x, wy, "#1c64b0");
        prevY2 = wy;
      }
      // primary bright scrolling waveform
      let prevY = null;
      for (let x = 11; x <= 38; x++) {
        const s1 = Math.sin((x - 11) * 0.38 - ph * 4);
        const s2 = Math.sin((x - 11) * 0.16 + ph * 2) * 0.45;
        const wy = Math.round(25.5 + (s1 + s2) * 4.4);
        const clamped = Math.max(18, Math.min(33, wy));
        // soft cyan glow around primary trace
        dot(x, clamped - 1, "#1e6ec4");
        dot(x, clamped + 1, "#1e6ec4");
        if (prevY !== null) {
          span(x - 1, prevY, x, clamped, "#5ee8ff");
        }
        dot(x, clamped, (x + f) % 9 < 3 ? "#e6ffff" : "#80f4ff");
        prevY = clamped;
      }
      // scanning bright cursor dot riding waveform
      const cx = 11 + ((f * 1) % 28);
      const cy = Math.max(18, Math.min(33, Math.round(25.5 + (Math.sin((cx - 11) * 0.38 - ph * 4) + Math.sin((cx - 11) * 0.16 + ph * 2) * 0.45) * 4.4)));
      dot(cx, cy, "#ffffff");
      dot(cx - 1, cy, "#bdfaff");
      dot(cx + 1, cy, "#bdfaff");
      dot(cx, cy - 1, "#7eeaff");
      dot(cx, cy + 1, "#7eeaff");
      // subtle diagonal glass reflection sheen on top-left corner
      span(12, 17, 17, 17, "#2a5d94");
      span(12, 18, 15, 18, "#3e7fc0");
      dot(12, 19, "#2a5d94");
      dot(11, 20, "#214d80");
      // soft subtle sweeping specular every loop
      const sw = (f % 48) - 8;
      if (sw >= 0 && sw <= 32) {
        for (let y = 17; y <= 34; y++) {
          const sx = 11 + sw - Math.floor((y - 17) * 0.55);
          if (sx >= 11 && sx <= 38) {
            const curC = buf[y * N + sx];
            if (curC === col("#0e2240") || curC === col("#102a4f") || curC === col("#0c1f3b")) {
              dot(sx, y, "#1d4b82");
            }
          }
        }
      }
    });
  }

  function drawKeyboard(f) {
    layer(() => {
      // keyboard chassis in slight 3/4 trapezoid
      quad([[9, 49], [43, 49], [46, 56], [6, 56]], (x, y) => {
        if (y === 49) return "#6b7799";
        if (y === 50) return "#4a5370";
        if (y >= 55) return "#272d42";
        return "#363e57";
      });
      // front edge thickness
      box(6, 56, 41, 2, "#222738");
      box(6, 55, 41, 1, "#4d5775");
      // keycap rows
      const keyRows = [
        { y: 50, x0: 10, x1: 42, w: 2, gap: 1, alt: "#cfd9ec" },
        { y: 52, x0: 9, x1: 43, w: 2, gap: 1, alt: "#e4ebf7" },
        { y: 54, x0: 8, x1: 44, w: 2, gap: 1, alt: "#d4deef" }
      ];
      keyRows.forEach((r, ri) => {
        for (let x = r.x0; x < r.x1 - 1; x += r.w + r.gap) {
          if (ri === 2 && x >= 17 && x <= 29) continue; // spacebar zone
          let c = r.alt;
          if (ri === 0 && x === r.x0) c = "#50b8ff"; // Esc accent
          if (ri === 1 && x >= r.x1 - 4) c = "#40a2f0"; // Enter accent
          box(x, r.y, r.w, 1, c);
          dot(x, r.y + 1, "#1e2333");
        }
      });
      // spacebar
      box(17, 54, 12, 1, "#eef3fc");
      box(17, 55, 12, 1, "#1e2333");
      // tiny status LED on right top corner
      dot(41, 50, (f % 24) < 12 ? "#5ef5ff" : "#256e8a");
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    // crisp mouse-cable cord hint connecting keyboard toward tower
    layer(() => {
      span(36, 48, 40, 48, "#2a3147");
      span(40, 48, 41, 46, "#3a4361");
    });
    drawTower(f);
    drawMonitor(f);
    drawKeyboard(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_desktop_pc_16bit;
},
function(){
const dev_tablet_stylus_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function roundBox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) {
          dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, w, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      disc(cx, cy, w, (x, y, dx, dy) => typeof fn === "function" ? fn(x, y, t, dx, dy) : fn);
    }
  }
  function tri(a, b, c, fn) {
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
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  function drawTablet(f) {
    const bob = Math.sin(f * Math.PI / 24);
    // side buttons nubs
    layer(() => {
      box(18, 10, 5, 2, "#626d8f");
      box(25, 10, 4, 2, "#4a5370");
    });
    // thick 3/4 metallic edge underneath tablet
    layer(() => {
      roundBox(9, 14, 46, 44, 6, (x, y) => {
        if (y > 54) return "#2f364d";
        if (x > 50) return "#3d4663";
        return "#6b7799";
      });
      // main black rounded tablet front bezel
      roundBox(9, 11, 46, 43, 6, (x, y) => {
        if (y === 11 || y === 12) return x < 34 ? "#687396" : "#495270";
        if (x === 9 || x === 10) return y < 32 ? "#596385" : "#3f4866";
        if (y === 53 || x === 54) return "#1b1f30";
        return "#272d42";
      });
      // front webcam dot on top bezel
      dot(31, 13, "#141826");
      dot(32, 13, "#3b76b0");
      dot(32, 12, "#8ce0ff");
      // bright recessed screen area
      roundBox(13, 15, 38, 35, 2, (x, y) => {
        // soft sky-blue/indigo digital canvas
        if (y < 23) return "#1c2a54";
        if (y < 37) return "#203363";
        return "#19264d";
      });
      // subtle dot grid on drawing canvas
      for (let y = 18; y <= 43; y += 5) {
        for (let x = 16; x <= 48; x += 5) {
          dot(x, y, "#2e467f");
        }
      }
      // colorful shapes drawn on the tablet screen
      // 1) golden sun-circle (top-left)
      const sy = Math.round(25 + bob * 0.6);
      disc(23, sy, 5.4, (x, y, dx, dy) => {
        if (dx < -1 && dy < -1) return "#fff6b8";
        if (dx + dy < 2) return "#ffd747";
        return "#e89220";
      });
      // 2) coral-pink rounded triangle (center-right)
      const ty = Math.round(0 - bob * 0.5);
      tri([36, 20 + ty], [46, 35 + ty], [27, 35 + ty], (x, y) => {
        if (y < 25 + ty) return "#ffa8b8";
        if (x < 35) return "#ff668a";
        return "#d63b67";
      });
      // specular edge along triangle left slope
      seg(36, 20 + ty, 28, 34 + ty, 0.3, "#ffc8d4");
      // 3) mint-emerald diamond (bottom-left)
      const dyOff = Math.round(bob * 0.5);
      for (let j = -5; j <= 5; j++) {
        const w = 5 - Math.abs(j);
        for (let i = -w; i <= w; i++) {
          let c = "#2bc491";
          if (i + j < -2) c = "#b8ffe4";
          else if (i + j < 1) c = "#50e8b3";
          else if (i > 1 || j > 2) c = "#1b8a6b";
          dot(22 + i, 37 + dyOff + j, c);
        }
      }
      // 4) cyan flowing ribbon stroke across screen
      for (let x = 27; x <= 46; x++) {
        const yy = Math.round(40 + Math.sin((x - 27) * 0.4 + f * Math.PI / 24) * 1.8);
        dot(x, yy - 1, "#9ef6ff");
        dot(x, yy, "#33c9ff");
        dot(x, yy + 1, "#1e78c8");
      }
      // 5) compact color-swatch palette bar along bottom of screen (no text)
      box(15, 45, 34, 4, "#111936");
      const swatches = ["#ff5c84", "#ffd24a", "#4ce8b0", "#45c4ff", "#c484ff", "#ffffff"];
      swatches.forEach((sc, idx) => {
        box(17 + idx * 5, 46, 3, 2, sc);
      });
      // crisp diagonal glass sheen streak
      for (let k = 0; k < 14; k++) {
        const sx = 14 + k;
        const sy2 = 28 - k;
        if (sx >= 13 && sx <= 50 && sy2 >= 15 && sy2 <= 49) {
          dot(sx, sy2, "#5170ad");
          if (k < 10) dot(sx + 1, sy2, "#3a558c");
        }
      }
      // tiny soft home bar at bottom bezel
      box(27, 51, 10, 1, "#6d789c");
    });
  }

  function drawStylus(f) {
    const ph = f * Math.PI / 24;
    const tx = 41 + Math.sin(ph) * 2.4;
    const ty = 34 + Math.cos(ph * 2) * 1.4;
    const bx = tx + 17;
    const by = ty - 21;
    // soft light halo under nib on screen
    const glowR = 2 + Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 1.5);
    for (let j = -glowR; j <= glowR; j++) {
      for (let i = -glowR; i <= glowR; i++) {
        const d = i * i + j * j;
        if (d <= glowR * glowR && d > 0) {
          dot(Math.round(tx) + i, Math.round(ty) + j, d <= 2 ? "#e8fcff" : "#5be2ff");
        }
      }
    }
    // stylus pen body (white glossy cylinder with silver ring + graphite nib)
    layer(() => {
      // shadow along bottom-right
      seg(tx + 3, ty - 3, bx, by, 2.7, (x, y, t, dx, dy) => {
        if (t > 0.9) return "#8fa3c4";
        const side = dx * 0.72 + dy * 0.68;
        if (t > 0.76 && t < 0.84) return side < -0.5 ? "#d8e3f5" : "#6c7b99"; // silver tail cap ring
        if (side < -1.1) return "#ffffff";
        if (side < 0.1) return "#e8effc";
        if (side < 1.2) return "#b7c6e0";
        return "#8092b3";
      });
      // flat white/silver end cap highlight
      disc(bx, by, 2.7, (x, y, dx, dy) => dx + dy < -1 ? "#ffffff" : dx + dy < 1 ? "#dbe6f7" : "#8d9ec2");
      // tapered cone tip
      seg(tx + 1.2, ty - 1.4, tx + 3.4, ty - 4.0, 1.5, (x, y, t, dx, dy) => {
        return dx + dy < 0 ? "#d2ddf0" : "#7e90b3";
      });
      // fine dark graphite nib
      seg(tx, ty, tx + 1.4, ty - 1.7, 0.7, "#2a3047");
      dot(Math.round(tx), Math.round(ty), "#68efff");
      // tiny glossy side button groove on barrel
      const mx = tx + 6.5, my = ty - 8.2;
      seg(mx, my, mx + 2.5, my - 3.1, 0.6, "#8fa1c2");
    });
    // animated sparkle at nib
    const sp = f % 24;
    if (sp < 10) {
      const r = [0, 1, 2, 3, 2, 1, 2, 1, 0, 0][sp];
      sparkle(Math.round(tx) - 1, Math.round(ty) + 1, r, "#fff280");
    }
    const sp2 = (f + 12) % 24;
    if (sp2 < 7) {
      sparkle(Math.round(bx) - 3, Math.round(by) + 1, [0, 1, 2, 2, 1, 0, 0][sp2], "#8ceeff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawTablet(f);
    drawStylus(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_tablet_stylus_16bit;
},
function(){
const dev_wireless_mouse_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function bval(x, y) {
    return (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const s = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= s; i++) dot(x0 + (x1 - x0) * i / s, y0 + (y1 - y0) * i / s, c);
  }

  const WHITE_RAMP = ["#8090ad", "#a7b6d1", "#cbd8ec", "#e6eefb", "#ffffff"];
  const GRIP_RAMP = ["#242a3d", "#353d57", "#4b5575", "#657196"];

  function mouseShape(u, v) {
    const widthScale = u < 0 ? 0.88 + 0.12 * (1 - u * u) : 0.94 + 0.1 * Math.sin(u * 1.35);
    const thumbWave = u > -0.2 && u < 0.7 && v < 0 ? 0.08 * Math.sin((u + 0.2) * Math.PI / 0.9) : 0;
    const vv = (v + thumbWave) / widthScale;
    const d = u * u + vv * vv * 1.4;
    return { inside: d <= 1.0, d, vv };
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Big hero 3/4 ergonomic white wireless mouse filling ~80% cleanly!
    const cx = 35, cy = 35;
    const ang = -0.60;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const clickPulse = Math.max(0, Math.sin((f % 24) * Math.PI / 12) * (f % 24 < 12 ? 1 : 0));
    const clickGlow = clickPulse > 0.22;
    const scrollShift = (f % 16) * 0.5;

    // 1) Dark rubberized ergonomic skirt & sculpted thumb shelf underneath
    layer(() => {
      for (let y = 10; y <= 63; y++) {
        for (let x = 5; x <= 63; x++) {
          const dx = x - cx, dy = y - (cy + 5);
          const u = (dx * ca + dy * sa) / 26.5;
          const v = (-dx * sa + dy * ca) / 20.8;
          const s = mouseShape(u, v);
          if (!s.inside) continue;
          const lit = -0.35 * u - 0.55 * v + 0.5 * Math.sqrt(Math.max(0, 1 - s.d));
          const idx = Math.max(0, Math.min(3, Math.floor((lit + 0.4) * 3.2)));
          let c = GRIP_RAMP[idx];
          if (v < -0.45 && u > -0.35 && u < 0.65 && (x + y) % 3 === 0 && x % 2 === 0) {
            c = "#1a1f2e";
          }
          dot(x, y, c);
        }
      }
      // silver side thumb forward/back buttons
      seg(15, 42, 22, 38, "#cbd8ec");
      seg(16, 43, 23, 39, "#7080a0");
      seg(24, 36, 30, 33, "#dce7f7");
      seg(25, 37, 31, 34, "#7080a0");
    });

    // 2) Sculpted white ergonomic top shell with split buttons & glowing cyan scroll wheel
    layer(() => {
      for (let y = 6; y <= 60; y++) {
        for (let x = 5; x <= 63; x++) {
          const dx = x - cx, dy = y - cy;
          const u = (dx * ca + dy * sa) / 25.8;
          const v = (-dx * sa + dy * ca) / 20.2;
          const s = mouseShape(u, v);
          if (!s.inside) continue;
          const z = Math.sqrt(Math.max(0, 1 - s.d));
          let l = 0.25 + 0.85 * (-0.30 * u - 0.46 * v + 0.72 * z);
          l += bval(x, y) * 0.12;
          const idx = Math.max(0, Math.min(4, Math.floor(l * 4.5)));
          let c = WHITE_RAMP[idx];

          // soft cool blue glow reflected from glowing scroll wheel
          const wx = u + 0.46;
          const wy = v;
          if (wx * wx * 10 + wy * wy * 22 < 2.2) {
            c = l > 0.72 ? "#ccf0ff" : "#8dd0fa";
          }
          // crisp split seam separating left/right buttons from palm rest
          const btnArc = Math.abs(u - (-0.18 + v * v * 0.20));
          if (btnArc < 0.04) c = "#505d7a";
          else if (u < -0.18 + v * v * 0.20 && Math.abs(v) < 0.042) c = "#3e4a66";

          // left button click highlight flash
          if (u < -0.22 + v * v * 0.2 && v < -0.055 && clickGlow) {
            c = clickPulse > 0.7
              ? (s.d > 0.75 ? "#75e0ff" : "#e3fbff")
              : (s.d > 0.75 ? "#57bdff" : "#b8eeff");
          }
          // subtle right button glow pulse on alternate beat
          if (u < -0.22 && v > 0.055 && u > -0.7 && (f >= 24 && f < 36)) {
            c = s.d > 0.7 ? "#82deff" : "#dcf7ff";
          }
          // dark recessed slot cavity housing scroll wheel
          if (u > -0.72 && u < -0.24 && Math.abs(v) < 0.16) {
            c = "#1a2236";
          }
          dot(x, y, c);
        }
      }

      // subtle silver ergonomic arch emblem dot on palm
      dot(44, 28, "#b0bfd6");
      dot(45, 28, "#dce6f5");
      dot(45, 27, "#c6d3e8");

      // crisp DPI button dot directly behind scroll wheel
      seg(30, 32, 34, 30, "#414e6b");
      dot(31, 31, (f % 24) < 12 ? "#5ee8ff" : "#226cb5");
      dot(32, 30, (f % 24) < 12 ? "#e6fcff" : "#3a9be8");

      // big glowing ribbed blue scroll wheel spinning smoothly!
      for (let y = 24; y <= 44; y++) {
        for (let x = 15; x <= 33; x++) {
          const dx = x - 24.8, dy = y - 34.4;
          const u = (dx * ca + dy * sa) / 6.2;
          const v = (-dx * sa + dy * ca) / 3.0;
          if (u * u + v * v > 1.0) continue;
          const groove = ((u * 4.5 + scrollShift) % 1 + 1) % 1;
          let wc = "#299fff";
          if (u * u + v * v > 0.74) wc = "#154ea8";
          else if (groove < 0.34) wc = "#0f6cd4";
          else if (groove < 0.62) wc = "#66d8ff";
          else wc = "#e0fbff";
          if (v < -0.45 && groove >= 0.45) wc = "#ffffff";
          dot(x, y, wc);
        }
      }
    }, K);

    // 3) Clean bright click sparkle & airy wireless arcs (no heavy black outline clutter!)
    if (clickGlow) {
      const r = clickPulse > 0.65 ? 3 : 2;
      const sx = 17, sy = 20;
      dot(sx, sy, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r ? "#5cdfff" : "#ffffff";
        dot(sx - k, sy, c); dot(sx + k, sy, c);
        dot(sx, sy - k, c); dot(sx, sy + k, c);
      }
    }

    // sleek airy wireless wave arcs cleanly above top-left corner
    const wp = (f % 24) / 24;
    for (let arcIdx = 0; arcIdx < 2; arcIdx++) {
      const phase = (wp + arcIdx * 0.5) % 1;
      if (phase > 0.8) continue;
      const rr = 6 + phase * 6;
      const c = phase < 0.4 ? "#2ea8ff" : "#70e0ff";
      for (let a = -0.7; a <= 0.45; a += 0.16) {
        const ax = Math.round(18 + Math.cos(a - 2.35) * rr);
        const ay = Math.round(19 + Math.sin(a - 2.35) * rr);
        if (ax >= 4 && ay >= 4) dot(ax, ay, c);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_wireless_mouse_16bit;
},
function(){
const dev_gaming_headset_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, (x, y, dx, dy) => typeof fn === "function" ? fn(x, y, t, dx, dy) : fn);
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const pulse = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    const ledBright = pulse > 0.72 ? "#e8fcff" : pulse > 0.35 ? "#6fe0ff" : "#2fa8ff";
    const ledMid = pulse > 0.55 ? "#38bfff" : "#1876db";
    const ledDim = pulse > 0.4 ? "#1c61bf" : "#123c7d";

    // 1) Animated sound wave arcs outside both earcups
    layer(() => {
      for (let w = 0; w < 2; w++) {
        const ph = ((f / 24) + w * 0.5) % 1;
        const dist = 1 + ph * 6;
        const c = ph < 0.38 ? "#e8fcff" : ph < 0.72 ? "#59dcff" : "#1d85e0";
        for (let a = -0.85; a <= 0.85; a += 0.14) {
          // left waves
          dot(Math.round(13 - dist * Math.cos(a * 0.7)), Math.round(37 + Math.sin(a) * (8 + dist * 0.7)), c);
          // right waves
          dot(Math.round(55 + dist * Math.cos(a * 0.7)), Math.round(37 + Math.sin(a) * (8 + dist * 0.7)), c);
        }
      }
    }, col("#13428c"));

    // 2) Inner plush headband cushion & silver slider stems
    layer(() => {
      // inner cushion arc
      for (let a = -Math.PI + 0.25; a <= -0.25; a += 0.04) {
        const cx = 34 + Math.cos(a) * 19.5;
        const cy = 33 + Math.sin(a) * 19.5;
        disc(cx, cy, 2.2, (x, y, dx, dy) => dy > 0.4 ? "#1d2133" : (Math.floor(a * 9) % 2 === 0 ? "#434c6b" : "#313852"));
      }
      // silver sliding steel forks extending toward earcups
      seg(15, 24, 15, 31, 1.3, (x, y, t, dx) => dx < 0 ? "#dce6f7" : "#7e8eab");
      seg(53, 24, 53, 31, 1.3, (x, y, t, dx) => dx < 0 ? "#dce6f7" : "#6c7a99");
      // hinge pins
      disc(15, 31, 1.8, "#93a3c2");
      disc(53, 31, 1.8, "#8090b0");
    });

    // 3) Outer padded matte-black headband shell
    layer(() => {
      for (let a = -Math.PI + 0.14; a <= -0.14; a += 0.03) {
        const cx = 34 + Math.cos(a) * 20.8;
        const cy = 30 + Math.sin(a) * 20.2;
        const topBias = -Math.sin(a);
        disc(cx, cy, 3.2 + topBias * 0.6, (x, y, dx, dy) => {
          const lit = -dx * 0.2 - dy * 0.8 + topBias * 0.8;
          if (lit > 2.4 && a < -0.7 && a > -2.5) return "#8d99bd";
          if (lit > 1.4) return "#596387";
          if (lit > 0.1) return "#363e59";
          if (lit > -1.0) return "#24293d";
          return "#181c2b";
        });
      }
      // glossy accent stripes across crown
      for (let a = -2.25; a <= -0.88; a += 0.05) {
        dot(34 + Math.cos(a) * 23.0, 30 + Math.sin(a) * 22.0, "#7f8cb5");
        dot(34 + Math.cos(a) * 22.0, 30 + Math.sin(a) * 21.0, "#a8b5db");
      }
      // side adjuster blocks
      ellipse(14.5, 25, 3.2, 2.2, (x, y, u, v) => v < -0.2 ? "#697599" : "#2d344d");
      ellipse(53.5, 25, 3.2, 2.2, (x, y, u, v) => v < -0.2 ? "#697599" : "#2d344d");
    });

    // 4) Plush leatherette inner ear cushions
    layer(() => {
      ellipse(22.5, 39, 5.2, 11.2, (x, y, u, v) => {
        if (Math.abs(v) > 0.85) return "#1e2336";
        if (u > 0.25) return "#1a1e2e";
        if (u < -0.35 && Math.abs(v) < 0.6) return "#4c5675";
        return "#313852";
      });
      ellipse(45.5, 39, 5.2, 11.2, (x, y, u, v) => {
        if (Math.abs(v) > 0.85) return "#1e2336";
        if (u < -0.25) return "#1a1e2e";
        if (u > 0.35 && Math.abs(v) < 0.6) return "#4c5675";
        return "#313852";
      });
      // soft subtle pleat ticks on cushions
      for (let k = -6; k <= 6; k += 4) {
        dot(24, 39 + k, "#1a1d2b");
        dot(44, 39 + k, "#1a1d2b");
      }
    });

    // 5) Main chunky outer earcup housings with pulsing glowing BLUE LED rings
    layer(() => {
      // left earcup housing (angled slightly toward viewer)
      ellipse(16.5, 39, 6.2, 11.8, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.72 && d < 0.92 && u < 0.25) return ledDim;
        const lit = -u * 0.6 - v * 0.5;
        if (lit > 0.55) return "#626e94";
        if (lit > 0.0) return "#39415c";
        if (lit > -0.5) return "#24293d";
        return "#191d2c";
      });
      // left glowing blue LED ring
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const rx = 15.6 + Math.cos(a) * 3.4;
        const ry = 39 + Math.sin(a) * 6.8;
        dot(rx, ry, ledMid);
        if (a < Math.PI * 1.4 && a > -0.4) dot(rx + 0.4, ry, ledBright);
      }
      // center hub cap on left earcup
      ellipse(15.6, 39, 2.2, 4.4, (x, y, u, v) => u + v < -0.3 ? "#5a668a" : "#252b40");
      dot(15, 37, "#9bb0d4");

      // right earcup housing
      ellipse(51.5, 39, 6.2, 11.8, (x, y, u, v) => {
        const lit = -u * 0.5 - v * 0.5;
        if (lit > 0.55) return "#59648a";
        if (lit > 0.0) return "#323952";
        return "#1d2233";
      });
      // right glowing blue LED ring
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const rx = 52.4 + Math.cos(a) * 3.4;
        const ry = 39 + Math.sin(a) * 6.8;
        dot(rx, ry, ledMid);
        if (a > 0.3 && a < Math.PI * 1.2) dot(rx - 0.3, ry, ledBright);
      }
      // center hub cap on right earcup
      ellipse(52.4, 39, 2.2, 4.4, (x, y, u, v) => u + v < -0.3 ? "#4c5678" : "#22273b");
      dot(52, 37, "#8295bd");
    });

    // 6) Flexible boom microphone curving forward from left earcup
    layer(() => {
      // curved gooseneck arm
      let px = 17, py = 47;
      for (let i = 1; i <= 14; i++) {
        const t = i / 14;
        const nx = 17 + t * 14.5;
        const ny = 47 + Math.sin(t * Math.PI * 0.65) * 9.5;
        seg(px, py, nx, ny, 1.15, (x, y, st, dx, dy) => dy < -0.2 ? "#657196" : "#292f45");
        px = nx; py = ny;
      }
      // silver pivot cap on earcup
      disc(17, 46, 2.0, (x, y, dx, dy) => dx + dy < -0.4 ? "#dbe5f7" : "#6c7a99");
      // foam microphone capsule tip with tiny blue status dot
      ellipse(33, 55.5, 4.2, 2.7, (x, y, u, v) => {
        if (u * u + v * v < 0.7 && (x + y) % 2 === 0 && v > -0.2) return "#22273b";
        if (v < -0.35) return "#5f6b8f";
        return "#313852";
      });
      dot(35.5, 55.5, ledBright);
      dot(34.5, 55.5, ledMid);
    });

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_gaming_headset_16bit;
},
function(){
const dev_sd_card_reader_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const s = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= s; i++) dot(x0 + (x1 - x0) * i / s, y0 + (y1 - y0) * i / s, c);
  }
  function poly(pts, fn) {
    let y0 = N, y1 = 0, x0 = N, x1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // 0..11 card glides in, 12..29 seated + blue LED lit, 30..41 glides out, 42..47 rests out
    let slide = 0;
    if (f < 12) slide = easeOutCubic(f / 12);
    else if (f < 30) slide = 1;
    else if (f < 42) slide = 1 - easeOutCubic((f - 30) / 12);

    const cardShift = Math.round(slide * 10);
    const ledOn = f >= 10 && f <= 31;
    const ledPeak = f >= 12 && f <= 20;

    // 1) Short braided USB cable stub & plug emerging from back-right side of reader
    layer(() => {
      seg(55, 29, 60, 27, "#2a3147");
      seg(55, 30, 60, 28, "#3e4866");
      seg(55, 31, 60, 29, "#1c2133");
      poly([[58, 25], [63, 23], [63, 28], [58, 30]], (x, y) => {
        if (y <= 25) return "#e6effc";
        if (y === 26) return "#b8c7e0";
        return "#6b7996";
      });
      dot(60, 26, "#4d5975");
      dot(61, 27, "#4d5975");
    });

    // 2) Crisp sleek brushed-silver horizontal-3/4 card reader body!
    layer(() => {
      // right chamfered silver end wall
      poly([[54, 24], [58, 27], [58, 41], [54, 44]], (x, y) => y < 30 ? "#9fb0cc" : y > 39 ? "#4f5c78" : "#6f7f9c");
      // clean brushed-silver front vertical face (flat & sleek!)
      poly([[16, 30], [54, 30], [54, 44], [16, 44]], (x, y) => {
        if (y === 30) return "#f2f7ff";
        if (y === 43) return "#535f7a";
        if (y >= 41) return "#707f9c";
        return x < 34 ? "#aebdd4" : "#96a6c2";
      });
      // wide recessed dark card slot mouth on left front face
      box(19, 34, 23, 5, "#151a29");
      box(19, 34, 23, 1, "#2f374d");
      box(19, 39, 23, 1, "#dce6f5");
      // secondary tiny microSD slot on lower right
      box(45, 36, 6, 3, "#151a29");
      box(45, 39, 6, 1, "#dce6f5");

      // sleek parallel-edged brushed-aluminum top deck
      poly([[22, 22], [58, 22], [54, 30], [16, 30]], (x, y) => {
        const brushed = ((x + y * 3) % 6 === 0);
        if (y <= 23) return "#f7faff";
        if (y <= 26) return brushed ? "#e6effc" : "#d4dfef";
        return brushed ? "#cbd8ec" : "#b8c7e0";
      });
      // crisp top-front specular edge line
      seg(17, 30, 53, 30, "#ffffff");

      // subtle diagonal sheen sweep across aluminum top while card is seated
      if (f >= 13 && f <= 26) {
        const sw = 20 + (f - 13) * 2.8;
        for (let y = 22; y <= 29; y++) {
          const sx = Math.round(sw + (y - 22) * 0.7);
          if (sx >= 20 && sx <= 54) dot(sx, y, "#ffffff");
        }
      }

      // status jewel LED indicator cleanly embedded on top-right deck
      box(44, 25, 6, 3, "#364059");
      if (ledOn) {
        box(45, 26, 4, 1, ledPeak ? "#e8fcff" : "#5ce4ff");
        dot(44, 26, "#2a9dff"); dot(49, 26, "#2a9dff");
        dot(46, 25, "#4ac8ff"); dot(47, 27, "#4ac8ff");
      } else {
        box(45, 26, 4, 1, "#1e3d63");
      }
    });

    // 3) Bright blue SD card sliding smoothly straight DOWN/INTO the front horizontal slot!
    // Wait: front slot is centered horizontally (x: 19..42, y: 34..39) -> card sticks straight out toward bottom-left!
    const topEdgeY = 38 - cardShift; // slides smoothly UP INTO the dark horizontal slot mouth (y=36..38)!
    layer(() => {
      for (let j = 0; j < 22; j++) {
        const py = topEdgeY + j;
        if (py < 36) continue; // hidden inside the dark card slot mouth!
        if (py > 59) continue;
        // slight 3/4 horizontal trapezoid slant so card comes right toward viewer!
        const slant = Math.round((py - 38) * -0.18);
        const w = 22;
        for (let i = 0; i < w; i++) {
          // classic SD clipped corner on bottom-right/top-right
          if (i >= 18 && j < 4 && (i - 18) + (3 - j) > 4) continue;
          // tiny side write-protect lock notch on left flank
          if (i === 0 && j >= 12 && j <= 15) continue;

          const px = 20 + i + slant;
          let c = "#2378e6";
          if (j <= 2) c = "#13479c"; // contact recess shadow
          else if (i <= 1) c = "#55b0ff";
          else if (i >= 20 || j >= 20) c = "#124294";
          else if (j <= 6) c = "#3192f5";

          // shiny gold contact pins peeking along top edge before entering slot!
          if (j >= 0 && j <= 4 && i >= 3 && i <= 16) {
            c = (i % 3 === 0) ? "#133a7a" : ((i + j) % 2 === 0 ? "#ffe880" : "#e3a624");
          }

          // clean graphic white & cyan label design (ZERO text!)
          if (j >= 7 && j <= 17 && i >= 3 && i <= 18) {
            if (j <= 10) c = "#f2f8ff";
            else if (j <= 13) c = "#5ad4ff";
            else c = "#1963c9";
            if (i >= 5 && i <= 10 && j === 8) c = "#2680eb";
            if (i === 14 && j >= 8 && j <= 16) c = "#e0f6ff";
          }

          // tiny white write-protect lock tab
          if (i === 1 && j >= 12 && j <= 15) c = "#e8f2ff";
          dot(px, py, c);
        }
      }
      // thick dark plastic bottom bevel edge on exposed front of card
      const botY = topEdgeY + 22;
      if (botY <= 58) {
        for (let i = 0; i < 22; i++) {
          dot(20 + i + Math.round((botY - 38) * -0.18), botY, "#0f3373");
        }
      }
    });

    // crisp silver front rim drawn across slot lip so card visibly passes INSIDE slot!
    box(19, 34, 23, 2, "#151a29");
    box(18, 33, 25, 1, "#e8f0fc");

    // 4) Bright blue sparkle when card clicks in & LED glows
    if (ledOn) {
      const r = f >= 12 && f <= 16 ? [1, 2, 3, 2, 1][f - 12] : (f >= 21 && f <= 24 ? [0, 1, 2, 1][f - 21] : 0);
      if (r > 0) sparkle(47, 23, r, "#88f0ff");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_sd_card_reader_16bit;
},
function(){
const dev_charging_dock_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const s = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= s; i++) dot(x0 + (x1 - x0) * i / s, y0 + (y1 - y0) * i / s, c);
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function roundBox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    const pulse = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    const blueGlow = Math.sin(f * Math.PI / 24) * 0.5 + 0.5;

    // 1) White charging cord curving gently out behind dock
    layer(() => {
      for (let i = 0; i <= 14; i++) {
        const x = 49 + i * 0.65;
        const y = 49 + Math.sin(i * 0.45) * 1.4 - (i > 10 ? (i - 10) * 0.8 : 0);
        dot(x, y - 1, "#d5e0f0");
        dot(x, y, "#9baac7");
        dot(x, y + 1, "#667491");
      }
    });

    // 2) Angled white charging dock backrest & wide pedestal base
    layer(() => {
      // angled rear white stand slab supporting the phone
      poly([[27, 13], [46, 15], [52, 47], [38, 49]], (x, y) => {
        if (x < 33) return "#ffffff";
        if (x < 43) return y < 30 ? "#eef4fc" : "#d4dfef";
        if (x > 48) return "#8fa0bd";
        return "#b2c1d9";
      });
      // back top chamfer thickness
      poly([[27, 13], [46, 15], [44, 12], [26, 11]], "#f7faff");
      // wide rounded white pedestal base (3/4 perspective)
      poly([[15, 45], [49, 45], [55, 55], [12, 55]], (x, y) => {
        if (y === 45 || y === 46) return x < 34 ? "#ffffff" : "#dce6f5";
        if (y < 51) return x < 30 ? "#e8effa" : "#c5d3e8";
        return "#9aaac7";
      });
      // front thick beveled edge of dock base
      box(12, 55, 44, 4, "#aebdd4");
      box(12, 55, 44, 1, "#f2f7ff");
      box(12, 58, 44, 1, "#6e7e9c");
      // darker rubberized anti-slip bottom rim
      box(14, 59, 40, 1, "#2f374d");
      // slight recess groove for phone cradle shelf
      poly([[16, 48], [46, 48], [48, 51], [15, 51]], "#7d8eab");
    });

    // 3) Smartphone seated upright in the dock cradle
    layer(() => {
      // phone side thickness (metallic right edge)
      poly([[42, 10], [45, 11], [44, 48], [41, 49]], (x, y) => y < 25 ? "#8b9ab8" : "#4b5570");
      // slanted rounded dark charcoal phone body
      roundBox(20, 9, 23, 41, 4, (x, y) => {
        if (y === 9) return "#7c89ad";
        if (x === 20) return "#596487";
        if (x === 42 || y === 49) return "#1c2133";
        return "#272d42";
      });
      // tiny power/volume side buttons
      box(43, 18, 1, 5, "#5c688a");
      box(43, 25, 1, 4, "#4b5570");
      // speaker slit & front camera dot
      box(29, 11, 5, 1, "#141826");
      dot(27, 11, "#3d6aa3");
      // deep dark-emerald glowing glass screen
      roundBox(22, 13, 19, 34, 2, (x, y) => {
        const dist = Math.hypot((x - 31.5) / 9, (y - 30) / 14);
        if (dist < 0.55) return pulse > 0.5 ? "#18594c" : "#12423d";
        if (dist < 0.9) return "#103242";
        return "#0c1f30";
      });
      // expanding green energy pulse ring on screen
      const rr = 5.5 + pulse * 4.2;
      for (let a = 0; a < Math.PI * 2; a += 0.2) {
        const rx = Math.round(31 + Math.cos(a) * rr);
        const ry = Math.round(29 + Math.sin(a) * rr);
        if (rx >= 23 && rx <= 39 && ry >= 15 && ry <= 44) {
          dot(rx, ry, pulse > 0.6 ? "#52f094" : "#1a8052");
        }
      }
      // rising green charge bar segments near bottom of screen (NO numbers/text!)
      const bars = 1 + Math.floor((f % 48) / 12);
      for (let b = 0; b < 3; b++) {
        const by = 43 - b * 2;
        const lit = b < bars;
        box(26, by, 11, 1, lit ? (b === bars - 1 ? "#a6ffc2" : "#34e07c") : "#163847");
      }
      // tiny rising energy spark pixels inside screen
      for (let s = 0; s < 3; s++) {
        const sy = 42 - ((f + s * 16) % 26);
        const sx = 25 + s * 6 + Math.round(Math.sin((f + s * 9) * 0.2) * 1.5);
        if (sy > 15 && sy < 41) dot(sx, sy, s % 2 === 0 ? "#b8ffd0" : "#3ee885");
      }
      // subtle diagonal glass reflection sheen
      const sw = (f % 48) - 10;
      for (let k = 0; k < 14; k++) {
        const sx = 23 + k;
        const sy = 27 - k;
        if (sx >= 22 && sx <= 40 && sy >= 13 && sy <= 45) dot(sx, sy, "#28616e");
      }
      if (sw >= 0 && sw <= 26) {
        for (let k = 0; k < 18; k++) {
          const sx = 22 + sw - Math.floor(k * 0.5);
          const sy = 14 + k * 1.7;
          if (sx >= 22 && sx <= 40 && sy >= 13 && sy <= 46) dot(sx, Math.round(sy), "#5ad6a8");
        }
      }
      // glowing emerald-lime charging lightning bolt icon centered on screen
      const boltMain = pulse > 0.72 ? "#d9ffe3" : pulse > 0.35 ? "#69ff99" : "#2be072";
      const boltShade = pulse > 0.5 ? "#21bf62" : "#128547";
      BOLT.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === "X") {
            const bx = 26 + i;
            const by = 22 + j;
            let c = boltMain;
            if (i < 4 && j >= 5 && j <= 6) c = "#f2fff5";
            else if (i >= 5 && j >= 6) c = boltShade;
            else if (j <= 2 && i >= 6) c = "#ffffff";
            dot(bx, by, c);
          }
        }
      });
      // home bar indicator
      box(29, 47, 5, 1, "#627394");
    });

    // 4) White front cradle lip holding the phone bottom
    layer(() => {
      poly([[19, 46], [44, 46], [45, 51], [18, 51]], (x, y) => {
        if (y === 46) return "#ffffff";
        if (y === 47) return "#e3ecfa";
        if (y >= 50) return "#8d9ebb";
        return "#c6d3e8";
      });
      // slight recess for phone edge
      box(20, 46, 22, 1, "#9aaac7");
    });

    // 5) Glowing BLUE status LED bar on front base of dock
    const ledCore = blueGlow > 0.65 ? "#e6fcff" : blueGlow > 0.3 ? "#6be0ff" : "#2ba4ff";
    const ledAura = blueGlow > 0.45 ? "#2598f0" : "#185cb5";
    box(27, 56, 14, 1, ledCore);
    box(26, 56, 1, 1, ledAura);
    box(41, 56, 1, 1, ledAura);
    box(29, 55, 10, 1, blueGlow > 0.6 ? "#91eaff" : "#d8e6f7");
    dot(28, 57, ledAura);
    dot(39, 57, ledAura);
    if (blueGlow > 0.7) {
      box(31, 56, 6, 1, "#ffffff");
    }

    // crisp twinkle near top corner of phone when bolt pulses brightest
    if (pulse > 0.78) {
      const r = pulse > 0.92 ? 2 : 1;
      dot(16, 16, "#ffffff");
      for (let k = 1; k <= r; k++) {
        dot(16 - k, 16, "#8cffb8"); dot(16 + k, 16, "#8cffb8");
        dot(16, 16 - k, "#8cffb8"); dot(16, 16 + k, "#8cffb8");
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_charging_dock_16bit;
},
function(){
const dev_wifi_router_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, (x, y, dx, dy) => typeof fn === "function" ? fn(x, y, t, dx, dy) : fn);
    }
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // 1) Pulsing cyan-white radio wave arcs radiating from both antenna tips!
    const drawWaves = (tx, ty, phaseOffset) => {
      layer(() => {
        for (let w = 0; w < 2; w++) {
          const ph = ((f / 24) + w * 0.5 + phaseOffset) % 1;
          if (ph > 0.85) continue;
          const r = 4 + ph * 8;
          const c = ph < 0.35 ? "#e8fcff" : ph < 0.65 ? "#5de0ff" : "#2296f0";
          for (let a = -0.95; a <= 0.95; a += 0.14) {
            const ax = Math.round(tx + Math.sin(a) * r);
            const ay = Math.round(ty - Math.cos(a) * r * 0.72);
            dot(ax, ay, c);
          }
          // lower side arcs flanking tip
          if (r > 6) {
            for (let side of [-1, 1]) {
              for (let a = -0.4; a <= 0.55; a += 0.22) {
                dot(Math.round(tx + side * r * 0.95), Math.round(ty + Math.sin(a) * r * 0.55), c);
              }
            }
          }
        }
      }, 0);
    };
    drawWaves(19, 15, 0);
    drawWaves(49, 15, 0.25);

    // 2) Two tall matte-black hinged antennas
    const drawAntenna = (bx, by, tx, ty) => {
      layer(() => {
        // thick cylindrical matte-black shaft
        seg(bx, by, tx, ty, 2.2, (x, y, t, dx) => {
          if (t > 0.86) return dx < 0 ? "#8e9abf" : "#404866"; // silver collar tip hint
          if (dx < -1.0) return "#707ba1";
          if (dx < 0.0) return "#434c6b";
          if (dx < 1.1) return "#272c40";
          return "#181c2b";
        });
        // glossy rounded cap tip
        disc(tx, ty, 2.2, (x, y, dx, dy) => dx + dy < -0.5 ? "#929ec2" : dx + dy < 0.8 ? "#454f6e" : "#1c2033");
        // tiny glowing pulse dot at tip
        const glow = Math.sin(f * Math.PI / 12 + bx) > 0.2;
        if (glow) dot(tx, ty - 1, "#d9fbff");
        // hinged swivel knuckle at base
        disc(bx, by, 3.0, (x, y, dx, dy) => {
          if (dy < -1 && dx < 0) return "#6b7799";
          if (dy > 1) return "#191d2c";
          return "#313852";
        });
        dot(bx - 1, by - 1, "#9aa8cc");
      });
    };
    drawAntenna(22, 34, 19, 15);
    drawAntenna(46, 34, 49, 15);

    // 3) Chunky sleek white wireless router body in 3/4 view
    layer(() => {
      // small dark rubber feet underneath
      box(12, 54, 6, 3, "#212638");
      box(50, 54, 6, 3, "#212638");

      // right tapered side edge (cool shadow)
      poly([[56, 32], [60, 42], [60, 54], [56, 54]], (x, y) => y < 44 ? "#aebdd4" : "#7989a6");
      // left side bevel
      poly([[12, 32], [8, 42], [8, 54], [12, 54]], (x, y) => y < 44 ? "#dce6f5" : "#9aaac7");

      // sloped white top deck
      poly([[12, 32], [56, 32], [60, 43], [8, 43]], (x, y) => {
        if (y <= 34) return "#f7faff";
        if (y <= 38) return x < 38 ? "#eef4fc" : "#d8e3f2";
        return x < 32 ? "#dae4f5" : "#bccae0";
      });
      // front specular bevel highlight line
      for (let x = 9; x <= 59; x++) dot(x, 43, "#ffffff");
      // sculpted cooling vent slots across top deck
      for (let i = 0; i < 9; i++) {
        const vx = 16 + i * 4;
        box(vx, 36, 2, 4, "#6c7b99");
        dot(vx, 36, "#3d4761");
        dot(vx, 39, "#e8effa");
      }

      // front vertical rounded panel
      poly([[8, 44], [60, 44], [59, 54], [9, 54]], (x, y) => {
        if (y === 44) return "#eaf1fc";
        if (y === 53) return "#7c8ca8";
        if (y >= 51) return "#9aaac7";
        return x < 24 ? "#d4dfef" : "#bccae0";
      });

      // recessed dark-slate status LED visor band across the front
      poly([[13, 46], [55, 46], [54, 51], [14, 51]], (x, y) => {
        if (y === 46) return "#1b2030";
        if (y === 50) return "#3d4763";
        return "#272e45";
      });

      // Three glowing green status LEDs alternating cleanly!
      const seq = [
        [2, 1, 0], [2, 2, 0], [1, 2, 1], [0, 2, 2],
        [0, 1, 2], [1, 0, 2], [2, 1, 1], [2, 2, 2]
      ];
      const state = seq[Math.floor(f / 6) % seq.length];
      const ledXs = [21, 34, 47];
      ledXs.forEach((lx, idx) => {
        const lv = state[idx];
        const core = lv === 2 ? "#e8fff0" : lv === 1 ? "#45f08c" : "#154a36";
        const glow = lv === 2 ? "#54ff9a" : lv === 1 ? "#1eb864" : "#1b2436";
        box(lx - 1, 47, 4, 3, glow);
        box(lx, 48, 2, 1, core);
        if (lv === 2) {
          dot(lx - 2, 48, "#22b867");
          dot(lx + 3, 48, "#22b867");
          dot(lx, 47, "#baffcf");
          dot(lx + 1, 47, "#baffcf");
        }
      });

      // tiny geometric signal-bar emblem between LEDs (pure decorative dots, no text)
      dot(27, 49, "#697799");
      dot(28, 48, "#697799");
      dot(40, 49, "#697799");
      dot(41, 48, "#697799");

      // soft glossy sweep across white front panel
      const sw = (f % 48) * 1.4 - 6;
      for (let y = 44; y <= 53; y++) {
        const sx = Math.round(sw + (y - 44) * 0.6);
        if (sx >= 10 && sx <= 58 && (y < 46 || y > 51)) {
          dot(sx, y, "#ffffff");
        }
      }
    });

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_wifi_router_16bit;
},
function(){
const dev_mirrorless_camera_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function roundBox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // timing: lamp blinks gently (16..28), shutter presses tiny dip at frame 24, lens glints across 20..36
    const lampOn = f >= 14 && f <= 26 && (Math.floor(f / 3) % 2 === 0);
    const shutterDip = (f === 24 || f === 25) ? 1 : 0;

    // 1) Top dials, red shutter button, viewfinder prism hump & side strap lugs
    layer(() => {
      // side metallic strap lugs
      box(7, 29, 3, 5, "#8d9cb8");
      dot(8, 30, "#d8e3f5"); dot(8, 32, "#4b5670");
      box(58, 29, 3, 5, "#7483a3");
      dot(59, 30, "#c8d5eb"); dot(59, 32, "#3f4963");

      // ribbed metallic exposure dial on right-top
      box(46, 17, 9, 4, "#4b5670");
      for (let x = 46; x <= 54; x += 2) {
        box(x, 17, 1, 4, "#d0dcef");
      }
      box(46, 17, 9, 1, "#f2f7ff");

      // glossy RED shutter button on left-top deck (viewer's left)
      box(14, 18 + shutterDip, 7, 3, "#5a6685"); // metallic collar
      roundBox(14, 14 + shutterDip, 7, 5, 2, (x, y) => {
        if (y === 14 + shutterDip && x <= 17) return "#ffccd1";
        if (y <= 15 + shutterDip) return "#ff5964";
        if (x >= 19 || y >= 18 + shutterDip) return "#8f1527";
        return "#d92638";
      });

      // classic viewfinder EVF hump centered on top
      for (let y = 13; y <= 22; y++) {
        const w = y < 16 ? 12 + (y - 13) * 4 : 22;
        const x0 = Math.round(34 - w / 2);
        for (let x = x0; x < x0 + w; x++) {
          let c = "#313852";
          if (y <= 14) c = x < 35 ? "#eff4fc" : "#b8c7e0";
          else if (y <= 17) c = x < 35 ? "#cad6eb" : "#8e9eb8";
          else if (x < x0 + 3) c = "#505a78";
          else if (x > x0 + w - 3) c = "#1e2336";
          dot(x, y, c);
        }
      }
      // metallic hot-shoe bracket on top of viewfinder hump
      box(29, 12, 10, 2, "#b8c7e0");
      box(30, 13, 8, 1, "#3b445e");
      box(30, 12, 6, 1, "#f0f5fc");
    });

    // 2) Main retro-modern classic black & silver camera body
    layer(() => {
      // brushed silver top plate
      roundBox(10, 20, 48, 8, 3, (x, y) => {
        if (y === 20) return "#f7faff";
        if (y === 21) return x < 36 ? "#eaf1fc" : "#cfdbed";
        if (y >= 26) return "#6b7996";
        return x < 34 ? "#d2ddf0" : "#aebdd4";
      });

      // classic matte-black textured leatherette lower chassis
      roundBox(10, 26, 48, 28, 4, (x, y) => {
        const grain = ((x * 7 + y * 13) % 5 === 0);
        if (y >= 51) return "#161926";
        if (x === 10 || x === 11) return "#4a5370";
        if (x >= 55) return "#181b29";
        if (y === 26 || y === 27) return "#424a69";
        return grain ? "#343b54" : "#24293d";
      });

      // sculpted chunky right-hand front grip (on left side of front view)
      roundBox(10, 26, 11, 28, 3, (x, y) => {
        if (x === 11 || x === 12) return y < 44 ? "#5a6587" : "#3a425e";
        if (x === 20) return "#131624";
        return ((x + y * 3) % 4 === 0) ? "#2c334a" : "#1d2233";
      });
      // classic red grip stripe accent
      box(18, 28, 2, 11, "#d92b3f");
      dot(18, 28, "#ff7882");

      // silver bottom baseplate trim
      roundBox(10, 51, 48, 4, 2, (x, y) => {
        if (y === 51) return "#cfdbed";
        if (y === 52) return "#a5b5cf";
        return "#667491";
      });

      // optical viewfinder lens rectangle on silver plate (top-right)
      box(47, 22, 6, 4, "#151926");
      box(48, 23, 4, 2, "#355c8c");
      dot(48, 23, "#9ae0ff");

      // self-timer / AF assist jewel lamp near lens mount
      box(48, 29, 4, 4, "#181c2b");
      if (lampOn) {
        box(49, 30, 2, 2, "#fff2ad");
        dot(48, 30, "#ffbe3b"); dot(51, 30, "#ffbe3b");
        dot(49, 29, "#ffbe3b"); dot(50, 32, "#ffbe3b");
      } else {
        box(49, 30, 2, 2, "#40526b");
        dot(49, 30, "#8ba2bf");
      }

      // small lens release dot button
      disc(22, 46, 1.5, "#9aa9c4");
    });

    // 3) Large protruding round glass lens barrel with knurled metallic ring & deep optics
    const lx = 35, ly = 40;
    layer(() => {
      // outer metallic mount flange
      disc(lx, ly, 15.8, (x, y, dx, dy) => {
        const l = -dx * 0.5 - dy * 0.6;
        if (l > 9) return "#f0f5fc";
        if (l > 2) return "#b4c2d9";
        if (l > -5) return "#6b7996";
        return "#363e57";
      });
      // matte black knurled focus barrel
      disc(lx, ly, 13.8, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (d > 11.4) {
          const ang = Math.atan2(dy, dx);
          const rib = Math.sin(ang * 24) > 0;
          if (dx + dy < -6) return rib ? "#7d8aad" : "#495370";
          return rib ? "#2f364d" : "#181c2b";
        }
        return dx + dy < -4 ? "#434c6b" : "#1e2336";
      });
      // crisp silver inner accent ring
      disc(lx, ly, 10.6, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (d > 9.4) {
          return -dx * 0.5 - dy * 0.6 > 0 ? "#e6eefb" : "#6c7a99";
        }
        return "#111626";
      });
      // deep curved sapphire-indigo-teal glass lens element
      disc(lx, ly, 8.8, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        // subtle lens coating sheen gradient
        if (d > 7.4) return "#0b1530";
        if (dx + dy < -4.5) return "#4cb8f0";
        if (dx + dy < -1.0) return "#1d63a6";
        if (dx > 2.2 && dy > 2.2) return "#20598a"; // warm/cool bounce reflection
        if (d < 3.4) return "#060b1c"; // deep inner aperture pupil
        return "#102854";
      });
      // tiny purple-magenta multi-coat reflection on lower-right curve
      disc(lx + 3.2, ly + 3.4, 2.0, "#6842a8");
      disc(lx + 3.8, ly + 3.8, 1.0, "#a87ef0");
      // primary crisp glossy white curved lens highlight (top-left)
      dot(lx - 4, ly - 4, "#ffffff");
      dot(lx - 3, ly - 5, "#ffffff");
      dot(lx - 5, ly - 3, "#c4f0ff");
      dot(lx - 4, ly - 3, "#ffffff");
      dot(lx - 2, ly - 5, "#9ee4ff");
      dot(lx - 3, ly - 4, "#e6fbff");
      // secondary inner tiny dot
      dot(lx - 1, ly - 2, "#8ce2ff");

      // animated sweeping glass glint across lens surface
      if (f >= 18 && f <= 36) {
        const sw = (f - 18) * 1.15 - 10;
        for (let dy = -7; dy <= 7; dy++) {
          for (let dx = -7; dx <= 7; dx++) {
            if (dx * dx + dy * dy <= 68 && Math.abs((dx - dy * 0.7) - sw) < 1.3) {
              dot(lx + dx, ly + dy, dx + dy < 0 ? "#ffffff" : "#99ecff");
            }
          }
        }
      }
    });

    // crisp star sparkles at lens glint and AF lamp
    if (f >= 23 && f <= 31) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0][f - 23];
      sparkle(lx - 4, ly - 5, r, "#88f0ff");
    }
    if (lampOn) {
      sparkle(50, 31, 2, "#ffe678");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dev_mirrorless_camera_16bit;
},
function(){
const street_crosswalk_button_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function roundBox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // timing: 0..10 idle, 11..15 button presses in, 15..34 panel lit bright blue, 35..41 releases
    let press = 0;
    if (f >= 11 && f < 15) press = (f - 11) / 4;
    else if (f >= 15 && f < 35) press = 1;
    else if (f >= 35 && f < 41) press = 1 - (f - 35) / 6;
    const pressPx = Math.round(press * 2);
    const lit = f >= 14 && f <= 35;

    // 1) Brushed steel street pole mounted slightly behind-right of box
    layer(() => {
      for (let y = 7; y <= 60; y++) {
        for (let x = 42; x <= 51; x++) {
          let c = "#8fa0bd";
          if (x <= 43) c = "#dce6f5";
          else if (x <= 45) c = "#f2f7ff";
          else if (x <= 47) c = "#aebdd4";
          else if (x <= 49) c = "#707f9c";
          else c = "#4b5670";
          // subtle rounded cap bevel at ends so pole feels tidy
          if ((y === 7 || y === 60) && (x === 42 || x === 51)) continue;
          if (y === 8 || y === 59) c = x < 47 ? "#c6d3e8" : "#5e6c87";
          dot(x, y, c);
        }
      }
      // top & bottom steel clamp bands attaching box to pole
      for (const cy of [20, 44]) {
        box(38, cy, 15, 5, "#5c6887");
        box(38, cy, 15, 1, "#dce6f5");
        box(38, cy + 4, 15, 1, "#3b445c");
        dot(50, cy + 2, "#b8c7e0");
        dot(51, cy + 2, "#2f374d");
      }
    });

    // 2) Chunky yellow crosswalk push-button box in 3/4 view
    layer(() => {
      // right chamfered yellow side depth
      poly([[38, 12], [44, 14], [44, 52], [38, 55]], (x, y) => {
        if (y < 20) return "#f7c936";
        if (y > 46) return "#995c0c";
        return x > 41 ? "#b57210" : "#d99316";
      });
      // main rounded yellow front casing
      roundBox(14, 11, 27, 45, 4, (x, y) => {
        if (y === 11 || y === 12) return x < 30 ? "#fff5ad" : "#ffe054";
        if (x === 14 || x === 15) return y < 38 ? "#ffe76b" : "#f0b422";
        if (y >= 53 || x >= 39) return "#a8640e";
        return "#f5bf24";
      });
      // recessed dark rubber seam framing front face
      roundBox(16, 13, 23, 41, 3, (x, y) => {
        if (y === 13) return "#b57310";
        if (y === 53) return "#fff099";
        return "#ffd038";
      });
      // corner bolt rivets
      for (const [rx, ry] of [[18, 15], [36, 15], [18, 51], [36, 51]]) {
        dot(rx, ry, "#9c600f");
        dot(rx, ry - 1, "#fff29c");
      }

      // 3) Top blue waiting indicator panel (NO text, glowing geometric wait icon!)
      // protective yellow rain hood overhang
      poly([[17, 17], [38, 17], [39, 20], [16, 20]], (x, y) => y === 17 ? "#fff6b8" : "#d48d12");
      box(17, 20, 21, 1, "#7d4608"); // hood shadow
      // dark metallic panel frame
      roundBox(18, 20, 19, 13, 2, "#1c2842");
      // glass panel inside (dim navy when idle, bright glowing sky-cyan when lit!)
      roundBox(19, 21, 17, 11, 1, (x, y) => {
        if (!lit) {
          return y < 25 ? "#173459" : "#102440";
        }
        const dist = Math.hypot((x - 27) / 8, (y - 26) / 5);
        if (dist < 0.45) return "#ffffff";
        if (dist < 0.85) return "#8ff0ff";
        return "#2aa8ff";
      });
      // clean simple geometric waiting-signal dots/bars inside panel (zero text!)
      const iconCol = lit ? "#ffffff" : "#2f5f94";
      const glowRing = lit ? "#55d6ff" : "#1c3c69";
      // tiny stylized hourglass/dot pulse bars
      box(22, 25, 11, 3, glowRing);
      box(23, 26, 3, 1, iconCol);
      box(27, 26, 3, 1, iconCol);
      box(31, 26, 2, 1, iconCol);
      if (lit) {
        // outer subtle blue glow spill cast onto yellow frame edges
        for (let x = 18; x <= 36; x++) {
          dot(x, 33, "#a8efff");
        }
        dot(17, 25, "#78dfff"); dot(37, 25, "#78dfff");
      } else {
        // faint diagonal unlit glass reflection
        dot(20, 22, "#4676ad"); dot(21, 22, "#2f5785"); dot(20, 23, "#2f5785");
      }

      // subtle divider rib between panel and button
      box(18, 34, 19, 1, "#d99214");
      box(18, 35, 19, 1, "#ffe875");

      // 4) Tactile big round push button housing
      const bx = 27.5, by = 44;
      // dark recessed collar bezel
      disc(bx, by, 7.6, (x, y, dx, dy) => {
        if (dx + dy < -4) return "#c77d0e";
        if (dx + dy > 4) return "#fff09c";
        return "#242c42";
      });
      // protruding round push button cap (shifts inward by pressPx!)
      const px = bx + pressPx * 0.4;
      const py = by + pressPx * 0.6;
      // drop shadow inside socket when unpressed
      if (pressPx < 2) {
        disc(bx + 1.2, by + 1.5, 5.8, "#181d2e");
      }
      // button dome face (ivory-white outer rim + warm red/coral tactile core!)
      disc(px, py, 5.5, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (d > 4.2) return dx + dy < 0 ? "#f2f7ff" : "#9aaac7";
        if (press > 0.6) {
          return dx + dy < -1 ? "#ffd0b8" : dx + dy < 2 ? "#ff6b4a" : "#c73424";
        }
        return dx + dy < -2 ? "#ffe8cc" : dx + dy < 1.5 ? "#ff7d52" : "#cc3a27";
      });
      // crisp glossy crescent highlight on dome
      dot(px - 2, py - 2, "#ffffff");
      dot(px - 1, py - 3, "#ffffff");
      dot(px - 3, py - 1, "#ffd9c2");
    });

    // animated push ripple & sparkle on lit blue panel
    if (f >= 12 && f <= 18) {
      const r = [0, 1, 2, 3, 2, 1, 0][f - 12];
      sparkle(20, 41, r, "#ffe978");
    }
    if (lit) {
      const sp = (f - 14) % 12;
      if (sp < 7) {
        sparkle(36, 18, [0, 1, 2, 3, 2, 1, 0][sp], "#78ecff");
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_crosswalk_button_16bit;
},
function(){
const street_postbox_red_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function bval(x, y) { return (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  const RED_RAMP = ["#5c1121", "#8c172b", "#c42431", "#e63e38", "#fa6e5a", "#ffa591"];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // 1) Classic dark-slate chamfered stone plinth base
    layer(() => {
      for (let y = 52; y <= 59; y++) {
        const rx = y < 55 ? 20 : 21;
        const cy = y < 55 ? 54 : 56;
        for (let x = 34 - rx; x <= 34 + rx; x++) {
          const u = (x - 34) / rx;
          if (Math.abs(u) > 1) continue;
          const rimY = cy + Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 3.5);
          if (y <= rimY) {
            let c = "#4b5570";
            if (y === 52) c = u < 0 ? "#8a99b8" : "#667491";
            else if (u < -0.45) c = "#667491";
            else if (u > 0.45) c = "#2c334a";
            dot(x, y, c);
          }
        }
      }
    });

    // 2) Main cylindrical nostalgic red pillar postbox
    layer(() => {
      // lower flared skirt ring
      for (let y = 48; y <= 55; y++) {
        const rx = 16.5 + (y - 48) * 0.28;
        for (let x = Math.ceil(34 - rx); x <= Math.floor(34 + rx); x++) {
          const u = (x - 34) / rx;
          const bend = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 2.5);
          if (y > 53 + bend) continue;
          const l = 0.55 - u * 0.48 + (y === 48 ? 0.14 : -0.1) + bval(x, y) * 0.1;
          dot(x, y, RED_RAMP[Math.max(0, Math.min(5, Math.floor(l * 5.2)))]);
        }
      }

      // main upright cylinder trunk (y=21..51)
      for (let y = 21; y <= 51; y++) {
        const rx = 15.2;
        for (let x = Math.ceil(34 - rx); x <= Math.floor(34 + rx); x++) {
          const u = (x - 34) / rx;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          const curveY = y - 21 + Math.round(z * 2.2);
          // white postal-mark decorative band curving around waist (y=33..41)
          const inBand = (y >= 34 + Math.round(z * 1.4) && y <= 41 + Math.round(z * 1.4));
          if (inBand) {
            const by = y - (34 + Math.round(z * 1.4));
            let wc = u < -0.2 ? "#f4f8ff" : u < 0.35 ? "#d8e3f2" : "#9aaac7";
            // stylized red postal-mark double-bar emblem centered (no text)
            if (by === 1 || by === 3) {
              if (Math.abs(u) < 0.34) wc = u < 0.2 ? "#d92638" : "#8f172b";
            } else if (by >= 4 && by <= 6 && Math.abs(u) < 0.09) {
              wc = "#d92638";
            }
            if (by === 0 || by === 7) wc = u < 0.2 ? "#ffffff" : "#8292b0";
            dot(x, y, wc);
            continue;
          }
          // rich cylindrical red lacquer shading with top hood shadow
          let l = 0.25 + 0.72 * Math.max(0, -0.52 * u + 0.74 * z);
          if (curveY < 3) l -= 0.36; // cast shadow under domed lid overhang
          if (y === 49 || y === 50) l -= 0.14;
          l += bval(x, y) * 0.12;
          let c = RED_RAMP[Math.max(0, Math.min(5, Math.floor(l * 5.2)))];
          // crisp vertical glossy specular ribbon along left-front curve
          if (u > -0.58 && u < -0.44 && curveY > 3 && y < 48) c = "#ffc2b3";
          dot(x, y, c);
        }
      }

      // 3) Twin hooded mail slots above the white band
      for (const sx of [25, 36]) {
        // dark recessed slot mouth
        box(sx, 27, 8, 4, "#240a14");
        box(sx, 28, 8, 2, "#17050c");
        // metallic silver-gray letter flap glint inside slot
        const glintSlot = (f >= 18 && f <= 28) || (f >= 38 && f <= 44);
        box(sx + 1, 28, 6, 1, (sx === 25 && glintSlot) ? "#ffe8a6" : "#6b2638");
        // protruding rounded red rain-hood awning above slot
        box(sx - 1, 25, 10, 2, "#e8413a");
        box(sx - 1, 25, 10, 1, "#ff9985");
        dot(sx + 8, 26, "#8c172b");
        // silver bottom lip trim
        box(sx, 31, 8, 1, "#ffd0c2");
      }

      // 4) Lower tiny service-door outline & brass keyhole dot
      box(28, 44, 12, 6, "#8c172b");
      box(29, 45, 10, 4, "#c92836");
      dot(36, 47, "#ffe066");
      dot(37, 47, "#c98618");

      // 5) Plump glossy domed red top cap overhanging the cylinder
      for (let y = 7; y <= 23; y++) {
        const v = (y - 20) / 13;
        const wFactor = y <= 20 ? Math.sqrt(Math.max(0, 1 - v * v)) : 1.0 - (y - 20) * 0.04;
        const rx = 17.8 * wFactor;
        if (rx < 1) continue;
        for (let x = Math.ceil(34 - rx); x <= Math.floor(34 + rx); x++) {
          const u = (x - 34) / 17.8;
          const z = Math.sqrt(Math.max(0, 1 - u * u - Math.min(1, v * v)));
          let l = 0.22 + 0.85 * Math.max(0, -0.46 * u - 0.52 * v + 0.72 * z);
          if (y === 21 || y === 22) l = -0.35 * u + 0.45;
          l += bval(x, y) * 0.1;
          let c = RED_RAMP[Math.max(0, Math.min(5, Math.floor(l * 5.2)))];
          // bright specular oval highlight on top-left of dome
          if (y >= 11 && y <= 14 && u > -0.58 && u < -0.22) {
            c = (y === 12 && u > -0.48 && u < -0.30) ? "#fff0e8" : "#ffc4b5";
          }
          dot(x, y, c);
        }
      }
      // cute top finial bump on crown
      box(32, 7, 4, 2, "#f7594f");
      box(32, 7, 2, 1, "#ffd4c7");
    });

    // 6) Cute tiny white envelope floating & getting sucked into the left mail slot!
    // cycle: 0..14 bobs in front-left, 15..28 tilts & slides into slot, 29..36 sparkles, 37..47 pops back out smoothly
    if (f < 28 || f >= 38) {
      let ex = 19, ey = 26, scale = 1, enter = 0;
      if (f < 15) {
        ex = 15 + Math.sin(f * Math.PI / 7) * 1.4;
        ey = 25 + Math.sin(f * Math.PI / 5) * 1.8;
      } else if (f < 28) {
        const t = (f - 15) / 13;
        enter = t;
        ex = 15 + t * 11;
        ey = 25 + t * 3;
      } else {
        const t = (f - 38) / 10;
        ex = 11 + t * 4;
        ey = 23 + t * 2 + Math.sin(t * Math.PI) * -2;
      }
      const iw = Math.round(10 * (1 - enter * 0.55));
      const ih = Math.round(7 * (1 - enter * 0.25));
      if (iw >= 3) {
        layer(() => {
          const x0 = Math.round(ex);
          const y0 = Math.round(ey);
          for (let j = 0; j < ih; j++) {
            for (let i = 0; i < iw; i++) {
              const px = x0 + i;
              const py = y0 + j;
              if (enter > 0.3 && px >= 27) continue; // disappears cleanly into slot mouth!
              let c = "#f4f8ff";
              if (j === 0 || i === 0) c = "#ffffff";
              else if (j === ih - 1 || i === iw - 1) c = "#b8c7e0";
              // envelope diagonal flap crease
              if (Math.abs(j - Math.min(i, iw - 1 - i) * 0.7) < 0.7 && j <= ih * 0.55) {
                c = "#8a9cb8";
              }
              dot(px, py, c);
            }
          }
          // tiny red heart/wax seal dot on envelope center
          if (enter < 0.45) dot(x0 + Math.floor(iw / 2), y0 + Math.floor(ih / 2), "#e62e3d");
        });
      }
    }

    // sparkling golden-white glints around the mail slot right as letter slides in!
    if (f >= 23 && f <= 35) {
      const r = [0, 1, 2, 3, 2, 1, 0, 1, 2, 1, 0, 0, 0][f - 23];
      sparkle(29, 26, r, "#ffe775");
    }
    const sp2 = (f + 24) % 48;
    if (sp2 >= 0 && sp2 < 8) {
      sparkle(21, 13, [0, 1, 2, 2, 1, 0, 0, 0][sp2], "#ffd9b8");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_postbox_red_16bit;
}
]);
