window.pixelBatch("7241-mono",[
function(){
const paper_star_moravian_mono = (() => {
  // 星が尖る白い立体星ランタン　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(p, c) {
    let lo = N, hi = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i][1] < lo) lo = p[i][1];
      if (p[i][1] > hi) hi = p[i][1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Facet ink density reacts to warm inner lantern pulse radiating from core
  function facetTone(baseD, glow, cx, cy, hatchMode) {
    return (x, y) => {
      const dist = Math.hypot(x - cx, y - cy);
      const rad = Math.max(0, 1 - dist / 58);
      const d = Math.max(0, baseD - glow * (0.14 + rad * 0.42));
      if (hatchMode && d > 0.34 && (((x + y) % 5) === 0)) return K;
      return bayer(x, y) < d ? K : W;
    };
  }

  function drawSpike(cx, cy, ang, len, baseW, glow, backLayer) {
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const nx = -uy, ny = ux;
    const tx = cx + ux * len, ty = cy + uy * len;
    const lx = cx + nx * baseW + ux * 10.5;
    const ly = cy + ny * baseW + uy * 10.5;
    const rx = cx - nx * baseW + ux * 10.5;
    const ry = cy - ny * baseW + uy * 10.5;
    const bx = cx + ux * 6.0, by = cy + uy * 6.0;

    const leftD = backLayer ? 0.34 : (Math.cos(ang + 2.2) > 0 ? 0.04 : 0.14);
    const rightD = backLayer ? 0.64 : (Math.cos(ang + 2.2) > 0 ? 0.38 : 0.56);

    poly([[bx, by], [lx, ly], [tx, ty]], facetTone(leftD, glow, cx, cy, false));
    poly([[bx, by], [rx, ry], [tx, ty]], facetTone(rightD, glow, cx, cy, backLayer || rightD > 0.45));
    // Crisp white ridge crease line down origami spine
    line(bx, by, tx, ty, W, 1);
    line(lx, ly, tx, ty, K, 1);
    line(rx, ry, tx, ty, K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f / 48 * Math.PI * 2;
    const glow = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(ph));
    const sway = Math.round(Math.sin(ph * 0.5) * 1.5);
    const cx = 78 + sway;
    const cy = 80;
    main.fill(0);

    // 1. Delicate hanging cord & brass loop at top
    part(() => {
      line(cx, 15, cx, 32, K, 2);
      oval(cx, 17, 2.5, 2.5, W);
    }, K, 1);

    // 2. Sharp 8-pointed Moravian paper star + 4 front 3D pyramid spikes
    part(() => {
      // Back diagonal spikes
      for (let i = 0; i < 4; i++) {
        const ang = Math.PI / 4 + i * Math.PI / 2;
        drawSpike(cx, cy, ang, 49.5, 14.5, glow * 0.9, true);
      }
      // Front 4 cardinal long sharp spikes
      for (let i = 0; i < 4; i++) {
        const ang = i * Math.PI / 2;
        drawSpike(cx, cy, ang, 58.0, 16.5, glow, false);
      }
      // 4 intermediate foreshortened 3D pyramid spikes
      const fronts = [
        [cx - 15.5, cy - 15.5],
        [cx + 15.5, cy - 15.5],
        [cx + 15.5, cy + 15.5],
        [cx - 15.5, cy + 15.5]
      ];
      for (const [fx, fy] of fronts) {
        const ang = Math.atan2(fy - cy, fx - cx);
        const mx = cx + Math.cos(ang) * 26.0;
        const my = cy + Math.sin(ang) * 26.0;
        const ux = Math.cos(ang), uy = Math.sin(ang);
        const nx = -uy, ny = ux;
        poly([[cx, cy], [cx + nx * 15, cy + ny * 15], [mx, my]], facetTone(0.16, glow * 1.15, cx, cy, false));
        poly([[cx, cy], [cx - nx * 15, cy - ny * 15], [mx, my]], facetTone(0.46, glow * 1.05, cx, cy, true));
        poly([[cx + nx * 15, cy + ny * 15], [cx - nx * 15, cy - ny * 15], [mx, my]], facetTone(0.06, glow * 1.2, cx, cy, false));
        line(cx, cy, mx, my, K, 1);
      }

      // Central forward-pointing sharp pyramid core glowing brightly!
      const r = 14.5;
      poly([[cx - r, cy], [cx, cy - r], [cx, cy]], W);
      poly([[cx, cy - r], [cx + r, cy], [cx, cy]], facetTone(0.12, glow, cx, cy, false));
      poly([[cx + r, cy], [cx, cy + r], [cx, cy]], facetTone(0.38, glow, cx, cy, false));
      poly([[cx, cy + r], [cx - r, cy], [cx, cy]], facetTone(0.18, glow, cx, cy, false));
      line(cx - r, cy, cx, cy - r, K, 1);
      line(cx, cy - r, cx + r, cy, K, 1);
      line(cx + r, cy, cx, cy + r, K, 1);
      line(cx, cy + r, cx - r, cy, K, 1);
      line(cx - r, cy, cx + r, cy, K, 1);
      line(cx, cy - r, cx, cy + r, K, 1);
      // Warm incandescent glowing white star dot at lantern heart
      oval(cx, cy, 2.2 + glow * 1.8, 2.2 + glow * 1.8, W);
    }, K, 2);

    // 3. Soft pulsing diamond light rays nestled in outer star valleys
    if (glow > 0.42) {
      const len = glow > 0.78 ? 5 : 3;
      const pts = [
        [cx - 39, cy - 16], [cx + 39, cy - 16],
        [cx - 39, cy + 16], [cx + 39, cy + 16],
        [cx - 16, cy - 39], [cx + 16, cy - 39],
        [cx - 16, cy + 39], [cx + 16, cy + 39]
      ];
      part(() => {
        for (const [gx, gy] of pts) {
          for (let i = -len; i <= len; i++) {
            px(gx + i, gy, W);
            px(gx, gy + i, W);
          }
          px(gx, gy, W);
        }
      }, K, 1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return paper_star_moravian_mono;
},
function(){
const white_birch_bark_curl_mono = (() => {
  // くるりと捲れる白樺の樹皮片　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const base = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 10 || y < 10 || x > N - 11 || y > N - 11) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const xx = Math.round(x), yy = Math.round(y);
        px(xx, yy, typeof c === "function" ? c(xx, yy) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(target, draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const cx0 = 46, cy0 = 105;
  const cx1 = 101, cy1 = 51;
  const dx = cx1 - cx0, dy = cy1 - cy0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;
  const rad = 33.0;

  // Cache static white birch log cylinder with dark lenticels, inner peeled orange bark, moss & growth rings
  part(base, () => {
    for (let s = 0; s <= len; s += 0.7) {
      const px0 = cx0 + ux * s, py0 = cy0 + uy * s;
      for (let r = -rad; r <= rad; r += 0.7) {
        const x = Math.round(px0 + nx * r);
        const y = Math.round(py0 + ny * r);
        const peeled = s > 20 && s < 53 && r > -2.5 && r < rad - 3.5;
        let col;
        if (peeled) {
          // Warm inner bark band: engraved longitudinal lines + medium stipple + shadow under peel
          const shade = (r + 2.5) / (rad - 1.0);
          let d = 0.28 + shade * 0.44;
          if (Math.abs(s - 27) < 1.5 || Math.abs(s - 39) < 1.5) d += 0.22;
          if (s > 47) d = 0.85;
          col = ((((x + y) % 5 === 0) && shade > 0.25) || bayer(x, y) < d) ? K : W;
        } else {
          // Clean snowy white birch outer bark with delicate curved underside shading
          let d = 0.0;
          if (r > 22) d = 0.56;
          else if (r > 11) d = 0.26;
          else if (r > -2) d = 0.08;
          else if (r < -19) d = 0.0;
          col = bayer(x, y) < d ? K : W;
        }
        px(x, y, col);
      }
    }

    // Lower-left rounded log back end
    oval(cx0, cy0, rad * 0.96, rad * 0.85, (x, y) => bayer(x, y) < 0.36 ? K : W);
    oval(cx0 - 2, cy0 - 2, rad * 0.88, rad * 0.76, (x, y) => bayer(x, y) < 0.08 ? K : W);

    // Classic horizontal dark birch bark lenticel dashes
    const dashes = [
      [11, -21, 14], [27, -23, 16], [51, -23, 14],
      [9, -5, 11], [37, -11, 11], [62, -9, 14],
      [7, 11, 14], [64, 9, 16], [18, -14, 9], [57, -2, 9]
    ];
    for (const [s, r, l] of dashes) {
      const ax = cx0 + ux * s + nx * r;
      const ay = cy0 + uy * s + ny * r;
      const bx = ax + nx * l;
      const by = ay + ny * l;
      line(ax, ay, bx, by, K, 2.6);
      line(ax + ux * 2, ay + uy * 2, bx + ux * 2, by + uy * 2, K, 1);
    }

    // Small moss tuft anchored on lower-left bark rim
    oval(cx0 - 18, cy0 + 4.5, 7.0, 4.6, K);
    oval(cx0 - 19, cy0 + 3.0, 4.8, 3.0, (x, y) => bayer(x, y) < 0.38 ? K : W);
    oval(cx0 - 20, cy0 + 1.5, 2.2, 1.5, W);

    // Upper-right cut cross-section end grain with delicate natural birch growth rings
    oval(cx1, cy1, rad * 0.94, rad * 0.78, (x, y) => bayer(x, y) < 0.65 ? K : W);
    oval(cx1 - 0.4, cy1 - 0.4, rad * 0.86, rad * 0.86 * 0.82, (x, y) => {
      const rx = (x - (cx1 - 0.4));
      const ry = (y - (cy1 - 0.4)) / 0.82;
      const dist = Math.hypot(rx, ry);
      if (dist > rad * 0.72) return bayer(x, y) < 0.28 ? K : W;
      const ring = dist % 6.2;
      if (ring < 1.05 && dist > 3.5) return K;
      return bayer(x, y) < 0.08 ? K : W;
    });
    oval(cx1 - 0.8, cy1 - 0.8, 3.2, 2.6, K);
    line(cx1, cy1, cx1 + 17, cy1 + 9, K, 1.5);
  }, K, 2);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f / 36 * Math.PI * 2;
    const flutter = Math.sin(ph);
    const flutter2 = Math.sin(ph - 0.8);
    main.set(base);

    // Curling papery birch bark strip fluttering gently in the breeze
    part(main, () => {
      const steps = 62;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = 71 + t * 50.0 + Math.sin(t * Math.PI * 1.1) * 8.0 + flutter * t * 2.5;
        const cy = 101 - Math.sin(t * Math.PI * 0.9) * 19.5 + Math.pow(t, 2.0) * 7.0 + flutter2 * t * 4.4;
        const halfW = 10.6 - t * 2.8;
        const innerFace = t > 0.44;
        for (let w = -halfW; w <= halfW; w += 0.8) {
          const x = Math.round(cx + w * 0.25);
          const y = Math.round(cy + w * 0.95);
          let col;
          if (innerFace) {
            const d = w < -2.6 ? 0.14 : (w < 2.8 ? 0.34 : 0.58);
            col = bayer(x, y) < (t > 0.86 ? 0.12 : d) ? K : W;
          } else {
            col = w < -2.8 ? W : (w < 2.8 ? (bayer(x, y) < 0.08 ? K : W) : (bayer(x, y) < 0.24 ? K : W));
            if (Math.abs(t - 0.20) < 0.035 && Math.abs(w) < 5.0) col = K;
          }
          px(x, y, col);
        }
      }
      // Crisp rolled papery bark scroll lip at tip
      const tipX = 121 + flutter * 2.5;
      const tipY = 108 + flutter2 * 4.4;
      oval(tipX, tipY, 7.6, 6.9, (x, y) => bayer(x, y) < 0.62 ? K : W);
      oval(tipX - 0.8, tipY - 0.9, 5.5, 4.8, (x, y) => bayer(x, y) < 0.24 ? K : W);
      oval(tipX - 1.6, tipY - 1.6, 3.0, 2.6, W);
    }, K, 2);

    // Tiny gentle breeze swoosh beside fluttering bark curl
    const bt = f / 36;
    if (bt > 0.14 && bt < 0.72) {
      const wx = 110 + (bt - 0.14) * 32;
      const wy = 78 + Math.sin(bt * Math.PI * 2.5) * 4.5;
      if (wx < 136) {
        part(main, () => {
          line(wx, wy, wx + 9, wy - 2, W, 2);
          oval(wx + 4.5, wy + 4.5, 1.5, 1.5, W);
        }, K, 1);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return white_birch_bark_curl_mono;
},
function(){
const silk_sleep_bonnet_mono = (() => {
  // 艶やかな桃色のシルクおやすみ帽　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(p, c) {
    let lo = N, hi = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i][1] < lo) lo = p[i][1];
      if (p[i][1] > hi) hi = p[i][1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const xx = Math.round(x);
          px(xx, y, typeof c === "function" ? c(xx, y) : c);
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const xx = Math.round(x), yy = Math.round(y);
        px(xx, yy, typeof c === "function" ? c(xx, yy) : c);
      }
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = f / 36 * Math.PI * 2;
    const breath = Math.sin(ph);
    const puffX = 1 + breath * 0.045;
    const puffY = 1 + breath * 0.05;
    const sway = breath * 2.5;
    const glossShift = Math.sin(ph - 0.5) * 0.25;
    const cx = 78;
    const cy = 67 - breath * 1.4;
    main.fill(0);

    // 1. Plush gathered silk bonnet crown with curved radiating satin pleats & bright gloss
    part(() => {
      const rx = 56.5 * puffX;
      const ry = 45.5 * puffY;
      const invRx = 1 / rx, invRy = 1 / ry;
      const pleatOff = breath * 0.14;
      const s1cx = -0.22 + glossShift;
      const s2cx = 0.42 + glossShift;
      const yStart = Math.max(10, Math.floor(cy - ry - 3));
      const yEnd = Math.min(N - 11, Math.ceil(cy + ry + 3));
      for (let y = yStart; y <= yEnd; y++) {
        const v = (y - cy) * invRy;
        const v2 = v * v;
        if (v < -1.04 || v > 1.04) continue;
        const rowR = Math.sqrt(Math.max(0, 1 - (v2 > 1 ? 1 : v2)));
        const xSpan = Math.ceil(rx * rowR + 4);
        const xStart = Math.max(10, Math.floor(cx - xSpan));
        const xEnd = Math.min(N - 11, Math.ceil(cx + xSpan));
        const rowOff = y * N;
        const bRow = (y & 3) << 2;
        const vSin = Math.sin(v * 2.1) * 1.1;
        const dv1 = (v + 0.34) * 3.2;
        const dv12 = dv1 * dv1;
        const dv2 = (v + 0.10) * 3.6;
        const dv22 = dv2 * dv2;
        const lowShade = v > 0.56 ? (v - 0.56) * 0.72 : 0;
        const vLight = -0.55 * v;
        for (let x = xStart; x <= xEnd; x++) {
          const u = (x - cx) * invRx;
          const r2 = u * u + v2;
          if (r2 > 1.07) continue;
          const dist = Math.sqrt(r2);
          const ang = Math.atan2(v, u);
          const scallop = 1 + 0.032 * Math.sin(ang * 9 + breath * 0.25);
          if (dist > scallop) continue;
          const z = r2 < 1 ? Math.sqrt(1 - r2) : 0;
          const pleat = Math.sin(((u * 5.2 + vSin) + pleatOff) * 2.8274);
          let light = -0.35 * u + vLight + 0.68 * z + pleat * 0.22 - lowShade;
          const du1 = (u - s1cx) * 2.8;
          const q1 = du1 * du1 + dv12;
          const s1 = q1 < 2.2 ? (1 / (1 + q1 * 1.35)) : 0;
          const du2 = (u - s2cx) * 3.8;
          const q2 = du2 * du2 + dv22;
          const s2 = q2 < 2.0 ? (1 / (1 + q2 * 1.45)) : 0;
          light += s1 * 0.48 + s2 * 0.26;
          let d = 0.78 - light * 0.92;
          if (d < 0) d = 0; else if (d > 0.88) d = 0.88;
          if (s1 > 0.46 || s2 > 0.56) d = 0.0;
          temp[rowOff + x] = ((B4[bRow | (x & 3)] + 0.5) * 0.0625) < d ? K : W;
          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
        }
      }
      // Crisp engraved gather crease ticks rising from headband cuff
      for (let i = -3; i <= 3; i++) {
        const gx = cx + i * 13.5;
        const gy = 94 + Math.abs(i) * 1.0;
        line(gx, gy, gx + i * 0.9, gy - 10.5, K, 2);
        line(gx + 3.0, gy - 2, gx + 3.0 + i * 0.9, gy - 14.0, W, 1.5);
      }
    }, K, 2);

    // 2. Curved hollow dark inner lining opening shadow
    part(() => {
      oval(cx, 111, 47, 14.2, (x, y) => bayer(x, y) < 0.85 ? K : W);
      oval(cx, 112, 40, 10.2, K);
    }, K, 2);

    // 3. Soft ruched elastic silk headband cuff wrapping across front edge
    part(() => {
      for (let x = cx - 50; x <= cx + 50; x++) {
        const u = (x - cx) / 50;
        if (Math.abs(u) > 1) continue;
        const baseY = 101.5 - Math.sqrt(Math.max(0, 1 - u * u)) * 7.2;
        const bandH = 19.2 - Math.abs(u) * 3.2;
        const ruch = Math.sin(u * 16 + breath * 0.3) * 0.5 + 0.5;
        for (let j = 0; j < bandH; j++) {
          const v = j / bandH;
          let d = 0.22;
          if (v < 0.22) d = 0.0;
          else if (v < 0.45) d = 0.08;
          else if (v > 0.82) d = 0.62;
          else if (v > 0.64) d = 0.40;
          if (ruch > 0.78 && v > 0.15 && v < 0.85) d = Math.max(0, d - 0.18);
          if (ruch < 0.20 && v > 0.25 && v < 0.90) d = Math.min(0.85, d + 0.22);
          if (Math.abs(u) > 0.76) d = Math.min(0.88, d + 0.20);
          px(x, baseY + j, bayer(x, Math.round(baseY + j)) < d ? K : W);
        }
      }
      // Delicate ruffled top edge highlight dots along cuff
      for (let x = cx - 46; x <= cx + 46; x += 4) {
        const u = (x - cx) / 50;
        const y = 99.5 - Math.sqrt(Math.max(0, 1 - u * u)) * 7.2;
        oval(x, y, 1.4, 1.1, W);
      }
    }, K, 2);

    // 4. Sweet dark-engraved silk ribbon bow tie nestled on front-left cuff
    const bx = 50, by = 106;
    part(() => {
      // Gently fluttering tails
      poly([[bx - 2, by + 5], [bx - 14 + sway, by + 26], [bx - 7 + sway, by + 28], [bx + 2, by + 7]], (x, y) => bayer(x, y) < 0.56 ? K : W);
      line(bx - 2, by + 5, bx - 11 + sway, by + 25, W, 1);
      poly([[bx + 5, by + 5], [bx + 16 + sway * 0.8, by + 26], [bx + 23 + sway * 0.8, by + 23], [bx + 9, by + 5]], (x, y) => bayer(x, y) < 0.70 ? K : W);
      line(bx + 7, by + 5, bx + 18 + sway * 0.8, by + 23, W, 1);
      // Plump left & right bow loops (medium-dark stipple with bright sheen highlights!)
      oval(bx - 12, by - 1, 11, 7.4, (x, y) => bayer(x, y) < 0.52 ? K : W);
      oval(bx - 13, by - 2.6, 7.5, 4.4, (x, y) => bayer(x, y) < 0.16 ? K : W);
      oval(bx - 15, by - 4.0, 2.2, 1.4, W);
      oval(bx + 12, by - 1, 11, 7.4, (x, y) => bayer(x, y) < 0.56 ? K : W);
      oval(bx + 11, by - 2.6, 7.5, 4.4, (x, y) => bayer(x, y) < 0.20 ? K : W);
      oval(bx + 9, by - 4.0, 2.2, 1.4, W);
      // Tight center knot
      oval(bx, by, 6.0, 5.8, (x, y) => bayer(x, y) < 0.72 ? K : W);
      oval(bx - 1, by - 1.2, 3.8, 3.4, (x, y) => bayer(x, y) < 0.24 ? K : W);
      oval(bx - 1.8, by - 2.2, 1.5, 1.2, W);
    }, K, 2);

    // 5. Two delicate pearly satin sparkles orbiting near crown
    const s1 = f >= 5 && f <= 15 ? (Math.abs(f - 10) < 3 ? 6 : 3) : 0;
    const s2 = f >= 21 && f <= 31 ? (Math.abs(f - 26) < 3 ? 6 : 3) : 0;
    if (s1) {
      part(() => {
        for (let k = -s1; k <= s1; k++) { px(35 + k, 34, W); px(35, 34 + k, W); }
      }, K, 1);
    }
    if (s2) {
      part(() => {
        for (let k = -s2; k <= s2; k++) { px(122 + k, 41, W); px(122, 41 + k, W); }
      }, K, 1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return silk_sleep_bonnet_mono;
},
function(){
const electric_panini_press_mono = (() => {
  // 波型鉄板のパニーニプレス機　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }

  function poly(p, c) {
    let lo = N, hi = 0;
    for (let i = 0; i < p.length; i++) {
      if (p[i][1] < lo) lo = p[i][1];
      if (p[i][1] > hi) hi = p[i][1];
    }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const t = f / 36;
    const ph = t * Math.PI * 2;
    const press = Math.round((0.5 + 0.5 * Math.sin(ph)) * 3.2);
    const sheenX = 36 + t * 88;
    main.fill(0);

    // 1. Puffy savory white steam puffs jetting horizontally out of grill side gaps
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const life = (t * 1.5 + i * 0.33 + (side > 0 ? 0.16 : 0)) % 1;
        const sx = 78 + side * (36 + life * 19.0);
        const sy = 76 - life * life * 10.5 + Math.sin(life * 5 + i) * 2.8;
        const sr = (life < 0.35 ? 4.8 + life * 6.0 : 7.1 - (life - 0.35) * 6.8);
        if (sr < 1.8 || sx < 16 || sx > N - 17) continue;
        part(() => {
          oval(sx, sy, sr, sr * 0.78, W);
          oval(sx + side * 0.6, sy + 0.8, sr * 0.55, sr * 0.42, (x, y) => bayer(x, y) < 0.14 ? K : W);
        }, K, 1);
      }
    }

    // 2. Sturdy brushed stainless steel lower base & corrugated cast-iron grill plate
    part(() => {
      // Rubber feet
      rect(32, 125, 16, 7, K);
      rect(108, 125, 16, 7, K);
      // Main lower stainless steel base front bezel
      poly([[25, 102], [131, 102], [134, 125], [22, 125]], (x, y) => {
        if (y <= 104) return W;
        if (y >= 120) return bayer(x, y) < 0.72 ? K : W;
        if (Math.abs(x - sheenX) < 7) return W;
        if (x < 54) return bayer(x, y) < 0.12 ? K : W;
        if (x > 106) return bayer(x, y) < 0.44 ? K : W;
        return bayer(x, y) < 0.24 ? K : W;
      });
      // Recessed dark indicator bezel panel on front
      rect(55, 109, 46, 11, K);
      // Left indicator light (always bright on)
      oval(67, 114.5, 3.2, 3.2, W);
      px(66, 113.5, W);
      // Right ready indicator light (smoothly pulsing)
      if ((f % 18) < 12) {
        oval(80, 114.5, 3.2, 3.2, W);
      } else {
        oval(80, 114.5, 3.0, 3.0, (x, y) => bayer(x, y) < 0.65 ? K : W);
      }
      // Small chrome dial knob on right
      rect(92, 111, 7, 7, W);
      rect(94, 113, 3, 3, K);
      // Lower corrugated cast-iron ribbed grill plate
      poly([[27, 90], [129, 90], [131, 102], [25, 102]], (x, y) => {
        return (x % 9 < 3) ? (bayer(x, y) < 0.28 ? K : W) : K;
      });
      line(27, 90, 129, 90, W, 1);
    }, K, 2);

    // 3. Hearty toasted panini sandwich clearly visible between corrugated plates
    part(() => {
      // Bottom toasted bread crust
      poly([[39, 86], [117, 86], [119, 97], [37, 97]], (x, y) => {
        return bayer(x, y) < (y >= 93 ? 0.56 : 0.34) ? K : W;
      });
      // Ruffled lettuce leaves peeking out
      for (let x = 41; x <= 114; x += 7) {
        oval(x, 86 + (x % 2) * 2, 5.2, 3.0, (xx, yy) => bayer(xx, yy) < 0.38 ? K : W);
        px(x - 1, 85, W);
      }
      // Sliced tomato visible edge (dark stippled band)
      rect(46, 81, 64, 5, (x, y) => y === 81 ? W : (bayer(x, y) < 0.62 ? K : W));
      // Melting cheese triangles oozing down front!
      poly([[48, 79], [73, 79], [62, 95], [53, 88]], W);
      poly([[85, 79], [108, 79], [96, 93], [90, 86]], W);
      line(50, 80, 71, 80, W, 1);
      line(62, 93, 54, 87, K, 1);
      line(96, 91, 91, 85, K, 1);
      // Top golden crusty panini bread showing unmistakable dark diagonal grill marks!
      poly([[41, 68], [115, 68], [120, 81], [36, 81]], (x, y) => {
        const stripe = ((x + y) % 12) < 4;
        if (stripe) return K;
        if (y <= 70) return W;
        return bayer(x, y) < 0.14 ? K : W;
      });
    }, K, 2);

    // 4. Hinged brushed stainless steel upper clamshell lid lifted clearly above sandwich
    const ly = press - 6;
    part(() => {
      // Rear hinge arms
      rect(29, 48 + ly, 10, 48 - ly, (x, y) => bayer(x, y) < 0.46 ? K : W);
      rect(117, 48 + ly, 10, 48 - ly, (x, y) => bayer(x, y) < 0.64 ? K : W);
      // Underside corrugated cast-iron ribbed grill lip
      poly([[32, 60 + ly], [124, 60 + ly], [126, 70 + ly], [30, 70 + ly]], (x, y) => {
        return (x % 9 < 3) ? (bayer(x, y) < 0.35 ? K : W) : K;
      });
      // Brushed sloped stainless steel upper lid dome with sweeping bright sheen band
      poly([[34, 30 + ly], [122, 30 + ly], [129, 60 + ly], [27, 60 + ly]], (x, y) => {
        const ds = Math.abs((x + (y - 30) * 0.4) - sheenX);
        if (y <= 32 + ly) return W;
        if (y >= 55 + ly) return ((((x + y) % 4 === 0) || bayer(x, y) < 0.56) ? K : W);
        if (ds < 7.5) return W;
        if (ds < 15.0) return bayer(x, y) < 0.08 ? K : W;
        if (x < 54) return bayer(x, y) < 0.18 ? K : W;
        if (x > 106) return bayer(x, y) < 0.48 ? K : W;
        return bayer(x, y) < 0.28 ? K : W;
      });
      // Molded embossed ribs across top lid
      for (const rx of [50, 64, 78, 92, 106]) {
        line(rx, 35 + ly, rx, 46 + ly, K, 2);
        line(rx + 2, 35 + ly, rx + 2, 46 + ly, W, 2);
      }
      // Curved tubular heat-insulated dark front handle bar (clears sandwich face!)
      poly([[36, 52 + ly], [46, 52 + ly], [48, 63 + ly], [39, 63 + ly]], (x, y) => bayer(x, y) < 0.32 ? K : W);
      poly([[110, 52 + ly], [120, 52 + ly], [117, 63 + ly], [108, 63 + ly]], (x, y) => bayer(x, y) < 0.48 ? K : W);
      poly([[36, 59 + ly], [120, 59 + ly], [120, 69 + ly], [36, 69 + ly]], (x, y) => {
        if (y <= 61 + ly) return W;
        if (y >= 67 + ly) return K;
        return bayer(x, y) < 0.80 ? K : W;
      });
      line(43, 61 + ly, 113, 61 + ly, W, 2);
    }, K, 2);

    // Subtle sizzling heat sparks flanking toasted sandwich
    if ((f % 12) < 5) {
      part(() => {
        oval(32, 78, 2.0, 2.0, W);
        oval(124, 83, 2.0, 2.0, W);
      }, K, 1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_panini_press_mono;
},
function(){
const wooden_clapper_bones_mono = (() => {
  // 指に挟んで鳴らす木製ボーンズ　12fps・36コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.25, b = ry + 0.25;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }

  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }

  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const xMin = Math.max(8, bx0 - t), xMax = Math.min(N - 9, bx1 + t);
    const yMin = Math.max(8, by0 - t), yMax = Math.min(N - 9, by1 + t);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= t && !hit; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) hit = true;
          else if (k === 1 && t >= 2) {
            if (temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) hit = true;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Draw one graceful curved dark lacquered rosewood rhythm bone slat
  function drawBone(pivotX, pivotY, baseAng, curveDir, lightBias, sheenShift) {
    part(() => {
      const len = 106;
      const steps = 124;
      const ca = Math.cos(baseAng), sa = Math.sin(baseAng);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const arch = Math.sin(t * Math.PI) * 13.5 * curveDir;
        const along = (t - 0.14) * len;
        const cx = pivotX + ca * along - sa * arch;
        const cy = pivotY + sa * along + ca * arch;
        const halfW = 8.8 + Math.sin(t * Math.PI) * 2.5 + (t > 0.85 || t < 0.15 ? 1.4 : 0);
        const endFade = t < 0.08 ? Math.sqrt(t / 0.08) : (t > 0.92 ? Math.sqrt((1 - t) / 0.08) : 1);
        const wNow = halfW * endFade;
        const thick = 6.0;

        for (let u = -wNow; u <= wNow; u += 0.8) {
          const nu = u / (halfW || 1);
          const x = Math.round(cx - sa * u);
          const y = Math.round(cy + ca * u);
          // Rich dark rosewood shading with wood-grain striations & moving satin sheen
          const grain = Math.sin(u * 1.55 + t * 5.8) * 0.13;
          let lum = 0.28 - nu * 0.28 * lightBias + grain;
          const sheen = Math.exp(-Math.pow((t - sheenShift) * 4.5, 2) - Math.pow((nu + 0.35 * lightBias) * 2.4, 2));
          lum += sheen * 0.62;
          if (Math.abs(nu) > 0.78) lum -= 0.25;
          if (curveDir < 0 && u > wNow - 2.5) lum -= 0.32;
          if (curveDir > 0 && u < -wNow + 2.5) lum -= 0.32;

          let col;
          if (sheen > 0.42 && Math.abs(nu + 0.35 * lightBias) < 0.45) col = W;
          else col = bayer(x, y) < Math.max(0.12, Math.min(0.95, 0.88 - lum * 0.92)) ? K : W;
          px(x, y, col);
          // Solid 3D dark edge bevel thickness
          if (Math.abs(nu) > 0.82 && t > 0.06 && t < 0.94) {
            px(x + Math.round(thick * 0.35 * (curveDir > 0 ? 1 : -1)), y + 2, K);
          }
        }
      }
      // Subtle ivory-gold decorative inlay dot near upper tip (bold ring contrast)
      const dt = 0.80;
      const da = Math.sin(dt * Math.PI) * 13.5 * curveDir;
      const dal = (dt - 0.14) * len;
      const dx = pivotX + ca * dal - sa * da;
      const dy = pivotY + sa * dal + ca * da;
      oval(dx, dy, 4.4, 4.4, K);
      oval(dx - 0.3, dy - 0.3, 2.3, 2.3, W);
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    let open = 0.32;
    let impact = 0;
    if (f < 8) {
      open = 0.28 + Math.sin(f / 8 * Math.PI) * 0.18;
    } else if (f === 8 || f === 9) {
      open = 0.02;
      impact = f === 9 ? 1.0 : 0.7;
    } else if (f < 16) {
      const k = (f - 9) / 7;
      open = 0.04 + Math.sin(k * Math.PI) * 0.30;
      if (k < 0.45) impact = 0.5 * (1 - k / 0.45);
    } else if (f === 16 || f === 17) {
      open = 0.02;
      impact = f === 17 ? 1.0 : 0.75;
    } else {
      const k = (f - 17) / 19;
      open = 0.04 + Math.sin(k * Math.PI) * 0.32;
      if (k < 0.28) impact = 0.8 * (1 - k / 0.28);
    }

    const baseAng = -Math.PI * 0.62;
    const sheen = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(f / 36 * Math.PI * 2));
    main.fill(0);

    // Inner stationary rosewood bone (bowed subtly left)
    drawBone(80, 117, baseAng - 0.08 - open * 0.08, -1, 1, sheen);
    // Outer swinging rosewood bone hinged near finger pivot
    drawBone(106, 106, baseAng + 0.14 + open * 0.40, 1, -1, sheen + 0.1);

    // Crisp woodcut rhythm burst lines radiating from upper clack zone
    if (impact > 0.15) {
      const ix = 53, iy = 48;
      const spread = 7 + (1 - impact) * 16;
      const rays = [
        [-0.95, -0.4], [-0.45, -0.95], [0.25, -0.95],
        [-1.0, 0.3], [0.85, -0.55], [0.7, 0.45]
      ];
      part(() => {
        for (let i = 0; i < rays.length; i++) {
          const [rx, ry] = rays[i];
          const x0 = ix + rx * (spread + 4);
          const y0 = iy + ry * (spread + 4);
          const x1 = ix + rx * (spread + 15 * impact);
          const y1 = iy + ry * (spread + 15 * impact);
          line(x0, y0, x1, y1, W, 2.5);
        }
        if (impact > 0.6) {
          for (let i = -5; i <= 5; i++) {
            px(ix + 2 + i, iy + 5, W);
            px(ix + 2, iy + 5 + i, W);
          }
        }
      }, K, 1);
    }

    // Playful tiny floating vibration resonance wave arcs
    const vt = (f % 18) / 18;
    if (vt > 0.1 && vt < 0.75) {
      const ox = 120 + (vt - 0.1) * 9;
      const oy = 57 - (vt - 0.1) * 14;
      if (ox < 139 && oy > 18) {
        part(() => {
          oval(ox, oy, 2.0, 2.0, W);
          oval(ox + 2.5, oy + 5, 2.0, 2.0, W);
          oval(ox, oy + 10, 2.0, 2.0, W);
        }, K, 1);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_clapper_bones_mono;
},
function(){
const terraced_stone_wall_pad_mono = (() => {
  // 野面積みの古い石垣テラス 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Layer buffers: 0 transparent, 1 white, 2 black
  const base = new Uint8Array(N * N);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    const target = cur;
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
          if (k < thick && ((x - k >= 0 && y - k >= 0 && temp[i - k - k * N]) ||
              (x + k < N && y - k >= 0 && temp[i + k - k * N]) ||
              (x - k >= 0 && y + k < N && temp[i - k + k * N]) ||
              (x + k < N && y + k < N && temp[i + k + k * N]))) {
            hit = true; break;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function seg(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (w <= 1) px(x, y, v);
      else {
        const r = Math.floor(w / 2);
        for (let dy = -r; dy <= r; dy++) {
          for (let dx = -r; dx <= r; dx++) {
            if (dx * dx + dy * dy <= r * r + 0.6) px(x + dx, y + dy, v);
          }
        }
      }
    }
  }

  function polyFill(pts, shadeFn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const ax = Math.round(xs[i]), bx = Math.round(xs[i + 1]);
        for (let x = ax; x <= bx; x++) px(x, y, shadeFn(x, y, x0, y0, x1, y1));
      }
    }
  }

  function stoneBlock(pts, tone, hatchDir, seed, crack, mossTop) {
    part(() => {
      polyFill(pts, (x, y, x0, y0, x1, y1) => {
        const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
        const u = (x - x0) / w, v = (y - y0) / h;
        // Upper-left crisp bevel highlight!
        if (v < 0.16 && u < 0.78) return 1;
        if (u < 0.10 && v < 0.65) return 1;
        // Base density per stone tone (light / mid / dark granite variety)
        let d = tone + u * 0.24 + v * 0.30;
        if (v > 0.78 || u > 0.84) d += 0.22;
        // Organic mineral stipple variation
        const g = (hash2(x + seed * 17, y + seed * 29) - 0.5) * 0.16;
        d += g;
        // Subtle directional woodcut hatch strokes inside mid/dark faces
        if (v > 0.20) {
          const coord = hatchDir === 0 ? (x + y) : (hatchDir === 1 ? (x - y) : y);
          const gap = tone > 0.42 ? 4 : 5;
          if ((((coord + seed) % gap) + gap) % gap === 0 && d > 0.36) return 2;
        }
        // Crisp bright moss dots crowning shoulder
        if (mossTop && v >= 0.14 && v < 0.28 && u < 0.60) {
          return hash2(x >> 1, seed * 13) > 0.45 ? 1 : 2;
        }
        return bayer(x, y) < Math.max(0.04, Math.min(0.92, d)) ? 2 : 1;
      });
      // Crisp carved chisel highlight lip inside top-left facet
      let x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (const p of pts) {
        if (p[0] < x0) x0 = p[0]; if (p[1] < y0) y0 = p[1];
        if (p[0] > x1) x1 = p[0]; if (p[1] > y1) y1 = p[1];
      }
      seg(x0 + 4, y0 + 2, x0 + Math.min(18, (x1 - x0) * 0.55), y0 + 2, 1, 1);
      if (crack && x1 - x0 >= 22 && y1 - y0 >= 14) {
        const cx = (x0 + x1) * 0.52, cy = (y0 + y1) * 0.48;
        seg(cx - 4, cy - 5, cx, cy, 2, 1);
        seg(cx, cy, cx + 4, cy + 5, 2, 1);
        seg(cx + 1, cy - 1, cx + 5, cy + 4, 1, 1);
      }
      if (mossTop) {
        for (let x = Math.round(x0 + 5); x <= Math.round(x0 + (x1 - x0) * 0.52); x += 4) {
          px(x, y0 + 4, 2); px(x + 1, y0 + 3, 1);
        }
      }
    }, 2, 2);
  }

  function buildStatic() {
    cur = base;
    // Deep recessed mortar bed behind interlocking boulders
    part(() => {
      polyFill([[19, 54], [136, 54], [138, 128], [133, 130], [22, 130], [17, 125]], (x, y) => {
        return (((x + y) & 1) === 0 || (y & 3) === 0) ? 2 : 1;
      });
    }, 2, 3);

    // Course 4 — bottom foundation boulders
    stoneBlock([[19, 106], [42, 104], [49, 114], [45, 128], [19, 128], [16, 116]], 0.28, 0, 10, true, false);
    stoneBlock([[48, 108], [64, 106], [68, 118], [62, 128], [46, 128]], 0.42, 1, 11, false, true);
    stoneBlock([[67, 102], [98, 104], [102, 117], [96, 128], [68, 128], [64, 114]], 0.20, 2, 12, true, false);
    stoneBlock([[101, 110], [118, 108], [120, 128], [100, 128]], 0.36, 0, 13, false, false);
    stoneBlock([[119, 101], [136, 102], [139, 118], [136, 128], [119, 128]], 0.24, 1, 14, true, true);

    // Course 3 — mid-lower varied boulders
    stoneBlock([[18, 82], [32, 80], [36, 103], [19, 104], [16, 92]], 0.46, 1, 20, false, true);
    stoneBlock([[33, 84], [61, 82], [66, 98], [61, 105], [35, 103]], 0.22, 0, 21, true, false);
    stoneBlock([[63, 79], [77, 81], [76, 100], [64, 100]], 0.52, 2, 22, false, false);
    stoneBlock([[77, 78], [109, 80], [112, 98], [100, 106], [77, 100]], 0.32, 0, 23, true, true);
    stoneBlock([[111, 82], [128, 80], [130, 101], [112, 101]], 0.48, 1, 24, false, false);
    stoneBlock([[128, 80], [136, 82], [139, 100], [129, 100]], 0.26, 2, 25, false, false);

    // Course 2 — upper-mid tight masonry stones
    stoneBlock([[18, 60], [40, 59], [43, 78], [33, 82], [18, 79]], 0.26, 2, 30, true, true);
    stoneBlock([[42, 62], [60, 60], [64, 79], [42, 81]], 0.46, 0, 31, false, false);
    stoneBlock([[61, 58], [92, 60], [96, 75], [75, 80], [61, 77]], 0.22, 1, 32, true, true);
    stoneBlock([[94, 62], [108, 60], [110, 77], [95, 77]], 0.50, 0, 33, false, false);
    stoneBlock([[109, 60], [136, 60], [138, 78], [130, 80], [109, 79]], 0.34, 1, 34, true, true);

    // Small wedge chinking stones tucked naturally in crevices
    stoneBlock([[57, 96], [66, 96], [66, 106], [56, 105]], 0.40, 2, 40, false, false);
    stoneBlock([[105, 98], [116, 98], [115, 108], [105, 106]], 0.28, 0, 41, false, false);
    stoneBlock([[29, 76], [39, 76], [37, 85], [29, 83]], 0.44, 1, 42, false, false);

    // Flat overhanging terrace flagstones crowning top face!
    stoneBlock([[16, 48], [48, 46], [52, 57], [46, 62], [16, 62], [14, 55]], 0.16, 2, 50, false, false);
    stoneBlock([[50, 46], [96, 46], [100, 58], [94, 62], [50, 60]], 0.14, 2, 51, true, false);
    stoneBlock([[98, 46], [136, 46], [140, 56], [136, 62], [98, 61]], 0.18, 2, 52, false, false);

    // Lush mossy turf carpet across terrace top (crisp bright woodcut grass with hanging fringe!)
    part(() => {
      const turfPts = [
        [18, 46], [24, 36], [36, 33], [65, 33], [90, 33], [118, 33], [132, 38], [136, 46],
        [133, 51], [126, 51], [121, 56], [115, 49], [102, 51], [96, 54], [89, 49], [76, 51],
        [68, 58], [62, 49], [49, 51], [42, 55], [35, 49], [24, 54], [19, 49]
      ];
      polyFill(turfPts, (x, y) => {
        if (y < 40) return bayer(x, y) < 0.08 ? 2 : 1;
        if (y < 45) {
          return ((((x + Math.floor(y * 0.5)) % 6) === 0) && bayer(x, y) < 0.55) ? 2 : 1;
        }
        return bayer(x, y) < (0.28 + (y - 45) * 0.06) ? 2 : 1;
      });
      // Sunlit engraved blade streaks across top crest
      for (let x = 24; x <= 128; x += 6) {
        seg(x, 38, x + 2, 34, 1, 1);
        seg(x + 2, 47, x + 1, 42, 2, 1);
      }
      // Small pale flat terrace stepping pebbles on top surface
      for (const [px0, py0, rx] of [[58, 40, 5], [104, 41, 4]]) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -rx; dx <= rx; dx++) {
            if ((dx * dx) / (rx * rx) + (dy * dy) / 4 <= 1) px(px0 + dx, py0 + dy, dy > 0 ? 2 : 1);
          }
        }
      }
    }, 2, 2);

    // Extra firm grounded base line under foundation boulders
    for (let x = 18; x <= 137; x++) {
      if (base[128 * N + x]) {
        base[129 * N + x] = 2;
        base[130 * N + x] = 2;
      }
    }
  }

  buildStatic();

  function drawTuft(bx, by, h, sway) {
    part(() => {
      seg(bx, by, bx + sway * 0.5, by - h * 0.6, 1, 2);
      seg(bx + sway * 0.5, by - h * 0.6, bx + sway, by - h, 1, 1);
      seg(bx + 5, by, bx + 5 + sway * 0.3, by - h * 0.72, 1, 2);
    }, 2, 2);
  }

  function drawFlower(bx, by, sway, stemH, size) {
    const tx = bx + sway;
    const ty = by - stemH;
    part(() => {
      const mx = bx + sway * 0.45;
      const my = by - stemH * 0.5;
      seg(bx, by, mx, my, 1, 2);
      seg(mx, my, tx, ty, 1, 2);
      // Tiny leaf blade
      seg(mx, my + 2, mx + (sway >= 0 ? 7 : -7), my - 2, 1, 2);
      // Crisp 5-petal bright white bloom
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2 - Math.PI * 0.5 + sway * 0.03;
        const px0 = tx + Math.cos(ang) * (size * 0.85);
        const py0 = ty + Math.sin(ang) * (size * 0.85);
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= (size * 0.56) * (size * 0.56)) px(px0 + dx, py0 + dy, 1);
          }
        }
      }
      // Dark stippled pollen center
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 5) px(tx + dx, ty + dy, (dx === -1 && dy === -1) ? 1 : 2);
        }
      }
    }, 2, 2);
  }

  function drawBud(bx, by, sway) {
    const tx = bx + sway, ty = by - 9;
    part(() => {
      seg(bx, by, tx, ty, 1, 2);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9) px(tx + dx, ty + dy, dy > 1 ? 2 : 1);
        }
      }
    }, 2, 2);
  }

  function drawPollen(cx, cy) {
    px(cx, cy, 1);
    px(cx - 1, cy, 2); px(cx + 1, cy, 2);
    px(cx, cy - 1, 2); px(cx, cy + 1, 2);
  }

  function drawGlint(cx, cy, r) {
    if (r < 1) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2);
      px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, 1); px(cx, cy + i, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.set(base);
    cur = main;

    const sw1 = Math.sin(a) * 4.2;
    const sw2 = Math.sin(a + 1.4) * 3.8;
    const sw3 = Math.sin(a + 2.6) * 3.4;
    const sw4 = Math.sin(a + 0.8) * 3.6;

    // Swaying grass tufts on terrace crest
    drawTuft(30, 35, 10, sw1 * 0.7);
    drawTuft(80, 34, 11, sw2 * 0.7);
    drawTuft(120, 36, 9, sw3 * 0.7);

    // Wildflowers on top terrace & popping out of stone wall crevices!
    drawFlower(52, 37, sw2, 14, 4.4);
    drawFlower(41, 80, sw1 * 1.1, 13, 4.2);
    drawBud(99, 102, sw3);
    drawFlower(108, 105, sw4 * 1.05, 13, 4.2);
    drawBud(68, 60, sw2 * 0.9);

    // Small creeping ivy leaf under left overhang
    part(() => {
      seg(24, 52, 22, 58, 1, 2);
      seg(22, 58, 22 + sw1 * 0.25, 64, 1, 2);
    }, 2, 2);

    // Drifting pollen specks inside safe margin
    const p1x = 40 + Math.sin(a + 0.4) * 9 + (f / 48) * 34;
    const p1y = 70 - ((f + 4) % 48) * 0.8;
    if (p1y > 16 && p1x < 142) drawPollen(p1x, p1y);
    const p2x = 108 + Math.sin(a + 2.2) * 7 - (f / 48) * 26;
    const p2y = 88 - ((f + 22) % 48) * 0.9;
    if (p2y > 18 && p2x > 16) drawPollen(p2x, p2y);

    // Crisp sunlit dew glint on top flagstone
    if (f >= 14 && f <= 22) {
      const r = [0, 2, 4, 5, 4, 3, 2, 1, 0][f - 14];
      drawGlint(82, 49, r);
    }

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terraced_stone_wall_pad_mono;
},
function(){
const floating_lighthouse_ship_mono = (() => {
  // 赤い船体に灯台塔を載せた灯船 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
      }
    }
  }

  function seg(x0, y0, x1, y1, v, w = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= steps; i++) {
      const x = x0 + (x1 - x0) * i / steps;
      const y = y0 + (y1 - y0) * i / steps;
      if (w <= 1) px(x, y, v);
      else rect(Math.round(x - w * 0.5), Math.round(y - w * 0.5), w, w, v);
    }
  }

  function polyFill(pts, fn) {
    let y0 = N, y1 = 0;
    for (const p of pts) {
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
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

  // Engraved crisp white & stippled radiating lantern beam cone
  function drawBeam(cx, cy, dir, reach, width) {
    part(() => {
      for (let d = 8; d <= reach; d++) {
        const spread = Math.round(2 + (d / reach) * width);
        const x = cx + dir * d;
        const slopeY = Math.round(d * -0.06);
        for (let dy = -spread; dy <= spread; dy++) {
          const edge = spread - Math.abs(dy);
          const ry = cy + dy + slopeY;
          if (d > reach - 10 && bayer(x, ry) > (reach - d) / 10) continue;
          if (edge === 0) px(x, ry, 2);
          else if (Math.abs(dy) <= Math.max(1, spread * 0.62)) px(x, ry, 1);
          else px(x, ry, bayer(x, ry) > 0.35 ? 1 : 2);
        }
      }
    }, 2, 1);
  }

  function drawShip(bob, sway, ang) {
    const cx = 78 + sway;
    const deckY = 95 + bob;

    const sweep = Math.cos(ang);
    const beamStrength = Math.abs(sweep);
    const reachL = sweep < -0.15 ? Math.round(14 + beamStrength * 44) : Math.round(8 + (1 - beamStrength) * 8);
    const reachR = sweep > 0.15 ? Math.round(14 + beamStrength * 44) : Math.round(8 + (1 - beamStrength) * 8);

    if (Math.sin(ang) < 0) {
      if (reachL > 14) drawBeam(cx, deckY - 56, -1, reachL, 10);
      if (reachR > 14) drawBeam(cx, deckY - 56, 1, reachR, 10);
    }

    // Small wheelhouse cabin on left side of deck
    part(() => {
      rect(cx - 38, deckY - 18, 26, 18, (x, y, i) => {
        if (i < 8) return 1;
        if (i > 19) return bayer(x, y) < 0.46 ? 2 : 1;
        return bayer(x, y) < 0.12 ? 2 : 1;
      });
      // Roof overhang (dark engraved red roof)
      rect(cx - 40, deckY - 21, 30, 5, (x, y, i, j) => (j === 0 ? 1 : (bayer(x, y) < 0.65 ? 2 : 1)));
      // Two dark windowpanes with bright diagonal glint
      for (const wx of [cx - 34, cx - 24]) {
        rect(wx, deckY - 14, 7, 7, (x, y, i, j) => (i + j <= 2 ? 1 : 2));
      }
      // Smokestack
      rect(cx - 29, deckY - 30, 9, 9, (x, y, i) => (i < 3 ? 1 : (i > 6 ? 2 : ((y & 1) ? 2 : 1))));
      rect(cx - 30, deckY - 32, 11, 2, 2);
    }, 2, 2);

    // Tall white tapered lighthouse tower (hero crisp white woodcut cylinder!)
    part(() => {
      polyFill([
        [cx - 17, deckY],
        [cx + 17, deckY],
        [cx + 11, deckY - 47],
        [cx - 11, deckY - 47]
      ], (x, y) => {
        const t = (y - (deckY - 47)) / 47;
        const hw = 11 + t * 6;
        const u = (x - cx) / hw;
        // Dark red beacon band wrapping center
        if (y >= deckY - 26 && y <= deckY - 19) {
          if (u < -0.55) return 1;
          if (u > 0.35) return 2;
          return ((x + y) % 3 === 0) ? 1 : 2;
        }
        // Horizontal seam rings
        if (Math.abs(y - (deckY - 33)) < 1 || Math.abs(y - (deckY - 7)) < 1) return 2;
        // Cylindrical engraved shading: pure white left, curved stipple-hatch right
        if (u < 0.15) return 1;
        if (u < 0.45) return bayer(x, y) < 0.18 ? 2 : 1;
        if (u < 0.72) return (y % 4 === 0 || bayer(x, y) < 0.36) ? 2 : 1;
        return (y % 3 === 0 || bayer(x, y) < 0.62) ? 2 : 1;
      });
      // Vertical porthole slits
      for (const py0 of [deckY - 39, deckY - 14]) {
        rect(cx - 2, py0, 5, 7, (x, y, i, j) => (i === 1 && j === 1) ? 1 : 2);
      }
    }, 2, 2);

    // Gallery platform & iron railing
    part(() => {
      rect(cx - 17, deckY - 50, 34, 4, (x, y, i, j) => (j === 1 && i < 22 ? 1 : 2));
      for (const ox of [-15, -7, 7, 15]) {
        rect(cx + ox - 1, deckY - 55, 2, 5, 2);
      }
      seg(cx - 16, deckY - 55, cx + 16, deckY - 55, 2, 2);
    }, 2, 1);

    // Glowing lantern glass room with sliding bright core hotspot
    part(() => {
      const lx = cx + Math.round(Math.sin(ang) * 4);
      rect(cx - 9, deckY - 64, 18, 10, (x, y) => {
        const d = Math.hypot(x - lx, y - (deckY - 59));
        if (d < 4.2) return 1;
        if (d < 6.8) return bayer(x, y) < 0.18 ? 2 : 1;
        return bayer(x, y) < 0.40 ? 2 : 1;
      });
      // Iron mullions
      rect(cx - 9, deckY - 64, 2, 10, 2);
      rect(cx + 7, deckY - 64, 2, 10, 2);
    }, 2, 2);

    // Dark red domed roof & brass finial spike
    part(() => {
      polyFill([
        [cx - 13, deckY - 64],
        [cx + 13, deckY - 64],
        [cx + 9, deckY - 70],
        [cx + 2, deckY - 74],
        [cx - 2, deckY - 74],
        [cx - 9, deckY - 70]
      ], (x, y) => {
        const u = (x - cx) / 13;
        if (u < -0.35 && y < deckY - 67) return 1;
        if (u > 0.35) return 2;
        return (((x + y) % 3) === 0) ? 1 : 2;
      });
      rect(cx - 2, deckY - 78, 4, 4, (x, y, i, j) => (i === 0 || j === 0 ? 1 : 2));
      rect(cx - 1, deckY - 81, 2, 3, 2);
    }, 2, 2);

    // Bow mast & fluttering pennant on right
    part(() => {
      rect(cx + 29, deckY - 26, 3, 24, (x, y, i) => (i === 0 ? 1 : 2));
      rect(cx + 28, deckY - 28, 5, 3, (x, y, i, j) => (j === 0 && i < 3 ? 1 : 2));
      const flap = Math.sin(ang * 2) > 0 ? 0 : 2;
      polyFill([
        [cx + 32, deckY - 26],
        [cx + 42, deckY - 23 + flap],
        [cx + 32, deckY - 19]
      ], (x, y) => (((x + y) & 1) === 0 ? 2 : 1));
      seg(cx + 32, deckY - 25, cx + 40, deckY - 23 + flap, 1, 1);
    }, 2, 2);

    // Flared dark-red engraved steel ship hull (strong tonal contrast vs white tower!)
    part(() => {
      const hullPts = [
        [cx - 52, deckY + 2],
        [cx - 20, deckY + 4],
        [cx + 26, deckY + 4],
        [cx + 56, deckY - 2],
        [cx + 49, deckY + 17],
        [cx + 41, deckY + 27],
        [cx - 39, deckY + 27],
        [cx - 48, deckY + 17]
      ];
      polyFill(hullPts, (x, y) => {
        // Crisp white sheer gunwale highlight stripe
        if (y <= deckY + 4) return 1;
        // Thin engraved dark deck edge
        if (y === deckY + 5) return 2;
        // Clean white horizontal rubbing strake band across whole hull
        if (y >= deckY + 10 && y <= deckY + 12) return 1;
        // Dark waterline band at bottom
        if (y >= deckY + 23) return 2;
        if (y >= deckY + 20) return bayer(x, y) < 0.85 ? 2 : 1;
        // Rich dark red cross-hatched hull body (distinct woodcut red tone!)
        const stripe = ((y % 4 === 0) || (((x + y) % 5 === 0) && x > cx - 10));
        return (stripe || bayer(x, y) < 0.56) ? 2 : 1;
      });
      // Crisp white lettering bars across mid-hull ("LIGHTSHIP")
      for (const ox of [-22, -15, -8, 8, 15, 22]) {
        rect(cx + ox, deckY + 15, 4, 4, 1);
      }
      // 3 crisp ringed brass portholes
      for (const ox of [-35, 0, 33]) {
        rect(cx + ox - 3, deckY + 13, 7, 7, (x, y, i, j) => {
          const d = Math.hypot(i - 3, j - 3);
          if (d > 3.1) return 2;
          if (d > 1.8) return 1;
          return (i === 2 && j === 2) ? 1 : 2;
        });
      }
      // Tiny iron anchor hung near bow
      seg(cx + 45, deckY + 8, cx + 45, deckY + 18, 2, 2);
      seg(cx + 42, deckY + 15, cx + 48, deckY + 15, 2, 2);
    }, 2, 2);

    if (Math.sin(ang) >= 0) {
      if (reachL > 14) drawBeam(cx, deckY - 56, -1, reachL, 10);
      if (reachR > 14) drawBeam(cx, deckY - 56, 1, reachR, 10);
    }

    // Star flare at peak sweep
    if (beamStrength > 0.72) {
      const fx = cx + Math.round(Math.sin(ang) * 4);
      const fy = deckY - 59;
      seg(fx - 6, fy, fx + 6, fy, 1, 1);
      seg(fx, fy - 6, fx, fy + 6, 1, 1);
    }
  }

  function drawWaves(f) {
    const phase = f * Math.PI * 2 / 48;
    part(() => {
      for (let x = 14; x <= 141; x++) {
        const edgeFade = Math.min(1, (x - 13) / 14, (142 - x) / 14);
        const h1 = Math.sin(x * 0.13 + phase) * 4.5;
        const h2 = Math.sin(x * 0.085 - phase) * 2.4;
        const top = Math.round(118 + (h1 + h2) * edgeFade);
        const bot = Math.round(135 + Math.sin(x * 0.07 + phase) * 2.2 - (1 - edgeFade) * 6);
        for (let y = top; y <= bot; y++) {
          const depth = y - top;
          if (depth <= 1) px(x, y, 1);
          else if (depth === 2) px(x, y, h1 > 1.2 ? 1 : 2);
          else if (depth <= 6) {
            const crest = ((x + Math.floor(f * 1.4)) % 18) < 6;
            px(x, y, (crest && depth === 5) ? 1 : (bayer(x, y) < 0.54 ? 2 : 1));
          } else {
            const ripple = ((x - Math.floor(f * 1.1) + 200) % 24) < 7;
            px(x, y, (ripple && (depth === 10 || depth === 11)) ? 1 : (bayer(x, y) < 0.78 ? 2 : 1));
          }
        }
      }
    }, 2, 2);

    // Crisp splash foam crests at bow & stern
    const b1 = Math.round(Math.sin(phase + 0.5) * 2.5);
    const b2 = Math.round(Math.sin(phase + 2.4) * 2.5);
    part(() => {
      rect(26, 113 + b1, 5, 3, 1);
      rect(122, 111 + b2, 5, 3, 1);
    }, 2, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ang = f * Math.PI * 2 / 48;
    main.fill(0);
    const bob = Math.round(Math.sin(ang * 2) * 3.0);
    const sway = Math.round(Math.sin(ang) * 2.0);
    drawShip(bob, sway, ang);
    drawWaves(f);
    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return floating_lighthouse_ship_mono;
},
function(){
const wooden_camera_kaleido_mono = (() => {
  // 覗くと虹色の木製レンズカメラ 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
      }
    }
  }

  function roundBox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i : (i >= w - r ? i - (w - r - 1) : 0);
        const dy = j < r ? r - j : (j >= h - r ? j - (h - r - 1) : 0);
        if (dx * dx + dy * dy <= r * r + 0.6) {
          px(x + i, y + j, fn(x + i, y + j, i, j));
        }
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, 1); px(cx, cy + i, 1);
      }
      const k = Math.max(1, Math.floor(r * 0.35));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, 1);
    }, 2, 1);
  }

  // Static body + strap lugs + viewfinder + bezel cached once
  const bodyBuf = new Uint8Array(N * N);
  function buildBody() {
    main.fill(0);
    // Braided side strap loops
    part(() => {
      for (let i = 0; i < 12; i++) {
        rect(15, 67 + i, 5, 1, ((i >> 1) & 1) ? 2 : 1);
        rect(136, 67 + i, 5, 1, ((i >> 1) & 1) ? 1 : 2);
      }
      rect(18, 63, 7, 4, (x, y, i) => (i < 3 ? 1 : 2));
      rect(18, 79, 7, 4, (x, y, i) => (i < 3 ? 1 : 2));
      rect(131, 63, 7, 4, (x, y, i) => (i < 3 ? 1 : 2));
      rect(131, 79, 7, 4, (x, y, i) => (i < 3 ? 1 : 2));
    }, 2, 2);

    // Top-right viewfinder prism cap
    part(() => {
      roundBox(89, 34, 34, 17, 5, (x, y, i, j) => {
        if (j <= 3) return 1;
        if (i > 27) return bayer(x, y) < 0.62 ? 2 : 1;
        return bayer(x, y) < 0.14 ? 2 : 1;
      });
      rect(96, 39, 20, 9, (x, y, i, j) => {
        if (i === 0 || j === 0 || i === 19 || j === 8) return 2;
        if (Math.abs(i - j * 1.4 - 2) < 2.2) return 1;
        return bayer(x, y) < 0.56 ? 2 : 1;
      });
    }, 2, 2);

    // Main chunky birch wood body with rich dark walnut middle grip band
    part(() => {
      roundBox(23, 49, 110, 74, 12, (x, y, i, j) => {
        // Horizontal walnut band across middle
        if (j >= 24 && j <= 49) {
          if (j === 24 || j === 49) return 2;
          if (j === 25) return 1;
          // Rich dark wood engraving horizontal grooves
          const grain = (j % 4 === 0) || (bayer(x, y) < (i > 95 ? 0.80 : 0.62));
          if (j === 36 && i > 12 && i < 96 && (i % 7) !== 0) return 1;
          return grain ? 2 : 1;
        }
        // Bright sunlit birch top & left edge
        if (j < 5) return 1;
        if (i < 6 && j < 66) return 1;
        // Shaded bottom & right bevel
        if (j > 66 || i > 100) return bayer(x, y) < 0.54 ? 2 : 1;
        // Curved natural birch grain lines
        const gWave = Math.sin(i * 0.08 + j * 0.06) * 2.2;
        const gy = j + gWave;
        if ((Math.abs((gy % 12) - 4) < 0.7) && ((i + j) % 9 !== 0)) return 2;
        // Small cute wood knot oval on lower-left
        const kd = Math.hypot((i - 15) / 6, (j - 57) / 4);
        if (kd > 0.72 && kd < 1.05) return 2;
        return bayer(x, y) < 0.08 ? 2 : 1;
      });
      // Corner brass rivets
      for (const [rx, ry] of [[31, 57], [122, 57], [31, 112], [122, 112]]) {
        oval(rx, ry, 2.5, 2.5, (x, y, u, v) => (u + v < 0 ? 1 : 2));
      }
      // Front flash glass pane (upper-right)
      rect(105, 56, 19, 14, (x, y, i, j) => {
        if (i === 0 || j === 0 || i === 18 || j === 13) return 2;
        if (i + j >= 5 && i + j <= 10) return 1;
        if (i + j >= 14 && i + j <= 16) return 1;
        return bayer(x, y) < 0.45 ? 2 : 1;
      });
    }, 2, 3);

    // Outer stepped lens barrel bezel
    const cx = 76, cy = 87;
    part(() => {
      oval(cx, cy, 32, 32, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d > 0.90) return u + v < 0 ? 1 : 2;
        if (d > 0.78) return bayer(x, y) < (u + v < 0 ? 0.25 : 0.72) ? 2 : 1;
        if (d > 0.70) return 2;
        if (d > 0.62) return (u + v < 0.2) ? 1 : 2;
        return 2;
      });
    }, 2, 2);

    bodyBuf.set(main);
  }
  buildBody();

  // Kaleidoscope sector tone tables (8 sectors)
  const IDLE_TONES = [0.78, 0.56, 0.34, 0.16, 0.06, 0.30, 0.68, 0.46];
  const KALEIDO_TONES = [0.02, 0.88, 0.22, 0.70, 0.05, 0.92, 0.38, 0.62];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(bodyBuf);

    // Shutter button press animation
    let press = 0;
    if (f >= 8 && f < 13) press = Math.round(((f - 8) / 4) * 7);
    else if (f >= 13 && f < 17) press = 7;
    else if (f >= 17 && f < 22) press = Math.round(((21 - f) / 4) * 7);

    const rainbowAmt = (f >= 11 && f <= 36);
    const shift = Math.floor(f / 2);

    // Red shutter button + ribbed collar (top-left)
    part(() => {
      rect(34, 44, 27, 6, (x, y, i) => (i < 10 ? 1 : (i > 20 ? 2 : ((i % 3 === 0) ? 2 : 1))));
      const by = 29 + press;
      const bh = 16 - press;
      roundBox(36, by, 23, bh, 5, (x, y, i, j) => {
        if (j <= 2 && i >= 4 && i <= 14) return 1;
        if (i >= 16 || j >= bh - 3) return 2;
        return bayer(x, y) < 0.74 ? 2 : 1;
      });
    }, 2, 2);

    // Tally LED dot beside lens
    part(() => {
      oval(40, 60, 3.2, 3.2, (x, y, u, v) => {
        if (press > 0) return 1;
        return (u + v < -0.3) ? 1 : 2;
      });
    }, 2, 1);

    // Hero faceted kaleidoscope jewel lens!
    const cx = 76, cy = 87, r = 20;
    part(() => {
      for (let y = cy - r; y <= cy + r; y++) {
        for (let x = cx - r; x <= cx + r; x++) {
          const dx = x - cx, dy = y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > r + 0.3) continue;
          const sector = Math.floor(((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * 8) & 7;
          let v = 1;
          if (dist < 7.8) {
            if (rainbowAmt) {
              const t = KALEIDO_TONES[(sector + shift + (dx < 0 ? 1 : 0)) & 7];
              v = bayer(x, y) < t ? 2 : 1;
              if (dist < 3.4 && ((f % 4) < 2)) v = 1;
            } else {
              v = (dx + dy < 0) ? 1 : (bayer(x, y) < 0.42 ? 2 : 1);
            }
          } else if (rainbowAmt) {
            const ring = dist > 14.5 ? 1 : 0;
            const t = KALEIDO_TONES[(sector + shift + ring) & 7];
            // Alternating crisp woodcut radial stripe wedges for dazzling sparkle!
            v = ((sector + shift + ring) & 1) === 0 ? (bayer(x, y) < 0.08 ? 2 : 1) : (bayer(x, y) < t ? 2 : 1);
          } else {
            const t = IDLE_TONES[(sector + (Math.floor(f / 8) & 1)) & 7];
            v = bayer(x, y) < t ? 2 : 1;
          }
          // Crisp engraved facet boundary rings & spokes
          if (Math.abs(dist - 7.8) < 0.7 || Math.abs(dist - 14.5) < 0.55) v = 2;
          const ang = (Math.atan2(dy, dx) + Math.PI) / (Math.PI / 4);
          if (Math.abs(ang - Math.round(ang)) < 0.08 && dist > 7.5) v = 2;
          px(x, y, v);
        }
      }
      // Crisp bright jewel specular highlight cluster (upper-left)
      oval(cx - 8, cy - 8, 3.6, 2.8, 1);
      px(cx - 11, cy - 4, 1);
      px(cx + 8, cy + 9, 1);
    }, 2, 2);

    // Click burst & diamond sparkles when shutter fires
    if (f >= 12 && f <= 20) {
      const s = [2, 4, 6, 8, 6, 5, 4, 2, 0][f - 12];
      sparkle(48, 22, Math.min(5, s));
      sparkle(114, 62, s);
    }
    if (rainbowAmt) {
      const t1 = (f - 11) % 12;
      if (t1 < 8) sparkle(40, 110, [0, 2, 5, 5, 3, 2, 1, 0][t1]);
      const t2 = (f - 17 + 24) % 12;
      if (t2 < 8) sparkle(110, 108, [0, 2, 4, 6, 4, 2, 1, 0][t2]);
      const t3 = (f - 13) % 10;
      if (t3 < 6) sparkle(56, 68, [0, 2, 4, 4, 2, 0][t3]);
    }

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_camera_kaleido_mono;
},
function(){
const glass_curio_vitrine_mono = (() => {
  // 縦長ガラス扉の陳列ショーケース 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const base = new Uint8Array(N * N);
  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = base, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 2) {
    const target = cur;
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = target;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { target[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
        }
        if (hit) target[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        px(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
      }
    }
  }

  function drawCurios() {
    // Shelf 1 (top, resting on y=51): trophy cup + porcelain vase w/ sprig
    rect(50, 48, 12, 3, 1);
    rect(53, 43, 6, 5, (x, y, i) => (i < 2 ? 1 : 2));
    rect(49, 32, 14, 11, (x, y, i, j) => {
      if (i === 0 || j === 0 || i === 13 || j === 10) return 2;
      if (i < 5) return 1;
      if (i > 9) return 2;
      return bayer(x, y) < 0.25 ? 2 : 1;
    });
    rect(46, 34, 3, 6, 1); rect(63, 34, 3, 6, 1);

    // Vase + blossom
    rect(77, 39, 12, 12, (x, y, i, j) => {
      if (i === 0 || j === 0 || i === 11 || j === 11) return 2;
      if (i < 4) return 1;
      return (j === 5 || j === 8) ? 1 : (bayer(x, y) < 0.45 ? 2 : 1);
    });
    rect(79, 35, 8, 5, (x, y, i) => (i < 3 ? 1 : 2));
    rect(82, 31, 2, 4, 2);
    rect(79, 28, 8, 4, 1);
    px(82, 29, 2);

    // Shelf 2 (middle, resting on y=79): apothecary bottle + gem on stand + oval cameo
    rect(48, 66, 12, 13, (x, y, i, j) => {
      if (i === 0 || j === 0 || i === 11 || j === 12) return 2;
      if (i < 4) return 1;
      if (j >= 4 && j <= 8) return 1;
      return bayer(x, y) < 0.56 ? 2 : 1;
    });
    rect(51, 61, 6, 5, (x, y, i) => (i < 2 ? 1 : 2));
    rect(52, 58, 4, 3, 1);

    // Radiant gem on pedestal
    rect(68, 76, 12, 3, 1);
    rect(72, 72, 4, 4, 1);
    for (let dy = -6; dy <= 6; dy++) {
      const w = 6 - Math.abs(dy);
      for (let dx = -w; dx <= w; dx++) {
        const edge = Math.abs(dx) === w || Math.abs(dy) === 6;
        px(74 + dx, 67 + dy, edge ? 2 : (dx + dy < -1 ? 1 : (bayer(dx, dy) < 0.3 ? 2 : 1)));
      }
    }

    // Oval portrait frame
    rect(86, 65, 9, 14, (x, y, i, j) => {
      if (i === 0 || j === 0 || i === 8 || j === 13) return 2;
      if (i >= 2 && i <= 6 && j >= 2 && j <= 11) return (j === 5 && i === 4) ? 2 : 1;
      return 2;
    });

    // Shelf 3 (bottom, resting on y=106): stack of books + pearl orb + pocket clock
    rect(46, 99, 21, 5, (x, y, i, j) => (j === 1 || i < 4 ? 1 : (bayer(x, y) < 0.55 ? 2 : 1)));
    rect(48, 94, 18, 5, (x, y, i, j) => (j === 1 ? 1 : 2));
    rect(50, 89, 15, 5, (x, y, i, j) => (j === 1 || i > 11 ? 1 : (bayer(x, y) < 0.38 ? 2 : 1)));

    // Orb on stand
    rect(73, 102, 12, 3, 1);
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 6.3) continue;
        if (d > 5.0) px(79 + dx, 96 + dy, 2);
        else px(79 + dx, 96 + dy, (dx + dy < 2) ? 1 : (bayer(dx, dy) < 0.35 ? 2 : 1));
      }
    }
    // Mini clock
    rect(88, 92, 8, 12, (x, y, i, j) => {
      if (i === 0 || j === 0 || i === 7 || j === 11) return 2;
      if (i >= 2 && i <= 5 && j >= 3 && j <= 8) return (i === 3 && j <= 6) || (i === 4 && j === 6) ? 2 : 1;
      return 1;
    });
  }

  function buildStatic() {
    cur = base;
    // Right-side 3/4 depth panel (dark hatched wood for clear architectural volume!)
    part(() => {
      for (let y = 24; y <= 125; y++) {
        for (let x = 104; x <= 118; x++) {
          const depth = x - 104;
          const sy = y - Math.floor(depth * 0.36);
          if (sy >= 31 && sy <= 105 && depth >= 4 && depth <= 9) {
            px(x, sy, bayer(x, sy) < 0.72 ? 2 : 1);
          } else {
            px(x, sy, (((x + sy) % 3) === 0 || bayer(x, sy) < 0.56) ? 2 : 1);
          }
        }
      }
      // Side foot
      rect(108, 118, 9, 13, (x, y, i) => (i < 2 ? 1 : (bayer(x, y) < 0.65 ? 2 : 1)));
    }, 2, 2);

    // Main front white painted vitrine cabinet
    part(() => {
      // Dark interior recess behind glass
      rect(40, 26, 62, 81, (x, y, i, j) => {
        const edgeDark = (i < 7 || i > 54 || j < 6);
        if (edgeDark) return ((x + y) & 1) === 0 || bayer(x, y) < 0.78 ? 2 : 1;
        return ((x + y) % 3 === 0 || (x - y + 300) % 5 === 0) ? 2 : 1;
      });

      // Tiny curated curios on 3 shelves
      drawCurios();

      // Three crisp glass shelves across interior
      for (const sy of [50, 78, 105]) {
        rect(41, sy, 60, 3, (x, y, i, j) => (j === 0 ? 1 : (j === 1 ? (i % 6 < 4 ? 1 : 2) : 2)));
      }

      // Tall white front cabinet wooden stiles (crisp white woodcut frame!)
      rect(35, 24, 7, 99, (x, y, i) => (i <= 3 ? 1 : (i === 5 ? 2 : 1)));
      rect(99, 24, 7, 99, (x, y, i) => (i <= 2 ? 1 : (i === 5 ? 2 : (bayer(x, y) < 0.25 ? 2 : 1))));
      // Door inner bevel lines
      rect(42, 26, 2, 81, 2);
      rect(97, 26, 2, 81, 2);

      // Lower solid wooden skirt & drawer
      rect(35, 108, 71, 18, (x, y, i, j) => {
        if (j <= 2) return 1;
        if (j >= 16) return 2;
        return bayer(x, y) < 0.08 ? 2 : 1;
      });
      rect(42, 113, 57, 9, (x, y, i, j) => {
        if (i === 0 || j === 0 || i === 56 || j === 8) return 2;
        return j <= 2 ? 1 : (bayer(x, y) < 0.16 ? 2 : 1);
      });
      // Drawer brass pull knob
      rect(66, 115, 9, 5, (x, y, i, j) => (i === 0 || j === 0 || i === 8 || j === 4 ? 2 : (j === 1 ? 1 : 2)));

      // Bracket feet
      rect(33, 126, 14, 10, (x, y, i, j) => (i < 6 ? 1 : (j > 7 ? 2 : (bayer(x, y) < 0.35 ? 2 : 1))));
      rect(94, 126, 14, 10, (x, y, i, j) => (i < 5 ? 1 : (j > 7 ? 2 : (bayer(x, y) < 0.45 ? 2 : 1))));

      // Ornate crown cornice molding across top
      rect(30, 14, 83, 6, (x, y, i, j) => (j <= 2 ? 1 : (j === 4 ? 2 : 1)));
      rect(33, 20, 76, 5, (x, y, i, j) => (j === 0 ? 1 : (j === 4 ? 2 : (bayer(x, y) < 0.18 ? 2 : 1))));
      // Right-side cornice wrap
      rect(107, 14, 11, 5, (x, y, i, j) => (j === 0 ? 1 : (bayer(x, y) < 0.62 ? 2 : 1)));
      rect(105, 19, 10, 5, (x, y, i, j) => (bayer(x, y) < 0.72 ? 2 : 1));

      // Glass door handle knob on right inner stile
      rect(93, 67, 5, 7, (x, y, i, j) => (i === 0 || j === 0 || i === 4 || j === 6 ? 2 : (i === 1 ? 1 : 2)));
    }, 2, 3);
  }
  buildStatic();

  function glint(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy - 1, 2); px(cx + i, cy + 1, 2);
      px(cx - 1, cy + i, 2); px(cx + 1, cy + i, 2);
    }
    for (let i = -r; i <= r; i++) {
      px(cx + i, cy, 1); px(cx, cy + i, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(base);
    cur = main;

    // Sweeping crisp diagonal white gloss sheen strictly inside glass door pane (x:44..96, y:27..106)
    const sweepPos = f < 38 ? 14 + (f / 37) * 145 : 999;
    for (let y = 27; y <= 106; y++) {
      for (let x = 44; x <= 96; x++) {
        const diag = (x - 44) + (y - 27) * 0.88;
        const dist = diag - sweepPos;
        if (dist >= 0 && dist < 7.5) {
          px(x, y, 1);
        } else if (dist >= -4.5 && dist < 0) {
          if (bayer(x, y) > 0.35) px(x, y, 1);
        } else if (dist >= 12.0 && dist < 15.5) {
          px(x, y, 1);
        }
      }
    }

    // Subtle permanent upper-left diagonal corner reflection glint
    for (let k = 0; k < 10; k++) {
      px(46 + k, 37 - k, 1);
      px(46 + k, 38 - k, 1);
    }

    // Sparkles flashing as sheen crosses glass & gem
    if (f >= 12 && f <= 20) {
      glint(56, 36, [0, 2, 4, 5, 4, 3, 2, 1, 0][f - 12]);
    }
    if (f >= 21 && f <= 29) {
      glint(74, 66, [0, 2, 4, 5, 4, 3, 2, 1, 0][f - 21]);
    }

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glass_curio_vitrine_mono;
},
function(){
const camel_double_hump_mono = (() => {
  // ふっくら並んだラクダのこぶ 12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010; // #10101a
  const WHITE = 0xfffbffff; // #fffffb

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];
  function bayer(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  }

  const main = new Uint8Array(N * N);
  const temp = new Uint8Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, v) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 6 || yi < 6 || xi > N - 7 || yi > N - 7 || !v) return;
    cur[yi * N + xi] = v;
    if (xi < bx0) bx0 = xi;
    if (xi > bx1) bx1 = xi;
    if (yi < by0) by0 = yi;
    if (yi > by1) by1 = yi;
  }

  function part(fn, edge = 2, thick = 3) {
    cur = temp;
    bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const xlo = Math.max(6, bx0 - thick), xhi = Math.min(N - 7, bx1 + thick);
    const ylo = Math.max(6, by0 - thick), yhi = Math.min(N - 7, by1 + thick);
    for (let y = ylo; y <= yhi; y++) {
      for (let x = xlo; x <= xhi; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            hit = true; break;
          }
          if (k < thick && ((x - k >= 0 && y - k >= 0 && temp[i - k - k * N]) ||
              (x + k < N && y - k >= 0 && temp[i + k - k * N]) ||
              (x - k >= 0 && y + k < N && temp[i - k + k * N]) ||
              (x + k < N && y + k < N && temp[i + k + k * N]))) {
            hit = true; break;
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) px(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }

  function woolLock(cx, cy, rx, ry, sway, shadeBias) {
    oval(cx + sway * 0.5, cy, rx, ry, (x, y, u, v) => {
      const lit = -0.45 * u - 0.65 * v + shadeBias;
      // Warm blended shaggy camel wool locks (NOT crisp snowy mountain caps!)
      const tuftStroke = (((Math.round(x - sway * 0.3) % 3) === 0) && v > -0.65);
      if (lit > 0.32) return tuftStroke && bayer(x, y) < 0.45 ? 2 : (bayer(x, y) < 0.28 ? 2 : 1);
      if (lit > -0.05) return tuftStroke || bayer(x, y) < 0.54 ? 2 : 1;
      return bayer(x, y) < 0.72 ? 2 : 1;
    });
  }

  function sideLock(bx, by, len, sway, flip) {
    for (let k = 0; k <= len; k++) {
      const t = k / len;
      const fx = bx + sway * t * t + flip * t * 1.1;
      const fy = by + k;
      px(fx, fy, k < 4 ? 1 : 2);
      px(fx + flip, fy, 2);
      px(fx + flip * 2, fy, k < 6 ? 1 : 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const a = f * Math.PI * 2 / 48;
    main.fill(0);

    const bobA = Math.sin(a * 2) * 3.6;
    const bobB = Math.sin(a * 2 - 1.15) * 3.8;
    const swayA = Math.sin(a * 2 - 0.4) * 3.6;
    const swayB = Math.sin(a * 2 - 1.55) * 4.0;
    const baseBob = (bobA + bobB) * 0.35;

    const h1x = 55 + swayA * 0.4;
    const h1y = 63 + bobA;
    const h2x = 104 + swayB * 0.4;
    const h2y = 72 + bobB;

    part(() => {
      // Front plump hump (warm stippled sand-fur, directional curved strokes!)
      oval(h1x, h1y + 13, 28, 32, (x, y, u, v, d) => {
        const l = -0.44 * u - 0.52 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d));
        const fur = (((Math.round(x + Math.sin(y * 0.14) * 2.5) % 8) === 0) && ((y & 3) < 2));
        if (l > 0.78) return bayer(x, y) < 0.08 ? 2 : 1;
        if (l > 0.44) return fur || bayer(x, y) < 0.24 ? 2 : 1;
        if (l > 0.14) return fur || bayer(x, y) < 0.38 ? 2 : 1;
        if (l > -0.18) return bayer(x, y) < 0.56 ? 2 : 1;
        return bayer(x, y) < 0.74 ? 2 : 1;
      });
      // Rear plump hump (right, slightly smaller)
      oval(h2x, h2y + 11, 24, 26, (x, y, u, v, d) => {
        const l = -0.42 * u - 0.50 * v + 0.62 * Math.sqrt(Math.max(0, 1 - d));
        const fur = (((Math.round(x + Math.sin(y * 0.14) * 2.5) % 8) === 0) && ((y & 3) < 2));
        if (l > 0.78) return bayer(x, y) < 0.10 ? 2 : 1;
        if (l > 0.42) return fur || bayer(x, y) < 0.26 ? 2 : 1;
        if (l > 0.10) return fur || bayer(x, y) < 0.42 ? 2 : 1;
        if (l > -0.20) return bayer(x, y) < 0.58 ? 2 : 1;
        return bayer(x, y) < 0.76 ? 2 : 1;
      });

      // Sweeping rounded camel back & flank uniting both humps
      for (let x = 16; x <= 138; x++) {
        const nx = (x - 77) / 61.5;
        if (Math.abs(nx) > 1.0) continue;
        const arch = Math.sqrt(Math.max(0, 1 - nx * nx));
        const topY = Math.round(104 + baseBob - arch * 27);
        const botY = Math.round(112 + baseBob + arch * 14);
        for (let y = topY; y <= botY; y++) {
          const v = (y - (74 + baseBob)) / 50;
          let shade = 0.66 - v * 0.58;
          const l1 = Math.hypot((x - (h1x - 7)) / 20, (y - (h1y + 9)) / 22);
          if (l1 < 1) shade += (1 - l1) * 0.30;
          const l2 = Math.hypot((x - (h2x - 6)) / 18, (y - (h2y + 9)) / 20);
          if (l2 < 1) shade += (1 - l2) * 0.26;
          // Valley crease shadow between the two humps
          const valley = Math.exp(-((x - 81) * (x - 81)) / 52);
          if (y < 99 + baseBob) shade -= valley * 0.38;
          if (x > 118) shade -= 0.16;

          // Clean cream lower belly trim arc
          if (y >= botY - 6 && x >= 32 && x <= 122) {
            if (y >= botY - 2) px(x, y, bayer(x, y) < 0.45 ? 2 : 1);
            else px(x, y, (y === botY - 6 && (x % 4 === 0)) ? 2 : 1);
            continue;
          }
          // Tactile curved fur stroke engraving marks
          const stroke = (((x * 3 + Math.round(Math.sin(y * 0.15) * 4)) % 9) === 0) && ((y & 3) < 2);
          const den = Math.max(0.14, Math.min(0.84, 0.78 - shade * 0.78));
          px(x, y, (stroke && den > 0.20) || bayer(x, y) < den ? 2 : 1);
        }
      }

      // Shaggy crown wool tufts crowning both humps!
      woolLock(h1x - 7, h1y - 13, 10, 7, swayA * 0.8, 0.22);
      woolLock(h1x + 5, h1y - 13, 9.5, 6.5, swayA * 0.9, -0.05);
      woolLock(h1x, h1y - 18, 8.2, 5.5, swayA * 1.1, 0.10);
      woolLock(h2x - 5, h2y - 11, 8.5, 6, swayB * 0.8, 0.18);
      woolLock(h2x + 5, h2y - 11, 8, 5.5, swayB * 0.9, -0.08);
      woolLock(h2x, h2y - 16, 7, 5, swayB * 1.1, 0.08);

      // Deep valley crease ink line tucked neatly between humps
      for (let k = 0; k < 15; k++) {
        px(81, 82 + baseBob + k, 2);
        px(82, 82 + baseBob + k, k < 8 ? 2 : 1);
      }

      // Subtle warm sunlit cheek highlight ticks on each hump
      for (let i = -6; i <= 4; i++) {
        if ((i & 1) === 0) px(h1x - 9 + i, h1y - 1 + Math.round(i * i * 0.08), 1);
        if ((i & 1) === 0) px(h2x - 7 + i, h2y + Math.round(i * i * 0.08), 1);
      }

      // Flowing side fur wisps swaying with walking rhythm
      sideLock(27, 86 + bobA * 0.5, 14, swayA * 1.1, -1);
      sideLock(42, 74 + bobA * 0.8, 15, swayA * 1.2, -1);
      sideLock(63, 79 + bobA * 0.8, 13, swayA * 1.1, 1);
      sideLock(90, 86 + bobB * 0.7, 13, swayB * 1.1, -1);
      sideLock(107, 83 + bobB * 0.8, 15, swayB * 1.2, 1);
      sideLock(121, 93 + bobB * 0.6, 13, swayB * 1.0, 1);
    }, 2, 3);

    // Subtle floating desert dust flecks below
    const d1x = 40 + (f / 48) * 42;
    if (f % 24 < 16 && d1x < 130) { px(d1x, 129, 1); px(d1x + 1, 129, 2); }
    const d2x = 108 - (((f + 24) % 48) / 48) * 34;
    if ((f + 12) % 24 < 14 && d2x > 22) { px(d2x, 131, 1); px(d2x - 1, 131, 2); }

    for (let i = 0; i < main.length; i++) {
      const v = main[i];
      screen[i] = v === 2 ? BLACK : (v === 1 ? WHITE : 0);
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return camel_double_hump_mono;
}
]);
