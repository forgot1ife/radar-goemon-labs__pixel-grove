window.pixelBatch("8931-hi",[
function(){
const bld_stone_tower_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#201526"),
    olB: hex("#18274d"),
    // Dressed limestone cylinder ramp
    s0: hex("#39364a"), s1: hex("#59566e"), s2: hex("#7e7d96"), s3: hex("#a5a6bd"), s4: hex("#cfd1e3"), s5: hex("#eef0fa"),
    // Royal blue shingled spire roof
    r0: hex("#142247"), r1: hex("#1f376e"), r2: hex("#2e53a1"), r3: hex("#4979cc"), r4: hex("#73a6eb"), r5: hex("#b0d5ff"),
    // Red swallowtail pennant flag
    f0: hex("#6e1222"), f1: hex("#a81e2c"), f2: hex("#d93832"), f3: hex("#fa5e48"), f4: hex("#ff9b80"),
    // Brass finial & door handle
    g0: hex("#8f5516"), g1: hex("#d49324"), g2: hex("#ffd54f"), g3: hex("#fff7b8"),
    // Heavy oak door & iron
    w0: hex("#331a12"), w1: hex("#59301e"), w2: hex("#854c2c"), w3: hex("#b07144"),
    iron: hex("#3a3947"), ironL: hex("#6b6a7d"),
    // Climbing ivy & mossy base
    m0: hex("#1d4a24"), m1: hex("#327531"), m2: hex("#5cad42"), m3: hex("#99db63")
  };

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  let target = base;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function moss(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        if (dx * dx + dy * dy > 1) continue;
        const l = -0.35 * dx - 0.55 * dy + 0.5 + (vnoise(x * 0.45, y * 0.45) - 0.5) * 0.36;
        put(x, y, l > 0.72 ? C.m3 : l > 0.48 ? C.m2 : l > 0.24 ? C.m1 : C.m0);
      }
    }
  }

  function buildBase() {
    base.fill(0);
    target = base;
    const cx = 82;

    // 1. Tapered cylindrical cut-stone shaft (y=77..144)
    for (let y = 77; y <= 144; y++) {
      const k = (y - 77) / 67;
      const plinth = y >= 134 ? Math.pow((y - 134) / 10, 1.3) * 6 : 0;
      const hw = Math.round(28 + k * 10 + plinth);
      const bh = 9, row = Math.floor((y - 77) / bh);
      const ly = (y - 77) % bh;
      const off = (row % 2) * 7;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw; // -1..1 cylindrical wrap
        const ang = Math.asin(Math.max(-0.98, Math.min(0.98, u)));
        const tx = Math.floor((ang + 1.6) * 20) + off;
        const mortV = (tx % 14 === 13);
        const mortH = (ly === bh - 1);
        const id = hash2(Math.floor(tx / 14), row);
        const grit = (vnoise(x * 0.28, y * 0.28) - 0.5) * 0.14;
        // Cylindrical lighting favoring upper-left
        let l = 0.58 - u * 0.44 + (id - 0.5) * 0.16 + grit;
        if (y < 85) l -= 0.18 * (1 - (y - 77) / 8); // corbel overhang shadow
        if (ly === 0) l += 0.14;
        if (mortH || mortV) l -= 0.34;
        if (y === 134) l += 0.22;
        if (y > 140) l -= 0.14;
        const ramp = [C.s0, C.s1, C.s2, C.s3, C.s4, C.s5];
        let idx = Math.floor(l * (ramp.length - 1));
        idx = idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx;
        put(x, y, ramp[idx]);
      }
    }

    // 2. Heavy iron-banded arched wooden tower door (x=72..92, y=121..144)
    rect(72, 127, 20, 18, C.w0);
    disc(82, 127, 10.2, C.w0);
    // Stone arch frame
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.26) {
      disc(82 + Math.cos(a) * 11.2, 127 + Math.sin(a) * 11.2, 2.5, a < Math.PI * 1.55 ? C.s4 : C.s2);
    }
    for (let py = 117; py < 145; py++) {
      for (let px = 74; px < 90; px++) {
        if (py < 127 && (px - 82) ** 2 + (py - 127) ** 2 > 68) continue;
        const seam = (px - 74) % 4 === 0;
        const lit = px < 80;
        put(px, py, seam ? C.w0 : lit ? C.w3 : px < 86 ? C.w2 : C.w1);
      }
    }
    // Iron hinge bands & stud rivets
    for (const sy of [128, 138]) {
      rect(74, sy, 16, 2, C.iron); rect(74, sy, 14, 1, C.ironL);
      put(76, sy + 1, C.s4); put(87, sy + 1, C.s4);
    }
    disc(86, 133, 1.8, C.g2); put(85, 132, C.g3);

    // 3. Narrow medieval arrow-slit lookout windows
    // Center slit
    rect(78, 93, 8, 16, C.s1); rect(78, 93, 2, 16, C.s4); rect(78, 108, 8, 2, C.s4);
    rect(80, 95, 4, 12, C.ol); rect(79, 100, 6, 2, C.ol);
    // Left side slit
    rect(58, 104, 4, 11, C.ol); put(57, 114, C.s5); put(57, 104, C.s5);
    // Right side slit
    rect(103, 101, 4, 11, C.ol); put(106, 111, C.s1);

    // 4. Flared stone corbels & battlement collar (y=61..78)
    for (let y = 61; y <= 78; y++) {
      const hw = y > 73 ? 33 : 36;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw;
        // Crenellation merlon notches along top edge
        if (y <= 66) {
          const slot = (x - (cx - hw)) % 14;
          if (slot >= 6 && slot <= 9) continue;
        }
        // Corbel brackets along bottom rim
        if (y >= 74 && (Math.abs(x - cx) % 9 < 3)) continue;
        let l = 0.62 - u * 0.42;
        if (y === 61 || y === 67) l += 0.16;
        if (y === 73) l -= 0.28;
        if ((x - cx) % 14 === 0 && y < 74) l -= 0.22;
        const ramp = [C.s0, C.s1, C.s2, C.s3, C.s4, C.s5];
        let idx = Math.floor(l * (ramp.length - 1));
        idx = idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx;
        put(x, y, ramp[idx]);
      }
    }

    // 5. Conical royal-blue shingled spire roof (y=29..62)
    for (let y = 29; y <= 62; y++) {
      const k = (y - 29) / 33;
      const hw = Math.round(3 + k * 34);
      const th = 5, row = Math.floor((y - 29) / th), ly = (y - 29) % th;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        const ang = Math.asin(Math.max(-0.98, Math.min(0.98, u)));
        const sx = Math.floor((ang + 1.6) * 18) + (row % 2) * 4;
        const seamV = (sx % 8 === 7);
        const seamH = (ly === th - 1);
        let l = 0.64 - u * 0.44 + (vnoise(x * 0.3, y * 0.3) - 0.5) * 0.12;
        if (ly === 0) l += 0.16;
        if (seamH || seamV) l -= 0.3;
        if (y === 62) l -= 0.34;
        const ramp = [C.r0, C.r1, C.r2, C.r3, C.r4, C.r5];
        let idx = Math.floor(l * (ramp.length - 1));
        idx = idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx;
        put(x, y, ramp[idx]);
      }
    }

    // 6. Brass finial ball & flagstaff pole
    rect(cx - 1, 14, 3, 15, C.w0);
    rect(cx - 1, 14, 1, 15, C.w3);
    disc(cx, 28, 4.4, C.g0);
    disc(cx - 0.5, 27.5, 3.6, C.g1);
    disc(cx - 1.2, 26.8, 2.2, C.g2);
    put(cx - 2, 26, C.g3);
    disc(cx, 13, 2.4, C.g2); put(cx - 1, 12, C.g3);

    // 7. Climbing ivy accents & mossy stone tufts around plinth
    moss(43, 142, 6.2); moss(52, 144, 4.6);
    moss(119, 142, 6.5); moss(111, 144, 4.5);
    moss(58, 124, 3.6); moss(54, 118, 2.8); moss(61, 130, 3.0);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.set(base);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const cx = 82;

    // Lively fluttering crimson swallowtail pennant flag waving smoothly!
    const flagLen = 40;
    for (let i = 1; i <= flagLen; i++) {
      const wave = Math.sin(t * 2 - i * 0.19) * (0.8 + i * 0.105);
      const shadeWave = Math.cos(t * 2 - i * 0.19);
      const fy = Math.round(20 + wave);
      const halfH = Math.round(7.5 - i * 0.08);
      const notch = i > 30 ? (i - 30) * 0.65 : 0;
      for (let dy = -halfH; dy <= halfH; dy++) {
        if (notch > 0 && Math.abs(dy) < notch) continue;
        let c = shadeWave > 0.25 ? C.f3 : shadeWave < -0.3 ? C.f1 : C.f2;
        if (dy === -halfH) c = C.f4;
        else if (dy === halfH) c = C.f0;
        put(cx + 1 + i, fy + dy, c);
      }
    }

    // Selective dark outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = y > 29 && y < 62 ? C.olB : C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_stone_tower_hi;
},
function(){
const bld_clock_house_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#231424"),
    // Plum-burgundy shingled roof
    r0: hex("#301627"), r1: hex("#52243b"), r2: hex("#7d3852"), r3: hex("#a8526b"), r4: hex("#d1798e"), r5: hex("#ebb0bc"),
    // Half-timber oak beams
    w0: hex("#331a12"), w1: hex("#592f1d"), w2: hex("#85492b"), w3: hex("#b06c3e"), w4: hex("#d4945e"),
    // Cream plaster infill
    p0: hex("#ab927b"), p1: hex("#cfb9a2"), p2: hex("#ebdbc7"), p3: hex("#f7ede0"), p4: hex("#fffaf2"),
    // Brass clock bezel & pendulum
    g0: hex("#734014"), g1: hex("#b0711c"), g2: hex("#e39e2b"), g3: hex("#ffd652"), g4: hex("#fff6b3"),
    // Clock dial & hands
    d0: hex("#1d243d"), d1: hex("#3e486b"),
    i0: hex("#cfc6b2"), i1: hex("#ede6d5"), i2: hex("#fffdf5"),
    handRed: hex("#b82834"),
    // Alcove glass & stone
    s0: hex("#474357"), s1: hex("#706b82"), s2: hex("#9e99b0"), s3: hex("#cdc9db"),
    a0: hex("#171f36"), a1: hex("#2d3d61"), a2: hex("#4e6994"), a3: hex("#c4ebff"),
    // Warm lights & greenery
    l1: hex("#f0a224"), l2: hex("#ffd859"), l3: hex("#fff7b8"),
    m0: hex("#1e4a24"), m1: hex("#357833"), m2: hex("#63b545"), m3: hex("#a1de66")
  };

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  let target = base;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
      if (w >= 3) { put(px - 1, py, c); put(px, py - 1, c); }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const c = typeof fn === "number" ? fn : fn(x, y);
          if (c) target[y * N + x] = c;
        }
      }
    }
  }

  function timber(x, y, w, h, vert) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const g = vert ? vnoise((x + i) * 0.6, (y + j) * 0.14) : vnoise((x + i) * 0.14, (y + j) * 0.6);
        const edge = vert ? (i === 0 ? 0.22 : i === w - 1 ? -0.25 : 0) : (j === 0 ? 0.22 : j === h - 1 ? -0.25 : 0);
        const v = 0.48 + (g - 0.5) * 0.44 + edge;
        put(x + i, y + j, v > 0.72 ? C.w3 : v > 0.42 ? C.w2 : v > 0.18 ? C.w1 : C.w0);
      }
    }
  }

  function bush(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        if (dx * dx + dy * dy > 1) continue;
        const l = -0.35 * dx - 0.55 * dy + 0.5 + (vnoise(x * 0.45, y * 0.45) - 0.5) * 0.36;
        put(x, y, l > 0.74 ? C.m3 : l > 0.48 ? C.m2 : l > 0.22 ? C.m1 : C.m0);
      }
    }
  }

  function buildBase() {
    base.fill(0);
    target = base;
    const cx = 82;

    // 1. Stone plinth foundation base (x=36..128, y=132..142)
    for (let y = 132; y <= 142; y++) {
      for (let x = 36; x <= 128; x++) {
        const mort = (y === 137 || y === 142 || ((x + (y > 137 ? 7 : 0)) % 14 === 13));
        put(x, y, mort ? C.s0 : y === 132 ? C.s3 : y < 137 ? C.s2 : C.s1);
      }
    }

    // 2. Storybook plaster house body & steep gable triangle
    const plaster = (x, y) => {
      const n = (vnoise(x * 0.15, y * 0.15) - 0.5) * 0.24;
      const side = (x < 46 || x > 118) ? -0.15 : 0;
      const v = 0.72 + n + side;
      return v > 0.78 ? C.p4 : v > 0.54 ? C.p3 : v > 0.32 ? C.p2 : C.p1;
    };
    poly([[40, 70], [124, 70], [124, 132], [40, 132]], plaster);
    poly([[40, 70], [cx, 28], [124, 70]], plaster);

    // 3. Heavy oak half-timber beams & diagonal braces
    timber(38, 70, 7, 62, true);
    timber(119, 70, 7, 62, true);
    timber(38, 93, 88, 6, false);
    timber(60, 99, 6, 33, true);
    timber(98, 99, 6, 33, true);
    seg(43, 72, 60, 92, C.w1, 3); seg(44, 71, 61, 91, C.w2, 2);
    seg(120, 72, 103, 92, C.w1, 3); seg(119, 71, 102, 91, C.w2, 2);

    // 4. Steep plum-burgundy shingled gable roof overhanging body
    const roofShade = (x, y) => {
      const right = x > cx;
      const th = 6;
      const ly = (y - 20) % th;
      const tx = (x + Math.floor(y / th) * 4) % 9;
      let l = right ? 0.35 : 0.65;
      if (ly === th - 1 || tx === 8) l -= 0.25;
      if (ly === 0) l += 0.16;
      const ramp = [C.r0, C.r1, C.r2, C.r3, C.r4, C.r5];
      let k = Math.floor(l * (ramp.length - 1));
      k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
      return ramp[k];
    };
    poly([[cx - 4, 20], [cx, 20], [cx, 33], [41, 74], [27, 73]], roofShade);
    poly([[cx, 20], [cx + 4, 20], [137, 73], [123, 74], [cx, 33]], roofShade);
    // Crisp bright bargeboard trim edges
    seg(cx - 4, 20, 27, 72, C.r4, 2);
    seg(cx - 3, 21, 28, 73, C.r5, 1);
    seg(cx + 4, 20, 137, 72, C.r2, 2);
    seg(cx + 3, 22, 135, 73, C.r0, 1);
    // Brass spire finial crown on gable apex
    rect(cx - 1, 11, 3, 10, C.g1); rect(cx - 1, 11, 1, 10, C.g4);
    disc(cx, 20, 5.2, C.g0); disc(cx - 0.6, 19.4, 4.0, C.g2); disc(cx - 1.5, 18.5, 2.2, C.g4);
    disc(cx, 12, 2.1, C.g3);

    // 5. Left wooden shop door + hanging brass lamp
    rect(45, 105, 15, 27, C.w0);
    rect(47, 107, 11, 25, C.w2);
    rect(47, 107, 2, 25, C.w3);
    rect(49, 110, 7, 6, C.l1); rect(50, 111, 5, 4, C.l2); put(50, 111, C.l3);
    rect(49, 120, 7, 8, C.w1);
    disc(55, 119, 1.5, C.g3);
    // Carriage lamp bracket
    rect(56, 100, 6, 2, C.d0);
    disc(59, 104, 2.6, C.g1); disc(59, 104, 1.7, C.l3);

    // 6. Right warm pane frame + sill
    rect(105, 104, 13, 16, C.w1);
    rect(103, 120, 17, 4, C.w3); rect(103, 123, 17, 1, C.w0);

    // 7. Big ornate brass clock bezel framing dial (cx=82, cy=67)
    const cy = 67;
    disc(cx, cy, 24.0, C.g0);
    disc(cx, cy, 22.0, C.g1);
    disc(cx - 0.8, cy - 0.8, 20.4, C.g2);
    disc(cx - 1.0, cy - 1.0, 18.8, C.g3);
    // Carved brass rosette studs around bezel rim
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      disc(cx + Math.cos(a) * 20.6, cy + Math.sin(a) * 20.6, 1.6, i > 4 && i < 10 ? C.g4 : C.g0);
    }

    // 8. Side leafy garden shrubs framing plinth
    bush(34, 139, 6.2); bush(41, 141, 4.4);
    bush(130, 139, 6.2); bush(123, 141, 4.4);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.set(base);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const cx = 82;

    // 1. Right warm glowing shop pane pulse
    const warm = Math.sin(t) > -0.1;
    rect(107, 106, 9, 12, warm ? C.l2 : C.l1);
    rect(107, 106, 5, 6, warm ? C.l3 : C.l2);
    rect(111, 106, 1, 12, C.w1); rect(107, 112, 9, 1, C.w1);

    // 2. Glass-fronted pendulum alcove swaying golden bob! (x=66..98, y=99..132)
    rect(66, 99, 32, 33, C.w0);
    rect(68, 101, 28, 29, C.a0);
    rect(70, 102, 24, 27, C.a1);
    // Subtle vertical dark recess shadows
    rect(70, 102, 3, 27, C.a0);
    const swingAng = Math.sin(t * 2) * 0.44;
    const px0 = cx, py0 = 102;
    const bx = px0 + Math.sin(swingAng) * 18.5;
    const by = py0 + Math.cos(swingAng) * 18.5;
    seg(px0, py0, bx, by, C.g2, 2);
    disc(bx, by, 5.4, C.g0);
    disc(bx, by, 4.6, C.g2);
    disc(bx - 1.2, by - 1.2, 2.8, C.g3);
    put(bx - 2, by - 2, C.g4);
    // Crisp diagonal glass sheen streaks over recess
    seg(71, 122, 82, 104, C.a3, 1);
    seg(73, 122, 84, 104, C.a2, 1);
    rect(64, 129, 36, 4, C.w3); rect(64, 132, 36, 1, C.w0);

    // 3. Ivory clock dial face & ticking hands!
    const cy = 67;
    disc(cx, cy, 17.0, C.i0);
    disc(cx - 0.5, cy - 0.5, 15.8, C.i1);
    disc(cx - 1.0, cy - 1.0, 14.4, C.i2);
    // Ornate hour tick marks around perimeter
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const major = i % 3 === 0;
      const r0 = major ? 11.4 : 12.6;
      const r1 = 14.6;
      seg(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, major ? C.d0 : C.d1, major ? 2 : 1);
    }
    // Minute hand ticking cleanly in 12 crisp steps per 48-frame loop
    const stepF = Math.floor(f / 4);
    const minAng = (stepF / 12) * Math.PI * 2 - Math.PI / 2;
    const hrAng = (stepF / 12) * (Math.PI / 6) - Math.PI / 2 + 0.52;
    seg(cx, cy, cx + Math.cos(hrAng) * 8.4, cy + Math.sin(hrAng) * 8.4, C.d0, 2);
    seg(cx, cy, cx + Math.cos(minAng) * 12.2, cy + Math.sin(minAng) * 12.2, C.handRed, 2);
    // Subtle curved glass glint across upper-left dial
    seg(cx - 10, cy - 4, cx - 4, cy - 10, C.g4, 1);
    disc(cx, cy, 2.4, C.g1);
    disc(cx - 0.5, cy - 0.5, 1.4, C.g4);

    // Selective dark plum outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_clock_house_hi;
},
function(){
const bld_log_cabin_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#23151d"),
    olG: hex("#122e22"),
    // Forest green shingled roof
    r0: hex("#10291e"), r1: hex("#1b4730"), r2: hex("#2a6b42"), r3: hex("#429154"), r4: hex("#6bb86d"), r5: hex("#a1db8d"),
    // Cedar log bark ramp
    l0: hex("#381c10"), l1: hex("#5c301a"), l2: hex("#854825"), l3: hex("#ab6635"), l4: hex("#cf8b4f"), l5: hex("#e8b074"),
    // End-grain log rings
    e0: hex("#8c5e3a"), e1: hex("#bd8a5c"), e2: hex("#e0b582"), e3: hex("#f5d6a6"),
    // Stacked stone chimney & foundation
    s0: hex("#434152"), s1: hex("#666478"), s2: hex("#8f8ea3"), s3: hex("#b8b9cc"), s4: hex("#dee0ee"),
    // Glowing cabin pane
    g0: hex("#8a3e16"), g1: hex("#cc7220"), g2: hex("#f5ab36"), g3: hex("#ffda61"), g4: hex("#fff7b8"),
    // Pine bushes & mushroom accent
    f0: hex("#193d1f"), f1: hex("#2a612d"), f2: hex("#4c913d"), f3: hex("#82c456"),
    shCap: hex("#db4439"), shDot: hex("#fff5d9"),
    // Chimney smoke
    m0: hex("#908ca3"), m1: hex("#bdbed1"), m2: hex("#e1e3f2"), m3: hex("#f7faff")
  };

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  let target = base;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const c = typeof fn === "number" ? fn : fn(x, y);
          if (c) target[y * N + x] = c;
        }
      }
    }
  }

  function drawLog(x0, x1, y, h, notches) {
    const ramp = [C.l0, C.l1, C.l2, C.l3, C.l4, C.l5];
    for (let dy = 0; dy < h; dy++) {
      const u = (dy + 0.5) / h; // 0 top -> 1 bottom
      const cyl = Math.sin(u * Math.PI);
      for (let x = x0; x <= x1; x++) {
        const bark = (vnoise(x * 0.16, (y + dy) * 0.55) - 0.5) * 0.24;
        let l = 0.18 + cyl * 0.52 + (1 - u) * 0.26 + bark;
        if (dy === h - 1) l = 0.05;
        let k = Math.floor(l * (ramp.length - 1));
        k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
        put(x, y + dy, ramp[k]);
      }
    }
    if (notches) {
      for (const nx of [x0 - 4, x1 + 4]) {
        const cy = y + h * 0.5 - 0.5;
        disc(nx, cy, h * 0.5 + 0.2, C.l1);
        for (let dy = -Math.floor(h / 2); dy <= Math.floor(h / 2); dy++) {
          for (let dx = -Math.floor(h / 2); dx <= Math.floor(h / 2); dx++) {
            const d = Math.hypot(dx, dy);
            if (d > h * 0.44) continue;
            put(nx + dx, cy + dy, d < 1.3 ? C.e0 : Math.floor(d) % 2 === 0 ? C.e3 : C.e1);
          }
        }
      }
    }
  }

  function stoneBlockWall(x0, y0, x1, y1, bh, bw) {
    const ramp = [C.s0, C.s1, C.s2, C.s3, C.s4];
    for (let y = y0; y <= y1; y++) {
      const row = Math.floor((y - y0) / bh);
      const off = (row % 2) * Math.floor(bw / 2);
      const ly = (y - y0) % bh;
      for (let x = x0; x <= x1; x++) {
        const lx = (x - x0 + off) % bw;
        if (ly === bh - 1 || lx === bw - 1) { put(x, y, C.s0); continue; }
        const id = hash2(Math.floor((x - x0 + off) / bw), row);
        let l = 0.50 + (id - 0.5) * 0.28 + (vnoise(x * 0.3, y * 0.3) - 0.5) * 0.12;
        if (ly === 0) l += 0.18;
        if (lx === 0) l += 0.1;
        let k = Math.floor(l * (ramp.length - 1));
        k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
        put(x, y, ramp[k]);
      }
    }
  }

  function bush(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        if (dx * dx + dy * dy > 1) continue;
        const l = -0.35 * dx - 0.55 * dy + 0.5 + (vnoise(x * 0.45, y * 0.45) - 0.5) * 0.4;
        put(x, y, l > 0.72 ? C.f3 : l > 0.46 ? C.f2 : l > 0.22 ? C.f1 : C.f0);
      }
    }
  }

  function buildBase() {
    base.fill(0);
    target = base;

    // 1. Tall stacked fieldstone chimney on right side
    stoneBlockWall(106, 33, 125, 86, 7, 10);
    rect(104, 30, 24, 5, C.s3); rect(104, 30, 24, 1, C.s4); rect(104, 34, 24, 2, C.s0);

    // 2. Main cabin body stacked round cedar logs (y=77..125)
    for (let row = 0; row < 6; row++) {
      drawLog(37, 117, 77 + row * 8, 8, true);
    }
    // Gable triangle horizontal log courses above wall
    for (let y = 45; y < 77; y += 8) {
      const mid = y + 4;
      const hw = Math.round(((mid - 42) / 35) * 40);
      drawLog(77 - hw, 77 + hw, y, 8, false);
    }

    // 3. Plank wooden door opening onto porch
    rect(49, 86, 22, 36, C.l0);
    for (let px = 51; px < 69; px += 4) {
      for (let py = 88; py < 122; py++) {
        put(px, py, C.l0);
        put(px + 1, py, px < 59 ? C.l4 : C.l3);
        put(px + 2, py, C.l2);
        put(px + 3, py, C.l1);
      }
    }
    disc(65, 106, 1.8, C.g3);

    // 4. Static cabin pane frame
    rect(82, 86, 22, 22, C.l0);
    rect(79, 108, 28, 4, C.l3); rect(79, 111, 28, 1, C.l0);

    // 5. Raised wooden porch deck, stone foundation, stairs & balustrades
    rect(29, 121, 98, 7, C.l3);
    rect(29, 121, 98, 2, C.l5);
    rect(29, 126, 98, 2, C.l0);
    for (let x = 35; x < 125; x += 12) seg(x, 122, x, 125, C.l1, 1);
    stoneBlockWall(31, 128, 125, 139, 6, 12);
    rect(31, 128, 94, 1, C.s4);

    // Steps leading down from front door
    rect(47, 128, 26, 5, C.l4); rect(47, 132, 26, 2, C.l0);
    rect(44, 133, 32, 6, C.l3); rect(44, 138, 32, 2, C.l0);

    // Porch posts & railings
    rect(32, 100, 6, 21, C.l2); rect(32, 100, 2, 21, C.l4); rect(37, 100, 1, 21, C.l0);
    rect(116, 100, 6, 21, C.l2); rect(116, 100, 2, 21, C.l4); rect(121, 100, 1, 21, C.l0);
    rect(32, 109, 15, 4, C.l4); rect(32, 112, 15, 1, C.l0);
    rect(73, 109, 49, 4, C.l4); rect(73, 112, 49, 1, C.l0);
    for (const bx of [41, 80, 89, 98, 107]) {
      rect(bx, 113, 3, 8, C.l2); rect(bx, 113, 1, 8, C.l4);
    }

    // 6. Steep forest-green shingled A-frame roof overhanging cabin
    const roofFn = (x, y) => {
      const right = x > 77;
      const ly = (y - 33) % 6;
      const tx = (x + Math.floor(y / 6) * 4) % 9;
      let l = right ? 0.36 : 0.68;
      if (ly === 5 || tx === 8) l -= 0.25;
      if (ly === 0) l += 0.14;
      const ramp = [C.r0, C.r1, C.r2, C.r3, C.r4, C.r5];
      let k = Math.floor(l * (ramp.length - 1));
      k = k < 0 ? 0 : k >= ramp.length ? ramp.length - 1 : k;
      return ramp[k];
    };
    poly([[77, 33], [77, 45], [33, 86], [24, 82]], roofFn);
    poly([[77, 33], [130, 82], [121, 86], [77, 45]], roofFn);
    seg(77, 33, 24, 81, C.r5, 2);
    seg(77, 33, 130, 81, C.r3, 2);
    seg(77, 44, 33, 85, C.r0, 2);
    seg(77, 44, 121, 85, C.r0, 2);
    // Ridge log cap poking out at apex
    disc(77, 39, 5.2, C.l1);
    disc(77, 39, 4.0, C.e2);
    disc(76.5, 38.5, 2.2, C.e3);
    put(77, 39, C.e0);

    // 7. Cozy forest fern bushes & tiny red mushroom
    bush(24, 136, 6.8); bush(32, 139, 5.0);
    bush(128, 135, 7.2); bush(135, 138, 5.2);
    rect(121, 138, 2, 3, C.e3);
    disc(122, 137, 2.6, C.shCap);
    put(121, 136, C.shDot); put(123, 137, C.shDot);
  }

  buildBase();

  function drawSmoke(cx, cy, r) {
    const x0 = Math.max(8, Math.floor(cx - r)), x1 = Math.min(N - 9, Math.ceil(cx + r));
    const y0 = Math.max(8, Math.floor(cy - r)), y1 = Math.min(N - 9, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / r, row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r;
        if (dx * dx + dy * dy > 1) continue;
        const l = -0.4 * dx - 0.56 * dy + 0.5;
        buf[row + x] = l > 0.72 ? C.m3 : l > 0.44 ? C.m2 : l > 0.18 ? C.m1 : C.m0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.set(base);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const warm = Math.sin(t * 2) > -0.2;

    // Animated warm glowing cabin panes
    for (let py = 88; py < 106; py++) {
      for (let px = 84; px < 102; px++) {
        const d = Math.hypot((px - 91) / 18, (py - 97) / 18);
        const v = 0.85 - d * 0.9 + (warm ? 0.12 : -0.06);
        put(px, py, v > 0.72 ? C.g4 : v > 0.52 ? C.g3 : v > 0.30 ? C.g2 : v > 0.14 ? C.g1 : C.g0);
      }
    }
    rect(92, 88, 2, 18, C.l1);
    rect(84, 96, 18, 2, C.l1);
    seg(85, 92, 89, 89, C.g4, 1);

    // Gentle soft white smoke curling smoothly from stone chimney
    for (let k = 0; k < 8; k++) {
      const u = (f / P + k * 0.125) % 1;
      const sx = 115 + u * 12 + Math.sin(u * Math.PI * 2 + k * 0.5) * 2.6;
      const sy = 30 - u * 16;
      const r = 3.2 + Math.sin(u * Math.PI) * 4.6;
      if (sy > 12) drawSmoke(sx, sy, r);
    }

    // Selective dark outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = y < 86 && x < 126 && x > 26 ? C.olG : C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_log_cabin_hi;
},
function(){
const bld_flower_shop_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#231824"),
    olG: hex("#1a3d31"),
    // Soft sage green roof & pilasters
    g0: hex("#1c4235"), g1: hex("#2d6650"), g2: hex("#499473"), g3: hex("#7bc79d"), g4: hex("#b5edca"), g5: hex("#dcfce6"),
    // Cream plaster facade
    w0: hex("#b8a693"), w1: hex("#d9cab8"), w2: hex("#f0e5d8"), w3: hex("#f9f2e8"), w4: hex("#fffbf5"),
    // Striped mint awning
    c0: hex("#bfd6c9"), c1: hex("#e1f2e8"), c2: hex("#f7fff9"),
    // Terracotta flower pots & wood bench
    t0: hex("#632b18"), t1: hex("#994524"), t2: hex("#c7663a"), t3: hex("#e68e5e"),
    d0: hex("#3b1f13"), d1: hex("#663822"), d2: hex("#945633"), d3: hex("#bf7d4b"),
    // Bright storefront glass
    b0: hex("#264361"), b1: hex("#4c87b5"), b2: hex("#8fd0f2"), b3: hex("#def6ff"), b4: hex("#ffffff"),
    // Blossoms & foliage
    l0: hex("#1c4f28"), l1: hex("#34823b"), l2: hex("#63ba4c"), l3: hex("#a5e06c"),
    fR: hex("#eb3f5c"), fRl: hex("#ff7a92"),
    fP: hex("#ff7ca8"), fPl: hex("#ffb5d0"),
    fY: hex("#ffd53b"), fYl: hex("#fff18c"),
    fW: hex("#fffaf2"),
    // Stone curb
    s0: hex("#4f4b5e"), s1: hex("#78748a"), s2: hex("#a8a4ba"), s3: hex("#d3d0e0")
  };

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  let target = base;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const c = typeof fn === "number" ? fn : fn(x, y);
          if (c) target[y * N + x] = c;
        }
      }
    }
  }

  function drawPot(cx, by, sway, pDark, pLit, centerCol) {
    // Terracotta pot with rim lip
    poly([[cx - 6, by], [cx + 6, by], [cx + 4, by + 10], [cx - 4, by + 10]], (x, y) => {
      const u = (x - cx) / 5;
      return u < -0.35 ? C.t3 : u < 0.2 ? C.t2 : u < 0.65 ? C.t1 : C.t0;
    });
    rect(cx - 7, by - 3, 14, 4, C.t2);
    rect(cx - 7, by - 3, 6, 3, C.t3);
    rect(cx - 7, by, 14, 1, C.t0);
    // Lush swaying leafy bouquet crown
    disc(cx, by - 6, 5.2, C.l0);
    disc(cx + sway * 0.4, by - 7.5, 4.6, C.l1);
    put(cx + sway * 0.6 - 2, by - 9, C.l2); put(cx + sway * 0.6 + 2, by - 9, C.l2);
    // Cluster of tiny bright blossoms
    const fx = cx + sway;
    disc(fx - 3, by - 10, 2.2, pDark); put(fx - 3.5, by - 11, pLit); put(fx - 3, by - 10, centerCol);
    disc(fx + 3, by - 9, 2.1, pDark); put(fx + 2.5, by - 10, pLit); put(fx + 3, by - 9, centerCol);
    disc(fx, by - 13, 2.6, pDark); put(fx - 1, by - 14, pLit); put(fx, by - 13, centerCol);
  }

  function buildBase() {
    base.fill(0);
    target = base;

    // 1. Wide stone sidewalk curb base (x=20..144, y=132..142)
    for (let y = 132; y <= 142; y++) {
      for (let x = 20; x <= 144; x++) {
        const mort = (y === 142 || x % 18 === 17);
        put(x, y, mort ? C.s0 : y === 132 ? C.s3 : y < 135 ? C.s2 : C.s1);
      }
    }

    // 2. Bright cream plaster flower shop facade (x=32..132, y=58..132)
    poly([[32, 58], [132, 58], [132, 132], [32, 132]], (x, y) => {
      const n = (vnoise(x * 0.16, y * 0.16) - 0.5) * 0.24;
      const side = (x < 39 || x > 125) ? -0.15 : 0;
      const v = 0.72 + n + side;
      return v > 0.78 ? C.w4 : v > 0.54 ? C.w3 : v > 0.34 ? C.w2 : C.w1;
    });
    // Sage green decorative vertical pilasters
    rect(32, 58, 7, 74, C.g1); rect(34, 58, 2, 74, C.g3);
    rect(125, 58, 7, 74, C.g1); rect(127, 58, 2, 74, C.g3);

    // 3. Soft sage green shingled roof (y=30..60)
    poly([[42, 30], [122, 30], [141, 60], [23, 60]], (x, y) => {
      const th = 6;
      const row = Math.floor((y - 30) / th);
      const off = (row % 2) * 5;
      const ly = (y - 30) % th;
      const lx = (x + off) % 10;
      const k = (y - 30) / 30;
      let l = 0.70 - k * 0.22 + (vnoise(x * 0.3, y * 0.3) - 0.5) * 0.14;
      if (ly === th - 1 || lx === 9) return C.g0;
      if (ly === 0) l += 0.20;
      if (y < 38) l += 0.12;
      const ramp = [C.g0, C.g1, C.g2, C.g3, C.g4, C.g5];
      let idx = Math.floor(l * (ramp.length - 1));
      idx = idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx;
      return ramp[idx];
    });
    rect(40, 27, 84, 5, C.g4); rect(40, 27, 84, 2, C.g5); rect(40, 31, 84, 2, C.g0);
    rect(22, 58, 120, 4, C.g0); rect(24, 58, 116, 2, C.g2);

    // Ornate flower wreath emblem hanging centered on roof
    disc(82, 46, 9.2, C.l0);
    disc(82, 46, 7.6, C.l1);
    disc(82, 46, 3.6, C.g2);
    disc(77, 42, 2.0, C.fR); disc(87, 42, 2.0, C.fY);
    disc(82, 53, 2.0, C.fP); disc(75, 48, 1.6, C.fW); disc(89, 48, 1.6, C.fW);

    // 4. Sunny shop glass (left) & glass-paned door (right)
    rect(45, 86, 44, 34, C.g1);
    rect(47, 88, 40, 30, C.b1);
    rect(47, 88, 40, 9, C.b2);
    seg(50, 115, 68, 90, C.b3, 2); seg(52, 115, 70, 90, C.b4, 1);
    seg(74, 114, 84, 98, C.b3, 1);

    rect(93, 86, 25, 46, C.g0);
    rect(95, 88, 21, 44, C.g2);
    rect(98, 91, 15, 22, C.b1); rect(98, 91, 15, 6, C.b2);
    seg(99, 111, 110, 94, C.b3, 2); seg(101, 111, 112, 94, C.b4, 1);
    disc(112, 119, 1.8, C.fY); put(111, 118, C.fW);

    // 5. Mint & crisp white scalloped striped awning (x=28..136, y=61..82)
    for (let x = 28; x <= 136; x++) {
      const stripe = Math.floor((x - 28) / 9) % 2 === 0;
      for (let y = 61; y <= 82; y++) {
        let c;
        if (y < 76) {
          const curve = (y - 61) / 15;
          if (stripe) c = curve < 0.30 ? C.g4 : curve < 0.72 ? C.g3 : C.g2;
          else c = curve < 0.35 ? C.c2 : curve < 0.75 ? C.c1 : C.c0;
        } else if (y === 76) {
          c = stripe ? C.g1 : C.c0;
        } else {
          const sx = (x - 28) % 9;
          const sc = Math.round(Math.sin((sx / 9) * Math.PI) * 3.0);
          if (y > 78 + sc) continue;
          c = stripe ? (y === 78 + sc ? C.g0 : C.g2) : (y === 78 + sc ? C.c0 : C.c1);
        }
        put(x, y, c);
      }
    }

    // 6. Tiered wooden outdoor display bench for flower pots
    rect(26, 119, 66, 6, C.d3); rect(26, 119, 66, 2, C.w4); rect(26, 124, 66, 8, C.d1); rect(26, 130, 66, 2, C.d0);
    // Right wooden planter box base
    rect(118, 121, 22, 11, C.d2); rect(118, 121, 22, 2, C.d3); rect(118, 130, 22, 2, C.d0);
    // Little bushy curb corner shrub on left
    disc(25, 126, 6.2, C.l0); disc(24, 125, 4.8, C.l1); put(22, 123, C.l2); put(24, 121, C.fY);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.set(base);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const sw1 = Math.sin(t) * 1.4;
    const sw2 = Math.sin(t + 1.9) * 1.4;

    // Three cheerful potted plants swaying in breeze on main wooden stand
    drawPot(39, 114, sw1, C.fR, C.fRl, C.fY);
    drawPot(59, 114, sw2, C.fY, C.fYl, C.fR);
    drawPot(79, 114, sw1, C.fP, C.fPl, C.fY);

    // Overflowing blooms in right wooden planter box
    disc(124, 117, 4.2, C.l0); disc(124 + sw2 * 0.4, 116, 3.6, C.l1);
    disc(124 + sw2, 113, 2.2, C.fR); put(124 + sw2, 113, C.fY);
    disc(134, 117, 4.2, C.l0); disc(134 + sw1 * 0.4, 116, 3.6, C.l1);
    disc(134 + sw1, 113, 2.2, C.fP); put(134 + sw1, 113, C.fY);

    // Tiny colorful butterfly fluttering in smooth figure-8 above blooms!
    const bx = Math.round(62 + Math.sin(t) * 23);
    const by = Math.round(92 + Math.sin(t * 2) * 8);
    const flap = Math.abs(Math.sin(t * 6));
    put(bx, by, C.ol); put(bx, by - 1, C.ol);
    if (flap > 0.35) {
      disc(bx - 2.6, by - 1.5, 2.1, C.fY); put(bx - 3, by - 2, C.fW);
      disc(bx + 2.6, by - 1.5, 2.1, C.fP); put(bx + 3, by - 2, C.fW);
      put(bx - 1, by + 1, C.fY); put(bx + 1, by + 1, C.fP);
    } else {
      put(bx - 1, by - 2, C.fY); put(bx + 1, by - 2, C.fP);
    }

    // Selective dark sage/plum outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = y < 60 ? C.olG : C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_flower_shop_hi;
},
function(){
const bld_bus_stop_hut_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#1d2030"),
    // Sky-blue painted canopy & posts
    b0: hex("#183c63"), b1: hex("#266094"), b2: hex("#3d8ec9"), b3: hex("#72bcf0"), b4: hex("#b8e5ff"), b5: hex("#ebf9ff"),
    // Transparent-feeling light glass shelter panes
    g0: hex("#6390b8"), g1: hex("#94c6eb"), g2: hex("#caeaff"), g3: hex("#f2fbff"), w: hex("#ffffff"),
    // Warm slatted timber bench
    w0: hex("#422212"), w1: hex("#733e1e"), w2: hex("#a66130"), w3: hex("#d18e49"), w4: hex("#edc079"),
    // Concrete curb & metallic sign post
    s0: hex("#454859"), s1: hex("#6b7085"), s2: hex("#989eb5"), s3: hex("#c7cde0"), s4: hex("#ebedf7"),
    // Sign emblem accents (no text!)
    r0: hex("#a8242b"), r1: hex("#e03c3c"), r2: hex("#ff7a6e"),
    y1: hex("#ffd03b"),
    // Swaying green leaves
    l0: hex("#1d4f27"), l1: hex("#34823a"), l2: hex("#64b84a"), l3: hex("#a5e374")
  };

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  let target = base;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }

  function woodSlat(x, y, w, h) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const g = (vnoise((x + i) * 0.14, (y + j) * 0.7) - 0.5) * 0.35;
        let l = 0.58 - (j / h) * 0.4 + g;
        if (j === 0) l += 0.25;
        if (j === h - 1) l = 0.05;
        put(x + i, y + j, l > 0.76 ? C.w4 : l > 0.5 ? C.w3 : l > 0.28 ? C.w2 : l > 0.12 ? C.w1 : C.w0);
      }
    }
  }

  function buildBase() {
    base.fill(0);
    target = base;

    // 1. Concrete curb sidewalk slab with joints & subtle stone grain (x=18..146, y=121..134)
    for (let y = 121; y <= 134; y++) {
      for (let x = 18; x <= 146; x++) {
        const g = (vnoise(x * 0.28, y * 0.28) - 0.5) * 0.16;
        const seam = ((x - 18) % 26 === 25 && y > 122);
        let c = y === 121 ? C.s4 : y <= 124 ? C.s3 : y >= 132 ? C.s0 : (g > 0.04 ? C.s2 : C.s1);
        if (seam) c = C.s0;
        put(x, y, c);
      }
    }

    // 2. Back glass shelter panels with diagonal reflections & blue safety stripe
    rect(26, 61, 82, 56, C.g0);
    rect(29, 64, 76, 50, C.g1);
    // Crisp glass sheen streaks
    seg(33, 110, 56, 67, C.g2, 3);
    seg(37, 110, 60, 67, C.g3, 1);
    seg(69, 110, 92, 67, C.g2, 2);
    seg(74, 110, 96, 67, C.w, 1);
    // Center steel mullion divider & bottom horizontal rail
    rect(65, 61, 4, 56, C.b0); rect(66, 61, 1, 56, C.b3);
    rect(29, 89, 76, 4, C.b2); rect(29, 89, 76, 1, C.b5);
    rect(26, 114, 82, 3, C.b0);

    // Side structural support pillars (steel cylindrical highlight)
    for (const px of [23, 105]) {
      rect(px, 59, 6, 62, C.b1);
      rect(px, 59, 2, 62, C.b3);
      rect(px + 1, 59, 1, 62, C.b4);
      rect(px + 5, 59, 1, 62, C.b0);
    }

    // 3. Warm slatted wooden bench inside shelter (x=36..98, y=94..121)
    rect(41, 108, 4, 13, C.s0); rect(41, 108, 1, 13, C.s2);
    rect(89, 108, 4, 13, C.s0); rect(89, 108, 1, 13, C.s2);
    woodSlat(36, 94, 62, 6);
    woodSlat(34, 104, 66, 6);
    rect(37, 100, 60, 4, C.w1);

    // 4. Curved bright sky-blue arched canopy roof (x=17..117, y=44..63)
    for (let x = 17; x <= 117; x++) {
      const u = (x - 67) / 50;
      const archY = Math.round(44 + u * u * 5);
      for (let y = archY; y <= 62; y++) {
        const k = (y - archY) / (62 - archY);
        let c = k < 0.2 ? C.b5 : k < 0.36 ? C.b4 : k < 0.62 ? C.b3 : k < 0.85 ? C.b2 : C.b0;
        if (y >= 58) c = y === 58 ? C.b1 : C.b0;
        if ((x - 24) % 16 === 0 && y < 58) c = C.b0;
        if ((x - 24) % 16 === 1 && y < 57) c = C.b4;
        put(x, y, c);
      }
    }

    // 5. Classic round lollipop bus stop sign on right (x=132, y=35..121, NO text!)
    rect(129, 60, 6, 61, C.s2);
    rect(129, 60, 2, 61, C.s4);
    rect(134, 60, 1, 61, C.s0);
    rect(124, 117, 16, 4, C.s1); rect(124, 117, 16, 1, C.s3);

    // Round disc base
    disc(132, 48, 14.2, C.b0);
    disc(132, 48, 12.6, C.b2);
    disc(132, 48, 10.6, C.w);
    // Red upper half-arc emblem band
    for (let dy = -10; dy <= -2; dy++) {
      for (let dx = -10; dx <= 10; dx++) {
        if (dx * dx + dy * dy <= 108) put(132 + dx, 48 + dy, dy < -7 ? C.r2 : dy < -4 ? C.r1 : C.r0);
      }
    }
    // Cute tiny iconic blue bus silhouette centered inside disc (no text)
    rect(126, 46, 12, 9, C.b1);
    rect(127, 45, 10, 2, C.b2);
    rect(128, 48, 8, 3, C.b4);
    rect(127, 52, 2, 2, C.y1); rect(135, 52, 2, 2, C.y1);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.set(base);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const sway = Math.round(Math.sin(t) * 2.4);

    // Swaying pair of crisp green leaves resting on left roof corner
    const leaf = (ox, oy, ang, len, wid) => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const nx = -sa, ny = ca;
      for (let u = 0; u <= len; u += 0.6) {
        const k = Math.sin((u / len) * Math.PI);
        const hw = wid * k;
        for (let v = -hw; v <= hw; v += 0.6) {
          put(ox + ca * u + nx * v, oy + sa * u + ny * v, Math.abs(v) < 0.6 ? C.l3 : v < 0 ? C.l2 : C.l1);
        }
      }
      put(ox + ca * len, oy + sa * len, C.l0);
    };
    leaf(28, 46, -2.35 + sway * 0.04, 10, 3.2);
    leaf(28, 46, -0.55 + sway * 0.05, 11, 3.4);
    leaf(28, 46, -1.45 + sway * 0.04, 8, 2.5);

    // Gentle single leaf fluttering down in front of glass shelter
    const lu = (f / P) % 1;
    const lx = 44 + Math.sin(lu * Math.PI * 4) * 9 + lu * 18;
    const ly = 54 + lu * 64;
    if (lu > 0.08 && lu < 0.92) {
      disc(lx, ly, 2.2, C.l2);
      put(lx - 1, ly - 1, C.l3);
      put(lx + 1, ly + 1, C.l0);
    }

    // Periodic crisp diagonal specular glint sweeping across the round stop sign!
    const gPhase = f % 24;
    if (gPhase < 10) {
      const gx = 123 + gPhase * 1.9;
      const gy = 39 + gPhase * 1.5;
      seg(gx - 2, gy + 2, gx + 2, gy - 2, C.w, 2);
      put(gx + 3, gy - 3, C.y1);
    }

    // Selective crisp slate outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_bus_stop_hut_hi;
},
function(){
const bld_camp_tent_blue_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#1d1629"),
    olB: hex("#12264f"),
    // Outdoor waterproof blue fabric ramp
    b0: hex("#122854"), b1: hex("#1c4282"), b2: hex("#2b66b8"), b3: hex("#4990de"), b4: hex("#80bdff"), b5: hex("#c4e3ff"),
    // Crisp white stripes & groundsheet
    w0: hex("#9aa8c4"), w1: hex("#cbd6eb"), w2: hex("#eaf0fa"), w3: hex("#ffffff"),
    // Warm flickering interior lantern glow
    i0: hex("#2e181a"), i1: hex("#5e2b18"), i2: hex("#9e521b"), i3: hex("#de8f24"), i4: hex("#ffc93b"), i5: hex("#fff085"), i6: hex("#fffde0"),
    // Waving golden-amber camp pennant
    f0: hex("#9e4610"), f1: hex("#de7f1b"), f2: hex("#ffb82e"), f3: hex("#ffe66b"),
    // Wood poles, stakes & rope
    d0: hex("#422313"), d1: hex("#734123"), d2: hex("#ab6b3a"),
    rope: hex("#b5bcc9"), ropeL: hex("#dce2ed"),
    // Grass tufts
    g0: hex("#1d4a24"), g1: hex("#337833"), g2: hex("#61b547"), g3: hex("#9ce06a")
  };

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
  }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  let target = base;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const c = typeof fn === "number" ? fn : fn(x, y);
          if (c) target[y * N + x] = c;
        }
      }
    }
  }

  function tuft(cx, cy, r) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        if (dx * dx + dy * dy > 1) continue;
        const l = -0.35 * dx - 0.55 * dy + 0.5 + (vnoise(x * 0.45, y * 0.45) - 0.5) * 0.38;
        put(x, y, l > 0.72 ? C.g3 : l > 0.46 ? C.g2 : l > 0.22 ? C.g1 : C.g0);
      }
    }
  }

  function buildBase() {
    base.fill(0);
    target = base;

    // 1. Taut guy-lines & wooden stakes anchored at ground edges
    seg(62, 46, 20, 129, C.rope, 2);
    seg(62, 46, 19, 129, C.ropeL, 1);
    rect(17, 126, 4, 10, C.d1); rect(17, 126, 2, 10, C.d2);

    seg(112, 58, 144, 124, C.rope, 2);
    rect(142, 122, 4, 10, C.d1); rect(142, 122, 2, 10, C.d2);

    // 2. Angled right side roof slope (3/4 perspective giving rich 3D depth)
    poly([[62, 46], [112, 58], [136, 124], [100, 134]], (x, y) => {
      const k = (y - 46) / 88;
      // Tension folds radiating from ridge pole
      const fold = Math.sin((x - 86) * 0.24 - (y - 52) * 0.08) * 0.09;
      const weave = ((x & 1) !== (y & 1) ? -0.04 : 0.03);
      let l = 0.42 - k * 0.14 + fold + weave;
      const ramp = [C.b0, C.b1, C.b2, C.b3];
      let idx = Math.floor(l * (ramp.length - 1));
      idx = idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx;
      return ramp[idx];
    });
    // Crisp white diagonal rainfly stripe along side panel
    poly([[80, 50], [94, 54], [119, 129], [107, 132]], (x, y) => {
      const fold = Math.sin((x - 90) * 0.28) * 0.08;
      return y < 86 + fold * 40 ? C.w2 : C.w1;
    });
    // Ridge highlight seam
    seg(62, 46, 112, 58, C.b5, 2);
    seg(62, 48, 112, 60, C.b3, 1);

    // 3. Front A-frame triangular tent face (x=26..102, y=46..134)
    poly([[62, 46], [26, 129], [102, 134]], (x, y) => {
      const leftSlope = x < 62;
      const weave = ((x & 1) !== (y & 1) ? -0.035 : 0.025);
      const tension = Math.sin(Math.atan2(y - 46, x - 62) * 14) * 0.06;
      let l = (leftSlope ? 0.72 : 0.50) + weave + tension;
      const ramp = [C.b1, C.b2, C.b3, C.b4, C.b5];
      let idx = Math.floor(l * (ramp.length - 1));
      idx = idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx;
      return ramp[idx];
    });

    // Crisp white chevron trim stripes framing tent entrance
    seg(60, 48, 30, 127, C.w3, 2);
    seg(62, 48, 33, 127, C.w1, 1);
    seg(64, 48, 97, 131, C.w3, 2);
    seg(62, 48, 94, 131, C.w1, 1);

    // White waterproof groundsheet lip running along tent base
    poly([[26, 126], [102, 131], [136, 121], [136, 126], [102, 136], [26, 131]], C.w0);
    seg(27, 126, 102, 131, C.w3, 2);
    seg(102, 131, 135, 121, C.w2, 1);

    // Seam zipper above doorway
    seg(62, 49, 62, 70, C.b0, 1);

    // 4. Peak wooden pole reaching up for camp pennant
    rect(60, 21, 5, 26, C.d1);
    rect(60, 21, 2, 26, C.d2);
    disc(62, 20, 3.2, C.f3);

    // 5. Lush grass meadow tufts hugging corners
    tuft(23, 131, 5.5); tuft(34, 134, 4.2);
    tuft(99, 136, 4.6); tuft(113, 133, 4.8);
    tuft(137, 126, 5.4);
  }

  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.set(base);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const flick = 0.5 + 0.5 * Math.sin(t * 3 + Math.sin(t * 5) * 0.65);

    // 1. Cozy opened triangular doorway filled with warm flickering lantern light!
    const doorPts = [[62, 70], [45, 129], [81, 131]];
    const glowR = 19.5 + flick * 5.2;
    poly(doorPts, (x, y) => {
      const d = Math.hypot(x - 63, y - 114);
      if (d < glowR * 0.28) return C.i6;
      if (d < glowR * 0.52) return C.i5;
      if (d < glowR * 0.78) return C.i4;
      if (d < glowR * 1.08) return C.i3;
      if (d < glowR * 1.48) return C.i2;
      if (d < glowR * 1.95) return C.i1;
      return C.i0;
    });

    // Cute hanging camp lantern glowing inside doorway
    seg(62, 71, 62, 102, C.ol, 1);
    rect(59, 103, 7, 10, C.d1);
    rect(60, 105, 5, 6, C.i6);
    rect(58, 102, 9, 2, C.d0);
    rect(58, 113, 9, 2, C.d0);

    // Rolled-back blue entrance flaps draped cleanly over doorway sides
    poly([[62, 70], [38, 111], [45, 129], [52, 103]], (x, y) => (x < 46 ? C.b1 : C.b2));
    seg(39, 111, 51, 102, C.b5, 1);
    poly([[62, 70], [88, 112], [81, 131], [73, 103]], (x, y) => (x > 79 ? C.b1 : C.b2));
    seg(74, 102, 87, 111, C.b4, 1);

    // 2. Waving golden-amber triangular camp pennant!
    for (let i = 1; i <= 34; i++) {
      const wave = Math.sin(t * 2 - i * 0.21) * (0.6 + i * 0.12);
      const sw = Math.cos(t * 2 - i * 0.21);
      const fy = Math.round(28 + wave);
      const hh = Math.max(0, Math.round(7.5 - i * 0.21));
      for (let dy = -hh; dy <= hh; dy++) {
        let c = sw > 0.2 ? C.f2 : C.f1;
        if (dy === -hh) c = C.f3;
        else if (dy === hh) c = C.f0;
        put(64 + i, fy + dy, c);
      }
    }

    // Selective dark navy/plum outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = y > 46 && y < 126 ? C.olB : C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_camp_tent_blue_hi;
},
function(){
const veh_red_sedan_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const body = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#24121f"),
    // Candy metallic red paint ramp
    r0: hex("#4d0e1d"), r1: hex("#7d1828"), r2: hex("#b5242c"), r3: hex("#db3b37"), r4: hex("#f5654e"), r5: hex("#ff9e85"), r6: hex("#ffdcd1"),
    // Tinted sky glass & interior seats
    g0: hex("#1d314f"), g1: hex("#2e5380"), g2: hex("#4e87bd"), g3: hex("#8bc7ed"), g4: hex("#dcf7ff"), w: hex("#ffffff"),
    seat: hex("#2e293d"), seatL: hex("#48425c"),
    // Rubber tires & alloy rim
    t0: hex("#1c1a29"), t1: hex("#2e2b3d"), t2: hex("#4a465e"), t3: hex("#6a6680"),
    a0: hex("#5f657d"), a1: hex("#8f96ad"), a2: hex("#bfc6d9"), a3: hex("#e6ebf5"),
    // Lights & chrome trim
    l0: hex("#e6a429"), l1: hex("#ffdb59"), l2: hex("#fff7ba"),
    tail0: hex("#8f1626"), tail1: hex("#ff5947"), tail2: hex("#ffb0a1"),
    dark: hex("#191221")
  };

  let target = body;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const c = typeof fn === "number" ? fn : fn(x, y);
          if (c) target[y * N + x] = c;
        }
      }
    }
  }

  // Build static sculpted sedan body shell centered at baseline y=0 (shifted by bounce in render)
  function buildBody() {
    body.fill(0);
    target = body;

    // 1. Rounded compact sedan greenhouse roof & pillars
    poly([[45, 79], [65, 53], [111, 53], [131, 79]], (x, y) => {
      const k = (y - 53) / 26;
      return k < 0.14 ? C.r5 : k < 0.35 ? C.r4 : k < 0.72 ? C.r3 : C.r2;
    });
    // Roof crown rounded highlight
    rect(67, 51, 42, 4, C.r4);
    rect(70, 51, 30, 2, C.r5);
    rect(74, 51, 16, 1, C.r6);

    // 2. Side cabin windows with interior seat silhouettes & sky reflection streaks
    const drawPane = (pts) => {
      poly(pts, (x, y) => {
        const k = (y - 58) / 20;
        let c = k < 0.14 ? C.g0 : k < 0.38 ? C.g3 : k < 0.75 ? C.g2 : C.g1;
        // Subtle seat headrests visible through cabin glass
        if ((x >= 77 && x <= 84 && y >= 66) || (x >= 101 && x <= 108 && y >= 67)) {
          c = x < 80 || x < 104 ? C.seatL : C.seat;
        }
        return c;
      });
    };
    drawPane([[51, 78], [67, 57], [86, 57], [86, 78]]);
    drawPane([[92, 57], [109, 57], [124, 78], [92, 78]]);
    // Steering wheel hint inside front pane
    seg(61, 75, 67, 69, C.seat, 2);
    // Crisp specular diagonal glass reflections
    seg(60, 77, 74, 59, C.g4, 2); seg(63, 77, 76, 60, C.w, 1);
    seg(97, 77, 108, 61, C.g4, 2); seg(100, 77, 110, 62, C.w, 1);
    // B-pillar divider & roof drip trim
    rect(86, 56, 6, 23, C.r1); rect(88, 56, 2, 23, C.r2);
    seg(50, 78, 125, 78, C.a2, 1);

    // 3. Main metallic crimson sedan hull (x=18..144, y=78..112)
    poly([[18, 91], [25, 81], [35, 78], [134, 78], [142, 83], [145, 92], [144, 111], [19, 111]], (x, y) => {
      const k = (y - 78) / 33;
      // Rich automotive glossy horizon reflection band!
      let c;
      if (k < 0.08) c = C.r5;
      else if (k < 0.16) c = C.r4;
      else if (k < 0.34) c = C.r3;
      else if (k < 0.44) c = C.r4; // sky reflection strip
      else if (k < 0.52) c = C.r2; // crisp beltline shadow
      else if (k < 0.78) c = C.r2;
      else if (k < 0.90) c = C.r1;
      else c = C.r0;
      // Curved hood glint on upper left nose
      if (y < 83 && x > 28 && x < 58) c = y === 79 ? C.r6 : C.r5;
      // Soft metallic shadow near rear tail
      if (x > 136 && c !== C.r0) c = k > 0.5 ? C.r0 : C.r1;
      return c;
    });

    // Subtle fender flare arches & chrome side trim molding
    rect(21, 95, 122, 2, C.a2);
    rect(21, 95, 122, 1, C.a3);
    rect(21, 97, 122, 1, C.r0);

    // Door panel seams & chrome pull handles
    seg(62, 79, 62, 108, C.r0, 1);
    seg(89, 79, 89, 109, C.r0, 1);
    seg(115, 80, 115, 107, C.r0, 1);
    for (const hx of [76, 103]) {
      rect(hx, 88, 7, 3, C.a2); rect(hx, 88, 7, 1, C.a3); rect(hx, 90, 7, 1, C.r0);
    }

    // Rounded sculpted wing mirror
    disc(57, 77, 4.4, C.r2); disc(56.5, 76, 3.2, C.r4);
    rect(58, 75, 3, 4, C.g3);

    // Front & rear glossy chrome bumpers
    rect(16, 103, 15, 7, C.a1); rect(16, 103, 15, 2, C.a3); rect(16, 109, 15, 2, C.a0);
    rect(133, 103, 14, 7, C.a1); rect(133, 103, 14, 2, C.a3); rect(133, 109, 14, 2, C.a0);

    // Front glowing headlight assembly & rear ruby tail lamp
    rect(18, 89, 7, 9, C.l0);
    rect(19, 90, 5, 7, C.l1);
    rect(19, 91, 3, 5, C.l2);
    put(20, 92, C.w);
    rect(139, 89, 6, 9, C.tail0);
    rect(140, 90, 4, 6, C.tail1);
    put(141, 91, C.tail2);

    // Recessed dark wheel arches
    disc(46, 111, 18.0, C.dark);
    disc(115, 111, 18.0, C.dark);
  }

  buildBody();

  function drawWheel(cx, cy, ang) {
    // Deep rubber tire body
    disc(cx, cy, 15.2, C.t0);
    disc(cx - 0.5, cy - 0.5, 13.6, C.t1);
    // Rotating rubber tread notches around perimeter
    for (let i = 0; i < 12; i++) {
      const a = ang + i * (Math.PI / 6);
      disc(cx + Math.cos(a) * 13.0, cy + Math.sin(a) * 13.0, 1.3, C.t2);
      if (i % 3 === 0) put(cx + Math.cos(a) * 11.4, cy + Math.sin(a) * 11.4, C.t3);
    }
    // Recessed dark brake drum behind spokes
    disc(cx, cy, 8.8, C.t0);
    // Red brake caliper accent peeking behind rotor
    disc(cx + 3.5, cy - 1.5, 2.2, C.r3);
    // Polished silver alloy rim ring
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      disc(cx + Math.cos(a) * 8.2, cy + Math.sin(a) * 8.2, 1.3, a < Math.PI ? C.a1 : C.a3);
    }
    // Rotating 5-spoke alloy star
    for (let i = 0; i < 5; i++) {
      const a = ang + i * (Math.PI * 2 / 5);
      seg(cx, cy, cx + Math.cos(a) * 7.8, cy + Math.sin(a) * 7.8, C.a2, 2);
      seg(cx, cy, cx + Math.cos(a) * 7.4, cy + Math.sin(a) * 7.4, C.a3, 1);
    }
    // Center lug hub cap
    disc(cx, cy, 2.8, C.a1);
    disc(cx - 0.6, cy - 0.6, 1.6, C.w);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const bounce = Math.round(Math.sin(t * 4) * 1.4);
    const wheelAng = -t * 3;

    // Blit bouncy sedan chassis
    for (let y = 10; y < N - 10; y++) {
      const dstY = y + bounce;
      if (dstY < 6 || dstY >= N - 6) continue;
      const srcRow = y * N, dstRow = dstY * N;
      for (let x = 10; x < N - 10; x++) {
        if (body[srcRow + x]) buf[dstRow + x] = body[srcRow + x];
      }
    }

    // Animated crisp cross-star headlight gleam (left nose)
    const gleam = 0.5 + 0.5 * Math.sin(t * 2);
    if (gleam > 0.30) {
      const gy = 93 + bounce;
      const rl = Math.round(2 + gleam * 4.5);
      for (let k = 1; k <= rl; k++) {
        const c = k < rl - 1 ? C.w : C.l2;
        put(15 - k, gy, c); put(15 + k, gy, k <= 2 ? c : C.l1);
        put(15, gy - k, c); put(15, gy + k, c);
      }
      put(15, gy, C.w); put(14, gy - 1, C.l2); put(14, gy + 1, C.l2);
    }

    // Grounded spinning alloy wheels
    drawWheel(46, 113, wheelAng);
    drawWheel(115, 113, wheelAng);

    // Selective crisp dark outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_red_sedan_hi;
},
function(){
const veh_yellow_taxi_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const body = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#241926"),
    // Sunny metallic taxi yellow ramp
    y0: hex("#6e3c0e"), y1: hex("#a86514"), y2: hex("#d9921c"), y3: hex("#f5bd2a"), y4: hex("#ffd954"), y5: hex("#fff094"), y6: hex("#fffcd1"),
    // Iconic checkered racing stripe
    cb: hex("#241d2e"), cbL: hex("#42384f"), cw: hex("#fffdf2"), cwS: hex("#dcd5c3"),
    // Cabin glass & seats
    g0: hex("#1d3252"), g1: hex("#305582"), g2: hex("#4e88bd"), g3: hex("#8cc8f0"), g4: hex("#def7ff"), w: hex("#ffffff"),
    seat: hex("#2e2a3d"), seatL: hex("#48425c"),
    // Rubber tires & alloy rim
    t0: hex("#1c1a29"), t1: hex("#2e2b3d"), t2: hex("#4c4861"), t3: hex("#6e6a85"),
    a0: hex("#5f657d"), a1: hex("#8f96ad"), a2: hex("#c2c9db"), a3: hex("#e8ecf7"),
    // Tail & headlight lamps
    tail0: hex("#8f1626"), tail1: hex("#ff5947"), tail2: hex("#ffb0a1"),
    dark: hex("#191221")
  };

  let target = body;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const c = typeof fn === "number" ? fn : fn(x, y);
          if (c) target[y * N + x] = c;
        }
      }
    }
  }

  function buildBody() {
    body.fill(0);
    target = body;

    // 1. Classic rounded yellow taxi greenhouse
    poly([[44, 80], [64, 54], [112, 54], [132, 80]], (x, y) => {
      const k = (y - 54) / 26;
      return k < 0.14 ? C.y5 : k < 0.35 ? C.y4 : k < 0.72 ? C.y3 : C.y2;
    });
    rect(66, 52, 44, 4, C.y4);
    rect(69, 52, 32, 2, C.y5);
    rect(72, 52, 18, 1, C.y6);

    // Side cabin panes with subtle interior seats & reflections
    const drawPane = (pts) => {
      poly(pts, (x, y) => {
        const k = (y - 59) / 20;
        let c = k < 0.14 ? C.g0 : k < 0.38 ? C.g3 : k < 0.75 ? C.g2 : C.g1;
        if ((x >= 76 && x <= 83 && y >= 67) || (x >= 101 && x <= 108 && y >= 68)) {
          c = x < 79 || x < 104 ? C.seatL : C.seat;
        }
        return c;
      });
    };
    drawPane([[50, 79], [66, 58], [85, 58], [85, 79]]);
    drawPane([[91, 58], [109, 58], [125, 79], [91, 79]]);
    seg(60, 76, 66, 70, C.seat, 2);
    seg(59, 78, 73, 60, C.g4, 2); seg(62, 78, 75, 61, C.w, 1);
    seg(97, 78, 108, 62, C.g4, 2); seg(100, 78, 110, 63, C.w, 1);
    rect(85, 57, 6, 23, C.y1); rect(87, 57, 2, 23, C.y2);
    seg(49, 79, 126, 79, C.a2, 1);

    // 2. Main sunny yellow sedan hull (x=18..145, y=79..112)
    poly([[18, 92], [25, 82], [35, 79], [134, 79], [142, 84], [145, 93], [144, 112], [19, 112]], (x, y) => {
      const k = (y - 79) / 33;
      let c;
      if (k < 0.08) c = C.y5;
      else if (k < 0.20) c = C.y4;
      else if (k < 0.45) c = C.y3;
      else if (k < 0.78) c = C.y2;
      else if (k < 0.90) c = C.y1;
      else c = C.y0;
      if (y < 84 && x > 28 && x < 58) c = y === 80 ? C.y6 : C.y5;
      if (x > 136 && c !== C.y0) c = k > 0.5 ? C.y0 : C.y1;
      return c;
    });

    // Crisp iconic black-and-white checkered belt stripe across side doors!
    for (let x = 28; x <= 134; x += 5) {
      const even = Math.floor((x - 28) / 5) % 2 === 0;
      rect(x, 93, 5, 4, even ? C.cbL : C.cw);
      rect(x, 97, 5, 4, even ? C.cwS : C.cb);
    }
    rect(28, 92, 111, 1, C.y0);
    rect(28, 101, 111, 1, C.y0);

    // Door panel seams & chrome pull handles + wing mirror
    seg(62, 80, 62, 109, C.y0, 1);
    seg(88, 80, 88, 110, C.y0, 1);
    seg(115, 81, 115, 108, C.y0, 1);
    for (const hx of [75, 102]) {
      rect(hx, 88, 7, 3, C.a2); rect(hx, 88, 7, 1, C.a3); rect(hx, 90, 7, 1, C.y0);
    }
    disc(56, 78, 4.4, C.y2); disc(55.5, 77, 3.2, C.y4);
    rect(57, 76, 3, 4, C.g3);

    // Chrome bumpers
    rect(16, 104, 15, 7, C.a1); rect(16, 104, 15, 2, C.a3); rect(16, 110, 15, 2, C.a0);
    rect(133, 104, 14, 7, C.a1); rect(133, 104, 14, 2, C.a3); rect(133, 110, 14, 2, C.a0);

    // Glowing front headlight & red tail lamp
    rect(18, 90, 7, 9, C.y4); rect(19, 91, 5, 7, C.y6); put(20, 93, C.w);
    rect(139, 90, 6, 9, C.tail0); rect(140, 91, 4, 6, C.tail1); put(141, 92, C.tail2);

    // Roof lamp pedestal base
    rect(78, 49, 20, 4, C.cb);

    // Recessed wheel arches
    disc(46, 112, 18.0, C.dark);
    disc(115, 112, 18.0, C.dark);
  }

  buildBody();

  function drawWheel(cx, cy, ang) {
    disc(cx, cy, 15.2, C.t0);
    disc(cx - 0.5, cy - 0.5, 13.6, C.t1);
    for (let i = 0; i < 12; i++) {
      const a = ang + i * (Math.PI / 6);
      disc(cx + Math.cos(a) * 13.0, cy + Math.sin(a) * 13.0, 1.3, C.t2);
      if (i % 3 === 0) put(cx + Math.cos(a) * 11.4, cy + Math.sin(a) * 11.4, C.t3);
    }
    disc(cx, cy, 8.8, C.t0);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      disc(cx + Math.cos(a) * 8.2, cy + Math.sin(a) * 8.2, 1.3, a < Math.PI ? C.a1 : C.a3);
    }
    for (let i = 0; i < 5; i++) {
      const a = ang + i * (Math.PI * 2 / 5);
      seg(cx, cy, cx + Math.cos(a) * 7.8, cy + Math.sin(a) * 7.8, C.a2, 2);
      seg(cx, cy, cx + Math.cos(a) * 7.4, cy + Math.sin(a) * 7.4, C.a3, 1);
    }
    disc(cx, cy, 2.8, C.a1);
    disc(cx - 0.6, cy - 0.6, 1.6, C.w);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const bounce = Math.round(Math.sin(t * 4) * 1.4);
    const wheelAng = -t * 4;
    const flash = Math.sin(t * 3) > 0.1;

    // Blit bouncy taxi chassis
    for (let y = 10; y < N - 10; y++) {
      const dstY = y + bounce;
      if (dstY < 6 || dstY >= N - 6) continue;
      const srcRow = y * N, dstRow = dstY * N;
      for (let x = 10; x < N - 10; x++) {
        if (body[srcRow + x]) buf[dstRow + x] = body[srcRow + x];
      }
    }

    // Rounded classic glowing roof taxi beacon lantern & sparkling glint!
    const ly = 41 + bounce;
    poly([[77, ly + 8], [80, ly], [96, ly], [99, ly + 8]], (x, y) => {
      if (y >= ly + 6) return C.y2;
      if (y <= ly + 2) return flash ? C.w : C.y6;
      return flash ? C.y6 : C.y4;
    });
    if (flash) {
      for (let k = 1; k <= 5; k++) {
        const c = k < 4 ? C.w : C.y5;
        put(88, ly - 1 - k, c);
        put(73 - k, ly + 2 - k, c);
        put(103 + k, ly + 2 - k, c);
      }
    }

    // Grounded fast-spinning alloy wheels
    drawWheel(46, 114, wheelAng);
    drawWheel(115, 114, wheelAng);

    // Selective dark outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_yellow_taxi_hi;
},
function(){
const veh_delivery_van_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const body = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#20182b"),
    // Clean pearl-white van paint ramp
    w0: hex("#7c89a6"), w1: hex("#a8b4cc"), w2: hex("#ced8eb"), w3: hex("#e8effa"), w4: hex("#f7faff"), w5: hex("#ffffff"),
    // Royal blue delivery band
    b0: hex("#14336b"), b1: hex("#2150a1"), b2: hex("#3878d9"), b3: hex("#6ca9f5"), b4: hex("#b5d8ff"),
    // Cardboard parcel emblem
    p0: hex("#6e3b17"), p1: hex("#a6632c"), p2: hex("#d4924c"), p3: hex("#f2c27a"), p4: hex("#ffe6ab"),
    // Cab glass
    g0: hex("#1c3352"), g1: hex("#305885"), g2: hex("#4f8bc2"), g3: hex("#8ec9f0"), g4: hex("#e3f8ff"),
    seat: hex("#2e2a3d"),
    // Rubber tires & alloy rim
    t0: hex("#1c1a29"), t1: hex("#2e2b3d"), t2: hex("#4c4861"), t3: hex("#6e6a85"),
    a0: hex("#5f657d"), a1: hex("#8f96ad"), a2: hex("#c2c9db"), a3: hex("#e8ecf7"),
    // Lamps & exhaust smoke
    l0: hex("#f5bd2a"), l1: hex("#fff7b8"), o0: hex("#ff8824"), r0: hex("#d93832"), r1: hex("#ff7a6e"),
    m0: hex("#9498b0"), m1: hex("#c2c6db"), m2: hex("#e3e6f2"), m3: hex("#f9fbff"),
    dark: hex("#191221")
  };

  let target = body;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.max(6, Math.floor(lo)); y <= Math.min(N - 7, Math.ceil(hi)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          const c = typeof fn === "number" ? fn : fn(x, y);
          if (c) target[y * N + x] = c;
        }
      }
    }
  }

  function buildBody() {
    body.fill(0);
    target = body;

    // 1. Rear steel exhaust tailpipe sticking slightly behind bumper
    rect(121, 108, 12, 4, C.a0);
    rect(121, 108, 11, 1, C.a3);
    rect(131, 109, 2, 2, C.dark);

    // 2. Main chunky rounded white cargo delivery van hull (x=16..126, y=49..114)
    poly([[16, 86], [26, 70], [38, 49], [120, 49], [126, 54], [126, 113], [16, 113]], (x, y) => {
      const k = (y - 49) / 64;
      let c;
      if (k < 0.07) c = C.w5;
      else if (k < 0.16) c = C.w4;
      else if (k < 0.52) c = C.w3;
      else if (k < 0.78) c = C.w2;
      else if (k < 0.90) c = C.w1;
      else c = C.w0;
      if (x > 120 && c !== C.w0) c = k > 0.6 ? C.w0 : C.w1;
      return c;
    });

    // Clean recessed cargo panel bevel highlight
    rect(58, 56, 61, 31, C.w4);
    rect(60, 58, 57, 24, C.w5);
    rect(58, 86, 61, 1, C.w1);

    // Crisp royal blue delivery stripe sweeping around entire body
    rect(16, 88, 110, 10, C.b1);
    rect(17, 88, 108, 2, C.b4);
    rect(17, 90, 108, 3, C.b2);
    rect(16, 97, 110, 2, C.b0);

    // Iconic cardboard parcel emblem centered cleanly on side panel (no text!)
    rect(78, 60, 22, 20, C.p0);
    rect(80, 62, 18, 16, C.p1);
    rect(80, 62, 18, 5, C.p2);
    rect(87, 62, 4, 16, C.p4); // crisp packing tape strip
    rect(80, 67, 18, 2, C.p3);
    rect(80, 69, 18, 1, C.p0);
    seg(80, 62, 85, 62, C.p3, 1);

    // Cab front windshield & driver side glass with gleam
    poly([[28, 79], [40, 55], [54, 55], [54, 79]], (x, y) => {
      const k = (y - 55) / 24;
      if (k < 0.14) return C.g0;
      if (x > 46 && y > 65) return C.seat;
      return k < 0.4 ? C.g3 : k < 0.72 ? C.g2 : C.g1;
    });
    seg(34, 78, 46, 57, C.g4, 2); seg(37, 78, 48, 58, C.w5, 1);
    // Cab door seam, handle & side mirror
    seg(56, 54, 56, 110, C.w0, 1);
    rect(48, 84, 5, 3, C.a0); rect(48, 84, 5, 1, C.a3);
    rect(23, 74, 6, 8, C.b1); rect(24, 75, 4, 6, C.g3);

    // Rear cargo door vertical seam & steel bumper caps
    seg(121, 56, 121, 108, C.w0, 1);
    rect(14, 104, 13, 8, C.a1); rect(14, 104, 13, 2, C.a3); rect(14, 110, 13, 2, C.a0);
    rect(119, 104, 8, 8, C.a1); rect(119, 104, 8, 2, C.a3);

    // Headlight, amber indicator & red tail light
    rect(16, 89, 7, 7, C.l0); rect(17, 90, 4, 5, C.l1); put(17, 91, C.w5);
    rect(24, 90, 3, 5, C.o0);
    rect(121, 89, 5, 9, C.r0); put(123, 91, C.r1);

    // Dark wheel arches
    disc(39, 113, 17.0, C.dark);
    disc(99, 113, 17.0, C.dark);
  }

  buildBody();

  function drawWheel(cx, cy, ang) {
    disc(cx, cy, 14.4, C.t0);
    disc(cx - 0.5, cy - 0.5, 12.8, C.t1);
    for (let i = 0; i < 10; i++) {
      const a = ang + i * (Math.PI / 5);
      disc(cx + Math.cos(a) * 12.0, cy + Math.sin(a) * 12.0, 1.2, C.t2);
      if (i % 2 === 0) put(cx + Math.cos(a) * 10.6, cy + Math.sin(a) * 10.6, C.t3);
    }
    disc(cx, cy, 8.2, C.t0);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      disc(cx + Math.cos(a) * 7.6, cy + Math.sin(a) * 7.6, 1.2, a < Math.PI ? C.a1 : C.a3);
    }
    for (let i = 0; i < 5; i++) {
      const a = ang + i * (Math.PI * 2 / 5);
      seg(cx, cy, cx + Math.cos(a) * 7.2, cy + Math.sin(a) * 7.2, C.a2, 2);
    }
    disc(cx, cy, 2.5, C.a1);
    disc(cx - 0.5, cy - 0.5, 1.4, C.w5);
  }

  function drawPuff(cx, cy, r) {
    if (r < 1.2) return;
    const x0 = Math.max(8, Math.floor(cx - r)), x1 = Math.min(N - 9, Math.ceil(cx + r));
    const y0 = Math.max(8, Math.floor(cy - r)), y1 = Math.min(N - 9, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = (y - cy) / r, row = y * N;
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / r;
        if (dx * dx + dy * dy > 1) continue;
        const l = -0.4 * dx - 0.58 * dy + 0.5;
        buf[row + x] = l > 0.72 ? C.m3 : l > 0.44 ? C.m2 : l > 0.18 ? C.m1 : C.m0;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const bounce = Math.round(Math.sin(t * 4) * 1.4);
    const wheelAng = -t * 3;

    // Animated white exhaust smoke puffs popping out from rear tailpipe
    for (let k = 0; k < 5; k++) {
      const u = ((f / P) * 2 + k * 0.2) % 1;
      const sx = 132 + u * 16;
      const sy = 109 - u * 10 + Math.sin(u * Math.PI * 2) * 1.8;
      const r = 2.4 + Math.sin(u * Math.PI) * 3.6;
      if (sx < 149) drawPuff(sx, sy, r);
    }

    // Blit bouncy delivery van chassis
    for (let y = 10; y < N - 10; y++) {
      const dstY = y + bounce;
      if (dstY < 6 || dstY >= N - 6) continue;
      const srcRow = y * N, dstRow = dstY * N;
      for (let x = 10; x < N - 10; x++) {
        if (body[srcRow + x]) buf[dstRow + x] = body[srcRow + x];
      }
    }

    // Grounded spinning alloy wheels
    drawWheel(39, 115, wheelAng);
    drawWheel(99, 115, wheelAng);

    // Selective crisp dark outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_delivery_van_hi;
},
function(){
const veh_city_bus_hi = (() => {
  const N = 164;
  const P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const body = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    ol: hex("#1d1a2b"),
    // Cream-white upper coach shell
    w0: hex("#8a97b3"), w1: hex("#b5c2db"), w2: hex("#dbe4f5"), w3: hex("#f2f6ff"), w4: hex("#ffffff"),
    // Bright sky-blue lower two-tone skirt
    b0: hex("#153d66"), b1: hex("#20639c"), b2: hex("#3391d4"), b3: hex("#6bbbf5"), b4: hex("#b3e3ff"),
    // Gold pinstripe & amber LED destination dots (no text!)
    y0: hex("#b56c12"), y1: hex("#ffd03b"), y2: hex("#fff7b3"),
    // Large panoramic sky-tinted glass & interior seat backs
    g0: hex("#1e3657"), g1: hex("#336094"), g2: hex("#5798cc"), g3: hex("#99d1f5"), g4: hex("#e3f8ff"),
    seat: hex("#2d476b"), seatL: hex("#4d72a1"),
    // Rubber tires & alloy hubs
    t0: hex("#1c1a29"), t1: hex("#2e2b3d"), t2: hex("#4c4861"), t3: hex("#6e6a85"),
    a0: hex("#5f657d"), a1: hex("#8f96ad"), a2: hex("#c2c9db"), a3: hex("#e8ecf7"),
    r0: hex("#8f1626"), r1: hex("#ff5947"),
    dark: hex("#191221")
  };

  let target = body;
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 6 && iy >= 6 && ix <= N - 7 && iy <= N - 7) target[iy * N + ix] = c;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x0 + i, y0 + j, c);
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) put(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n;
      put(px, py, c);
      if (w >= 2) { put(px + 1, py, c); put(px, py + 1, c); }
    }
  }

  function buildBody() {
    body.fill(0);
    target = body;

    // 1. Roof AC pod unit sitting cleanly on top of coach
    rect(54, 44, 42, 7, C.w2);
    rect(56, 44, 38, 2, C.w4);
    for (let x = 60; x <= 90; x += 4) rect(x, 47, 2, 3, C.w0);

    // 2. Main chunky rounded city bus body (x=18..146, y=50..113)
    // Upper cream-white coach half
    rect(22, 50, 120, 36, C.w3);
    rect(18, 54, 128, 32, C.w2);
    rect(24, 50, 116, 4, C.w4);
    rect(20, 54, 122, 30, C.w3);
    rect(141, 54, 5, 32, C.w1);

    // Lower bright sky-blue coach skirt
    rect(18, 86, 128, 27, C.b2);
    rect(20, 86, 124, 4, C.b3);
    rect(22, 86, 56, 2, C.b4);
    rect(18, 102, 128, 9, C.b1);
    rect(20, 110, 124, 3, C.b0);

    // Crisp golden pinstripe dividing cream & sky-blue halves
    rect(18, 84, 128, 2, C.y1);
    rect(18, 86, 128, 2, C.y0);

    // Tiny amber LED route bar above windshield (no text!)
    rect(22, 55, 16, 5, C.g0);
    rect(24, 56, 4, 2, C.y1);
    rect(30, 56, 5, 2, C.y1);

    // 3. Wrap-around front driver windshield
    rect(18, 62, 16, 20, C.g0);
    rect(20, 64, 12, 16, C.g1);
    rect(20, 64, 12, 4, C.g3);
    seg(20, 79, 30, 65, C.g4, 2); seg(22, 79, 31, 66, C.w4, 1);

    // Folding passenger door near front (x=37..50)
    rect(37, 62, 14, 46, C.b0);
    rect(39, 64, 10, 42, C.w2);
    rect(39, 64, 10, 18, C.g1);
    seg(40, 80, 47, 66, C.g4, 1);
    seg(44, 64, 44, 106, C.b0, 1);

    // Four panoramic passenger windows showing subtle seat backs!
    for (let i = 0; i < 4; i++) {
      const px = 54 + i * 22;
      rect(px, 62, 19, 20, C.g0);
      rect(px + 2, 64, 15, 16, C.g1);
      rect(px + 2, 64, 15, 4, C.g3);
      // Subtle passenger seat backs inside glass
      rect(px + 4, 73, 5, 7, C.seat); rect(px + 4, 73, 2, 7, C.seatL);
      rect(px + 11, 73, 4, 7, C.seat);
      // Diagonal glass specular gleam
      seg(px + 2, 79, px + 12, 65, C.g4, 2);
      seg(px + 5, 79, px + 14, 66, C.w4, 1);
    }

    // Side protruding coach mirror
    rect(14, 65, 5, 10, C.b0);
    rect(15, 66, 3, 8, C.g3);

    // Front & rear bumpers + tail light + headlight housing
    rect(15, 105, 12, 8, C.a1); rect(15, 105, 12, 2, C.a3); rect(15, 111, 12, 2, C.a0);
    rect(139, 105, 9, 8, C.a1); rect(139, 105, 9, 2, C.a3);
    rect(18, 93, 8, 7, C.y1); rect(19, 94, 4, 5, C.y2); put(19, 95, C.w4);
    rect(142, 92, 4, 10, C.r0); put(144, 94, C.r1);

    // Recessed dark wheel arches
    disc(45, 113, 16.0, C.dark);
    disc(120, 113, 16.0, C.dark);
  }

  buildBody();

  function drawWheel(cx, cy, ang) {
    disc(cx, cy, 13.6, C.t0);
    disc(cx - 0.5, cy - 0.5, 12.2, C.t1);
    for (let i = 0; i < 10; i++) {
      const a = ang + i * (Math.PI / 5);
      disc(cx + Math.cos(a) * 11.4, cy + Math.sin(a) * 11.4, 1.1, C.t2);
      if (i % 2 === 0) put(cx + Math.cos(a) * 10.0, cy + Math.sin(a) * 10.0, C.t3);
    }
    disc(cx, cy, 7.8, C.t0);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      disc(cx + Math.cos(a) * 7.2, cy + Math.sin(a) * 7.2, 1.1, a < Math.PI ? C.a1 : C.a3);
    }
    for (let i = 0; i < 5; i++) {
      const a = ang + i * (Math.PI * 2 / 5);
      seg(cx, cy, cx + Math.cos(a) * 6.8, cy + Math.sin(a) * 6.8, C.a2, 2);
    }
    disc(cx, cy, 2.4, C.a1);
    disc(cx - 0.5, cy - 0.5, 1.4, C.w4);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % P) + P) % P;
    buf.fill(0);
    target = buf;

    const t = (f / P) * Math.PI * 2;
    const bounce = Math.round(Math.sin(t * 2) * 1.4);
    const wheelAng = -t * 3;

    // Blit gently swaying city bus chassis
    for (let y = 10; y < N - 10; y++) {
      const dstY = y + bounce;
      if (dstY < 6 || dstY >= N - 6) continue;
      const srcRow = y * N, dstRow = dstY * N;
      for (let x = 10; x < N - 10; x++) {
        if (body[srcRow + x]) buf[dstRow + x] = body[srcRow + x];
      }
    }

    // Animated crisp cross-star headlight gleam
    const gleam = 0.5 + 0.5 * Math.sin(t * 2 + 0.4);
    if (gleam > 0.30) {
      const gy = 96 + bounce;
      const rl = Math.round(2 + gleam * 4);
      for (let k = 1; k <= rl; k++) {
        const c = k < rl - 1 ? C.w4 : C.y2;
        put(15 - k, gy, c);
        put(15, gy - k, c); put(15, gy + k, c);
      }
      put(15, gy, C.w4);
    }

    // Grounded spinning large bus wheels
    drawWheel(45, 114, wheelAng);
    drawWheel(120, 114, wheelAng);

    // Selective crisp dark outline
    out.fill(0);
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (buf[i]) { out[i] = buf[i]; continue; }
        const nb = buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N];
        if (nb) out[i] = C.ol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_city_bus_hi;
}
]);
