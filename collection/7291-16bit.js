window.pixelBatch("7291-16bit",[
function(){
const kiwi_mint_agua_glass_16bit = (() => {
  // 緑の種が可愛いキウイミント水 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    G0: "#1c384f", G1: "#427391", G2: "#7eb6cf", G3: "#bde8f5", G4: "#eefcff",
    J0: "#24541c", J1: "#3d8224", J2: "#67b52c", J3: "#9be043", J4: "#d4f781",
    C0: "#9ec968", C1: "#d5eda0", C2: "#f7ffe0",
    R0: "#4a2c18", R1: "#7d4f28", R2: "#ad733c",
    S0: "#1f121b",
    I0: "#5ca6bd", I1: "#9cdcf0", I2: "#d8f7ff", I3: "#ffffff",
    M0: "#154728", M1: "#24783e", M2: "#44ab54", M3: "#82db6b", M4: "#c9f79c",
    W: "#fffef8",
    B0: "#c9f5ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const JR = [C.J0, C.J1, C.J2, C.J3, C.J4];
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6) return;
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
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = C.K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = bx0 >= 0 ? Math.max(0, by0) : 0; y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function drawKiwiSlice(cx, cy, rx, ry, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -Math.ceil(ry + 2); dy <= Math.ceil(ry + 2); dy++) {
      for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx++) {
        const ux = (dx * ca + dy * sa) / rx;
        const uy = (-dx * sa + dy * ca) / ry;
        const d = Math.sqrt(ux * ux + uy * uy);
        if (d > 1.04) continue;
        const ang = Math.atan2(uy, ux);
        let col = C.J2;
        if (d > 0.90) col = (ux + uy < 0) ? C.R2 : C.R0;
        else if (d > 0.80) col = C.J1;
        else if (d > 0.34) {
          const ray = Math.sin(ang * 12) * 0.5 + 0.5;
          if (d < 0.58 && ray > 0.72) col = C.C0;
          else col = (ux * -0.5 + uy * -0.5 > 0.2) ? C.J4 : C.J3;
        } else if (d > 0.22) {
          col = (rayVal(ang) > 0.55) ? C.C1 : C.C0;
        } else {
          col = C.C2;
        }
        px(cx + dx, cy + dy, col);
      }
    }
    const seedCount = 10;
    for (let i = 0; i < seedCount; i++) {
      const a = i / seedCount * Math.PI * 2 + 0.15;
      const sx = Math.cos(a) * rx * 0.50;
      const sy = Math.sin(a) * ry * 0.50;
      const px0 = cx + sx * ca - sy * sa;
      const py0 = cy + sx * sa + sy * ca;
      px(px0, py0, C.S0);
    }
  }
  function rayVal(a) { return Math.cos(a * 10) * 0.5 + 0.5; }

  function drawMintLeaf(x0, y0, angle, len, wid, sway) {
    part(() => {
      const a = angle + sway;
      const ca = Math.cos(a), sa = Math.sin(a);
      const pxn = -sa, pyn = ca;
      for (let t = 0; t <= len; t += 0.5) {
        const u = t / len;
        const prof = Math.sin(Math.pow(u, 0.75) * Math.PI) * wid;
        const tooth = (u > 0.15 && u < 0.92) ? (Math.sin(u * 26) > 0.35 ? 0.9 : 0) : 0;
        const w = prof + tooth;
        for (let s = -w; s <= w; s += 0.6) {
          const lx = x0 + ca * t + pxn * s;
          const ly = y0 + sa * t + pyn * s;
          let col = C.M2;
          if (Math.abs(s) < 0.55 && u < 0.85) col = C.M4;
          else if (s < -w * 0.25) col = C.M3;
          else if (s > w * 0.45) col = C.M1;
          else if (u > 0.72) col = C.M3;
          px(lx, ly, col);
        }
      }
    }, C.M0);
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }
  function drawIceCube(cx, cy, sz, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pts = [
      [-sz, -sz], [sz, -sz], [sz, sz], [-sz, sz]
    ].map(([u, v]) => [cx + u * ca - v * sa, cy + u * sa + v * ca]);
    part(() => {
      poly(pts, (x, y) => {
        const dy = y - cy, dx = x - cx;
        if (dx + dy < -sz * 0.65) return C.I3;
        if (dx + dy < 0.5) return C.I2;
        if (dx + dy < sz * 0.8) return C.I1;
        return C.I0;
      });
      line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], C.I3);
      line(pts[0][0], pts[0][1], pts[3][0], pts[3][1], C.I2);
    }, C.G1);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 0.08;
    const bob1 = Math.sin(ph) * 1.3;
    const bob2 = Math.sin(ph + 2.1) * 1.1;
    const bob3 = Math.cos(ph + 0.8) * 1.0;

    // Back mint sprig behind right rim
    drawMintLeaf(42, 18, -1.10, 11, 3.8, sway);
    drawMintLeaf(44, 20, -0.45, 12, 3.7, -sway * 0.8);
    drawMintLeaf(40, 19, -2.05, 8, 3.0, sway * 0.6);

    // Glass outer back rim
    part(() => {
      oval(33, 17, 14, 3.8, C.G2);
      oval(33, 17.5, 12.6, 2.8, C.G3);
      // Tall cylindrical body
      poly([[19, 17], [47, 17], [45, 55], [21, 55]], (x, y) => {
        const t = (x - 19) / 28;
        if (t < 0.11) return C.G3;
        if (t < 0.22) return C.G2;
        if (t > 0.88) return C.G1;
        if (t > 0.78) return C.G2;
        return C.G3;
      });
      // Thick glass base
      oval(33, 55, 12.4, 3.8, C.G1);
      oval(33, 54, 11.8, 3.0, C.G2);
      oval(33, 53.3, 10.2, 2.1, C.G4);
    }, C.K);

    // Vivid kiwi juice interior
    const topY = 23;
    poly([[21, topY], [45, topY], [43.5, 51.5], [22.5, 51.5]], (x, y) => {
      const rx = 21 + (y - topY) * (1.5 / 28.5);
      const rw = 24 - (y - topY) * (3 / 28.5);
      const u = (x - rx) / rw;
      const v = (y - topY) / 28.5;
      const idx = Math.floor(((1 - v) * 0.55 + (1 - Math.abs(u - 0.35)) * 0.45) * 4.5);
      return JR[Math.max(0, Math.min(4, idx))];
    });
    // Back meniscus wave
    for (let x = 21; x <= 45; x++) {
      const waveY = topY + Math.sin((x - 21) * 0.25 + ph) * 0.9;
      px(x, waveY, C.J4);
      px(x, waveY + 1, C.J3);
    }

    // Floating ice cube left-back
    drawIceCube(26.5, 28 + bob1, 4.2, -0.22 + Math.sin(ph) * 0.06);
    // Floating ice cube right-mid
    drawIceCube(38.5, 33 + bob2, 4.0, 0.28 + Math.cos(ph) * 0.05);

    // Tilted kiwi slice near top surface
    drawKiwiSlice(37, 25 + bob3 * 0.7, 6.8, 3.6, -0.25);

    // Prominent round kiwi slice pressed against glass front-left
    drawKiwiSlice(29.5, 42 + bob1 * 0.5, 8.2, 8.4, 0.12);

    // Floating kiwi seeds bobbing gently in juice
    const seeds = [
      [25.5, 32, 0.0], [34, 35, 1.3], [40.5, 40, 2.4], [37.5, 48, 3.6],
      [25, 49.5, 4.5], [33, 49, 5.1], [40.5, 28, 0.8], [31, 30, 2.9],
      [35, 39, 1.9], [28.5, 34, 4.0]
    ];
    for (const [sx, sy, sp] of seeds) {
      const dy = Math.sin(ph + sp) * 1.3;
      const dx = Math.cos(ph + sp) * 0.4;
      px(sx + dx, sy + dy, C.S0);
    }

    // Rising fizz bubbles
    for (let i = 0; i < 6; i++) {
      const u = ((f / 48) + i * 0.17) % 1;
      const bx = 24 + ((i * 7) % 19) + Math.sin(u * Math.PI * 2 + i) * 0.8;
      const by = 50 - u * 25;
      if (by > 24 && by < 50) {
        px(bx, by, u > 0.75 ? C.W : C.B0);
        if (i % 2 === 0 && u < 0.7) px(bx + 1, by + 1, C.J4);
      }
    }

    // Liquid top ellipse surface shine
    oval(33, topY + 0.5, 12.2, 2.5, (x, y) => {
      const d = ((x - 33) / 12.2) ** 2 + ((y - topY - 0.5) / 2.5) ** 2;
      if (d > 1) return 0;
      return (y < topY + 0.8) ? C.J4 : C.J3;
    });
    // Tiny front mint leaf curling over rim
    drawMintLeaf(42.5, 19.5, 0.25, 8.2, 2.8, sway * 0.9);
    // Keep glass side walls crisp over juice edges
    for (let y = 17; y <= 54; y++) {
      const t = (y - 17) / 37;
      const xl = Math.round(19 + t * 2);
      const xr = Math.round(47 - t * 2);
      px(xl, y, C.K);
      px(xl + 1, y, C.G3);
      px(xl + 2, y, y > 23 ? C.J4 : C.G4);
      px(xr, y, C.K);
      px(xr - 1, y, C.G1);
      px(xr - 2, y, y > 23 ? C.J1 : C.G2);
    }
    // Thick glass bottom cushion tint
    oval(33, 53.6, 11.4, 2.2, C.G2);
    oval(33, 54.2, 9.8, 1.6, C.G4);
    for (let x = 23; x <= 43; x++) {
      px(x, 52, C.J1);
    }
    // Top rim glass ring highlight
    for (let a = -Math.PI; a <= Math.PI; a += 0.08) {
      const rx = 33 + Math.cos(a) * 13.5;
      const ry = 17 + Math.sin(a) * 3.4;
      px(rx, ry, Math.sin(a) > 0 ? C.G4 : C.G2);
      px(rx, ry + 1, Math.sin(a) > 0 ? C.G2 : 0);
    }

    // Sweeping specular streak on glass front
    const scanY = 20 + ((f * 1.1) % 30);
    for (let y = 20; y <= 50; y++) {
      const dist = Math.abs(y - scanY);
      if (dist < 4.5) {
        const hx = Math.round(23.5 + (y - 20) * 0.06);
        px(hx, y, C.W);
        px(hx + 1, y, C.G4);
      } else {
        const hx = Math.round(23 + (y - 20) * 0.05);
        if (y % 7 !== 0) px(hx, y, C.G4);
      }
    }
    // Secondary crisp right-side glass glint
    for (let y = 28; y <= 45; y++) {
      if (y !== 36 && y !== 37) px(Math.round(43 - (y - 20) * 0.05), y, C.G3);
    }

    // Cute twinkling glints
    const t1 = (f + 4) % 48;
    if (t1 < 10) star(21, 20, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][t1], C.B0);
    const t2 = (f + 26) % 48;
    if (t2 < 10) star(43, 35, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][t2], C.J4);
    const t3 = (f + 38) % 48;
    if (t3 < 8) star(27, 45, [0, 1, 2, 2, 1, 1, 0, 0][t3], C.W);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    // Final outer dark contour safety pass on remaining naked outer pixels
    out.set(buf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) out[i] = C.K;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kiwi_mint_agua_glass_16bit;
},
function(){
const electric_bean_roaster_16bit = (() => {
  // 卓上の小型電動コーヒー焙煎機 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    M0: "#1c1926", M1: "#332e42", M2: "#504a66", M3: "#776f8f", M4: "#a59ec0",
    S0: "#3d4657", S1: "#6a758a", S2: "#a2aec2", S3: "#dae3f0",
    C0: "#4f210e", C1: "#8a3e18", C2: "#c76826", C3: "#eda145", C4: "#ffda82",
    G0: "#4c728a", G1: "#82b4cf", G2: "#bfe8f7", G3: "#f2fcff",
    B0: "#2b130a", B1: "#542712", B2: "#824120", B3: "#b36232", B4: "#d48a54",
    H0: "#c43f10", H1: "#f57d22", H2: "#ffd15c",
    R0: "#ff3b52", R1: "#ff9aa6",
    E0: "#857aa0", E1: "#dfd9ed", E2: "#faf7ff",
    W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = (dx * ca + dy * sa) / (rx + 0.2);
        const v = (-dx * sa + dy * ca) / (ry + 0.2);
        if (u * u + v * v <= 1) px(cx + dx, cy + dy, c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = C.K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 1), y0 = Math.max(3, by0 - 1);
    const x1 = Math.min(N - 4, bx1 + 1), y1 = Math.min(N - 4, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function drawBean(bx, by, rot, tone) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const u = (dx * ca + dy * sa) / 2.6;
        const v = (-dx * sa + dy * ca) / 1.9;
        if (u * u + v * v > 1) continue;
        let col = tone === 0 ? C.B2 : C.B3;
        if (Math.abs(v) < 0.25 && Math.abs(u) < 0.72) col = C.B0;
        else if (u * -0.5 + v * -0.5 > 0.35) col = C.B4;
        else if (u * 0.5 + v * 0.5 > 0.45) col = C.B1;
        px(bx + dx, by + dy, col);
      }
    }
  }

  // Drum geometry: tilted cylinder from (19, 36) to (46, 22)
  const X0 = 19, Y0 = 37, X1 = 46, Y1 = 23;
  const DX = X1 - X0, DY = Y1 - Y0;
  const LEN = Math.hypot(DX, DY);
  const UX = DX / LEN, UY = DY / LEN; // axis along drum
  const NX = -UY, NY = UX;            // upward-left perpendicular? Let's check: UX>0, UY<0 => -UY>0, UX>0 (down-right)
  // So up-left normal is (-NX, -NY) = (UY, -UX) = (-0.46, -0.89)
  const UPX = UY, UPY = -UX;
  const RAD = 11.5;

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const drumAng = ph * 2; // 2 smooth rotations per 48f loop
    const glow = Math.sin(ph * 2) * 0.5 + 0.5;

    // Back feet
    part(() => {
      rect(14, 57, 7, 3, C.M0);
      rect(47, 57, 7, 3, C.M0);
    }, C.K);

    // Main roaster body base
    part(() => {
      poly([[11, 44], [57, 44], [59, 57], [9, 57]], (x, y) => {
        if (y === 44) return C.M4;
        if (y === 45) return C.M3;
        if (y < 49) return C.M2;
        if (y < 54) return C.M1;
        return C.M0;
      });
      // Brushed metal side trim strip
      rect(10, 48, 48, 2, C.S2);
      rect(10, 50, 48, 1, C.S0);
      // Chaff drawer front plate
      rect(15, 51, 20, 5, C.M2);
      rect(16, 52, 18, 3, C.M0);
      rect(22, 53, 6, 1, C.S2);
      // Control knob on right
      oval(48, 53, 3.2, 3.2, C.C2);
      oval(47.5, 52.5, 2.2, 2.2, C.C3);
      px(48 + Math.round(Math.cos(ph) * 1.4), 53 + Math.round(Math.sin(ph) * 1.4), C.C4);
      // Power LED & amber heat LED
      px(40, 52, glow > 0.3 ? C.R0 : C.C0);
      px(40, 51, glow > 0.6 ? C.R1 : C.R0);
      px(43, 52, C.H1);
    }, C.K);

    // Rear angled support pedestal & motor tower on left
    part(() => {
      poly([[11, 32], [20, 29], [23, 45], [12, 45]], (x, y) => {
        const u = (x - 11) / 12;
        if (u < 0.22) return C.M3;
        if (u < 0.55) return C.M2;
        return C.M1;
      });
      rect(12, 34, 4, 1, C.M0);
      rect(12, 37, 4, 1, C.M0);
      rect(12, 40, 4, 1, C.M0);
    }, C.K);

    // Right bracket holding upper-right bearing
    part(() => {
      poly([[45, 28], [52, 26], [54, 45], [47, 45]], (x, y) => {
        return x < 49 ? C.S2 : C.S1;
      });
      rect(48, 29, 3, 2, C.S3);
    }, C.K);

    // Subtle orange halogen glow cradle beneath drum
    oval(32, 43, 12, 2.4, glow > 0.5 ? C.H1 : C.H0);
    oval(32, 43, 8, 1.4, C.H2);

    // Back dark glass interior cavity
    part(() => {
      const p0 = [X0 + UPX * RAD, Y0 + UPY * RAD];
      const p1 = [X1 + UPX * RAD, Y1 + UPY * RAD];
      const p2 = [X1 - UPX * RAD, Y1 - UPY * RAD];
      const p3 = [X0 - UPX * RAD, Y0 - UPY * RAD];
      poly([p0, p1, p2, p3], (x, y) => {
        const cx = (X0 + X1) * 0.5, cy = (Y0 + Y1) * 0.5;
        const proj = (x - cx) * UPX + (y - cy) * UPY;
        if (proj < -RAD * 0.5) return C.H0;
        if (proj < -RAD * 0.15) return C.C0;
        if (proj < RAD * 0.45) return C.G0;
        return C.G1;
      });
    }, C.K);

    // Rear copper cap (left end)
    part(() => {
      oval(X0, Y0, 4.5, RAD + 0.5, (x, y) => {
        const dy = (y - Y0) / RAD;
        if (dy < -0.45) return C.C4;
        if (dy < 0.05) return C.C3;
        if (dy < 0.55) return C.C2;
        return C.C1;
      }, Math.atan2(DY, DX));
    }, C.K);

    // Rotating internal metal agitator vanes (back half)
    for (let k = 0; k < 3; k++) {
      const a = drumAng + k * Math.PI * 2 / 3;
      if (Math.sin(a) < 0) {
        const off = Math.cos(a) * (RAD - 2.2);
        line(
          X0 + 2 * UX + UPX * off, Y0 + 2 * UY + UPY * off,
          X1 - 2 * UX + UPX * off, Y1 - 2 * UY + UPY * off,
          C.C1
        );
      }
    }

    // Tumbling coffee beans inside the tilted drum!
    const beanCount = 13;
    for (let i = 0; i < beanCount; i++) {
      const tPos = 0.14 + (i % 5) * 0.17 + Math.sin(ph + i * 1.7) * 0.05;
      const bouncePhase = (drumAng + i * 1.13) % (Math.PI * 2);
      const lift = Math.max(0, Math.sin(bouncePhase)) * (i % 2 === 0 ? 7.5 : 5.2);
      const side = Math.cos(bouncePhase * 0.5) * 2.5 - 3.5;
      const rOff = Math.max(-RAD + 3.2, Math.min(RAD - 4.0, side + lift * 0.9 - 3));
      const bx = X0 + DX * tPos + UPX * rOff;
      const by = Y0 + DY * tPos + UPY * rOff;
      drawBean(bx, by, bouncePhase + i, i % 2);
    }

    // Rotating internal metal agitator vanes (front half)
    for (let k = 0; k < 3; k++) {
      const a = drumAng + k * Math.PI * 2 / 3;
      if (Math.sin(a) >= 0) {
        const off = Math.cos(a) * (RAD - 2.0);
        line(
          X0 + 2 * UX + UPX * off, Y0 + 2 * UY + UPY * off,
          X1 - 2 * UX + UPX * off, Y1 - 2 * UY + UPY * off,
          C.S2
        );
      }
    }

    // Glass tube specular highlights and rim lines
    for (let s = 2; s < LEN - 2; s += 1) {
      const gx = X0 + UX * s, gy = Y0 + UY * s;
      px(gx + UPX * (RAD - 2.1), gy + UPY * (RAD - 2.1), C.G3);
      px(gx + UPX * (RAD - 3.6), gy + UPY * (RAD - 3.6), s % 6 < 4 ? C.G2 : C.G3);
      px(gx - UPX * (RAD - 1.8), gy - UPY * (RAD - 1.8), C.H2);
      px(gx + UPX * (RAD + 0.2), gy + UPY * (RAD + 0.2), C.K);
      px(gx - UPX * (RAD + 0.2), gy - UPY * (RAD + 0.2), C.K);
    }
    // Sweeping white glass glare glint across drum
    const gl = (f * 0.8) % LEN;
    for (let r = -RAD + 3; r <= RAD - 2; r += 1) {
      if (gl + r * 0.2 > 2 && gl + r * 0.2 < LEN - 2) {
        px(X0 + UX * (gl + r * 0.2) + UPX * r, Y0 + UY * (gl + r * 0.2) + UPY * r, r > 2 ? C.W : C.G2);
      }
    }

    // Front copper end-cap & chimney exhaust vent (right end)
    part(() => {
      oval(X1, Y1, 5.2, RAD + 0.8, (x, y) => {
        const dy = (y - Y1) / RAD;
        if (dy < -0.5) return C.C4;
        if (dy < 0.05) return C.C3;
        if (dy < 0.55) return C.C2;
        return C.C0;
      }, Math.atan2(DY, DX));
      // Vent hub center
      oval(X1 + 1.2, Y1 - 0.5, 2.4, 4.4, C.S0, Math.atan2(DY, DX));
      oval(X1 + 1.8, Y1 - 0.7, 1.4, 2.8, C.S2, Math.atan2(DY, DX));
      // Top little exhaust chimney nozzle
      poly([[42, 14], [47, 13], [48, 18], [43, 19]], (x, y) => x < 45 ? C.C3 : C.C1);
      rect(42, 12, 6, 2, C.S2);
    }, C.K);

    // Rising thin aromatic roast smoke wisps from chimney (outlined in lavender-slate!)
    for (let s = 0; s < 3; s++) {
      const u = ((f / 48) * 2 + s * 0.33) % 1;
      const wy = 11.2 - u * 6.5;
      const wx = 44.5 + Math.sin(u * Math.PI * 2.5 + s * 1.9) * (1.2 + u * 2.4) + u * 1.8;
      if (wy >= 4.5 && wy <= 11.5) {
        const rad = u < 0.35 ? 1.1 : (u < 0.72 ? 1.5 : 0.9);
        part(() => oval(wx, wy, rad, rad, u > 0.55 ? C.E1 : C.E2), C.E0);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    out.set(buf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) out[i] = C.K;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_bean_roaster_16bit;
},
function(){
const clover_meadow_windmill_16bit = (() => {
  // 白い雲とシロツメクサの大草原 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    F0: "#e8dec8", F1: "#b8aa90",
    S0: "#2874cc", S1: "#4296e8", S2: "#6abef5", S3: "#a1deff", S4: "#d6f2ff",
    C0: "#7a98d4", C1: "#adc6ed", C2: "#dceaff", C3: "#ffffff",
    H0: "#2d783d", H1: "#4ca64a", H2: "#78cc54",
    G0: "#174727", G1: "#256e2d", G2: "#3f9c34", G3: "#6ec940", G4: "#a8e858", G5: "#daf788",
    W0: "#b8cceb", W1: "#edf4ff", W2: "#ffffff",
    T0: "#9c2f2f", T1: "#d4513d",
    B0: "#5e3d28", B1: "#a1724a", B2: "#f5e7cf",
    Y0: "#ffe46e"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return BAYER[(y & 3) * 4 + (x & 3)] / 16; }

  // Rounded vignette bounds: x in [6..61] (56px = 82%), y in [7..60] (54px = 79%)
  const X0 = 6, Y0 = 7, X1 = 61, Y1 = 60, R = 9;
  const mask = new Uint8Array(N * N);
  const border = new Uint8Array(N * N);
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      let dx = 0, dy = 0;
      if (x < X0 + R) dx = (X0 + R) - x;
      else if (x > X1 - R) dx = x - (X1 - R);
      if (y < Y0 + R) dy = (Y0 + R) - y;
      else if (y > Y1 - R) dy = y - (Y1 - R);
      const dist = Math.hypot(dx, dy);
      if (dist <= R + 0.1) {
        mask[y * N + x] = 1;
        if (dist > R - 1.1 || x === X0 || x === X1 || y === Y0 || y === Y1) {
          border[y * N + x] = 1;
        }
      }
    }
  }
  function setPx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return;
    if (!mask[y * N + x]) return;
    out[y * N + x] = c;
  }

  // Deterministic clover tufts scattered naturally across meadow
  const clovers = [];
  for (let i = 0; i < 48; i++) {
    const u = 8 + ((i * 29 + (i * i * 7)) % 51);
    const v = 40.5 + (i % 6) * 3.0 + ((i * 13) % 5) * 0.42;
    if (v <= 58.5) clovers.push({ x: u, y: v, big: v > 49.5 && i % 2 === 0 ? 1 : 0, p: i * 0.71 });
  }
  const skyRamp = [C.S0, C.S1, C.S2, C.S3, C.S4];

  function drawCloudPuff(cx, cy, r, sunShift) {
    for (let dy = -Math.ceil(r + 1); dy <= Math.ceil(r + 1); dy++) {
      for (let dx = -Math.ceil(r + 1); dx <= Math.ceil(r + 1); dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const ny = dy / r, nx = dx / r;
        let col = C.C2;
        if (ny + sunShift * 0.1 > 0.42 || (ny > 0.15 && nx > 0.25)) col = C.C0;
        else if (ny > 0.10 || nx > 0.35) col = C.C1;
        else if (ny < -0.18 || nx < -0.25) col = C.C3;
        setPx(cx + dx, cy + dy, col);
      }
    }
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const windPos = ((f / 48) * 76) - 10; // sweeps left to right smoothly

    // Sky gradient with crisp 16-bit Bayer dithering
    for (let y = Y0; y <= 38; y++) {
      const t = (y - Y0) / 31;
      for (let x = X0; x <= X1; x++) {
        if (!mask[y * N + x]) continue;
        const idx = Math.floor(t * 4.2 + dither(x, y) * 0.7 - 0.15);
        out[y * N + x] = skyRamp[Math.max(0, Math.min(4, idx))];
      }
    }

    // Distant cumulonimbus cloud (gently breathing and drifting slightly)
    const cx = 31 + Math.sin(ph) * 1.4;
    const cy = 24 + Math.cos(ph) * 0.4;
    const puffs = [
      [-15, 6, 6.2], [-8, 5, 7.2], [0, 5, 8.2], [8, 5, 7.5], [16, 6, 6.2],
      [-11, -1, 6.8], [-3, -3, 8.4], [5, -1, 7.8], [12, 1, 6.2],
      [-2, -9, 6.8], [3, -6, 6.2]
    ];
    // Flat cloud underside shadow first
    for (let x = cx - 21; x <= cx + 21; x++) {
      for (let y = cy + 6; y <= cy + 10; y++) {
        if (Math.abs(x - cx) < 20) setPx(x, y, y > cy + 8 ? C.C0 : C.C1);
      }
    }
    for (const [ox, oy, r] of puffs) {
      drawCloudPuff(cx + ox, cy + oy, r, 0.2);
    }

    // Little puffy companion cloud drifting on right
    const c2x = 50 + Math.sin(ph + 1.5) * 1.2;
    drawCloudPuff(c2x - 3, 18, 3.3, 0.1);
    drawCloudPuff(c2x + 1, 17, 4.0, 0.1);
    drawCloudPuff(c2x + 5, 19, 2.8, 0.1);

    // Distant rolling green hill
    for (let x = X0; x <= X1; x++) {
      const hy = 35 - Math.sin((x - 10) * 0.095) * 3.8 - Math.cos(x * 0.16) * 1.2;
      for (let y = Math.floor(hy); y <= 41; y++) {
        let col = C.H1;
        if (y - hy < 1.3) col = C.H2;
        else if (y > 38) col = C.H0;
        setPx(x, y, col);
      }
    }

    // Charming tiny windmill on the distant right hill (honors key name!)
    const wx = 47, wy = 31;
    // Tower shadow outline + warm cream plaster walls
    for (let j = 0; j < 7; j++) {
      const hw = j < 3 ? 2 : 3;
      setPx(wx - hw - 1, wy + j, C.B0);
      setPx(wx + hw + 1, wy + j, C.B0);
      for (let i = -hw; i <= hw; i++) {
        setPx(wx + i, wy + j, i < 0 ? C.B2 : (i === 0 ? C.F0 : C.F1));
      }
    }
    // Red gable dome cap roof
    for (let i = -2; i <= 2; i++) setPx(wx + i, wy - 1, C.T1);
    for (let i = -1; i <= 1; i++) setPx(wx + i, wy - 2, C.T0);
    setPx(wx, wy - 3, C.T0);
    setPx(wx, wy + 4, C.B0); // tiny door
    setPx(wx, wy + 5, C.B0);
    // Turning 4 crisp framed wooden windmill sails
    const sailAng = ph * 2;
    for (let k = 0; k < 4; k++) {
      const a = sailAng + k * Math.PI / 2;
      for (let r = 1; r <= 6; r++) {
        const sx = wx + Math.cos(a) * r;
        const sy = wy + Math.sin(a) * r;
        setPx(sx, sy, C.B0);
        if (r >= 2 && r <= 5) {
          setPx(sx + Math.sin(a) * 1.1, sy - Math.cos(a) * 1.1, C.C3);
          setPx(sx + Math.sin(a) * 1.8, sy - Math.cos(a) * 1.8, C.B1);
        }
      }
    }
    setPx(wx, wy, C.T0);

    // Mid-foreground lush sweeping clover meadow with L->R wind wave!
    for (let x = X0; x <= X1; x++) {
      const baseH = 38.5 + Math.sin((x - 6) * 0.11 + 1.2) * 2.2;
      const distWind = Math.abs(((x - windPos + 76) % 76) - 38);
      const gust = Math.max(0, 1 - distWind / 12);
      for (let y = Math.floor(baseH); y <= Y1; y++) {
        if (!mask[y * N + x]) continue;
        const depth = (y - baseH) / (Y1 - baseH + 1);
        const wband = Math.sin((x - f * 1.6) * 0.22 + y * 0.18) * 0.5 + 0.5;
        let col = C.G2;
        if (depth < 0.16) col = gust > 0.3 ? C.G5 : C.G3;
        else if (wband > 0.68 && depth > 0.18 && depth < 0.78) col = C.G4;
        else if (depth > 0.78) col = (dither(x, y) > 0.4) ? C.G0 : C.G1;
        else if (depth < 0.45 && dither(x, y) > 0.55) col = C.G3;
        else if (depth > 0.5 && dither(x, y) > 0.55) col = C.G1;
        // Highlighted wave crest sweeping left to right
        if (gust > 0.55 && depth > 0.1 && depth < 0.82 && ((x + y) & 1) === 0) {
          col = C.G4;
        }
        out[y * N + x] = col;
      }
    }

    // Clover flower blossoms rippling left to right with wind!
    for (const cl of clovers) {
      const waveDist = cl.x - windPos;
      const waveBell = Math.exp(-(waveDist * waveDist) / 110);
      const bend = waveBell * 2.4 + Math.sin(ph + cl.p) * 0.5;
      const fx = cl.x + bend;
      const fy = cl.y + waveBell * 0.8;
      // tiny dark stem
      setPx(cl.x, cl.y + 1, C.G0);
      // flower head
      setPx(fx, fy + 1, C.W0);
      setPx(fx, fy, waveBell > 0.35 ? C.W2 : C.W1);
      if (cl.big) {
        setPx(fx - 1, fy, C.W1);
        setPx(fx + 1, fy, waveBell > 0.35 ? C.W2 : C.W0);
        setPx(fx, fy - 1, C.W2);
      } else if (waveBell > 0.45) {
        setPx(fx + 1, fy, C.W2);
      }
    }

    // Drifting white clover petals / sunlit wind streaks moving left -> right
    for (let i = 0; i < 6; i++) {
      const u = ((f / 48) + i * 0.17) % 1;
      const px0 = X0 + 2 + u * 52;
      const py0 = 33 + ((i * 7) % 21) + Math.sin(u * Math.PI * 4 + i) * 1.6;
      setPx(px0, py0, C.C3);
      if (i % 2 === 0) setPx(px0 - 1, py0, C.S4);
    }

    // Crisp vignette frame border + inner subtle sky/grass bevel
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        if (!mask[y * N + x]) continue;
        if (border[y * N + x]) {
          out[y * N + x] = C.K;
        }
      }
    }
    // Outer soft bevel ring (1px outside ink? Keep clean 1px ink outline + warm cream outer edge!)
    // Actually adding a subtle 1px cream/dark double badge frame makes it POP like an illustrated card!
    for (let y = Y0 - 1; y <= Y1 + 1; y++) {
      for (let x = X0 - 1; x <= X1 + 1; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if (mask[i - 1] || mask[i + 1] || mask[i - N] || mask[i + N]) {
          out[i] = C.K;
        }
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clover_meadow_windmill_16bit;
},
function(){
const whale_baleen_comb_16bit = (() => {
  // 櫛のように並ぶクジラのひげ 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    M0: "#121024", M1: "#201e3b",
    J0: "#131c36", J1: "#1f3057", J2: "#334d80", J3: "#5375ab", J4: "#87aad9", J5: "#c7dcf7",
    B0: "#594127", B1: "#8f6d43", B2: "#bfa06c", B3: "#e3cca0", B4: "#f7e8c6", B5: "#fff9e8",
    W0: "#50a8cf", W1: "#9ee2f7", W2: "#e8fbff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = C.K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(5, bx0 - 1), y0 = Math.max(5, by0 - 1);
    const x1 = Math.min(N - 6, bx1 + 1), y1 = Math.min(N - 6, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function jawY(x) {
    // Graceful arched upper jaw rim across x in [10..57]
    const u = (x - 33.5) / 23;
    return 21 + u * u * 9.5;
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;

    // Dark inner mouth cavity shadow behind baleen plates
    part(() => {
      for (let x = 11; x <= 56; x++) {
        const top = jawY(x) + 4;
        const u = (x - 33.5) / 22.5;
        const bot = top + Math.max(6, 22 * (1 - u * u * 0.65));
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          px(x, y, y < top + 7 ? C.M0 : C.M1);
        }
      }
    }, C.K);

    // Secondary dimmer back row of baleen plates for rich depth
    const backCount = 12;
    for (let i = 0; i < backCount; i++) {
      const u = (i + 0.5) / backCount;
      const bx = 13 + u * 41;
      const by = jawY(bx) + 6;
      const arch = Math.sin(u * Math.PI);
      const len = 12 + arch * 16;
      for (let t = 0; t <= len; t++) {
        const sway = Math.sin(ph - i * 0.5 - t * 0.14) * (t / len) * 2.0;
        const px0 = bx + sway;
        const py0 = by + t;
        px(px0, py0, t < len * 0.4 ? C.B0 : C.B1);
        if (t < len * 0.7) px(px0 + 1, py0, C.B0);
      }
    }

    // Main comb of 13 crisp cream baleen bristle plates swaying in current
    const count = 13;
    for (let i = 0; i < count; i++) {
      const u = i / (count - 1);
      const bx = 12 + u * 43;
      const by = jawY(bx) + 5;
      const arch = Math.sin(u * Math.PI);
      const len = 11 + arch * 20;
      part(() => {
        for (let t = 0; t <= len; t++) {
          const frac = t / len;
          const sway = Math.sin(ph - i * 0.48 - frac * 2.2) * (frac * frac) * 3.4 + frac * 1.2;
          const halfW = (1 - frac * 0.85) * 1.25 + 0.25;
          const cx = bx + sway;
          const cy = by + t;
          for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx++) {
            const x = cx + dx;
            let col = C.B3;
            if (frac < 0.12) col = C.B1;
            else if (dx < 0) col = frac > 0.65 ? C.B5 : C.B4;
            else if (dx > 0.4) col = C.B2;
            else if (frac > 0.75) col = C.B5;
            px(x, cy, col);
          }
          // Feathery silk-like bristle tufts flickering off the trailing right edge
          if (t > 5 && t < len - 1 && (t % 3 === 0)) {
            const fx = cx + halfW + 1 + Math.sin(ph - i * 0.5 - t * 0.2) * 0.8;
            px(fx, cy + 0.5, frac > 0.6 ? C.B5 : C.B4);
          }
        }
      }, C.B0);
    }

    // Thick curved deep-navy whale upper jaw gum edge overlapping plate roots
    part(() => {
      for (let x = 9; x <= 58; x++) {
        const u = (x - 33.5) / 24.5;
        if (Math.abs(u) > 1) continue;
        const top = jawY(x) - 5.2 - (1 - u * u) * 3.2;
        const bot = jawY(x) + 6.0 - u * u * 1.2;
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          const v = (y - top) / (bot - top);
          let col = C.J2;
          if (v < 0.18) col = C.J4;
          else if (v < 0.36) col = C.J3;
          else if (v > 0.80) col = C.J0;
          else if (v > 0.60) col = C.J1;
          px(x, y, col);
        }
      }
      // Wet glossy specular sheen ridge along upper jaw curve
      for (let x = 14; x <= 50; x++) {
        const u = (x - 33.5) / 24.5;
        const hy = jawY(x) - 3.2 - (1 - u * u) * 3.0;
        if (x < 39 && x % 9 !== 0) {
          px(x, hy, C.J5);
          if (x > 18 && x < 34) px(x, hy + 1, C.J4);
        }
      }
      // Tiny skin texture speckles & water glint dots
      px(18, 20, C.J0); px(25, 18, C.J1); px(45, 22, C.J1); px(50, 25, C.J0);
    }, C.K);

    // Subtle animated underwater current ribbons gliding across the baleen comb
    for (let k = 0; k < 3; k++) {
      const prog = ((f / 48) + k * 0.33) % 1;
      const sx = 11 + prog * 44;
      const syBase = 34 + k * 5.8;
      for (let d = 0; d < 7; d++) {
        const xx = sx + d;
        if (xx > 56 || xx < 11) continue;
        const yy = syBase + Math.sin(xx * 0.25 - ph) * 1.3;
        px(xx, yy, d > 2 && d < 5 ? C.W2 : C.W1);
      }
    }
    // Floating marine bubbles
    for (let i = 0; i < 4; i++) {
      const prog = ((f / 48) + i * 0.25) % 1;
      const bx = 14 + prog * 39;
      const by = 43 + Math.sin(prog * Math.PI * 2 + i * 1.5) * 5 - i * 2.0;
      if (by > 28 && by < 53) {
        px(bx, by, C.W2);
        px(bx + 1, by, C.W0);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    out.set(buf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) out[i] = C.K;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whale_baleen_comb_16bit;
},
function(){
const brass_hourglass_locket_16bit = (() => {
  // 砂が落ちる極小砂時計チャーム 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    B0: "#47280d", B1: "#7d4b18", B2: "#ba7f28", B3: "#e8b343", B4: "#ffea94", B5: "#fffbe0",
    G0: "#4b748f", G1: "#85bad6", G2: "#c2eaf7", G3: "#f2fcff",
    S0: "#784c0e", S1: "#b57b1b", S2: "#e3ae2d", S3: "#ffd859", S4: "#fff4a8",
    W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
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
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function part(fn, edge = C.K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(5, bx0 - 1), y0 = Math.max(5, by0 - 1);
    const x1 = Math.min(N - 6, bx1 + 1), y1 = Math.min(N - 6, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function bulbHalfWidth(y) {
    // Symmetric double round glass bulbs centered at x=34, waist at y=35
    const dy = y - 35;
    if (Math.abs(dy) > 15) return 0;
    const ad = Math.abs(dy);
    if (ad < 2.0) return 2.3;
    const t = (ad - 2.0) / 13.0;
    return 2.3 + Math.sin(t * Math.PI * 0.92) * 9.0 + Math.pow(t, 0.5) * 1.1;
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }
  function brassBar(x, y, w, h, shimmerY) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const u = i / (w - 1 || 1);
        let col = u < 0.25 ? C.B3 : (u < 0.55 ? C.B4 : (u < 0.8 ? C.B2 : C.B1));
        if (Math.abs(y + j - shimmerY) < 2.2) col = C.B5;
        px(x + i, y + j, col);
      }
    }
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const shimY = 14 + ((f * 1.2) % 42);

    // Top pendant jump ring & ornate bail (signals "locket / charm")
    part(() => {
      for (let a = 0; a < Math.PI * 2; a += 0.14) {
        const rx = 34 + Math.cos(a) * 4.2;
        const ry = 12.2 + Math.sin(a) * 3.4;
        oval(rx, ry, 1.0, 1.0, Math.sin(a) < 0 ? C.B4 : C.B2);
      }
      rect(31, 15, 6, 3, (x) => x < 34 ? C.B4 : C.B2);
    }, C.K);

    // Clear glass upper & lower bulbs
    part(() => {
      for (let y = 20; y <= 50; y++) {
        const hw = bulbHalfWidth(y);
        for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx++) {
          const u = dx / (hw || 1);
          let col = C.G2;
          if (Math.abs(u) > 0.82) col = u < 0 ? C.G3 : C.G0;
          else if (u < -0.35) col = C.G3;
          else if (u > 0.45) col = C.G1;
          px(34 + dx, y, col);
        }
      }
    }, C.K);

    // Upper bulb golden sand with subtle dimple funnel
    const breath = Math.sin(ph * 2) * 0.45;
    const sandTop = 26.5 + breath;
    for (let y = Math.ceil(sandTop); y <= 34; y++) {
      const hw = bulbHalfWidth(y) - 1.2;
      if (hw <= 0) continue;
      for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx++) {
        const dip = Math.max(0, 1.8 - Math.abs(dx) * 0.45);
        if (y < sandTop + dip) continue;
        const u = dx / (hw || 1);
        let col = C.S2;
        if (y < sandTop + dip + 1.4) col = C.S4;
        else if (u < -0.25) col = C.S3;
        else if (u > 0.4) col = C.S1;
        else if (y > 32) col = C.S1;
        px(34 + dx, y, col);
      }
    }

    // Continuous shimmering falling golden sand stream through neck
    for (let y = 33; y <= 44; y++) {
      const tick = (y + f) % 3;
      px(34, y, tick === 0 ? C.S4 : (tick === 1 ? C.S3 : C.S2));
      if (y === 35 || y === 36) px(34, y, C.S4);
    }
    const spark1 = ((f * 1.5) % 4);
    px(33, 43 - Math.floor(spark1 * 0.6), C.S4);
    px(35, 43 - Math.floor(((f + 2) * 1.2) % 3 * 0.7), C.S3);

    // Lower bulb settled golden sand mound
    for (let y = 43; y <= 49; y++) {
      const hw = bulbHalfWidth(y) - 1.2;
      const coneW = (y - 43) * 2.1 + 1.4;
      const span = Math.min(hw, coneW);
      for (let dx = -Math.floor(span); dx <= Math.floor(span); dx++) {
        const u = dx / (hw || 1);
        let col = C.S2;
        if (Math.abs(dx) >= coneW - 1.2 && dx <= 0) col = C.S4;
        else if (u < -0.25) col = C.S3;
        else if (u > 0.38 || y >= 48) col = C.S0;
        else if (u > 0.15) col = C.S1;
        px(34 + dx, y, col);
      }
    }

    // Crisp curved glass specular reflections across bulbs
    for (let y = 22; y <= 31; y++) {
      const hw = bulbHalfWidth(y);
      if (hw > 4) {
        px(34 - hw + 2.6, y, y < 27 ? C.G3 : C.G2);
        if (y >= 23 && y <= 26) px(34 - hw + 3.6, y, C.W);
      }
    }
    for (let y = 39; y <= 48; y++) {
      const hw = bulbHalfWidth(y);
      if (hw > 4) {
        px(34 - hw + 2.6, y, y < 44 ? C.W : C.G3);
        px(34 + hw - 2.3, y, C.G1);
      }
    }

    // Delicate brass collar ring around the narrow hourglass waist
    part(() => {
      rect(30, 34, 9, 2, (x) => x < 34 ? C.B4 : C.B2);
      px(31, 34, C.B5);
    }, C.K);

    // Outer turned brass frame pillars with decorative mid beads
    for (const px0 of [19, 45]) {
      part(() => {
        brassBar(px0, 20, 4, 30, shimY);
        oval(px0 + 1.5, 35, 2.8, 2.0, (x, y) => x < px0 + 2 ? C.B4 : C.B1);
        oval(px0 + 1.5, 23, 2.5, 1.3, C.B3);
        oval(px0 + 1.5, 47, 2.5, 1.3, C.B3);
      }, C.K);
    }

    // Ornate top & bottom domed brass end plates with tiny filigree knobs
    part(() => {
      oval(34, 18.5, 16.5, 2.6, (x, y) => y < 18.5 ? C.B4 : C.B2);
      rect(17, 18.5, 35, 3, (x, y) => {
        if (y === 18.5) return C.B4;
        if (x < 26) return C.B3;
        if (x > 43) return C.B1;
        return C.B2;
      });
      oval(17.5, 20, 1.9, 1.9, C.B3);
      oval(51.5, 20, 1.9, 1.9, C.B1);
    }, C.K);

    part(() => {
      rect(17, 49, 35, 3, (x, y) => {
        if (y === 49) return C.B4;
        if (x < 26) return C.B3;
        if (x > 43) return C.B1;
        return C.B2;
      });
      oval(34, 52.2, 16.5, 2.5, (x, y) => y < 52.2 ? C.B2 : C.B0);
      // Cute dangling drop finial bead at bottom
      oval(34, 55.8, 2.8, 2.8, (x, y) => (x < 34 && y < 56) ? C.B4 : C.B1);
      px(33, 54.5, C.B5);
    }, C.K);

    px(20, 26, C.B5); px(20, 27, C.B4);
    px(46, 41, C.B4);

    // Twinkling charm glints
    const t1 = f % 48;
    if (t1 < 10) star(21, 17, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][t1], C.B4);
    const t2 = (f + 22) % 48;
    if (t2 < 10) star(47, 32, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][t2], C.S4);
    const t3 = (f + 35) % 48;
    if (t3 < 8) star(28, 26, [0, 1, 2, 2, 1, 1, 0, 0][t3], C.W);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    out.set(buf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) out[i] = C.K;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_hourglass_locket_16bit;
},
function(){
const corduroy_pinafore_dress_16bit = (() => {
  // 前ポケットの茶色ジャンスカ 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    C0: "#472512", C1: "#703c1d", C2: "#9e5c2c", C3: "#c98342", C4: "#e8ab61", C5: "#fad896",
    W0: "#42220f", W1: "#7d4822", W2: "#bd7c42", W3: "#e8b474",
    S0: "#f2e1bf"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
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
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function part(fn, edge = C.K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 1), y0 = Math.max(3, by0 - 1);
    const x1 = Math.min(N - 4, bx1 + 1), y1 = Math.min(N - 4, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function drawButton(cx, cy, r = 2.0) {
    part(() => {
      oval(cx, cy, r, r, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (dx + dy < -0.6) return C.W3;
        if (dx + dy < 0.7) return C.W2;
        return C.W1;
      });
      px(cx - 0.5, cy, C.W0);
      px(cx + 0.7, cy, C.W0);
    }, C.W0);
  }
  function ribColor(u, shade, sheenShift) {
    // u is rib coordinate across fabric; shade is 0 (dark shadow) .. 1 (bright lit)
    const phase = ((u % 1) + 1) % 1;
    const valley = phase < 0.32;
    const crest = phase >= 0.42 && phase < 0.72;
    const hi = Math.abs(sheenShift) < 0.25;
    if (valley) return shade > 0.65 ? C.C1 : C.C0;
    if (crest) {
      if (hi && shade > 0.35) return C.C5;
      if (shade > 0.6) return C.C4;
      if (shade > 0.32) return C.C3;
      return C.C2;
    }
    return shade > 0.55 ? C.C3 : (shade > 0.28 ? C.C2 : C.C1);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 1.9;
    const bob = Math.sin(ph * 2) * 0.6;
    const sheenU = Math.sin(ph) * 0.55 - 0.1;

    // Back shoulder straps (peeking behind neckline in darker tone)
    part(() => {
      for (let t = 0; t <= 12; t++) {
        const u = t / 12;
        const lx = 26 - Math.sin(u * Math.PI) * 1.5 + sway * u * 0.6;
        const rx = 42 + Math.sin(u * Math.PI) * 1.5 + sway * u * 0.6;
        const yy = 10 + t;
        rect(lx, yy, 3, 1, C.C0);
        rect(rx - 2, yy, 3, 1, C.C0);
      }
    }, C.K);

    // Front gently swaying shoulder straps
    part(() => {
      for (let y = 9; y <= 23; y++) {
        const u = (23 - y) / 14;
        const sShift = sway * (0.35 + u * 0.65);
        // Left strap arches cleanly
        const lx = 24.5 + sShift - Math.sin(u * Math.PI * 0.85) * 1.6;
        for (let i = 0; i < 4; i++) {
          px(lx + i, y, ribColor(i / 2.2, 0.72 - i * 0.08, sheenU - (i - 1) * 0.2));
        }
        // Right strap
        const rx = 39.5 + sShift + Math.sin(u * Math.PI * 0.85) * 1.6;
        for (let i = 0; i < 4; i++) {
          px(rx + i, y, ribColor(i / 2.2, 0.52 - i * 0.08, sheenU - 0.15));
        }
        // Top shoulder arch curve connecting front & back
        if (y === 9) {
          rect(lx, y, 4, 2, C.C4);
          rect(rx, y, 4, 2, C.C3);
        }
      }
    }, C.K);

    // Front chest pinafore bib (curved bottom meeting waistband)
    part(() => {
      for (let y = 19; y <= 31; y++) {
        const v = (y - 19) / 12;
        const hw = 10.5 + v * 2.2;
        const cx = 34 + sway * (0.35 - v * 0.25);
        for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx++) {
          const u = dx / hw;
          const shade = 0.55 - u * 0.28 + (1 - v) * 0.14;
          let col = ribColor((dx + 15) / 2.5, shade, u - sheenU);
          if (y === 19 || y === 20) col = Math.abs(dx) % 3 === 0 ? C.S0 : C.C4; // top stitched seam
          if (Math.abs(dx) >= hw - 1.1) col = C.C1;
          px(cx + dx, y, col);
        }
      }
      // Subtle top stitched hem dash
      for (let x = -8; x <= 8; x += 3) px(34 + sway * 0.3 + x, 21, C.S0);
    }, C.K);

    // Fitted corduroy waistband
    part(() => {
      for (let y = 30; y <= 35; y++) {
        const cx = 34 + sway * 0.05;
        for (let dx = -13; dx <= 13; dx++) {
          const u = dx / 13;
          let col = ribColor((dx + 15) / 2.5, 0.50 - u * 0.26, u - sheenU);
          if (y === 30) col = C.C4;
          if (y === 35) col = C.C0;
          px(cx + dx, y, col);
        }
      }
    }, C.K);

    // Flared A-line corduroy skirt with fan-shaped vertical ribs & gentle pleat folds!
    part(() => {
      for (let y = 35; y <= 58; y++) {
        const v = (y - 35) / 23;
        const hw = 13 + Math.pow(v, 0.92) * 8.5;
        const cx = 34 - sway * v * 0.85;
        const hemWave = Math.sin(ph) * 0.8 * v;
        for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx++) {
          const u = dx / hw;
          // Scalloped soft fabric bottom hem curve
          const hemEdge = 57.5 - Math.cos(u * Math.PI * 3) * 0.8 + hemWave * u;
          if (y > hemEdge) continue;
          // Soft 3D pleat shading across A-line folds
          const fold = Math.sin(u * Math.PI * 2.5 + 0.6) * 0.22;
          const shade = 0.48 - u * 0.24 + fold + (1 - v) * 0.08;
          // Rib fan widens gracefully down the skirt!
          const ribCoord = (u * 10.5) + 12;
          let col = ribColor(ribCoord, shade, u - sheenU);
          if (y > hemEdge - 1.3) col = C.C0;
          else if (y > hemEdge - 2.3 && ((Math.round(dx) & 1) === 0)) col = C.S0;
          px(cx + dx, y, col);
        }
      }
    }, C.K);

    // Cute front left & right rounded corduroy patch pockets!
    for (const side of [-1, 1]) {
      const pcx = 34 + side * 8.8 - sway * 0.28;
      const pcy = 44.5 + bob * 0.4;
      part(() => {
        for (let dy = -5; dy <= 5.5; dy++) {
          let hw = 5.0;
          if (dy > 2.5) hw = Math.max(1.4, 5.0 - (dy - 2.5) * 1.15);
          for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx++) {
            const shade = side < 0 ? 0.72 : 0.54;
            let col = ribColor((dx + 8) / 2.3, shade - dy * 0.03, -sheenU * 0.3);
            if (dy === -5) col = C.C5;
            else if (dy === -4) col = (Math.round(dx) % 2 === 0) ? C.S0 : C.C4;
            else if (dy > 3.8 || dx > hw - 0.8) col = C.C1;
            px(pcx + dx, pcy + dy, col);
          }
        }
      }, C.C0);
      drawButton(pcx, pcy - 2.1, 1.3);
    }

    // Center placket seam with subtle stitching down front of skirt
    for (let y = 36; y <= 56; y++) {
      const v = (y - 35) / 23;
      const cx = 34 - sway * v * 0.85;
      px(cx - 1, y, C.C1);
      px(cx, y, C.C0);
      px(cx + 1, y, C.C3);
    }

    // Signature wooden buttons anchoring shoulder straps on bib!
    drawButton(25.5 + sway * 0.35, 22.5, 2.0);
    drawButton(42.5 + sway * 0.35, 22.5, 2.0);
    // Decorative wooden buttons down front placket
    drawButton(34 - sway * 0.08, 39.5, 1.5);
    drawButton(34 - sway * 0.35, 46.5, 1.5);
    drawButton(34 - sway * 0.62, 53.0, 1.5);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    out.set(buf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) out[i] = C.K;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return corduroy_pinafore_dress_16bit;
},
function(){
const celtic_harp_lap_16bit = (() => {
  // 膝に乗る小ぶりなケルトの竪琴 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W0: "#54222c", W1: "#853844", W2: "#b85a60", W3: "#df8a84", W4: "#f5b8ad", W5: "#ffe4db",
    G0: "#6e4211", G1: "#b5741d", G2: "#eba834", G3: "#ffda6b", G4: "#fff5b8",
    S0: "#829bb8", S1: "#b8d0e8", S2: "#e8f4ff",
    H: "#ffffff",
    A: "#ffeaa6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function thickLine(x0, y0, x1, y1, r0, r1, rampFn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      oval(cx, cy, r, r, (x, y) => rampFn(x, y, cx, cy, r, t));
    }
  }
  function part(fn, edge = C.K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 1), y0 = Math.max(3, by0 - 1);
    const x1 = Math.min(N - 4, bx1 + 1), y1 = Math.min(N - 4, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function woodShade(x, y, cx, cy, r) {
    const dx = (x - cx) / (r || 1), dy = (y - cy) / (r || 1);
    const l = -0.55 * dx - 0.55 * dy;
    if (l > 0.52) return C.W5;
    if (l > 0.22) return C.W4;
    if (l > -0.1) return C.W3;
    if (l > -0.45) return C.W2;
    return C.W1;
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, C.H);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.H;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  // Harp string anchor geometry: 10 diagonal strings from S-curve neck to diagonal soundbox!
  function neckPt(u) {
    // Sweeping Celtic S-curve from pillar top (17,13) to right soundbox crest (51,21)
    const x = 17 + u * 33;
    const y = 13 + Math.sin(u * Math.PI * 1.15) * 4.5 + u * 7.5 + (u > 0.5 ? -Math.sin((u - 0.5) * Math.PI) * 3.0 : 0);
    return [x, y];
  }
  function boxPt(u) {
    // From lower-left pedestal (20,53) rising diagonally up-right to (51,24)
    const x = 20 + u * 30.5;
    const y = 52.5 - u * 27.5;
    return [x, y];
  }

  function render(f) {
    const waveIdx = (f / 48) * 14 - 2; // sweeps smoothly past strings 0..9

    // 10 diagonal gold & silver strings vibrating sequentially left-to-right!
    for (let i = 0; i < 10; i++) {
      const u = i / 9;
      const [x0, y0] = neckPt(u);
      const [x1, y1] = boxPt(u);
      const dist = waveIdx - i;
      const active = (dist >= 0 && dist < 3.6);
      const vib = active ? Math.sin(dist * 7.5) * (1 - dist / 3.6) * 1.35 : 0;
      const isGold = (i % 2 === 0);
      const baseCol = isGold ? C.G2 : C.S0;
      const midCol = isGold ? C.G3 : C.S1;
      const brightCol = isGold ? C.G4 : C.S2;

      const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const env = Math.sin(t * Math.PI);
        const sx = x0 + (x1 - x0) * t + vib * env;
        const sy = y0 + (y1 - y0) * t;
        let col = t < 0.25 || t > 0.8 ? baseCol : midCol;
        if (active && dist < 2.2) {
          col = (dist < 1.0 && env > 0.45) ? C.H : brightCol;
        }
        px(sx, sy, col);
      }
      // Travelling golden note glint on plucked string
      if (active && dist < 2.4) {
        const gt = 0.25 + (dist / 2.4) * 0.55;
        const gx = x0 + (x1 - x0) * gt;
        const gy = y0 + (y1 - y0) * gt;
        star(gx, gy, dist < 0.8 ? 2 : 1, isGold ? C.G3 : C.S2);
      }
    }

    // Small pedestal feet at bottom left & mid-right base of soundbox
    part(() => {
      oval(18, 56.5, 6.2, 3.0, (x, y) => y < 56 ? C.W3 : C.W0);
      oval(28, 54.5, 5.2, 2.5, (x, y) => y < 54 ? C.W2 : C.W0);
    }, C.K);

    // Wide diagonal cherry-wood soundbox (right-lower backbone!)
    part(() => {
      thickLine(21, 55, 52, 23, 6.2, 3.8, woodShade);
      // Delicate inlaid gold rosette soundhole rings on soundboard
      for (const t of [0.24, 0.50, 0.74]) {
        const hx = 21 + 31 * t + 1.4;
        const hy = 55 - 32 * t + 1.4;
        oval(hx, hy, 1.8 - t * 0.6, 1.8 - t * 0.6, C.G3);
        px(hx, hy, C.W0);
      }
      // Crisp cherry-wood highlight edge along string rib
      for (let t = 0.08; t <= 0.92; t += 0.04) {
        const rx = 21 + 31 * t - 2.6;
        const ry = 55 - 32 * t - 2.6;
        px(rx, ry, C.W4);
      }
    }, C.K);

    // Graceful bowed left forepillar (cherry blossom pink wood)
    part(() => {
      let prev = null;
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const x = 16.5 - Math.sin(t * Math.PI) * 5.2;
        const y = 55 - t * 44;
        const r = 2.8 + Math.sin(t * Math.PI) * 0.8;
        oval(x, y, r, r, (px0, py0) => woodShade(px0, py0, x, y, r));
        prev = [x, y];
      }
      // Gold decorative collar bands on forepillar
      oval(14.0, 21, 3.4, 1.5, C.G2);
      oval(13.6, 20.6, 2.5, 0.8, C.G4);
      oval(13.8, 45, 3.4, 1.5, C.G2);
      oval(13.4, 44.6, 2.5, 0.8, C.G4);
      // Carved ornate finial top knob on pillar
      oval(16.8, 10.5, 3.8, 3.4, (x, y) => (x < 16 && y < 10) ? C.W5 : (y > 11.5 ? C.W1 : C.W3));
      px(15.5, 9, C.G4);
    }, C.K);

    // Graceful sweeping S-curved harmonic neck connecting pillar top to soundbox crest
    part(() => {
      for (let i = 0; i <= 28; i++) {
        const u = i / 28;
        const [x, y] = neckPt(u);
        const r = 3.1 - Math.abs(u - 0.5) * 0.7;
        oval(x, y - 0.8, r, r, (px0, py0) => woodShade(px0, py0, x, y - 0.8, r));
      }
      // Ornate gold knot boss at top right neck joint
      oval(52.5, 22.0, 3.6, 3.4, (x, y) => (x < 52 && y < 22) ? C.G4 : C.G1);
      // Tiny golden tuning pegs lining upper curve
      for (let i = 0; i < 10; i++) {
        const u = i / 9;
        const [tx, ty] = neckPt(u);
        px(tx, ty - 2.6, i % 2 === 0 ? C.G4 : C.G3);
        px(tx, ty - 1.6, C.G1);
      }
    }, C.K);

    // Subtle overall shimmer accent gliding across harp neck
    const sh = Math.floor((f / 48) * 10);
    const [sx, sy] = neckPt(sh / 9);
    px(sx, sy - 3, C.H);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    out.set(buf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) out[i] = C.K;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return celtic_harp_lap_16bit;
},
function(){
const brass_fireplace_screen_16bit = (() => {
  // 三つ折りの真鍮メッシュ暖炉衝立 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    B0: "#47270a", B1: "#854e16", B2: "#c78626", B3: "#edb845", B4: "#ffeb91", B5: "#fffbe0",
    M0: "#17121b", M1: "#2d2430", M2: "#4d3c47",
    F0: "#6e170a", F1: "#b83310", F2: "#ed6b1a", F3: "#ffa933", F4: "#ffe26e", F5: "#fff7c2"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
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
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function part(fn, edge = C.K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(5, bx0 - 1), y0 = Math.max(5, by0 - 1);
    const x1 = Math.min(N - 6, bx1 + 1), y1 = Math.min(N - 6, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function fireColor(x, y, ph) {
    // Organic flickering warm hearth light behind the three mesh panels!
    const dx = (x - 34) / 21;
    const dy = (y - 47) / 24;
    const wobble = Math.sin(x * 0.35 + ph * 2) * 0.14 + Math.cos(y * 0.25 - ph * 3) * 0.12 + Math.sin(ph) * 0.08;
    const tongue1 = Math.exp(-((x - 33 - Math.sin(ph * 2) * 2.5) ** 2) / 36) * Math.max(0, (y - 24) / 28);
    const tongue2 = Math.exp(-((x - 24 + Math.cos(ph * 2) * 2.0) ** 2) / 28) * Math.max(0, (y - 30) / 24);
    const tongue3 = Math.exp(-((x - 44 - Math.sin(ph * 3) * 2.0) ** 2) / 30) * Math.max(0, (y - 31) / 24);
    const heat = Math.max(0, 1.0 - (dx * dx * 0.78 + dy * dy * 0.66) + wobble + (tongue1 + tongue2 * 0.75 + tongue3 * 0.7) * 0.5);
    if (heat > 1.02) return C.F5;
    if (heat > 0.80) return C.F4;
    if (heat > 0.58) return C.F3;
    if (heat > 0.38) return C.F2;
    if (heat > 0.22) return C.F1;
    return C.F0;
  }

  function drawPanel(x0, x1, yTopFn, yBotFn, ph, isCenter) {
    const cx = (x0 + x1) * 0.5;
    // Outer brass frame silhouette
    part(() => {
      for (let x = x0; x <= x1; x++) {
        const yt = Math.round(yTopFn(x));
        const yb = Math.round(yBotFn(x));
        for (let y = yt; y <= yb; y++) {
          const isBorder = (x <= x0 + 1 || x >= x1 - 1 || y <= yt + 2 || y >= yb - 2);
          if (isBorder) {
            let col = C.B2;
            if (x <= x0 + 1 || y <= yt + 1) col = C.B3;
            if (x === x0 && y < yb - 4) col = C.B4;
            if (y === yt && x < cx + 2) col = C.B4;
            if (x >= x1 - 1 || y >= yb - 1) col = C.B1;
            if (y === yb) col = C.B0;
            // Warm hearth glow kiss along lower inner edge!
            if ((y === yb - 2 || x === x0 + 1 || x === x1 - 1) && y > 32 && Math.sin(ph * 2 + y * 0.2) > -0.2) {
              col = C.B4;
            }
            px(x, y, col);
          } else {
            // Fine black wire mesh screen with flickering orange firelight peeking through holes!
            const meshX = ((x - x0) % 2 === 0);
            const meshY = ((y - yt) % 2 === 0);
            if (meshX || meshY) {
              // Subtle fire glow warm bounce on dark wire crossing
              px(x, y, (meshX && meshY) ? C.M0 : C.M1);
            } else {
              px(x, y, fireColor(x, y, ph));
            }
          }
        }
      }
      // Decorative brass horizontal crossbar across lower third
      const midY = isCenter ? 46 : 47;
      for (let x = x0 + 2; x <= x1 - 2; x++) {
        px(x, midY, C.B3);
        px(x, midY + 1, C.B1);
      }
      // Tiny glowing embers floating gently behind the mesh!
      for (let e = 0; e < 3; e++) {
        const u = ((ph / (Math.PI * 2)) + e * 0.33 + (isCenter ? 0.1 : 0.4)) % 1;
        const ex = Math.round(x0 + 4 + ((e * 7 + (isCenter ? 5 : 2)) % Math.max(4, x1 - x0 - 7)));
        const ey = Math.round(yBotFn(ex) - 6 - u * (isCenter ? 26 : 20));
        if (ey > yTopFn(ex) + 4 && ex > x0 + 2 && ex < x1 - 2) {
          px(ex, ey, u > 0.7 ? C.F4 : C.F5);
        }
      }
      // Graceful arched filigree scroll ornament near top of panel
      if (isCenter) {
        const fy = Math.round(yTopFn(cx)) + 7;
        for (let a = -Math.PI; a <= 0; a += 0.2) {
          px(cx + Math.cos(a) * 6, fy + Math.sin(a) * 3.5, C.B3);
        }
        oval(cx, fy - 4.2, 1.5, 1.5, C.B4);
      }
    }, C.K);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;

    // Feet under corners & outer wing bottoms
    part(() => {
      oval(12, 56, 2.6, 1.8, C.B1);
      oval(56, 56, 2.6, 1.8, C.B1);
      oval(22, 54.5, 2.4, 1.6, C.B2);
      oval(46, 54.5, 2.4, 1.6, C.B2);
    }, C.K);

    // Side wing left (angled forward toward lower-left!)
    drawPanel(10, 22,
      (x) => 21 - Math.sin((x - 10) / 12 * Math.PI) * 3.0 - (x - 10) * 0.2,
      (x) => 56 - (x - 10) * 0.18,
      ph, false
    );
    // Side wing right (angled forward toward lower-right!)
    drawPanel(46, 58,
      (x) => 21 - Math.sin((x - 46) / 12 * Math.PI) * 3.0 - (58 - x) * 0.2,
      (x) => 53.8 + (x - 46) * 0.18,
      ph, false
    );
    // Tall arched center panel overlapping cleanly between wings
    drawPanel(22, 46,
      (x) => {
        const u = (x - 34) / 12;
        return 20.5 - Math.sqrt(Math.max(0, 1 - u * u)) * 6.0;
      },
      () => 53.8,
      ph, true
    );

    // Ornamental brass finial spire at top center arch
    part(() => {
      oval(34, 12.2, 2.3, 2.4, (x, y) => (x < 34 && y < 12) ? C.B5 : (y > 13 ? C.B1 : C.B3));
      rect(33, 14, 3, 2, C.B2);
    }, C.K);

    // Hinged brass barrel knuckles linking the three panels!
    for (const hx of [22, 46]) {
      for (const hy of [25, 38, 49]) {
        part(() => {
          rect(hx - 1, hy, 3, 4, (x, y) => x === hx - 1 ? C.B4 : (x === hx ? C.B2 : C.B0));
        }, C.K);
      }
    }
    // Corner top finial knobs on side wings
    part(() => {
      oval(11, 19.5, 1.6, 1.6, C.B4);
      oval(57, 19.5, 1.6, 1.6, C.B3);
    }, C.K);

    // Warm animated brass shimmer traveling along top center arch
    const sx = 25 + ((f / 48) * 18);
    const su = (sx - 34) / 12;
    const sy = 20.5 - Math.sqrt(Math.max(0, 1 - su * su)) * 6.0;
    px(sx, sy, C.B5);
    px(sx + 1, sy, C.B5);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    out.set(buf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) out[i] = C.K;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_fireplace_screen_16bit;
},
function(){
const cobbled_courtyard_drain_16bit = (() => {
  // 雨水が集まる石畳の中央排水枡 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    M0: "#24222f", M1: "#343547",
    S0: "#3e4254", S1: "#586078", S2: "#7985a1", S3: "#a4b3cf", S4: "#d4e2f7",
    T0: "#47434d", T1: "#686270", T2: "#8b8596", T3: "#b8b3c7",
    I0: "#0e0c14", I1: "#1c1c29", I2: "#333647", I3: "#565d75", I4: "#8792b0",
    W0: "#5caad1", W1: "#9ee2fa", W2: "#e8fbff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const CX = 34, CY = 35;
  const SY = 0.85; // gentle oval foreshortening so it reads as ground courtyard perspective

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  // Precompute 3 concentric radial rings of charming rounded cobbles!
  const stones = [];
  const rings = [
    { r: 12.6, count: 8, rx: 3.8, ry: 3.1, ph0: 0.1 },
    { r: 18.8, count: 12, rx: 3.7, ry: 3.0, ph0: 0.25 },
    { r: 24.4, count: 16, rx: 3.5, ry: 2.9, ph0: 0.05 }
  ];
  for (let ri = 0; ri < rings.length; ri++) {
    const rg = rings[ri];
    for (let i = 0; i < rg.count; i++) {
      const a = rg.ph0 + (i / rg.count) * Math.PI * 2;
      const jit = Math.sin(i * 4.1 + ri * 2.3) * 0.6;
      const rad = rg.r + jit;
      const sx = CX + Math.cos(a) * rad;
      const sy = CY + Math.sin(a) * rad * SY;
      const warm = ((i + ri) % 3 === 0);
      stones.push({
        x: sx, y: sy, rx: rg.rx + (i % 2) * 0.3, ry: rg.ry,
        ang: a, warm, sheenPhase: (i * 0.7 + ri * 1.1)
      });
    }
  }

  // Predefined raindrop impact spots scattered around the courtyard
  const drops = [
    { x: 20, y: 27, at: 0 },
    { x: 47, y: 31, at: 8 },
    { x: 28, y: 48, at: 16 },
    { x: 43, y: 45, at: 24 },
    { x: 22, y: 39, at: 32 },
    { x: 38, y: 20, at: 40 }
  ];

  function drawStone(st, sheenBoost) {
    const ca = Math.cos(st.ang), sa = Math.sin(st.ang);
    const rx = st.rx, ry = st.ry;
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = (dx * ca + (dy / SY) * sa) / rx;
        const v = (-dx * sa + (dy / SY) * ca) / ry;
        const d = u * u + v * v;
        if (d > 1.0) continue;
        // Rounded pillow stone normal shading from top-left wet sky light!
        const lx = -0.45 * (dx / rx) - 0.65 * (dy / ry);
        let col;
        if (st.warm) {
          col = d > 0.80 ? C.T0 : (lx > 0.42 ? C.T3 : (lx > -0.15 ? C.T2 : C.T1));
        } else {
          col = d > 0.80 ? C.S0 : (lx > 0.42 ? C.S3 : (lx > -0.15 ? C.S2 : C.S1));
        }
        // Soft glossy wet sheen only on selected glinting tops (avoid polka-dot look!)
        if (d < 0.30 && dy < -0.5 && dx < 0.0 && sheenBoost > 0.72) {
          col = C.S4;
        } else if (d < 0.25 && dy < -0.3 && dx < 0.2 && sheenBoost > 0.35) {
          col = st.warm ? C.T3 : C.S3;
        }
        px(st.x + dx, st.y + dy, col);
      }
    }
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;

    // Dark wet mortar courtyard ground bed beneath cobbles
    for (let y = 10; y <= 60; y++) {
      for (let x = 5; x <= 63; x++) {
        const dx = (x - CX) / 26.8;
        const dy = (y - CY) / (26.8 * SY);
        if (dx * dx + dy * dy <= 1.0) {
          buf[y * N + x] = ((x + y) % 5 === 0) ? C.M1 : C.M0;
        }
      }
    }

    // Draw concentric radial cobblestone rings
    for (const st of stones) {
      const boost = Math.sin(ph * 2 + st.sheenPhase) * 0.5 + 0.5;
      drawStone(st, boost);
    }

    // Animated rainwater trickle lines flowing radially inward along mortar grooves into drain!
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.2;
      const prog = ((f / 48) * 2 + i * 0.13) % 1;
      for (let s = 0; s < 5; s++) {
        const r = 24 - (prog * 15 + s * 1.1);
        if (r > 7.5 && r < 24.5) {
          const wx = CX + Math.cos(ang) * r;
          const wy = CY + Math.sin(ang) * r * SY;
          px(wx, wy, s === 0 ? C.W2 : (s < 3 ? C.W1 : C.W0));
        }
      }
    }

    // Recessed central black iron drain frame & slotted grate
    for (let y = CY - 8; y <= CY + 8; y++) {
      for (let x = CX - 9; x <= CX + 9; x++) {
        const dx = (x - CX) / 8.8;
        const dy = (y - CY) / (8.8 * SY);
        const d = dx * dx + dy * dy;
        if (d > 1.0) continue;
        if (d > 0.72) {
          // Damp iron outer bezel ring
          const lit = (dx + dy < -0.2);
          buf[y * N + x] = d > 0.9 ? C.I0 : (lit ? C.I4 : C.I2);
        } else {
          // Dark vertical drainage void with horizontal cast-iron grate bars
          const bar = Math.abs((y - CY) % 3) === 0;
          const centerCross = Math.abs(x - CX) <= 0.6;
          if (bar || centerCross) {
            buf[y * N + x] = (dx < 0.2 && dy < 0.2) ? C.I3 : C.I2;
          } else {
            buf[y * N + x] = C.I0;
          }
        }
      }
    }
    // Animated swirling glint inside drain slots showing water sucked down!
    const drainPh = (f % 12);
    for (let i = 0; i < 3; i++) {
      const a = (f / 48) * Math.PI * 4 + i * 2.1;
      const rr = Math.max(1.5, 5.2 - (drainPh / 12) * 3.8);
      px(CX + Math.cos(a) * rr, CY + Math.sin(a) * rr * SY, i === 0 ? C.W2 : C.W1);
    }

    // Falling raindrops & expanding splash ripple rings!
    for (const dr of drops) {
      const dt = (f - dr.at + 48) % 48;
      if (dt < 5) {
        // Raindrop streak falling diagonally from upper sky
        const sy = dr.y - (5 - dt) * 2.6;
        const sx = dr.x + (5 - dt) * 0.6;
        if (sy > 5) {
          px(sx, sy, C.W2);
          px(sx + 0.5, sy - 1.5, C.W1);
        }
      } else if (dt < 14) {
        // Crisp expanding circular water ripple on wet cobblestone!
        const r = (dt - 4) * 0.65;
        const col = dt < 8 ? C.W2 : (dt < 11 ? C.W1 : C.W0);
        const steps = Math.max(8, Math.ceil(r * 7));
        for (let k = 0; k < steps; k++) {
          const a = (k / steps) * Math.PI * 2;
          px(dr.x + Math.cos(a) * r, dr.y + Math.sin(a) * r * SY, col);
        }
        if (dt === 5 || dt === 6) {
          px(dr.x, dr.y - 1, C.W2);
          px(dr.x - 1, dr.y, C.W2);
          px(dr.x + 1, dr.y, C.W2);
        }
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    out.set(buf);
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) out[i] = C.K;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cobbled_courtyard_drain_16bit;
},
function(){
const steam_gear_puff_fx_16bit = (() => {
  // 蒸気が噴き出す歯車加速光 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    G0: "#5e2d0c", G1: "#9c5514", G2: "#d68c24", G3: "#f7c845", G4: "#fff4a8",
    P0: "#5a6280", // crisp slate-lavender outline so white steam pops on light backgrounds!
    P1: "#c2c9e6", P2: "#e4e8fa", P3: "#fbfcff",
    A0: "#ffe46b", A1: "#fff9cc", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const C = {};
  for (const k in PAL) {
    const n = parseInt(PAL[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }
  function part(fn, edge = C.K) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 1), y0 = Math.max(3, by0 - 1);
    const x1 = Math.min(N - 4, bx1 + 1), y1 = Math.min(N - 4, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N - 1, bx1) + 1);
    }
  }
  function drawPuff(cx, cy, r) {
    if (r < 0.7) return;
    part(() => {
      oval(cx, cy, r, r, (x, y) => {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        if (dx + dy > 0.65 || dy > 0.55) return C.P1;
        if (dx * -0.5 + dy * -0.6 > 0.15) return C.P3;
        return C.P2;
      });
      if (r >= 3.2) {
        oval(cx - r * 0.35, cy - r * 0.3, r * 0.45, r * 0.4, C.W);
      }
    }, C.P0);
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.W;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  // 8 puff emitters shooting outward around the spinning gear!
  const emitters = [
    { a: -Math.PI * 0.5, off: 0.00, maxR: 20.5, sz: 6.2 },
    { a: -Math.PI * 0.15, off: 0.12, maxR: 21.0, sz: 6.5 },
    { a: Math.PI * 0.20, off: 0.25, maxR: 20.0, sz: 5.8 },
    { a: Math.PI * 0.52, off: 0.38, maxR: 20.5, sz: 6.4 },
    { a: Math.PI * 0.85, off: 0.50, maxR: 21.0, sz: 6.2 },
    { a: -Math.PI * 0.82, off: 0.62, maxR: 20.5, sz: 6.5 },
    { a: Math.PI * 0.02, off: 0.75, maxR: 19.5, sz: 5.6 },
    { a: -Math.PI * 0.34, off: 0.88, maxR: 20.0, sz: 5.9 }
  ];

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const cx = 34, cy = 34;

    // Back golden speed-boost swirl arcs!
    for (let k = 0; k < 3; k++) {
      const a0 = ph * 2 + k * Math.PI * 2 / 3;
      for (let t = 0; t < 11; t++) {
        const a = a0 + t * 0.095;
        const rr = 16.5;
        px(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, t > 7 ? C.W : (t > 4 ? C.A1 : C.A0));
      }
    }

    // Back-layer steam puffs (earlier in burst cycle)
    for (const em of emitters) {
      const u = ((f / 48) * 2 + em.off) % 1;
      if (u >= 0.45) {
        const dist = 11.5 + u * (em.maxR - 11.5);
        const rx = cx + Math.cos(em.a + Math.sin(u * 4) * 0.06) * dist;
        const ry = cy + Math.sin(em.a + Math.sin(u * 4) * 0.06) * dist;
        if (u < 0.82) {
          const rad = em.sz * (1 - (u - 0.45) * 1.1);
          drawPuff(rx, ry, rad);
        } else {
          // Bursting/popping ring of tiny crisp steam flecks as puff disappears!
          const spread = (u - 0.82) * 18;
          for (let j = 0; j < 3; j++) {
            const ba = em.a + (j - 1) * 0.7;
            drawPuff(rx + Math.cos(ba) * spread, ry + Math.sin(ba) * spread, 1.3 - (u - 0.82) * 4);
          }
        }
      }
    }

    // Central spinning golden mechanical gear!
    const gearAng = ph * 2; // 2 clean rotations (8-tooth gear -> completely smooth seamless!)
    part(() => {
      for (let y = cy - 16; y <= cy + 16; y++) {
        for (let x = cx - 16; x <= cx + 16; x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.hypot(dx, dy);
          if (r < 3.6 || r > 14.8) continue;
          const a = Math.atan2(dy, dx) - gearAng;
          const sector = Math.cos(a * 8);
          const outer = sector > 0.2 ? 14.4 : (sector > -0.15 ? 12.2 : 10.4);
          if (r > outer) continue;

          // Rich beveled metallic gold shading from top-left!
          const lit = (-0.55 * dx - 0.65 * dy) / 14.5;
          let col = C.G2;
          if (r > outer - 1.4 && lit > -0.1) col = C.G4;
          else if (r > 8.2 && r < 9.9) col = lit > 0.1 ? C.G3 : C.G1;
          else if (r >= 5.6 && r <= 8.2) {
            col = lit > 0.2 ? C.G2 : C.G0;
          } else if (r < 5.6) {
            col = lit > 0 ? C.G4 : C.G2;
          } else {
            col = lit > 0.3 ? C.G4 : (lit > 0.0 ? C.G3 : (lit > -0.35 ? C.G2 : C.G1));
          }
          px(x, y, col);
        }
      }
      for (let k = 0; k < 4; k++) {
        const ra = gearAng + k * Math.PI / 2;
        px(cx + Math.cos(ra) * 6.9, cy + Math.sin(ra) * 6.9, C.G0);
      }
    }, C.K);

    // Front plump bursting steam puffs shooting out ("pon! pon!")
    for (const em of emitters) {
      const u = ((f / 48) * 2 + em.off) % 1;
      if (u < 0.45) {
        const ease = 1 - Math.pow(1 - u / 0.45, 2);
        const dist = 10.5 + ease * 6.5;
        const rx = cx + Math.cos(em.a) * dist;
        const ry = cy + Math.sin(em.a) * dist;
        const rad = 1.6 + Math.sin((u / 0.45) * Math.PI * 0.72) * (em.sz - 1.2);
        drawPuff(rx, ry, rad);
        // Secondary cute trailing baby puff
        if (u > 0.12) {
          drawPuff(cx + Math.cos(em.a + 0.18) * (dist - 3.2), cy + Math.sin(em.a + 0.18) * (dist - 3.2), rad * 0.56);
        }
      }
    }

    // Energetic golden boost sparkles popping between steam clouds!
    const t1 = f % 24;
    if (t1 < 8) star(21, 15, [0, 1, 2, 2, 1, 1, 0, 0][t1], C.A0);
    const t2 = (f + 12) % 24;
    if (t2 < 8) star(48, 49, [0, 1, 2, 2, 1, 1, 0, 0][t2], C.A0);
    const t3 = (f + 6) % 24;
    if (t3 < 6) star(52, 21, [0, 1, 2, 1, 0, 0][t3], C.W);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    // Notice: do NOT overwrite steam puff #5a6280 lavender-slate outline with #251728!
    // Each part() already gave gear #251728 ink and puffs #5a6280 crisp outline!
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steam_gear_puff_fx_16bit;
}
]);
