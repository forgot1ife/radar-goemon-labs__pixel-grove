window.pixelBatch("6681-16bit",[
function(){
const crescent_jade_amulet_16bit = (() => {
  // 三日月型の翡翠お守り　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#10221c"), j0: rgb("#0e3d2d"), j1: rgb("#166447"), j2: rgb("#269868"),
    j3: rgb("#48c98a"), j4: rgb("#89efb4"), j5: rgb("#d8ffde"),
    r0: rgb("#5c111e"), r1: rgb("#9e1c2f"), r2: rgb("#d63242"), r3: rgb("#ff726a"),
    g0: rgb("#8c5e18"), g1: rgb("#d4a036"), g2: rgb("#ffe47a"), W: rgb("#f8fff9")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 1) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  }
  function rim(target, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!target[i] && (target[i - 1] || target[i + 1] || target[i - S] || target[i + S])) add.push(i);
      }
    }
    for (const i of add) target[i] = c;
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    px(x, y, P.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : P.j5;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const swing = Math.sin(a) * 0.085;
    const bob = Math.sin(a * 2) * 0.8;
    const pivotX = 34, pivotY = 10;
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const rot = (u, v) => [pivotX + u * ca - v * sa, pivotY + u * sa + v * ca + bob];

    const body = new Uint32Array(S * S);
    T = body;
    // Hanging red silk braid cord loop at top
    const cL = rot(-1.2, 0), cM = rot(0, 10), cR = rot(1.2, 0);
    seg(cL[0], cL[1], cM[0] - 2.5, cM[1], P.r1, 1.3);
    seg(cR[0], cR[1], cM[0] + 2.5, cM[1], P.r2, 1.3);
    // Decorative double crimson Chinese knot
    for (const [ku, kv, kr, col] of [[0, 11, 4.0, P.r1], [-3.8, 12.5, 2.5, P.r2], [3.8, 12.5, 2.5, P.r1], [0, 15, 2.8, P.r2]]) {
      const p = rot(ku, kv);
      ell(p[0], p[1], kr, kr * 0.9, col);
    }
    const kh = rot(-1.2, 10); px(kh[0], kh[1], P.r3);
    const kd = rot(0, 12.5); px(kd[0], kd[1], P.g2);

    // Side silk tassel cords hanging delicately
    for (const side of [-1, 1]) {
      const ts = rot(side * 4.5, 13);
      const te = rot(side * 9 + Math.sin(a - 0.6) * 2.5, 29);
      seg(ts[0], ts[1], te[0], te[1], side < 0 ? P.r2 : P.r1, 0.8);
      ell(te[0], te[1], 1.6, 1.6, P.g1);
      px(te[0], te[1] - 1, P.g2);
      for (let t = 0; t < 3; t++) {
        const tx = te[0] + (t - 1) * 1.4 + Math.sin(a - 0.9) * 1.2;
        seg(te[0] + (t - 1) * 0.6, te[1] + 1.5, tx, te[1] + 7, t === 0 ? P.r3 : t === 1 ? P.r2 : P.r0, 0.6);
      }
    }

    // Gold bail clasp holding the crescent
    const clasp = rot(0, 18.5);
    ell(clasp[0], clasp[1], 3.2, 2.2, P.g1);
    px(clasp[0] - 1, clasp[1] - 1, P.g2);
    px(clasp[0] + 1, clasp[1] + 1, P.g0);

    // Translucent carved jade crescent moon
    const glow = 0.5 + 0.5 * Math.sin(a * 2);
    for (let v = 16; v <= 52; v += 0.5) {
      for (let u = -21; u <= 21; u += 0.5) {
        const dOut = Math.hypot(u, v - 34);
        const dIn = Math.hypot(u - 7.8, v - 30.8);
        if (dOut <= 17.2 && dIn >= 13.0) {
          const edge = Math.min(17.2 - dOut, dIn - 13.0);
          // Rich layered translucency shading
          let shade = 0.48 - u / 32 + (v - 34) / 48;
          if (edge < 1.4) shade -= 0.25;
          else if (edge < 3.0) shade += 0.14;
          // Luminous inner gleam sweep
          if (Math.sin((u + v) * 0.18 + a) > 0.72) shade += 0.18 * glow;
          // Carved crescent swirl vein
          if (Math.abs(Math.hypot(u + 6, v - 36) - 6.5) < 0.7 && u < -4) shade -= 0.22;
          const p = rot(u, v);
          let c = shade < 0.24 ? P.j0 : shade < 0.42 ? P.j1 : shade < 0.6 ? P.j2 : shade < 0.78 ? P.j3 : shade < 0.92 ? P.j4 : P.j5;
          px(p[0], p[1], c);
        }
      }
    }
    // Glossy jade highlight ridge
    for (let i = 0; i < 12; i++) {
      const th = 2.0 + i * 0.14;
      const p = rot(Math.cos(th) * 14.3, 34 + Math.sin(th) * 14.3);
      px(p[0], p[1], i > 3 && i < 9 ? P.W : P.j5);
    }
    // Suspended golden bead dangling inside hollow arc
    const bead = rot(3.5, 29);
    seg(clasp[0] + 1, clasp[1] + 2, bead[0], bead[1] - 2, P.g1, 0.5);
    ell(bead[0], bead[1], 2.2, 2.2, P.g1);
    px(bead[0] - 1, bead[1] - 1, P.g2);
    px(bead[0] + 1, bead[1] + 1, P.g0);

    T = out;
    rim(body, P.K);
    for (let i = 0; i < S * S; i++) if (body[i]) out[i] = body[i];

    // Mystical lime-jade light motes rising around the pendant
    const motes = [[14, 4, 1], [53, 16, 1], [24, 28, 0], [49, 36, 0], [19, 40, 0]];
    for (const [mx, ph, big] of motes) {
      const u = ((f + ph) % 48) / 48;
      const x = mx + Math.sin(u * Math.PI * 2 + ph) * 2.5;
      const y = 55 - u * 34;
      if (big && u > 0.15 && u < 0.85) star(Math.round(x), Math.round(y), u > 0.35 && u < 0.65 ? 2 : 1, P.j4);
      else px(x, y, u < 0.5 ? P.j4 : P.j5);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crescent_jade_amulet_16bit;
},
function(){
const blooming_blue_hydrangea_16bit = (() => {
  // 青い紫陽花の花房　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#161d30"), l0: rgb("#1f4528"), l1: rgb("#326c38"), l2: rgb("#52994c"),
    l3: rgb("#7ec466"), l4: rgb("#bce88e"),
    b0: rgb("#263c88"), b1: rgb("#3a62c4"), b2: rgb("#5c94ec"),
    b3: rgb("#8ec4ff"), b4: rgb("#cae8ff"),
    p1: rgb("#6a64d0"), p2: rgb("#9c96f0"), c: rgb("#fff5b8"), W: rgb("#ffffff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function leaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -len; u <= len; u += 0.5) {
      const t = (u + len) / (2 * len);
      const serrate = 1 + 0.14 * Math.sin(t * Math.PI * 10);
      const w = wid * Math.sin(Math.pow(t, 0.72) * Math.PI) * serrate;
      for (let v = -w; v <= w; v += 0.5) {
        const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca;
        const vein = Math.abs(v) < 0.7 || Math.abs((u * 0.65 - Math.abs(v)) % 5) < 0.45;
        let c = v < -w * 0.25 ? P.l3 : v < w * 0.25 ? P.l2 : P.l1;
        if (vein) c = v < 0 ? P.l4 : P.l0;
        if (t < 0.12 || Math.abs(v) > w - 0.8) c = P.l0;
        px(x, y, c);
      }
    }
  }
  function floret(cx, cy, rot, pal, r) {
    const [d, m, h] = pal;
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2;
      const px0 = cx + Math.cos(a) * r * 0.88, py0 = cy + Math.sin(a) * r * 0.88;
      ell(px0, py0, r * 0.72, r * 0.62, k === 1 ? d : m);
      ell(px0 - 0.8, py0 - 0.8, r * 0.44, r * 0.36, k === 1 ? m : h);
    }
    px(cx, cy, P.b0);
    px(cx, cy - 0.5, P.c);
  }
  function rim(target, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!target[i] && (target[i - 1] || target[i + 1] || target[i - S] || target[i + S])) add.push(i);
      }
    }
    for (const i of add) target[i] = c;
  }
  const florets = [
    [25, 19, 0.2, [P.b1, P.b3, P.b4], 4.6], [35, 16, 0.6, [P.b1, P.b2, P.b4], 4.8], [45, 20, 0.1, [P.b0, P.b2, P.b3], 4.5],
    [18, 28, 0.5, [P.b1, P.b2, P.b3], 4.6], [29, 25, 0.9, [P.b2, P.b3, P.b4], 5.0], [39, 24, 0.3, [P.b1, P.b3, P.b4], 5.0], [50, 29, 0.7, [P.b0, P.b1, P.b2], 4.5],
    [22, 36, 0.1, [P.p1, P.p2, P.b4], 4.5], [33, 33, 0.4, [P.b1, P.b3, P.W], 5.1], [44, 34, 0.8, [P.b0, P.b2, P.b3], 4.8],
    [28, 42, 0.6, [P.b0, P.b1, P.b2], 4.4], [38, 42, 0.2, [P.b0, P.p1, P.b3], 4.5]
  ];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const sway = Math.sin(a) * 1.6;
    const bob = Math.sin(a * 2) * 0.6;
    const buf = new Uint32Array(S * S);
    T = buf;
    // Serrated green leaves framing bouquet
    leaf(17 + sway * 0.5, 45 + bob, -2.55, 13, 7.2);
    leaf(50 + sway * 0.5, 45 + bob, -0.58, 13, 7.2);
    leaf(34 + sway * 0.4, 52 + bob, 1.57, 8, 5.2);
    // Woody stem beneath leaves
    for (let y = 44; y <= 59; y++) {
      const sx = 34 + sway * ((59 - y) / 15) * 0.5;
      px(sx - 1, y, P.l2); px(sx, y, P.l1); px(sx + 1, y, P.l0);
    }
    // Deep blue backing dome so zero gaps show inside cluster
    ell(34 + sway, 30 + bob, 19.5, 16, P.b0);
    // Individual 4-petal hydrangea florets
    for (const [fx, fy, rot, pal, r] of florets) {
      floret(fx + sway, fy + bob, rot + Math.sin(a) * 0.04, pal, r);
    }
    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Shimmering translucent raindrop perched on right leaf & dripping gently
    const t = f / 48;
    let dx = 46 + sway * 0.6, dy = 47 + bob;
    if (t > 0.55) {
      const u = (t - 0.55) / 0.45;
      dy += u * 9.5;
      dx += u * 1.2;
    }
    if (dy <= 59) {
      ell(dx, dy, 2.1, 2.4, P.b3);
      px(dx - 0.7, dy - 0.9, P.W);
      px(dx + 0.8, dy + 1, P.b1);
      px(dx, dy - 2.6, P.K);
      px(dx, dy + 2.6, P.K);
      px(dx - 2.2, dy, P.K);
      px(dx + 2.2, dy, P.K);
    }
    // Subtle droplet sparkle near top petals
    const sp = (f + 12) % 48;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp];
      const sx = Math.round(28 + sway), sy = Math.round(21 + bob);
      px(sx, sy, P.W);
      for (let k = 1; k <= r; k++) {
        px(sx - k, sy, P.b4); px(sx + k, sy, P.b4); px(sx, sy - k, P.b4); px(sx, sy + k, P.b4);
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return blooming_blue_hydrangea_16bit;
},
function(){
const brass_plumb_bob_line_16bit = (() => {
  // 真鍮の下げ振り　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#231914"), w0: rgb("#4b2c1a"), w1: rgb("#7d4d2c"), w2: rgb("#b07645"), w3: rgb("#d9a468"),
    b0: rgb("#634010"), b1: rgb("#9e6e1c"), b2: rgb("#d8a42e"), b3: rgb("#f8d256"), b4: rgb("#fff2a8"),
    t0: rgb("#4c5666"), t1: rgb("#8a9ab0"), t2: rgb("#dce6f2"),
    c0: rgb("#9c8f78"), c1: rgb("#e6d8bc"), c2: rgb("#fffaf0")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rim(target, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!target[i] && (target[i - 1] || target[i + 1] || target[i - S] || target[i + S])) add.push(i);
      }
    }
    for (const i of add) target[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Damped pendulum swing that settles crisp & plumb in the final third of loop
    let ang = 0;
    if (f < 32) {
      const t = f / 32;
      ang = Math.sin(t * Math.PI * 4) * Math.pow(1 - t, 1.55) * 0.42;
    } else if (f >= 40) {
      const t = (f - 40) / 8;
      ang = -Math.sin(t * Math.PI) * 0.06;
    }
    const pxPivot = 34, pyPivot = 18;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const toW = (u, v) => [pxPivot + u * ca - v * sa, pyPivot + u * sa + v * ca];

    // Static wooden top frame & twine spool
    const spool = new Uint32Array(S * S);
    T = spool;
    // Top wooden handle block
    rect(18, 9, 32, 9, P.w1);
    rect(18, 9, 32, 2, P.w3);
    rect(18, 11, 32, 2, P.w2);
    rect(18, 16, 32, 2, P.w0);
    // Side wood cheeks / notches
    rect(17, 10, 2, 7, P.w0);
    rect(49, 10, 2, 7, P.w0);
    // Brass spool axle pins
    rect(23, 12, 3, 3, P.b3); px(25, 14, P.b0);
    rect(42, 12, 3, 3, P.b2); px(44, 14, P.b0);
    // Coiled cream plumb line wound around middle
    for (let x = 27; x <= 40; x++) {
      for (let y = 10; y <= 17; y++) {
        px(x, y, ((x + (y & 1)) % 2 === 0) ? (y < 14 ? P.c2 : P.c1) : P.c0);
      }
    }
    // Lower vertical guide collar
    rect(31, 17, 6, 3, P.b2);
    rect(31, 17, 2, 3, P.b3);
    rect(35, 17, 2, 3, P.b0);
    T = out;
    rim(spool, P.K);
    for (let i = 0; i < S * S; i++) if (spool[i]) out[i] = spool[i];

    // Swinging taut string + turned brass plumb bob
    const bob = new Uint32Array(S * S);
    T = bob;
    const cordTop = toW(0, 1);
    const cordEnd = toW(0, 20);
    seg(cordTop[0], cordTop[1], cordEnd[0], cordEnd[1], P.c2);
    seg(cordTop[0] + 1, cordTop[1], cordEnd[0] + 1, cordEnd[1], P.c0);
    // Turned brass cap, neck ring, faceted conical weight & steel needle point
    for (let v = 19; v <= 41; v += 0.4) {
      let hw = 0;
      let mat = 0;
      if (v < 22) { hw = 2.6; mat = 1; }
      else if (v < 24.5) { hw = 4.2; mat = 2; }
      else if (v < 26.5) { hw = 7.4; mat = 1; }
      else if (v < 29.0) { hw = 9.0; mat = 2; }
      else if (v < 37.5) { hw = 9.0 * (1 - (v - 29.0) / 10.2); mat = 0; }
      else { hw = Math.max(0.5, 1.8 * (1 - (v - 37.5) / 4.2)); mat = 3; }
      for (let u = -hw; u <= hw; u += 0.4) {
        const n = u / Math.max(0.8, hw);
        const w = toW(u, v);
        if (mat === 3) {
          px(w[0], w[1], n < -0.2 ? P.t2 : n < 0.4 ? P.t1 : P.t0);
        } else {
          let s = 0.55 - 0.52 * n + (mat === 2 ? 0.12 : 0) - (mat === 1 ? 0.08 : 0);
          if (n > -0.58 && n < -0.28) s += 0.28;
          px(w[0], w[1], s < 0.2 ? P.b0 : s < 0.42 ? P.b1 : s < 0.65 ? P.b2 : s < 0.86 ? P.b3 : P.b4);
        }
      }
    }
    T = out;
    rim(bob, P.K);
    for (let i = 0; i < S * S; i++) if (bob[i]) out[i] = bob[i];

    // Faint vertical dashed plumb reference ticks on ground level
    for (const ty of [52, 56, 60]) {
      px(34, ty, Math.abs(ang) < 0.03 ? P.b3 : P.c0);
    }
    // Crisp gleaming highlight glint when dead center
    if (Math.abs(ang) < 0.03 && f >= 32 && f < 40) {
      const r = f % 4 < 2 ? 2 : 3;
      const gx = 30, gy = 46;
      px(gx, gy, P.c2);
      for (let k = 1; k <= r; k++) {
        px(gx - k, gy, P.b4); px(gx + k, gy, P.b4); px(gx, gy - k, P.b4); px(gx, gy + k, P.b4);
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_plumb_bob_line_16bit;
},
function(){
const mushroom_cap_slime_16bit = (() => {
  // キノコ傘の森スライム　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#201a24"), g0: rgb("#2c682c"), g1: rgb("#4f9e36"), g2: rgb("#82cc46"),
    g3: rgb("#baf06c"), g4: rgb("#e6ffb0"), r0: rgb("#6a1622"), r1: rgb("#a8222e"),
    r2: rgb("#dc383c"), r3: rgb("#ff7266"), c0: rgb("#c2b39c"), c1: rgb("#eee4cf"),
    c2: rgb("#fffbf0"), cheek: rgb("#ff8a9c"), spore: rgb("#fff2a8"), spore2: rgb("#c8ffa8")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }
  function rim(target, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!target[i] && (target[i - 1] || target[i + 1] || target[i - S] || target[i + S])) add.push(i);
      }
    }
    for (const i of add) target[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const hop = Math.abs(Math.sin(a * 2));
    const lift = Math.round(hop * 6);
    const squash = 1 + (0.14 - hop * 0.22);
    const stretch = 1 / squash;
    const baseY = 58;
    const cx = 34;

    const body = new Uint32Array(S * S);
    T = body;
    // Bouncy translucent forest-green slime dome
    const rx = 18 * squash, ry = 13.5 * stretch;
    const cy = baseY - lift - ry * 0.72;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(baseY - lift); y++) {
      const v = (y - cy) / ry;
      if (v < -1 || v > 1) continue;
      const curR = rx * (v > 0 ? 1 + v * 0.08 : Math.sqrt(Math.max(0, 1 - v * v)));
      for (let x = Math.floor(cx - curR); x <= Math.ceil(cx + curR); x++) {
        const u = (x - cx) / curR;
        if (Math.abs(u) > 1) continue;
        let s = 0.55 - 0.35 * u - 0.3 * v;
        if (v > 0.45) s -= 0.22;
        if (u * u + v * v > 0.8) s -= 0.14;
        px(x, y, s < 0.22 ? P.g0 : s < 0.42 ? P.g1 : s < 0.65 ? P.g2 : s < 0.85 ? P.g3 : P.g4);
      }
    }
    // Glossy jelly highlight arc on slime left cheek
    ell(cx - rx * 0.52, cy - ry * 0.15, 3, 2, P.g4);
    px(cx - rx * 0.52 - 1, cy - ry * 0.15 - 1, P.c2);

    // Cute slime eyes (brief happy blink), cheeks & smile
    const eyeY = cy + 2;
    const blink = f >= 21 && f <= 24;
    for (const side of [-1, 1]) {
      const ex = cx + side * 6.5;
      if (blink) {
        px(ex - 1, eyeY, P.K); px(ex, eyeY + 1, P.K); px(ex + 1, eyeY, P.K);
      } else {
        ell(ex, eyeY, 1.8, 2.3, P.K);
        px(ex - 0.6, eyeY - 1, P.c2);
      }
      ell(ex + side * 3.5, eyeY + 2.8, 2.4, 1.3, P.cheek);
    }
    px(cx - 2, eyeY + 3, P.K); px(cx - 1, eyeY + 4, P.K); px(cx, eyeY + 4, P.K); px(cx + 1, eyeY + 4, P.K); px(cx + 2, eyeY + 3, P.K);

    // Cream mushroom gills & collar under red cap (slightly lagging behind bounce)
    const capLag = Math.round(Math.abs(Math.sin((f - 2) * Math.PI * 4 / N)) * 6.2);
    const capBaseY = 34 - capLag;
    ell(cx, capBaseY + 2, 19.5, 5.8, P.c0);
    ell(cx, capBaseY + 1.5, 18.2, 4.6, P.c1);
    // Fine radiating gill lines
    for (let i = -7; i <= 7; i++) {
      px(cx + i * 2.2, capBaseY + 4, P.c0);
      px(cx + i * 1.9, capBaseY + 3, P.c0);
    }
    // Plump red toadstool cap with polka dots
    const capRx = 22.5, capRy = 18.5;
    for (let y = Math.floor(capBaseY - capRy); y <= Math.ceil(capBaseY + 2); y++) {
      const v = (y - (capBaseY + 1)) / capRy;
      if (v > 0.1 || v < -1) continue;
      const hw = capRx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const u = (x - cx) / hw;
        let s = 0.56 - 0.36 * u - 0.42 * v;
        if (v > -0.1) s -= 0.12;
        px(x, y, s < 0.22 ? P.r0 : s < 0.48 ? P.r1 : s < 0.74 ? P.r2 : P.r3);
      }
    }
    // Cream polka dots on mushroom cap
    const spots = [[-11, -5, 3.6, 3.2], [0, -11, 4.2, 3.2], [11, -6, 3.4, 3.0], [-4, -1.5, 2.8, 2.2], [8, 0, 2.5, 2.0]];
    for (const [sx, sy, srx, sry] of spots) {
      ell(cx + sx, capBaseY + sy, srx, sry, (u, v) => v > 0.35 ? P.c0 : u < -0.2 ? P.c2 : P.c1);
    }
    T = out;
    rim(body, P.K);
    for (let i = 0; i < S * S; i++) if (body[i]) out[i] = body[i];

    // Floating glowing forest spore motes puffing outward
    const spores = [[12, 2, 0], [55, 10, 1], [10, 24, 1], [57, 30, 0], [18, 38, 0], [50, 40, 1]];
    for (const [sx, ph, alt] of spores) {
      const u = ((f + ph) % 48) / 48;
      const x = sx + Math.sin(u * Math.PI * 3 + ph) * 2.5;
      const y = 44 - u * 30;
      if (y < 7) continue;
      if (alt && u > 0.2 && u < 0.8) {
        ell(x, y, 1.5, 1.5, P.spore);
        px(x, y, P.c2);
      } else {
        px(x, y, alt ? P.spore : P.spore2);
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mushroom_cap_slime_16bit;
},
function(){
const street_crepe_baker_16bit = (() => {
  // クレープ焼き職人　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#231820"), sk0: rgb("#d99878"), sk1: rgb("#f8c6a6"), sk2: rgb("#ffe0c8"), cheek: rgb("#ff8a96"),
    h0: rgb("#3b2218"), h1: rgb("#633824"), h2: rgb("#8a5030"),
    w0: rgb("#b8c0d0"), w1: rgb("#e6ecf5"), w2: rgb("#ffffff"),
    a0: rgb("#1f606e"), a1: rgb("#349aa8"), a2: rgb("#72cbd6"),
    ir0: rgb("#22202a"), ir1: rgb("#3d3a48"), ir2: rgb("#666275"),
    cr0: rgb("#b87c32"), cr1: rgb("#e6b252"), cr2: rgb("#ffe296"),
    wd0: rgb("#522f1c"), wd1: rgb("#8c5832"), wd2: rgb("#c48b52")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, r = 0.8) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  }
  function rim(target, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!target[i] && (target[i - 1] || target[i + 1] || target[i - S] || target[i + S])) add.push(i);
      }
    }
    for (const i of add) target[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(a * 2) * 0.8);
    const body = new Uint32Array(S * S);
    T = body;

    // Tall puffy pleated white chef hat (toque)
    ell(26, 13 + bob, 5.5, 4.5, P.w2);
    ell(34, 11 + bob, 6.2, 5.0, P.w2);
    ell(42, 13 + bob, 5.5, 4.5, P.w1);
    rect(24, 15 + bob, 20, 6, P.w1);
    rect(24, 15 + bob, 14, 2, P.w2);
    rect(24, 20 + bob, 20, 2, P.w0);
    // Hair & warm head
    ell(34, 28 + bob, 10.5, 8.8, P.h1);
    ell(27, 27 + bob, 3.2, 4.8, P.h2);
    ell(41, 27 + bob, 3.2, 4.8, P.h0);
    ell(34, 30 + bob, 9.2, 7.6, P.sk1);
    ell(34, 35 + bob, 8.5, 3, P.sk0);
    ell(30, 27 + bob, 4, 2, P.sk2);
    // Happy eyes, rosy cheeks & cheerful smile
    const blink = f >= 34 && f <= 36;
    for (const side of [-1, 1]) {
      const ex = 34 + side * 4;
      if (blink) {
        px(ex - 1, 30 + bob, P.K); px(ex, 30 + bob, P.K); px(ex + 1, 30 + bob, P.K);
      } else {
        rect(ex - 1, 29 + bob, 2, 3, P.K);
        px(ex - 1, 29 + bob, P.w2);
      }
      ell(ex + side * 2, 32 + bob, 1.8, 1.1, P.cheek);
    }
    px(32, 33 + bob, P.K); px(33, 34 + bob, P.K); px(34, 34 + bob, P.K); px(35, 34 + bob, P.K); px(36, 33 + bob, P.K);
    // Brown hair bangs
    rect(26, 22 + bob, 16, 3, P.h1);
    rect(27, 22 + bob, 6, 2, P.h2);
    px(31, 25 + bob, P.h1); px(37, 25 + bob, P.h0);

    // Striped apron & white shirt torso
    rect(21, 38 + bob, 26, 13, P.w1);
    rect(21, 38 + bob, 5, 11, P.w2);
    rect(42, 38 + bob, 5, 11, P.w0);
    for (let x = 25; x <= 42; x++) {
      const stripe = ((x - 25) % 4) < 2;
      for (let y = 39 + bob; y <= 50; y++) px(x, y, stripe ? P.a1 : P.w2);
    }
    rect(25, 39 + bob, 18, 2, P.a0); // apron bib edge
    // Reddish neckerchief accent
    rect(30, 37 + bob, 8, 2, P.a2);

    // Left arm resting steadily on edge
    ell(21, 44 + bob, 3.2, 4, P.w1);
    ell(22, 47, 2.8, 2.4, P.sk1);

    // Cast-iron round crepe griddle & wooden counter rim
    rect(12, 52, 44, 7, P.wd1);
    rect(12, 52, 44, 2, P.wd2);
    rect(12, 57, 44, 2, P.wd0);
    ell(34, 51, 20.5, 6.2, P.ir0);
    ell(34, 50, 19.5, 5.4, P.ir1);
    ell(34, 49.5, 18, 4.4, P.ir2);
    // Golden crepe batter spreading smoothly on iron plate
    const crRx = 12 + Math.sin(a * 2) * 1.4;
    ell(34, 49.5, crRx, 3.3, P.cr0);
    ell(34, 49.2, crRx - 1, 2.8, P.cr1);
    ell(33, 49, crRx - 4, 1.8, P.cr2);

    // Right arm moving wooden T-shaped crepe spreader in a crisp circle!
    const hx = 34 + Math.cos(a) * 8.5;
    const hy = 49 + Math.sin(a) * 2.2;
    const wx = 44 + Math.cos(a) * 3.5;
    const wy = 43 + Math.sin(a) * 1.5;
    // Wooden spreader head on griddle
    seg(hx - Math.sin(a) * 4, hy + Math.cos(a) * 1.2, hx + Math.sin(a) * 4, hy - Math.cos(a) * 1.2, P.wd2, 1.1);
    // Spreader handle up to chef hand
    seg(hx, hy, wx, wy, P.wd2, 0.9);
    // Chef right sleeve & hand gripping handle
    ell(46, 42 + bob, 3.2, 3.8, P.w1);
    ell(wx, wy, 2.7, 2.3, P.sk1);
    px(wx - 1, wy - 1, P.sk2);

    T = out;
    rim(body, P.K);
    for (let i = 0; i < S * S; i++) if (body[i]) out[i] = body[i];

    // Sweet curling steam wisps off hot crepe
    for (let s = 0; s < 2; s++) {
      const bx = 25 + s * 17;
      for (let k = 0; k < 10; k++) {
        if ((k - Math.floor(f / 2) + s * 4 + 48) % 8 >= 5) continue;
        const sx = bx + Math.sin(k * 0.7 - a * 2 + s) * 1.3;
        const sy = 45 - k;
        px(sx, sy, P.w2);
        px(sx + 1, sy, P.w0);
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return street_crepe_baker_16bit;
},
function(){
const notification_bell_badge_16bit = (() => {
  // 通知ベルと赤バッジ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#25161e"), g0: rgb("#7d4810"), g1: rgb("#bd7a18"), g2: rgb("#f0ae28"),
    g3: rgb("#ffd954"), g4: rgb("#fff4a8"), W: rgb("#ffffff"),
    r0: rgb("#781220"), r1: rgb("#c82232"), r2: rgb("#ff4a50"), r3: rgb("#ff9c92")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Energetic ring burst then gentle settle
    let ang = 0, clapOff = 0;
    if (f < 28) {
      const u = f / 28;
      ang = Math.sin(u * Math.PI * 6) * Math.pow(1 - u, 1.35) * 0.22;
      clapOff = Math.sin(u * Math.PI * 6 - 0.55) * Math.pow(1 - u, 1.2) * 4.5;
    }
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (u, v) => [32 + u * ca - v * sa, 18 + u * sa + v * ca];

    const bell = new Uint32Array(S * S);
    T = bell;
    // Hanging loop crown at top
    const lp = rot(0, -3);
    ell(lp[0], lp[1], 4.0, 4.0, (u, v) => u * u + v * v < 0.28 ? 0 : (u + v < -0.1 ? P.g4 : u + v < 0.4 ? P.g2 : P.g0));
    // Clapper ball lagging behind bell swing
    const cp = rot(clapOff, 33);
    ell(cp[0], cp[1], 5.2, 4.8, (u, v) => {
      const s = 0.55 - 0.45 * u - 0.45 * v;
      return s < 0.25 ? P.g0 : s < 0.55 ? P.g1 : s < 0.8 ? P.g2 : P.g3;
    });
    // Flared bell body
    for (let v = 0; v <= 30; v += 0.4) {
      let hw = 0;
      if (v < 10) hw = 13.2 * Math.sqrt(Math.max(0.05, 1 - ((10 - v) / 10) ** 2));
      else if (v < 23) hw = 13.2 + (v - 10) * 0.24;
      else hw = 16.3 + Math.pow((v - 23) / 7, 1.55) * 4.8;
      for (let u = -hw; u <= hw; u += 0.4) {
        const n = u / Math.max(1, hw);
        const p = rot(u, v);
        let s = 0.58 - 0.42 * n - (v > 27 ? 0.14 : 0) + (v < 5 ? 0.12 : 0);
        if (n > -0.62 && n < -0.32 && v > 4 && v < 26) s += 0.28;
        if (v > 26 && v < 28) s += 0.14;
        if (v > 29) s -= 0.28;
        px(p[0], p[1], s < 0.22 ? P.g0 : s < 0.45 ? P.g1 : s < 0.7 ? P.g2 : s < 0.9 ? P.g3 : P.g4);
      }
    }
    // Dark inner rim crescent visible under bell mouth
    for (let u = -19; u <= 19; u += 0.5) {
      const n = u / 19;
      const p = rot(u, 30.5 + (1 - n * n) * 2.0);
      px(p[0], p[1], P.g0);
      if (Math.abs(n) < 0.85) { const p2 = rot(u, 29.5 + (1 - n * n) * 1.4); px(p2[0], p2[1], P.g0); }
    }
    T = out;
    rim(bell, P.K);
    for (let i = 0; i < S * S; i++) if (bell[i]) out[i] = bell[i];

    // Sound ring arcs on sides during active ring frames
    if (f < 22 && f % 6 < 4) {
      for (const side of [-1, 1]) {
        const cx = side < 0 ? 13 : 51, cy = 28;
        for (let k = -5; k <= 5; k++) {
          const x = cx + side * Math.round(Math.cos(k * 0.24) * 2.5 - 2.5);
          const y = cy + k;
          px(x, y, P.g3);
          px(x + side, y, P.K);
        }
      }
    }

    // Bouncy glossy red notification badge at top-right
    const pop = f < 24 ? Math.sin(f * Math.PI / 6) * Math.exp(-f / 14) : 0;
    const br = 9.2 + pop * 1.4;
    const bx = 48, by = 19 - Math.round(Math.abs(pop) * 1.5);
    const badge = new Uint32Array(S * S);
    T = badge;
    ell(bx, by, br + 1.4, br + 1.4, P.W);
    ell(bx, by, br - 0.3, br - 0.3, (u, v) => {
      const s = 0.56 - 0.4 * u - 0.42 * v;
      return s < 0.25 ? P.r0 : s < 0.58 ? P.r1 : s < 0.86 ? P.r2 : P.r3;
    });
    // Crisp exclamation dot inside notification badge
    for (let j = -4; j <= 0; j++) { px(bx, by + j, P.W); px(bx - 1, by + j, P.W); }
    px(bx, by + 3, P.W); px(bx - 1, by + 3, P.W);
    ell(bx - 3.6, by - 3.8, 1.8, 1.1, P.r3);
    T = out;
    rim(badge, P.K);
    for (let i = 0; i < S * S; i++) if (badge[i]) out[i] = badge[i];

    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return notification_bell_badge_16bit;
},
function(){
const puffin_holding_fish_16bit = (() => {
  // 小魚をくわえたツノメドリ　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#1d1624"), b0: rgb("#1f2030"), b1: rgb("#343750"), b2: rgb("#525878"),
    w0: rgb("#c2c9d8"), w1: rgb("#ebf0f7"), w2: rgb("#ffffff"),
    o0: rgb("#a82c18"), o1: rgb("#e65822"), o2: rgb("#ff8f32"), y1: rgb("#ffd94a"),
    f0: rgb("#425f88"), f1: rgb("#7caad6"), f2: rgb("#d8ecff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const flap = Math.sin(a * 4) * 3.2;
    const tilt = Math.sin(a) * 1.4;
    const bob = Math.round(Math.sin(a * 2) * 0.8);

    const bird = new Uint32Array(S * S);
    T = bird;
    // Orange webbed feet planted cleanly at bottom
    for (const fx of [28, 39]) {
      poly([[fx - 2, 53], [fx + 2, 53], [fx + 5, 58], [fx - 3, 58]], P.o1);
      px(fx - 1, 55, P.o2); px(fx + 2, 57, P.o0);
      px(fx, 57, P.o0);
    }
    // Tail feathers behind body
    poly([[14, 42 + bob], [25, 38 + bob], [25, 48 + bob], [16, 49 + bob]], P.b0);
    // Plump upright body (white belly & sleek dark slate-black back)
    ell(33, 40 + bob, 14.5, 15.2, (u, v) => {
      if (u < -0.18 || v < -0.68) return u < -0.6 ? P.b0 : v < -0.3 ? P.b2 : P.b1;
      if (u > 0.45 && v > 0.2) return P.w0;
      return u < 0.05 ? P.w1 : P.w2;
    });
    // Flapping wing on near side
    poly([
      [21, 33 + bob],
      [29, 32 + bob],
      [27 - flap * 0.5, 48 + bob - flap],
      [14 - flap * 0.6, 44 + bob - flap * 1.2]
    ], P.b1);
    poly([
      [21, 34 + bob],
      [26, 33 + bob],
      [24 - flap * 0.4, 44 + bob - flap],
      [17 - flap * 0.5, 41 + bob - flap]
    ], P.b2);

    // Head with slight cute head-tilt motion
    const hx = 34 + Math.round(tilt * 0.6), hy = 22 + bob;
    ell(hx, hy, 12.2, 11.2, (u, v) => (v < -0.18 || u < -0.35) ? (v < -0.6 ? P.b2 : P.b1) : P.w2);
    // Soft grey-white face cheek patch
    ell(hx + 3, hy + 1.5, 7.6, 7.2, (u, v) => (v > 0.5 || u < -0.6) ? P.w0 : P.w2);
    // Iconic puffin eye with orange rim
    ell(hx + 2, hy - 0.5, 2.7, 2.7, P.o0);
    ell(hx + 2, hy - 0.5, 1.9, 1.9, P.K);
    px(hx + 1, hy - 1.5, P.w2);

    // Bold colorful parrot-like beak (yellow base, blue-grey band, vivid orange-red tip)
    const bx = hx + 9, by = hy + 1 + Math.round(tilt * 0.4);
    poly([[bx - 1, by - 4.5], [bx + 14, by - 1], [bx + 13, by + 4], [bx - 1, by + 5.5]], P.o1);
    poly([[bx - 1, by - 4.5], [bx + 4, by - 3.5], [bx + 4, by + 4.8], [bx - 1, by + 5.5]], P.b2);
    poly([[bx + 3, by - 3.8], [bx + 6, by - 3.2], [bx + 6, by + 4.5], [bx + 3, by + 4.8]], P.y1);
    poly([[bx + 6, by - 3.2], [bx + 14, by - 1], [bx + 13, by + 1.5], [bx + 6, by + 1.2]], P.o2);
    // Little glossy ridge on beak
    px(bx + 7, by - 2, P.y1); px(bx + 9, by - 1, P.y1);

    // Gleaming silver fish held crosswise in beak with wiggling tail!
    const wiggle = Math.sin(a * 6) * 1.4;
    const fx = bx + 9, fy = by + 3;
    poly([[fx - 6, fy + 2], [fx + 3, fy - 1], [fx + 8, fy + 3], [fx + 1, fy + 6]], P.f1);
    poly([[fx - 5, fy + 2], [fx + 3, fy], [fx + 5, fy + 2], [fx - 2, fy + 4]], P.f2);
    // Tiny fish tail flapping
    poly([[fx - 6, fy + 2], [fx - 11, fy - 1 + wiggle], [fx - 10, fy + 6 + wiggle]], P.f0);
    px(fx + 5, fy + 2, P.K); // fish eye
    px(fx + 1, fy + 1, P.w2); // specular glint

    // Re-stamp lower beak rim slightly overlapping fish
    poly([[bx + 2, by + 2], [bx + 12, by + 2.5], [bx + 10, by + 4.5], [bx + 2, by + 4.8]], P.o0);

    T = out;
    rim(bird, P.K);
    for (let i = 0; i < S * S; i++) if (bird[i]) out[i] = bird[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return puffin_holding_fish_16bit;
},
function(){
const crispy_shrimp_tempura_16bit = (() => {
  // 大海老の天ぷら　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#2d1712"), c0: rgb("#7d4010"), c1: rgb("#b86618"), c2: rgb("#e69a28"),
    c3: rgb("#ffcc52"), c4: rgb("#fff09e"), r0: rgb("#6e141a"), r1: rgb("#b82428"),
    r2: rgb("#ef4638"), r3: rgb("#ff8a6a"), W: rgb("#ffffff"), m0: rgb("#9ca2be"), m1: rgb("#f0f3ff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }
  function poly(pts, c) {
    let y0 = 99, y1 = -99;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  // Bake static golden tempura shrimp
  const body = new Uint32Array(S * S);
  T = body;
  // Bright crimson fanned shrimp tail curving up-right
  poly([[41, 30], [56, 17], [60, 26], [48, 34]], P.r1);
  poly([[42, 30], [55, 19], [57, 23], [46, 31]], P.r2);
  poly([[45, 32], [58, 25], [57, 30], [49, 36]], P.r0);
  poly([[43, 30], [52, 23], [53, 25], [44, 32]], P.r3);
  // Second flared crimson fin
  poly([[42, 32], [55, 34], [52, 41], [42, 37]], P.r1);
  poly([[43, 33], [53, 35], [51, 38], [43, 36]], P.r2);
  // Arching tempura batter spine with plump crispy lobes
  const spine = [
    [15, 50, 8.2], [20, 48, 9.2], [26, 44, 9.6], [32, 39, 9.4],
    [38, 35, 8.4], [43, 32, 6.2]
  ];
  for (const [cx, cy, r] of spine) {
    ell(cx, cy, r, r * 0.88, (u, v, x, y) => {
      const n = hash(x, y);
      let s = 0.56 - 0.34 * u - 0.42 * v + (n - 0.5) * 0.28;
      if (v > 0.4) s -= 0.2;
      return s < 0.22 ? P.c0 : s < 0.42 ? P.c1 : s < 0.65 ? P.c2 : s < 0.86 ? P.c3 : P.c4;
    });
  }
  // Crispy spiky tempura batter flakes ("hana-koromo") all over body
  const flakes = [
    [14, 43, 3.2], [19, 40, 3.6], [24, 37, 3.8], [30, 32, 3.4], [35, 29, 3.0],
    [18, 55, 2.8], [26, 51, 3.2], [33, 46, 3.0], [39, 42, 2.6],
    [11, 50, 2.8], [22, 45, 2.6], [29, 39, 2.8], [36, 34, 2.5], [16, 48, 2.5]
  ];
  for (const [fx, fy, fr] of flakes) {
    ell(fx, fy, fr, fr * 0.72, (u, v) => {
      const s = 0.62 - 0.3 * u - 0.5 * v;
      return s < 0.3 ? P.c0 : s < 0.5 ? P.c1 : s < 0.72 ? P.c2 : s < 0.9 ? P.c3 : P.c4;
    });
  }
  // Delicate crunchy golden crumbs protruding around outer silhouette
  for (const [kx, ky, c] of [[12, 41, P.c4], [21, 34, P.c4], [27, 29, P.c3], [33, 25, P.c4], [10, 53, P.c2], [29, 53, P.c1], [41, 41, P.c1]]) {
    px(kx, ky, c); px(kx + 1, ky, P.c2);
  }
  rim(body, P.K);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const dy = Math.round(Math.sin(f * Math.PI * 4 / N) * 0.8);
    for (let y = 1; y < S - 1; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 0; x < S; x++) {
        const c = body[sy * S + x];
        if (c) out[y * S + x] = c;
      }
    }
    // Hot golden steam rising above crispy shrimp
    T = out;
    for (let s = 0; s < 3; s++) {
      const bx = 18 + s * 11;
      const by = 32 - s * 4;
      for (let k = 0; k < 14; k++) {
        if ((k - Math.floor(f / 2) + s * 5 + 48) % 10 >= 6) continue;
        const sx = Math.round(bx + Math.sin(k * 0.6 - f * Math.PI / 12 + s) * 1.4);
        const sy = by - k;
        if (sy > 7) {
          px(sx - 1, sy, P.m0);
          px(sx, sy, P.m1);
          px(sx + 1, sy, P.W);
        }
      }
    }
    // Sparkle glint on crispy ridge
    const gp = (f + 6) % 48;
    if (gp < 9) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0, 0][gp];
      const gx = 25, gy = 36 + dy;
      if (r > 0) {
        px(gx, gy, P.W);
        for (let k = 1; k <= r; k++) {
          px(gx - k, gy, P.c4); px(gx + k, gy, P.c4); px(gx, gy - k, P.c4); px(gx, gy + k, P.c4);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crispy_shrimp_tempura_16bit;
},
function(){
const yawning_sleepy_mouth_16bit = (() => {
  // 眠たいあくびの口元　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#2c1420"), s0: rgb("#e09888"), s1: rgb("#fcc4ae"), s2: rgb("#ffe0d2"),
    c0: rgb("#ff8ba0"), c1: rgb("#ffbac8"),
    l0: rgb("#a83454"), l1: rgb("#dc5c7a"), l2: rgb("#f890a4"),
    m0: rgb("#421024"), m1: rgb("#6e1a36"), t0: rgb("#e0526c"), t1: rgb("#ff8498"),
    W: rgb("#fffafd"), b0: rgb("#529ae0"), b1: rgb("#a2deff"), b2: rgb("#eafaff")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(u, v) : fn);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Smooth wide yawn curve: relaxed -> opens wide -> holds -> sighs closed
    const a = f * Math.PI * 2 / N;
    const yawn = Math.pow(0.5 - 0.5 * Math.cos(a), 0.75);
    const rx = 21 - yawn * 3.5;
    const ry = 17 + yawn * 5.2;
    const cy = 36 + yawn * 1;
    const buf = new Uint32Array(S * S);
    T = buf;

    // Warm peach lower-face/cheek cushion frame so mouth pops unmistakably
    ell(34, cy, rx + 4, ry + 1.5, (u, v) => {
      const s = 0.58 - 0.3 * u - 0.42 * v;
      return s < 0.25 ? P.s0 : s < 0.7 ? P.s1 : P.s2;
    });
    // Soft rosy cheek blushes on both sides
    for (const side of [-1, 1]) {
      ell(34 + side * (rx - 4), cy - 5, 5.2, 3.2, (u, v) => u * u + v * v < 0.4 ? P.c0 : P.c1);
    }
    // Cute rounded nose hint above upper lip
    px(32, cy - ry + 5, P.s0); px(33, cy - ry + 6, P.s0); px(34, cy - ry + 6, P.s0); px(35, cy - ry + 5, P.s0);
    // Soft outer lip ring
    const mRx = 9.5 + yawn * 3.2;
    const mRy = 4.2 + yawn * 8.8;
    const mCy = cy + 2.5;
    ell(34, mCy, mRx + 2.4, mRy + 2.4, (u, v) => v < -0.2 ? P.l2 : v < 0.45 ? P.l1 : P.l0);
    // Dark cozy mouth cavity
    ell(34, mCy, mRx, mRy, (u, v) => v < -0.25 ? P.m0 : P.m1);
    // Upper soft teeth strip visible during wide yawn
    if (yawn > 0.2) {
      ell(34, mCy - mRy + 2.2, mRx * 0.62, 1.8, P.W);
    }
    // Cute pink tongue curving at bottom of yawn
    ell(34, mCy + mRy * 0.58, mRx * 0.72, mRy * 0.42 + 1, (u, v) => v < 0 ? P.t1 : P.t0);
    // Little lip gloss highlight
    ell(30, mCy + mRy + 1.1, 2.5, 0.8, P.W);
    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Floating sleepy cyan bubble puffing up from yawn corner
    const t = f / N;
    const br = t < 0.75 ? 2 + Math.sin(t / 0.75 * Math.PI * 0.5) * 6.5 : 8.5 * (1 - (t - 0.75) / 0.25);
    if (br > 1.8) {
      const bx = 46 + t * 5;
      const by = 28 - t * 14;
      const bb = new Uint32Array(S * S);
      T = bb;
      ell(bx, by, br, br, (u, v) => {
        const d = u * u + v * v;
        if (d > 0.78) return P.b0;
        if (d > 0.55) return P.b1;
        return u + v < -0.15 ? P.b2 : P.b1;
      });
      ell(bx - br * 0.36, by - br * 0.36, br * 0.26, br * 0.2, P.W);
      T = out;
      rim(bb, P.K);
      for (let i = 0; i < S * S; i++) if (bb[i]) out[i] = bb[i];
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return yawning_sleepy_mouth_16bit;
},
function(){
const wooden_tongue_depressor_16bit = (() => {
  // 木製舌圧子ガラス瓶　12fps・48コマ
  const S = 68, N = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const rgb = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const P = {
    K: rgb("#202430"), w0: rgb("#9e7442"), w1: rgb("#d1a66a"), w2: rgb("#ecc98c"), w3: rgb("#fff0c4"),
    g0: rgb("#5c7e9e"), g1: rgb("#9bc4e0"), g2: rgb("#d6efff"), W: rgb("#ffffff"),
    m0: rgb("#505c70"), m1: rgb("#8c9bb3"), m2: rgb("#c8d6e8")
  };
  let T = out;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) T[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function stick(cx, botY, ang, len, wid, tint) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let v = 0; v <= len; v += 0.4) {
      const cap = v > len - wid ? Math.sqrt(Math.max(0, 1 - ((v - (len - wid)) / wid) ** 2)) : 1;
      const hw = wid * cap;
      for (let u = -hw; u <= hw; u += 0.4) {
        const x = cx + u * ca + v * sa;
        const y = botY - u * sa + v * ca;
        const grain = (Math.floor(u * 1.4 + v * 0.08) % 2 === 0);
        let c = u < -hw * 0.25 ? P.w3 : u < hw * 0.3 ? (grain ? P.w2 : P.w1) : P.w0;
        if (tint < 0 && c === P.w3) c = P.w2;
        if (tint < 0 && c === P.w2) c = P.w1;
        if (Math.abs(u) > hw - 0.55) c = P.w0;
        px(x, y, c);
      }
    }
  }
  function rim(buf, c) {
    const add = [];
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
      const i = y * S + x;
      if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) add.push(i);
    }
    for (const i of add) buf[i] = c;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const a = f * Math.PI * 2 / N;
    const sway = Math.sin(a) * 0.045;
    const buf = new Uint32Array(S * S);
    T = buf;

    // Back translucent glass cylinder fill
    for (let y = 21; y <= 55; y++) {
      for (let x = 19; x <= 49; x++) {
        const u = (x - 34) / 15;
        px(x, y, Math.abs(u) > 0.72 ? P.g1 : P.g2);
      }
    }
    ell(34, 55, 15, 4.5, P.g1);
    ell(34, 56, 14, 3.6, P.g0);

    // Bouquet of smooth pale birch tongue depressors fanned inside jar (upward from base!)
    const drawStick = (cx, botY, ang, len, wid, tint) => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let v = 0; v <= len; v += 0.4) {
        const cap = v > len - wid ? Math.sqrt(Math.max(0, 1 - ((v - (len - wid)) / wid) ** 2)) : 1;
        const hw = wid * cap;
        for (let u = -hw; u <= hw; u += 0.4) {
          const x = cx + u * ca + v * sa;
          const y = botY + u * sa - v * ca;
          const grain = (Math.floor(u * 1.4 + v * 0.08) % 2 === 0);
          let c = u < -hw * 0.25 ? P.w3 : u < hw * 0.3 ? (grain ? P.w2 : P.w1) : P.w0;
          if (tint < 0 && c === P.w3) c = P.w2;
          if (tint < 0 && c === P.w2) c = P.w1;
          if (Math.abs(u) > hw - 0.55) c = P.w0;
          px(x, y, c);
        }
      }
    };
    drawStick(27, 54, -0.22 + sway, 32, 3.0, -1);
    drawStick(41, 54, 0.20 + sway * 1.1, 33, 3.0, -1);
    drawStick(31, 54, -0.09 + sway * 0.9, 34, 3.2, 0);
    drawStick(37, 54, 0.09 + sway * 1.0, 33, 3.2, 0);
    drawStick(34, 55, 0.0 + sway * 0.8, 35, 3.2, 0);

    // Foreground clean glass rim edges & subtle tint sheen
    for (let y = 21; y <= 55; y++) {
      px(19, y, P.g0); px(20, y, P.W); px(21, y, P.g2);
      px(47, y, P.g1); px(48, y, P.g0); px(49, y, P.g0);
      // Long crisp vertical glass highlight
      if (y > 26 && y < 51) { px(23, y, P.W); px(24, y, P.g2); }
      if (y > 28 && y < 48) { px(44, y, P.g2); }
    }
    // Lower glass curved lip band
    for (let x = 19; x <= 49; x++) {
      const u = (x - 34) / 15;
      const arc = 55 + Math.sqrt(Math.max(0, 1 - u * u)) * 3.8;
      px(x, arc, u < 0.2 ? P.W : P.g1);
      px(x, arc + 1, P.g0);
    }
    // Medical label band across middle-lower front
    rect(22, 41, 24, 9, P.W);
    rect(22, 41, 24, 1, P.g1);
    rect(22, 49, 24, 1, P.g0);
    // Clean medical cross emblem on label
    rect(25, 44, 5, 2, P.g0); rect(26, 43, 3, 4, P.g0);
    rect(32, 44, 11, 1, P.g1); rect(32, 46, 8, 1, P.g0);

    // Brushed stainless steel jar lid with cute round top knob
    rect(17, 17, 34, 5, P.m1);
    rect(17, 17, 34, 2, P.m2);
    rect(17, 21, 34, 1, P.m0);
    rect(21, 17, 5, 2, P.W);
    ell(34, 15, 16.5, 3.6, P.m2);
    ell(34, 16, 16.5, 3.2, P.m1);
    // Dome knob on lid center
    ell(34, 11.5, 4.8, 3.4, P.m1);
    ell(33, 10.5, 3.2, 2.0, P.m2);
    px(32, 10, P.W);

    T = out;
    rim(buf, P.K);
    for (let i = 0; i < S * S; i++) if (buf[i]) out[i] = buf[i];

    // Gleaming twinkle traveling across brushed steel lid
    const sp = (f + 4) % 48;
    if (sp < 10) {
      const r = [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][sp];
      const gx = 24, gy = 16;
      if (r > 0) {
        px(gx, gy, P.W);
        for (let k = 1; k <= r; k++) {
          px(gx - k, gy, P.g2); px(gx + k, gy, P.g2); px(gx, gy - k, P.g2); px(gx, gy + k, P.g2);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_tongue_depressor_16bit;
}
]);
