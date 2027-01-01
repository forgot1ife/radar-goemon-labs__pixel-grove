window.pixelBatch("9391-hi",[
function(){
const body_wink_eye_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#261318"),
    BR0: hex("#381910"), BR1: hex("#592a17"), BR2: hex("#824523"), BR3: hex("#b06832"), BR4: hex("#d9944e"), BR5: hex("#f5c782"),
    IR0: hex("#2e150e"), IR1: hex("#592a15"), IR2: hex("#8c4820"), IR3: hex("#c47330"), IR4: hex("#eba24b"), IR5: hex("#ffd685"),
    SC0: hex("#cad2e3"), SC1: hex("#e4eaf5"), SC2: hex("#f5f8fc"),
    PK0: hex("#bd516b"), PK1: hex("#de738c"), PK2: hex("#f59cb0"), PK3: hex("#ffc4d1"), PK4: hex("#ffe3ea"),
    SK0: hex("#e39d84"), SK1: hex("#ffc9b0"),
    GL0: hex("#de881f"), GL1: hex("#ffc940"), GL2: hex("#fff2a8"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function thickCurve(pts, fn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.4));
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy = a[1] + (b[1] - a[1]) * u;
        const r = a[2] + (b[2] - a[2]) * u;
        const prog = (i + u) / (pts.length - 1);
        ell(cx, cy, r, r, (x, y, ux, vy) => fn(x, y, ux, vy, prog));
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 88 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.GL1 : Math.abs(i) > r * 0.5 ? C.GL2 : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 5) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-2, -2], [2, -2], [-2, 2], [2, 2]]) {
        px(cx + dx, cy + dy, Math.abs(dx) === 2 ? C.GL0 : C.GL1);
      }
    } else if (r >= 3) {
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(cx + dx, cy + dy, C.GL1);
    }
    px(cx, cy, C.WHT);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const by = Math.round(Math.sin(ph * 2) * 3.8);

    let open = 0;
    if (t >= 18 && t < 24) open = (t - 18) / 6;
    else if (t >= 24 && t < 31) open = 1;
    else if (t >= 31 && t < 37) open = 1 - (t - 31) / 6;
    open = open * open * (3 - 2 * open);

    const cx = 82, eyeY = 86 + by;

    // 1. Soft rosy blushing cheek cushion tucked softly beneath eye (dithered fade, no harsh pill rim!)
    const blushY = 120 + Math.round(by * 0.7 - open * 3.5);
    for (let y = blushY - 13; y <= blushY + 13; y++) {
      for (let x = cx - 38; x <= cx + 38; x++) {
        const u = (x - cx) / 37.0, v = (y - blushY) / 12.5;
        const d = Math.hypot(u, v);
        if (d > 1.0) continue;
        const b = bayer(x, y);
        if (d < 0.48) main[y * N + x] = b > 0.72 ? C.PK3 : C.PK2;
        else if (d < 0.74) main[y * N + x] = b > (d - 0.48) * 3.0 ? C.PK2 : (b > 0.55 ? C.PK1 : main[y * N + x]);
        else if (b > (d - 0.65) * 3.2) main[y * N + x] = C.PK1;
      }
    }
    // Soft pale diagonal blush gleam dots
    for (const [ox, oy] of [[-13, -2], [1, -1], [14, -2]]) {
      ell(cx + ox, blushY + oy, 3.8, 1.8, C.PK4);
    }
    for (let y = blushY - 6; y <= blushY + 4; y++) {
      for (let x = cx - 22; x <= cx + 22; x++) {
        if (layer[y * N + x]) main[y * N + x] = layer[y * N + x];
      }
    }
    layer.fill(0);

    // 2. Soft graceful warm-brown eyebrow floating gently above
    const browLift = Math.round(open * 9.5 + (1 - open) * Math.sin(ph * 2) * 2.8);
    const browPts = [
      [46, 51 + by - browLift, 2.2],
      [66, 39 + by - browLift, 4.6],
      [93, 39 + by - browLift, 4.2],
      [115, 49 + by - browLift, 2.0]
    ];
    thickCurve(browPts, (x, y, ux, vy) => {
      const strand = ((Math.floor(x * 0.35 + y * 0.5)) % 3 === 0);
      if (vy < -0.42) return C.BR4;
      if (vy < 0.05) return strand ? C.BR4 : C.BR3;
      if (vy < 0.45) return strand ? C.BR3 : C.BR2;
      return C.BR1;
    });
    flush(C.K);

    // 3. Open bright warm-brown expressive eye OR adorable smiling winking crescent!
    if (open > 0.25) {
      const ry = 7 + open * 27.6;
      const rx = 45.8;
      const cyOpen = eyeY - Math.round(open * 5);

      // Soft sclera eyeball with upper-lid ambient shadow
      ell(cx, cyOpen, rx, ry, (x, y, u, v) => {
        const dz = (bayer(x, y) - 0.5) * 0.08;
        if (v + dz < -0.58) return C.SC0;
        if (v + dz < -0.25) return C.SC1;
        return C.SC2;
      });

      // Richly detailed radial-fiber amber-brown iris!
      const irRx = 24.5, irRy = Math.min(ry, 26.5);
      for (let y = Math.floor(cyOpen - irRy); y <= Math.ceil(cyOpen + irRy); y++) {
        for (let x = Math.floor(cx - irRx); x <= Math.ceil(cx + irRx); x++) {
          const u = (x - cx) / irRx, v = (y - cyOpen) / irRy;
          const sclCheck = Math.hypot((x - cx) / rx, (y - cyOpen) / ry);
          const d = Math.hypot(u, v);
          if (d <= 1.0 && sclCheck <= 0.96) {
            const ang = Math.atan2(v, u);
            const fiber = Math.sin(ang * 20) * 0.14 + Math.cos(ang * 32) * 0.08;
            const dz = (bayer(x, y) - 0.5) * 0.08;
            let col;
            if (d > 0.86) col = C.IR0; // crisp dark limbal ring
            else if (d < 0.36) col = C.IR0; // deep glossy pupil
            else if (v + dz < -0.30) col = (fiber > 0.05) ? C.IR2 : C.IR1;
            else if (v + dz > 0.24) col = (d < 0.72) ? (fiber > 0.02 ? C.IR5 : C.IR4) : C.IR3;
            else col = (fiber > 0.06) ? C.IR3 : (fiber < -0.08 ? C.IR1 : C.IR2);
            px(x, y, col);
          }
        }
      }
      // Crisp bright glossy twin catchlights
      if (ry > 14) {
        ell(cx - 10, cyOpen - 8, 7.0, 6.2, C.WHT);
        ell(cx + 11, cyOpen + 7, 3.6, 3.2, C.WHT);
        ell(cx + 5, cyOpen - 10, 2.2, 1.8, C.IR5);
      }
      // Thick expressive upper eyelash arch & curled corner lashes
      const arch = [
        [31, cyOpen + 2, 4.8],
        [51, cyOpen - ry * 0.82, 7.2],
        [82, cyOpen - ry * 1.0, 8.4],
        [113, cyOpen - ry * 0.80, 7.2],
        [133, cyOpen + 2, 4.4]
      ];
      thickCurve(arch, (x, y, ux, vy) => vy < -0.45 ? C.BR4 : vy < -0.1 ? C.BR2 : vy < 0.35 ? C.BR1 : C.BR0);
      thickCurve([[118, cyOpen - ry * 0.52, 3.6], [135, cyOpen - ry * 0.92, 1.9]], () => C.BR1);
      thickCurve([[125, cyOpen - ry * 0.16, 3.0], [140, cyOpen - ry * 0.36, 1.6]], () => C.BR0);
      flush(C.K);
    } else {
      // Sleek adorable smiling warm-espresso winking crescent!
      const arch = [
        [34, eyeY + 12, 3.6],
        [52, eyeY - 9, 7.2],
        [82, eyeY - 19, 8.8],
        [112, eyeY - 9, 7.2],
        [130, eyeY + 12, 3.6]
      ];
      thickCurve(arch, (x, y, ux, vy, prog) => {
        const dz = (bayer(x, y) - 0.5) * 0.08;
        if (vy + dz < -0.52 && prog > 0.20 && prog < 0.80) return C.BR4;
        if (vy + dz < -0.16) return C.BR3;
        if (vy + dz < 0.22) return C.BR2;
        if (vy + dz < 0.58) return C.BR1;
        return C.BR0;
      });
      // Delicate curved tapered corner eyelashes (silky, swept gently upward!)
      thickCurve([[116, eyeY - 8, 3.2], [128, eyeY - 16, 2.0], [137, eyeY - 22, 1.0]], (x, y, ux, vy) => vy < 0 ? C.BR2 : C.BR0);
      thickCurve([[124, eyeY + 1, 2.6], [135, eyeY - 3, 1.6], [142, eyeY - 7, 0.9]], () => C.BR0);
      thickCurve([[43, eyeY - 3, 2.4], [34, eyeY - 9, 1.5], [29, eyeY - 14, 0.9]], () => C.BR0);
      // Warm soft crest sheen
      ell(68, eyeY - 20, 9.0, 2.4, C.BR4);
      ell(64, eyeY - 20, 4.5, 1.3, C.BR5);
      flush(C.K);
      // Delicate soft peach lid crease highlight beneath arch (no harsh edge!)
      for (let x = 55; x <= 109; x++) {
        const dy = Math.round(Math.pow((x - 82) / 34, 2) * 7.2);
        const y0 = Math.round(eyeY + 2 + dy);
        layer[y0 * N + x] = C.SK0;
        layer[(y0 + 1) * N + x] = C.SK1;
      }
      for (let y = 50; y < 120; y++) for (let x = 40; x < 124; x++) {
        if (layer[y * N + x]) main[y * N + x] = layer[y * N + x];
      }
      layer.fill(0);
    }

    // 4. Twinkling golden cute wink stars
    const sp1 = [2, 4, 7, 9, 7, 4, 2, 0][Math.floor(((t + 2) % 48) / 6)];
    const sp2 = [0, 0, 2, 4, 7, 4, 2, 0][Math.floor(((t + 28) % 48) / 6)];
    if (sp1 > 0) { drawStar(137, 31 + by, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(26, 113 - by, sp2); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_wink_eye_hi;
},
function(){
const body_thumbs_up_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#24141b"),
    SK0: hex("#8c3d3b"), SK1: hex("#b8604e"), SK2: hex("#db8868"), SK3: hex("#f5b18c"), SK4: hex("#ffd5b8"), SK5: hex("#ffebdb"), SK6: hex("#fff7f0"),
    NL0: hex("#d99c96"), NL1: hex("#f7d4cf"), NL2: hex("#fff0ed"),
    BL0: hex("#0e2b5c"), BL1: hex("#184587"), BL2: hex("#296bc2"), BL3: hex("#4d97eb"), BL4: hex("#8cc8fa"),
    CF0: hex("#a8b9cc"), CF1: hex("#cfdce8"), CF2: hex("#eef4fa"),
    GL0: hex("#de881f"), GL1: hex("#ffcc40"), GL2: hex("#fff2a8"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) px(x, y, fn(x, y, ex / Math.max(0.5, w), ey / Math.max(0.5, w), s));
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) px(x, y, fn(x, y, x - x0, y - y0));
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.GL1 : Math.abs(i) > r * 0.5 ? C.GL2 : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.GL1); px(cx + 1, cy - 1, C.GL1); px(cx - 1, cy + 1, C.GL1); px(cx + 1, cy + 1, C.GL1); }
    px(cx, cy, C.WHT);
  }
  function ray(x, y, ang, len, col) {
    for (let k = 0; k < len; k++) {
      const rx = Math.round(x + Math.cos(ang) * k), ry = Math.round(y + Math.sin(ang) * k);
      const c = k === len - 1 ? C.GL0 : col;
      px(rx, ry, c); px(rx + 1, ry, c);
    }
  }
  function skin(u, v, x, y, boost = 0) {
    const l = -0.44 * u - 0.56 * v + 0.36 + boost + (bayer(x, y) - 0.5) * 0.1;
    if (l > 0.90) return C.SK6;
    if (l > 0.72) return C.SK5;
    if (l > 0.48) return C.SK4;
    if (l > 0.22) return C.SK3;
    if (l > -0.05) return C.SK2;
    if (l > -0.34) return C.SK1;
    return C.SK0;
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    let lift = 0, flash = 0;
    if (t >= 10 && t < 15) {
      lift = ((t - 10) / 5) * 6.0;
    } else if (t >= 15 && t < 24) {
      const u = (t - 15) / 9;
      lift = 6.0 - Math.sin(u * Math.PI * 0.5) * 16.8;
      flash = Math.sin(u * Math.PI);
    } else if (t >= 24 && t < 36) {
      const u = (t - 24) / 12;
      lift = -10.8 + u * 10.8 - Math.sin(u * Math.PI * 2) * 2.8 * (1 - u);
      flash = Math.max(0, 0.5 * (1 - u * 1.5));
    } else {
      lift = Math.sin((t / FRAMES) * Math.PI * 2) * 2.2;
    }
    const oy = Math.round(lift);

    // 1. Proud heroic upward-pointing THUMB!
    cap(72, 74 + oy, 80, 34 + oy, 17.5, 13.5, (x, y, u, v) => skin(u, v, x, y));
    // Glossy pink side thumbnail with bright specular arc
    ell(86.5, 36 + oy, 4.8, 7.2, (x, y, u, v) => {
      if (v < -0.35 && u < 0.25) return C.WHT;
      if (v > 0.5) return C.NL0;
      return u < -0.1 ? C.NL2 : C.NL1;
    });
    // Subtle warm thumb knuckle crease folds
    for (let x = 66; x <= 79; x++) {
      px(x, 55 + oy, C.SK1);
      px(x, 57 + oy, C.SK2);
    }
    ell(70, 52 + oy, 5.0, 2.2, C.SK5);
    flush(C.K);

    // 2. Plump friendly palm & wrist base
    rrect(46, 70 + oy, 67, 63, 21, (x, y, i, j) => {
      const u = (i - 33.5) / 33.5, v = (j - 31.5) / 31.5;
      if (j < 10 && i < 38) return C.SK5;
      if (j > 52 || i > 58) return C.SK0;
      if (j > 42) return C.SK1;
      return skin(u, v, x, y);
    });
    // Soft warm fleshy thumb-pad cushion highlight
    ell(62, 86 + oy, 13.5, 12.0, (x, y, u, v) => skin(u - 0.15, v - 0.15, x, y, 0.12));
    flush(C.K);

    // 3. Four chunky curled fingers stacked cleanly on right!
    const fingers = [
      { y: 70, len: 31, r: 10.8, tint: 0.04 },
      { y: 89, len: 34, r: 11.0, tint: 0.0 },
      { y: 108, len: 31, r: 10.6, tint: -0.08 },
      { y: 125, len: 26, r: 9.4, tint: -0.16 }
    ];
    for (const f of fingers) {
      const fy = f.y + oy;
      cap(94, fy, 94 + f.len, fy, f.r, f.r - 0.8, (x, y, u, v, s) => {
        if (s > 0.72 && v > 0.18) return C.SK0;
        return skin(u - 0.15, v - f.tint, x, y);
      });
      // Glossy top knuckle sheen ribbon + subtle fold line
      for (let x = 97; x <= 91 + f.len; x++) {
        px(x, Math.round(fy - f.r + 3.4), C.SK5);
        px(x, Math.round(fy - f.r + 4.4), C.SK4);
      }
      flush(C.K);
    }

    // 4. Crisp woven white shirt cuff & royal-blue jacket sleeve!
    rrect(31, 74 + oy, 17, 56, 4, (x, y, i, j) => {
      const weave = ((x & 1) !== (y & 1)) ? 1 : 0;
      if (j < 12) return C.WHT;
      if (j < 36) return weave ? C.CF2 : C.WHT;
      return weave ? C.CF1 : C.CF0;
    });
    flush(C.K);

    rrect(15, 72 + oy, 22, 62, 5, (x, y, i, j) => {
      const weave = ((x + y) % 3 === 0) ? 1 : 0;
      if (i === 17 && (j % 8) < 5) return C.BL4; // subtle seam stitch!
      if (j < 9) return weave ? C.BL4 : C.BL3;
      if (j < 28) return weave ? C.BL3 : C.BL2;
      if (j < 47) return weave ? C.BL2 : C.BL1;
      return C.BL0;
    });
    // Gleaming golden brass jacket cuff button
    ell(25, 119 + oy, 4.4, 4.4, (x, y, u, v) => Math.hypot(u, v) > 0.76 ? C.GL0 : -u - v > 0.15 ? C.GL2 : C.GL1);
    px(24, 118 + oy, C.WHT);
    flush(C.K);

    // 5. Energetic golden pop flash rays & star sparkles around thumb!
    if (flash > 0.2 || (t % 24 < 6)) {
      const len = flash > 0.6 ? 14 : 9;
      const col = flash > 0.6 ? C.GL2 : C.GL1;
      ray(80, 17 + oy, -Math.PI * 0.5, len, col);
      ray(55, 24 + oy, -Math.PI * 0.78, len - 2, col);
      ray(106, 24 + oy, -Math.PI * 0.22, len - 2, col);
      ray(113, 41 + oy, -Math.PI * 0.05, len - 4, C.GL0);
      flush(C.K);
    }
    const spR = [0, 2, 4, 7, 5, 3, 1, 0][Math.floor(((t + 34) % 48) / 6)];
    if (spR > 0) {
      drawStar(120, 29 + oy, spR);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_thumbs_up_hi;
},
function(){
const body_pointing_finger_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#24141b"),
    SK0: hex("#8c3d3b"), SK1: hex("#b8604e"), SK2: hex("#db8868"), SK3: hex("#f5b18c"), SK4: hex("#ffd5b8"), SK5: hex("#ffebdb"), SK6: hex("#fff7f0"),
    NL0: hex("#d99c96"), NL1: hex("#f7d4cf"), NL2: hex("#fff0ed"),
    TL0: hex("#0d3042"), TL1: hex("#174f69"), TL2: hex("#277594"), TL3: hex("#47a3bd"), TL4: hex("#85d4e3"),
    CF0: hex("#a8b9cc"), CF1: hex("#cfdce8"), CF2: hex("#eef4fa"),
    GL0: hex("#de881f"), GL1: hex("#ffcc40"), GL2: hex("#fff2a8"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) px(x, y, fn(x, y, ex / Math.max(0.5, w), ey / Math.max(0.5, w), s));
      }
    }
  }
  function rrect(x0, y0, w, h, r, fn) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        let ok = true;
        if (x < x0 + r && y < y0 + r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x >= x0 + w - r && y < y0 + r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + r - 0.5)) <= r;
        else if (x < x0 + r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        else if (x >= x0 + w - r && y >= y0 + h - r) ok = Math.hypot(x - (x0 + w - r - 0.5), y - (y0 + h - r - 0.5)) <= r;
        if (ok) px(x, y, fn(x, y, x - x0, y - y0));
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.GL1 : Math.abs(i) > r * 0.5 ? C.GL2 : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.GL1); px(cx + 1, cy - 1, C.GL1); px(cx - 1, cy + 1, C.GL1); px(cx + 1, cy + 1, C.GL1); }
    px(cx, cy, C.WHT);
  }
  function skin(u, v, x, y, boost = 0) {
    const l = -0.35 * u - 0.72 * v + 0.25 + boost + (bayer(x, y) - 0.5) * 0.1;
    if (l > 0.88) return C.SK6;
    if (l > 0.68) return C.SK5;
    if (l > 0.42) return C.SK4;
    if (l > 0.16) return C.SK3;
    if (l > -0.10) return C.SK2;
    if (l > -0.38) return C.SK1;
    return C.SK0;
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    let pushX = 0, tapGlow = 0;
    const bobY = Math.round(Math.sin(ph) * 2.6);
    if (t >= 10 && t < 18) {
      const u = (t - 10) / 8;
      pushX = Math.sin(u * Math.PI) * 7.6;
      tapGlow = u > 0.25 && u < 0.8 ? 1 : 0;
    } else if (t >= 20 && t < 29) {
      const u = (t - 20) / 9;
      pushX = Math.sin(u * Math.PI) * 9.0;
      tapGlow = u > 0.2 && u < 0.88 ? 2 : 0;
    } else {
      pushX = Math.sin(ph * 2) * 1.6;
    }
    const ox = Math.round(pushX) - 5;
    const oy = bobY;

    // 1. Long straight extended INDEX FINGER pointing boldly right!
    cap(62 + ox, 60 + oy, 120 + ox, 60 + oy, 11.8, 10.6, (x, y, u, v) => {
      if (v > 0.54) return C.SK0;
      return skin(u, v, x, y);
    });
    // Subtle skin knuckle fold creases
    for (const kx of [84, 103]) {
      for (let dy = -6; dy <= -1; dy++) px(kx + ox, 60 + dy + oy, C.SK1);
      ell(kx - 2 + ox, 52 + oy, 3.2, 1.5, C.SK5);
    }
    // Glossy pale-pink fingernail facing upper-right
    ell(122 + ox, 56 + oy, 6.0, 4.4, (x, y, u, v) => {
      if (v < -0.25 && u < 0.2) return C.WHT;
      return u > 0.28 ? C.NL0 : v > 0.35 ? C.NL1 : C.NL2;
    });
    flush(C.K);

    // 2. Plump rounded palm body
    rrect(43 + ox, 53 + oy, 50, 65, 19, (x, y, i, j) => {
      const u = (i - 25) / 25, v = (j - 32.5) / 32.5;
      if (j < 12 && i < 34) return C.SK5;
      if (j > 50) return C.SK0;
      return skin(u, v, x, y);
    });
    flush(C.K);

    // 3. Three curled fingers neatly tucked beneath
    const curls = [
      { y: 80, xEnd: 96, r: 10.4, shade: 0.02 },
      { y: 97, xEnd: 91, r: 9.8, shade: -0.08 },
      { y: 113, xEnd: 84, r: 8.8, shade: -0.16 }
    ];
    for (const f of curls) {
      cap(67 + ox, f.y + oy, f.xEnd + ox, f.y + oy, f.r, f.r - 0.7, (x, y, u, v, s) => {
        if (s > 0.72 && v > 0.2) return C.SK0;
        return skin(u, v - f.shade, x, y);
      });
      for (let x = 72 + ox; x <= f.xEnd - 5 + ox; x++) {
        px(x, Math.round(f.y - f.r + 3.2 + oy), C.SK5);
        px(x, Math.round(f.y - f.r + 4.2 + oy), C.SK4);
      }
      flush(C.K);
    }

    // 4. Resting thumb curled neatly over upper side
    cap(58 + ox, 58 + oy, 72 + ox, 46 + oy, 11.0, 9.2, (x, y, u, v) => skin(u, v, x, y));
    cap(72 + ox, 46 + oy, 86 + ox, 50 + oy, 9.2, 8.2, (x, y, u, v) => skin(u, v, x, y));
    ell(71 + ox, 41 + oy, 5.2, 2.0, C.SK5);
    flush(C.K);

    // 5. Crisp white woven cuff & teal jacket sleeve with golden button
    rrect(33 + ox, 60 + oy, 15, 53, 4, (x, y, i, j) => {
      const weave = ((x & 1) !== (y & 1)) ? 1 : 0;
      if (j < 14) return C.WHT;
      if (j < 36) return weave ? C.CF2 : C.WHT;
      return weave ? C.CF1 : C.CF0;
    });
    flush(C.K);

    rrect(19 + ox, 58 + oy, 17, 58, 4, (x, y, i, j) => {
      const weave = ((x + y) % 3 === 0) ? 1 : 0;
      if (i === 13 && (j % 8) < 5) return C.TL4;
      if (j < 9) return weave ? C.TL4 : C.TL3;
      if (j < 28) return weave ? C.TL3 : C.TL2;
      if (j < 45) return weave ? C.TL2 : C.TL1;
      return C.TL0;
    });
    ell(26 + ox, 103 + oy, 3.8, 3.8, (x, y, u, v) => Math.hypot(u, v) > 0.72 ? C.GL0 : -u - v > 0 ? C.GL2 : C.GL1);
    px(25 + ox, 102 + oy, C.WHT);
    flush(C.K);

    // 6. Golden double-tap pulse arcs & twinkle sparkle at pointing tip!
    if (tapGlow > 0) {
      const len = tapGlow === 2 ? 10 : 7;
      const sx = 134 + ox, sy = 60 + oy;
      for (let k = 0; k < len; k++) {
        const c = k === len - 1 ? C.GL0 : (tapGlow === 2 ? C.GL2 : C.GL1);
        const rx = sx + k, ry1 = Math.round(sy - 14 - k * 1.3), ry2 = Math.round(sy + 14 + k * 1.3);
        px(rx, ry1, c); px(rx + 1, ry1, c);
        px(rx, ry2, c); px(rx + 1, ry2, c);
        px(sx + 2 + k, sy, c); px(sx + 2 + k, sy + 1, c);
      }
      drawStar(132 + ox, 34 + oy, tapGlow === 2 ? 7 : 5);
      flush(C.K);
    } else {
      const spR = [0, 2, 4, 5, 3, 1, 0, 0][Math.floor(((t + 4) % 48) / 6)];
      if (spR > 0) {
        drawStar(130 + ox, 36 + oy, spR);
        flush(C.K);
      }
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_pointing_finger_hi;
},
function(){
const body_clapping_hands_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#24141b"),
    SK0: hex("#873936"), SK1: hex("#b35a48"), SK2: hex("#d98566"), SK3: hex("#f5af8a"), SK4: hex("#ffd4b8"), SK5: hex("#ffebdb"), SK6: hex("#fff7f0"),
    BK0: hex("#6b2b2c"), BK1: hex("#94453d"), BK2: hex("#ba6952"), BK3: hex("#db9173"), BK4: hex("#f0ba9c"), BK5: hex("#fae0cf"),
    NL0: hex("#e3a39b"), NL1: hex("#ffe3de"),
    YL0: hex("#d97e1c"), YL1: hex("#ffc933"), YL2: hex("#fff09e"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.YL1 : Math.abs(i) > r * 0.5 ? C.YL2 : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.YL1); px(cx + 1, cy - 1, C.YL1); px(cx - 1, cy + 1, C.YL1); px(cx + 1, cy + 1, C.YL1); }
    px(cx, cy, C.WHT);
  }
  function ray(x0, y0, ang, len, col) {
    for (let k = 0; k < len; k++) {
      const rx = Math.round(x0 + Math.cos(ang) * k), ry = Math.round(y0 + Math.sin(ang) * k);
      const c = k === len - 1 ? C.YL0 : col;
      px(rx, ry, c); px(rx + 1, ry, c); px(rx, ry + 1, c);
    }
  }

  const segs = [
    { ax: 0, ay: 12, bx: 0, by: -19, r0: 15.5, r1: 19.8, palm: true },
    { ax: -13.2, ay: -5, bx: -27, by: -31.5, r0: 9.6, r1: 7.5, palm: false },
    { ax: -11, ay: -19, bx: -14.5, by: -60, r0: 6.8, r1: 5.3, palm: false },
    { ax: -2, ay: -21.5, bx: -3.4, by: -70, r0: 7.0, r1: 5.5, palm: false },
    { ax: 7.7, ay: -19, bx: 7.7, by: -65, r0: 6.5, r1: 5.1, palm: false },
    { ax: 15.4, ay: -14.5, bx: 18.4, by: -50.5, r0: 5.8, r1: 4.6, palm: false }
  ].map(s => {
    const dx = s.bx - s.ax, dy = s.by - s.ay;
    return { ...s, dx, dy, dr: s.r1 - s.r0, invL: 1 / (dx * dx + dy * dy), rMax: Math.max(s.r0, s.r1) };
  });

  function drawHand(cx, cy, ang, flipX, darkRamp) {
    const ca = Math.cos(-ang), sa = Math.sin(-ang);
    const R = darkRamp ? [C.BK0, C.BK1, C.BK2, C.BK3, C.BK4, C.BK5] : [C.SK0, C.SK1, C.SK2, C.SK3, C.SK4, C.SK5];
    const x0 = Math.max(6, Math.floor(cx - 56)), x1 = Math.min(N - 7, Math.ceil(cx + 56));
    const y0 = Math.max(6, Math.floor(cy - 84)), y1 = Math.min(N - 7, Math.ceil(cy + 36));
    const nSeg = segs.length;

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const dySa = -dy * sa, dyCa = dy * ca;
      const rowOff = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const rx = dx * ca + dySa;
        const ly = dx * sa + dyCa;
        if (ly < -82 || ly > 34) continue;
        const lx = flipX ? -rx : rx;
        if (lx < -44 || lx > 38) continue;

        let bestD = 2.0, bestNx = 0, bestNy = 0, bestS = 0, hitIdx = -1, seam = false, bestPalm = false;
        for (let i = 0; i < nSeg; i++) {
          const s = segs[i];
          let sv = ((lx - s.ax) * s.dx + (ly - s.ay) * s.dy) * s.invL;
          if (sv < 0) sv = 0; else if (sv > 1) sv = 1;
          const ex = lx - (s.ax + sv * s.dx);
          const ey = ly - (s.ay + sv * s.dy);
          const w = s.r0 + s.dr * sv;
          const d2 = ex * ex + ey * ey;
          if (d2 <= w * w) {
            const dn = Math.sqrt(d2) / w;
            if (hitIdx !== -1 && !s.palm && !bestPalm) {
              const diff = dn - bestD;
              if (diff > -0.20 && diff < 0.20) seam = true;
            }
            if (dn < bestD) {
              bestD = dn;
              bestNx = ex / w;
              bestNy = ey / w;
              bestS = sv;
              hitIdx = i;
              bestPalm = s.palm;
            }
          }
        }
        if (hitIdx === -1) continue;

        const z = Math.sqrt(1 - bestD * bestD);
        const dz = (bayer(x, y) - 0.5) * 0.1;
        const l = -0.45 * bestNx - 0.52 * bestNy + 0.68 * z + dz;
        let col = R[0];
        if (seam) col = R[1];
        else if (!darkRamp && l > 0.94) col = C.SK6;
        else if (l > 0.80) col = R[5];
        else if (l > 0.56) col = R[4];
        else if (l > 0.30) col = R[3];
        else if (l > 0.04) col = R[2];
        else if (l > -0.18) col = R[1];
        else col = R[0];

        if (bestPalm && Math.abs(ly + 3.6 - lx * 0.28) < 1.1 && lx > -9 && lx < 11) col = R[2];
        if (bestPalm && Math.abs(ly - 6 + lx * 0.22) < 0.9 && lx > -7 && lx < 6) col = R[2];
        if (!bestPalm && (Math.abs(bestS - 0.45) < 0.02 || Math.abs(bestS - 0.72) < 0.02) && bestD < 0.65) col = R[2];
        if (!darkRamp && hitIdx >= 2 && bestS > 0.9 && bestNx < 0.25 && bestNy < 0.2) col = C.NL1;
        layer[rowOff + x] = col;
      }
    }
    flush(C.K);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    // Lively 3-clap rhythm across 48 frames
    const c = t % 16;
    let spread = 0, pop = 0;
    if (c < 5) {
      const u = c / 5;
      spread = (1 - u * u) * 0.34;
      pop = c >= 4 ? 1 : 0;
    } else if (c < 8) {
      spread = 0.0;
      pop = c === 5 || c === 6 ? 2 : 1;
    } else {
      const u = (c - 8) / 8;
      spread = Math.sin(u * Math.PI * 0.5) * 0.34;
    }

    const baseX = 82;
    const baseY = 120 + Math.round(Math.sin((t / FRAMES) * Math.PI * 6) * 2.2);
    const sep = Math.round(spread * 38.5);
    const tilt = 0.22 + spread * 0.62;

    drawHand(baseX + 7 + sep, baseY - 5, 0.06 + tilt, true, true);
    drawHand(baseX - 7 - sep, baseY + 2, -0.06 - tilt, false, false);

    if (pop > 0) {
      const len = pop === 2 ? 14 : 9;
      const col = pop === 2 ? C.YL2 : C.YL1;
      ray(58, 38, -Math.PI * 0.72, len, col);
      ray(82, 31, -Math.PI * 0.50, len, col);
      ray(106, 38, -Math.PI * 0.28, len, col);
      if (pop === 2) {
        ray(41, 58, -Math.PI * 0.88, 10, C.YL1);
        ray(123, 58, -Math.PI * 0.12, 10, C.YL1);
        drawStar(82, 17, 6);
      }
      flush(C.K);
    } else {
      const sp = c > 11 ? 5 : 3;
      drawStar(125, 38, sp);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_clapping_hands_hi;
},
function(){
const body_ear_listen_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const earStatic = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#24141b"),
    SK0: hex("#7d3332"), SK1: hex("#a85242"), SK2: hex("#cf795d"), SK3: hex("#ed9e7c"), SK4: hex("#ffc7a6"), SK5: hex("#ffe3ce"), SK6: hex("#fff4eb"),
    BL0: hex("#0e3066"), BL1: hex("#1857ab"), BL2: hex("#2b88de"), BL3: hex("#5eb8fa"), BL4: hex("#a3e3ff"), BL5: hex("#def7ff"),
    WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) px(x, y, fn(x, y, ex / Math.max(0.5, w), ey / Math.max(0.5, w), s));
      }
    }
  }
  function thickCurve(pts, fn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.4));
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const cx = a[0] + (b[0] - a[0]) * u;
        const cy = a[1] + (b[1] - a[1]) * u;
        const r = a[2] + (b[2] - a[2]) * u;
        ell(cx, cy, r, r, (x, y, ux, vy) => fn(x, y, ux, vy, (i + u) / (pts.length - 1)));
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function skin(l, x, y) {
    const v = l + (bayer(x, y) - 0.5) * 0.1;
    if (v > 0.90) return C.SK6;
    if (v > 0.68) return C.SK5;
    if (v > 0.40) return C.SK4;
    if (v > 0.14) return C.SK3;
    if (v > -0.10) return C.SK2;
    if (v > -0.32) return C.SK1;
    return C.SK0;
  }

  function bakeEar() {
    main.fill(0); layer.fill(0);
    // 1. Natural sculpted outer ear contour (broad upper helix tapering down to plump earlobe!)
    cap(62, 48, 53, 116, 30.0, 19.6, (x, y, u, v, s) => skin(-0.5 * u - 0.5 * v + 0.36 - s * 0.1, x, y));
    ell(58, 46, 32.5, 27.0, (x, y, u, v) => skin(-0.45 * u - 0.65 * v + 0.52, x, y));
    ell(48, 118, 18.8, 17.2, (x, y, u, v) => skin(-0.45 * u - 0.5 * v + 0.44, x, y));

    // 2. Recessed warm inner concha bowl hollow
    ell(58, 77, 18.8, 29.4, (x, y, u, v) => {
      const d = Math.hypot(u, v) + (bayer(x, y) - 0.5) * 0.1;
      if (d < 0.45) return C.SK0;
      if (v < -0.22 || u < -0.22) return C.SK1;
      return C.SK2;
    });

    // 3. Sculpted outer helix curled rim
    const helix = [
      [72, 58, 5.4],
      [65, 36, 6.8],
      [43, 36, 7.2],
      [31, 58, 7.0],
      [34, 87, 5.8],
      [41, 111, 6.0]
    ];
    thickCurve(helix, (x, y, ux, vy) => skin(-0.5 * ux - 0.5 * vy + 0.32, x, y));

    // 4. Sculpted inner antihelix ridge
    const anti = [
      [62, 53, 4.4],
      [48, 58, 5.1],
      [46, 77, 4.8],
      [53, 96, 4.4]
    ];
    thickCurve(anti, (x, y, ux, vy) => skin(-0.55 * ux - 0.45 * vy + 0.12, x, y));

    // Inner canal shadow & front tragus bump
    ell(62, 84, 8.8, 9.6, C.SK0);
    ell(70, 84, 6.2, 8.8, (x, y, u, v) => skin(-0.3 * u - 0.4 * v + 0.25, x, y));
    ell(72, 81, 2.2, 3.0, C.SK6);
    // Warm earlobe highlight pill
    ell(43, 117, 4.2, 3.2, C.SK5);
    flush(C.K);
    earStatic.set(main);
  }
  bakeEar();

  function drawSoundWave(cx, cy, r, span, thick, bright) {
    const steps = Math.max(24, Math.round(r * span * 2.2));
    const colMain = bright > 0.65 ? C.BL3 : bright > 0.35 ? C.BL2 : C.BL1;
    const colTop = bright > 0.65 ? C.WHT : bright > 0.35 ? C.BL5 : C.BL4;
    const colMid = bright > 0.65 ? C.BL4 : C.BL3;
    for (let i = 0; i <= steps; i++) {
      const a = -span * 0.5 + (i / steps) * span;
      const wx = cx + Math.cos(a) * r;
      const wy = cy + Math.sin(a) * r;
      const rr = thick * (0.65 + 0.35 * Math.sin((i / steps) * Math.PI));
      ell(wx, wy, rr, rr, (x, y, u, v) => {
        if (v < -0.3 && i < steps * 0.58) return colTop;
        if (u < -0.2) return colMid;
        if (u > 0.45) return C.BL0;
        return colMain;
      });
    }
    flush(C.K);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const shiftY = Math.round(Math.sin(ph * 2) * 2.4);

    // Blit pre-baked ear shifted vertically
    const yStart = Math.max(4, 12 + shiftY), yEnd = Math.min(N - 5, 148 + shiftY);
    for (let y = yStart; y <= yEnd; y++) {
      const sy = y - shiftY;
      if (sy < 0 || sy >= N) continue;
      main.set(earStatic.subarray(sy * N, sy * N + N), y * N);
    }

    // Three curved luminous blue sound waves traveling smoothly RIGHT -> LEFT into the ear!
    const originX = 72;
    const originY = 86 + Math.round(shiftY * 0.5);
    for (let k = 0; k < 3; k++) {
      const p = ((1 - ((t / 24) + k / 3) % 1) + 1) % 1;
      const r = 19 + p * 55;
      const span = 1.05 + p * 0.25;
      const env = Math.sin(p * Math.PI);
      if (env < 0.14) continue;
      const thick = 2.6 + env * 3.1;
      drawSoundWave(originX, originY, r, span, thick, env);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_ear_listen_hi;
},
function(){
const body_bicep_strong_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#24141b"),
    SK0: hex("#853633"), SK1: hex("#b05846"), SK2: hex("#d68163"), SK3: hex("#f5ae8a"), SK4: hex("#ffd4b8"), SK5: hex("#ffebdb"), SK6: hex("#fff7f0"),
    RD0: hex("#590e1d"), RD1: hex("#8c1a2c"), RD2: hex("#bd2e38"), RD3: hex("#e64c4a"), RD4: hex("#ff8873"), RD5: hex("#ffc4b3"),
    YL0: hex("#de881e"), YL1: hex("#ffcc3d"), YL2: hex("#fff2a8"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) px(x, y, fn(x, y, ex / Math.max(0.5, w), ey / Math.max(0.5, w), s));
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.YL1 : Math.abs(i) > r * 0.5 ? C.YL2 : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.YL1); px(cx + 1, cy - 1, C.YL1); px(cx - 1, cy + 1, C.YL1); px(cx + 1, cy + 1, C.YL1); }
    px(cx, cy, C.WHT);
  }
  function ray(x0, y0, ang, len, col) {
    for (let k = 0; k < len; k++) {
      const rx = Math.round(x0 + Math.cos(ang) * k), ry = Math.round(y0 + Math.sin(ang) * k);
      const c = k === len - 1 ? C.YL0 : col;
      px(rx, ry, c); px(rx + 1, ry, c); px(rx, ry + 1, c);
    }
  }
  function skin(u, v, x, y, boost = 0) {
    const l = -0.42 * u - 0.58 * v + 0.36 + boost + (bayer(x, y) - 0.5) * 0.1;
    if (l > 0.90) return C.SK6;
    if (l > 0.72) return C.SK5;
    if (l > 0.48) return C.SK4;
    if (l > 0.22) return C.SK3;
    if (l > -0.05) return C.SK2;
    if (l > -0.34) return C.SK1;
    return C.SK0;
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    let flex = 0;
    if (t >= 8 && t < 18) flex = Math.sin(((t - 8) / 10) * Math.PI * 0.5);
    else if (t >= 18 && t < 28) flex = 1.0 - Math.sin((t - 18) * 0.8) * 0.08;
    else if (t >= 28 && t < 40) {
      const u = (t - 28) / 12;
      flex = 1 - u * u * (3 - 2 * u);
    }
    const fistShift = Math.round(flex * 4.8);
    const bulge = flex * 5.2;

    // 1. Thick sturdy horizontal upper arm base + swelling BICEP peak!
    cap(43, 113, 111, 108, 22.0, 21.0, (x, y, u, v) => skin(u, v, x, y));
    ell(77, 125, 38.5, 10.0, C.SK0);
    ell(70, 96 - bulge * 0.65, 25.2, 18.4 + bulge * 0.82, (x, y, u, v) => skin(u * 0.9, v, x, y, flex * 0.09 - 0.06));
    // Glossy bicep peak highlight pill + crisp muscle crease line
    ell(62, 84 - bulge * 0.6, 8.0, 3.4, C.SK6);
    ell(59, 86 - bulge * 0.6, 4.2, 1.8, C.WHT);
    for (let k = 0; k < 12; k++) {
      const mx = Math.round(87 + k * 1.2), my = Math.round(103 - k * 2.6);
      px(mx, my, C.SK1); px(mx + 1, my, C.SK2);
    }
    flush(C.K);

    // 2. Sculpted powerful upright FOREARM angled slightly inward when flexing!
    const fx = 113 - fistShift;
    const fy = 53 - Math.round(flex * 2.8);
    cap(113, 108, fx, fy, 20.0, 16.0, (x, y, u, v) => skin(u * 1.1, v * 0.85, x, y, -0.05));
    // Crisp elbow crease fold & bright forearm rim highlight
    for (let k = 0; k < 7; k++) {
      px(96 - k, 96 + k * 1.5, C.SK0);
      px(97 - k, 97 + k * 1.5, C.SK1);
    }
    for (let y = 72; y <= 94; y++) {
      px(fx + 5, y, C.SK4); px(fx + 6, y, C.SK3);
    }
    flush(C.K);

    // 3. Tightly clenched sturdy FIST curled proudly toward shoulder!
    const fistX = fx - 12, fistY = fy - 10;
    ell(fistX, fistY, 19.8, 17.5, (x, y, u, v) => skin(u, v, x, y, 0.06));
    for (const [dx, dy] of [[-12, -5], [-12, 2.5], [-10, 9.5]]) {
      ell(fistX + dx, fistY + dy, 7.6, 4.6, (x, y, u, v) => v < -0.15 ? C.SK5 : v < 0.3 ? C.SK4 : C.SK2);
      ell(fistX + dx + 6.8, fistY + dy + 2.2, 1.5, 1.5, C.SK0);
    }
    // Tucked thumb locking across knuckles
    cap(fistX - 2.4, fistY + 9.5, fistX + 7.2, fistY + 2.4, 6.5, 6.0, (x, y, u, v) => skin(u, v, x, y, 0.08));
    ell(fistX - 5, fistY - 12, 4.8, 2.2, C.SK6);
    flush(C.K);

    // 4. Rolled-up cheerful woven RED T-shirt sleeve wrapping bottom-left shoulder!
    cap(26, 122, 48, 111, 23.0, 22.4, (x, y, u, v) => {
      const weave = ((x & 1) !== (y & 1)) ? 0.06 : 0;
      const l = -0.45 * u - 0.55 * v + 0.36 + weave;
      return l > 0.72 ? C.RD4 : l > 0.42 ? C.RD3 : l > 0.05 ? C.RD2 : l > -0.25 ? C.RD1 : C.RD0;
    });
    // Thick rolled-up stitched sleeve cuff band
    cap(43, 94, 55, 132, 7.0, 7.0, (x, y, u, v, s) => {
      const stitch = ((Math.floor(s * 18) % 2) === 0) && Math.abs(u) < 0.16;
      if (stitch) return C.RD5;
      if (s < 0.28) return C.RD5;
      if (s < 0.56) return C.RD4;
      if (s < 0.78) return C.RD2;
      if (s < 0.90) return C.RD1;
      return C.RD0;
    });
    // Soft fabric highlight sheen along top shoulder of woven red sleeve
    ell(31, 108, 4.5, 3.0, C.RD4);
    ell(30, 107, 2.5, 1.4, C.RD5);
    flush(C.K);

    // 5. Golden power-flash spikes & twinkling stars bursting above flexing bicep!
    if (flex > 0.45) {
      const peakY = Math.round(60 - bulge);
      const len = flex > 0.8 ? 12 : 9;
      const col = flex > 0.8 ? C.YL2 : C.YL1;
      ray(70, peakY, -Math.PI * 0.5, len, col);
      ray(50, peakY + 10, -Math.PI * 0.78, len - 2, col);
      ray(87, peakY + 7, -Math.PI * 0.25, len - 2, C.YL1);
      drawStar(38, 53 - Math.round(flex * 5), flex > 0.8 ? 7 : 5);
      if (flex > 0.8) drawStar(135, 31, 5);
      flush(C.K);
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_bicep_strong_hi;
},
function(){
const sci_atom_model_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#131628"),
    BL0: hex("#0e2b61"), BL1: hex("#184da1"), BL2: hex("#2878d4"), BL3: hex("#57b5f7"), BL4: hex("#a8e3ff"), BL5: hex("#dcf6ff"),
    EL0: hex("#146f91"), EL1: hex("#24b0d9"), EL2: hex("#63e6fa"), EL3: hex("#bffaff"),
    RD0: hex("#54091d"), RD1: hex("#8c1429"), RD2: hex("#c42333"), RD3: hex("#eb4a42"), RD4: hex("#ff886b"), RD5: hex("#ffc9b3"),
    PR0: hex("#591f45"), PR1: hex("#8f2f5c"), PR2: hex("#c95276"), PR3: hex("#f58ea8"), PR4: hex("#ffccd9"),
    GLD: hex("#ffe875"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }

  const cx = 82, cy = 82;
  const orbits = [
    { tilt: -0.52, rx: 56.8, ry: 21.2, phase: 0.0, trailLen: 0.90 },
    { tilt: 0.52, rx: 56.8, ry: 21.2, phase: 2.1, trailLen: 0.90 },
    { tilt: Math.PI * 0.5, rx: 56.8, ry: 21.6, phase: 4.2, trailLen: 0.90 }
  ];

  // Precompute sample points along each orbital ring for snappy frame times!
  const orbPts = orbits.map(orb => {
    const ca = Math.cos(orb.tilt), sa = Math.sin(orb.tilt);
    const pts = [];
    const steps = 180;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const ly = Math.sin(a) * orb.ry, lx = Math.cos(a) * orb.rx;
      pts.push({ a, wx: cx + lx * ca - ly * sa, wy: cy + lx * sa + ly * ca, front: ly >= 0 });
    }
    return { orb, ca, sa, pts };
  });

  function drawOrbitHalf(entry, isFront, theta) {
    const { orb, pts } = entry;
    const r = isFront ? 3.7 : 3.0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.front !== isFront) continue;
      let diff = ((theta - p.a) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const trail = diff < orb.trailLen ? (1 - diff / orb.trailLen) : 0;
      ell(p.wx, p.wy, r, r, (x, y, u, v) => {
        if (trail > 0.72) return C.WHT;
        if (trail > 0.42) return C.BL5;
        if (trail > 0.16) return C.BL4;
        if (trail > 0.02) return C.BL3;
        if (!isFront) return (v < -0.15) ? C.BL1 : C.BL0;
        const l = -0.5 * u - 0.5 * v;
        return l > 0.25 ? C.BL3 : l > -0.25 ? C.BL2 : C.BL1;
      });
    }
  }

  function drawElectron(entry, theta, isFront) {
    const { orb, ca, sa } = entry;
    const ly = Math.sin(theta) * orb.ry;
    if ((ly >= 0) !== isFront) return;
    const lx = Math.cos(theta) * orb.rx;
    const wx = cx + lx * ca - ly * sa;
    const wy = cy + lx * sa + ly * ca;
    const r = isFront ? 9.8 : 7.8;

    ell(wx, wy, r, r, (x, y, u, v, d2) => {
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const l = -0.45 * u - 0.55 * v + 0.72 * z + (bayer(x, y) - 0.5) * 0.08;
      if (l > 0.90) return C.WHT;
      if (l > 0.65) return C.EL3;
      if (l > 0.36) return C.EL2;
      if (l > 0.10) return C.EL1;
      return C.EL0;
    });
    ell(wx - r * 0.32, wy - r * 0.32, r * 0.24, r * 0.24, () => C.WHT);
  }

  function drawNucleus(pulse) {
    const balls = [
      { ox: -7.8, oy: -5.8, r: 10.8, alt: true },
      { ox: 8.2, oy: -5.0, r: 10.6, alt: false },
      { ox: -6.2, oy: 7.7, r: 10.3, alt: false },
      { ox: 7.2, oy: 7.0, r: 10.8, alt: true },
      { ox: 0.0, oy: 0.0, r: 12.0 + pulse * 1.0, alt: false }
    ];
    for (const b of balls) {
      ell(cx + b.ox, cy + b.oy, b.r, b.r, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const dz = (bayer(x, y) - 0.5) * 0.09;
        const l = -0.45 * u - 0.55 * v + 0.70 * z + pulse * 0.09 + dz;
        if (b.alt) {
          return l > 0.90 ? C.PR4 : l > 0.65 ? C.PR3 : l > 0.36 ? C.PR2 : l > 0.10 ? C.PR1 : C.PR0;
        }
        return l > 0.96 ? C.WHT : l > 0.80 ? C.RD5 : l > 0.58 ? C.RD4 : l > 0.34 ? C.RD3 : l > 0.12 ? C.RD2 : l > -0.08 ? C.RD1 : C.RD0;
      });
    }
    ell(cx - 4.2, cy - 4.2, 2.8, 2.4, () => C.WHT);
    flush(C.K);
  }

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Back halves of all 3 blue orbital rings
    for (const e of orbPts) drawOrbitHalf(e, false, ph + e.orb.phase);
    flush(C.K);

    // 2. Electrons currently passing behind the nucleus
    for (const e of orbPts) drawElectron(e, ph + e.orb.phase, false);
    flush(C.K);

    // 3. Clustered glowing red/rose atomic nucleus!
    drawNucleus(pulse);

    // 4. Front halves of all 3 rings passing cleanly in front
    for (const e of orbPts) drawOrbitHalf(e, true, ph + e.orb.phase);
    flush(C.K);

    // 5. Electrons currently orbiting in front
    for (const e of orbPts) drawElectron(e, ph + e.orb.phase, true);
    flush(C.K);

    // Subtle crisp pulsing core highlight spark
    if (pulse > 0.62) {
      ell(cx - 11, cy - 11, 2.0, 2.0, () => C.GLD);
      layer[(cy - 11) * N + (cx - 11)] = C.WHT;
      for (let y = cy - 14; y <= cy - 8; y++) for (let x = cx - 14; x <= cx - 8; x++) {
        if (layer[y * N + x]) main[y * N + x] = layer[y * N + x];
      }
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_atom_model_hi;
},
function(){
const sci_reflector_scope_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const baseStatic = new Uint32Array(N * N);
  const eyepieceStatic = new Uint32Array(N * N);
  const eyepieceMask = new Uint8Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#131726"),
    WH0: hex("#8598b0"), WH1: hex("#aec2d6"), WH2: hex("#d1e0eb"), WH3: hex("#ebf2f7"), WH4: hex("#f7fafc"),
    DK0: hex("#161926"), DK1: hex("#262a3d"), DK2: hex("#3d445e"), DK3: hex("#5e6785"), DK4: hex("#8590b0"),
    ST0: hex("#495970"), ST1: hex("#7387a3"), ST2: hex("#a5b8cf"), ST3: hex("#d6e4f2"),
    GL0: hex("#122647"), GL1: hex("#1e467a"), GL2: hex("#3678b8"), GL3: hex("#6eb8ed"), GL4: hex("#bce8ff"),
    BR0: hex("#6b4814"), BR1: hex("#a67624"), BR2: hex("#deab40"), BR3: hex("#ffe082"),
    SR0: hex("#ffd147"), SR1: hex("#fff2a6"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + s * dx), ey = y - (y0 + s * dy);
        const w = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= w * w) {
          const l = (-0.5 * ex - 0.7 * ey) / Math.max(0.5, w) + (bayer(x, y) - 0.5) * 0.1;
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor((l + 1) * 0.5 * ramp.length)));
          px(x, y, ramp[idx]);
        }
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawStar(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      const col = Math.abs(i) === r ? C.SR0 : Math.abs(i) > r * 0.5 ? C.SR1 : C.WHT;
      px(cx + i, cy, col); px(cx, cy + i, col);
    }
    if (r >= 4) { px(cx - 1, cy - 1, C.SR1); px(cx + 1, cy - 1, C.SR1); px(cx - 1, cy + 1, C.SR1); px(cx + 1, cy + 1, C.SR1); }
    px(cx, cy, C.WHT);
  }

  const ang = -0.58;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const cx = 80, cy = 58;

  function bakeStatic() {
    main.fill(0); layer.fill(0);
    const DK = [C.DK0, C.DK1, C.DK2, C.DK3, C.DK4];
    const ST = [C.ST0, C.ST1, C.ST2, C.ST3];

    // 1. Dark anodized tripod legs + steel spreader tray + rubber feet
    cap(82, 82, 80, 132, 4.8, 3.4, [C.DK0, C.DK1, C.DK2]);
    cap(58, 118, 106, 118, 3.4, 3.4, ST);
    cap(77, 82, 41, 138, 5.5, 3.8, DK);
    cap(87, 82, 121, 138, 5.5, 3.8, DK);
    ell(40, 138, 5.8, 3.4, C.DK0);
    ell(122, 138, 5.8, 3.4, C.DK0);
    ell(80, 129, 4.8, 2.8, C.DK0);
    flush(C.K);

    // 2. Equatorial tripod head yoke + counterweight shaft + brass knob
    cap(80, 75, 99, 101, 2.9, 2.9, ST);
    ell(94, 94, 8.8, 7.2, (x, y, u, v) => Math.hypot(u, v) > 0.78 ? C.DK0 : -u - v > 0.25 ? C.DK4 : v > 0.28 ? C.DK0 : C.DK2);
    ell(82, 75, 12.5, 11.0, (x, y, u, v) => -u - v > 0.35 ? C.DK4 : v > 0.3 ? C.DK0 : C.DK2);
    ell(70, 80, 4.8, 4.8, (x, y, u, v) => Math.hypot(u, v) > 0.72 ? C.BR0 : -u - v > 0 ? C.BR3 : C.BR1);
    px(69, 79, C.WHT);
    flush(C.K);

    // 3. Piggyback finder scope parallel above barrel
    cap(58, 51, 51, 41, 2.4, 2.4, DK);
    cap(82, 36, 75, 26, 2.4, 2.4, DK);
    cap(41, 46, 82, 19, 4.8, 5.3, DK);
    ell(84, 18, 3.4, 4.8, (x, y, u, v) => -u - v > 0.2 ? C.GL4 : C.GL2);
    flush(C.K);
    baseStatic.set(main);

    // 4. Pre-bake Newtonian side eyepiece focuser sticking up-left near front aperture!
    main.fill(0); layer.fill(0);
    const epBX = cx + ca * 32.5 - sa * -18.0;
    const epBY = cy + sa * 32.5 + ca * -18.0;
    const epTX = epBX - sa * -17.0;
    const epTY = epBY + ca * -17.0;
    cap(epBX, epBY, epTX, epTY, 5.3, 4.6, DK);
    ell(epTX, epTY, 5.0, 3.8, (x, y, u, v) => -u - v > 0 ? C.DK4 : C.DK1);
    ell(epTX - 1, epTY - 1, 2.4, 1.4, C.ST3);
    // Tiny brass knurled focus wheel
    ell(epBX + 6, epBY - 5, 3.6, 3.6, (x, y, u, v) => -u - v > 0 ? C.BR3 : C.BR1);
    flush(C.K);
    eyepieceStatic.set(main);
    for (let i = 0; i < N * N; i++) if (eyepieceStatic[i]) eyepieceMask[i] = 1;
  }
  bakeStatic();

  function draw(t) {
    main.set(baseStatic);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const gleamPos = ((t % 48) / 48) * 135 - 58;
    const flash = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Thick glossy white Newtonian reflector barrel with dark cradle rings & rivets!
    for (let y = 10; y <= 122; y++) {
      for (let x = 10; x <= 148; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (u < -53 || u > 51 || Math.abs(v) > 20.8) continue;

        const vn = v / 20.8;
        const dz = (bayer(x, y) - 0.5) * 0.08;
        let col;
        if (u < -42) {
          // Dark anodized rear mirror cell cap with subtle screw bolt ticks
          col = vn < -0.45 ? C.DK4 : vn < -0.1 ? C.DK2 : vn < 0.45 ? C.DK1 : C.DK0;
          if (Math.abs(u + 46) < 1.2 && (Math.abs(v) < 2 || Math.abs(Math.abs(v) - 11) < 1.5)) col = C.ST3;
        } else if (u > 40.5) {
          // Thick front anodized dew ring collar
          col = vn < -0.45 ? C.DK4 : vn < 0.08 ? C.DK2 : C.DK0;
        } else if ((u > -15.6 && u < -8.4) || (u > 10.1 && u < 17.3)) {
          // Twin heavy mounting cradle bands hugging white barrel
          col = vn < -0.42 ? C.DK4 : vn < -0.05 ? C.DK2 : vn < 0.45 ? C.DK1 : C.DK0;
          if (Math.abs(v + 4) < 1.8 && (Math.abs(u + 12) < 1.8 || Math.abs(u - 13.7) < 1.8)) col = C.ST3;
        } else {
          // Satin enameled white optical tube with soft curvature & sweeping metallic gleam!
          col = vn + dz < -0.64 ? C.WH3 : vn + dz < -0.22 ? C.WHT : vn + dz < 0.16 ? C.WH4 : vn + dz < 0.46 ? C.WH2 : vn + dz < 0.78 ? C.WH1 : C.WH0;
          if (vn > -0.58 && vn < -0.34) col = C.WHT;
          if (Math.abs(u - gleamPos) < 5.5 && vn < 0.28) col = Math.abs(u - gleamPos) < 2.8 ? C.WHT : C.WH4;
        }
        px(x, y, col);
      }
    }

    // 2. Open front aperture ellipse revealing concave sky-reflecting mirror + spider vanes!
    const mouthX = cx + ca * 51.0, mouthY = cy + sa * 51.0;
    for (let y = Math.floor(mouthY - 24); y <= Math.ceil(mouthY + 24); y++) {
      for (let x = Math.floor(mouthX - 24); x <= Math.ceil(mouthX + 24); x++) {
        const dx = x - mouthX, dy = y - mouthY;
        const u = (dx * ca + dy * sa) / 9.2;
        const v = (-dx * sa + dy * ca) / 19.8;
        const d = Math.hypot(u, v);
        if (d <= 1.0) {
          if (d > 0.78) {
            px(x, y, v < 0 ? C.DK4 : C.DK0);
          } else {
            let col = C.GL0;
            if (v < -0.22 && u < 0.28) col = flash > 0.58 ? C.WHT : C.GL4;
            else if (d < 0.54) col = C.GL1;
            else if (d < 0.70) col = C.GL2;
            else col = C.GL3;
            // Subtle spider vane crosshairs holding secondary mirror
            if (Math.abs(u) < 0.08 || Math.abs(v) < 0.05) col = C.DK1;
            if (d < 0.23) col = d < 0.12 ? C.DK1 : C.DK0;
            px(x, y, col);
          }
        }
      }
    }
    flush(C.K);

    // 3. Overlay pre-baked eyepiece focuser
    for (let i = 0; i < N * N; i++) {
      if (eyepieceMask[i]) main[i] = eyepieceStatic[i];
    }

    // 4. Twinkling night stars framing the telescope mouth
    const sp1 = [2, 4, 7, 9, 7, 4, 2, 0][Math.floor(((t + 4) % 48) / 6)];
    const sp2 = [0, 2, 4, 7, 5, 3, 1, 0][Math.floor(((t + 26) % 48) / 6)];
    const sp3 = [0, 0, 2, 4, 7, 4, 2, 0][Math.floor(((t + 14) % 48) / 6)];
    if (sp1 > 0) { drawStar(140, 22, sp1); flush(C.K); }
    if (sp2 > 0) { drawStar(29, 24, sp2); flush(C.K); }
    if (sp3 > 0) { drawStar(123, 53, sp3); flush(C.K); }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_reflector_scope_hi;
},
function(){
const sci_globe_earth_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const standStatic = new Uint32Array(N * N);
  const arcStatic = new Uint32Array(N * N);
  const arcMask = new Uint8Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash2(xi, yi) * (1 - u) * (1 - v) + hash2(xi + 1, yi) * u * (1 - v) + hash2(xi, yi + 1) * (1 - u) * v + hash2(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#141726"),
    OC0: hex("#09214f"), OC1: hex("#103b7d"), OC2: hex("#1b60b0"), OC3: hex("#3289db"), OC4: hex("#6ec2f5"), OC5: hex("#bcebff"),
    GR0: hex("#123d23"), GR1: hex("#1e5e32"), GR2: hex("#328a42"), GR3: hex("#57ba54"), GR4: hex("#94de73"),
    DS0: hex("#a88948"), DS1: hex("#cca962"), DS2: hex("#ebd48f"),
    IC0: hex("#aec8e0"), IC1: hex("#d9e8f5"), IC2: hex("#f2f8fc"),
    BR0: hex("#4d2c0b"), BR1: hex("#7d4f14"), BR2: hex("#b57c24"), BR3: hex("#e3b03b"), BR4: hex("#ffe385"), BR5: hex("#fff7cc"),
    WD0: hex("#2e140f"), WD1: hex("#4f2518"), WD2: hex("#7a3e25"), WD3: hex("#a65f38"), WD4: hex("#cf8a5a"), WD5: hex("#e8b88a"),
    WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }

  const cx = 82, cy = 67, R = 42.2;
  const tilt = 0.38, ct = Math.cos(tilt), st = Math.sin(tilt);
  const axTopX = cx + st * (R + 10.8), axTopY = cy - ct * (R + 10.8);
  const axBotX = cx - st * (R + 10.8), axBotY = cy + ct * (R + 10.8);

  const blobs = [
    { lon: -1.75, lat: 0.72, rl: 0.56, rt: 0.36, arid: false },
    { lon: -1.35, lat: 0.42, rl: 0.25, rt: 0.22, arid: false },
    { lon: -1.05, lat: -0.22, rl: 0.28, rt: 0.42, arid: false },
    { lon: -1.12, lat: -0.62, rl: 0.16, rt: 0.28, arid: false },
    { lon: 0.25, lat: 0.84, rl: 0.42, rt: 0.24, arid: false },
    { lon: 0.32, lat: 0.28, rl: 0.44, rt: 0.28, arid: true },
    { lon: 0.42, lat: -0.25, rl: 0.26, rt: 0.34, arid: false },
    { lon: 1.45, lat: 0.78, rl: 0.82, rt: 0.34, arid: false },
    { lon: 1.32, lat: 0.42, rl: 0.42, rt: 0.26, arid: true },
    { lon: 1.92, lat: 0.36, rl: 0.32, rt: 0.24, arid: false },
    { lon: 2.38, lat: 0.58, rl: 0.13, rt: 0.18, arid: false },
    { lon: 2.35, lat: -0.45, rl: 0.34, rt: 0.22, arid: true },
    { lon: -0.72, lat: 1.18, rl: 0.24, rt: 0.14, arid: false }
  ];

  // Precompute sphere pixel geometry for blazing fast rotating globe frames!
  const sIdx = [], sLon0 = [], sLat = [], sLit = [], sSpec = [], sGrat = [], sDith = [], sRim = [];
  for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
    for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const nx = (x - cx) / R, ny = (y - cy) / R;
      const d2 = nx * nx + ny * ny;
      if (d2 > 1.0) continue;
      const nz = Math.sqrt(Math.max(0, 1 - d2));
      const rx = nx * ct - ny * st;
      const ry = nx * st + ny * ct;
      const lat = -Math.asin(Math.max(-1, Math.min(1, ry)));
      const lon0 = Math.atan2(rx, nz);
      const l = -0.45 * nx - 0.52 * ny + 0.72 * nz;
      const latMod = Math.abs((lat + Math.PI * 0.5) % (Math.PI / 6));
      sIdx.push(y * N + x);
      sLon0.push(lon0);
      sLat.push(lat);
      sLit.push(l);
      sSpec.push(Math.hypot(nx + 0.38, ny + 0.42) < 0.22 && l > 0.72 ? 1 : 0);
      sGrat.push(latMod < 0.028 ? 1 : 0);
      sDith.push((bayer(x, y) - 0.5) * 0.1);
      sRim.push(d2 > 0.89 && nx < 0.1 && ny < 0.1 ? 1 : 0);
    }
  }
  const sCount = sIdx.length;
  const fLon0 = Float32Array.from(sLon0);
  const fLat = Float32Array.from(sLat);
  const fLit = Float32Array.from(sLit);
  const fDith = Float32Array.from(sDith);
  const iIdx = Int32Array.from(sIdx);
  const uSpec = Uint8Array.from(sSpec);
  const uGrat = Uint8Array.from(sGrat);
  const uRim = Uint8Array.from(sRim);

  // Pre-render crisp equirectangular land map (256x128) for ultra-fast smooth coastlines & rich relief!
  const MW = 256, MH = 128;
  const landMap = new Uint8Array(MW * MH); // 0=ocean, 1=coastal, 2=forest, 3=highland, 4=desert, 5=ice
  for (let my = 0; my < MH; my++) {
    const lat = (0.5 - (my + 0.5) / MH) * Math.PI;
    for (let mx = 0; mx < MW; mx++) {
      const lon = ((mx + 0.5) / MW) * Math.PI * 2 - Math.PI;
      if (Math.abs(lat) > 1.24 + 0.04 * Math.sin(lon * 7)) { landMap[my * MW + mx] = 5; continue; }
      let best = 0, isArid = false;
      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        let dLon = lon - b.lon;
        if (dLon > Math.PI) dLon -= Math.PI * 2;
        if (dLon < -Math.PI) dLon += Math.PI * 2;
        const dLat = lat - b.lat;
        const ripple = 0.075 * Math.sin(lon * 7 + lat * 5) + 0.045 * Math.cos(lon * 11 - lat * 9) + (snoise(mx * 0.25, my * 0.25) - 0.5) * 0.08;
        const dist = Math.hypot(dLon / b.rl, dLat / b.rt) + ripple;
        if (dist < 1.0) {
          const elev = 1 - dist;
          if (elev > best) { best = elev; isArid = b.arid && elev > 0.22; }
        }
      }
      if (best > 0) landMap[my * MW + mx] = isArid ? 4 : best > 0.55 ? 3 : 2;
      else {
        // Check subtle shallow turquoise coastal shelf
        let near = false;
        for (let i = 0; i < blobs.length && !near; i++) {
          const b = blobs[i];
          let dLon = lon - b.lon;
          if (dLon > Math.PI) dLon -= Math.PI * 2;
          if (dLon < -Math.PI) dLon += Math.PI * 2;
          if (Math.hypot(dLon / b.rl, (lat - b.lat) / b.rt) < 1.12) near = true;
        }
        if (near) landMap[my * MW + mx] = 1;
      }
    }
  }

  function bakePedestalAndArc() {
    // 1. Turned mahogany pedestal base + wood grain + brass socket + rear pole caps
    main.fill(0); layer.fill(0);
    for (let y = 115; y <= 133; y++) {
      const hw = 10.2 + (y > 123 ? (y - 123) * 3.4 : 0);
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        const grain = (snoise(x * 0.45, y * 0.14) - 0.5) * 0.25;
        px(x, y, u + grain < -0.45 ? C.WD4 : u + grain < 0.08 ? C.WD3 : u + grain < 0.55 ? C.WD2 : u + grain < 0.8 ? C.WD1 : C.WD0);
      }
    }
    ell(cx, 139, 39.8, 12.6, (x, y, u, v) => {
      const grain = Math.sin(v * 14 + snoise(x * 0.18, y * 0.35) * 4.0) * 0.14;
      if (v > 0.36) return C.WD0;
      if (v < -0.35 && u < 0.12) return grain > 0 ? C.WD5 : C.WD4;
      return u + grain < -0.25 ? C.WD3 : u + grain < 0.35 ? C.WD2 : C.WD1;
    });
    ell(cx, 132, 27.0, 8.6, (x, y, u, v) => {
      const grain = (snoise(x * 0.25, y * 0.55) - 0.5) * 0.16;
      if (v > 0.30) return C.WD0;
      return u + grain < -0.2 ? C.WD5 : u + grain < 0.15 ? C.WD3 : u + grain < 0.55 ? C.WD2 : C.WD1;
    });
    ell(cx, 121.5, 11.6, 5.2, (x, y, u, v) => u < -0.25 ? C.BR5 : u < 0.15 ? C.BR4 : u < 0.52 ? C.BR2 : C.BR0);
    flush(C.K);

    // Back brass axial pins
    ell(axTopX, axTopY, 5.3, 5.3, C.BR2);
    ell(axBotX, axBotY, 5.3, 5.3, C.BR1);
    flush(C.K);
    standStatic.set(main);

    // 2. Gleaming brushed antique-brass curved meridian C-arm frame with engraved degree ticks!
    main.fill(0); layer.fill(0);
    const arcR = R + 8.2;
    const steps = 110;
    for (let i = 0; i <= steps; i++) {
      const a = -Math.PI * 0.5 + tilt + (i / steps) * Math.PI;
      const mx = cx + Math.cos(a) * arcR;
      const my = cy + Math.sin(a) * arcR;
      const tick = (i % 5 === 0);
      ell(mx, my, 4.8, 4.8, (x, y, u, v) => {
        if (tick && Math.hypot(u, v) < 0.45) return C.BR0;
        const l = -0.45 * u - 0.55 * v + 0.3;
        if (my < 58 && u < -0.1) return C.BR5;
        return l > 0.65 ? C.BR4 : l > 0.32 ? C.BR3 : l > 0.0 ? C.BR2 : l > -0.25 ? C.BR1 : C.BR0;
      });
    }
    // North & south axial pivot caps
    ell(axTopX, axTopY, 5.2, 5.2, (x, y, u, v) => Math.hypot(u, v) > 0.72 ? C.BR0 : -u - v > 0 ? C.BR5 : C.BR2);
    ell(axBotX, axBotY, 5.2, 5.2, (x, y, u, v) => Math.hypot(u, v) > 0.72 ? C.BR0 : -u - v > 0 ? C.BR4 : C.BR1);
    // Support brass stem down into wooden stand collar
    for (let y = 109; y <= 120; y++) {
      px(cx - 3, y, C.BR4); px(cx - 2, y, C.BR3); px(cx - 1, y, C.BR2);
      px(cx, y, C.BR2); px(cx + 1, y, C.BR1); px(cx + 2, y, C.BR0);
    }
    flush(C.K);
    arcStatic.set(main);
    for (let i = 0; i < N * N; i++) if (arcStatic[i]) arcMask[i] = 1;
  }
  bakePedestalAndArc();

  function draw(t) {
    main.set(standStatic);
    const spin = (t / FRAMES) * Math.PI * 2;
    const inv2Pi = MW / (Math.PI * 2);

    // 1. Render spherical rotating Earth using precomputed geometry & equirectangular map!
    for (let k = 0; k < sCount; k++) {
      let lon = fLon0[k] - spin;
      lon = ((lon + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
      const mx = (lon * inv2Pi) | 0;
      const my = Math.max(0, Math.min(MH - 1, ((0.5 - fLat[k] / Math.PI) * MH) | 0));
      const kind = landMap[my * MW + mx];
      const l = fLit[k] + fDith[k];

      let col;
      if (kind === 5) col = l > 0.62 ? C.WHT : l > 0.25 ? C.IC2 : l > 0.0 ? C.IC1 : C.IC0;
      else if (kind === 4) col = l > 0.68 ? C.DS2 : l > 0.34 ? C.DS1 : C.DS0;
      else if (kind === 3) col = l > 0.8 ? C.GR4 : l > 0.52 ? C.GR3 : l > 0.24 ? C.GR2 : C.GR1;
      else if (kind === 2) col = l > 0.78 ? C.GR3 : l > 0.48 ? C.GR2 : l > 0.2 ? C.GR1 : C.GR0;
      else if (kind === 1) col = l > 0.7 ? C.OC5 : l > 0.35 ? C.OC4 : l > 0.12 ? C.OC3 : C.OC1;
      else {
        col = l > 0.92 ? C.OC5 : l > 0.70 ? C.OC4 : l > 0.38 ? C.OC3 : l > 0.14 ? C.OC2 : l > -0.05 ? C.OC1 : C.OC0;
        if (uGrat[k] && l > 0.22 && l < 0.88) col = C.OC4;
      }
      if (uSpec[k]) col = C.WHT;
      else if (uRim[k]) col = C.OC5;
      main[iIdx[k]] = col;
    }

    // Crisp outer chromatic ring around globe edge (without clobbering pedestal below!)
    for (let y = Math.floor(cy - R - 2); y <= Math.ceil(cy + R + 2); y++) {
      for (let x = Math.floor(cx - R - 2); x <= Math.ceil(cx + R + 2); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > R && d <= R + 1.8) main[y * N + x] = C.K;
      }
    }

    // 2. Composite gleaming brass meridian arc & pivot pins over rotating Earth
    for (let i = 0; i < N * N; i++) {
      if (arcMask[i]) main[i] = arcStatic[i];
    }
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_globe_earth_hi;
},
function(){
const sci_battery_bulb_hi = (() => {
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const batStatic = new Uint32Array(N * N);
  const batMask = new Uint8Array(N * N);
  const socStatic = new Uint32Array(N * N);
  const socMask = new Uint8Array(N * N);

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  const C = {
    K: hex("#1a1321"),
    RD0: hex("#540a1a"), RD1: hex("#8a1428"), RD2: hex("#bd2430"), RD3: hex("#e6473d"), RD4: hex("#ff886b"), RD5: hex("#ffc4b0"),
    DK0: hex("#191724"), DK1: hex("#2d293b"), DK2: hex("#49445c"), DK3: hex("#6c6682"),
    ST0: hex("#495870"), ST1: hex("#788ca8"), ST2: hex("#aec0d9"), ST3: hex("#e1ebf7"),
    BR0: hex("#5e3b0f"), BR1: hex("#99651c"), BR2: hex("#cc942e"), BR3: hex("#f5cc51"), BR4: hex("#ffebb0"),
    WR0: hex("#691426"), WR1: hex("#ad2434"), WR2: hex("#e85452"), WR3: hex("#ff968a"),
    WB0: hex("#113c59"), WB1: hex("#1e6b91"), WB2: hex("#3ca3cc"), WB3: hex("#85daf2"),
    SC0: hex("#1c283b"), SC1: hex("#2e425e"), SC2: hex("#4a658c"), SC3: hex("#7c9bc4"),
    YL0: hex("#d98018"), YL1: hex("#ffc22e"), YL2: hex("#ffe675"), YL3: hex("#fff7c2"),
    GL0: hex("#996c14"), WHT: hex("#ffffff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) layer[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function flush(edgeCol) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) main[i] = edgeCol;
        else if (y > 90 && (layer[i - N * 2] || layer[i - 2])) main[i] = edgeCol;
      }
    }
    layer.fill(0);
  }
  function drawWire(pts, colDark, colMid, colLit, colSheen, pulseU) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) * 1.4));
      for (let k = 0; k <= n; k++) {
        const u = (i + k / n) / (pts.length - 1);
        const wx = a[0] + (b[0] - a[0]) * (k / n);
        const wy = a[1] + (b[1] - a[1]) * (k / n);
        const isSpark = Math.abs(u - pulseU) < 0.085;
        const braid = ((Math.floor(u * 60)) % 2 === 0);
        ell(wx, wy, 4.1, 4.1, (x, y, ux, vy) => {
          if (isSpark) return Math.hypot(ux, vy) < 0.55 ? C.WHT : C.YL3;
          if (vy < -0.38) return braid ? colSheen : colLit;
          if (vy < 0.08) return colLit;
          if (vy > 0.42) return colDark;
          return colMid;
        });
      }
    }
    flush(C.K);
  }
  function ray(x0, y0, ang, rStart, len, col) {
    for (let k = 0; k < len; k++) {
      const rx = Math.round(x0 + Math.cos(ang) * (rStart + k));
      const ry = Math.round(y0 + Math.sin(ang) * (rStart + k));
      const c = k === len - 1 ? C.YL1 : col;
      px(rx, ry, c); px(rx + 1, ry, c); px(rx, ry + 1, c);
    }
  }

  const batX = 39, batTop = 46, batBot = 116;
  const bulbX = 116, bulbY = 63;

  function bakeStaticParts() {
    // 1. Classic red cylindrical dry-cell battery (pre-baked!)
    main.fill(0); layer.fill(0);
    // Silver (+) terminal cap
    for (let y = batTop - 10; y <= batTop; y++) {
      for (let x = batX - 10; x <= batX + 10; x++) {
        const u = (x - batX) / 10;
        const knurl = ((x - batX + 16) % 4 === 0);
        px(x, y, u < -0.35 ? C.WHT : u < 0.25 ? (knurl ? C.ST3 : C.ST2) : u < 0.65 ? C.ST1 : C.ST0);
      }
    }
    ell(batX, batTop - 10, 10.2, 3.6, (x, y, u, v) => -u - v > 0 ? C.WHT : C.ST2);
    // Body wrap
    for (let y = batTop; y <= batBot; y++) {
      for (let x = batX - 22; x <= batX + 22; x++) {
        const u = (x - batX) / 22;
        const dz = (bayer(x, y) - 0.5) * 0.08;
        let col;
        if (y < batTop + 10) {
          col = u + dz < -0.52 ? C.BR4 : u + dz < -0.15 ? C.BR3 : u + dz < 0.35 ? C.BR2 : u + dz < 0.72 ? C.BR1 : C.BR0;
        } else if (y > batBot - 12) {
          col = u + dz < -0.45 ? C.DK3 : u + dz < 0.05 ? C.DK2 : u + dz < 0.55 ? C.DK1 : C.DK0;
        } else {
          col = u + dz < -0.68 ? C.RD1 : u + dz < -0.30 ? C.RD3 : u + dz < 0.16 ? C.RD2 : u + dz < 0.62 ? C.RD1 : C.RD0;
          if (u > -0.56 && u < -0.38) col = C.RD5;
          else if (u > -0.60 && u < -0.34) col = C.RD4;
        }
        if (y === batTop + 10 || y === batTop + 11) col = C.BR0;
        if (y === batBot - 12 || y === batBot - 11) col = C.BR2;
        px(x, y, col);
      }
    }
    ell(batX, batBot, 22.0, 7.2, (x, y, u, v) => v > 0.3 ? C.ST0 : u < -0.25 ? C.ST3 : C.ST1);
    ell(batX, batTop, 22.0, 6.8, (x, y, u, v) => Math.hypot(u, v) < 0.45 ? C.ST3 : v < 0 ? C.BR4 : C.BR1);

    // Crisp lightning bolt emblem & raised '+' sign (NO text!)
    const boltPts = [[0, -14], [3, -14], [-2, -9], [1, -9], [-5, -4], [3, -4], [6, -4], [0, 1], [3, 1], [-2, 6], [1, 6], [-2, 11], [-5, 11]];
    for (let i = 0; i < boltPts.length; i++) {
      const [bx, by] = boltPts[i];
      ell(batX + bx, batTop + 46 + by, 2.2, 2.2, bx <= 0 ? C.YL3 : C.YL1);
    }
    for (let dy = -4; dy <= 4; dy++) { px(batX, batTop + 20 + dy, C.YL3); px(batX - 1, batTop + 20 + dy, C.YL3); }
    for (let dx = -4; dx <= 4; dx++) { px(batX + dx, batTop + 20, C.YL3); px(batX + dx, batTop + 19, C.YL3); }
    flush(C.K);
    batStatic.set(main);
    for (let i = 0; i < N * N; i++) if (batStatic[i]) batMask[i] = 1;

    // 2. Blue glazed porcelain socket & twin brass screw knobs + threaded bulb collar
    main.fill(0); layer.fill(0);
    for (let y = bulbY + 29; y <= bulbY + 51; y++) {
      const hw = 18.2 + (y > bulbY + 39 ? 10.2 : 0);
      for (let x = Math.floor(bulbX - hw); x <= Math.ceil(bulbX + hw); x++) {
        const u = (x - bulbX) / hw;
        px(x, y, u < -0.5 ? C.SC3 : u < -0.08 ? C.SC2 : u < 0.45 ? C.SC1 : C.SC0);
      }
    }
    ell(bulbX, bulbY + 51, 29.0, 7.6, (x, y, u, v) => v > 0.3 ? C.SC0 : u < -0.2 ? C.SC3 : C.SC1);
    for (const sx of [-22, 22]) {
      ell(bulbX + sx, bulbY + 43, 5.6, 5.0, (x, y, u, v) => Math.hypot(u, v) > 0.78 ? C.BR0 : -u - v > 0 ? C.BR4 : C.BR2);
      px(bulbX + sx - 1, bulbY + 42, C.WHT);
    }
    flush(C.K);
    // Threaded brass bulb screw collar
    for (let y = bulbY + 19; y <= bulbY + 34; y++) {
      for (let x = bulbX - 10; x <= bulbX + 10; x++) {
        const thread = ((y >> 1) % 2 === 0);
        const u = (x - bulbX) / 10;
        px(x, y, thread ? C.BR0 : (u < -0.2 ? C.BR4 : u < 0.3 ? C.BR3 : C.BR1));
      }
    }
    flush(C.K);
    socStatic.set(main);
    for (let i = 0; i < N * N; i++) if (socStatic[i]) socMask[i] = 1;
  }
  bakeStaticParts();

  function draw(t) {
    main.fill(0);
    layer.fill(0);

    const ph = (t / FRAMES) * Math.PI * 2;
    const glow = 0.55 + 0.45 * Math.sin(ph * 2);
    const pulseRed = (t % 24) / 24;
    const pulseBlue = ((t + 12) % 24) / 24;

    // 1. Braided insulated red & blue circuit wires with traveling glowing sparks!
    drawWire([
      [batX, batTop - 12],
      [batX + 2, 26],
      [52, 20],
      [70, 19],
      [81, 29],
      [88, 56],
      [91, bulbY + 43]
    ], C.WR0, C.WR1, C.WR2, C.WR3, pulseRed);

    drawWire([
      [batX, batBot + 7],
      [batX + 3, 134],
      [58, 140],
      [92, 140],
      [126, 136],
      [136, 122],
      [137, bulbY + 43]
    ], C.WB0, C.WB1, C.WB2, C.WB3, pulseBlue);

    // 2. Red dry-cell battery (pre-baked!)
    for (let i = 0; i < N * N; i++) if (batMask[i]) main[i] = batStatic[i];

    // 3. Porcelain socket & brass screw collar (pre-baked!)
    for (let i = 0; i < N * N; i++) if (socMask[i]) main[i] = socStatic[i];

    // 4. Glowing miniature glass bulb (mamedenkyu) with tungsten filament!
    const R = 25.6;
    ell(bulbX, bulbY, R, R, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      const l = -0.42 * u - 0.52 * v + 0.72 * Math.sqrt(Math.max(0, 1 - d * d));
      if (d > 0.88) return glow > 0.5 ? C.YL1 : C.GL0;
      if (glow > 0.45) {
        if (d < 0.36) return C.WHT;
        if (d < 0.64) return C.YL3;
        return l > 0.45 ? C.YL2 : C.YL1;
      } else {
        if (d < 0.34) return C.YL3;
        return l > 0.62 ? C.YL2 : l > 0.25 ? C.YL1 : C.YL0;
      }
    });
    // Tapered glass neck entering brass collar
    for (let y = bulbY + 12; y <= bulbY + 22; y++) {
      for (let x = bulbX - 10; x <= bulbX + 10; x++) {
        px(x, y, x < bulbX - 2 ? C.YL3 : x < bulbX + 3 ? C.YL1 : C.YL0);
      }
    }
    // Delicate glowing tungsten filament coil inside
    for (const sx of [-5, 5]) {
      for (let dy = 3; dy <= 11; dy++) px(bulbX + sx, bulbY + dy, C.GL0);
    }
    ell(bulbX - 3, bulbY + 2, 1.8, 1.8, C.WHT);
    ell(bulbX, bulbY, 2.2, 2.0, C.WHT);
    ell(bulbX + 3, bulbY + 2, 1.8, 1.8, C.WHT);
    // Crisp curved glass specular gloss crescent top-left
    ell(bulbX - 12, bulbY - 12, 3.8, 2.2, C.WHT);
    ell(bulbX - 15, bulbY - 8, 2.0, 2.6, C.YL3);
    flush(C.K);

    // 5. Crisp pulsing yellow light rays radiating warmly outward!
    const len = glow > 0.7 ? 12 : 9;
    const col = glow > 0.7 ? C.YL3 : C.YL2;
    const angles = [-Math.PI * 0.85, -Math.PI * 0.65, -Math.PI * 0.48, -Math.PI * 0.28, -Math.PI * 0.08, Math.PI * 0.12];
    for (let i = 0; i < angles.length; i++) {
      ray(bulbX, bulbY, angles[i], 31, len - (i % 2) * 2, col);
    }
    flush(C.K);
  }

  return function(frame = 0) {
    draw(((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_battery_bulb_hi;
}
]);
