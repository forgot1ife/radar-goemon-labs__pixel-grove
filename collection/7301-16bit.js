window.pixelBatch("7301-16bit",[
function(){
const brass_cable_stripper_16bit = (() => {
  // 被覆を剥く赤いワイヤーストリッパー 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    R0: "#4f0c18", R1: "#8a1624", R2: "#cc2931", R3: "#f2554e", R4: "#ff9e94",
    S0: "#353d52", S1: "#5e6b85", S2: "#95a5bf", S3: "#cfdcf0", S4: "#f5f9ff",
    B0: "#4f2c0d", B1: "#8f5818", B2: "#cf8f29", B3: "#f5c44d", B4: "#fff2a8",
    C0: "#6e2e10", C1: "#b85824", C2: "#eb8b42", C3: "#ffc785",
    D0: "#1e1e2b", D1: "#43465c"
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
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

  // Transform helper pivoting around brass rivet (34, 31)
  const PVX = 34, PVY = 31;
  function rotPt(lx, ly, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [PVX + lx * ca - ly * sa, PVY + lx * sa + ly * ca];
  }
  function drawHalfJaw(side, ang) {
    // side = -1 (left jaw blade), +1 (right jaw blade)
    part(() => {
      for (let ly = -20; ly <= 4; ly += 0.45) {
        const u = (ly + 20) / 24;
        const outerX = side * (2.6 + Math.sin(u * Math.PI * 0.72) * 4.4);
        const innerX = side * 0.4;
        const xMin = Math.min(innerX, outerX);
        const xMax = Math.max(innerX, outerX);
        for (let lx = xMin; lx <= xMax; lx += 0.45) {
          // 4 crisp semicircular wire-gauge stripping notch cutouts along inner edge!
          let cut = false;
          for (const [ny, nr] of [[-16.5, 1.3], [-12.2, 1.7], [-7.5, 2.0], [-3.0, 1.3]]) {
            if (Math.hypot(lx - side * 0.4, ly - ny) < nr) { cut = true; break; }
          }
          if (cut) continue;
          const [wx, wy] = rotPt(lx, ly, ang);
          const edgeDist = Math.abs(lx - innerX);
          let col = C.S2;
          if (edgeDist < 1.1) col = side < 0 ? C.S4 : C.S3;
          else if (Math.abs(lx - outerX) < 1.1) col = side < 0 ? C.S3 : C.S0;
          else if (lx < 0) col = C.S3;
          else col = C.S1;
          px(wx, wy, col);
        }
      }
      const [tx, ty] = rotPt(side * 1.6, -19, ang);
      px(tx, ty, C.S4);
    }, C.K);
  }
  function drawHandle(side, ang) {
    part(() => {
      for (let ly = 2; ly <= 8; ly += 0.5) {
        for (let lx = -2.2; lx <= 2.2; lx += 0.5) {
          const [wx, wy] = rotPt(side * 3.0 + lx, ly, ang);
          px(wx, wy, lx < 0 ? C.S3 : C.S1);
        }
      }
      // Ergonomic curved red non-slip grip handle extending downward & outward
      for (let ly = 6; ly <= 25; ly += 0.45) {
        const u = (ly - 6) / 19;
        const cx = side * (3.8 + Math.pow(u, 0.85) * 9.8);
        const hw = 3.0 + Math.sin(u * Math.PI * 0.8) * 1.2;
        const gripBump = (ly > 9 && ly < 23 && (Math.floor(ly) % 3 === 0)) ? 0.8 : 0;
        for (let dx = -hw - gripBump; dx <= hw + gripBump; dx += 0.45) {
          const [wx, wy] = rotPt(cx + dx, ly, ang);
          const lit = (-side * dx) / (hw || 1);
          let col = C.R2;
          if (dx * side > hw - 0.6) col = C.R0;
          else if (lit > 0.35 || dx < -1.8) col = C.R3;
          if (dx < -2.0 && side < 0 && gripBump === 0 && u < 0.7) col = C.R4;
          if (dx * side < -hw + 0.9 && gripBump > 0) col = C.R1;
          px(wx, wy, col);
        }
      }
      // Rounded bottom handle endcap
      const [bx, by] = rotPt(side * 13.6, 25, ang);
      oval(bx, by, 2.8, 2.2, C.R1);
      for (let dx = -4.0; dx <= 4.0; dx += 0.5) {
        const [wx, wy] = rotPt(side * 3.6 + dx, 6.5, ang);
        px(wx, wy, dx < 0 ? C.R4 : C.R1);
        const [wx2, wy2] = rotPt(side * 3.6 + dx, 7.6, ang);
        px(wx2, wy2, C.R0);
      }
    }, C.K);
  }
  function star(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 0) return;
    px(x, y, C.S4);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : C.S4;
      px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
    }
  }

  function render(f) {
    // Snap cycle: open (0..18) -> snap shut! (18..22) -> hold strip (22..32) -> spring open (32..48)
    let openAmt = 1;
    if (f < 16) openAmt = 0.85 + Math.sin(f / 16 * Math.PI * 0.5) * 0.15;
    else if (f < 21) openAmt = 1 - (f - 16) / 5;
    else if (f < 31) openAmt = 0.0;
    else openAmt = (f - 31) / 17;

    const jawAng = 0.05 + openAmt * 0.28; // positive opens blades apart

    // Tiny coiled steel return spring tucked between handles
    for (let i = 0; i < 6; i++) {
      const sy = 40 + i * 1.4;
      const hw = 4.2 + openAmt * 3.4 + (i % 2 === 0 ? 1.2 : -0.8);
      line(PVX - hw, sy, PVX + hw, sy, i % 2 === 0 ? C.D1 : C.S2);
    }

    // Horizontal electrical wire being stripped right across the center gauge hole!
    const wireY = 21.5;
    part(() => {
      // Bare copper conductor visible on right side when stripped!
      for (let x = 33; x <= 48; x++) {
        px(x, wireY - 1, C.C3);
        px(x, wireY, C.C2);
        px(x, wireY + 1, C.C0);
      }
      // Left insulated red cable feed
      for (let x = 14; x <= 33; x++) {
        px(x, wireY - 1, C.R3);
        px(x, wireY, C.R2);
        px(x, wireY + 1, C.R0);
      }
      // Left copper end tip peeking slightly
      px(13, wireY, C.C2);
    }, C.K);

    // Steel precision notched jaws
    drawHalfJaw(-1, -jawAng);
    drawHalfJaw(1, jawAng);

    // Red ergonomic non-slip insulated handles
    drawHandle(-1, -jawAng);
    drawHandle(1, jawAng);

    // Gleaming central brass pivot bolt!
    part(() => {
      oval(PVX, PVY, 3.8, 3.8, (x, y) => {
        const dx = x - PVX, dy = y - PVY;
        if (dx + dy < -1.5) return C.B4;
        if (dx + dy < 0.8) return C.B3;
        if (dx + dy < 2.2) return C.B2;
        return C.B1;
      });
      // Screw slot across brass bolt
      line(PVX - 2, PVY - 1, PVX + 2, PVY + 1, C.B0);
    }, C.K);

    // Snapped red insulation sleeve flying happily upward-right ("pyon!")
    if (f >= 20 && f < 46) {
      const t = (f - 20) / 26;
      const sx = 41 + t * 17;
      const sy = 21 - Math.sin(t * Math.PI) * 14 + t * 7;
      const rot = t * 5.2;
      const ca = Math.cos(rot), sa = Math.sin(rot);
      part(() => {
        for (let dx = -3; dx <= 3; dx++) {
          for (let dy = -1.3; dy <= 1.3; dy += 0.6) {
            const wx = sx + dx * ca - dy * sa;
            const wy = sy + dx * sa + dy * ca;
            px(wx, wy, dy < 0 ? C.R3 : C.R1);
          }
        }
        // Hollow cut hole end
        px(sx - 3 * ca, sy - 3 * sa, C.R0);
      }, C.K);
    }

    // Crisp snip flash spark right when blades snap shut!
    if (f >= 20 && f < 26) {
      const r = [2, 3, 3, 2, 1, 0][f - 20];
      star(38, 17, r, C.B4);
    }
    // Subtle metallic steel sheen sparkle on closed jaws
    if (f >= 2 && f < 9) {
      star(29, 13, [0, 1, 2, 2, 1, 0, 0][f - 2], C.S3);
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
return brass_cable_stripper_16bit;
},
function(){
const wooden_gears_board_toy_16bit = (() => {
  // 噛み合って回る虹色歯車ボード 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W0: "#7a5234", W1: "#b08254", W2: "#d9b482", W3: "#f0d7ae", W4: "#fff2d4",
    P0: "#54321c", P1: "#966138", P2: "#d49a63",
    R0: "#6e1320", R1: "#b0202e", R2: "#e84343", R3: "#ff8073", R4: "#ffbfb5",
    Y0: "#73420a", Y1: "#ba7914", Y2: "#f0b429", Y3: "#ffdc59", Y4: "#fff5b3",
    G0: "#144d26", G1: "#21823b", G2: "#42ba54", G3: "#7ee374", G4: "#c9fab4",
    B0: "#142f6e", B1: "#1f54ad", B2: "#3b87e8", B3: "#73bcff", B4: "#bfe3ff"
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
  const RAMPS = {
    R: [C.R0, C.R1, C.R2, C.R3, C.R4],
    Y: [C.Y0, C.Y1, C.Y2, C.Y3, C.Y4],
    G: [C.G0, C.G1, C.G2, C.G3, C.G4],
    B: [C.B0, C.B1, C.B2, C.B3, C.B4]
  };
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

  // Mathematically meshing gears! Module m = 1.65 => pitchR = z * 0.825
  // Seamless loop: Red(10) rotates +4 teeth? Wait use +8 teeth (4 x 2-tooth symmetry),
  // Yellow(8) rotates -10 teeth (-5 x 2-tooth symmetry), Green(10) +8, Blue(8) -10!
  const M = 1.65;
  const gR = { x: 18.5, y: 27.5, z: 10, pr: 10 * M / 2, ramp: RAMPS.R, dir: 1, teethTurn: 8 };
  const angRY = 0.56;
  const distRY = (10 + 8) * M / 2;
  const gY = { x: gR.x + Math.cos(angRY) * distRY, y: gR.y + Math.sin(angRY) * distRY, z: 8, pr: 8 * M / 2, ramp: RAMPS.Y, dir: -1, teethTurn: 10 };
  const angYG = -0.60;
  const distYG = (8 + 10) * M / 2;
  const gG = { x: gY.x + Math.cos(angYG) * distYG, y: gY.y + Math.sin(angYG) * distYG, z: 10, pr: 10 * M / 2, ramp: RAMPS.G, dir: 1, teethTurn: 8 };
  const angGB = 1.24;
  const distGB = (10 + 8) * M / 2;
  const gB = { x: gG.x + Math.cos(angGB) * distGB, y: gG.y + Math.sin(angGB) * distGB, z: 8, pr: 8 * M / 2, ramp: RAMPS.B, dir: -1, teethTurn: 10 };

  // Compute exact tooth-in-valley meshing phase offsets!
  gR.ph0 = 0;
  gY.ph0 = (angRY + Math.PI) - ((angRY - gR.ph0) * (-10 / 8)) + Math.PI / 8;
  // Verify tooth pitch at contact: easier to compute directly per pair:
  const toothPhase = (src, dst, ang) => {
    // At contact angle ang on src, want valley (cos = -1) at ang+PI on dst when src is tooth (cos = +1)
    const srcCosArg = (ang - src.ph0) * src.z;
    // Want dstCosArg at ang+PI to be srcCosArg_flipped = Math.PI - srcCosArg
    return (ang + Math.PI) - (Math.PI - srcCosArg) / dst.z;
  };
  gY.ph0 = toothPhase(gR, gY, angRY);
  gG.ph0 = toothPhase(gY, gG, angYG);
  gB.ph0 = toothPhase(gG, gB, angGB);

  const gears = [gR, gY, gG, gB];

  function drawGear(g, angle) {
    const outerR = g.pr + 1.85;
    const innerR = g.pr - 1.45;
    const R = Math.ceil(outerR + 1.5);
    const holeCount = g.z / 2; // 5 holes on z=10, 4 holes on z=8 -> exact 2-tooth symmetry!
    const ramp = g.ramp;
    part(() => {
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const r = Math.hypot(dx, dy);
          if (r > outerR) continue;
          const a = Math.atan2(dy, dx);
          const wave = Math.cos((a - angle) * g.z);
          const tipR = wave > 0.12 ? outerR : (wave > -0.2 ? g.pr + 0.2 : innerR);
          if (r > tipR) continue;

          // Symmetrical decorative cutout toy holes rotating with the gear!
          let inHole = false;
          if (r > 3.0 && r < innerR - 0.8) {
            for (let k = 0; k < holeCount; k++) {
              const ha = angle + k * (Math.PI * 2 / holeCount);
              const hx = Math.cos(ha) * (innerR * 0.54);
              const hy = Math.sin(ha) * (innerR * 0.54);
              if (Math.hypot(dx - hx, dy - hy) < 1.35) { inHole = true; break; }
            }
          }
          if (inHole) continue;

          // Chunky painted-wood bevel shading from top-left!
          const lit = (-0.55 * dx - 0.65 * dy) / outerR;
          let col = ramp[2];
          if (r > tipR - 1.1 && lit > -0.15) col = ramp[4];
          else if (r > tipR - 1.1 && lit <= -0.15) col = ramp[1];
          else if (r > innerR - 0.7 && r <= innerR + 0.2) col = lit > 0 ? ramp[3] : ramp[1];
          else if (lit > 0.35) col = ramp[4];
          else if (lit > 0.05) col = ramp[3];
          else if (lit < -0.45) col = ramp[1];
          px(g.x + dx, g.y + dy, col);
        }
      }
      // Wooden raised center mounting peg knob!
      oval(g.x, g.y, 2.3, 2.3, (x, y) => {
        const l = (x - g.x) + (y - g.y);
        return l < -0.5 ? C.P2 : (l > 1.2 ? C.P0 : C.P1);
      });
      px(g.x - 1, g.y - 1, C.W4);
    }, ramp[0]);
  }

  function render(f) {
    const u = f / 48; // 0..1 seamless loop

    // Thick natural maple/birch rounded wooden board base!
    const X0 = 6, Y0 = 11, X1 = 61, Y1 = 56, RR = 7;
    part(() => {
      for (let y = Y0; y <= Y1 + 3; y++) {
        for (let x = X0; x <= X1; x++) {
          let dx = 0, dy = 0;
          if (x < X0 + RR) dx = (X0 + RR) - x;
          else if (x > X1 - RR) dx = x - (X1 - RR);
          const botRef = y > Y1 ? Y1 : y;
          if (botRef < Y0 + RR) dy = (Y0 + RR) - botRef;
          else if (botRef > Y1 - RR) dy = botRef - (Y1 - RR);
          if (Math.hypot(dx, dy) > RR) continue;

          if (y > Y1) {
            // Visible thick wooden front slab edge
            px(x, y, y === Y1 + 3 ? C.W0 : C.W1);
          } else {
            // Subtle warm wood grain planks
            const grain = Math.sin(y * 0.7 + Math.sin(x * 0.14) * 1.4);
            let col = C.W3;
            if (y <= Y0 + 1) col = C.W4;
            else if (y >= Y1 - 1) col = C.W1;
            else if (grain > 0.65) col = C.W2;
            else if (grain < -0.78) col = C.W4;
            px(x, y, col);
          }
        }
      }
      // Cute corner wood-dowel screws anchoring the toy board
      for (const [cx, cy] of [[11, 16], [56, 16], [11, 51], [56, 51]]) {
        oval(cx, cy, 1.3, 1.3, C.P1);
        px(cx - 0.5, cy - 0.5, C.P2);
      }
    }, C.K);

    // Subtle cast drop-shadow underneath each gear on the wooden board
    for (const g of gears) {
      oval(g.x + 1, g.y + 2, g.pr + 1.0, g.pr + 1.0, C.W1);
    }

    // Draw all 4 meshing colorful wooden gears rotating smoothly together!
    for (const g of gears) {
      const ang = g.ph0 + g.dir * (g.teethTurn / g.z) * (u * Math.PI * 2);
      drawGear(g, ang);
    }

    // Tiny subtle bright wood/paint highlight dots around top of board
    px(18, 12, C.W4); px(19, 12, C.W4);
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
return wooden_gears_board_toy_16bit;
},
function(){
const cloud_whale_calf_16bit = (() => {
  // 綿雲を潮に吹く小さな空クジラ 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    B0: "#265082", B1: "#4582bd", B2: "#73b8ed", B3: "#a8dfff", B4: "#dcf5ff",
    U0: "#adc4de", U1: "#dbeaf7", U2: "#fafdff",
    C0: "#636c96", // crisp slate-lavender outline so white cloud spout pops on light backgrounds!
    C1: "#bfc8e6", C2: "#e1e8fa", C3: "#fbfcff",
    P0: "#f59eba",
    E0: "#1c172b", W: "#ffffff"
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
  function oval(cx, cy, rx, ry, c, ang = 0) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = (dx * ca + dy * sa) / (rx + 0.25);
        const v = (-dx * sa + dy * ca) / (ry + 0.25);
        if (u * u + v * v <= 1) px(cx + dx, cy + dy, c);
      }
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
  function drawCloudPuff(cx, cy, r) {
    if (r < 0.7) return;
    part(() => {
      oval(cx, cy, r, r, (x, y) => {
        const dx = (x - cx) / r, dy = (y - cy) / r;
        if (dy > 0.45 || dx + dy > 0.65) return C.C1;
        if (dy < -0.2 || dx < -0.25) return C.C3;
        return C.C2;
      });
      if (r >= 2.8) oval(cx - r * 0.3, cy - r * 0.3, r * 0.45, r * 0.4, C.W);
    }, C.C0);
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

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const bob = Math.sin(ph) * 2.2;
    const flap = Math.sin(ph * 2) * 0.42; // pectoral wing-flipper gently flaps!
    const tailSwing = Math.sin(ph - 0.8) * 3.0;

    // Back pectoral fin peeking underneath shadow side
    part(() => {
      oval(24, 51 + bob + Math.sin(ph * 2 - 0.4) * 2.2, 5.2, 2.8, C.B0, -0.45);
    }, C.K);

    // Rising cotton-cloud spout puffs ("poko-poko!") bubbling from blowhole!
    const puffs = [
      { off: 0.00, drift: -4.5, maxR: 5.0 },
      { off: 0.25, drift: 4.0, maxR: 5.4 },
      { off: 0.50, drift: -1.5, maxR: 6.2 },
      { off: 0.75, drift: 6.2, maxR: 4.6 }
    ];
    for (const p of puffs) {
      const u = ((f / 48) + p.off) % 1;
      const py = 29 + bob - u * 20.5;
      const px0 = 26 + p.drift * u * 1.4 + Math.sin(u * Math.PI * 2 + p.off * 6) * 1.6;
      if (py >= 7.5 && py <= 30) {
        const rad = u < 0.78 ? (1.8 + Math.sin((u / 0.78) * Math.PI * 0.75) * (p.maxR - 1.5)) : (p.maxR * (1 - (u - 0.78) * 3.2));
        drawCloudPuff(px0, py, rad);
      }
    }
    // Cute lower cloud puff column right above the blowhole
    drawCloudPuff(26, 28 + bob, 2.5 + Math.sin(ph * 2) * 0.35);
    drawCloudPuff(26.5 + Math.sin(ph) * 0.8, 22 + bob * 0.6, 3.0 + Math.cos(ph * 2) * 0.4);

    // Cute curved baby whale body + tapering sky tail!
    part(() => {
      // Sweeping tapering tail fluke connecting to back of round whale
      for (let t = 0; t <= 18; t++) {
        const u = t / 18;
        const tx = 36 + u * 18;
        const ty = 42 + bob - Math.sin(u * Math.PI * 0.85) * 4.5 + tailSwing * u * u;
        const ry = 8.2 * (1 - u * 0.68) + 1.2;
        oval(tx, ty, 3.2, ry, (x, y) => {
          const vy = (y - ty) / (ry || 1);
          if (vy < -0.45) return C.B3;
          if (vy > 0.45) return C.B1;
          return C.B2;
        });
      }
      // Graceful horizontal heart-shaped tail fluke fanning seamlessly right
      const fx = 53.5, fy = 40.5 + bob + tailSwing;
      oval(fx + 1.0, fy - 3.6, 5.2, 2.7, (x, y) => y < fy - 3.6 ? C.B4 : C.B2, -0.55);
      oval(fx + 1.4, fy + 2.8, 4.9, 2.5, (x, y) => y < fy + 2.8 ? C.B2 : C.B1, 0.52);
      oval(fx - 1.2, fy, 2.6, 2.4, C.B2);

      // Plump adorable round baby-whale body/head!
      const bx = 26.5, by = 41.5 + bob;
      oval(bx, by, 15.8, 12.2, (x, y) => {
        const nx = (x - bx) / 15.8, ny = (y - by) / 12.2;
        // Creamy pleated whale belly across lower front-underneath!
        if (ny > 0.22 - nx * 0.12 && nx < 0.72) {
          const pleat = Math.abs(Math.sin((y - by) * 1.4)) < 0.22;
          if (pleat && ny > 0.35) return C.U0;
          return ny > 0.62 ? C.U1 : C.U2;
        }
        // Sky-blue dorsal gradient + sunlit crown highlight
        if (ny < -0.52 && nx < 0.3) return C.B4;
        if (ny < -0.15) return C.B3;
        if (ny > 0.42) return C.B1;
        return C.B2;
      });
      // Cute blowhole dimple atop head
      oval(26, 30 + bob, 1.8, 0.9, C.B0);
      // Soft glossy dorsal sheen dots
      oval(20, 33 + bob, 3.2, 1.3, C.B4, -0.35);
      px(17, 36 + bob, C.W);
      // Adorable tiny rosy cheek blush
      oval(20, 44.5 + bob, 2.2, 1.2, C.P0);
      // Big expressive cute eye with sparkling white catchlight!
      oval(18.5, 40.5 + bob, 2.0, 2.2, C.E0);
      px(17.8, 39.5 + bob, C.W);
      px(19.0, 41.5 + bob, C.B3);
      // Gentle smiling whale mouth curve!
      for (let i = 0; i <= 7; i++) {
        const u = i / 7;
        const mx = 11.8 + u * 8.2;
        const my = 44.2 + bob + Math.sin(u * Math.PI * 0.85) * 1.8;
        px(mx, my, C.B0);
      }
    }, C.K);

    // Flapping front sky-whale wing-flipper!
    part(() => {
      const fBaseX = 30.5, fBaseY = 44.5 + bob;
      const tipX = fBaseX + Math.cos(0.45 + flap) * 9.5;
      const tipY = fBaseY + Math.sin(0.45 + flap) * 8.5;
      for (let t = 0; t <= 12; t++) {
        const u = t / 12;
        const cx = fBaseX + (tipX - fBaseX) * u;
        const cy = fBaseY + (tipY - fBaseY) * u;
        const r = 3.2 * (1 - u * 0.55) + 0.6;
        oval(cx, cy, r, r * 0.72, (x, y) => {
          return y < cy ? C.B3 : (y > cy + 1 ? C.B1 : C.B2);
        }, flap);
      }
      px(fBaseX + 3, fBaseY + 1, C.B4);
    }, C.K);

    // Tiny dreamy sky sparkles drifting gently around the flying calf!
    const t1 = f % 24;
    if (t1 < 8) star(11, 21, [0, 1, 2, 2, 1, 1, 0, 0][t1], C.B3);
    const t2 = (f + 12) % 24;
    if (t2 < 8) star(47, 17, [0, 1, 2, 2, 1, 1, 0, 0][t2], C.C3);
    const t3 = (f + 6) % 24;
    if (t3 < 6) star(54, 27, [0, 1, 2, 1, 0, 0][t3], C.W);
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    // Do NOT overwrite crisp slate-lavender cloud spout outline #636c96 with #251728!
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloud_whale_calf_16bit;
},
function(){
const medical_penlight_16bit = (() => {
  // 瞳孔を確認する銀のペンライト 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    S0: "#343e52", S1: "#5e6e8a", S2: "#95a7c2", S3: "#cddbed", S4: "#f2f7ff",
    B0: "#202433", B1: "#4a5369",
    L0: "#6ca9d9", L1: "#b2e2fa", L2: "#dff7ff", L3: "#f5fcff",
    E0: "#859bc2", // crisp cool outline around white light beam cone!
    M0: "#ff5a6b",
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
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return BAYER[(y & 3) * 4 + (x & 3)] / 16; }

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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
    }
  }

  // Diagonal axis from rear cap (12, 16) toward glowing tip (37, 41)
  const UX = Math.SQRT1_2, UY = Math.SQRT1_2; // down-right unit vector
  const NX = UY, NY = -UX;                   // perpendicular pointing up-right

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    // Softly breathes on/bright/soft/on so frame 0 ALREADY shines cleanly!
    const beam = 0.58 + Math.sin(ph + 0.65) * 0.36;

    // Stepped crisp pixel light cone shining down-right from lens tip (37, 41)!
    if (beam > 0.08) {
      const len = 10 + beam * 20;
      const baseW = 3.2;
      const endW = 4.2 + beam * 10.5;
      part(() => {
        for (let s = 1; s <= len; s += 0.5) {
          const u = s / len;
          const hw = baseW + (endW - baseW) * u;
          const cx = 37.5 + UX * s;
          const cy = 41.5 + UY * s;
          for (let r = -hw; r <= hw; r += 0.5) {
            const frac = Math.abs(r) / hw;
            const bx = cx + NX * r;
            const by = cy + NY * r;
            const d = dither(Math.round(bx), Math.round(by));
            // Crisp dither fade at far tip & soft outer edges!
            if (u > 0.72 && (u - 0.72) / 0.28 + d * 0.65 > 1.05) continue;
            let col = C.L2;
            if (u < 0.38 && frac < 0.58) col = C.W;
            else if (u < 0.65 && frac < 0.42) col = C.L3;
            else if (frac > 0.78) col = C.L1;
            px(bx, by, col);
          }
        }
      }, C.E0);

      // Tiny sparkling dust motes illuminated inside the beam cone!
      for (let i = 0; i < 4; i++) {
        const u = ((f / 48) + i * 0.25) % 1;
        const s = 6 + u * (len - 8);
        const r = Math.sin(u * Math.PI * 3 + i * 1.7) * (2.5 + u * 5);
        px(37.5 + UX * s + NX * r, 41.5 + UY * s + NY * r, C.W);
      }
    }

    // Rear black rubber/knurled click button (presses gently when light turns on!)
    const click = beam > 0.2 ? 1.2 : 0;
    part(() => {
      for (let s = -4 + click; s <= 1 + click; s += 0.5) {
        const cx = 13 + UX * s, cy = 17 + UY * s;
        for (let r = -2.6; r <= 2.6; r += 0.5) {
          px(cx + NX * r, cy + NY * r, r > 0.4 ? C.B1 : C.B0);
        }
      }
      oval(13 + UX * (-4 + click), 17 + UY * (-4 + click), 2.5, 2.5, C.B1);
    }, C.K);

    // Metallic silver cylindrical penlight barrel with glossy highlight & pupil-gauge scale!
    const barrelLen = 33.5;
    const gleamPos = ((f / 48) * 44) - 4;
    part(() => {
      for (let s = 0; s <= barrelLen; s += 0.45) {
        const cx = 13 + UX * s;
        const cy = 17 + UY * s;
        // Slight taper right at the front lens collar bezel
        const rad = s > 29 ? (4.6 - (s - 29) * 0.22) : 4.2;
        for (let r = -rad; r <= rad; r += 0.45) {
          const u = r / rad;
          let col = C.S2;
          if (u > 0.52) col = C.S4;
          else if (u > 0.16) col = C.S3;
          else if (u < -0.55) col = C.S0;
          else if (u < -0.15) col = C.S1;

          // Rolling diagonal specular flash along silver shaft!
          if (Math.abs(s - gleamPos) < 2.2 && u > -0.25) col = C.W;

          // Subtle knurled silver cap band near rear & nozzle ring at front
          if (s < 3.5 || (s > 28 && s < 30.2)) {
            if (Math.floor(s * 2) % 2 === 0 && u < 0.45) col = C.S0;
          }
          // Cute red medical accent band ring!
          if (s >= 24.5 && s <= 26.2) {
            col = u > 0.2 ? C.M0 : C.S0;
          }
          px(cx + NX * r, cy + NY * r, col);
        }
      }
      // Subtle printed medical pupil-gauge ticks (2mm..6mm scale dots!)
      for (let i = 0; i < 4; i++) {
        const ts = 10 + i * 3.5;
        const tx = 13 + UX * ts - NX * 1.1;
        const ty = 17 + UY * ts - NY * 1.1;
        px(tx, ty, C.B0);
        if (i >= 2) px(tx + NX * 0.9, ty + NY * 0.9, C.B0);
      }
    }, C.K);

    // Flared curved metallic pocket clip mounted along upper side of barrel!
    part(() => {
      for (let s = 3; s <= 21; s += 0.5) {
        const lift = s < 5 ? (s - 2) * 0.9 : (s > 19 ? 2.4 : 2.8);
        const cx = 13 + UX * s + NX * (4.1 + lift);
        const cy = 17 + UY * s + NY * (4.1 + lift);
        for (let r = -0.7; r <= 0.9; r += 0.5) {
          px(cx + NX * r, cy + NY * r, r > 0 ? C.S4 : C.S2);
        }
      }
      // Clip ball tip tucked snugly onto barrel
      oval(13 + UX * 21.5 + NX * 5.8, 17 + UY * 21.5 + NY * 5.8, 1.4, 1.4, C.S4);
    }, C.K);

    // Glowing domed glass LED lens at front tip!
    const lx = 13 + UX * 34.0, ly = 17 + UY * 34.0;
    part(() => {
      oval(lx, ly, 3.0, 3.0, (x, y) => {
        const dx = x - lx, dy = y - ly;
        if (beam > 0.35) return (dx * dx + dy * dy < 3.5) ? C.W : C.L2;
        return dx + dy < -0.5 ? C.L2 : (dx + dy > 1.2 ? C.L0 : C.L1);
      });
    }, C.K);
    // Tiny specular flare star right on lens face when active!
    if (beam > 0.55) {
      px(lx + 1, ly + 1, C.W);
      px(lx + 2, ly + 1, C.W);
      px(lx + 1, ly + 2, C.W);
      px(lx, ly + 1, C.L2);
      px(lx + 1, ly, C.L2);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    render(((Math.floor(frame) % 48) + 48) % 48);
    // Keep soft cool outline around white light cone intact!
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return medical_penlight_16bit;
},
function(){
const chaos_magnet_pendulum_16bit = (() => {
  // 磁石の上で踊るカオス振り子 12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#251728",
    W0: "#331e24", W1: "#5e3636", W2: "#8f564c", W3: "#bd7d68", W4: "#e0aa90",
    B0: "#4f2e10", B1: "#8f5a1c", B2: "#cf8f2a", B3: "#f5c44d", B4: "#fff09e",
    R0: "#63121e", R1: "#a81d2c", R2: "#e8434a", R3: "#ff8c85",
    U0: "#122e66", U1: "#1f54ad", U2: "#4292eb", U3: "#8fd0ff",
    G0: "#124d2a", G1: "#218543", G2: "#42bf5f", G3: "#8ef096",
    S0: "#2e3952", S1: "#5c6f94", S2: "#98aecf", S3: "#d6e4fa", S4: "#ffffff",
    C0: "#85e3ff"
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
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (Math.abs(v) > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) px(x, y, c);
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

  // Chaotic-looking 48-frame seamless attractor curve sweeping over 3 color magnets!
  function bobPos(f) {
    const t = ((f % 48) + 48) % 48 / 48 * Math.PI * 2;
    const bx = 34 + Math.sin(t) * 10.5 + Math.sin(t * 3 + 0.5) * 3.8;
    const by = 34 + Math.cos(t * 2 + 0.3) * 4.5 + Math.sin(t * 1 + 1.2) * 2.5;
    return [bx, by];
  }

  const magnets = [
    { x: 34, y: 45.2, r: 4.2, cols: [C.G0, C.G1, C.G2, C.G3] },
    { x: 23.5, y: 49.0, r: 4.4, cols: [C.R0, C.R1, C.R2, C.R3] },
    { x: 44.5, y: 49.0, r: 4.4, cols: [C.U0, C.U1, C.U2, C.U3] }
  ];

  function drawMagnetPuck(m, active) {
    part(() => {
      // Side cylinder thickness
      for (let j = 0; j <= 3; j++) {
        oval(m.x, m.y + j, m.r, m.r * 0.55, (x) => x < m.x ? m.cols[2] : m.cols[1]);
      }
      // Top magnet pole surface
      oval(m.x, m.y, m.r, m.r * 0.55, (x, y) => {
        const l = (x - m.x) + (y - m.y);
        return l < -1 ? m.cols[3] : (l > 2 ? m.cols[1] : m.cols[2]);
      });
      // Center brushed silver metal pole cap!
      oval(m.x, m.y - 0.2, m.r * 0.48, m.r * 0.26, active ? C.S4 : C.S3);
    }, C.K);
  }

  function render(f) {
    const [bx, by] = bobPos(f);

    // Sleek slender brass A-frame gantry arch behind pedestal holding apex pivot (34, 13)
    part(() => {
      for (const side of [-1, 1]) {
        for (let t = 0; t <= 34; t++) {
          const u = t / 34;
          const ax = 34 + side * (Math.pow(u, 0.72) * 17.5);
          const ay = 13 + u * 34;
          oval(ax, ay, 1.35, 1.35, side < 0 ? C.B3 : C.B1);
        }
      }
      // Decorative top brass pivot cap & ring
      oval(34, 12.2, 3.6, 2.8, (x, y) => (x < 34 && y < 12) ? C.B4 : C.B2);
      oval(34, 14.2, 2.0, 1.2, C.B0);
    }, C.K);

    // Rich dark mahogany circular wooden pedestal base with brass trim rim!
    part(() => {
      for (let j = 0; j <= 5; j++) {
        oval(34, 48.5 + j, 20.8, 7.2, (x) => {
          if (j === 2) return x < 34 ? C.B3 : C.B1;
          if (j === 3) return C.B0;
          return x < 28 ? C.W2 : (x > 42 ? C.W0 : C.W1);
        });
      }
      // Top bevel pedestal face
      oval(34, 48.5, 20.6, 7.0, (x, y) => {
        const dx = (x - 34) / 20.6, dy = (y - 48.5) / 7.0;
        const d = dx * dx + dy * dy;
        if (d > 0.88) return dx + dy < 0 ? C.B3 : C.B1;
        return dx + dy < -0.25 ? C.W4 : (dx + dy > 0.45 ? C.W1 : C.W3);
      });
    }, C.K);

    // Find which magnet is currently pulling the silver ball hardest!
    let closest = 0, bestD = 999;
    for (let i = 0; i < 3; i++) {
      const d = Math.hypot(bx - magnets[i].x, by - magnets[i].y);
      if (d < bestD) { bestD = d; closest = i; }
    }

    // Back green magnet drawn first
    drawMagnetPuck(magnets[0], closest === 0);

    // Soft cast shadow directly beneath the dancing silver ball on pedestal face!
    const shX = Math.max(19, Math.min(49, bx));
    const shY = 48.5 + Math.max(-4.0, Math.min(4.0, (by - 34) * 0.35));
    oval(shX, shY, 3.6, 1.4, C.W0);

    // Front left Red & right Blue magnets
    drawMagnetPuck(magnets[1], closest === 1);
    drawMagnetPuck(magnets[2], closest === 2);

    // Subtle crisp dotted chaotic orbit trail behind the silver ball!
    for (let k = 1; k <= 12; k++) {
      const [tx, ty] = bobPos(f - k * 1.1);
      if (k % 2 === 0 || k < 4) {
        px(tx, ty, k < 4 ? C.S4 : C.C0);
      }
    }

    // Subtle twinkling magnetic pull arc between active magnet & bob!
    if (bestD < 26) {
      const am = magnets[closest];
      for (let t = 0.25; t <= 0.78; t += 0.25) {
        const sx = am.x + (bx - am.x) * t + Math.sin(f * 0.8 + t * 8) * 1.2;
        const sy = am.y + (by - am.y) * t;
        px(sx, sy, closest === 0 ? C.G3 : (closest === 1 ? C.R3 : C.U3));
      }
    }

    // Slender dark steel suspension wire from apex pivot (34, 14) down to ball center!
    line(34, 14, bx, by - 4, C.S0);
    line(34, 14, bx, by - 4, (x, y) => ((x + y) % 3 === 0 ? C.S2 : C.S0));

    // Gleaming polished silver pendulum sphere!
    part(() => {
      oval(bx, by, 5.2, 5.2, (x, y) => {
        const dx = (x - bx) / 5.2, dy = (y - by) / 5.2;
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const lit = -0.5 * dx - 0.55 * dy + 0.65 * z;
        if (lit > 0.86) return C.S4;
        if (lit > 0.58) return C.S3;
        if (lit > 0.22) return C.S2;
        if (lit > -0.1) return C.S1;
        return C.S0;
      });
      // Tiny crisp top-left mirror catchlight reflecting the bright magnets!
      px(bx - 1.5, by - 2.0, C.S4);
      px(bx - 2.0, by - 1.5, C.S4);
      // Faint bounce tint on lower ball edge from nearest magnet
      px(bx + 1, by + 3.2, closest === 0 ? C.G3 : (closest === 1 ? C.R3 : C.U3));
    }, C.K);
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
return chaos_magnet_pendulum_16bit;
},
function(){
const cycling_water_bidon_16bit = (() => {
  // 自転車ケージの競技用ボトル　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#1d1526",
    B0: "#102154", B1: "#1c459c", B2: "#2b7ce0", B3: "#5cc2fa", B4: "#c7f2ff",
    W0: "#b8c7de", W1: "#e6eef9", W2: "#ffffff",
    A0: "#bf4824", A1: "#f07c2b", A2: "#ffcb59",
    C0: "#1c1a29", C1: "#32364c", C2: "#505a78", C3: "#8291b0", C4: "#c6d3e8",
    G0: "#1a2030", G1: "#2e3952", G2: "#4b5c7d", G3: "#7c90b5",
    Q0: "#1d6bc7", Q1: "#47b5fa", Q2: "#a8ecff", Q3: "#f2fdff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // ローカル座標（ボトル中心・軽快な傾き角・占有率82%前後）
  const AX = 33, AY = 39, ANG = 0.20;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  function toW(u, v) { return [AX + u * CA - v * SA, AY + u * SA + v * CA]; }
  function boxLocal(u0, v0, u1, v1, c) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - AX, dy = y - AY;
        const u = dx * CA + dy * SA, v = -dx * SA + dy * CA;
        if (u >= u0 && u <= u1 && v >= v0 && v <= v1) px(x, y, c(u, v));
      }
    }
  }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const BLUE = [C.B0, C.B1, C.B2, C.B3, C.B4];
  const METAL = [C.C0, C.C1, C.C2, C.C3, C.C4];
  const CAP = [C.G0, C.G1, C.G2, C.G3];

  function drawScene(t) {
    const active = t >= 6 && t <= 26;
    const squeeze = t >= 4 && t <= 9 ? Math.sin((t - 4) / 5 * Math.PI) : 0;
    const pop = active ? Math.sin((t - 6) / 20 * Math.PI) : 0;

    // 1. ケージ背面レール（ダウンチューブ固定プレート＋六角ボルト）
    part(() => {
      boxLocal(-14.2, -8, -10.5, 19.2, (u) => pick(METAL, 0.26 + (u + 14.2) * 0.17));
      for (const bv of [-3.5, 11.5]) {
        const q = toW(-12.4, bv);
        oval(q[0], q[1], 2.8, 2.8, C.C2);
        oval(q[0] - 0.5, q[1] - 0.5, 1.8, 1.8, C.C4);
        px(q[0], q[1], C.C0);
      }
      // 底部アルミベース＆フロントストップ爪
      boxLocal(-12.8, 16.5, 10.6, 19.6, (u, v) => pick(METAL, 0.72 - (v - 16.5) * 0.16 - Math.abs(u) * 0.01));
      const lip = [toW(6.5, 19.4), toW(11.6, 19.2), toW(12.2, 13.8), toW(9.5, 13.8), toW(9.0, 16.8), toW(6.5, 16.8)];
      poly(lip, C.C2);
      seg(lip[4][0], lip[4][1], lip[3][0], lip[3][1], C.C4);
      seg(lip[0][0], lip[0][1], lip[2][0], lip[2][1], C.C0);
    }, C.K, 1);

    // 2. 鮮やかな青い競技用スポーツ水筒（主役をしっかり見せる！）
    part(() => {
      const sq = squeeze * 0.6;
      for (let y = 3; y < N - 3; y++) {
        for (let x = 3; x < N - 3; x++) {
          const dx = x - AX, dy = y - AY;
          const u = dx * CA + dy * SA, v = -dx * SA + dy * CA;
          if (v < -12.0 || v > 16.8) continue;
          let hw = 10.5;
          if (v > 14.0) hw = 10.5 - (v - 14.0) * 0.7;
          else if (v < -9.0) hw = 10.5 - (-9.0 - v) * 0.72;
          else if (v > -8.0 && v < -1.5) {
            hw = 10.5 - Math.sin((v + 8.0) / 6.5 * Math.PI) * 1.4 - sq * 0.4;
          } else {
            hw = 10.5 - sq * 0.2;
          }
          if (Math.abs(u) > hw) continue;
          const nu = u / hw;
          // くっきり艶やかな16bit円柱シェーディング
          let l = 0.56 - nu * 0.48;
          if (v < -9.5) l += 0.1;
          if (v > 13.5) l -= 0.14;
          const band = v + u * 0.2;
          let col;
          if (band > -1.0 && band < 2.2) {
            col = nu < -0.25 ? C.W2 : nu < 0.35 ? C.W1 : C.W0;
          } else if (band >= 2.2 && band < 4.5) {
            col = nu < -0.25 ? C.A2 : nu < 0.35 ? C.A1 : C.A0;
          } else if (v > -5.8 && v < -3.8) {
            col = pick(BLUE, l - 0.16);
          } else {
            col = pick(BLUE, l);
          }
          // 前面スペキュラ艶筋
          if (nu > -0.60 && nu < -0.38 && v > -10 && v < 14 && !(band > -1.0 && band < 4.5)) {
            col = nu > -0.52 && nu < -0.42 ? C.B4 : C.B3;
          }
          // 白い目盛り線
          if (u > 5.0 && u < 7.8 && v > 6.5 && v < 12.5) {
            if (Math.abs(v - 7.5) < 0.45 || Math.abs(v - 10.0) < 0.45 || Math.abs(v - 12.0) < 0.45) col = C.W1;
          }
          px(x, y, col);
        }
      }
      const sh0 = toW(-6.8, -10.0), sh1 = toW(-1.8, -11.2);
      seg(sh0[0], sh0[1], sh1[0], sh1[1], C.B4, 1);
    }, C.K, 1);

    // 3. リブ付きダークキャップ＆引き上げ飲み口バルブ
    const nozzleLift = pop > 0.15 ? 1.2 : 0;
    part(() => {
      boxLocal(-9.0, -17.2, 9.0, -11.6, (u, v) => {
        const nu = u / 9.0;
        const rib = (Math.floor((u + 9) / 2.2) % 2 === 0) ? 0.1 : -0.1;
        let l = 0.56 - nu * 0.44 + rib * 0.45;
        if (v < -15.6) l += 0.2;
        if (v > -12.6) l -= 0.16;
        return pick(CAP, l);
      });
      const c0 = toW(-8.0, -17.2), c1 = toW(8.0, -17.2);
      seg(c0[0], c0[1], c1[0], c1[1], C.G3);
      boxLocal(-3.9, -18.8 - nozzleLift * 0.4, 3.9, -16.8, (u) => pick(BLUE, 0.58 - u * 0.1));
      boxLocal(-2.8, -22.8 - nozzleLift, 2.8, -18.4 - nozzleLift * 0.4, (u, v) => {
        if (v < -21.2 - nozzleLift) return u < 0 ? C.W2 : C.W1;
        return u < -0.4 ? C.Q2 : u < 1.2 ? C.Q1 : C.Q0;
      });
      const tip = toW(0, -22.9 - nozzleLift);
      oval(tip[0], tip[1], 2.4, 1.3, C.W2);
    }, C.K, 1);

    // 4. スマートで開放的な黒アルミケージアーム（ボトル中央の青とラインを隠さない！）
    part(() => {
      // 下側をすっきり抱く水平寄りU字ケージアーム
      const armLow = [
        toW(-11.4, 7.6), toW(-7.8, 7.2), toW(10.8, 9.6),
        toW(11.6, 11.4), toW(10.8, 13.4), toW(-7.8, 10.6), toW(-11.4, 10.8)
      ];
      poly(armLow, C.C2);
      const a0 = toW(-9.4, 7.9), a1 = toW(10.6, 10.3);
      seg(a0[0], a0[1], a1[0], a1[1], C.C4);
      const b0 = toW(-9.4, 10.4), b1 = toW(10.6, 12.8);
      seg(b0[0], b0[1], b1[0], b1[1], C.C0);

      // 左上背骨から右側面へそっと支える細い上腕サポート
      const armTop = [
        toW(-11.6, -5.8), toW(-8.2, -5.8), toW(-6.8, -3.5),
        toW(-8.0, 7.6), toW(-11.2, 7.6)
      ];
      poly(armTop, C.C1);
      const c0 = toW(-10.8, -5.2), c1 = toW(-10.2, 6.8);
      seg(c0[0], c0[1], c1[0], c1[1], C.C3);

      // 右前サイドの細い上フック耳（ボトルくびれを軽く押さえる）
      const hook = [
        toW(6.8, -3.6), toW(10.6, -2.4), toW(11.8, 1.0),
        toW(11.6, 10.6), toW(9.2, 10.2), toW(9.2, 1.6), toW(7.0, -1.0)
      ];
      poly(hook, C.C2);
      seg(toW(7.5, -2.8)[0], toW(7.5, -2.8)[1], toW(10.8, 1.0)[0], toW(10.8, 1.0)[1], C.C4);
      seg(toW(11.0, 1.5)[0], toW(11.0, 1.5)[1], toW(11.0, 9.8)[0], toW(11.0, 9.8)[1], C.C0);
    }, C.K, 1);

    // 5. 飲み口からぴょんと弾けて収まる可愛い水しぶき
    const nz = toW(0, -24.2 - nozzleLift);
    if (active) {
      const s = (t - 6) / 20;
      const arc = 4 * s * (1 - s);
      const rise = arc * 6.8;
      part(() => {
        if (s < 0.80) {
          const dropY = nz[1] - rise + s * 0.4;
          const dropX = nz[0] + s * 3.0;
          const r = s < 0.16 ? 1.5 : s < 0.7 ? 2.2 : 1.3;
          oval(dropX, dropY, r, r * 1.15, C.Q1);
          px(dropX - 0.5, dropY - 0.6, C.Q3);
          if (s < 0.35) seg(nz[0], nz[1] + 0.5, dropX, dropY + 1.1, C.Q2);
        }
        if (s > 0.08 && s < 0.92) {
          const s2 = (s - 0.08) / 0.84;
          const lx = nz[0] - 1.5 - s2 * 7.8;
          const ly = nz[1] + 0.5 - 4 * s2 * (1 - s2) * 5.8 + s2 * 2.0;
          oval(lx, ly, 1.4, 1.4, C.Q2);
          px(lx - 0.4, ly - 0.4, C.Q3);
        }
        if (s > 0.14 && s < 0.95) {
          const s3 = (s - 0.14) / 0.81;
          const rx = nz[0] + 1.4 + s3 * 9.5;
          const ry = nz[1] + 0.5 - 4 * s3 * (1 - s3) * 5.2 + s3 * 2.8;
          oval(rx, ry, 1.3, 1.3, C.Q1);
          px(rx - 0.4, ry - 0.4, C.Q3);
        }
      }, C.B0, 1);
    }

    // ツヤきらめき星（ループ後半）
    const tw = t >= 30 && t <= 42 ? Math.sin((t - 30) / 12 * Math.PI) : 0;
    if (tw > 0.25) {
      const gx = Math.round(toW(-4.8, -5.0)[0]);
      const gy = Math.round(toW(-4.8, -5.0)[1]);
      const rr = tw > 0.7 ? 2 : 1;
      for (let i = -rr; i <= rr; i++) {
        main[gy * N + (gx + i)] = i === 0 ? C.W2 : C.B4;
        main[(gy + i) * N + gx] = i === 0 ? C.W2 : C.B4;
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cycling_water_bidon_16bit;
},
function(){
const porcelain_slip_pitcher_16bit = (() => {
  // 磁器土の真っ白な泥漿ピッチャー　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#221826",
    P0: "#243547", P1: "#365066", P2: "#50738a", P3: "#7ca2b5", P4: "#b6d4de",
    F0: "#785340", F1: "#a8795b", F2: "#cfa17e",
    S0: "#8593ad", S1: "#aebbd1", S2: "#d6dfed", S3: "#f2f5fb", S4: "#ffffff",
    G0: "#bcc8db", G1: "#e6ecf7"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y, ex, ey, w, t) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l) {
    const i = Math.floor(l * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const POT = [C.P0, C.P1, C.P2, C.P3, C.P4];
  const FOOT = [C.F0, C.F1, C.F2];
  const SLIP = [C.S0, C.S1, C.S2, C.S3, C.S4];

  function drawScene(t) {
    const ph = t / 48 * Math.PI * 2;
    const sway = Math.sin(ph) * 0.5;
    // 雫のサイクル（ゆっくり伸び→ぷつりと落下→小さな水たまりがぷるんと波紋）
    const stretch = t < 28 ? Math.pow(t / 28, 1.35) : 0;
    const falling = t >= 28 && t <= 39;
    const fallP = falling ? (t - 28) / 11 : 0;
    const rippleP = t >= 38 ? (t - 38) / 10 : (t < 10 ? (t + 10) / 20 : 1);

    // 1. 下にたまった小さな白い磁器泥漿のツヤ水たまり
    part(() => {
      const rw = 10.5 + (t >= 37 || t < 9 ? Math.sin(((t + 11) % 48) / 14 * Math.PI) * 1.4 : 0);
      const px0 = 48.5, py0 = 56.5;
      oval(px0, py0, rw, 3.6, (x, y) => {
        const dx = (x - px0) / rw, dy = (y - py0) / 3.6;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (dy > 0.45) return C.S0;
        if (d > 0.85 && dy > 0.1) return C.S1;
        if (dx < -0.25 && dy < -0.1 && d < 0.65) return C.S4;
        return dy < -0.15 ? C.S3 : C.S2;
      });
      // 波紋ハイライトリング
      if (t >= 38 || t < 8) {
        const ring = 2.0 + rippleP * 6.0;
        for (let a = 0; a < 18; a++) {
          const ang = a / 18 * Math.PI * 2;
          const rx = px0 + Math.cos(ang) * ring;
          const ry = py0 - 0.5 + Math.sin(ang) * (ring * 0.28);
          px(rx, ry, a > 10 && a < 16 ? C.S4 : C.S1);
        }
      }
      // ぷるんツヤの点
      px(px0 - 4, py0 - 1.5, C.S4);
      px(px0 - 3, py0 - 1.5, C.S4);
      px(px0 - 2, py0 - 1, C.S3);
    }, C.K, 1);

    // 2. ピッチャーの丸い持ち手（左側）
    part(() => {
      const hpts = [
        [18, 22], [11.5, 22.5], [8.5, 27.5], [8.8, 35.0], [12.5, 41.0], [19.5, 42.5]
      ];
      for (let i = 0; i < hpts.length - 1; i++) {
        const p = hpts[i], q = hpts[i + 1];
        cap(p[0], p[1], q[0], q[1], 2.9, 2.7, (x, y, ex, ey, w) => {
          const l = (-0.55 * ex - 0.72 * ey) / (w || 1) * 0.5 + 0.52;
          return pick(POT, l, x, y);
        });
      }
      seg(11, 24, 9.2, 31, C.P4);
      seg(12, 41.8, 17, 43.2, C.P0);
    }, C.K, 1);

    // 3. 釉薬スレートブルーの丸い磁器ピッチャー本体
    part(() => {
      // 素焼きの足高台（底の温かな土色）
      oval(28.5, 53.5, 11.2, 4.2, (x, y) => {
        const dx = (x - 28.5) / 11.2;
        if (y > 55) return C.F0;
        return pick(FOOT, 0.56 - dx * 0.48, x, y);
      });
      // ふっくら胴体
      for (let y = 16; y <= 53; y++) {
        const v = (y - 16) / 37; // 0..1
        // 丸みのある瓶シルエット
        const rx = v < 0.24 ? 10.6 - v * 2.2
                 : v < 0.62 ? 10.1 + Math.sin((v - 0.24) / 0.38 * Math.PI * 0.65) * 6.4
                 : 16.2 - Math.pow((v - 0.62) / 0.38, 1.45) * 5.8;
        const cx = 27.5 + (v < 0.22 ? (0.22 - v) * 4 : Math.sin(v * Math.PI) * 1.1);
        for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
          const nu = (x - cx) / rx;
          const nv = v - 0.35;
          let l = 0.56 - nu * 0.48 - nv * 0.16;
          // 釉薬の明るい縦光沢帯
          if (nu > -0.60 && nu < -0.35 && v > 0.22 && v < 0.80) l += 0.30;
          // 素焼きとの境目化粧ライン
          const col = y >= 50 ? pick(FOOT, 0.48 - nu * 0.44, x, y) : pick(POT, l, x, y);
          px(x, y, col);
        }
      }
      // 胴体左上のつやつや釉薬ハイライト
      seg(19.5, 31, 18.2, 40, C.P4, 2);
      px(20.5, 29, C.S4);
      // 丸い注ぎ口リップ（右上方へ張り出す）
      poly([[33, 18], [46.5, 19.5], [47.5, 23.0], [39.5, 29.0], [31, 27.0]], C.P2);
      seg(34, 19, 45.8, 20.4, C.P4);
      seg(39, 28, 46.8, 23.0, C.P0);
    }, C.K, 1);

    // 4. 開口部・艶やかにぷるんと波打つ真っ白な磁器泥漿（液面！）
    part(() => {
      // ピッチャー口の淵（外枠）
      oval(28.5, 17.6, 11.4, 5.2, C.P2);
      oval(28.5, 16.9, 10.6, 4.4, C.P4);
      // 中の真っ白な泥漿液面（ぷるんと波打つ）
      const wobble = Math.sin(ph) * 0.9;
      oval(29.0, 17.5 + wobble * 0.35, 9.6, 3.6, (x, y) => {
        const dx = (x - 29.0) / 9.6, dy = (y - (17.5 + wobble * 0.35)) / 3.6;
        const ring = Math.sin((Math.sqrt(dx * dx + dy * dy) * 7.5 - ph * 1.0));
        if (dx < -0.1 && dy < 0.05 && ring > 0.35) return C.S4;
        if (dy > 0.55) return C.S0;
        if (ring < -0.45) return C.S1;
        return dy < -0.1 ? C.S4 : C.S3;
      });
      // とろり液面の上を走る細い光沢帯
      const gx = 26 + Math.sin(ph) * 2.5;
      seg(gx - 2, 16.5, gx + 2, 16.2, C.S4);
      // 注ぎ口へ向かって流れ出す真っ白な厚みのある泥漿帯
      poly([
        [34.5, 16.0], [45.0, 18.8], [48.2, 22.0], [49.8, 26.8],
        [46.0, 27.6], [44.2, 23.8], [39.5, 22.0], [34.0, 19.6]
      ], C.S3);
      // 液の流れの丸い立体シェーディング
      cap(37.5, 18.4, 46.8, 22.4, 2.2, 2.7, (x, y, ex, ey, w) => {
        if (ey < -w * 0.25) return C.S4;
        if (ey > w * 0.45) return C.S1;
        return C.S3;
      });
      seg(36, 17.5, 45.2, 20.6, C.S4);
      seg(35, 20.2, 43.2, 23.2, C.S0);
    }, C.K, 1);

    // 5. 注ぎ口からとろりと垂れてゆっくり伸びる真っ白な泥漿の雫！
    part(() => {
      const topX = 48.2, topY = 24.5;
      // 常時かかっている丸い受け唇の粘り溜まり
      const bulb = 3.3 + (t >= 28 && t < 38 ? (1 - (t - 28) / 10) * 0.9 : 0);
      oval(topX, topY + 2.0, bulb, 4.2, (x, y) => {
        const dx = (x - topX) / bulb;
        if (dx < -0.25 && y < topY + 2.8) return C.S4;
        return dx > 0.35 ? C.S1 : dx > 0.65 ? C.S0 : C.S3;
      });
      // ゆっくり伸びる液糸＋ぷっくり雫（0..27）
      if (t < 28) {
        const len = 3.0 + stretch * 17.0;
        const neck = Math.max(0.85, 2.1 - stretch * 1.15);
        const dropR = 2.2 + stretch * 1.35;
        const dropY = topY + 3.0 + len;
        const dropX = topX + sway * stretch * 0.8;
        // 細く滑らかな泥漿の糸
        cap(topX, topY + 2.5, dropX, dropY - 2.2, neck, Math.max(0.65, neck * 0.58), (x, y, ex) => {
          return ex < -0.25 ? C.S4 : ex > 0.55 ? C.S1 : C.S3;
        });
        // ぷっくり光る雫
        oval(dropX, dropY, dropR, dropR * 1.28, (x, y) => {
          const dx = (x - dropX) / dropR, dy = (y - dropY) / (dropR * 1.28);
          if (dx > 0.42 || dy > 0.58) return C.S1;
          if (dx < -0.2 && dy < -0.15) return C.S4;
          return dy > 0.25 ? C.S2 : C.S3;
        });
        px(dropX - dropR * 0.38, dropY - dropR * 0.35, C.S4);
      }
      // 離れて落ちる真っ白な雫（28..39）
      if (falling) {
        const dropY = 44.5 + fallP * fallP * 11.5;
        const dropX = topX + sway * 0.4;
        const r = 3.1;
        oval(dropX, dropY, r * 0.92, r * 1.18, (x, y) => {
          const dx = (x - dropX) / r, dy = (y - dropY) / (r * 1.2);
          if (dx > 0.45 || dy > 0.6) return C.S1;
          if (dx < -0.18 && dy < -0.12) return C.S4;
          return C.S3;
        });
        px(dropX - 1.0, dropY - 1.0, C.S4);
        // 切れた直後のちび粘りヒゲ
        if (t < 33) {
          const rec = (1 - (t - 28) / 5) * 4.5;
          cap(topX, topY + 3.0, topX, topY + 3.5 + rec, 1.4, 0.7, C.S3);
        }
      }
      // 着弾の小さなはね（37..42）
      if (t >= 37 && t <= 42) {
        const sp = (t - 37) / 5;
        const h = Math.sin(sp * Math.PI) * 5.0;
        const d = sp * 6.5;
        oval(topX - d - 2, 55.2 - h, 1.1, 1.1, C.S4);
        oval(topX + d + 2, 55.2 - h * 0.85, 1.1, 1.1, C.S3);
      }
    }, C.K, 1);

    // 陶磁器泥漿の艶きらめきドット
    const tw = t >= 12 && t <= 22 ? Math.sin((t - 12) / 10 * Math.PI) : 0;
    if (tw > 0.3) {
      const gx = 46, gy = 20;
      main[gy * N + gx] = C.S4;
      if (tw > 0.65) {
        main[gy * N + gx - 1] = C.G1;
        main[gy * N + gx + 1] = C.G1;
        main[(gy - 1) * N + gx] = C.G1;
        main[(gy + 1) * N + gx] = C.G1;
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return porcelain_slip_pitcher_16bit;
},
function(){
const jade_ribbon_chakram_16bit = (() => {
  // 翡翠輪と赤い房の舞踏戦輪　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#1d1424",
    J0: "#0a2e2c", J1: "#10594b", J2: "#1e8f70", J3: "#46c796", J4: "#9df0c6", J5: "#e6fff2",
    G0: "#593514", G1: "#996420", G2: "#dbab3f", G3: "#ffe68c",
    R0: "#4c0a1e", R1: "#8a152e", R2: "#cc2336", R3: "#f04c52", R4: "#ff9685"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 0.5;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) px(x, y, typeof c === "function" ? c(x, y, ex, ey, w, t) : c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(ramp, l, x, y) {
    const b = ((y & 1) * 2 + ((x + y) & 1) - 1.5) * 0.08;
    const i = Math.floor((l + b) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }

  const JADE = [C.J0, C.J1, C.J2, C.J3, C.J4];
  const GOLD = [C.G0, C.G1, C.G2, C.G3];
  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];

  function drawScene(t) {
    const ph = t / 48 * Math.PI * 2;
    const spin = ph; // 48コマで滑らかに1回転
    const cx = 29, cy = 28 + Math.sin(ph * 2) * 0.8;
    const outerR = 19.2, innerR = 11.4;

    // 1. 後ろ側を優雅にたなびく赤い絹のリボン（副帯）
    part(() => {
      const steps = 18;
      let px0 = cx + 9, py0 = cy + 14.5;
      for (let i = 1; i <= steps; i++) {
        const s = i / steps;
        const nx = cx + 9 + s * 22.0 + Math.sin(ph * 2 - s * 4.2) * 2.0 * s;
        const ny = cy + 14.5 + s * 6.5 - Math.sin(ph * 2 - s * 3.8 + 0.6) * 4.4 * s;
        const w = 2.6 - s * 1.1;
        const crest = Math.cos(ph * 2 - s * 4.2);
        cap(px0, py0, nx, ny, w, w * 0.96, (x, y, ex, ey) => {
          if (ey < -w * 0.25 && crest > -0.1) return C.R4;
          if (ey > w * 0.35 || crest < -0.45) return C.R1;
          return crest > 0.2 ? C.R3 : C.R2;
        });
        px0 = nx; py0 = ny;
      }
      // 細リボンの金の小玉
      px(px0, py0, C.G3);
    }, C.K, 1);

    // 2. 深い翡翠色の滑らかな舞踏戦輪（くるくる回転！）
    part(() => {
      const rMin = Math.floor(cy - outerR - 1), rMax = Math.ceil(cy + outerR + 1);
      const cMin = Math.floor(cx - outerR - 1), cMax = Math.ceil(cx + outerR + 1);
      for (let y = rMin; y <= rMax; y++) {
        for (let x = cMin; x <= cMax; x++) {
          const dx = x - cx, dy = y - cy;
          const r = Math.sqrt(dx * dx + dy * dy);
          if (r < innerR || r > outerR) continue;
          const ang = Math.atan2(dy, dx);
          // 回転角度（くるくる感）
          const ra = ang - spin;
          const nr = (r - innerR) / (outerR - innerR); // 0=内縁, 1=外刃
          // 滑らかな玉石のベベル陰影＋回転する模様艶
          const dir = -0.6 * Math.cos(ang) - 0.72 * Math.sin(ang);
          const ridge = 1 - Math.abs(nr - 0.45) * 1.9;
          const swirl = Math.sin(ra * 4) * 0.14;
          let l = 0.46 + dir * 0.26 + ridge * 0.24 + swirl;

          // 4ヶ所の黄金象嵌ノッチ（回転がひと目でわかる！）
          const mod4 = (((ra * 2 / Math.PI) % 1) + 1) % 1;
          const isBand = mod4 < 0.12 || mod4 > 0.88;
          const isGoldInlay = isBand && nr > 0.12 && nr < 0.84;
          // 刃先の鋭い翡翠リム
          let col;
          if (isGoldInlay) {
            col = pick(GOLD, 0.42 + dir * 0.35 + (nr < 0.5 ? 0.18 : -0.1), x, y);
          } else if (nr < 0.12) {
            col = dir > 0.2 ? C.J3 : C.J0;
          } else if (nr > 0.86) {
            // 外周の研ぎ澄まされた刃の艶（回転するきらめき）
            const edgeGleam = Math.sin(ra * 2 + 0.5);
            col = edgeGleam > 0.55 || dir > 0.35 ? C.J5 : edgeGleam > -0.2 ? C.J3 : C.J1;
          } else {
            col = pick(JADE, l, x, y);
          }
          // 内側の細い金輪ライン
          if (!isGoldInlay && nr > 0.14 && nr < 0.24) col = dir > 0 ? C.G2 : C.G1;
          px(x, y, col);
        }
      }
      // くるくる移動する刃先ハイライト閃光（2点）
      for (let k = 0; k < 2; k++) {
        const ga = spin + k * Math.PI + 0.6;
        for (let d = -2; d <= 2; d++) {
          const a = ga + d * 0.08;
          const rx = cx + Math.cos(a) * (outerR - 1.2);
          const ry = cy + Math.sin(a) * (outerR - 1.2);
          px(rx, ry, Math.abs(d) <= 1 ? C.J5 : C.J4);
        }
      }
    }, C.K, 1);

    // 3. 翡翠輪へ結ばれた赤い飾り結び＋金の留め玉＋優雅にたなびく赤い絹房！
    const knotX = cx + 8.5, knotY = cy + 14.0;
    part(() => {
      // 翡翠輪をぐるりと巻く赤い紐
      cap(knotX - 2.2, knotY - 4.2, knotX + 0.5, knotY + 0.4, 2.0, 2.0, C.R2);
      seg(knotX - 1.6, knotY - 3.6, knotX - 0.1, knotY - 0.8, C.R4);
      // 盤長結び風の小さな花結び（中央の可愛い飾り）
      oval(knotX, knotY + 1.5, 4.1, 3.0, C.R2);
      oval(knotX - 2.0, knotY + 0.9, 1.8, 1.6, C.R3);
      oval(knotX + 2.0, knotY + 0.9, 1.8, 1.6, C.R1);
      oval(knotX - 0.5, knotY + 2.6, 1.6, 1.3, C.R3);
      px(knotX - 1.8, knotY + 0.5, C.R4);
      px(knotX, knotY + 1.5, C.G2);
      // 金の飾り留めキャップ（房の付け根）
      const capX = knotX + 1.8 + Math.sin(ph) * 0.8;
      const capY = knotY + 5.2;
      cap(knotX + 0.6, knotY + 3.0, capX, capY, 1.9, 2.8, (x, y, ex) => ex < -0.5 ? C.G3 : ex > 0.7 ? C.G0 : C.G2);
      oval(capX, capY + 0.5, 3.1, 1.7, C.G2);
      px(capX - 1.3, capY, C.G3);

      // 房（豊かな赤い絹糸の束が2波でしなやかにたなびく！）
      const strands = 7;
      for (let st = 0; st < strands; st++) {
        const u = (st / (strands - 1)) * 2 - 1; // -1..1
        let sx = capX + u * 2.2, sy = capY + 1.2;
        for (let segIdx = 1; segIdx <= 9; segIdx++) {
          const s = segIdx / 9;
          const drift = Math.sin(ph * 2 - s * 2.8 + u * 0.35) * 3.8 * s;
          const nx = capX + u * (2.2 + s * 4.4) + s * 7.5 + drift;
          const ny = capY + 1.2 + s * 11.8 - s * Math.abs(u) * 1.1;
          const col = st <= 1 ? (s < 0.72 ? C.R4 : C.R3)
                    : st === 2 ? C.R3
                    : st === 3 ? (segIdx % 2 === 0 ? C.R2 : C.R3)
                    : st === 4 ? C.R2
                    : st === 5 ? C.R1
                    : C.R0;
          seg(sx, sy, nx, ny, col, segIdx < 6 ? 2 : 1);
          if (st % 2 === 1 && segIdx > 2 && segIdx < 9) px(nx + 0.5, ny + 0.2, C.R0);
          sx = nx; sy = ny;
        }
      }
    }, C.K, 1);

    // 4. 回転の気流を感じるきらり風軌跡＆翡翠の閃光星
    const sparkA = ph * 2;
    for (let k = 0; k < 2; k++) {
      const a = sparkA + k * Math.PI - 0.5;
      const sx = Math.round(cx + Math.cos(a) * (outerR + 3.0));
      const sy = Math.round(cy + Math.sin(a) * (outerR + 3.0));
      const sz = ((t + k * 24) % 48) < 16 ? 2 : 1;
      if (sx >= 5 && sx <= N - 6 && sy >= 5 && sy <= N - 6) {
        if (sz === 2) {
          main[sy * N + sx] = C.J5;
          main[sy * N + sx - 1] = C.J4;
          main[sy * N + sx + 1] = C.J4;
          main[(sy - 1) * N + sx] = C.J4;
          main[(sy + 1) * N + sx] = C.J4;
        } else {
          main[sy * N + sx] = C.J4;
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return jade_ribbon_chakram_16bit;
},
function(){
const tin_can_pyramid_toss_16bit = (() => {
  // 積み上げた空き缶倒しゲーム　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#221626",
    M0: "#495266", M1: "#7f8fa8", M2: "#b9c8db", M3: "#eef4ff",
    R0: "#631325", R1: "#a62231", R2: "#e04146", R3: "#ff9085",
    B0: "#14275c", B1: "#214e9e", B2: "#3b89db", B3: "#8bd0ff",
    Y0: "#783f11", Y1: "#bd7819", Y2: "#f0b92b", Y3: "#ffeb82",
    W0: "#b8c3d6", W1: "#f5f8ff",
    T0: "#3d2219", T1: "#693b29", T2: "#995c3f", T3: "#c98a5e",
    S0: "#ffe26b", S1: "#fff8cf"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const RAMP = {
    R: [C.R0, C.R1, C.R2, C.R3],
    B: [C.B0, C.B1, C.B2, C.B3],
    Y: [C.Y0, C.Y1, C.Y2, C.Y3]
  };
  const METAL = [C.M0, C.M1, C.M2, C.M3];

  function drawCan(cx, cy, tilt, colorKey) {
    const r = RAMP[colorKey];
    const hw = 5.5, hh = 6.5;
    part(() => {
      if (Math.abs(tilt) < 0.01) {
        const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
        const y0 = Math.round(cy - hh), y1 = Math.round(cy + hh);
        for (let y = y0; y <= y1; y++) {
          const dy = y - cy;
          for (let x = x0; x <= x1; x++) {
            const nu = (x - cx) / hw;
            let col;
            if (y <= y0 + 1) col = nu < -0.25 ? C.M3 : nu < 0.35 ? C.M2 : C.M1;
            else if (y >= y1 - 1) col = nu < -0.2 ? C.M2 : nu < 0.45 ? C.M1 : C.M0;
            else if (Math.abs(dy) <= 1.0 && Math.abs(nu) < 0.55) col = nu < 0 ? C.W1 : C.W0;
            else {
              const rib = ((y - y0) % 2 === 0) ? 0.06 : -0.05;
              const l = 0.58 - nu * 0.50 + rib + (nu > -0.62 && nu < -0.35 ? 0.24 : 0);
              const idx = Math.floor(l * 4);
              col = r[idx < 0 ? 0 : idx > 3 ? 3 : idx];
            }
            px(x, y, col);
          }
        }
        // 中央ラベルの星マーク点
        px(Math.round(cx), Math.round(cy), r[2]);
        oval(cx, y0, 5.1, 1.4, C.M2);
        oval(cx - 0.8, y0 - 0.2, 2.4, 0.7, METAL[3]);
        return;
      }
      const ca = Math.cos(tilt), sa = Math.sin(tilt);
      for (let dy = -hh - 1; dy <= hh + 1; dy += 0.55) {
        for (let dx = -hw - 1; dx <= hw + 1; dx += 0.55) {
          if (Math.abs(dx) > hw || Math.abs(dy) > hh) continue;
          const nu = dx / hw;
          let col;
          if (dy < -hh + 1.8) col = nu < -0.25 ? C.M3 : nu < 0.35 ? C.M2 : C.M1;
          else if (dy > hh - 1.7) col = nu < -0.2 ? C.M2 : nu < 0.45 ? C.M1 : C.M0;
          else if (Math.abs(dy) < 1.1 && Math.abs(nu) < 0.5) col = nu < 0 ? C.W1 : C.W0;
          else {
            const l = 0.58 - nu * 0.50 + (nu > -0.62 && nu < -0.35 ? 0.24 : 0);
            const idx = Math.floor(l * 4);
            col = r[idx < 0 ? 0 : idx > 3 ? 3 : idx];
          }
          px(cx + dx * ca - dy * sa, cy + dx * sa + dy * ca, col);
        }
      }
      const tx = cx + (-hh + 0.4) * (-sa);
      const ty = cy + (-hh + 0.4) * ca;
      oval(tx, ty, 5.1, 1.5, C.M2);
      oval(tx - 0.8, ty - 0.2, 2.4, 0.8, METAL[3]);
    }, C.K, 1);
  }

  function drawScene(t) {
    // 1. 縁日の木の的台（ごくスリムな土台）
    part(() => {
      rect(13, 55, 48, 5, (x, y) => {
        if (y === 55) return C.T3;
        if (y === 56) return (x % 9 === 0) ? C.T1 : C.T2;
        if (y === 59) return C.T0;
        return C.T1;
      });
      rect(16, 56, 42, 1, C.T2);
      // 缶の落ち影
      for (const bx of [24, 37, 50]) {
        rect(bx - 4, 55, 9, 1, C.T0);
      }
    }, C.K, 1);

    // 2. 当たる瞬間（t=12）からの揺れ戻りアニメーション計算
    let topDx = 0, topDy = 0, topTilt = 0;
    let mlDx = 0, mlTilt = 0, mrDx = 0, mrTilt = 0;
    let botJitter = 0;
    if (t >= 12 && t <= 36) {
      const s = (t - 12) / 24;
      const damp = Math.pow(1 - s, 1.55);
      topDx = damp * Math.sin(s * Math.PI * 5.2) * 5.5 + damp * 2.2;
      topDy = -Math.abs(Math.sin(s * Math.PI * 3.0)) * damp * 5.5;
      topTilt = damp * Math.sin(s * Math.PI * 5.2) * 0.55;
      mlDx = -damp * Math.abs(Math.sin(s * Math.PI * 4.0)) * 2.2;
      mlTilt = -damp * Math.sin(s * Math.PI * 4.0) * 0.22;
      mrDx = damp * Math.abs(Math.sin(s * Math.PI * 4.0)) * 2.4;
      mrTilt = damp * Math.sin(s * Math.PI * 4.0) * 0.24;
      botJitter = (t < 18) ? Math.sin(t * 2.4) * 0.8 : 0;
    }

    // 3. ピラミッド状の空き缶6個（下3：赤黄青、中2：青赤、上1：黄）
    drawCan(24 + botJitter, 48.0, 0, "R");
    drawCan(37 + botJitter * 0.5, 48.0, 0, "Y");
    drawCan(50 - botJitter * 0.5, 48.0, 0, "B");

    drawCan(30.5 + mlDx, 34.4, mlTilt, "B");
    drawCan(43.5 + mrDx, 34.4, mrTilt, "R");

    drawCan(37.0 + topDx, 20.8 + topDy, topTilt, "Y");

    // 4. 当たった瞬間の弾け星（がらがらっ）
    if (t >= 12 && t <= 19) {
      const p = (t - 12) / 7;
      const sx = 28.5, sy = 21.5;
      for (let i = 0; i < 4; i++) {
        const a = Math.PI * (0.7 + i * 0.32);
        const r0 = 2 + p * 3.5, r1 = 5.5 + p * 4.5;
        seg(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0,
            sx + Math.cos(a) * r1, sy + Math.sin(a) * r1,
            i % 2 === 0 ? C.S1 : C.S0);
      }
    }

    // 5. 飛んで当たって弾み戻る赤いボール！
    let bx, by;
    if (t < 12) {
      const s = t / 12;
      bx = 10 + s * 17.5;
      by = 41 - 4 * s * (1 - s) * 14 - s * 19.5;
      // 小さな軌道ドット
      if (t >= 3) {
        px(bx - 5, by + 4, C.R3);
        px(bx - 9, by + 8, C.W1);
      }
    } else if (t < 34) {
      const s = (t - 12) / 22;
      bx = 27.5 - s * 17.5;
      by = 21.5 + s * s * 19.5 - Math.sin(s * Math.PI) * 7.5;
    } else {
      const s = (t - 34) / 14;
      bx = 10;
      by = 41 + Math.sin(s * Math.PI * 2) * 1.4;
    }
    part(() => {
      oval(bx, by, 5.2, 5.2, (x, y) => {
        const dx = (x - bx) / 5.2, dy = (y - by) / 5.2;
        const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        const l = -0.48 * dx - 0.52 * dy + 0.72 * z;
        if (dx > 0.1 && dy > 0.1 && l < 0.25) return C.R0;
        if (l < 0.45) return C.R1;
        if (l < 0.85) return C.R2;
        return C.R3;
      });
      // 白いパネル線＆丸い艶ハイライト
      px(bx - 2, by - 2, C.W1);
      px(bx - 1, by - 2, C.W1);
      px(bx - 2, by - 1, C.R3);
    }, C.K, 1);
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_can_pyramid_toss_16bit;
},
function(){
const relic_socket_slot_ui_16bit = (() => {
  // 遺物を嵌める三連宝石ソケットUI　12fps・48コマ
  const N = 68;
  const PAL = {
    K: "#1b1626",
    S0: "#282e42", S1: "#495470", S2: "#7d8bab", S3: "#b7c6de", S4: "#eef4ff",
    D0: "#12101c", D1: "#211d30", D2: "#35304a",
    R0: "#4c0a22", R1: "#8f1530", R2: "#d62943", R3: "#ff6b74", R4: "#ffdad6",
    B0: "#0e1e4f", B1: "#1c459c", B2: "#3280eb", B3: "#75c9ff", B4: "#e3f9ff",
    G0: "#63380d", G1: "#b37317", G2: "#edc034", G3: "#fff099", G4: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {};
  for (const k in PAL) C[k] = rgb(PAL[k]);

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
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = N, hi = 0;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[j], b = p[i];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(draw, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - t), y0 = Math.max(1, by0 - t);
    const x1 = Math.min(N - 2, bx1 + t), y1 = Math.min(N - 2, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        for (let k = 1; k <= t; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < N && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * N]) || (y + k < N && temp[i + k * N])) {
            main[i] = edge;
            break;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawGem(cx, cy, ramp, sheenShift) {
    const R = 5.9;
    oval(cx, cy, R, R, (x, y) => {
      const dx = (x - cx) / R, dy = (y - cy) / R;
      const d = Math.sqrt(dx * dx + dy * dy);
      // 8角テーブルカット風ファセット
      if (Math.abs(dx) < 0.44 && Math.abs(dy) < 0.44) {
        const band = dx + dy - sheenShift;
        if (band > -0.2 && band < 0.2) return ramp[4];
        return dx < 0 && dy < 0 ? ramp[3] : ramp[2];
      }
      if (d > 0.85) return dy > 0.25 ? ramp[0] : ramp[1];
      if (dx + dy < -0.35) return ramp[3];
      if (dx + dy > 0.42) return ramp[0];
      return ramp[2];
    });
    // きりりとした白光点
    px(cx - 2, cy - 2, ramp[4]);
    px(cx - 1, cy - 2, ramp[3]);
    px(cx - 2, cy - 1, ramp[3]);
  }

  function drawScene(t) {
    const ph = t / 48 * Math.PI * 2;
    const pulse = (Math.sin(ph * 2) + 1) * 0.5; // ふんわり2回点滅
    const cy = 36;
    const sx = [18, 34, 50];

    // 1. 重厚な銀枠プレート本体（上下の飾り紋＋左右の飾り翼付き）
    part(() => {
      // 上下センター飾り（遺物UIらしい品格）
      poly([[29, 24], [34, 17], [39, 24]], C.S2);
      poly([[31, 24], [34, 19], [37, 24]], C.S3);
      px(34, 20, C.S4);
      poly([[29, 48], [34, 54], [39, 48]], C.S1);
      poly([[31, 48], [34, 52], [37, 48]], C.S2);

      // 左右の飾り耳
      poly([[6, 36], [10, 29], [12, 43]], C.S1);
      poly([[8, 36], [10, 31], [11, 36]], C.S3);
      poly([[62, 36], [58, 29], [56, 43]], C.S1);
      poly([[60, 36], [58, 31], [57, 36]], C.S3);

      // メイン横帯フレーム
      rect(9, 26, 50, 20, (x, y) => {
        if (y === 26 || y === 27) return x < 55 ? C.S4 : C.S3;
        if (y === 44 || y === 45) return C.S0;
        if (y >= 29 && y <= 42 && x >= 11 && x <= 56) return C.D1;
        return y < 35 ? C.S2 : C.S1;
      });
      // 角カット＆内側面取り銀ライン
      rect(10, 25, 48, 1, C.S3);
      rect(10, 46, 48, 1, C.S0);
      seg(11, 28, 56, 28, C.S0);
      seg(11, 43, 56, 43, C.S3);
      // 3つの丸い銀ベゼル（重厚リング）
      for (let i = 0; i < 3; i++) {
        oval(sx[i], cy, 9.2, 9.2, (x, y) => {
          const dx = x - sx[i], dy = y - cy;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > 8.1) return dy > 2 ? C.S0 : dy < -3 ? C.S4 : C.S2;
          return dx + dy < -2 ? C.S4 : dx + dy > 3 ? C.S0 : C.S2;
        });
        // 4ヶ所の留め鋲（小さな銀の爪）
        for (const [ox, oy] of [[0, -8], [0, 8], [-8, 0], [8, 0]]) {
          px(sx[i] + ox, cy + oy, oy < 0 || ox < 0 ? C.S4 : C.S1);
        }
      }
      // プレート四隅の小さな鋲
      for (const [rx, ry] of [[11, 27], [56, 27], [11, 44], [56, 44]]) {
        px(rx, ry, C.S4);
      }
    }, C.K, 1);

    // 2. 左・中央の丸い宝石＆右の黄金色に点滅する空き窪み
    for (let i = 0; i < 3; i++) {
      oval(sx[i], cy, 6.7, 6.7, C.D0);
    }

    // 左：ルビー赤の宝石
    const shR = ((t % 48) / 14) - 1.2;
    drawGem(sx[0], cy, [C.R0, C.R1, C.R2, C.R3, C.R4], shR);
    // 中央：サファイア青の宝石
    const shB = (((t + 24) % 48) / 14) - 1.2;
    drawGem(sx[1], cy, [C.B0, C.B1, C.B2, C.B3, C.B4], shB);

    // 右：空き窪み＋ふんわり黄金色の点滅リング！
    const ex = sx[2];
    oval(ex, cy, 6.1, 6.1, (x, y) => {
      const dx = x - ex, dy = y - cy;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > 4.6) return pulse > 0.65 ? C.G3 : pulse > 0.3 ? C.G2 : C.G1;
      if (d > 3.5) return pulse > 0.55 ? C.G2 : C.D2;
      return C.D0;
    });
    // 窪みの中の黄金十字ルーンスロット
    const crossCol = pulse > 0.7 ? C.G4 : pulse > 0.4 ? C.G3 : pulse > 0.15 ? C.G2 : C.G0;
    for (let k = -2; k <= 2; k++) {
      px(ex + k, cy, Math.abs(k) === 0 && pulse > 0.5 ? C.G4 : crossCol);
      px(ex, cy + k, Math.abs(k) === 0 && pulse > 0.5 ? C.G4 : crossCol);
    }

    // 黄金色にふんわり点滅する外周オーラ＆爪の輝き
    if (pulse > 0.22) {
      for (let a = 0; a < 16; a++) {
        const ang = a / 16 * Math.PI * 2 + ph * 0.5;
        const r = 8.4;
        const gx = Math.round(ex + Math.cos(ang) * r);
        const gy = Math.round(cy + Math.sin(ang) * r);
        main[gy * N + gx] = pulse > 0.72 && a % 2 === 0 ? C.G4 : pulse > 0.45 ? C.G3 : C.G2;
      }
    }

    // 3. 右の空き枠の上で「ここに入れて！」と優しく上下する黄金ダイヤ矢印
    const bob = Math.round(Math.sin(ph * 2) * 1.8);
    const ay = 19 + bob;
    part(() => {
      poly([[ex - 4, ay - 3], [ex + 4, ay - 3], [ex, ay + 2]], pulse > 0.45 ? C.G3 : C.G2);
      poly([[ex - 2, ay - 2], [ex + 2, ay - 2], [ex, ay]], pulse > 0.35 ? C.G4 : C.G3);
      px(ex, ay - 5, pulse > 0.55 ? C.G4 : C.G2);
    }, C.K, 1);

    // さりげない宝石きらめき星（左・中）
    const st1 = Math.max(0, Math.sin((t - 6) / 10 * Math.PI));
    if (t >= 6 && t <= 16 && st1 > 0.4) {
      main[(cy - 3) * N + (sx[0] - 3)] = C.G4;
      main[(cy - 3) * N + (sx[0] - 2)] = C.R4;
      main[(cy - 2) * N + (sx[0] - 3)] = C.R4;
    }
    const st2 = Math.max(0, Math.sin((t - 30) / 10 * Math.PI));
    if (t >= 30 && t <= 40 && st2 > 0.4) {
      main[(cy - 3) * N + (sx[1] - 3)] = C.G4;
      main[(cy - 3) * N + (sx[1] - 2)] = C.B4;
      main[(cy - 2) * N + (sx[1] - 3)] = C.B4;
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return relic_socket_slot_ui_16bit;
}
]);
