window.pixelBatch("6941-mono",[
function(){
const bass_clarinet_curved_mono = (() => {
  // 先端が曲がった黒いバスクラリネット　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(gap, dx, dy, w = 1) { return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? K : W); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Spine curve of the bass clarinet: mouthpiece top-left -> body -> bottom U-bow -> upturned bell right
  function spine(s) {
    if (s < 0.16) {
      const u = s / 0.16;
      return { x: 24 + u * 16, y: 26 + u * 4, r: 3.3 + u * 1.4, mat: "neck" };
    }
    if (s < 0.64) {
      const u = (s - 0.16) / 0.48;
      return { x: 40 + u * 43, y: 30 + u * 80, r: 5.2 + u * 3.6, mat: "wood" };
    }
    if (s < 0.80) {
      const u = (s - 0.64) / 0.16;
      const ang = Math.PI * 0.82 - u * Math.PI * 0.72;
      return { x: 96 + Math.cos(ang + 0.5) * 15, y: 112 + Math.sin(ang + 0.5) * 15, r: 9.0 + u * 1.8, mat: "metal" };
    }
    const u = (s - 0.80) / 0.20;
    const x = 109 + u * 9;
    const y = 117 - u * 51;
    const r = 10.2 + Math.pow(u, 1.5) * 11.2;
    return { x, y, r, mat: "bell" };
  }

  // Build static clarinet body
  const base = new Uint32Array(N * N);
  buf.fill(0);

  part(() => {
    const steps = 260;
    for (let i = 0; i <= steps; i++) {
      const s = i / steps;
      const p0 = spine(Math.max(0, s - 0.005));
      const p1 = spine(Math.min(1, s + 0.005));
      const tx = p1.x - p0.x, ty = p1.y - p0.y;
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len, ny = tx / len;
      const p = spine(s);
      for (let w = -p.r; w <= p.r; w += 0.6) {
        const u = w / p.r;
        const xx = p.x + nx * w;
        const yy = p.y + ny * w;
        if (p.mat === "wood") {
          // Black grenadilla wood: rich dark engraved cylinder with bright crisp left glint stripe
          const glint = (u > -0.62 && u < -0.28);
          const shade = glint ? 0.08 : (u > 0.25 ? 0.94 : 0.78 + (u + 0.3) * 0.22);
          px(xx, yy, (x, y) => {
            if (glint && (y % 7 !== 0)) return W;
            return bayer(x, y) < shade ? K : W;
          });
        } else if (p.mat === "neck") {
          // Curved silver neck
          const shade = u > 0.3 ? 0.75 : (u < -0.3 ? 0.08 : 0.35);
          px(xx, yy, (x, y) => bayer(x, y) < shade ? K : W);
        } else {
          // Gleaming silver bow & upturned flared bell
          const shade = u < -0.35 ? 0.05 : (u < 0.05 ? 0.16 : (u < 0.45 ? 0.42 : 0.78));
          px(xx, yy, (x, y) => {
            if (u > 0.45 && hatch(3, 1, -1, 1)(x, y) === K) return K;
            return bayer(x, y) < shade ? K : W;
          });
        }
      }
    }
    // Bell rim flare collar & dark interior throat opening
    oval(118, 66, 20, 7.0, (x, y) => {
      const u = (x - 118) / 20;
      return bayer(x, y) < (u > 0.3 ? 0.65 : 0.12) ? K : W;
    });
  }, K, 3);

  // Dark concave opening inside upturned bell
  oval(118, 66, 15.5, 4.4, (x, y) => {
    const d = Math.hypot((x - 118) / 15.5, (y - 66) / 4.4);
    return bayer(x, y) < 0.92 - (1 - d) * 0.08 ? K : W;
  });
  // Crisp front silver rim bevel line
  for (let x = 100; x <= 136; x++) {
    const u = (x - 118) / 18;
    const yy = 66 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.2;
    px(x, yy + 1, W);
    px(x, yy + 2, W);
    px(x, yy + 3, K);
  }
  // Curved silver mouthpiece ligature & reed tip
  part(() => {
    oval(25, 26, 5.2, 3.8, toneFunc(0.78));
    rect(30, 25, 6, 8, (x, y) => (y < 28 ? W : toneFunc(0.45)(x, y)));
  }, K, 2);
  function toneFunc(d) { return (x, y) => bayer(x, y) < d ? K : W; }

  // Gleaming silver rods & key cups stacked along the black wooden shaft
  part(() => {
    line(47, 39, 88, 107, W, 2);
    line(51, 35, 92, 103, K, 1);
  }, K, 1);
  const keyTs = [0.22, 0.28, 0.34, 0.40, 0.46, 0.52, 0.57, 0.62];
  keyTs.forEach((s, idx) => {
    const p = spine(s);
    const ox = idx % 2 === 0 ? -4 : 4;
    const oy = idx % 2 === 0 ? 3 : -3;
    part(() => {
      oval(p.x + ox, p.y + oy, 3.8, 3.2, (x, y) => (y < p.y + oy ? W : toneFunc(0.35)(x, y)));
    }, K, 1);
  });
  // Register & band rings
  for (const s of [0.17, 0.39, 0.64, 0.80]) {
    const p = spine(s);
    const p1 = spine(Math.min(1, s + 0.01));
    const tx = p1.x - p.x, ty = p1.y - p.y;
    const len = Math.hypot(tx, ty) || 1;
    const nx = -ty / len, ny = tx / len;
    line(p.x - nx * (p.r + 1), p.y - ny * (p.r + 1), p.x + nx * (p.r + 1), p.y + ny * (p.r + 1), W, 2);
    line(p.x - nx * (p.r + 1) + 2, p.y - ny * (p.r + 1) + 2, p.x + nx * (p.r + 1) + 2, p.y + ny * (p.r + 1) + 2, K, 1);
  }
  // Curved bottom silver bow thumb guard & floor peg stub
  part(() => {
    rect(96, 126, 5, 9, (x) => x < 98 ? W : toneFunc(0.65)(x, 129));
    oval(98, 135, 4, 2.3, K);
  }, K, 1);

  base.set(buf);

  function waveArc(cx, cy, r, a0, a1, thick, fade) {
    const n = Math.ceil((a1 - a0) * r * 1.4);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const a = a0 + (a1 - a0) * u;
      // Taper density near arc tips for engraved calligraphic feel
      const edgeFade = Math.sin(u * Math.PI);
      if (edgeFade < fade * 0.6) continue;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      // crisp black-outlined white luminous sound ribbon
      oval(x, y, thick + 1.1, thick + 1.1, (xx, yy) => {
        if (fade > 0.55 && bayer(xx, yy) < fade - 0.15) return 0;
        return K;
      });
    }
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const a = a0 + (a1 - a0) * u;
      const edgeFade = Math.sin(u * Math.PI);
      if (edgeFade < fade * 0.65 + 0.08) continue;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      oval(x, y, Math.max(0.7, thick - 0.3), Math.max(0.7, thick - 0.3), (xx, yy) => {
        if (fade > 0.6 && bayer(xx, yy) < (fade - 0.45) * 1.2) return K;
        return W;
      });
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);
    cur = buf;

    // 3 expanding soft concentric sound wave arcs floating upward from the silver bell!
    for (let k = 0; k < 3; k++) {
      const life = ((t / 48) + k / 3) % 1;
      const r = 10 + life * 29;
      const cy = 62 - life * 12;
      const fade = life < 0.2 ? (0.2 - life) * 2.5 : (life > 0.65 ? (life - 0.65) / 0.35 : 0);
      const thick = 2.2 - life * 0.7;
      waveArc(118, cy, r, Math.PI * 1.15, Math.PI * 1.85, thick, fade);
    }

    // Glint traveling along the silver keys
    const keyIdx = Math.floor((t / 48) * keyTs.length * 2) % keyTs.length;
    const kp = spine(keyTs[keyIdx]);
    const kx = Math.round(kp.x), ky = Math.round(kp.y - 3);
    for (let d = -5; d <= 5; d++) {
      px(kx + d, ky, W);
      px(kx, ky + d, W);
      if (Math.abs(d) > 2) { px(kx + d, ky - 1, K); px(kx + d, ky + 1, K); }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bass_clarinet_curved_mono;
},
function(){
const desert_rain_frog_mono = (() => {
  // ぷっくり丸いフクラガエル　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const B4 = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).map(v => (v + 0.5) / 16);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 10 && y >= 10 && x <= N - 11 && y <= N - 11) buf[y * N + x] = c;
  }
  function bayer(x, y) { return B4[(y & 3) * 4 + (x & 3)]; }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function ovalFill(cx, cy, rx, ry, colFn) {
    const y0 = Math.max(10, Math.ceil(cy - ry - 0.5));
    const y1 = Math.min(N - 11, Math.floor(cy + ry + 0.5));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      const hw = rx * Math.sqrt(1 - v * v);
      const x0 = Math.max(10, Math.ceil(cx - hw));
      const x1 = Math.min(N - 11, Math.floor(cx + hw));
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const c = colFn(x, y, (x - cx) / rx, v);
        if (c) buf[row + x] = c;
      }
    }
  }
  function ovalOutline(cx, cy, rx, ry, thick, colFn) {
    ovalFill(cx, cy, rx + thick, ry + thick, () => K);
    ovalFill(cx, cy, rx, ry, colFn);
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = Math.max(0, (w - 1) * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ovalFill(x, y, r, r, () => c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const px1 = cx + Math.cos(a) * rx, py1 = cy + Math.sin(a) * ry;
      line(px0, py0, px1, py1, c, w);
      px0 = px1; py0 = py1;
    }
  }

  // Precompute subtle sand mottling spot table in normalized frog coordinates
  const spots = [
    [-0.55, -0.35, 0.14], [0.46, -0.28, 0.17], [-0.25, -0.62, 0.11],
    [0.18, -0.58, 0.13], [-0.70, 0.08, 0.13], [0.64, 0.16, 0.16],
    [0.52, -0.04, 0.09], [-0.46, -0.10, 0.09], [-0.14, 0.65, 0.10],
    [0.34, 0.45, 0.12]
  ];
  // Precompute fast 96×96 normalized frog speckle map once at init!
  const MAP = 96;
  const spotMap = new Float32Array(MAP * MAP);
  for (let iy = 0; iy < MAP; iy++) {
    const v = (iy / (MAP - 1)) * 2 - 1;
    for (let ix = 0; ix < MAP; ix++) {
      const u = (ix / (MAP - 1)) * 2 - 1;
      let d = 0;
      for (let i = 0; i < spots.length; i++) {
        const s = spots[i];
        const sd = Math.hypot((u - s[0]) / s[2], (v - s[1]) / (s[2] * 0.85));
        if (sd < 1.0) {
          const val = 0.68 + (1 - sd) * 0.28;
          if (val > d) d = val;
        }
      }
      if (v < 0.35 && grain(Math.round(u * 40), Math.round(v * 40)) > 0.925) d += 0.34;
      spotMap[iy * MAP + ix] = d;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    let puff = 0;
    if (t >= 4 && t < 18) puff = 0.5 - 0.5 * Math.cos(((t - 4) / 14) * Math.PI);
    else if (t >= 18 && t < 28) puff = 1 + Math.sin(((t - 18) / 10) * Math.PI) * 0.08;
    else if (t >= 28 && t < 44) puff = 0.5 + 0.5 * Math.cos(((t - 28) / 16) * Math.PI);

    const blink = (t >= 34 && t <= 37);
    const cx = 78;
    const rx = 42 + puff * 9.5;
    const ry = 38 + puff * 6.5;
    const cy = 89 - puff * 4.5;

    buf.fill(0);

    // Subtle sandy stipple ground shadow
    ovalFill(cx, 126, rx + 3, 7, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      return bayer(x, y) < (1 - d) * 0.62 ? K : 0;
    });

    // Stubby tucked back toes
    for (const s of [-1, 1]) {
      ovalOutline(cx + s * (rx - 6), 116, 10.5, 6.5, 2.8, (x, y) => bayer(x, y) < 0.62 ? K : W);
    }

    // Main plump spherical frog body (single fast analytical SDF pass!)
    ovalOutline(cx, cy, rx, ry, 3.0, (x, y, u, v) => {
      const z2 = 1 - u * u - v * v;
      const z = z2 > 0 ? Math.sqrt(z2) : 0;
      const lit = Math.max(0, -0.35 * u - 0.55 * v + 0.72 * z);
      let d = 0.52 - 0.68 * lit;
      if (d < 0) d = 0;
      if (v > 0.35) d += (v - 0.35) * 0.48;
      if (Math.hypot(u * 0.9, (v - 0.32) * 1.4) < 0.62) d *= 0.28;
      const mx = Math.max(0, Math.min(MAP - 1, Math.round((u + 1) * 0.5 * (MAP - 1))));
      const my = Math.max(0, Math.min(MAP - 1, Math.round((v + 1) * 0.5 * (MAP - 1))));
      const sp = spotMap[my * MAP + mx];
      if (sp > d) d = sp;
      return bayer(x, y) < d ? K : W;
    });

    // Cheek ridge puff marks when inflated
    if (puff > 0.22) {
      arc(cx - rx * 0.62, cy + 4, 9.5, 12, Math.PI * 0.65, Math.PI * 1.3, K, 2);
      arc(cx + rx * 0.62, cy + 4, 9.5, 12, -Math.PI * 0.3, Math.PI * 0.35, K, 2);
    }

    // Heavy fleshy eyelids & glossy big top-set eyes!
    const eyeY = cy - ry * 0.54;
    const eyeSep = 18 + puff * 1.8;
    for (const s of [-1, 1]) {
      const ex = cx + s * eyeSep;
      ovalOutline(ex, eyeY, 12, 10.2, 2.8, (x, y, u, v) => bayer(x, y) < (v < 0 ? 0.16 : 0.45) ? K : W);
      if (blink) {
        arc(ex, eyeY + 1, 8, 4.5, 0.2, Math.PI - 0.2, K, 3);
      } else {
        ovalFill(ex, eyeY + 1, 8.2, 7.2, () => K);
        arc(ex, eyeY + 2, 6.2, 4.8, 0.4, Math.PI - 0.4, W, 1);
        ovalFill(ex - 2.2, eyeY - 1.8, 2.6, 2.2, () => W);
        px(ex + 2.8, eyeY + 1, W);
      }
      line(ex - s * 9, eyeY - 10, ex + s * 5, eyeY - 8, K, 2);
    }

    // Tiny nostrils
    ovalFill(cx - 4, eyeY + 13.5, 1.4, 1.0, () => K);
    ovalFill(cx + 4, eyeY + 13.5, 1.4, 1.0, () => K);

    // Signature grumpy rain-frog frown mouth
    const mouthY = cy + 8 - puff * 1.8;
    arc(cx, mouthY + 13, 15 + puff * 1.8, 8 + puff * 1.8, Math.PI * 1.15, Math.PI * 1.85, K, 3);
    arc(cx, mouthY + 13, 6.5, 4.5, Math.PI * 0.25, Math.PI * 0.75, K, 1);

    // Stubby front hands tucked on bottom
    for (const s of [-1, 1]) {
      const fx = cx + s * 20;
      const fy = 121 - puff * 1.2;
      ovalOutline(fx, fy, 9, 5.5, 2.4, (x, y) => bayer(x, y) < (y > fy + 2 ? 0.55 : 0.14) ? K : W);
      line(fx - s * 2.5, fy + 1.5, fx - s * 3.5, fy + 5.5, K, 1);
      line(fx + s * 2, fy + 1.5, fx + s * 2, fy + 5.5, K, 1);
    }

    // Cute puff-air lines kept safely inside margin
    if (puff > 0.65) {
      for (const s of [-1, 1]) {
        const pxX = cx + s * (rx + 7);
        line(pxX, cy - 9, pxX + s * 4.5, cy - 12, K, 2);
        line(pxX + s * 1, cy - 1, pxX + s * 5.5, cy - 1, K, 2);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return desert_rain_frog_mono;
},
function(){
const limestone_karst_sink_mono = (() => {
  // 緑が覗くカルストのすり鉢窪地　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(gap, dx, dy, w = 1) { return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? K : W); }
  function grain(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Bake static craggy white limestone karst rim & inner cliff strata!
  const base = new Uint32Array(N * N);
  buf.fill(0);
  const cx = 78, cy = 83;

  part(() => {
    // Outer limestone massif craggy cliff wall
    for (let y = 42; y <= 134; y++) {
      for (let x = 14; x <= 142; x++) {
        const u = (x - cx) / 60;
        const v = (y - (cy + 10)) / 42;
        const ang = Math.atan2(v, u);
        const jag = Math.sin(ang * 7) * 0.055 + Math.cos(ang * 13) * 0.032 + (grain(x >> 2, y >> 2) - 0.5) * 0.03;
        const dTop = Math.hypot((x - cx) / 57, (y - (cy - 4)) / 30) - jag;
        const dBot = Math.hypot((x - cx) / 60, (y - (cy + 12)) / 38) - jag * 0.85;
        if (dTop <= 1.02 || (y > cy - 2 && dBot <= 1.02)) {
          // Outer vertical rock slope vs sunlit flat limestone rim top
          const onOuterSlope = dTop > 0.94 && y > cy - 8;
          if (onOuterSlope) {
            const slopeU = (x - cx) / 60;
            const strata = (y % 9 < 2) ? 0.25 : 0;
            const d = 0.25 + Math.max(0, slopeU + 0.35) * 0.42 + (y - 95) * 0.012 + strata;
            px(x, y, (y > 110 && hatch(3, 1, -1, 1)(x, y) === K && slopeU > -0.1) ? K : (bayer(x, y) < d ? K : W));
          } else {
            // Sunlit chalky white limestone ledge top with delicate cracks
            const crack = grain(Math.floor(x / 5), Math.floor(y / 5)) > 0.93 && dTop > 0.72;
            const d = Math.max(0, (dTop - 0.68) * 0.4 + Math.max(0, u * 0.14));
            px(x, y, crack ? K : (bayer(x, y) < d ? K : W));
          }
        }
      }
    }
  }, K, 3);

  // Inner limestone funnel depression cliffs (dark cross-hatched vertical strata)
  part(() => {
    oval(cx, cy - 3, 41, 22, (x, y) => {
      const u = (x - cx) / 41;
      const v = (y - (cy - 3)) / 22;
      const r = Math.hypot(u, v);
      // Darker on far north-west cliff wall inside the shadow of the rim
      const strata = ((y + Math.round(u * 4)) % 6 === 0) ? 0.25 : 0;
      const d = 0.32 + Math.max(0, -v * 0.45) + Math.max(0, -u * 0.2) + strata + (1 - r) * 0.18;
      return bayer(x, y) < d ? K : W;
    });
  }, K, 2);

  // Lush deep green undergrowth pit floor at bottom of funnel
  oval(cx, cy + 4, 34, 15, (x, y) => {
    const r = Math.hypot((x - cx) / 34, (y - (cy + 4)) / 15);
    return bayer(x, y) < 0.78 - (1 - r) * 0.12 ? K : W;
  });

  // Crisp jagged foreground limestone lip rock chunks
  for (const [rx, ry, rw, rh] of [[44, 102, 16, 8], [72, 108, 22, 9], [104, 99, 15, 8], [32, 86, 13, 8], [122, 84, 12, 8]]) {
    part(() => {
      poly([[rx - rw / 2, ry + rh / 2], [rx - rw / 3, ry - rh / 2], [rx + rw / 3, ry - rh / 2 + 1], [rx + rw / 2, ry + rh / 2]], (x, y) => {
        return y > ry + 1 ? (bayer(x, y) < 0.32 ? K : W) : W;
      });
    }, K, 2);
  }
  // Engraved vertical fissure lines across outer cliff
  for (const fx of [30, 44, 58, 74, 92, 108, 123]) {
    const bottomY = 122 - Math.abs(fx - cx) * 0.22;
    line(fx, 105, fx + (fx > cx ? 3 : -2), bottomY, K, fx % 2 === 0 ? 2 : 1);
  }
  base.set(buf);

  const tufts = [];
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2 + 0.3;
    const rad = i % 3 === 0 ? 0.35 : 0.72;
    tufts.push({
      x: cx + Math.cos(ang) * 26 * rad,
      y: cy + 5 + Math.sin(ang) * 10 * rad,
      h: 7 + (i % 4) * 2.5,
      ph: i * 0.9
    });
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.set(base);
    cur = buf;

    // Gentle swaying young grass tufts inside the sinkhole pit
    for (const g of tufts) {
      const sway = Math.sin(ph + g.ph) * 2.2;
      line(g.x - 1, g.y, g.x - 4 + sway, g.y - g.h, W, 2);
      line(g.x, g.y, g.x + sway, g.y - g.h - 2, K, 1);
      line(g.x + 1, g.y, g.x + 4 + sway, g.y - g.h + 1, W, 2);
      px(g.x - 4 + sway, g.y - g.h - 1, K);
      px(g.x + 4 + sway, g.y - g.h, K);
    }

    // Small charming white butterfly fluttering upward out of the sinkhole!
    const bx = cx + Math.sin(ph) * 16 + Math.sin(ph * 2) * 5;
    const by = 48 - Math.cos(ph) * 20;
    const flap = 0.42 + 0.58 * Math.abs(Math.sin(t / 48 * Math.PI * 10 + 0.85));
    const wingW = 7.5 * flap;
    part(() => {
      // Upper left & right wings
      oval(bx - wingW * 0.72, by - 2.5, Math.max(1.5, wingW), 4.8, W);
      oval(bx + wingW * 0.72, by - 2.5, Math.max(1.5, wingW), 4.8, W);
      // Lower tiny hind wings
      oval(bx - wingW * 0.52, by + 3, Math.max(1.2, wingW * 0.72), 3.4, W);
      oval(bx + wingW * 0.52, by + 3, Math.max(1.2, wingW * 0.72), 3.4, W);
    }, K, 2);
    // Tiny butterfly body & antennae
    line(bx, by - 4, bx, by + 5, K, 2);
    line(bx - 1, by - 5, bx - 4, by - 9, K, 1);
    line(bx + 1, by - 5, bx + 4, by - 9, K, 1);

    // Subtle tiny trailing pollen stipple beneath butterfly
    if (t % 2 === 0) {
      px(bx - Math.sin(ph) * 4, by + 11, W);
      px(bx - Math.sin(ph) * 4 + 1, by + 11, K);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return limestone_karst_sink_mono;
},
function(){
const split_ergo_keyboard_mono = (() => {
  // 左右に分かれた分割キーボード　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rot(cx, cy, lx, ly, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [cx + lx * c - ly * s, cy + lx * s + ly * c];
  }

  const keys = [];
  const base = new Uint32Array(N * N);
  buf.fill(0);

  // Coiled braided connecting arch cable at top between halves
  const cablePts = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const x = 55 + u * 46;
    const y = 66 - Math.sin(u * Math.PI) * 30;
    cablePts.push([x, y]);
  }
  part(() => {
    for (let i = 0; i < cablePts.length; i++) {
      const [x, y] = cablePts[i];
      const coil = i % 3 === 0 ? 0.85 : (i % 3 === 1 ? 0.25 : 0.1);
      oval(x, y, 4.0, 4.0, (xx, yy) => bayer(xx, yy) < coil ? K : W);
    }
  }, K, 2);

  // Build both ergonomic halves angled outward ("ハの字") inside comfortable margin
  const halves = [
    { cx: 48, cy: 90, ang: -0.20, side: -1 },
    { cx: 108, cy: 90, ang: 0.20, side: 1 }
  ];

  for (const h of halves) {
    // Bottom extruded thick dark chassis skirt
    const caseTop = [
      rot(h.cx, h.cy, -25, -29, h.ang),
      rot(h.cx, h.cy, 25, -29, h.ang),
      rot(h.cx, h.cy, 26, 29, h.ang),
      rot(h.cx, h.cy, -26, 29, h.ang)
    ];
    const caseBot = caseTop.map(p => [p[0], p[1] + 8]);
    part(() => {
      poly([caseTop[3], caseTop[2], caseBot[2], caseBot[3]], (x, y) => bayer(x, y) < 0.82 ? K : W);
      poly([caseTop[0], caseTop[3], caseBot[3], caseBot[0]], (x, y) => bayer(x, y) < 0.88 ? K : W);
      poly([caseTop[1], caseTop[2], caseBot[2], caseBot[1]], (x, y) => bayer(x, y) < 0.88 ? K : W);
      poly(caseTop, (x, y) => bayer(x, y) < 0.72 ? K : W);
    }, K, 3);
    // Crisp white bevel highlight along top front edge
    line(caseTop[0][0], caseTop[0][1] + 2, caseTop[1][0], caseTop[1][1] + 2, W, 2);

    // Keycap layout: 4 columns × 4 rows + angled inner thumb cluster
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const lx = -17.5 + c * 11.7;
        const stagger = (c === 1 || c === 2 ? -2.2 : 0);
        const ly = -19 + r * 11.0 + stagger;
        const w = (r === 3 && ((h.side < 0 && c === 3) || (h.side > 0 && c === 0))) ? 6.4 : 4.5;
        const pts = [
          rot(h.cx, h.cy, lx - w, ly - 4.0, h.ang),
          rot(h.cx, h.cy, lx + w, ly - 4.0, h.ang),
          rot(h.cx, h.cy, lx + w, ly + 3.8, h.ang),
          rot(h.cx, h.cy, lx - w, ly + 3.8, h.ang)
        ];
        const waveX = h.side < 0 ? c : 4.5 + c;
        keys.push({ pts, waveX, r, accent: (r === 3 && c === (h.side < 0 ? 3 : 0)) || (r === 0 && c === (h.side < 0 ? 0 : 3)) });
      }
    }
  }
  base.set(buf);

  function drawKey(k, lit) {
    const skirt = k.pts.map(p => [p[0], p[1] + 2.5]);
    poly([k.pts[3], k.pts[2], skirt[2], skirt[3]], K);
    const fill = (x, y) => {
      if (lit > 0.65) return W;
      if (lit > 0.3) return bayer(x, y) < 0.25 ? K : W;
      if (k.accent) return bayer(x, y) < 0.35 ? K : W;
      return bayer(x, y) < 0.64 ? K : W;
    };
    poly(k.pts, fill);
    // Crisp top bevel edge highlight so every key reads 3D!
    line(k.pts[0][0], k.pts[0][1], k.pts[1][0], k.pts[1][1], W, 1);
    if (lit > 0.5) {
      // Glowing tiny center legend bar on active wave keycap
      const cxK = (k.pts[0][0] + k.pts[2][0]) / 2;
      const cyK = (k.pts[0][1] + k.pts[2][1]) / 2;
      px(cxK, cyK, K);
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const wavePos = (t / 48) * 11.5 - 1.5; // sweeping smoothly left -> right!
    buf.set(base);
    cur = buf;

    // Pulse travelling along the top braided cable from left to right
    const pulseIdx = Math.floor((t / 48) * cablePts.length);
    for (let i = Math.max(0, pulseIdx - 4); i <= Math.min(cablePts.length - 1, pulseIdx + 4); i++) {
      const [x, y] = cablePts[i];
      const dist = Math.abs(i - pulseIdx);
      if (dist <= 2) oval(x, y, 2.5, 2.5, W);
    }

    for (const k of keys) {
      const dist = Math.abs((k.waveX + k.r * 0.16) - wavePos);
      const lit = Math.max(0, 1 - dist * 0.52);
      drawKey(k, lit);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return split_ergo_keyboard_mono;
},
function(){
const electric_raclette_grill_mono = (() => {
  // 小皿が並ぶ電気ラクレット機　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(gap, dx, dy, w = 1) { return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? K : W); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Bake static grill chassis, handles, ribbed top plate & sizzling food
  const base = new Uint32Array(N * N);
  buf.fill(0);
  const cx = 78;

  // Chunky wooden/bakelite side carrying handles
  for (const s of [-1, 1]) {
    part(() => {
      rect(cx + s * 51 - (s < 0 ? 8 : 0), 60, 8, 13, (x, y) => {
        return hatch(4, 1, 1, 1)(x, y) === K || y > 68 ? K : W;
      });
    }, K, 2);
  }

  // Main black electric raclette appliance frame
  part(() => {
    // Feet
    rect(cx - 46, 117, 13, 6, K);
    rect(cx + 33, 117, 13, 6, K);
    // Lower base plinth
    rect(cx - 50, 108, 100, 10, (x, y) => bayer(x, y) < (y < 111 ? 0.42 : 0.85) ? K : W);
    // Side pillars flanking glowing recessed raclette chamber
    rect(cx - 50, 68, 14, 42, (x, y) => bayer(x, y) < (x < cx - 44 ? 0.45 : 0.84) ? K : W);
    rect(cx + 36, 68, 14, 42, (x, y) => bayer(x, y) < (x > cx + 43 ? 0.45 : 0.84) ? K : W);
    // Upper iron housing rim
    rect(cx - 51, 58, 102, 14, (x, y) => bayer(x, y) < (y < 61 ? 0.35 : 0.82) ? K : W);
    // Top ribbed cast-iron grill deck (3/4 perspective trapezoid)
    poly([[cx - 43, 42], [cx + 43, 42], [cx + 51, 59], [cx - 51, 59]], (x, y) => {
      const rib = (y % 4 === 0) ? 0.38 : 0.0;
      const d = 0.56 + rib - (59 - y) * 0.015;
      return bayer(x, y) < d ? K : W;
    });
  }, K, 3);

  // Crisp bright bevel edge along front grill lip
  line(cx - 48, 59, cx + 48, 59, W, 2);
  line(cx - 48, 72, cx + 48, 72, W, 1);

  // Small sizzling steak & butter pat resting on top cast-iron plate!
  part(() => {
    oval(cx - 18, 50, 12, 5.0, (x, y) => (y > 51 ? (bayer(x, y) < 0.72 ? K : W) : (bayer(x, y) < 0.35 ? K : W)));
  }, K, 2);
  line(cx - 24, 48, cx - 13, 51, K, 1);
  part(() => {
    rect(cx + 13, 46, 11, 6.5, W);
  }, K, 2);

  base.set(buf);

  function drawCheeseTray(tx, shimmer) {
    // Mini square pan tucked inside glowing lower bay
    part(() => {
      rect(tx - 14, 94, 28, 13, (x, y) => y < 99 ? W : (bayer(x, y) < 0.78 ? K : W));
      // Bubbly melted cheese blanket dripping slightly over front rim!
      for (let x = tx - 13; x <= tx + 13; x++) {
        const drip = Math.sin((x - tx) * 0.45) * 2.0 + 3.0;
        for (let y = 93; y <= 94 + drip; y++) {
          px(x, y, (y > 95 + drip * 0.6 && bayer(x, y) < 0.35) ? K : W);
        }
      }
      // Subtle specular cheese bubble shimmer
      if (shimmer > 0.3) {
        oval(tx - 4 + Math.round(shimmer * 4), 96, 3.2, 1.5, K);
        px(tx - 4 + Math.round(shimmer * 4), 96, W);
      }
    }, K, 2);
    // Angled wooden/bakelite mini-tray handle poking out towards viewer
    const dir = tx < cx ? -1 : 1;
    part(() => {
      line(tx, 107, tx + dir * 11, 129, (x, y) => hatch(3, 1, -dir, 1)(x, y) === K ? K : W, 5);
    }, K, 2);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const heat = 0.55 + 0.45 * Math.sin(ph);

    buf.set(base);
    cur = buf;

    // Glowing recessed interior chamber (smooth Bayer heat wave from glowing red coil!)
    for (let y = 73; y <= 107; y++) {
      const dist = Math.abs(y - 78);
      for (let x = cx - 35; x <= cx + 35; x++) {
        const glow = Math.max(0, 1 - dist / (22 + heat * 12));
        const d = 0.92 - glow * (0.72 + heat * 0.22);
        buf[y * N + x] = bayer(x, y) < d ? K : W;
      }
    }
    // Glowing electric heating coil bar near top of bay
    rect(cx - 32, 76, 64, 4, W);
    if (heat < 0.35) rect(cx - 32, 76, 64, 1, (x, y) => bayer(x, y) < 0.35 ? K : W);

    // Two mini cheese trays with handles
    drawCheeseTray(cx - 18, (Math.sin(ph) + 1) * 0.5);
    drawCheeseTray(cx + 18, (Math.sin(ph + 2.1) + 1) * 0.5);

    // 3 rising curly woodcut steam wisps floating above grill plate!
    for (let i = 0; i < 3; i++) {
      const sx = cx - 23 + i * 23;
      const life = ((t / 48) + i * 0.33) % 1;
      const yBot = 39 - life * 14;
      const pts = 10;
      for (let k = 0; k < pts; k++) {
        const u = k / pts;
        const yy = yBot - k * 1.4;
        if (yy < 15) continue;
        const xx = sx + Math.sin(u * Math.PI * 2 + ph + i) * 3.5;
        if (life > 0.72 && bayer(xx, yy) < (life - 0.72) * 3.2) continue;
        rect(xx - 1, yy, 3, 2, K);
        px(xx, yy, W);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_raclette_grill_mono;
},
function(){
const tin_windup_ladybug_mono = (() => {
  // ぜんまい仕掛けの赤いテントウムシ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const B4 = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).map(v => (v + 0.5) / 16);

  function bayer(x, y) { return B4[(y & 3) * 4 + (x & 3)]; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 10 && y >= 10 && x <= N - 11 && y <= N - 11) buf[y * N + x] = c;
  }
  function ovalFill(cx, cy, rx, ry, colFn) {
    const y0 = Math.max(10, Math.ceil(cy - ry - 0.5));
    const y1 = Math.min(N - 11, Math.floor(cy + ry + 0.5));
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (v * v > 1) continue;
      const hw = rx * Math.sqrt(1 - v * v);
      const x0 = Math.max(10, Math.ceil(cx - hw));
      const x1 = Math.min(N - 11, Math.floor(cx + hw));
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const c = colFn(x, y, (x - cx) / rx, v);
        if (c) buf[row + x] = c;
      }
    }
  }
  function ovalOutline(cx, cy, rx, ry, thick, colFn) {
    ovalFill(cx, cy, rx + thick, ry + thick, () => K);
    ovalFill(cx, cy, rx, ry, colFn);
  }
  function rectOutline(x, y, w, h, thick, colFn) {
    for (let yy = Math.round(y - thick); yy < Math.round(y + h + thick); yy++) {
      for (let xx = Math.round(x - thick); xx < Math.round(x + w + thick); xx++) {
        if (xx < 10 || yy < 10 || xx > N - 11 || yy > N - 11) continue;
        if (xx >= x && xx < x + w && yy >= y && yy < y + h) {
          const c = colFn(xx, yy);
          if (c) buf[yy * N + xx] = c;
        } else buf[yy * N + xx] = K;
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 2) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const r = Math.max(0, (w - 1) * 0.5);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ovalFill(x, y, r, r, () => c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const px1 = cx + Math.cos(a) * rx, py1 = cy + Math.sin(a) * ry;
      line(px0, py0, px1, py1, c, w);
      px0 = px1; py0 = py1;
    }
  }

  const spots = [
    [-0.45, -0.35, 0.19], [0.05, -0.58, 0.18],
    [0.48, -0.32, 0.19], [-0.15, -0.05, 0.20],
    [0.32, 0.08, 0.17], [0.72, -0.06, 0.14]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const step = Math.sin(ph * 4);
    const bounce = Math.round(Math.abs(Math.sin(ph * 2)) * -3.0);
    const rock = Math.sin(ph * 4) * 1.2;
    const cx = 82;
    const baseY = 112 + bounce;

    buf.fill(0);

    // Subtle ground contact stipple shadow
    ovalFill(78, 125, 45, 5.5, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      return bayer(x, y) < (1 - d) * 0.56 ? K : 0;
    });

    // Classic silver wind-up butterfly key mounted cleanly on top of shell
    const spin = Math.cos(ph * 2);
    const wingW = 4.5 + Math.abs(spin) * 13.5;
    // Key shaft stem
    rectOutline(cx + 2, baseY - 62, 8, 22, 2.5, (x, y) => x < cx + 5 ? W : (bayer(x, y) < 0.58 ? K : W));
    // Twin metal key ears (butterfly shape, tighter so clearly a wind-up key!)
    for (const s of [-1, 1]) {
      const kx = cx + 6 + s * (wingW + 1.5);
      const ky = baseY - 72;
      ovalOutline(kx, ky, Math.max(3.5, wingW * 0.62), 9.5, 2.6, (x, y) => y > ky + 2 ? (bayer(x, y) < 0.52 ? K : W) : W);
      if (wingW > 8) {
        ovalFill(kx, ky, Math.max(1.5, wingW * 0.28), 4.2, () => K);
        ovalFill(kx, ky, Math.max(0.8, wingW * 0.16), 2.5, () => 0);
      }
    }
    ovalOutline(cx + 6, baseY - 72, 4.8, 5.5, 2.2, (x, y) => x < cx + 5.5 ? W : (bayer(x, y) < 0.55 ? K : W));

    // 3 cute stubby walking tin legs underneath
    const legXs = [cx - 26, cx + 2, cx + 28];
    for (let i = 0; i < 3; i++) {
      const off = i === 1 ? Math.PI : 0;
      const swing = Math.sin(ph * 4 + off) * 5.0;
      const lift = Math.max(0, Math.cos(ph * 4 + off)) * 3.5;
      line(legXs[i], baseY - 4, legXs[i] + swing, 121 - lift, K, 4.5);
      ovalOutline(legXs[i] + swing - 1.5, 122 - lift, 5.5, 3.2, 1.8, (x, y) => y < 121 - lift ? (bayer(x, y) < 0.45 ? K : W) : K);
    }

    // Cute curved antennae facing left
    const antNod = Math.sin(ph * 2) * 2.2;
    for (const [ox, oy] of [[-4, -20], [4, -23]]) {
      line(38 + ox, baseY - 12 + oy * 0.5, 26 + ox, baseY - 35 + antNod, K, 2.8);
      ovalOutline(24 + ox, baseY - 38 + antNod, 4, 4, 1.8, (x) => x < 23 + ox ? W : K);
    }

    // Black tin head dome on the left front
    ovalOutline(41, baseY - 17 + rock * 0.3, 16.5, 20, 3.0, (x, y, u, v) => {
      if (u < -0.25 && v < -0.2 && v > -0.65) return W;
      return bayer(x, y) < 0.86 ? K : W;
    });
    // Bright cheerful toy eye
    ovalOutline(34.5, baseY - 20 + rock * 0.3, 5.2, 6.2, 1.8, () => W);
    ovalFill(33.5, baseY - 20 + rock * 0.3, 2.8, 3.5, () => K);
    px(32.5, baseY - 21.5 + rock * 0.3, W);
    arc(35, baseY - 9, 5, 3.5, 0.3, 1.5, W, 1);

    // Main glossy red tin dome shell! (fast analytical half-ellipse)
    const shellCx = cx + 2;
    const shellCy = baseY - 5;
    const shellRx = 43.5;
    const shellRy = 39;
    for (let y = Math.round(shellCy - shellRy - 3); y <= Math.round(baseY + 4); y++) {
      const v = (y - shellCy) / shellRy;
      if (v < -1.1) continue;
      const hwOut = (shellRx + 3) * Math.sqrt(Math.max(0, 1 - Math.pow((y - shellCy) / (shellRy + 3), 2)));
      const hwIn = v >= -1 ? shellRx * Math.sqrt(Math.max(0, 1 - v * v)) : 0;
      const row = y * N;
      for (let x = Math.round(shellCx - hwOut); x <= Math.round(shellCx + hwOut); x++) {
        if (x < 10 || x > N - 11 || y < 10 || y > N - 11) continue;
        if (y > baseY + 1 || Math.abs(x - shellCx) > hwIn) {
          buf[row + x] = K;
          continue;
        }
        const u = (x - shellCx) / shellRx;
        let d = 0.28 + Math.max(0, (u + 0.2) * 0.26) + Math.max(0, (v + 0.4) * 0.36);
        if (y > baseY - 10) d = 0.72;
        if (y < baseY - 9) {
          for (let i = 0; i < spots.length; i++) {
            const s = spots[i];
            if (Math.hypot((u - s[0]) / s[2], (v - s[1]) / (s[2] * 0.9)) < 1.0) { d = 1.0; break; }
          }
        }
        buf[row + x] = bayer(x, y) < (d > 0.88 && d < 1.0 ? 0.88 : d) ? K : W;
      }
    }
    // Lower tin chassis rim trim highlight
    line(shellCx - shellRx + 3, baseY - 5, shellCx + shellRx - 3, baseY - 5, W, 1.5);
    // Sweeping enameled glossy white highlight crescent across top-left of tin dome
    arc(shellCx - 3, shellCy - 2, 31, 27, Math.PI * 1.12, Math.PI * 1.56, W, 4.2);
    arc(shellCx - 3, shellCy - 2, 25, 21, Math.PI * 1.18, Math.PI * 1.32, W, 1.8);

    // Subtle tiny chug dust puff behind ladybug
    if (Math.abs(step) > 0.4) {
      const pxX = 132 + Math.round(Math.abs(step) * 3.5);
      ovalOutline(pxX, 117, 3.8, 3.4, 1.2, () => W);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_windup_ladybug_mono;
},
function(){
const ceramic_butter_bell_crock_mono = (() => {
  // 水で密閉する陶器のバター壺　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 2) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let px0 = cx + Math.cos(a0) * rx, py0 = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const px1 = cx + Math.cos(a) * rx, py1 = cy + Math.sin(a) * ry;
      line(px0, py0, px1, py1, c, w);
      px0 = px1; py0 = py1;
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Bake static cream ceramic crock cup base
  const crockBase = new Uint32Array(N * N);
  const cx = 78;
  buf.fill(0);

  // Subtle base table shadow
  oval(cx, 130, 44, 6.5, (x, y) => {
    const d = Math.hypot((x - cx) / 44, (y - 130) / 6.5);
    return bayer(x, y) < (1 - d) * 0.55 ? K : 0;
  });

  // Main ceramic cream crock pot
  part(() => {
    for (let y = 79; y <= 126; y++) {
      const v = (y - 79) / 47;
      // Gently rounded pottery silhouette narrowing slightly at foot
      const hw = 40 + Math.sin(v * Math.PI) * 8 - (v > 0.72 ? (v - 0.72) * 28 : 0);
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        // Creamy sunlit pottery gradient (crisp white left, soft Bayer shade right!)
        let d = Math.max(0, (u + 0.1) * 0.52 + (v > 0.78 ? (v - 0.78) * 1.4 : 0));
        // Subtle blue-water seal tint band visible inside translucent rim mid-section
        if (v > 0.18 && v < 0.44) {
          d = Math.max(d, 0.16 + Math.max(0, u * 0.35));
          if (v < 0.21) d = 0.05; // crisp glistening water meniscus line
        }
        // Subtle wheel-thrown groove rings
        if (Math.abs(v - 0.85) < 0.03) d += 0.32;
        if (u < -0.35 && v > 0.1 && v < 0.8) d = 0; // clean ceramic highlight
        px(x, y, bayer(x, y) < d ? K : W);
      }
    }
    // Lower pottery foot ring
    oval(cx, 125, 34, 6, (x, y) => {
      const u = (x - cx) / 34;
      return bayer(x, y) < 0.24 + Math.max(0, u + 0.2) * 0.52 ? K : W;
    });
  }, K, 3);

  // Dark hollow opening rim at top of crock (visible when lid lifts!)
  oval(cx, 80, 39, 10, (x, y) => {
    const u = (x - cx) / 39;
    return bayer(x, y) < 0.2 + Math.max(0, u * 0.35) ? K : W;
  });
  oval(cx, 80, 33, 7.5, (x, y) => {
    const d = Math.hypot((x - cx) / 33, (y - 80) / 7.5);
    return bayer(x, y) < 0.72 + (1 - d) * 0.18 ? K : W;
  });
  // Soft water surface sheen ellipse inside crock
  oval(cx - 7, 82, 15, 2.8, tone(0.18));
  function tone(d) { return (x, y) => bayer(x, y) < d ? K : W; }

  // Crisp pottery rim lip highlight
  arc(cx, 80, 38, 9.5, 0.15, Math.PI - 0.15, W, 2);
  arc(cx, 81, 38, 9.5, 0.15, Math.PI - 0.15, K, 1);

  // Subtle decorative horizontal band on crock belly
  arc(cx, 99, 46, 9.5, 0.12, Math.PI - 0.12, K, 1);
  arc(cx, 103, 47, 9.5, 0.12, Math.PI - 0.12, tone(0.45), 2);
  crockBase.set(buf);

  function drawLid(lift, glintU) {
    const lidY = 75 - lift;
    part(() => {
      // Slightly overhanging flared blue-glazed bell lid skirt
      oval(cx, lidY, 44, 10, (x, y) => {
        const u = (x - cx) / 44;
        const d = 0.28 + Math.max(0, u + 0.18) * 0.45 + (y > lidY + 2 ? 0.25 : 0);
        return bayer(x, y) < d ? K : W;
      });
      // Domed glazed bell cap curving gracefully up toward knob
      for (let y = Math.round(lidY - 33); y <= Math.round(lidY); y++) {
        const v = (lidY - y) / 33;
        const hw = 44 * Math.pow(Math.max(0, 1 - Math.pow(v, 1.8)), 0.56);
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const u = (x - cx) / Math.max(1, hw);
          let d = 0.34 + Math.max(0, (u + 0.12) * 0.42) + (1 - v) * 0.08;
          // Glossy glazed ceramic sweeping specular band!
          if (Math.abs(u - glintU) < 0.14 && v > 0.12 && v < 0.88) d = 0.0;
          if (u < -0.52 && v > 0.16 && v < 0.78) d = 0.05;
          px(x, y, bayer(x, y) < Math.min(0.84, d) ? K : W);
        }
      }
      // Knob neck collar
      rect(cx - 7.5, lidY - 40, 15, 9, (x, y) => (x < cx - 1 ? W : (bayer(x, y) < 0.55 ? K : W)));
      // Chunky round glazed top knob finial
      oval(cx, lidY - 46, 11.5, 9.5, (x, y) => {
        const u = (x - cx) / 11.5;
        const v = (y - (lidY - 46)) / 9.5;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z);
        if (Math.hypot(u + 0.35, v + 0.38) < 0.34) return W;
        return bayer(x, y) < 0.76 - l * 0.62 ? K : W;
      });
    }, K, 3);

    // Crisp rim bevel highlighting lid overhang
    arc(cx, lidY, 43, 8.5, 0.25, Math.PI - 0.25, K, 1);
    arc(cx, lidY + 2, 42, 8.5, 0.35, Math.PI - 0.35, W, 2);
  }

  function star(sx, sy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(sx + i, sy, W); px(sx, sy + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(sx - k, sy - k, k * 2 + 1, k * 2 + 1, W);
    }, K, 1);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    // Lid floats delicately up and settles down!
    const lift = Math.max(0, Math.sin(ph)) * 10;
    const glintU = -0.65 + (t / 48) * 1.3;

    buf.set(crockBase);
    cur = buf;
    drawLid(lift, glintU);

    // Crisp enamel glaze sparkle dancing along lid shoulder
    const sp1 = Math.max(0, Math.sin(ph * 2 - 0.4));
    if (sp1 > 0.35) star(cx - 24, 54 - lift, 2 + sp1 * 6);
    const sp2 = Math.max(0, Math.sin(ph * 2 + 2.2));
    if (sp2 > 0.45) star(cx + 12, 24 - lift, 2 + sp2 * 5);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_butter_bell_crock_mono;
},
function(){
const gymnastic_hoop_spin_mono = (() => {
  // 新体操のきらめく黄金フープ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const B4 = new Float32Array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).map(v => (v + 0.5) / 16);

  function star(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      const a = cx + i, b = cy + i;
      if (a >= 12 && a <= N - 13) {
        buf[cy * N + a] = Math.abs(i) <= r ? W : K;
        buf[(cy - 1) * N + a] = K;
        buf[(cy + 1) * N + a] = K;
      }
      if (b >= 12 && b <= N - 13) {
        buf[b * N + cx] = Math.abs(i) <= r ? W : K;
        buf[b * N + (cx - 1)] = K;
        buf[b * N + (cx + 1)] = K;
      }
    }
    const k = Math.max(1, Math.floor(r / 3));
    for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) {
      buf[(cy + j) * N + (cx + i)] = W;
    }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    const cx = 78, cy = 78;
    const tilt = Math.sin(ph) * 0.34;
    const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
    const rx = 45 + Math.cos(ph * 2) * 6;
    const ry = 53 - Math.cos(ph * 2) * 2;
    const invRx = 1 / rx, invRy = 1 / ry;
    const tubeR = 6.9;
    const outerLimit = tubeR + 2.6;
    const minR = Math.min(rx, ry) - outerLimit - 2;
    const maxR = Math.max(rx, ry) + outerLimit + 2;
    const minR2 = minR * minR, maxR2 = maxR * maxR;

    buf.fill(0);

    const x0 = Math.max(12, Math.floor(cx - maxR));
    const x1 = Math.min(N - 13, Math.ceil(cx + maxR));
    const y0 = Math.max(12, Math.floor(cy - maxR));
    const y1 = Math.min(N - 13, Math.ceil(cy + maxR));

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const dy2 = dy * dy;
      const row = y * N;
      const byRow = (y & 3) * 4;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const r2 = dx * dx + dy2;
        if (r2 < minR2 || r2 > maxR2) continue;

        const lx = dx * cosT + dy * sinT;
        const ly = -dx * sinT + dy * cosT;
        const ang = Math.atan2(ly * invRy, lx * invRx);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const ex = ca * rx, ey = sa * ry;
        const d = Math.hypot(lx - ex, ly - ey);
        if (d > outerLimit) continue;
        if (d >= tubeR) { buf[row + x] = K; continue; }

        const radial = Math.hypot(lx, ly) - Math.hypot(ex, ey);
        const u = radial / tubeR;
        const band = Math.sin(ang * 6.0 + u * 2.1 - ph * 2.0);
        if (band > -0.14 && band < 0.14) { buf[row + x] = K; continue; }

        const light = Math.max(0, -ca * 0.35 - sa * 0.45 + (1 - Math.abs(u)) * 0.55);
        let dDark;
        if (band > 0) {
          dDark = 0.58 - light * 0.3 + (u > 0.35 ? 0.22 : 0);
        } else {
          dDark = (u < -0.25 && u > -0.6) ? 0 : 0.14 - light * 0.2 + (u > 0.5 ? 0.26 : 0);
        }
        buf[row + x] = B4[byRow + (x & 3)] < dDark ? K : W;
      }
    }

    // Dynamic orbiting sparkles kept strictly inside margin
    for (let i = 0; i < 3; i++) {
      const sa = ph + i * 2.094395;
      const sx = cx + (Math.cos(sa) * rx * cosT - Math.sin(sa) * ry * sinT);
      const sy = cy + (Math.cos(sa) * rx * sinT + Math.sin(sa) * ry * cosT);
      const pulse = Math.max(0, Math.sin(ph * 3 + i * 2.1));
      if (pulse > 0.3) star(sx, sy, 2 + pulse * 5);
    }

    // Subtle speed arcs near hoop
    for (const s of [-1, 1]) {
      const arcAng = ph + (s > 0 ? 0 : Math.PI);
      for (let k = 2; k < 8; k++) {
        const a = arcAng + k * 0.05;
        const ax = Math.round(cx + Math.cos(a) * (rx + 9));
        const ay = Math.round(cy + Math.sin(a) * (ry + 6));
        if (ax >= 12 && ax <= N - 13 && ay >= 12 && ay <= N - 13) buf[ay * N + ax] = K;
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return gymnastic_hoop_spin_mono;
},
function(){
const pedestrian_count_clock_mono = (() => {
  // 残り時間を示す歩行者カウント灯　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function rrect(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(0, r - i, i - (w - 1 - r));
        const dy = Math.max(0, r - j, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + 0.4) px(x + i, y + j, c);
      }
    }
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Bake static tall vertical black signal housing with visors & pole mount
  const base = new Uint32Array(N * N);
  const cx = 78;
  buf.fill(0);

  // Side visor hood flanges
  for (const s of [-1, 1]) {
    part(() => {
      rect(s < 0 ? cx - 44 : cx + 33, 27, 11, 36, (x, y) => bayer(x, y) < 0.78 ? K : W);
      rect(s < 0 ? cx - 44 : cx + 33, 73, 11, 36, (x, y) => bayer(x, y) < 0.78 ? K : W);
    }, K, 2);
  }
  // Bottom mounting post & collar
  part(() => {
    rect(cx - 12, 120, 24, 9, (x, y) => bayer(x, y) < (x < cx - 3 ? 0.52 : 0.88) ? K : W);
    rect(cx - 8, 128, 16, 13, (x, y) => bayer(x, y) < (x < cx - 2 ? 0.45 : 0.88) ? K : W);
  }, K, 3);

  // Main black vertical signal cabinet
  part(() => {
    rrect(cx - 34, 15, 68, 108, 10, (x, y) => {
      const grainLine = (x % 7 === 0) ? 0.1 : 0;
      const d = 0.82 + (x > cx + 10 ? 0.1 : 0) - (x < cx - 26 ? 0.25 : 0) + grainLine;
      return bayer(x, y) < Math.min(0.95, d) ? K : W;
    });
  }, K, 3);

  // Crisp bright chamfer highlights along left edge & top roof
  line(cx - 25, 17, cx + 25, 17, W, 2);
  line(cx - 31, 24, cx - 31, 114, W, 1);

  // Upper signal pane bezel recess
  rrect(cx - 25, 24, 50, 44, 5, K);
  rect(cx - 23, 26, 46, 40, (x, y) => bayer(x, y) < 0.90 ? K : W);
  // Subtle visor shadow hood rim across top of upper lens
  rect(cx - 24, 25, 48, 3, W);
  line(cx - 23, 66, cx + 23, 66, W, 1);

  // Lower countdown bar pane bezel recess
  rrect(cx - 25, 74, 50, 42, 5, K);
  rect(cx - 23, 76, 46, 38, (x, y) => bayer(x, y) < 0.92 ? K : W);
  rect(cx - 24, 75, 48, 3, W);
  line(cx - 23, 114, cx + 23, 114, W, 1);

  base.set(buf);

  function drawWalker(stride, lit) {
    const col = lit ? W : (x, y) => bayer(x, y) < 0.28 ? K : W;
    // Head
    oval(cx, 35, 4.5, 4.5, col);
    // Torso
    line(cx, 40, cx, 50, col, 4);
    // Swinging arms
    line(cx, 42, cx - 7 + stride * 4, 49, col, 3);
    line(cx, 42, cx + 7 - stride * 4, 49, col, 3);
    // Striding legs!
    line(cx - 1, 50, cx - 7 - stride * 5, 62, col, 3);
    line(cx + 1, 50, cx + 7 + stride * 5, 62, col, 3);
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    const ph = (t / 48) * Math.PI * 2;
    buf.set(base);
    cur = buf;

    // Upper walking icon gently strides across the lit lens (blinks gently when almost out!)
    const barsLeft = Math.max(0, 6 - Math.floor((t / 42) * 6));
    const urgentBlink = barsLeft <= 1 ? (Math.floor(t / 3) % 2 === 0) : true;
    const stride = Math.sin(ph * 2);
    // Subtle backlit halo dots around lit walking person
    if (urgentBlink) {
      oval(cx, 47, 17, 16, (x, y) => {
        const d = Math.hypot((x - cx) / 17, (y - 47) / 16);
        return bayer(x, y) < 0.90 - (1 - d) * 0.25 ? K : W;
      });
      drawWalker(stride, true);
    }

    // 6 luminous horizontal countdown meter bars stepping down smoothly (ZERO text/digits!)
    for (let i = 0; i < 6; i++) {
      const barY = 80 + i * 5.8;
      const idxFromBottom = 5 - i;
      const isActive = idxFromBottom < barsLeft;
      const flash = isActive && (barsLeft <= 1) ? urgentBlink : isActive;
      if (flash) {
        rect(cx - 18, Math.round(barY), 36, 4, W);
        // Subtle crisp center bright strip
        rect(cx - 16, Math.round(barY) + 1, 32, 2, W);
      } else {
        // Extinguished louvered bar slot (subtle dark stipple)
        rect(cx - 18, Math.round(barY), 36, 4, (x, y) => (x % 3 === 0 && y % 2 === 0) ? W : K);
      }
    }

    // Tiny subtle visor glint on housing top edge
    const gx = cx - 18 + Math.round((t / 48) * 36);
    if (gx < cx + 22) rect(gx, 16, 4, 2, W);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pedestrian_count_clock_mono;
},
function(){
const stained_glass_cullet_mono = (() => {
  // 色とりどりのステンドガラス塊　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(gap, dx, dy, w = 1) { return (x, y) => ((((x * dx + y * dy) % gap) + gap) % gap < w ? K : W); }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else rect(Math.round(x), Math.round(y), w, w, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function outlinePoly(pts, c = K, w = 2) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      line(a[0], a[1], b[0], b[1], c, w);
    }
  }
  function facet(pts, mode, val) {
    poly(pts, (x, y) => {
      if (mode === "white") return bayer(x, y) < val ? K : W;
      if (mode === "hatch1") return hatch(4, 1, 1, 1)(x, y);
      if (mode === "hatch2") return hatch(3, 1, -1, 1)(x, y);
      if (mode === "cross") return (hatch(4, 1, 1, 1)(x, y) === K || hatch(4, 1, -1, 1)(x, y) === K) ? K : W;
      return bayer(x, y) < val ? K : W;
    });
    // Crisp glass edge white highlight on top/left segment + ink outline
    line(pts[0][0], pts[0][1] + 2, pts[1][0], pts[1][1] + 2, W, 1);
    outlinePoly(pts, K, 2);
  }
  function part(draw, edge = K, t = 3) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= e && !hit; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) hit = true;
        }
        if (hit) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Bake static faceted pile of jewel-like stained glass cullet chunks!
  const base = new Uint32Array(N * N);
  buf.fill(0);

  // Subtle base contact shadow
  oval(78, 128, 56, 7, (x, y) => {
    const d = Math.hypot((x - 78) / 56, (y - 128) / 7);
    return bayer(x, y) < (1 - d) * 0.55 ? K : 0;
  });

  // Back top pale sky-blue glass prism
  part(() => {
    facet([[68, 28], [95, 36], [85, 62], [58, 56]], "white", 0.08);
    facet([[68, 28], [58, 56], [42, 48], [52, 34]], "hatch1", 0.35);
  }, K, 3);

  // Back right large deep sapphire shard
  part(() => {
    facet([[95, 36], [123, 45], [116, 86], [86, 68]], "hatch2", 0.5);
    facet([[123, 45], [134, 69], [116, 86]], "cross", 0.7);
  }, K, 3);

  // Back left emerald green chunk
  part(() => {
    facet([[36, 48], [58, 56], [52, 82], [28, 72]], "white", 0.25);
    facet([[28, 72], [52, 82], [44, 102], [22, 92]], "hatch1", 0.45);
  }, K, 3);

  // Left amber-gold cullet slab leaning forward
  part(() => {
    facet([[19, 86], [45, 76], [54, 114], [24, 122]], "white", 0.14);
    facet([[45, 76], [62, 88], [54, 114]], "bayer", 0.36);
    facet([[24, 122], [54, 114], [48, 127], [28, 126]], "bayer", 0.72);
  }, K, 3);

  // Center prominent crimson-red jewel block (strong focal hatching!)
  part(() => {
    facet([[56, 58], [86, 52], [93, 94], [58, 98]], "bayer", 0.52);
    facet([[56, 58], [58, 98], [46, 88], [49, 64]], "white", 0.22);
    facet([[86, 52], [100, 66], [93, 94]], "cross", 0.72);
    // Crisp internal refraction stripe across crimson face
    line(62, 65, 84, 62, W, 2);
    line(60, 74, 77, 72, W, 1);
  }, K, 3);

  // Right foreground warm amber-ochre shard
  part(() => {
    facet([[94, 74], [131, 82], [137, 114], [99, 126]], "white", 0.18);
    facet([[131, 82], [137, 114], [116, 124]], "bayer", 0.42);
    facet([[94, 74], [99, 126], [85, 114], [87, 84]], "hatch2", 0.52);
  }, K, 3);

  // Bottom foreground mint-emerald crystal wedge
  part(() => {
    facet([[56, 98], [89, 96], [96, 124], [61, 126]], "white", 0.06);
    facet([[56, 98], [61, 126], [49, 118]], "bayer", 0.35);
    facet([[89, 96], [99, 112], [96, 124]], "hatch1", 0.4);
  }, K, 3);

  base.set(buf);

  function glint(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r / 3));
      rect(cx - k, cy - k, k * 2 + 1, k * 2 + 1, W);
      line(cx - r * 0.45, cy - r * 0.45, cx + r * 0.45, cy + r * 0.45, W, 1);
    }, K, 1);
  }

  const glintSpots = [
    [68, 28, 0], [119, 48, 8], [56, 58, 15],
    [94, 74, 22], [29, 82, 29], [74, 102, 36], [128, 92, 42]
  ];

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    buf.set(base);
    cur = buf;

    // Razor-sharp diamond glints popping across facet edges sequentially!
    for (const [gx, gy, lag] of glintSpots) {
      let dt = (t - lag + 48) % 48;
      if (dt < 10) {
        const s = Math.sin((dt / 10) * Math.PI);
        glint(gx, gy, 2 + s * 9);
      }
    }

    // Subtle refracted sheen sweeping across the foreground crimson face
    const sweepX = 56 + ((t * 1.5) % 34);
    for (let y = 62; y <= 92; y++) {
      const sx = Math.round(sweepX + (y - 76) * 0.3);
      if (sx > 58 && sx < 90) buf[y * N + sx] = W;
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_cullet_mono;
}
]);
