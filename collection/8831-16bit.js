window.pixelBatch("8831-16bit",[
function(){
const ani_toy_poodle_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const APR = [hex("#7a391b"), hex("#ab5a2a"), hex("#d68145"), hex("#f2ae74"), hex("#ffd3a6"), hex("#ffecd4")];
  const PINK = [hex("#bf4c63"), hex("#f28599")];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function curlShade(u, v, brightBias = 0) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.42 * u - 0.52 * v + 0.72 * z + brightBias;
    if (l > 0.88) return APR[5];
    if (l > 0.62) return APR[4];
    if (l > 0.36) return APR[3];
    if (l > 0.1) return APR[2];
    if (l > -0.18) return APR[1];
    return APR[0];
  }
  function puff(cx, cy, r, bias = 0) {
    ell(cx, cy, r, r, (u, v) => curlShade(u, v, bias));
    // Soft curly dimple crease underneath
    put(cx + r * 0.3, cy + r * 0.55, APR[0]);
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const wag = Math.sin(ph * 4) * 3.0;
    const tilt = Math.sin(ph) * 0.095;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const bounce = Math.sin(ph * 2) > 0.3 ? -1 : 0;
    const blink = (f === 28 || f === 31) ? 1 : (f === 29 || f === 30 ? 2 : 0);

    buf.fill(0);

    // 1. Adorable fluffy round pom-pom bobtail wagging fast on left!
    layer(() => {
      const tx = 18 + wag * 0.65;
      const ty = 43 - Math.abs(wag) * 0.25;
      puff(tx, ty, 5.2, 0.08);
      puff(tx - 2.5, ty - 2, 2.8, 0.12);
      puff(tx + 2, ty - 2.5, 2.6, 0.1);
      puff(tx - 1, ty + 2.5, 2.8, -0.08);
    });

    // 2. Fluffy curly poodle torso & rounded haunch
    layer(() => {
      ell(30, 46, 11.2, 9.8, curlShade);
      // Curly wool cloud scallops along back and belly
      puff(23, 44, 4.4, 0.05);
      puff(27, 39, 4.2, 0.1);
      puff(34, 40, 4.8, 0.08);
      puff(39, 45, 5.0, 0.06);
      puff(29, 51, 4.8, -0.05);
      puff(36, 51, 4.6, -0.05);
      // Big plush rounded chest cloud
      puff(40, 39 + bounce * 0.4, 5.8, 0.14);
      puff(35, 38 + bounce * 0.4, 4.6, 0.12);
    });

    // 3. Cute poodle legs with fluffy pom-pom ankle bracelets!
    layer(() => {
      // Back paw
      ell(25, 55, 3.6, 4.5, curlShade);
      puff(25, 58, 3.5, -0.04);
      // Front left leg + fluffy pom paw
      ell(33, 52, 3.2, 5.5, curlShade);
      puff(33, 56.5, 3.6, 0.04);
      puff(34.5, 59, 2.6, 0.02);
      // Front right leg + fluffy pom paw
      ell(41, 52, 3.2, 5.5, curlShade);
      puff(41, 56.5, 3.6, 0.02);
      puff(42.5, 59, 2.6, 0.0);
    });

    // 4. Rotated curly fluffy head, poodle topknot crown & cloud floppy ears!
    const px0 = 38, py0 = 32 + bounce;
    const hlay = new Uint32Array(N * N);
    lay.fill(0); target = lay;
    const hy = 23 + bounce;

    // Fluffy cloud-like hanging poodle ears framing cheeks
    puff(23, hy + 1, 5.2, -0.06);
    puff(22, hy + 5.5, 5.0, -0.1);
    puff(24, hy + 9.5, 4.2, -0.12);
    puff(51, hy + 1.5, 5.0, -0.08);
    puff(52, hy + 6, 4.8, -0.12);
    puff(50, hy + 9.5, 4.0, -0.14);

    // Core oval head
    ell(37.5, hy, 12.2, 10.6, curlShade);

    // Lush fluffy poodle topknot puff clusters across crown!
    puff(30, hy - 7.5, 5.2, 0.14);
    puff(37.5, hy - 9.5, 6.2, 0.18);
    puff(45, hy - 7.2, 5.0, 0.12);
    puff(33.5, hy - 11.2, 3.6, 0.18);
    puff(41.5, hy - 10.8, 3.6, 0.16);
    // Soft puffy cheek curls
    puff(27, hy + 4.5, 4.5, 0.06);
    puff(48, hy + 4.5, 4.4, 0.04);
    // Plump teddy-bear muzzle puff
    ell(39.5, hy + 4.5, 6.8, 5.2, (u, v) => curlShade(u, v, 0.22));
    // Soft curly inner line accents
    put(34, hy - 10, APR[1]); put(40, hy - 11, APR[1]); put(30, hy - 5, APR[1]);

    // Inverse-map rotate head smoothly around neck pivot
    for (let y = 3; y <= 40; y++) {
      for (let x = 12; x <= 62; x++) {
        const sx = Math.round(px0 + (x - px0) * ca + (y - py0) * sa);
        const sy = Math.round(py0 - (x - px0) * sa + (y - py0) * ca);
        if (sx >= 2 && sy >= 2 && sx < N - 2 && sy < N - 2) {
          const c = lay[sy * N + sx];
          if (c) hlay[y * N + x] = c;
        }
      }
    }
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (hlay[i]) continue;
        if (hlay[i - 1] || hlay[i + 1] || hlay[i - N] || hlay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (hlay[i]) buf[i] = hlay[i];

    // 5. Glossy round teddy-bear button eyes, shiny nose & tiny pink smile!
    target = buf;
    const rot = (lx, ly) => [px0 + (lx - px0) * ca - (ly - py0) * sa, py0 + (lx - px0) * sa + (ly - py0) * ca];
    const [e1x, e1y] = rot(33.5, hy + 0.5);
    const [e2x, e2y] = rot(44.5, hy + 0.5);
    for (const [ex, ey] of [[e1x, e1y], [e2x, e2y]]) {
      if (blink === 2) {
        put(ex - 2, ey, K); put(ex - 1, ey + 1, K); put(ex, ey + 1, K); put(ex + 1, ey + 1, K); put(ex + 2, ey, K);
      } else {
        ell(ex, ey, 2.7, blink === 1 ? 1.8 : 2.9, K);
        put(ex - 1, ey - 1, W); put(ex, ey - 1, W);
        put(ex + 1, ey + 1, hex("#7d5f66"));
      }
    }
    const [nx, ny] = rot(39.8, hy + 3.2);
    ell(nx, ny, 2.4, 1.8, K);
    put(nx - 0.8, ny - 0.6, W); put(nx + 0.2, ny - 0.6, hex("#9c93ad"));

    const [mx, my] = rot(39.8, hy + 6.4);
    put(mx - 2, my - 0.5, K); put(mx - 1, my + 0.4, K);
    put(mx, my + 0.4, K); put(mx + 1, my + 0.4, K); put(mx + 2, my - 0.5, K);
    // Cute tiny peeking pink tongue!
    put(mx - 0.5, my + 1.4, PINK[1]); put(mx + 0.5, my + 1.4, PINK[1]);
    put(mx, my + 2.1, PINK[0]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_toy_poodle_16bit;
},
function(){
const ani_golden_retriever_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const GLD = [hex("#6b380d"), hex("#9e5c16"), hex("#cf8321"), hex("#edac34"), hex("#ffd05c"), hex("#ffeda3")];
  const PINK = [hex("#bd4058"), hex("#eb7188"), hex("#ffb5c2")];
  const EYE = hex("#3d2218");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function tri(a, b, c, fn) {
    const minY = Math.floor(Math.min(a[1], b[1], c[1]));
    const maxY = Math.ceil(Math.max(a[1], b[1], c[1]));
    const minX = Math.floor(Math.min(a[0], b[0], c[0]));
    const maxX = Math.ceil(Math.max(a[0], b[0], c[0]));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.1) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w2 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) put(x, y, fn(w1, w2, w3));
      }
    }
  }
  function goldShade(u, v, bias = 0) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.4 * u - 0.52 * v + 0.72 * z + bias;
    if (l > 0.86) return GLD[5];
    if (l > 0.6) return GLD[4];
    if (l > 0.34) return GLD[3];
    if (l > 0.08) return GLD[2];
    if (l > -0.18) return GLD[1];
    return GLD[0];
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph * 2) * 5.2;
    const breath = Math.sin(ph * 2) > 0.3 ? -1 : 0;
    const earBob = Math.sin(ph * 2 + 0.6) * 1.1;
    const pant = Math.sin(ph * 4) > 0 ? 1 : 0;
    const blink = (f === 30 || f === 34) ? 1 : (f >= 31 && f <= 33 ? 2 : 0);

    buf.fill(0);

    // 1. Lush long feathered golden tail sweeping warmly in a graceful curve on the left!
    layer(() => {
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = 27 - Math.sin(t * 2.1) * 14.5 + Math.sin(Math.max(0, t - 0.55) * 6.0) * 3.8 + sway * Math.pow(t, 1.3);
        const cy = 51 - t * 28 + Math.cos(t * 2.8) * 1.5;
        const r = 3.6 + Math.sin(t * Math.PI) * 3.0;
        ell(cx, cy, r, r * 0.9, goldShade);
        // Feathered underside fringe tufts
        if (t > 0.22 && t < 0.92 && i % 4 === 0) {
          tri([cx - 1.5, cy + r * 0.3], [cx + 2, cy + r * 0.3], [cx - 4.2, cy + r * 1.45], (w1) => w1 > 0.5 ? GLD[3] : GLD[1]);
        }
      }
    });

    // 2. Broad noble seated body + lush feathered golden chest mane!
    layer(() => {
      ell(31, 49.5, 13.5, 11.2, goldShade);
      ell(38, 43.5 + breath * 0.4, 11.8, 12.6, goldShade);
      // Long feathery golden chest ruff
      ell(43.5, 39.5 + breath * 0.4, 8.2, 8.5, (u, v) => goldShade(u, v, 0.14));
      tri([39, 43 + breath * 0.4], [47, 43 + breath * 0.4], [43, 52 + breath * 0.3], (w1, w2, w3) =>
        w3 > 0.4 ? GLD[3] : GLD[4]
      );
      tri([43, 41 + breath * 0.4], [50, 41 + breath * 0.4], [47.5, 49 + breath * 0.3], (w1, w2, w3) =>
        w3 > 0.4 ? GLD[2] : GLD[5]
      );
    });

    // 3. Sturdy golden legs with feathered backs & broad soft paws
    layer(() => {
      ell(24, 58.2, 5.2, 3.0, goldShade);
      // Front-left sturdy leg
      ell(36, 52, 4.0, 7.6, goldShade);
      ell(37, 59.5, 4.6, 2.8, goldShade);
      put(35, 60.5, GLD[0]); put(38, 60.5, GLD[0]);
      // Front-right sturdy leg
      ell(46, 52, 4.0, 7.6, goldShade);
      ell(47, 59.5, 4.6, 2.8, goldShade);
      put(45, 60.5, GLD[0]); put(48, 60.5, GLD[0]);
      // Elbow feather ticks
      put(32, 52, GLD[4]); put(31, 54, GLD[3]);
      put(42, 52, GLD[4]); put(41, 54, GLD[3]);
    });

    // 4. Warm friendly broad head + gentle floppy golden ears!
    layer(() => {
      const hy = 23.5 + breath * 0.5;
      // Back floppy ear (hanging warmly right of face)
      ell(54.5 + earBob * 0.5, hy + 2.5 + earBob * 0.6, 4.8, 9.2, (u, v) => goldShade(u, v, -0.15));
      // Broad gentle dome skull & golden cheeks
      ell(43, hy, 12.6, 11.0, goldShade);
      // Friendly broad snout extending slightly right
      ell(51.5, hy + 4.0, 7.4, 5.0, (u, v) => goldShade(u, v, 0.14));
      // Soft golden muzzle brow crest & forehead shine
      ell(39, hy - 7.0, 5.0, 2.4, GLD[5]);
      // Near floppy ear (velvety golden triangle-oval framing left cheek)
      ell(31.5 - earBob * 0.4, hy + 2.2 + earBob * 0.6, 5.2, 9.8, (u, v) => goldShade(u, v, -0.05));
      tri([30 - earBob * 0.4, hy + 6], [35, hy + 8], [28.5, hy + 13 + earBob * 0.6], () => GLD[1]);
    });

    // 5. Gentle kind brown eyes, glossy dark nose & joyful big panting pink tongue!
    target = buf;
    const hy = 23.5 + breath * 0.5;
    const drawKindEye = (ex, ey) => {
      if (blink === 2) {
        put(ex - 2, ey, K); put(ex - 1, ey + 1, K); put(ex, ey + 1, K); put(ex + 1, ey + 1, K); put(ex + 2, ey, K);
        return;
      }
      ell(ex, ey, 2.7, blink === 1 ? 1.8 : 2.8, EYE);
      put(ex, ey, K); put(ex, ey + 1, K);
      put(ex - 1, ey - 1, W); put(ex, ey - 1, W);
      put(ex + 1, ey + 1, GLD[4]);
    };
    drawKindEye(40.8, hy + 0.2);
    drawKindEye(49.8, hy + 0.2);

    // Shiny broad retriever nose
    ell(55.5, hy + 2.4, 3.0, 2.2, K);
    put(54.2, hy + 1.4, W); put(55.2, hy + 1.4, hex("#a8a0bd"));
    put(56.2, hy + 1.8, hex("#6b647d"));

    // Big joyful smile + rosy panting pink tongue!
    put(47.5, hy + 6.8, K); put(48.5, hy + 7.4, K);
    put(49.5, hy + 7.6, K); put(56.5, hy + 7.0, K); put(57.5, hy + 6.2, K);
    ell(52.8, hy + 9.2 + pant * 0.7, 3.0, 3.4 + pant * 0.6, (u, v) => {
      if (Math.abs(u) < 0.2 && v < 0.25) return PINK[0];
      if (v > 0.4) return PINK[0];
      if (u < -0.2 && v < 0.1) return PINK[2];
      return PINK[1];
    });
    // Crisp dark outline at bottom edge of tongue
    put(51, hy + 12.6 + pant, K); put(52, hy + 13.0 + pant, K);
    put(53, hy + 13.0 + pant, K); put(54, hy + 12.6 + pant, K);
    put(50, hy + 7.2, K); put(51, hy + 7.2, K); put(54, hy + 7.2, K); put(55, hy + 7.2, K);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_golden_retriever_16bit;
},
function(){
const ani_chihuahua_dog_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const CRM = [hex("#9c785c"), hex("#c7a280"), hex("#e6c7a6"), hex("#f7e3c8"), hex("#fff5e6"), W];
  const EAR_IN = [hex("#bd7582"), hex("#eba1ac"), hex("#ffd4db")];
  const BLUSH = hex("#ffccd2");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function tri(a, b, c, fn) {
    const minY = Math.floor(Math.min(a[1], b[1], c[1]));
    const maxY = Math.ceil(Math.max(a[1], b[1], c[1]));
    const minX = Math.floor(Math.min(a[0], b[0], c[0]));
    const maxX = Math.ceil(Math.max(a[0], b[0], c[0]));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.1) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w2 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) put(x, y, fn(w1, w2, w3));
      }
    }
  }
  function furShade(u, v, bias = 0) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.4 * u - 0.52 * v + 0.72 * z + bias;
    if (l > 0.86) return CRM[5];
    if (l > 0.62) return CRM[4];
    if (l > 0.36) return CRM[3];
    if (l > 0.08) return CRM[2];
    if (l > -0.18) return CRM[1];
    return CRM[0];
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const wag = Math.sin(ph * 4) * 3.6;
    const bob = Math.sin(ph * 2) > 0.35 ? -1 : 0;
    const earL = (f >= 6 && f <= 9) ? 2 : (f === 10 ? 1 : 0);
    const earR = (f >= 20 && f <= 23) ? 2 : (f === 24 ? 1 : 0);
    const blink = (f === 32 || f === 36) ? 1 : (f >= 33 && f <= 35 ? 2 : 0);

    buf.fill(0);

    // 1. Delicate sickle-curved tail wagging briskly behind the tiny body!
    layer(() => {
      const steps = 30;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = 26 - Math.sin(t * 2.15) * 11.5 + Math.sin(Math.max(0, t - 0.55) * 6.0) * 3.5 + wag * Math.pow(t, 1.3);
        const cy = 51 - t * 22;
        const r = 2.9 - t * 0.55 + Math.sin(t * Math.PI) * 0.7;
        ell(cx, cy, r, r, (u, v) => furShade(u, v, t > 0.7 ? 0.14 : 0));
      }
    });

    // 2. Small dainty sitting torso & soft white chest puff
    layer(() => {
      ell(29, 49.5, 9.2, 8.8, furShade);
      ell(35, 44.5 + bob * 0.4, 8.2, 9.8, furShade);
      // Tiny bright cream-white chest puff
      ell(38, 43.5 + bob * 0.4, 5.2, 6.2, (u, v) => furShade(u, v, 0.25));
    });

    // 3. Slender delicate tiny Chihuahua legs & dainty toes
    layer(() => {
      ell(23.5, 57, 3.8, 2.3, furShade);
      ell(32.5, 52.5, 2.7, 6.2, furShade);
      ell(33.2, 58.2, 3.2, 2.0, (u, v) => furShade(u, v, 0.2));
      put(32, 59, CRM[0]); put(34, 59, CRM[0]);
      ell(40.5, 52.5, 2.7, 6.2, furShade);
      ell(41.2, 58.2, 3.2, 2.0, (u, v) => furShade(u, v, 0.2));
      put(40, 59, CRM[0]); put(42, 59, CRM[0]);
    });

    // 4. Apple-shaped cute head + ENORMOUS upright bat ears!
    layer(() => {
      const hy = 27.5 + bob * 0.6;
      // Left huge upright ear (twitches independently!)
      tri([15 - earL, 10 + earL + bob * 0.5], [22.5, 27 + bob * 0.5], [33, 18 + bob * 0.5], (w1, w2, w3) =>
        w1 > 0.4 ? CRM[3] : (w2 > 0.45 ? CRM[1] : CRM[2])
      );
      tri([18.5 - earL, 14 + earL + bob * 0.5], [24.8, 25 + bob * 0.5], [30.5, 19.5 + bob * 0.5], (w1, w2, w3) =>
        w1 > 0.5 ? EAR_IN[2] : (w2 > 0.45 ? EAR_IN[0] : EAR_IN[1])
      );
      // Right huge upright ear (twitches independently!)
      tri([55 + earR, 10.5 + earR + bob * 0.5], [40, 18 + bob * 0.5], [49.5, 27.5 + bob * 0.5], (w1, w2, w3) =>
        w1 > 0.4 ? CRM[2] : (w3 > 0.45 ? CRM[0] : CRM[1])
      );
      tri([51.5 + earR, 14.5 + earR + bob * 0.5], [42.5, 19.5 + bob * 0.5], [48.2, 25 + bob * 0.5], (w1, w2, w3) =>
        w1 > 0.5 ? EAR_IN[2] : EAR_IN[1]
      );
      // Iconic round "apple dome" Chihuahua head!
      ell(37, hy, 12.6, 11.2, furShade);
      // Cute short delicate warm cream muzzle
      ell(40.5, hy + 4.8, 5.8, 4.0, (u, v) => furShade(u, v, 0.16));
      // Forehead shine
      ell(33, hy - 7.5, 3.8, 2.0, CRM[5]);
    });

    // 5. Huge sparkling warm dark-brown puppy eyes, rosy blush & tiny nose!
    target = buf;
    const hy = 27.5 + bob * 0.6;
    ell(29.5, hy + 4.2, 2.2, 1.2, BLUSH);
    ell(47.5, hy + 4.2, 2.2, 1.2, BLUSH);

    const drawBigEye = (ex, ey) => {
      if (blink === 2) {
        for (let dx = -3; dx <= 3; dx++) put(ex + dx, ey + (Math.abs(dx) >= 2 ? 0 : 1), K);
        return;
      }
      const ry = blink === 1 ? 2.2 : 3.5;
      ell(ex, ey, 3.5, ry, K);
      // Warm deep amber-chocolate lower iris glow so eyes feel sweet & expressive!
      ell(ex, ey + 0.6, 2.7, ry - 0.8, hex("#6b3622"));
      ell(ex, ey - 0.1, 2.1, ry - 1.2, K);
      if (blink === 0) {
        put(ex - 1.2, ey - 1.3, W); put(ex - 0.3, ey - 1.3, W);
        put(ex + 1.2, ey + 1.3, hex("#ffd6a8"));
      }
    };
    drawBigEye(33.5, hy + 0.6);
    drawBigEye(44.2, hy + 0.6);

    // Dainty tiny black nose & sweet smile
    ell(40.5, hy + 3.4, 1.9, 1.4, K);
    put(39.8, hy + 2.8, W);
    put(38.2, hy + 5.8, K); put(39.2, hy + 6.4, K);
    put(40.5, hy + 6.4, K); put(41.8, hy + 6.4, K); put(42.8, hy + 5.8, K);

    // Cute twitch motion accent arcs near ears
    if (earL > 0) { put(9, 7 + bob, CRM[3]); put(10, 5 + bob, CRM[2]); }
    if (earR > 0) { put(60, 7 + bob, CRM[3]); put(59, 5 + bob, CRM[2]); }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_chihuahua_dog_16bit;
},
function(){
const ani_dachshund_dog_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#181122");
  const W = hex("#ffffff");
  const BLK = [hex("#1f1b30"), hex("#302a47"), hex("#473f66"), hex("#63598a"), hex("#857bad")];
  const TAN = [hex("#7a3312"), hex("#b5531d"), hex("#e38232"), hex("#ffb45e"), hex("#ffda99")];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) put(x, y, fn(ex / (r || 1), ey / (r || 1), t));
      }
    }
  }
  function blkShade(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u * 0.7 + v * v * 0.7)));
    const l = -0.35 * u - 0.58 * v + 0.7 * z;
    if (l > 0.85) return BLK[4];
    if (l > 0.56) return BLK[3];
    if (l > 0.25) return BLK[2];
    if (l > -0.04) return BLK[1];
    return BLK[0];
  }
  function tanShade(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u * 0.7 + v * v * 0.7)));
    const l = -0.35 * u - 0.55 * v + 0.7 * z;
    if (l > 0.82) return TAN[4];
    if (l > 0.52) return TAN[3];
    if (l > 0.22) return TAN[2];
    if (l > -0.05) return TAN[1];
    return TAN[0];
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    // Energetic trotting in-place ("tokotoko")!
    const stepA = Math.sin(ph * 4);
    const stepB = Math.sin(ph * 4 + Math.PI);
    const liftFL = Math.max(0, stepA) * 3.0;
    const liftBL = Math.max(0, stepB) * 3.0;
    const liftFR = Math.max(0, stepB) * 3.0;
    const liftBR = Math.max(0, stepA) * 3.0;
    const bob = Math.abs(Math.sin(ph * 4)) * -1.2;
    const wag = Math.sin(ph * 4) * 4.2;
    const earSway = Math.sin(ph * 4 + 0.6) * 1.4;
    const blink = (f === 30 || f === 33) ? 1 : (f === 31 || f === 32 ? 2 : 0);

    buf.fill(0);

    // 1. Far legs behind sausage body (trotting opposite phase!)
    layer(() => {
      // Far rear leg
      cap(18, 46 + bob, 16 - stepA * 2.5, 53.5 - liftBR, 3.0, 2.5, (u, v, t) => t > 0.4 ? tanShade(u, v) : blkShade(u, v));
      ell(17 - stepA * 2.5, 55 - liftBR, 3.5, 2.0, tanShade);
      // Far front leg
      cap(43, 46 + bob, 44 + stepB * 2.5, 53.5 - liftFR, 2.8, 2.4, (u, v, t) => t > 0.4 ? tanShade(u, v) : blkShade(u, v));
      ell(45.5 + stepB * 2.5, 55 - liftFR, 3.5, 2.0, tanShade);
    });

    // 2. Cheerful curved upturned tail wagging fast!
    layer(() => {
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const tx = 14 - Math.sin(t * 2.0) * 6.5 + wag * Math.pow(t, 1.3) * 0.6;
        const ty = 40 - t * 13.5 + bob;
        const r = 2.6 - t * 1.1;
        ell(tx, ty, r, r, blkShade);
      }
      put(11, 34 + bob, BLK[3]);
    });

    // 3. Unmistakable extra-long sleek glossy black-and-tan sausage body with organic spine curve!
    layer(() => {
      // Rounded haunch rump on left
      ell(18.5, 42 + bob, 8.2, 7.2, blkShade);
      // Smoothly arched back & slightly tucked waist
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const bx = 18.5 + t * 26.5;
        const arch = -Math.sin(t * Math.PI) * 1.8;
        const by = 41.8 + arch + bob;
        const rad = 6.7 + (t > 0.6 ? (t - 0.6) * 3.0 : Math.sin(t * Math.PI) * -0.5);
        ell(bx, by, rad, rad * 0.96, (u, v) => {
          if (v > 0.56) return tanShade(u, v);
          return blkShade(u, v);
        });
      }
      // Proud warm tan chest patch curving up front!
      ell(46.5, 42.2 + bob, 6.8, 7.2, (u, v) => u < -0.25 && v < -0.1 ? blkShade(u, v) : tanShade(u, v));
      // Sleek shiny highlight stripe across glossy curved black back!
      cap(19, 36.2 + bob, 40, 36.2 + bob, 1.2, 1.3, () => BLK[3]);
      cap(22, 35.6 + bob, 35, 35.6 + bob, 0.55, 0.55, () => BLK[4]);
    });

    // 4. Near short sturdy trotting legs & cute tan paws!
    layer(() => {
      // Near rear leg
      cap(21, 46.5 + bob, 20 + stepB * 2.8, 54.5 - liftBL, 3.3, 2.6, (u, v, t) => t > 0.45 ? tanShade(u, v) : blkShade(u, v));
      ell(21.5 + stepB * 2.8, 56 - liftBL, 3.8, 2.2, tanShade);
      put(22.5 + stepB * 2.8, 57 - liftBL, TAN[0]);
      // Near front leg
      cap(41, 47 + bob, 42 + stepA * 2.8, 54.5 - liftFL, 3.0, 2.5, (u, v, t) => t > 0.45 ? tanShade(u, v) : blkShade(u, v));
      ell(43.5 + stepA * 2.8, 56 - liftFL, 3.8, 2.2, tanShade);
      put(44.5 + stepA * 2.8, 57 - liftFL, TAN[0]);
    });

    // 5. Charming neck, long snout & velvety floppy ear!
    layer(() => {
      const hy = 29 + bob;
      // Sleek upright neck rising from chest
      cap(45.5, 41 + bob, 47, hy + 2, 6.2, 5.4, (u, v) => u > 0.35 ? tanShade(u, v) : blkShade(u, v));
      // Rounded glossy black head
      ell(49.5, hy, 8.6, 7.6, (u, v) => {
        if (u > 0.2 && v > 0.25) return tanShade(u, v);
        return blkShade(u, v);
      });
      // Iconic long dachshund snout!
      cap(53, hy + 1.5, 62.5, hy + 3.2, 4.4, 2.8, (u, v) => {
        if (v > 0.08) return tanShade(u, v);
        return blkShade(u, v);
      });
      // Velvety head sheen
      ell(48.5, hy - 5, 3.4, 1.5, BLK[4]);
      // Long velvety floppy dachshund ear swaying with each trot step!
      ell(44.5 - earSway * 0.5, hy + 5.2 + Math.abs(earSway) * 0.2, 4.5, 8.8, (u, v) => {
        if (v > 0.65 && u < 0.2) return BLK[0];
        return blkShade(u, v);
      });
      put(43 - earSway * 0.5, hy + 1, BLK[3]);
      put(43 - earSway * 0.5, hy + 2, BLK[3]);
      put(43 - earSway * 0.5, hy + 3, BLK[4]);
    });

    // 6. Tan eyebrow dot, expressive glossy eye, shiny nose & happy smile!
    target = buf;
    const hy = 29 + bob;
    // Cute iconic tan eyebrow spot
    ell(52.5, hy - 3.6, 1.6, 1.1, TAN[3]);
    // Eye
    if (blink === 2) {
      put(51, hy - 0.5, K); put(52, hy + 0.2, K); put(53, hy + 0.2, K); put(54, hy - 0.5, K);
    } else {
      ell(52.8, hy - 0.6, 2.2, blink === 1 ? 1.4 : 2.3, K);
      put(52, hy - 1.3, W); put(53.5, hy + 0.6, TAN[3]);
    }
    // Glossy black nose at snout tip
    ell(64.5, hy + 2.6, 2.1, 1.6, K);
    put(63.8, hy + 1.8, W);
    // Sweet tiny smile along muzzle
    put(57, hy + 4.8, K); put(58.5, hy + 5.2, K); put(60, hy + 5.2, K); put(61.5, hy + 4.6, K);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_dachshund_dog_16bit;
},
function(){
const ani_husky_dog_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#1b1729");
  const W = hex("#ffffff");
  const GRY = [hex("#293145"), hex("#434e69"), hex("#687696"), hex("#94a3c2"), hex("#c2cde3")];
  const WHT = [hex("#b2bed4"), hex("#d4dceb"), hex("#eef2fa"), W];
  const ICE = [hex("#19458c"), hex("#3280d4"), hex("#70c4ff"), hex("#d9f3ff")];
  const EAR_IN = [hex("#a37b8c"), hex("#cfa6b5"), hex("#f0d3dc")];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function tri(a, b, c, fn) {
    const minY = Math.floor(Math.min(a[1], b[1], c[1]));
    const maxY = Math.ceil(Math.max(a[1], b[1], c[1]));
    const minX = Math.floor(Math.min(a[0], b[0], c[0]));
    const maxX = Math.ceil(Math.max(a[0], b[0], c[0]));
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (Math.abs(area) < 0.1) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area;
        const w2 = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area;
        const w3 = 1 - w1 - w2;
        if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) put(x, y, fn(w1, w2, w3));
      }
    }
  }
  function greyShade(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.4 * u - 0.52 * v + 0.72 * z;
    if (l > 0.78) return GRY[4];
    if (l > 0.5) return GRY[3];
    if (l > 0.22) return GRY[2];
    if (l > -0.06) return GRY[1];
    return GRY[0];
  }
  function whiteShade(u, v) {
    const l = -0.35 * u - 0.55 * v + 0.55;
    if (l > 0.66) return WHT[3];
    if (l > 0.3) return WHT[2];
    if (l > -0.05) return WHT[1];
    return WHT[0];
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 2.8;
    const breath = Math.sin(ph) > 0.2 ? -1 : 0;
    const earTw = (f >= 16 && f <= 18) ? 2 : (f === 19 ? 1 : 0);
    const blink = (f === 36 || f === 40) ? 1 : (f >= 37 && f <= 39 ? 2 : 0);

    buf.fill(0);

    // 1. Luxurious curled plumed Husky tail arching proudly over the back (compact within bounds)!
    layer(() => {
      const steps = 34;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = 24 - Math.sin(t * 2.1) * 9.0 + sway * Math.pow(t, 1.3) * 0.65;
        const cy = 51 - t * 28 - Math.sin(t * Math.PI) * 3.2;
        const r = 4.4 + Math.sin(t * Math.PI) * 2.3 - t * 0.4;
        ell(cx, cy, r, r, (u, v) => {
          // Dark wolf-grey outer spine, fluffy snow-white underside & tip!
          if (t > 0.72 || u > 0.25 || v > 0.22) return whiteShade(u, v);
          return greyShade(u, v);
        });
      }
    });

    // 2. Noble upright seated Husky torso + thick fluffy white chest ruff!
    layer(() => {
      ell(29, 49.5, 13.0, 11.4, (u, v, x, y) => y > 51 ? whiteShade(u, v) : greyShade(u, v));
      ell(36, 42.5 + breath * 0.4, 11.4, 13.0, (u, v, x, y) => x > 35.5 ? whiteShade(u, v) : greyShade(u, v));
      // Thick majestic white chest ruff mane
      ell(41, 39.5 + breath * 0.4, 7.8, 8.2, whiteShade);
      tri([36, 43 + breath * 0.4], [45, 43 + breath * 0.4], [41, 52 + breath * 0.3], () => WHT[2]);
      tri([41, 41 + breath * 0.4], [48, 41 + breath * 0.4], [45.5, 48 + breath * 0.3], () => WHT[3]);
    });

    // 3. Sturdy white legs & noble paws
    layer(() => {
      ell(22, 58.2, 4.8, 2.8, whiteShade);
      ell(33.5, 52, 3.8, 7.6, (u, v, x, y) => y >= 50 ? whiteShade(u, v) : greyShade(u, v));
      ell(34.5, 59.5, 4.4, 2.6, whiteShade);
      put(32.5, 60.5, GRY[0]); put(35.5, 60.5, GRY[0]);
      ell(43, 52, 3.8, 7.6, (u, v, x, y) => y >= 50 ? whiteShade(u, v) : greyShade(u, v));
      ell(44, 59.5, 4.4, 2.6, whiteShade);
      put(42, 60.5, GRY[0]); put(45, 60.5, GRY[0]);
    });

    // 4. Sharp noble Husky ears + iconic grey & white wolf facial mask!
    layer(() => {
      const hy = 23 + breath * 0.5;
      // Left pointed wolf ear (twitches sharply!)
      tri([28 - earTw * 0.7, 7 + earTw + breath * 0.5], [27.5, 21 + breath * 0.5], [37.5, 16 + breath * 0.5], (w1, w2) =>
        w1 > 0.4 ? GRY[2] : (w2 > 0.45 ? GRY[0] : GRY[1])
      );
      tri([30 - earTw * 0.6, 11 + earTw + breath * 0.5], [30, 19.5 + breath * 0.5], [35.5, 17 + breath * 0.5], (w1) =>
        w1 > 0.5 ? EAR_IN[2] : EAR_IN[1]
      );
      // Right pointed wolf ear
      tri([49.5, 7.5 + breath * 0.5], [40.5, 16 + breath * 0.5], [51, 21.5 + breath * 0.5], (w1, w2, w3) =>
        w1 > 0.4 ? GRY[1] : (w3 > 0.45 ? GRY[0] : GRY[2])
      );
      tri([48, 11.5 + breath * 0.5], [42.8, 17 + breath * 0.5], [49, 20 + breath * 0.5], (w1) =>
        w1 > 0.5 ? EAR_IN[2] : EAR_IN[1]
      );
      // Sharp sculpted head with classic Husky mask!
      ell(40, hy, 12.2, 10.6, (u, v, x, y) => {
        // Forehead white flame / split mask wrapping around ice-blue eyes
        const dx = x - 43.2;
        const inLeftEyeMask = Math.hypot(x - 39.2, y - (hy - 0.5)) < 4.3;
        const inRightEyeMask = Math.hypot(x - 48.2, y - (hy - 0.5)) < 4.1;
        const inFlame = Math.abs(dx) < (y < hy - 3 ? 1.6 : 5.5) && y > hy - 8.2;
        if (y > hy + 1.8 && x > 32) return whiteShade(u, v);
        if (inFlame && !inLeftEyeMask && !inRightEyeMask) return whiteShade(u, v);
        if (inLeftEyeMask || inRightEyeMask) return whiteShade(u, v);
        return greyShade(u, v);
      });
      // Curved sculpted dark wolf-grey forehead cap framing white mask cleanly!
      ell(37.5, hy - 5.2, 5.2, 2.5, GRY[0]);
      ell(47.2, hy - 5.0, 4.4, 2.2, GRY[1]);
      put(42.5, hy - 6, WHT[3]); put(43.5, hy - 6, WHT[3]);
      put(43, hy - 5, WHT[3]); put(43, hy - 4, WHT[2]); put(43, hy - 3, WHT[3]);
      // Fluffy cheek ruffs
      ell(28.5, hy + 3.2, 3.2, 2.6, whiteShade);
      // Dignified proud muzzle
      ell(49.5, hy + 3.8, 6.8, 4.2, whiteShade);
    });

    // 5. Piercing ice-blue eyes, black nose & calm proud smirk!
    target = buf;
    const hy = 23 + breath * 0.5;
    const drawIceEye = (ex, ey) => {
      if (blink === 2) {
        put(ex - 2, ey, K); put(ex - 1, ey + 0.8, K); put(ex, ey + 0.8, K); put(ex + 1, ey + 0.8, K); put(ex + 2, ey, K);
        return;
      }
      ell(ex, ey, 2.8, blink === 1 ? 1.5 : 2.3, K);
      ell(ex, ey, 2.1, blink === 1 ? 1.0 : 1.7, (u, v) => v > 0.2 ? ICE[3] : (v > -0.25 ? ICE[2] : ICE[1]));
      put(ex, ey, ICE[0]);
      put(ex - 0.9, ey - 0.8, W);
    };
    drawIceEye(39.2, hy - 0.5);
    drawIceEye(48.2, hy - 0.5);

    // Sleek dark nose & composed proud mouth
    ell(54.2, hy + 2.2, 2.6, 1.9, K);
    put(53.2, hy + 1.4, W); put(54.2, hy + 1.4, hex("#9ba6bf"));
    put(48, hy + 6.0, K); put(49.5, hy + 6.2, K); put(51, hy + 6.0, K); put(52.5, hy + 5.6, K);

    // 6. Animated crisp frosty white breath puff drifting neatly upward (stays well inside bounds!)
    const bCycle = f % 24;
    if (bCycle < 20) {
      const bt = bCycle / 20;
      const bx = 54.5 + bt * 4.5;
      const by = hy + 3.0 - bt * 8.5 + Math.sin(bt * Math.PI * 2) * 0.6;
      const r1 = 1.8 + Math.sin(bt * Math.PI) * 1.9;
      const puffCol = bt < 0.55 ? W : (bt < 0.8 ? ICE[3] : WHT[2]);
      const edgeCol = bt < 0.7 ? GRY[3] : WHT[1];
      const blay = new Uint32Array(N * N);
      target = blay;
      ell(bx, by, r1, r1 * 0.82, puffCol);
      if (bt > 0.25 && bt < 0.88) {
        ell(bx + 2.0, by - 1.8, r1 * 0.6, r1 * 0.5, ICE[3]);
      }
      target = buf;
      for (let y = 2; y < N - 2; y++) {
        for (let x = 2; x < N - 2; x++) {
          const i = y * N + x;
          if (blay[i]) buf[i] = blay[i];
          else if (!buf[i] && (blay[i - 1] || blay[i + 1] || blay[i - N] || blay[i + N])) buf[i] = edgeCol;
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_husky_dog_16bit;
},
function(){
const ani_cockatiel_bird_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const CRM = [hex("#a39782"), hex("#c9bda5"), hex("#e6ddc6"), hex("#f7f1de"), hex("#fffdf2")];
  const WING = [hex("#736b61"), hex("#9c9385"), hex("#bfb7a8"), hex("#ded7c8")];
  const YEL = [hex("#b3780b"), hex("#e6ad15"), hex("#ffdc47"), hex("#fff59e")];
  const CHK = [hex("#bd3911"), hex("#f06822"), hex("#ff9947")];
  const BEAK = [hex("#595154"), hex("#8c8384"), hex("#ccc4c0")];
  const WOOD = [hex("#4d2a16"), hex("#784523"), hex("#a66737")];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) put(x, y, fn(ex / (r || 1), ey / (r || 1), t));
      }
    }
  }
  function crmShade(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.4 * u - 0.52 * v + 0.72 * z;
    if (l > 0.78) return CRM[4];
    if (l > 0.48) return CRM[3];
    if (l > 0.2) return CRM[2];
    if (l > -0.06) return CRM[1];
    return CRM[0];
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    // Cheerful rhythmic cockatiel head-bob dance (2 beats per 48f loop)!
    const bobWave = Math.sin(ph * 2);
    const headBob = Math.round(bobWave > 0 ? -bobWave * 3.0 : -bobWave * 0.8);
    const bodyBob = Math.round(headBob * 0.35);
    const crestFan = Math.max(0, bobWave) * 3.2;
    const tailSway = Math.sin(ph) * 2.0;
    const blink = (f === 26 || f === 29) ? 1 : (f === 27 || f === 28 ? 2 : 0);

    buf.fill(0);

    // 1. Long graceful tapered cockatiel tail feathers angling down-left!
    layer(() => {
      cap(30, 41 + bodyBob, 12 + tailSway, 59, 4.4, 1.5, (u, v, t) =>
        t > 0.7 ? (v < 0 ? WING[2] : WING[0]) : (u < 0 ? CRM[2] : WING[1])
      );
      cap(32, 42 + bodyBob, 18 + tailSway, 57, 3.6, 1.2, (u, v, t) =>
        v < 0 ? CRM[3] : WING[1]
      );
    });

    // 2. Minimal sleek wooden perch twig underneath feet (grounds the bird naturally)
    layer(() => {
      cap(22, 50, 51, 49, 2.2, 2.0, (u, v) => v < -0.25 ? WOOD[2] : (v > 0.35 ? WOOD[0] : WOOD[1]));
      put(25, 49, WOOD[0]); put(42, 49, WOOD[0]);
    });

    // 3. Cute scaly pale toes clutching perch
    layer(() => {
      for (const fx of [31, 40]) {
        ell(fx, 49, 1.6, 2.2, BEAK[2]);
        ell(fx + 2.5, 49.2, 1.5, 2.1, BEAK[1]);
        put(fx, 50, BEAK[0]); put(fx + 2.5, 50, BEAK[0]);
      }
    });

    // 4. Plump soft creamy-ivory pear body & folded taupe-pearl wing!
    layer(() => {
      ell(35.5, 36 + bodyBob, 11.2, 13.0, crmShade);
      // Warm soft yellow tint glowing across chest toward throat
      ell(40.5, 30 + bodyBob, 6.2, 7.5, (u, v) => v < 0 ? YEL[3] : CRM[4]);
      // Folded scalloped wing on left side
      ell(30.5, 36.5 + bodyBob, 6.8, 10.6, (u, v, x, y) => {
        if (Math.abs(u) > 0.85 && y > 38) return WING[0];
        if (u > 0.45 && v < 0.2) return CRM[4];
        if (y > 41) return WING[0];
        if (y > 34) return WING[1];
        return u < -0.2 ? WING[3] : WING[2];
      });
      // Delicate feather edge scallop ticks on wing
      put(28, 39 + bodyBob, WING[0]); put(30, 41 + bodyBob, WING[0]); put(32, 43 + bodyBob, WING[0]);
      put(27, 36 + bodyBob, WING[3]); put(27, 37 + bodyBob, WING[3]);
    });

    // 5. Yellow face, iconic curved crest feathers & orange cheek patch!
    layer(() => {
      const hy = 21 + headBob;
      // Iconic sweeping bright yellow crest feathers arching upward!
      cap(39, hy - 6, 33 - crestFan * 0.4, 7 + headBob * 0.6 - crestFan * 0.6, 2.4, 0.9, (u, v, t) =>
        t > 0.55 ? YEL[3] : (v < 0 ? YEL[2] : YEL[1])
      );
      cap(37, hy - 6, 27 - crestFan * 0.3, 11 + headBob * 0.6 - crestFan * 0.3, 2.0, 0.8, (u, v, t) =>
        t > 0.5 ? YEL[2] : YEL[1]
      );
      cap(41, hy - 5, 38, 10 + headBob * 0.6 - crestFan * 0.5, 1.8, 0.8, (u, v, t) =>
        t > 0.5 ? YEL[3] : YEL[1]
      );
      // Plump rounded sunny-yellow cockatiel head!
      ell(40, hy, 8.8, 8.4, (u, v) => {
        const l = -0.38 * u - 0.5 * v + 0.55;
        if (l > 0.72) return YEL[3];
        if (l > 0.35) return YEL[2];
        if (l > 0.0) return YEL[1];
        return YEL[0];
      });
      // Classic bright round tangerine-orange cheek patch!
      ell(38.8, hy + 2.2, 3.6, 3.2, (u, v) =>
        Math.hypot(u + 0.25, v + 0.25) < 0.55 ? CHK[2] : (v > 0.35 ? CHK[0] : CHK[1])
      );
      // Cute hooked curved beak pointing right!
      cap(47.2, hy + 0.5, 52.8, hy + 2.8, 3.1, 1.0, (u, v) => v < -0.15 ? BEAK[2] : (v > 0.4 ? BEAK[0] : BEAK[1]));
      put(53, hy + 4.0, BEAK[0]);
      put(48, hy + 3.2, BEAK[0]); put(49.5, hy + 3.0, BEAK[0]);
    });

    // 6. Expressive glossy dark bird eye + upbeat musical note sparkles!
    target = buf;
    const hy = 21 + headBob;
    const ex = 43.2, ey = hy - 1.2;
    if (blink === 2) {
      put(ex - 2, ey, K); put(ex - 1, ey + 0.8, K); put(ex, ey + 0.8, K); put(ex + 1, ey, K);
    } else {
      ell(ex, ey, 2.2, blink === 1 ? 1.4 : 2.3, K);
      put(ex - 0.8, ey - 0.8, W);
      put(ex + 0.8, ey + 0.8, CRM[2]);
    }

    // Little happy bounce sparkle near crest on peak beat
    if (bobWave > 0.55) {
      put(51, 10 + headBob, YEL[3]); put(50, 11 + headBob, YEL[2]);
      put(52, 11 + headBob, YEL[2]); put(51, 12 + headBob, YEL[3]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_cockatiel_bird_16bit;
},
function(){
const ani_chipmunk_cute_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const BRN = [hex("#592914"), hex("#8c461f"), hex("#bd6a30"), hex("#e3954d"), hex("#ffc178")];
  const STR = [hex("#2b1510"), hex("#472216")];
  const CRM = [hex("#ccb08c"), hex("#ebd3b0"), hex("#fff5de")];
  const PINK = [hex("#c46372"), hex("#f29aa6")];
  const CAP = [hex("#4d2a14"), hex("#784822"), hex("#a66e38")];
  const NUT = [hex("#8c521b"), hex("#c7832e"), hex("#f5bf56"), hex("#ffeda6")];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function furShade(u, v) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.4 * u - 0.52 * v + 0.72 * z;
    if (l > 0.78) return BRN[4];
    if (l > 0.48) return BRN[3];
    if (l > 0.2) return BRN[2];
    if (l > -0.06) return BRN[1];
    return BRN[0];
  }
  function creamShade(u, v) {
    const l = -0.35 * u - 0.55 * v + 0.5;
    return l > 0.65 ? CRM[2] : (l > 0.12 ? CRM[1] : CRM[0]);
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const sway = Math.sin(ph) * 3.8;
    // Adorable fast nom-nom chewing cycle (4 chews per loop)!
    const chew = Math.sin(ph * 4);
    const puff = Math.max(0, chew) * 1.4;
    const nibble = Math.round(Math.sin(ph * 4 + 0.4) * 0.9);
    const blink = (f === 32 || f === 35) ? 1 : (f === 33 || f === 34 ? 2 : 0);

    buf.fill(0);

    // 1. Big lush fluffy upturned chipmunk tail with bold stripe & gentle S-curve!
    layer(() => {
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const cx = 27 - Math.sin(t * 2.1) * 12 + Math.sin(Math.max(0, t - 0.62) * 5.8) * 3.0 + sway * Math.pow(t, 1.3);
        const cy = 53 - t * 35;
        const r = 4.6 + Math.sin(t * Math.PI) * 2.5;
        ell(cx, cy, r, r * 0.95, (u, v) => {
          if (Math.abs(u + 0.15) < 0.28 && t > 0.1 && t < 0.9) return STR[1];
          if (u < -0.55) return CRM[1];
          return furShade(u, v);
        });
      }
    });

    // 2. Plump rounded body with crisp black-white-black racing stripes!
    layer(() => {
      ell(35.5, 47.5, 12.6, 12.2, (u, v, x, y) => {
        // Classic chipmunk back racing stripes curving down left spine!
        if (x < 39) {
          const sx = (x - 24) - Math.sin((y - 36) * 0.12) * 3.5;
          if (sx > 1 && sx < 3.2) return STR[0];
          if (sx >= 3.2 && sx < 5.6) return CRM[2];
          if (sx >= 5.6 && sx < 8.2) return STR[1];
          if (sx >= 8.2 && sx < 10.6) return CRM[1];
          if (sx >= 10.6 && sx < 12.8) return STR[0];
        }
        return furShade(u, v);
      });
      // Cozy cream belly pouch
      ell(43.5, 49.5, 6.8, 8.6, creamShade);
    });

    // 3. Cute plump little feet & rounded back toes
    layer(() => {
      ell(34, 59.5, 5.2, 2.7, furShade);
      put(36, 60.5, STR[0]); put(38, 60.5, STR[0]);
      ell(44, 59.5, 4.8, 2.6, creamShade);
      put(45.5, 60.5, BRN[1]); put(47.5, 60.5, BRN[1]);
    });

    // 4. Rounded head, cute little ears & HUGE stuffed chewing cheeks!
    layer(() => {
      const hy = 26;
      // Left little round ear
      ell(32, 14.5, 4.2, 4.8, (u, v) => Math.hypot(u - 0.1, v - 0.1) < 0.56 ? PINK[1] : furShade(u, v));
      // Right little round ear
      ell(47.5, 15.0, 4.0, 4.6, (u, v) => Math.hypot(u + 0.1, v - 0.1) < 0.56 ? PINK[1] : furShade(u, v));
      // Cute rounded crown
      ell(40.5, hy, 11.4, 9.6, (u, v, x, y) => {
        // Bold dark eye stripe / pale cheek brow stripe
        if (y < hy - 1 && y > hy - 3.5 && x < 38) return CRM[2];
        if (y < hy - 3.5 && y > hy - 6.0 && x < 39) return STR[1];
        return furShade(u, v);
      });
      // HUGE adorably puffed stuffed cheeks expanding & compressing as it eats!
      ell(34.5 - puff * 0.4, hy + 4.2, 5.8 + puff * 0.65, 5.0 + puff * 0.3, (u, v) =>
        v > 0.2 ? creamShade(u, v) : furShade(u, v)
      );
      ell(47.5 + puff * 0.5, hy + 4.2, 6.2 + puff * 0.75, 5.2 + puff * 0.3, (u, v) =>
        v > 0.15 ? creamShade(u, v) : furShade(u, v)
      );
      // Rosy soft cheek warmth
      ell(49.5 + puff * 0.4, hy + 4.5, 2.2, 1.4, PINK[1]);
      ell(33.0 - puff * 0.3, hy + 4.5, 2.0, 1.3, PINK[1]);
      // Soft cream snout center
      ell(44.5, hy + 3.8, 3.6, 3.0, creamShade);
    });

    // 5. Shiny plump ACORN held snugly between tiny rosy front paws!
    layer(() => {
      const ax = 48.5, ay = 39.5 + nibble;
      // Stem
      put(ax - 1, ay - 6, CAP[0]); put(ax, ay - 5, CAP[1]);
      // Glossy plump golden-brown acorn nut
      ell(ax, ay + 1.2, 4.8, 5.2, (u, v) => {
        if (u < -0.25 && v < 0.0) return NUT[3];
        if (u + v < 0.15) return NUT[2];
        if (v > 0.45) return NUT[0];
        return NUT[1];
      });
      put(ax - 2, ay - 0.5, W); put(ax - 2, ay + 0.5, W);
      // Textured crosshatch acorn cap!
      ell(ax, ay - 2.6, 5.4, 2.8, (u, v, x, y) => {
        if (((x + y) & 1) === 0 && v < 0.5) return CAP[0];
        return v < -0.2 ? CAP[2] : CAP[1];
      });
    });

    // Tiny front paws hugging the acorn & bobbing as it nibbles!
    layer(() => {
      ell(43, 40.5 + nibble, 3.4, 2.6, creamShade);
      put(45.2, 40.5 + nibble, PINK[1]);
      ell(53.5, 40.5 + nibble, 3.0, 2.5, creamShade);
      put(51.5, 40.5 + nibble, PINK[1]);
    });

    // 6. Huge sparkling dark button eyes, button nose & nibbling smile!
    target = buf;
    const hy = 26;
    const drawChipEye = (ex, ey) => {
      if (blink === 2) {
        put(ex - 2, ey, K); put(ex - 1, ey + 0.8, K); put(ex, ey + 0.8, K); put(ex + 1, ey, K);
        return;
      }
      ell(ex, ey, 2.8, blink === 1 ? 1.8 : 3.0, K);
      put(ex - 1, ey - 1, W); put(ex, ey - 1, W);
      put(ex + 1, ey + 1, BRN[4]);
    };
    drawChipEye(37.5, hy - 0.5);
    drawChipEye(47.2, hy - 0.5);

    // Cute tiny dark nose & happy munching mouth
    ell(44.2, hy + 2.5, 1.7, 1.2, K);
    put(43.8, hy + 2.0, W);
    put(42.2, hy + 5.2 - (chew > 0.3 ? 1 : 0), K);
    put(43.5, hy + 5.6 - (chew > 0.3 ? 1 : 0), K);
    put(44.8, hy + 5.6 - (chew > 0.3 ? 1 : 0), K);
    put(46.0, hy + 5.2 - (chew > 0.3 ? 1 : 0), K);

    // Little happy "nom" cheek bounce lines!
    if (chew > 0.5) {
      put(55, hy + 2, CRM[1]); put(56, hy + 4, CRM[1]);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_chipmunk_cute_16bit;
},
function(){
const ani_arctic_fox_16bit = (() => {
  const N = 72;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#211b33");
  const W = hex("#ffffff");
  const ICE = [hex("#7a8ab0"), hex("#9fadcf"), hex("#c2cde6"), hex("#e1e8f7"), hex("#f2f6ff"), W];
  const EAR_IN = [hex("#9e8ca6"), hex("#cfc0d4"), hex("#ede4f0")];
  const EYE = [hex("#21304f"), hex("#476ca3"), hex("#8cb8f0")];
  const GLINT = hex("#bce6ff");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function snowShade(u, v, bias = 0) {
    const z = Math.sqrt(Math.max(0, 1 - u * u * 0.85 - v * v * 0.85));
    const l = -0.4 * u - 0.52 * v + 0.72 * z + bias;
    if (l > 0.82) return ICE[5];
    if (l > 0.58) return ICE[4];
    if (l > 0.34) return ICE[3];
    if (l > 0.08) return ICE[2];
    if (l > -0.18) return ICE[1];
    return ICE[0];
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }
  function star(cx, cy, r) {
    if (r <= 0) return;
    put(cx, cy, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GLINT : W;
      put(cx - k, cy, c); put(cx + k, cy, c); put(cx, cy - k, c); put(cx, cy + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const floatT = Math.sin(ph) * 2.5;
    const breath = Math.sin(ph) > 0.2 ? -1 : 0;
    const earFl = (f >= 18 && f <= 20) ? 1 : 0;
    const blink = (f === 30 || f === 35) ? 1 : (f >= 31 && f <= 34 ? 2 : 0);

    buf.fill(0);

    // 1. Thick back portion of ENORMOUS winter tail rising softly behind haunch!
    layer(() => {
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const cx = 24 - Math.sin(t * 1.9) * 11 + floatT * 0.4;
        const cy = 50 - t * 20;
        const r = 6.2 + Math.sin(t * Math.PI) * 3.0;
        ell(cx, cy, r, r * 0.9, snowShade);
      }
    });

    // 2. Plush rounded winter-coat body & thick cloud-like ruff
    layer(() => {
      ell(31, 47, 13.8, 12.0, snowShade);
      ell(38, 41 + breath * 0.4, 11.8, 11.5, snowShade);
      // Thick cloud-like winter scarf chest ruff
      ell(41.5, 38 + breath * 0.4, 9.2, 7.6, (u, v) => snowShade(u, v, 0.14));
      ell(36, 40 + breath * 0.4, 5.2, 4.4, ICE[5]);
      ell(46, 40 + breath * 0.4, 5.0, 4.2, ICE[4]);
    });

    // 3. Cute tucked fluffy snow paws peeking beneath ruff
    layer(() => {
      ell(35, 56, 4.2, 2.8, snowShade);
      ell(45, 56, 4.2, 2.8, snowShade);
    });

    // 4. ENORMOUS extra-fluffy winter tail wrapping gracefully across front like a cozy scarf!
    layer(() => {
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        // Curves forward from left side all the way across front paws, gently breathing/floating!
        const cx = 13 + t * 39 + Math.sin(t * 2.5) * 2.5;
        const cy = 44 + Math.sin(t * Math.PI * 0.85) * 11.5 + floatT * Math.pow(t, 1.15) * 0.6;
        const r = 6.0 + Math.sin(t * Math.PI) * 2.8 - Math.pow(t, 2.5) * 2.2;
        ell(cx, cy, r, r * 0.88, (u, v) => snowShade(u, v, t > 0.72 ? 0.16 : 0));
      }
      // Extra dreamy cloud-fluff tuft at sweeping tail tip
      const tx = 53 + floatT * 0.6;
      const ty = 49 + floatT * 0.4;
      ell(tx, ty - 2, 4.2, 3.4, ICE[5]);
      ell(tx + 3, ty, 3.2, 2.5, ICE[4]);
    });

    // 5. Adorable small rounded Arctic Fox ears & soft snow-white face!
    layer(() => {
      const hy = 24 + breath * 0.5;
      // Distinctly small & ROUNDED arctic ears (smaller & rounder than red fox!)
      ell(30 - earFl * 0.5, 13.5 + earFl + breath * 0.5, 4.6, 5.2, (u, v) => {
        if (Math.hypot(u - 0.1, v - 0.1) < 0.58) return v > 0.2 ? EAR_IN[0] : (u < 0 ? EAR_IN[2] : EAR_IN[1]);
        return snowShade(u, v);
      });
      ell(47.5, 13.8 + breath * 0.5, 4.5, 5.0, (u, v) => {
        if (Math.hypot(u + 0.1, v - 0.1) < 0.58) return v > 0.2 ? EAR_IN[0] : (u < 0 ? EAR_IN[2] : EAR_IN[1]);
        return snowShade(u, v);
      });
      // Soft pillowy snow-white cheeks & dome skull
      ell(39.5, hy, 12.8, 10.6, snowShade);
      ell(27, hy + 2.6, 3.8, 3.0, snowShade);
      ell(51.5, hy + 2.8, 3.6, 2.8, snowShade);
      // Cute petite fox muzzle
      ell(46.5, hy + 4.2, 5.8, 4.0, (u, v) => snowShade(u, v, 0.2));
      ell(35.5, hy - 6.8, 3.8, 2.0, ICE[5]);
    });

    // 6. Sweet winter-slate eyes, dainty black nose & drifting icy sparkle glints!
    target = buf;
    const hy = 24 + breath * 0.5;
    const drawEye = (ex, ey) => {
      if (blink === 2) {
        put(ex - 2, ey, K); put(ex - 1, ey + 1, K); put(ex, ey + 1, K); put(ex + 1, ey + 1, K); put(ex + 2, ey, K);
        return;
      }
      ell(ex, ey, 3.0, blink === 1 ? 1.8 : 3.1, K);
      ell(ex, ey + 0.5, 2.1, blink === 1 ? 1.2 : 1.9, (u, v) => v > 0.25 ? EYE[2] : EYE[1]);
      ell(ex, ey - 0.1, 1.6, blink === 1 ? 0.9 : 1.4, EYE[0]);
      put(ex - 1.1, ey - 1.1, W); put(ex - 0.1, ey - 1.1, W);
      put(ex + 1.0, ey + 1.0, GLINT);
    };
    drawEye(37.5, hy - 0.4);
    drawEye(46.5, hy - 0.4);

    // Dainty black button nose & sweet gentle smile
    ell(48.8, hy + 2.6, 2.2, 1.5, K);
    put(48, hy + 2.0, W);
    put(45.5, hy + 5.8, K); put(46.8, hy + 6.4, K); put(48.2, hy + 6.2, K); put(49.5, hy + 5.6, K);

    // Delicate winter snow sparkles
    const s1 = (f + 4) % 48, s2 = (f + 26) % 48;
    star(15, 16, s1 < 7 ? [0, 1, 2, 2, 1, 0, 0][s1] : 0);
    star(58, 22, s2 < 7 ? [0, 1, 2, 3, 2, 1, 0][s2] : 0);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_arctic_fox_16bit;
},
function(){
const ani_snow_crab_16bit = (() => {
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#251728");
  const W = hex("#ffffff");
  const SHL = [hex("#661510"), hex("#a32418"), hex("#d94124"), hex("#f76c38"), hex("#ffa05e"), hex("#ffd49e")];
  const CRM = [hex("#ba856a"), hex("#e3ba9e"), hex("#f7e0cb")];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) put(x, y, fn(ex / (r || 1), ey / (r || 1), t));
      }
    }
  }
  function shlShade(u, v, bias = 0) {
    const z = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u * 0.8 + v * v * 0.8)));
    const l = -0.38 * u - 0.54 * v + 0.72 * z + bias;
    if (l > 0.86) return SHL[5];
    if (l > 0.6) return SHL[4];
    if (l > 0.34) return SHL[3];
    if (l > 0.08) return SHL[2];
    if (l > -0.18) return SHL[1];
    return SHL[0];
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }
  function crabLeg(x0, y0, kx, ky, tx, ty, thick) {
    // Upper segment (femur) with pale snow-crab underside highlight!
    cap(x0, y0, kx, ky, thick, thick * 0.82, (u, v) =>
      v > 0.45 ? CRM[1] : (v < -0.3 ? SHL[4] : (u > 0.45 ? SHL[1] : SHL[2]))
    );
    // Lower tapered jointed leg segment (dactylus tip)
    cap(kx, ky, tx, ty, thick * 0.82, 1.0, (u, v, t) =>
      t > 0.8 ? SHL[1] : (v > 0.45 ? CRM[0] : (v < -0.25 ? SHL[4] : SHL[2]))
    );
    // Distinct joint knob!
    ell(kx, ky, thick * 0.9, thick * 0.9, (u, v) => u + v < -0.2 ? SHL[5] : SHL[1]);
  }
  function drawClaw(cx, cy, side, openAng) {
    // Arm curving from carapace out to raised snapping claw!
    const bx = cx + side * 12;
    const by = cy - 4;
    const ex = cx + side * 19.5;
    const ey = cy - 11.5;
    const wx = cx + side * 16.5;
    const wy = cy - 21.5;
    layer(() => {
      cap(bx, by, ex, ey, 2.5, 2.1, (u, v) => v > 0.4 ? CRM[1] : shlShade(u, v));
      ell(ex, ey, 2.6, 2.6, shlShade);
      cap(ex, ey, wx, wy, 2.3, 3.0, (u, v) => v > 0.4 ? CRM[1] : shlShade(u, v));
    });
    // Raised pincer palm + two articulating jaws ("chokichoki" snip!)
    layer(() => {
      // Lower fixed jaw (curved inward)
      cap(wx, wy, wx - side * 4.5, wy - 7.5, 3.4, 1.6, (u, v) =>
        v > 0.35 ? CRM[1] : shlShade(u, v)
      );
      // Inner serrated tooth edge
      put(wx - side * 2.5, wy - 4.5, CRM[2]);
      put(wx - side * 3.8, wy - 6.0, CRM[2]);
      // Upper hinged jaw opening & snapping cleanly!
      const dx = -side * (1.2 + Math.sin(openAng) * 5.2);
      const dy = -8.2 + Math.sin(openAng) * 1.4;
      cap(wx + side * 1.5, wy - 1.5, wx + dx + side * 2.2, wy + dy, 2.4, 1.1, (u, v) =>
        v < -0.2 ? SHL[5] : shlShade(u, v, 0.1)
      );
      // Plump glossy rounded claw palm
      ell(wx + side * 0.5, wy + 1.0, 4.4, 4.0, shlShade);
      put(wx - side * 0.8, wy - 0.5, SHL[5]);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.sin(ph * 2) * 1.1;
    // Rhythmic snappy claw open-close ("chokichoki") slightly offset left vs right!
    const snipL = Math.max(0, Math.sin(ph * 4)) * 0.95;
    const snipR = Math.max(0, Math.sin(ph * 4 + 1.1)) * 0.95;

    buf.fill(0);
    const cx = 37, cy = 41 + bob;

    // 1. Two proud raised snapping claws held high above carapace!
    drawClaw(cx, cy, -1, snipL);
    drawClaw(cx, cy, 1, snipR);

    // 2. 4 pairs of graceful slender jointed Snow Crab legs radiating symmetrically with ripple sway!
    layer(() => {
      for (const side of [-1, 1]) {
        const legSpecs = [
          [11, -2, 23, -8, 30, 3, 2.1],
          [12, 2, 26, -1, 31, 12, 2.1],
          [11, 6, 24, 7, 27, 19, 1.9],
          [9, 9, 18, 13, 19, 22, 1.7]
        ];
        legSpecs.forEach(([x0, y0, kx, ky, tx, ty, th], idx) => {
          const wv = Math.sin(ph * 2 + idx * 0.9 + (side < 0 ? 0 : 0.7)) * 2.1;
          crabLeg(
            cx + side * x0, cy + y0,
            cx + side * kx, cy + ky + wv * 0.5,
            cx + side * tx, cy + ty + wv,
            th
          );
        });
      }
    });

    // 3. Textured sculpted vermilion-orange heart/shield Snow Crab carapace!
    layer(() => {
      // Main rounded-pentagon sculpted shell
      ell(cx, cy, 14.5, 11.4, (u, v, x, y) => {
        // Creamy ivory front mouth/belly lip edge
        if (v > 0.72 && Math.abs(u) < 0.65) return CRM[1];
        if (Math.abs(u) < 0.12 && v > -0.35 && v < 0.45) return shlShade(u, v, -0.15);
        return shlShade(u, v);
      });
      // Elevated central shell dome ridge + side lobes
      ell(cx - 5.2, cy - 1.5, 5.2, 5.0, (u, v) => shlShade(u, v, 0.08));
      ell(cx + 5.2, cy - 1.5, 5.2, 5.0, (u, v) => shlShade(u, v, -0.02));
      ell(cx, cy - 4.0, 6.2, 4.2, (u, v) => shlShade(u, v, 0.12));
      // Delicate snow-crab shell texture dots & curved ridge crease
      put(cx - 6, cy - 4, SHL[5]); put(cx - 5, cy - 4, SHL[5]);
      put(cx - 4, cy - 5, SHL[5]); put(cx - 2, cy - 6, SHL[4]);
      put(cx + 6, cy + 2, SHL[0]); put(cx - 6, cy + 2, SHL[1]);
      put(cx - 2, cy + 3, SHL[1]); put(cx + 2, cy + 3, SHL[1]);
      put(cx - 9, cy + 1, SHL[4]); put(cx + 9, cy + 1, SHL[1]);
      // Front shell spiky rostrum edge notches
      for (const dx of [-5, -2, 2, 5]) put(cx + dx, cy - 10.6, SHL[3]);
      // Cute front smile/mouth-plates beneath carapace
      for (let dx = -3; dx <= 3; dx++) put(cx + dx, cy + 10.2, dx === 0 ? SHL[0] : CRM[2]);
    });

    // 4. Cute raised eyestalks with glossy black crab eyes!
    layer(() => {
      for (const side of [-1, 1]) {
        const ex = cx + side * 4.5;
        const ey = cy - 12.2;
        cap(cx + side * 3.5, cy - 9.0, ex, ey, 1.3, 1.2, () => SHL[3]);
        ell(ex, ey - 1, 2.0, 2.0, K);
        put(ex - 0.7, ey - 1.7, W);
      }
    });

    // Subtle crisp "snip!" motion sparks when claws close sharply
    target = buf;
    if (snipL < 0.15) { put(18, 12 + bob, W); put(16, 13 + bob, SHL[5]); }
    if (snipR < 0.15) { put(56, 12 + bob, W); put(58, 13 + bob, SHL[5]); }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_snow_crab_16bit;
},
function(){
const ani_swallowtail_butterfly_16bit = (() => {
  const N = 74;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let target = buf;

  const hex = (s) => {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0x00ff00) | ((v & 0xff) << 16)) >>> 0;
  };
  const K = hex("#1d1626");
  const W = hex("#ffffff");
  const BLK = [hex("#241d30"), hex("#382f4a"), hex("#54486b")];
  const CRM = [hex("#b39f59"), hex("#d9c97c"), hex("#f5eba8"), hex("#fff9d4")];
  const BLU = [hex("#1c4594"), hex("#3b82e6"), hex("#7cc7ff")];
  const RED = [hex("#8c1726"), hex("#de3140"), hex("#ff7870")];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    target[y * N + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "number" ? fn : fn(u, v, x, y));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + t * dx), ey = y - (y0 + t * dy);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) put(x, y, c);
      }
    }
  }
  function layer(fn) {
    lay.fill(0); target = lay;
    fn();
    target = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) buf[i] = K;
      }
    }
    for (let i = 0; i < N * N; i++) if (lay[i]) buf[i] = lay[i];
  }

  // Evaluate classic Asian Swallowtail wing pattern in normalized local coordinates
  function wingColor(u, v, isFore) {
    if (isFore) {
      // Ornate scalloped dark border with creamy crescent submarginal spots!
      const marginLine = 0.80 - Math.pow(Math.max(0, -v), 1.5) * 0.08;
      if (u > marginLine || (v < -0.82 && u > 0.20) || (v > 0.88 && u > 0.35)) {
        const spot = Math.sin(v * 14.0);
        if (u > marginLine + 0.04 && u < 0.94 && spot > 0.42) return CRM[3];
        return u > 0.88 ? BLK[0] : BLK[1];
      }
      // Delicate organic dark wing venation curving out from body
      const arcV = v - u * 0.18 * (v > 0 ? 1 : -1);
      const ang = Math.atan2(arcV + 0.08, u + 0.22);
      if (Math.abs(Math.sin(ang * 7.2)) < 0.10 && u > 0.10) return BLK[0];
      // Subtle dark inner cell crossbar
      if (u > 0.46 && u < 0.52 && v > -0.42 && v < 0.38) return BLK[0];
      // Rich dark velvety scaling at wing base
      if (u < 0.20 && Math.abs(v) < 0.72) {
        return (Math.sin(v * 18) > 0.38) ? CRM[0] : BLK[1];
      }
      if (v < -0.15 && u > 0.28 && u < 0.74) return CRM[3];
      return v > 0.25 ? CRM[1] : CRM[2];
    } else {
      // Hindwing: ornate black band with luminous iridescent blue lunules & crimson eye-spot!
      const blueBand = u > 0.52 && u < 0.76 && v > -0.38 && v < 0.65;
      const outerMargin = u >= 0.76 || v > 0.74;
      if (outerMargin) {
        const sc = Math.sin(Math.atan2(v, u) * 10.5);
        if (u > 0.80 && u < 0.91 && v > -0.35 && v < 0.58 && sc > 0.45) return CRM[2];
        return BLK[0];
      }
      if (blueBand) {
        const seg = Math.sin(Math.atan2(v, u) * 10.5);
        if (seg > 0.08) {
          return u < 0.64 ? BLU[2] : (v < 0.22 ? BLU[1] : BLU[0]);
        }
        return BLK[0];
      }
      // Jewel-like crimson-red swallowtail eye-spot!
      const er = Math.hypot((u - 0.36) * 1.45, (v - 0.52) * 1.3);
      if (er < 0.22) {
        if (er < 0.08) return RED[2];
        if (er < 0.15) return RED[1];
        return BLK[0];
      }
      // Delicate radial black veins
      const ang = Math.atan2(v - 0.05, u + 0.18);
      if (Math.abs(Math.sin(ang * 5.8)) < 0.10 && u > 0.10) return BLK[0];
      if (u < 0.18) return BLK[1];
      if (u > 0.22 && u < 0.50 && v < 0.12) return CRM[3];
      return v > 0.3 ? CRM[1] : CRM[2];
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI * 2 / 48;
    // Smooth graceful wing-flapping opening & closing + gentle buoyant hover!
    const flap = 0.69 + 0.31 * Math.cos(ph * 2); // 0.38 .. 1.0
    const hoverY = Math.round(Math.sin(ph) * 2.0);
    const wingLift = (1 - flap) * -3.0;

    buf.fill(0);
    const cx = 37, cy = 35 + hoverY;

    // 1. Symmetric ornate Swallowtail wings (compact ~82% occupancy, seamless overlap!)
    layer(() => {
      for (const side of [-1, 1]) {
        // Hindwing (smooth rounded scalloped fan overlapping beneath forewing)
        for (let py = -4; py <= 22; py++) {
          for (let px = 1; px <= 21; px++) {
            const u = px / 20;
            const v = (py - 8) / 13.5;
            const wave = Math.sin(Math.atan2(v, u) * 10.5) * 0.045;
            const edge = u * u * 1.12 + v * v * 0.90;
            if (edge <= 0.96 + wave) {
              const x = cx + side * (2 + px * flap);
              const y = cy + 1.5 + py + wingLift * u * 0.55;
              put(x, y, wingColor(u, v, false));
            }
          }
        }
        // Elegant tapered swallowtail hindwing streamer!
        const tx0 = cx + side * (2 + 11.5 * flap);
        const ty0 = cy + 18.5 + wingLift * 0.35;
        const tx1 = cx + side * (2 + 16.0 * flap);
        const ty1 = cy + 28.0 + wingLift * 0.55;
        cap(tx0, ty0, tx1, ty1, 1.9, 0.85, BLK[0]);
        put((tx0 + tx1) * 0.5, (ty0 + ty1) * 0.5, CRM[2]);

        // Forewing (wide sweeping graceful upper wing overlapping smoothly over hindwing!)
        for (let py = -21; py <= 7; py++) {
          for (let px = 1; px <= 26; px++) {
            const u = px / 25;
            const topY = -5 - u * 16.5 + Math.pow(u, 2.2) * 3.5;
            const botY = 6.2 + u * 2.0 - Math.pow(Math.max(0, u - 0.52), 1.65) * 19;
            if (py >= topY && py <= botY) {
              const v = (py - (topY + botY) * 0.5) / ((botY - topY) * 0.5 || 1);
              const x = cx + side * (2 + px * flap);
              const y = cy - 1 + py + wingLift * u;
              put(x, y, wingColor(u, v, true));
            }
          }
        }
      }
    });

    // 2. Velvety dark thorax, striped slender abdomen, cute head & clubbed antennae!
    layer(() => {
      ell(cx, cy + 9.0, 2.9, 8.4, (u, v, x, y) => {
        if (Math.abs(u) > 0.58) return CRM[1];
        if ((y - Math.round(cy)) % 3 === 0) return BLK[2];
        return BLK[0];
      });
      ell(cx, cy - 2, 3.6, 5.6, (u, v) => u < -0.25 ? BLK[2] : (u > 0.4 ? BLK[0] : BLK[1]));
      ell(cx, cy - 8.8, 3.0, 2.6, BLK[1]);
      put(cx - 2.4, cy - 9.0, BLK[2]); put(cx + 2.4, cy - 9.0, BLK[0]);
      for (const side of [-1, 1]) {
        cap(cx + side * 1.4, cy - 10.8, cx + side * 6.0, cy - 18.2, 0.7, 0.6, BLK[0]);
        ell(cx + side * 6.6, cy - 19.0, 1.2, 1.0, BLK[0]);
      }
    });

    // 3. Delicate floating golden pollen sparkle dust drifting gently!
    target = buf;
    const sp1 = (f + 4) % 48, sp2 = (f + 28) % 48;
    const star = (sx, sy, r) => {
      if (r <= 0) return;
      put(sx, sy, W);
      for (let k = 1; k <= r; k++) {
        const c = k === r ? CRM[2] : W;
        put(sx - k, sy, c); put(sx + k, sy, c); put(sx, sy - k, c); put(sx, sy + k, c);
      }
    };
    star(16, 17 + hoverY, sp1 < 7 ? [0, 1, 2, 2, 1, 0, 0][sp1] : 0);
    star(58, 49 + hoverY, sp2 < 7 ? [0, 1, 2, 3, 2, 1, 0][sp2] : 0);
    put(23, 52 - (f % 16) * 0.3, CRM[3]);
    put(51, 16 + (f % 16) * 0.3, CRM[2]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_swallowtail_butterfly_16bit;
}
]);
