window.pixelBatch("9181-16bit",[
function(){
const tool_tent_pack_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const rgbCache = {};
  const K = "#251728";

  const C = {
    K,
    G0: "#173322", G1: "#234f30", G2: "#35733d", G3: "#569e4a", G4: "#84c960", G5: "#c2e88c",
    F0: "#7a684b", F1: "#a68f68", F2: "#d1ba8a", F3: "#f0e1ba",
    L0: "#381b10", L1: "#5e2e18", L2: "#8c4a24", L3: "#bf7236", L4: "#e5a35a",
    B0: "#5e330d", B1: "#995716", B2: "#d99221", B3: "#ffd14a", B4: "#fff5b8",
    M0: "#384159", M1: "#647291", M2: "#9eb0cc", M3: "#e8f2ff",
    W: "#fffefd"
  };

  function toU32(hex) {
    let v = rgbCache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = rgbCache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.25) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          let hit = false;
          if (thick === 1) {
            hit = !!(tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]);
          } else {
            outer: for (let dy = -thick; dy <= thick; dy++) {
              for (let dx = -thick; dx <= thick; dx++) {
                if (dx * dx + dy * dy <= thick * thick + 1 && tmp[i + dy * S + dx]) {
                  hit = true; break outer;
                }
              }
            }
          }
          if (hit) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const ny = y + dy, nx = x + dx;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1) {
              if (tmp[ny * S + nx]) { hit = true; break outer; }
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function rect(t, x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(t, x + i, y + j, c);
  }
  function seg(t, x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(t, x, y, c);
      else rect(t, Math.round(x - w / 2 + 0.5), Math.round(y - w / 2 + 0.5), w, w, c);
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const G_RAMP = [U.G0, U.G1, U.G2, U.G3, U.G4, U.G5];
  const F_RAMP = [U.F0, U.F1, U.F2, U.F3];
  const L_RAMP = [U.L0, U.L1, U.L2, U.L3, U.L4];
  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4];
  const M_RAMP = [U.M0, U.M1, U.M2, U.M3];

  function drawScene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph)) * -3);
    const squash = (f % 24 < 3) ? 1 : 0;
    const oy = 3 + bounce;
    const sx = 1 + squash * 0.03;
    const sy = 1 - squash * 0.04;

    const map = (x, y) => [Math.round(34 + (x - 34) * sx), Math.round(38 + (y - 38) * sy + oy)];
    const mpx = (t, x, y, c) => { const p = map(x, y); px(t, p[0], p[1], c); };

    // Top carry handle & brass D-rings
    addLayer((t) => {
      for (let a = 0; a <= 40; a++) {
        const ang = Math.PI + a / 40 * Math.PI;
        const hx = 34 + Math.cos(ang) * 14;
        const hy = 25 + Math.sin(ang) * 11;
        for (let r = -1.6; r <= 1.6; r += 0.6) {
          const rx = hx + Math.cos(ang) * r;
          const ry = hy + Math.sin(ang) * r;
          const col = ry < 16 ? U.L4 : r < 0 ? U.L3 : r > 0.7 ? U.L0 : U.L2;
          mpx(t, rx, ry, col);
        }
      }
      // Leather grip wrap at peak
      for (let x = 29; x <= 39; x++) {
        for (let y = 12; y <= 17; y++) {
          const l = 0.85 - (y - 12) * 0.14 - Math.abs(x - 34) * 0.03;
          mpx(t, x, y, pick(L_RAMP, l, x, y, 0.2));
        }
      }
      mpx(t, 31, 13, U.L4); mpx(t, 32, 13, U.L4); mpx(t, 33, 13, U.L4);
      mpx(t, 30, 14, U.L0); mpx(t, 38, 14, U.L0);
    }, U.K, 1);

    // Rolled sleeping tent body (angled cylinder, slight 3/4 tilt)
    const xL = 17, xR = 51;
    const rx = 10, ry = 15;
    const ang = -0.14;
    const cosA = Math.cos(ang), sinA = Math.sin(ang);

    // Back-side tucked groundsheet stakes behind pack
    addLayer((t) => {
      for (let s = -22; s <= 18; s++) {
        const px0 = 33 + s * 0.96, py0 = 19 - s * 0.15;
        mpx(t, px0, py0, U.M2);
        mpx(t, px0, py0 + 1, U.M1);
        mpx(t, px0, py0 + 2, U.M0);
      }
      mpx(t, 12, 22, U.M3); mpx(t, 13, 22, U.M3); mpx(t, 11, 23, U.M2);
      mpx(t, 51, 17, U.B3); mpx(t, 52, 17, U.B2); mpx(t, 51, 18, U.B1);
    }, U.K, 1);

    // Main canvas cylinder body
    addLayer((t) => {
      for (let y = 14; y <= 58; y++) {
        for (let x = 7; x <= 61; x++) {
          const dx = x - 34, dy = y - 37;
          const u = dx * cosA + dy * sinA;
          const v = -dx * sinA + dy * cosA;
          let inside = false;
          let nv = v / ry;
          let seamEnd = false;
          if (u >= -18 && u <= 18 && Math.abs(v) <= ry) {
            inside = true;
          }
          // Right rounded cap
          const duR = (u - 18) / (rx * 0.72);
          const dvR = v / ry;
          if (duR * duR + dvR * dvR <= 1) { inside = true; seamEnd = u > 18; }
          // Left spiral cap base
          const duL = (u + 18) / rx;
          const dvL = v / ry;
          if (duL * duL + dvL * dvL <= 1) inside = true;

          if (!inside) continue;
          const z = Math.sqrt(Math.max(0, 1 - nv * nv));
          let l = 0.25 - 0.56 * nv + 0.42 * z - (u / 48) * 0.14;
          // Canvas folds & wrinkles near straps
          const crease = Math.sin((u + 18) * 0.28) * 0.05 + Math.cos(u * 0.55) * 0.03;
          l += crease;
          // Pinched cinch valleys right beside straps
          if (Math.abs(u + 9) < 3.4 || Math.abs(u - 9) < 3.4) l -= 0.11;
          if (Math.abs(u + 9) >= 3.4 && Math.abs(u + 9) < 5.5) l += 0.08;
          if (Math.abs(u - 9) >= 3.4 && Math.abs(u - 9) < 5.5) l += 0.08;
          if (seamEnd) l -= 0.08;
          // Sewn cloth seam along front-lower side
          const col = pick(G_RAMP, l, x, y, 0.28);
          mpx(t, x, y, col);
          if (Math.abs(v - 6.5) < 0.7 && u > -15 && u < 17) {
            mpx(t, x, y, ((Math.floor(u) & 2) === 0) ? U.G5 : U.G0);
          }
          // Canvas top stitched seam
          if (Math.abs(v + 10.5) < 0.65 && u > -15 && u < 17) {
            mpx(t, x, y, ((Math.floor(u) & 2) === 0) ? U.G1 : U.G4);
          }
          // Right cap fabric patch / reinforcement seam
          if (u > 18 && Math.abs(duR * duR + dvR * dvR - 0.55) < 0.14) {
            mpx(t, x, y, U.G1);
          }
        }
      }
      // Canvas rim folds along bottom
      for (let u = -16; u <= 16; u++) {
        const bx = 34 + u * cosA - 12 * sinA;
        const by = 37 + u * sinA + 12 * cosA;
        if ((u & 3) === 0) mpx(t, bx, by, U.G0);
      }
    }, U.K, 1);

    // Left spiral rolled-cloth face + center pole tip
    addLayer((t) => {
      const cxL = 34 - 18 * cosA, cyL = 37 - 18 * sinA;
      for (let y = 18; y <= 56; y++) {
        for (let x = 5; x <= 32; x++) {
          const dx = x - cxL, dy = y - cyL;
          const u = dx * cosA + dy * sinA;
          const v = -dx * sinA + dy * cosA;
          const rr = Math.sqrt((u / rx) ** 2 + (v / ry) ** 2);
          if (rr > 1.0) continue;
          const angle = Math.atan2(v / ry, u / rx);
          // Alternating green outer canvas and cream inner lining spiral
          const spiral = (rr * 3.4 + (angle + Math.PI) / (Math.PI * 2)) % 1;
          const l = 0.68 - 0.35 * (v / ry) - rr * 0.22;
          let col;
          if (rr > 0.86) {
            col = pick(G_RAMP, l - 0.08, x, y, 0.2);
          } else if (rr < 0.22) {
            col = pick(M_RAMP, 0.8 - (u + v) * 0.04, x, y, 0.15);
          } else if (spiral < 0.42) {
            col = pick(F_RAMP, l + 0.08, x, y, 0.2);
          } else {
            col = pick(G_RAMP, l - 0.14, x, y, 0.2);
          }
          // Crisp spiral seam lines
          if (rr > 0.24 && rr < 0.86 && (Math.abs(spiral - 0.42) < 0.07 || spiral < 0.07)) {
            col = U.G0;
          }
          mpx(t, x, y, col);
        }
      }
      // Metal tent pole tip peeking out center
      mpx(t, cxL - 1, cyL - 1, U.M3);
      mpx(t, cxL, cyL - 1, U.M2);
      mpx(t, cxL - 1, cyL, U.M1);
    }, U.K, 1);

    // Subtle pocket flap / woven rope tag on bottom front between straps
    addLayer((t) => {
      for (let y = 39; y <= 50; y++) {
        for (let x = 28; x <= 40; x++) {
          const dx = x - 34, dy = y - 37;
          const u = dx * cosA + dy * sinA;
          const v = -dx * sinA + dy * cosA;
          if (Math.abs(u) <= 4.5 && v >= 2 && v <= 10.5) {
            const edge = Math.abs(u) > 3.6 || v > 9.4;
            mpx(t, x, y, edge ? U.G0 : pick(G_RAMP, 0.62 - v * 0.03, x, y, 0.2));
          }
        }
      }
      mpx(t, 33, 42, U.B3); mpx(t, 34, 42, U.B2);
      mpx(t, 33, 43, U.B1); mpx(t, 34, 43, U.B0);
    }, U.K, 0);

    // Two brown leather straps wrapping tightly around the tent pack
    const strapOffsets = [-9, 9];
    const sweep = (f % 48) * 1.4 - 16;
    for (let sIdx = 0; sIdx < strapOffsets.length; sIdx++) {
      const su = strapOffsets[sIdx];
      addLayer((t) => {
        for (let y = 16; y <= 58; y++) {
          for (let x = 14; x <= 56; x++) {
            const dx = x - 34, dy = y - 37;
            const u = dx * cosA + dy * sinA;
            const v = -dx * sinA + dy * cosA;
            if (Math.abs(u - su) <= 2.6 && Math.abs(v) <= ry + 0.8) {
              const nv = v / (ry + 0.8);
              const z = Math.sqrt(Math.max(0, 1 - nv * nv));
              let l = 0.28 - 0.54 * nv + 0.44 * z;
              if (Math.abs(u - su) > 1.8) l -= 0.18;
              let col = pick(L_RAMP, l, x, y, 0.2);
              // Leather stitch dots
              if (Math.abs(Math.abs(u - su) - 1.5) < 0.45 && (Math.floor(v + 20) % 3 === 0)) {
                col = U.F2;
              }
              // Belt holes below buckle
              if (Math.abs(u - su) < 0.55 && v > 5.5 && v < 12 && (Math.floor(v) % 3 === 0)) {
                col = U.L0;
              }
              mpx(t, x, y, col);
            }
          }
        }
        // D-ring hanging strap brass tab on top
        const tx = 34 + su * cosA + 15 * sinA;
        const ty = 37 + su * sinA - 15 * cosA;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (Math.abs(dx) === 2 || Math.abs(dy) === 2) {
              mpx(t, tx + dx, ty + dy, dy < 0 ? U.B3 : U.B1);
            }
          }
        }
      }, U.K, 1);

      // Brass buckle on front of each strap
      const bx = Math.round(34 + su * cosA - 1 * sinA);
      const by = Math.round(37 + su * sinA + 1 * cosA);
      addLayer((t) => {
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const isFrame = Math.abs(dx) >= 2 || Math.abs(dy) >= 2.5;
            if (!isFrame) continue;
            let l = 0.72 - dy * 0.1 - dx * 0.06;
            const glintPos = (dx + dy) + (sIdx === 0 ? -sweep * 0.25 + 3 : -sweep * 0.25 + 8);
            const isGlint = Math.abs(glintPos) < 1.2 && f < 26;
            mpx(t, bx + dx, by + dy, isGlint ? U.B4 : pick(B_RAMP, l, bx + dx, by + dy, 0.12));
          }
        }
        // Center prong bar
        for (let dy = -1; dy <= 1; dy++) {
          mpx(t, bx, by + dy, dy <= 0 ? U.B3 : U.B1);
        }
        mpx(t, bx - 3, by - 3, U.W);
      }, U.K, 1);
    }

    // Loose leather strap tail curling subtly under right buckle
    const sway = Math.round(Math.sin(ph) * 1.4);
    addLayer((t) => {
      const tx = 34 + 9 * cosA - 15 * sinA;
      const ty = 37 + 9 * sinA + 15 * cosA;
      for (let i = 0; i <= 5; i++) {
        const px0 = tx + Math.round(i * 0.4 + sway * (i / 5));
        const py0 = ty + i;
        mpx(t, px0 - 1, py0, U.L2);
        mpx(t, px0, py0, i < 2 ? U.L3 : U.L1);
        mpx(t, px0 + 1, py0, U.L0);
      }
    }, U.K, 1);

    // Bold exterior 16bit silhouette outline
    outerOutline(U.K, 2);

    // Twinkling brass buckle sparkles
    const s1 = (f - 6 + 48) % 48;
    if (s1 < 9) star(22, 34 + bounce, [0, 1, 2, 3, 3, 2, 1, 0, 0][s1], U.B4);
    const s2 = (f - 20 + 48) % 48;
    if (s2 < 9) star(46, 30 + bounce, [0, 1, 2, 3, 2, 1, 1, 0, 0][s2], U.B4);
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
return tool_tent_pack_16bit;
},
function(){
const tool_iron_shovel_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    R0: "#4f1022", R1: "#871b28", R2: "#c22b33", R3: "#e85046", R4: "#ff8c69", R5: "#ffd1ba",
    W0: "#3b1e12", W1: "#63351b", W2: "#8f5126", W3: "#bd7438", W4: "#e3a45f",
    I0: "#242c3d", I1: "#3e4b66", I2: "#647696", I3: "#94a8c7", I4: "#c9daf0", I5: "#f5fbff",
    B0: "#5e320d", B1: "#a36019", B2: "#e09f2a", B3: "#ffd863",
    Y: "#fff8bd", W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const R_RAMP = [U.R0, U.R1, U.R2, U.R3, U.R4, U.R5];
  const W_RAMP = [U.W0, U.W1, U.W2, U.W3, U.W4];
  const I_RAMP = [U.I0, U.I1, U.I2, U.I3, U.I4, U.I5];

  function drawScene(f) {
    const bob = Math.round(Math.sin(f / 48 * Math.PI * 2) * 1.1);
    const inv = Math.SQRT1_2;
    // Axis unit vectors: u goes from bottom-left (blade tip) toward top-right (D-grip)
    const cx = 34, cy = 34 + bob;
    const toLocal = (x, y) => {
      const dx = x - cx, dy = y - cy;
      return [(dx - dy) * inv, (dx + dy) * inv];
    };

    // 1. Iron spade blade (u: -32 .. -2)
    addLayer((t) => {
      for (let y = 20; y <= 63; y++) {
        for (let x = 5; x <= 46; x++) {
          const [u, v] = toLocal(x, y);
          if (u < -32.5 || u > -2.5) continue;
          let halfW = 0;
          if (u >= -10) {
            // Rounded square shoulder tapering slightly into footrest lip
            const tt = (-u - 2.5) / 7.5;
            halfW = 9.5 + tt * 2.2;
            // Shoulder rolled lip
            if (u > -5.5 && Math.abs(v) > 3.5) halfW = 11.4;
          } else {
            // Classic pointed spade taper
            const tt = (u + 32.5) / 22.5;
            halfW = 11.7 * Math.pow(Math.max(0, tt), 0.62);
          }
          if (Math.abs(v) > halfW) continue;

          // Center ridge shading: left-top facet catches bright sky, right-bottom facet darker steel
          const edgeDist = halfW - Math.abs(v);
          const ridge = 1 - Math.min(1, Math.abs(v) / 2.2);
          let l = v < 0 ? 0.62 + 0.14 * (1 - Math.abs(v) / (halfW || 1)) : 0.34 - 0.1 * (Math.abs(v) / (halfW || 1));
          if (Math.abs(v) < 1.1 && u < -5) l = v < 0 ? 0.85 : 0.28;
          // Forged shoulder bend shadow & bevel highlight
          if (u > -6.5) l = v < 0 ? 0.72 : 0.22;
          if (u > -5.5 && u < -3.0 && Math.abs(v) > 4.2) l = v < 0 ? 0.9 : 0.14;
          // Beveled cutting edge bright rim along spade curve
          if (edgeDist < 2.2 && u < -8) {
            l = v < 0 ? 0.88 : 0.68;
          }
          // Subtle iron hammered flecks
          if (((x * 13 + y * 7) % 29) === 0 && u < -9 && edgeDist > 3) l -= 0.09;
          if (((x * 17 + y * 11) % 31) === 0 && u < -9 && edgeDist > 3) l += 0.08;

          // Moving white metallic sheen sweeping cleanly along the blade toward the pointed tip
          const shinePhase = (f % 48);
          if (shinePhase < 22) {
            const bandPos = -2 - shinePhase * 1.55;
            const dBand = Math.abs((u + v * 0.45) - bandPos);
            if (dBand < 2.8) l = dBand < 1.3 ? 1.0 : Math.max(l, 0.82);
          }

          let col = pick(I_RAMP, l, x, y, 0.2);
          // Crisp tip glint dot
          if (u < -29 && Math.abs(v) < 1.2) col = U.I5;
          // Keep sharp dark ridge notch
          if (u > -24 && u < -6 && Math.abs(v - 0.5) < 0.6) col = U.I0;
          if (u > -24 && u < -6 && Math.abs(v + 0.7) < 0.6) col = U.I5;
          // Dirt/wear tiny scratch near mid blade
          if (ridge > 0.2 && Math.abs(u + 15) < 0.6 && v > 3 && v < 6) col = U.I1;

          px(t, x, y, col);
        }
      }
      // Subtle steel rivet collar lip inside shoulder
    }, U.K, 1);

    // 2. Wooden shaft handle (u: -1 .. +20)
    addLayer((t) => {
      for (let y = 10; y <= 50; y++) {
        for (let x = 20; x <= 56; x++) {
          const [u, v] = toLocal(x, y);
          if (u < -1 || u > 19.5 || Math.abs(v) > 2.7) continue;
          const nv = v / 2.7;
          let l = 0.58 - nv * 0.36;
          // Wood grain lines along shaft
          if (Math.abs(nv + 0.25) < 0.14 && ((Math.floor(u) % 6) < 4)) l -= 0.14;
          if (Math.abs(nv - 0.35) < 0.14 && ((Math.floor(u + 3) % 7) < 4)) l -= 0.12;
          if (nv < -0.55) l += 0.12;
          px(t, x, y, pick(W_RAMP, l, x, y, 0.18));
        }
      }
    }, U.K, 1);

    // 3. Forged iron socket neck joining blade to wood shaft (u: -7 .. +5)
    addLayer((t) => {
      for (let y = 26; y <= 49; y++) {
        for (let x = 21; x <= 44; x++) {
          const [u, v] = toLocal(x, y);
          if (u < -6.5 || u > 5.0) continue;
          const hw = u < -2 ? 3.8 + (-2 - u) * 0.35 : 3.4;
          if (Math.abs(v) > hw) continue;
          const nv = v / hw;
          let l = 0.56 - nv * 0.38;
          if (u > 3.2 && u < 4.5) l -= 0.15;
          if (nv < -0.4) l += 0.15;
          px(t, x, y, pick(I_RAMP, l, x, y, 0.18));
        }
      }
      // Two warm brass rivets on the socket
      for (const ru of [-2.0, 2.2]) {
        const rx = Math.round(cx + ru * inv);
        const ry = Math.round(cy - ru * inv);
        px(t, rx, ry, U.B3); px(t, rx + 1, ry, U.B1);
        px(t, rx, ry + 1, U.B1); px(t, rx + 1, ry + 1, U.B0);
      }
    }, U.K, 1);

    // 4. Red D-shaped top grip handle (u: +17 .. +31)
    addLayer((t) => {
      // Lower brass/iron collar cuff joining wood shaft to red grip
      for (let y = 8; y <= 32; y++) {
        for (let x = 36; x <= 58; x++) {
          const [u, v] = toLocal(x, y);
          if (u >= 16.5 && u <= 19.6 && Math.abs(v) <= 3.6) {
            const nv = v / 3.6;
            px(t, x, y, pick([U.B0, U.B1, U.B2, U.B3], 0.62 - nv * 0.38, x, y, 0.15));
          }
        }
      }
      // Outer red D-ring yoke with hollow inner thumb-hole
      for (let y = 4; y <= 28; y++) {
        for (let x = 40; x <= 63; x++) {
          const [u, v] = toLocal(x, y);
          const inGripBase = u >= 19.0 && u <= 22.8 && Math.abs(v) <= 7.8;
          // Curved D-arms arching upward to thick horizontal bar
          const armL = u >= 21.0 && u <= 29.8 && Math.abs(v + 6.4) <= 2.3;
          const armR = u >= 21.0 && u <= 29.8 && Math.abs(v - 6.4) <= 2.3;
          const topBar = u >= 26.8 && u <= 31.8 && Math.abs(v) <= 8.2;
          // Round off corners
          const inD = inGripBase || armL || armR || topBar;
          if (!inD) continue;
          // Soft bevel corner clipping
          if (u > 29.8 && Math.abs(v) > 6.5) continue;
          if (u < 20.4 && Math.abs(v) > 6.0) continue;

          // Hollow inner opening for the hand!
          const hole = u > 22.5 && u < 26.9 && Math.abs(v) < 4.5;
          if (hole) continue;

          // Highlighting
          let l = 0.56 - (v / 9.5) * 0.32 + (u - 24) * 0.025;
          if (u > 28.0 && u < 30.2 && Math.abs(v) < 6.0) l += 0.14;
          if (u > 29.8 && Math.abs(v) < 6.5) l = v < 0 ? 0.92 : 0.65;
          // Darker inner edge
          if (u > 22.2 && u < 27.5 && Math.abs(v) < 5.3) l -= 0.12;
          // Top molded grip ridges
          if (u > 27.2 && u < 31.0 && (Math.abs(v) < 0.8 || Math.abs(Math.abs(v) - 3.0) < 0.6)) l -= 0.12;

          px(t, x, y, pick(R_RAMP, l, x, y, 0.2));
        }
      }
      // Small brass pin rivet at grip base
      const gx = Math.round(cx + 20.8 * inv);
      const gy = Math.round(cy - 20.8 * inv);
      px(t, gx, gy, U.B3); px(t, gx + 1, gy + 1, U.B0);
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Tip sparkle right when sheen arrives at the pointed tip!
    const t1 = (f - 18 + 48) % 48;
    if (t1 < 10) star(12, 56 + bob, [0, 1, 2, 4, 4, 3, 2, 1, 0, 0][t1], U.I5);
    const t2 = (f - 6 + 48) % 48;
    if (t2 < 8) star(27, 39 + bob, [0, 1, 2, 2, 1, 1, 0, 0][t2], U.Y);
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
return tool_iron_shovel_16bit;
},
function(){
const tool_wood_bucket_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    W0: "#361c12", W1: "#592f1a", W2: "#824924", W3: "#b06a32", W4: "#d9944e", W5: "#f2c37c",
    I0: "#222938", I1: "#3c4861", I2: "#637391", I3: "#94a6c4", I4: "#c7d7ed", I5: "#f2f8ff",
    A0: "#14427a", A1: "#1f68b5", A2: "#3894e0", A3: "#68c4ff", A4: "#a8e6ff", A5: "#eefaff",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.22) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const W_RAMP = [U.W0, U.W1, U.W2, U.W3, U.W4, U.W5];
  const I_RAMP = [U.I0, U.I1, U.I2, U.I3, U.I4, U.I5];
  const A_RAMP = [U.A0, U.A1, U.A2, U.A3, U.A4, U.A5];

  function drawScene(f) {
    const ph = f / 48 * Math.PI * 2;
    const cx = 34;
    const topY = 26, botY = 54;
    const rTop = 19, rBot = 14.5;
    const ryTop = 7.4, ryBot = 5.4;

    // 1. Iron bail handle arching above the bucket
    addLayer((t) => {
      const n = 90;
      for (let i = 0; i <= n; i++) {
        const a = Math.PI + i / n * Math.PI;
        const hx = cx + Math.cos(a) * 19.5;
        const hy = 25 + Math.sin(a) * 16.5;
        const col = a > Math.PI * 1.18 && a < Math.PI * 1.6 ? U.I4 : a < Math.PI * 1.8 ? U.I2 : U.I1;
        px(t, hx, hy, col);
        px(t, hx, hy + 1, U.I0);
        px(t, hx - (hx < cx ? 0 : 1), hy, col);
      }
      // Wooden cylindrical hand grip at top center of bail handle
      for (let y = 7; y <= 12; y++) {
        for (let x = 28; x <= 40; x++) {
          const nv = (y - 9.5) / 2.5;
          const l = 0.65 - nv * 0.35 - Math.abs(x - 32) * 0.025;
          px(t, x, y, pick(W_RAMP, l, x, y, 0.16));
        }
      }
    }, U.K, 1);

    // 2. Bucket interior back rim & dark wet staves behind water
    addLayer((t) => {
      for (let y = topY - 8; y <= topY + 7; y++) {
        for (let x = cx - rTop - 1; x <= cx + rTop + 1; x++) {
          const dx = x - cx, dy = y - topY;
          const rr = (dx / (rTop - 2.3)) ** 2 + (dy / (ryTop - 1.6)) ** 2;
          if (rr <= 1 && dy <= 2) {
            const stave = Math.floor((dx + rTop) / 6.2);
            let l = 0.24 + (stave % 2) * 0.06 + (dx > 0 ? 0.12 : -0.05);
            if (dy < -3.5) l += 0.08;
            px(t, x, y, pick(W_RAMP, l, x, y, 0.18));
            if (Math.abs((dx + rTop) % 6.2) < 0.8) px(t, x, y, U.W0);
          }
        }
      }
    }, U.K, 0);

    // 3. Clear blue sloshing water surface inside the rim
    addLayer((t) => {
      for (let y = topY - 6; y <= topY + 8; y++) {
        for (let x = cx - rTop + 2; x <= cx + rTop - 2; x++) {
          const dx = x - cx, dy = y - topY;
          const rr = (dx / (rTop - 2.2)) ** 2 + (dy / (ryTop - 1.5)) ** 2;
          if (rr > 1) continue;
          // Gentle sloshing water wave profile
          const wave1 = Math.sin(dx * 0.34 - ph * 2);
          const wave2 = Math.cos(dy * 0.72 + ph * 2 + dx * 0.12);
          const wShift = Math.sin(ph * 2) * 1.1;
          const depth = (dy - wShift) / ryTop;
          // Back meniscus slightly darker blue; front rim reflects bright cyan sky
          let l = 0.45 + 0.18 * wave1 + 0.12 * wave2 - depth * 0.08;
          // Concentric soft ripple ellipse pulsing gently outward
          const ripR = Math.sqrt((dx * 0.72) ** 2 + (dy * 1.65) ** 2);
          const ripWave = (ripR - (f / 48) * 12 + 24) % 8;
          if (ripWave < 1.2 && ripR < 11.5) l = 0.86;
          // Bright crisp water highlight arc on left-front
          if (rr > 0.65 && rr < 0.92 && dy > 0 && dx < 4 && wave1 > -0.2) l = 0.88;
          // Bright front meniscus rim against wood
          if (dy > 2.2 && rr > 0.76) l = 0.94;
          px(t, x, y, pick(A_RAMP, l, x, y, 0.22));
        }
      }
      // Subtle sparkling wave crests
      const sx1 = Math.round(cx - 5 + Math.sin(ph * 2) * 3);
      const sx2 = Math.round(cx + 6 - Math.cos(ph * 2) * 2.5);
      px(t, sx1, topY + 1, U.A5); px(t, sx1 + 1, topY + 1, U.A5);
      px(t, sx2, topY - 1, U.A5);
      // Tiny bouncing splash droplet above water surface!
      const dropT = (f % 24) / 24;
      const dropY = Math.round(topY - 2 - Math.sin(dropT * Math.PI) * 5.5);
      const dropX = Math.round(cx + (f < 24 ? -7 : 7) + (dropT - 0.5) * 3);
      if (dropT > 0.12 && dropT < 0.88) {
        px(t, dropX, dropY, U.A4);
        px(t, dropX, dropY - 1, U.A5);
      }
    }, U.K, 0);

    // 4. Outer wooden stave body + top rim thickness
    addLayer((t) => {
      // Front half of top wooden rim lip
      for (let y = topY - 9; y <= topY + 9; y++) {
        for (let x = cx - rTop - 1; x <= cx + rTop + 1; x++) {
          const dx = x - cx, dy = y - topY;
          const rOut = (dx / rTop) ** 2 + (dy / ryTop) ** 2;
          const rIn = (dx / (rTop - 2.6)) ** 2 + (dy / (ryTop - 1.8)) ** 2;
          if (rOut <= 1 && rIn >= 1) {
            const l = 0.65 - (dx / rTop) * 0.22 - (dy / ryTop) * 0.16;
            px(t, x, y, pick(W_RAMP, l, x, y, 0.16));
          }
        }
      }

      // Main tapering wooden bucket side wall
      for (let y = topY; y <= botY + 5; y++) {
        const ty = Math.min(1, Math.max(0, (y - topY) / (botY - topY)));
        const r = rTop + (rBot - rTop) * ty;
        const ry = ryTop + (ryBot - ryTop) * ty;
        for (let x = cx - Math.ceil(r); x <= cx + Math.ceil(r); x++) {
          const dx = x - cx;
          if (Math.abs(dx) > r) continue;
          // Curved front silhouette matching perspective ellipses
          const curve = Math.sqrt(Math.max(0, 1 - (dx / r) ** 2)) * ry;
          if (y < topY + curve * 0.96 || y > botY + curve) continue;

          const ang = Math.asin(Math.max(-1, Math.min(1, dx / r)));
          // 7 crisp vertical oak staves curving gently across cylinder
          const stavePos = (ang / (Math.PI / 2) + 1) * 3.5;
          const staveIdx = Math.floor(stavePos);
          const frac = stavePos - staveIdx;
          const staveTint = ((staveIdx * 7) % 3 - 1) * 0.055;

          let l = 0.56 - Math.sin(ang + 0.35) * 0.34 - ty * 0.14 + staveTint;
          // Wood grain streaks
          const grain = Math.sin(y * 0.55 + staveIdx * 2.1) * 0.04;
          l += grain;
          if (((Math.floor(dx + 40) * 5 + y) % 19 === 0) && frac > 0.2 && frac < 0.8) l -= 0.12;
          // Rim underside shadow
          if (y < topY + curve + 2.0) l -= 0.12;
          // Bottom bevel
          if (y > botY + curve - 2.0) l -= 0.14;

          let col = pick(W_RAMP, l, x, y, 0.24);
          // Crisp dark seam between wooden staves
          if (frac < 0.11 || (staveIdx === 6 && frac > 0.92)) col = U.W0;
          else if (frac < 0.2 && dx < 8) col = pick(W_RAMP, l + 0.12, x, y, 0.1);
          px(t, x, y, col);
        }
      }

      // Two curved riveted iron hoops (upper & lower bands)
      const hoops = [
        { y0: 34, h: 4 },
        { y0: 47, h: 4 }
      ];
      for (const hp of hoops) {
        for (let y = hp.y0; y <= hp.y0 + 10; y++) {
          const ty = Math.min(1, Math.max(0, (y - topY) / (botY - topY)));
          const r = rTop + (rBot - rTop) * ty + 0.8;
          const ry = ryTop + (ryBot - ryTop) * ty;
          for (let x = cx - Math.ceil(r); x <= cx + Math.ceil(r); x++) {
            const dx = x - cx;
            if (Math.abs(dx) > r) continue;
            const curve = Math.sqrt(Math.max(0, 1 - (dx / r) ** 2)) * ry;
            const rel = y - (hp.y0 + curve * 0.85);
            if (rel < 0 || rel >= hp.h) continue;
            const ang = Math.asin(Math.max(-1, Math.min(1, dx / r)));
            let l = 0.56 - Math.sin(ang + 0.4) * 0.36;
            if (rel < 1) l += 0.18;
            if (rel >= hp.h - 1) l -= 0.24;
            px(t, x, y, pick(I_RAMP, l, x, y, 0.18));
          }
        }
        // Rivets on hoops
        for (const rxOff of [-10, -2, 8]) {
          const ty = (hp.y0 + 2 - topY) / (botY - topY);
          const r = rTop + (rBot - rTop) * ty;
          const ry = ryTop + (ryBot - ryTop) * ty;
          const curve = Math.sqrt(Math.max(0, 1 - (rxOff / r) ** 2)) * ry;
          const ryP = Math.round(hp.y0 + curve * 0.85 + 1);
          px(t, cx + rxOff, ryP, U.I5);
          px(t, cx + rxOff, ryP + 1, U.I0);
        }
      }

      // Side iron handle lug ears holding the bail handle
      for (const side of [-1, 1]) {
        const ex = cx + side * 19;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -1; dx <= 2; dx++) {
            const xx = ex + side * dx, yy = 26 + dy;
            px(t, xx, yy, dy < -1 ? U.I4 : dx > 0 ? U.I1 : U.I2);
          }
        }
        px(t, ex + side, 25, U.I5);
      }
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Water surface twinkle sparkles
    const s1 = (f - 4 + 48) % 48;
    if (s1 < 9) star(27, 24, [0, 1, 2, 3, 2, 1, 1, 0, 0][s1], U.A5);
    const s2 = (f - 26 + 48) % 48;
    if (s2 < 9) star(42, 23, [0, 1, 2, 3, 3, 2, 1, 0, 0][s2], U.A5);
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
return tool_wood_bucket_16bit;
},
function(){
const tool_oil_can_red_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    R0: "#470c1e", R1: "#7d1424", R2: "#ba222d", R3: "#e6433a", R4: "#ff7e5c", R5: "#ffc6ab",
    B0: "#592f0b", B1: "#965315", B2: "#d18b1f", B3: "#f7c43b", B4: "#fff099",
    O0: "#7a3b00", O1: "#bf6b00", O2: "#f5aa14", O3: "#ffe14a", O4: "#fffac4",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.2) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const R_RAMP = [U.R0, U.R1, U.R2, U.R3, U.R4, U.R5];
  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4];
  const O_RAMP = [U.O0, U.O1, U.O2, U.O3, U.O4];

  function drawScene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.8);
    // Slight squeeze flex just before oil droplet gleams
    const sq = (f >= 6 && f <= 16) ? Math.sin((f - 6) / 10 * Math.PI) : 0;
    const cx = 29, cy = 47 + bob;

    // 1. Curved brass loop handle on the left
    addLayer((t) => {
      for (let a = 0; a <= 72; a++) {
        const ang = Math.PI * 0.48 + (a / 72) * Math.PI * 1.12;
        const hx = 17 + Math.cos(ang) * 7.8;
        const hy = 46 + bob + Math.sin(ang) * 9.5;
        for (let r = -1.9; r <= 1.9; r += 0.55) {
          const rx = hx + Math.cos(ang) * r;
          const ry = hy + Math.sin(ang) * r;
          const l = 0.62 - r * 0.14 - (hy - 46) * 0.025;
          px(t, rx, ry, pick(B_RAMP, l, rx, ry, 0.15));
        }
      }
    }, U.K, 1);

    // 2. Long tapering brass spout nozzle sweeping up-right
    const sx0 = 33, sy0 = 31 + bob;
    const sx1 = 56, sy1 = 13 + bob;
    const sdx = sx1 - sx0, sdy = sy1 - sy0;
    const sLen = sdx * sdx + sdy * sdy;
    addLayer((t) => {
      for (let y = 9; y <= 38; y++) {
        for (let x = 28; x <= 60; x++) {
          const tt = ((x - sx0) * sdx + (y - sy0) * sdy) / sLen;
          if (tt < -0.05 || tt > 1.0) continue;
          const px0 = sx0 + tt * sdx, py0 = sy0 + tt * sdy;
          const dist = Math.hypot(x - px0, y - py0);
          const rad = 4.2 * (1 - tt) + 1.15 * tt;
          if (dist > rad) continue;
          // Cylindrical brass normal
          const nx = (x - px0) / (rad || 1);
          const ny = (y - py0) / (rad || 1);
          let l = 0.56 - nx * 0.34 - ny * 0.32;
          // Subtle polished sheen band traveling along spout
          const glint = (f < 22) ? Math.abs(tt - f / 22) : 99;
          if (glint < 0.09) l += 0.32;
          px(t, x, y, pick(B_RAMP, l, x, y, 0.18));
        }
      }
      // Small brass tip ferrule ring
      px(t, sx1, sy1, U.B3); px(t, sx1 - 1, sy1, U.B4);
      px(t, sx1, sy1 + 1, U.B1);
    }, U.K, 1);

    // 3. Plump round-domed glossy crimson oiler body
    addLayer((t) => {
      const rx = 18 + sq * 1.1;
      const ry = 14.5 - sq * 0.9;
      for (let y = 29; y <= 60; y++) {
        for (let x = 9; x <= 50; x++) {
          const dx = x - cx, dy = y - cy;
          const flatBot = 9.5;
          if (dy > flatBot) continue;
          const d = (dx / rx) ** 2 + (dy / ry) ** 2;
          if (dy < 0 && d > 1) continue;
          if (dy >= 0 && Math.abs(dx) > rx + dy * 0.08) continue;

          // 3D glossy dome normal + bright specular enamel crescent
          const u = dx / rx;
          const v = Math.min(1, dy / ry);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v * 0.65)));
          let l = 0.25 - 0.42 * u - 0.46 * v + 0.52 * z;
          // Classic curved enamel highlight reflection on upper-left of red dome
          const inRefl = u > -0.68 && u < -0.18 && v > -0.78 && v < -0.1 && Math.abs((u + 0.15) ** 2 + (v + 0.15) ** 2 - 0.45) < 0.24;
          if (inRefl) l = 0.95;
          if (u > -0.62 && u < -0.45 && v > 0.05 && v < 0.22) l = 0.92;
          // Warm lower bounce tint on right lower flank
          if (dy > 4 && dx > 3 && dx < 14) l += 0.12;
          // Crisp lower rolled rim seam line
          if (dy > flatBot - 3.0 && dy <= flatBot - 2.0) l -= 0.22;
          if (dy > flatBot - 2.0) l += 0.06;

          px(t, x, y, pick(R_RAMP, l, x, y, 0.2));
        }
      }
      // Subtle brass base plate ring resting flat on bottom
      for (let x = cx - 19; x <= cx + 19; x++) {
        const u = (x - cx) / 19;
        px(t, x, cy + 10, pick(B_RAMP, 0.62 - u * 0.28, x, cy + 10, 0.1));
        px(t, x, cy + 11, pick(B_RAMP, 0.32 - u * 0.22, x, cy + 11, 0.1));
      }
      // Rivet accents on lower collar
      px(t, cx - 11, cy + 6, U.R4); px(t, cx + 11, cy + 6, U.R1);
    }, U.K, 1);

    // 4. Threaded brass hex collar nut on top of the dome
    addLayer((t) => {
      const nx0 = cx - 5, ny0 = 28 + bob;
      for (let y = ny0; y <= ny0 + 6; y++) {
        for (let x = nx0; x <= nx0 + 11; x++) {
          const u = (x - (nx0 + 5.5)) / 5.5;
          const v = (y - ny0) / 6;
          let l = 0.68 - u * 0.34 - v * 0.18;
          // Knurled vertical grip grooves
          if ((x - nx0) % 3 === 0) l -= 0.2;
          if (y === ny0) l += 0.2;
          px(t, x, y, pick(B_RAMP, l, x, y, 0.15));
        }
      }
      // Upper stepped ring where nozzle meets nut
      for (let x = cx - 2; x <= cx + 5; x++) {
        px(t, x, ny0 - 1, x < cx + 2 ? U.B4 : U.B2);
      }
    }, U.K, 1);

    // 5. Golden oil droplet clinging and swelling at the spout tip!
    const swell = Math.sin(ph);
    const dropScale = f < 34 ? (0.55 + Math.sin(f / 34 * Math.PI) * 0.65) : 0.5;
    const dropFall = (f >= 32 && f < 46) ? (f - 32) * 0.55 : 0;
    addLayer((t) => {
      const dxC = 58.2, dyC = 14.5 + bob + dropFall;
      if (f < 44) {
        const drx = 2.6 * dropScale, dry = 3.5 * dropScale;
        for (let y = Math.floor(dyC - dry - 1); y <= Math.ceil(dyC + dry + 1); y++) {
          for (let x = Math.floor(dxC - drx - 1); x <= Math.ceil(dxC + drx + 1); x++) {
            const u = (x - dxC) / (drx || 1);
            const v = (y - dyC) / (dry || 1);
            // Teardrop pinch at top
            const pinch = v < 0 ? (1 + v * 0.65) : 1;
            if ((u / Math.max(0.25, pinch)) ** 2 + v * v > 1) continue;
            const l = 0.65 - u * 0.35 - v * 0.25 + (swell * 0.06);
            px(t, x, y, pick(O_RAMP, l, x, y, 0.14));
          }
        }
        px(t, Math.round(dxC - 1), Math.round(dyC - 1), U.O4);
      }
      // Small fresh nascent bead forming at nozzle tip after previous drop falls
      if (f >= 36) {
        px(t, 57, 13 + bob, U.O3);
        px(t, 58, 14 + bob, U.O2);
      }
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Crisp sparkles on the golden oil droplet & red dome highlight
    const s1 = (f - 14 + 48) % 48;
    if (s1 < 10) star(58, 14 + bob, [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][s1], U.O4);
    const s2 = (f - 28 + 48) % 48;
    if (s2 < 8) star(21, 39 + bob, [0, 1, 2, 2, 1, 1, 0, 0][s2], U.R5);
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
return tool_oil_can_red_16bit;
},
function(){
const tool_magnifying_classic_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    B0: "#542e0c", B1: "#8f5116", B2: "#cf8c20", B3: "#f7c73e", B4: "#fff2a8",
    W0: "#381a10", W1: "#612f19", W2: "#8f4a24", W3: "#bd6f37", W4: "#e39f5b",
    G0: "#4c7ba8", G1: "#7fb2de", G2: "#b0d9f7", G3: "#dbf0ff", G4: "#f7fcff",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.2) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4];
  const W_RAMP = [U.W0, U.W1, U.W2, U.W3, U.W4];
  const G_RAMP = [U.G0, U.G1, U.G2, U.G3, U.G4];

  function drawScene(f) {
    const bob = Math.round(Math.sin(f / 48 * Math.PI * 2) * 1.1);
    const lcx = 26.5, lcy = 26.5 + bob;
    const rOut = 18.8, rIn = 14.3;
    const inv = Math.SQRT1_2;

    // 1. Turned wooden handle extending diagonally down-right
    addLayer((t) => {
      for (let y = 36; y <= 62; y++) {
        for (let x = 36; x <= 62; x++) {
          const dx = x - 40, dy = y - (40 + bob);
          const u = (dx + dy) * inv;
          const v = (dx - dy) * inv;
          if (u < -0.5 || u > 24.5) continue;
          // Slightly flared ergonomic turned handle
          let hw = 3.2 + Math.sin(Math.min(1, Math.max(0, u / 23)) * Math.PI * 0.9) * 1.45;
          if (u > 22.0) hw *= Math.sqrt(Math.max(0, 1 - ((u - 22.0) / 3.0) ** 2));
          if (Math.abs(v) > hw) continue;
          const nv = v / (hw || 1);
          let l = 0.56 - nv * 0.36;
          // Wood grain bands
          if (Math.abs(nv + 0.3) < 0.14 && ((Math.floor(u) % 6) < 4)) l -= 0.12;
          if (Math.abs(nv - 0.25) < 0.14 && ((Math.floor(u + 2) % 7) < 4)) l -= 0.12;
          // Decorative brass pommel cap at handle end
          if (u > 20.5) {
            px(t, x, y, pick(B_RAMP, 0.65 - nv * 0.38, x, y, 0.16));
          } else {
            px(t, x, y, pick(W_RAMP, l, x, y, 0.2));
          }
        }
      }
      // Brass decorative ferrule collar joining rim to wood handle
      for (let y = 34; y <= 49; y++) {
        for (let x = 34; x <= 49; x++) {
          const dx = x - 40, dy = y - (40 + bob);
          const u = (dx + dy) * inv;
          const v = (dx - dy) * inv;
          if (u >= -1.8 && u <= 3.6 && Math.abs(v) <= 4.1) {
            const nv = v / 4.1;
            let l = 0.68 - nv * 0.36;
            if (u > 2.2) l -= 0.18;
            if (u < -0.5) l += 0.12;
            px(t, x, y, pick(B_RAMP, l, x, y, 0.14));
          }
        }
      }
    }, U.K, 1);

    // 2. Brass circular frame bezel with crisp 3D bevel
    addLayer((t) => {
      for (let y = 5; y <= 50; y++) {
        for (let x = 5; x <= 50; x++) {
          const dx = x - lcx, dy = y - lcy;
          const dist = Math.hypot(dx, dy);
          if (dist > rOut || dist < rIn - 0.8) continue;
          const ang = Math.atan2(dy, dx);
          // Beveled cross-section across thickness of brass ring
          const ringT = (dist - rIn) / (rOut - rIn);
          const rimLit = Math.cos(ang + Math.PI * 0.75);
          let l = 0.56 + rimLit * 0.28 + Math.sin(ringT * Math.PI) * 0.16;
          if (ringT < 0.2) l -= 0.16;
          if (ringT > 0.84) l -= 0.12;
          px(t, x, y, pick(B_RAMP, l, x, y, 0.2));
        }
      }
      // Subtle top-left golden glint on brass bezel
      px(t, Math.round(lcx - 11), Math.round(lcy - 12), U.B4);
      px(t, Math.round(lcx - 12), Math.round(lcy - 11), U.B4);
      px(t, Math.round(lcx - 10), Math.round(lcy - 13), U.W);
      // Small brass screw pin near ferrule lug
      px(t, 38, 38 + bob, U.B4); px(t, 39, 39 + bob, U.B0);
    }, U.K, 1);

    // 3. Large convex clear-sky glass lens with animated diagonal light beam
    const beamPos = (f < 28) ? (-24 + f * 1.9) : 99;
    addLayer((t) => {
      for (let y = 8; y <= 46; y++) {
        for (let x = 8; x <= 46; x++) {
          const dx = x - lcx, dy = y - lcy;
          const dist = Math.hypot(dx, dy);
          if (dist > rIn - 0.6) continue;
          const u = dx / rIn, v = dy / rIn;
          // Crisp cool glass base gradient + lower-right refraction highlight
          let l = 0.56 - u * 0.12 - v * 0.14;
          if (dist > rIn - 2.6) l -= 0.18;
          // Lower-right subtle bright caustic crescent
          const botRef = dist > rIn - 4.2 && dist < rIn - 1.2 && u > 0.1 && v > 0.1;
          if (botRef) l = 0.84;
          // Upper-left permanent glass specular arc
          const topRef = dist > rIn - 4.8 && dist < rIn - 2.4 && u < -0.18 && v < -0.12;
          if (topRef) l = 0.96;

          // Sweeping white light ray moving diagonally across the lens!
          const diag = dx + dy * 0.82;
          const dBeam1 = Math.abs(diag - beamPos);
          const dBeam2 = Math.abs(diag - (beamPos - 7.5));
          let col = pick(G_RAMP, l, x, y, 0.22);
          if (dBeam1 < 3.0) {
            col = dBeam1 < 1.8 ? U.W : U.G4;
          } else if (dBeam2 < 1.5) {
            col = U.G4;
          }
          // Inner curved shadow ring against brass rim
          if (dist > rIn - 1.5 && u < 0.2 && v < 0.2) col = U.G0;
          px(t, x, y, col);
        }
      }
      // Crisp white specular dots inside lens top-left
      px(t, Math.round(lcx - 8), Math.round(lcy - 8), U.W);
      px(t, Math.round(lcx - 7), Math.round(lcy - 9), U.W);
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Crisp sparkles on glass & brass rim as the light sweeps past
    const s1 = (f - 10 + 48) % 48;
    if (s1 < 10) star(19, 17 + bob, [0, 1, 2, 4, 4, 3, 2, 1, 0, 0][s1], U.G4);
    const s2 = (f - 22 + 48) % 48;
    if (s2 < 8) star(35, 31 + bob, [0, 1, 2, 2, 1, 1, 0, 0][s2], U.B4);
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
return tool_magnifying_classic_16bit;
},
function(){
const tool_hourglass_gold_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    B0: "#542e0c", B1: "#8f5215", B2: "#cf8b1f", B3: "#f7c73d", B4: "#fff2a8",
    G0: "#476e99", G1: "#7fb0de", G2: "#b8e0fa", G3: "#e8f6ff",
    S0: "#8c4a14", S1: "#c77d1e", S2: "#f0b429", S3: "#ffe054", S4: "#fff7b8",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.2) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4];
  const G_RAMP = [U.G0, U.G1, U.G2, U.G3];
  const S_RAMP = [U.S0, U.S1, U.S2, U.S3, U.S4];

  function bulbHalfWidth(y) {
    // Symmetric hourglass glass bulb width at row y (15..53), waist at 34
    const dy = Math.abs(y - 34);
    if (dy > 19) return 0;
    const t = dy / 19; // 0 at waist, 1 at cap
    if (t < 0.22) return 2.4 + t * 5.0;
    const u = (t - 0.22) / 0.78;
    return 3.5 + Math.sin(u * Math.PI * 0.62) * 10.6;
  }

  function drawScene(f) {
    const cx = 34;
    const ph = f / 48 * Math.PI * 2;
    const pulse = Math.sin(ph) * 0.5;

    // 1. Two turned brass vertical side pillars connecting top & bottom plates
    addLayer((t) => {
      for (const side of [-1, 1]) {
        const pcx = cx + side * 17;
        for (let y = 14; y <= 54; y++) {
          let hw = 2.0;
          // Ornate turned bead rings at top, middle, and bottom
          if (Math.abs(y - 34) < 3) hw = 3.2 - Math.abs(y - 34) * 0.35;
          else if (Math.abs(y - 18) < 2 || Math.abs(y - 50) < 2) hw = 2.6;
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            const nx = dx / hw;
            let l = 0.58 - nx * 0.36;
            if (Math.abs(y - 34) < 2) l += 0.14;
            px(t, pcx + dx, y, pick(B_RAMP, l, pcx + dx, y, 0.18));
          }
        }
      }
    }, U.K, 1);

    // 2. Sculpted double-bulb crystal glass chambers + golden sand inside
    addLayer((t) => {
      for (let y = 15; y <= 53; y++) {
        const hw = bulbHalfWidth(y);
        for (let x = cx - Math.ceil(hw); x <= cx + Math.ceil(hw); x++) {
          const dx = x - cx;
          if (Math.abs(dx) > hw) continue;
          const u = dx / (hw || 1);
          // Glass body default color
          let gl = 0.52 - u * 0.22;
          if (Math.abs(u) > 0.72) gl -= 0.16;
          let col = pick(G_RAMP, gl, x, y, 0.2);

          // Upper chamber golden sand (y: 23..33) with dipping funnel in center
          if (y >= 22 && y <= 34) {
            const topSurface = 23 + Math.max(0, 3.2 - Math.abs(dx) * 0.55) + Math.round(Math.sin(ph) * 0.5);
            if (y >= topSurface && Math.abs(dx) <= hw - 1.1) {
              let sl = 0.62 - u * 0.24 - (y - topSurface) * 0.03;
              if (y <= topSurface + 1.2) sl += 0.26;
              if (((x * 7 + y * 13 + Math.floor(f / 4)) % 17) === 0 && y > topSurface + 1) sl += 0.18;
              col = pick(S_RAMP, sl, x, y, 0.22);
            }
          }

          // Continuous golden falling sand stream from waist (y: 34..43)
          if (y >= 34 && y <= 44 && Math.abs(dx) <= 0.75) {
            const grain = ((y - f) % 3 === 0);
            col = grain ? U.S4 : U.S2;
          }
          // Tiny stray sparkling grains hopping beside the stream!
          if (y >= 36 && y <= 43) {
            const drop1Y = 35 + ((f * 1.4) % 9);
            const drop2Y = 35 + (((f + 12) * 1.4) % 9);
            if (Math.abs(y - drop1Y) < 0.7 && dx === -1) col = U.S4;
            if (Math.abs(y - drop2Y) < 0.7 && dx === 1) col = U.S3;
          }

          // Lower chamber sunlit golden sand mound (y: 41..52)
          if (y >= 41 && y <= 52) {
            const pileH = Math.max(0, 10.5 - Math.abs(dx) * 0.66 - Math.sin(ph * 2) * 0.35);
            const pileTop = 53 - pileH;
            if (y >= pileTop && Math.abs(dx) <= hw - 1.1) {
              let sl = 0.6 - u * 0.26 - (y - pileTop) * 0.028;
              if (y <= pileTop + 1.5) sl += 0.25;
              // Shimmer traveling down pile flank
              if (Math.abs(((y - pileTop) * 2 + Math.abs(dx)) - (f % 24) * 0.9) < 1.3) sl += 0.28;
              col = pick(S_RAMP, sl, x, y, 0.22);
            }
          }

          // Crisp glass reflection arc running along the left side of both bulbs
          if (u > -0.78 && u < -0.46 && y >= 17 && y <= 51 && Math.abs(y - 34) > 2) {
            col = U.G3;
            if (u > -0.68 && u < -0.58 && (y < 29 || y > 40)) col = U.W;
          }
          // Thin darker rim right edge of crystal glass
          if (u > 0.8 && y > 16 && y < 52) col = U.G0;

          px(t, x, y, col);
        }
      }
      // Crisp tiny brass waist collar ring pinching the glass center
      for (let dx = -4; dx <= 4; dx++) {
        px(t, cx + dx, 34, dx < 0 ? U.B3 : U.B1);
      }
    }, U.K, 1);

    // 3. Ornate stepped brass top cap & bottom base plate
    const drawPlate = (y0, isTop) => {
      addLayer((t) => {
        for (let dy = 0; dy < 7; dy++) {
          const y = y0 + dy;
          let hw = 21;
          if (isTop) {
            if (dy === 0) hw = 16;
            else if (dy === 1) hw = 19;
            else if (dy === 6) hw = 18;
          } else {
            if (dy === 0) hw = 18;
            else if (dy === 5) hw = 19;
            else if (dy === 6) hw = 21;
          }
          for (let dx = -hw; dx <= hw; dx++) {
            const u = dx / hw;
            let l = 0.64 - u * 0.28 - (dy / 6) * 0.24;
            if (dy === 2) l += 0.2;
            if (dy === 4) l -= 0.16;
            // Subtle brass sheen sweep
            if (Math.abs((dx + 22) - ((f * 1.6) % 48)) < 2.2 && dy >= 1 && dy <= 3) l += 0.25;
            px(t, cx + dx, y, pick(B_RAMP, l, cx + dx, y, 0.16));
          }
        }
        // Small decorative corner finials above/below side pillars
        for (const side of [-1, 1]) {
          const fx = cx + side * 17;
          const fy = isTop ? y0 - 1 : y0 + 7;
          px(t, fx - 1, fy, U.B3); px(t, fx, fy, U.B4); px(t, fx + 1, fy, U.B1);
        }
      }, U.K, 1);
    };
    drawPlate(9, true);
    drawPlate(52, false);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Gleaming golden sand sparkles
    const s1 = (f - 6 + 48) % 48;
    if (s1 < 9) star(34, 43, [0, 1, 2, 3, 2, 1, 1, 0, 0][s1], U.S4);
    const s2 = (f - 24 + 48) % 48;
    if (s2 < 9) star(27, 25, [0, 1, 2, 3, 3, 2, 1, 0, 0][s2], U.S4);
    const s3 = (f - 36 + 48) % 48;
    if (s3 < 8) star(48, 12 + Math.round(pulse), [0, 1, 2, 2, 1, 1, 0, 0][s3], U.B4);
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
return tool_hourglass_gold_16bit;
},
function(){
const tool_old_book_red_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    R0: "#420d1c", R1: "#6e1626", R2: "#9c222e", R3: "#c7383a", R4: "#eb6152", R5: "#ffa38f",
    G0: "#542e0c", G1: "#8f5115", G2: "#cf8b1f", G3: "#f7c73d", G4: "#fff2a8",
    P0: "#a8987d", P1: "#cfc0a3", P2: "#e8dcc2", P3: "#fff7e3",
    M0: "#7a2c0c", M1: "#bf5214", M2: "#f08c24", M3: "#ffd154",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.2) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const R_RAMP = [U.R0, U.R1, U.R2, U.R3, U.R4, U.R5];
  const G_RAMP = [U.G0, U.G1, U.G2, U.G3, U.G4];
  const P_RAMP = [U.P0, U.P1, U.P2, U.P3];
  const M_RAMP = [U.M0, U.M1, U.M2, U.M3];

  function drawScene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 0.8);
    // Book vertical extents: chunky classic upright-tilted tome with visible spine + thick page block
    const sx0 = 13, xSpineR = 22, xCoverR = 54, xPageR = 52;
    const yTop = 10 + bob, yBot = 50 + bob;
    const yPageTop = yBot + 1, yPageBot = yBot + 7;

    // 1. Back cover bottom lip (peeking slightly beneath pages)
    addLayer((t) => {
      for (let y = yPageBot - 1; y <= yPageBot + 2; y++) {
        for (let x = sx0 + 3; x <= xCoverR; x++) {
          const skew = (y - yTop) * 0.04;
          const xx = Math.round(x - skew);
          const l = y < yPageBot + 1 ? 0.3 : 0.14;
          px(t, xx, y, pick(R_RAMP, l, xx, y, 0.16));
        }
      }
      // Small curved back spine turn at bottom-left
      for (let y = yBot; y <= yPageBot + 2; y++) {
        for (let x = sx0; x <= xSpineR - 1; x++) {
          const nv = (x - sx0) / (xSpineR - sx0);
          px(t, x, y, pick(R_RAMP, 0.18 + nv * 0.2, x, y, 0.14));
        }
      }
    }, U.K, 1);

    // 2. Thick cream parchment page block along bottom edge (with stacked page striations)
    addLayer((t) => {
      for (let y = yPageTop; y <= yPageBot; y++) {
        for (let x = xSpineR - 3; x <= xPageR; x++) {
          const isLeftCurve = x < xSpineR + 2;
          const rowL = (y % 2 === 0) ? 0.84 : 0.56;
          let l = rowL - (isLeftCurve ? 0.2 : 0) - ((y - yPageTop) / 7) * 0.22;
          if (y === yPageTop) l -= 0.18;
          if (x > xPageR - 2) l -= 0.15;
          px(t, x, y, pick(P_RAMP, l, x, y, 0.18));
        }
      }
    }, U.K, 1);

    // 3. Flowing silk bookmark ribbon hanging & waving from bottom page block
    addLayer((t) => {
      const rxBase = 37;
      for (let j = 0; j <= 11; j++) {
        const yy = yPageBot - 4 + j;
        const sway = Math.sin(ph + j * 0.42) * (j * 0.28);
        const rcx = rxBase + sway;
        const notch = j > 8 ? (j - 8) : 0;
        for (let dx = -3; dx <= 3; dx++) {
          if (notch > 0 && Math.abs(dx) < notch * 0.9) continue;
          const l = 0.65 - Math.abs(dx) * 0.12 - j * 0.03 + Math.sin(ph + j * 0.6) * 0.08;
          px(t, rcx + dx, yy, pick(M_RAMP, l, rcx + dx, yy, 0.14));
        }
      }
    }, U.K, 1);

    // 4. Rounded thick leather spine on left + raised gold binding ribs
    addLayer((t) => {
      for (let y = yTop; y <= yBot + 4; y++) {
        for (let x = sx0; x <= xSpineR; x++) {
          const u = (x - sx0) / (xSpineR - sx0);
          let l = 0.25 + Math.sin(u * Math.PI) * 0.46 - ((y - yTop) / 48) * 0.18;
          // Raised horizontal gold spine bands
          const isGoldBand = [yTop + 6, yTop + 16, yTop + 26, yTop + 36].some(by => Math.abs(y - by) <= 1.2);
          if (isGoldBand) {
            px(t, x, y, pick(G_RAMP, 0.56 + Math.sin(u * Math.PI) * 0.34, x, y, 0.14));
          } else {
            px(t, x, y, pick(R_RAMP, l, x, y, 0.22));
          }
        }
      }
    }, U.K, 1);

    // 5. Deep crimson embossed front leather cover + gold corner mounts & center crest
    const shine = (f % 48) * 1.9 - 18;
    addLayer((t) => {
      for (let y = yTop; y <= yBot; y++) {
        for (let x = xSpineR; x <= xCoverR; x++) {
          const u = (x - xSpineR) / (xCoverR - xSpineR);
          const v = (y - yTop) / (yBot - yTop);
          // Slight bevel & rich warm red leather shading
          let l = 0.68 - u * 0.28 - v * 0.26;
          // Leather grain speckles
          if (((x * 13 + y * 7) % 23) === 0) l -= 0.08;
          if (((x * 19 + y * 11) % 31) === 0) l += 0.07;
          // Spine crease groove right beside spine
          if (u < 0.08) l -= 0.22;
          else if (u < 0.14) l += 0.1;

          let col = pick(R_RAMP, l, x, y, 0.24);

          // Recessed blind-tooled gold border frame on cover
          const onFrame = (
            (Math.abs(x - (xSpineR + 5)) <= 0.6 || Math.abs(x - (xCoverR - 4)) <= 0.6) && y >= yTop + 4 && y <= yBot - 4
          ) || (
            (Math.abs(y - (yTop + 4)) <= 0.6 || Math.abs(y - (yBot - 4)) <= 0.6) && x >= xSpineR + 5 && x <= xCoverR - 4
          );
          if (onFrame) {
            const gs = Math.abs((x + y) - (shine + 30)) < 5 ? 0.95 : 0.66 - u * 0.22;
            col = pick(G_RAMP, gs, x, y, 0.12);
          }

          // Ornate gold corner protectors on right two corners
          const trDist = (xCoverR - x) + (y - yTop);
          const brDist = (xCoverR - x) + (yBot - y);
          if (trDist <= 8 || brDist <= 8) {
            const isRivet = (x === xCoverR - 2 && (y === yTop + 2 || y === yBot - 2));
            const edgeC = (trDist === 8 || brDist === 8);
            const gs = edgeC ? 0.22 : (Math.abs((x + y) - (shine + 34)) < 4 ? 0.98 : 0.72 - (trDist <= 8 ? 0 : 0.18));
            col = isRivet ? U.G4 : pick(G_RAMP, gs, x, y, 0.14);
          }

          // Central ornate gold diamond/compass crest emblem
          const ccx = (xSpineR + xCoverR) * 0.5 + 1;
          const ccy = (yTop + yBot) * 0.5;
          const dx = Math.abs(x - ccx), dy = Math.abs(y - ccy);
          const md = dx + dy * 0.85;
          if (md <= 8.5 && md >= 5.2) {
            const gs = Math.abs((x + y) - (shine + 32)) < 4.5 ? 0.98 : 0.7 - (x - ccx) * 0.03 - (y - ccy) * 0.025;
            col = pick(G_RAMP, gs, x, y, 0.12);
          } else if (md < 5.2) {
            // Inner glowing crimson ruby jewel diamond
            const rl = 0.78 - (x - ccx) * 0.08 - (y - ccy) * 0.08;
            col = pick(R_RAMP, rl, x, y, 0.14);
            if (dx <= 1.2 && dy <= 1.2) col = U.G4;
          }
          px(t, x, y, col);
        }
      }
      // Left cover gold corner tips
      for (const cyCorner of [yTop, yBot]) {
        for (let dy = 0; dy <= 3; dy++) {
          for (let dx = 0; dx <= 3 - dy; dx++) {
            const yy = cyCorner === yTop ? yTop + dy : yBot - dy;
            px(t, sx0 + dx, yy, dy === 0 ? U.G3 : U.G2);
          }
        }
      }
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Twinkling gold emblem & corner sparkles
    const s1 = (f - 10 + 48) % 48;
    if (s1 < 9) star(39, 30 + bob, [0, 1, 2, 3, 3, 2, 1, 0, 0][s1], U.G4);
    const s2 = (f - 28 + 48) % 48;
    if (s2 < 8) star(52, 13 + bob, [0, 1, 2, 3, 2, 1, 0, 0][s2], U.G4);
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
return tool_old_book_red_16bit;
},
function(){
const tool_iron_bell_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    B0: "#542c0c", B1: "#8f4f14", B2: "#cc861c", B3: "#f5c238", B4: "#ffeb8a", B5: "#fff9d1",
    D0: "#171824", D1: "#2a2d40", D2: "#454c66", D3: "#6b7594",
    M0: "#3c455c", M1: "#707f9e", M2: "#aec0db", M3: "#f2f8ff",
    R0: "#7a1426", R1: "#c72c38",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.2) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function drawArc(t, cx, cy, r, a0, a1, thick, col) {
    const n = Math.max(12, Math.ceil(Math.abs(a1 - a0) * r * 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      for (let dr = -thick * 0.5; dr <= thick * 0.5; dr += 0.5) {
        px(t, cx + Math.cos(a) * (r + dr), cy + Math.sin(a) * (r + dr), col);
      }
    }
  }

  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4, U.B5];
  const D_RAMP = [U.D0, U.D1, U.D2, U.D3];
  const M_RAMP = [U.M0, U.M1, U.M2, U.M3];

  function drawScene(f) {
    // Double ring cycle every 48 frames (click at f=2..5, rings expand f=4..22)
    const t = f % 24;
    const pressed = (t >= 2 && t <= 5) ? 4 : (t === 1 || t === 6 ? 2 : 0);
    const shake = (t >= 4 && t <= 11) ? [0, 1, -1, 1, -1, 0, 1, 0][t - 4] : 0;
    const cx = 34 + shake;

    // 1. Dark cast-iron stepped base plate at bottom
    addLayer((tBuf) => {
      for (let y = 51; y <= 59; y++) {
        let hw = 21.5;
        if (y === 51) hw = 20;
        else if (y >= 54 && y <= 57) hw = 22.8;
        else if (y === 58) hw = 21.5;
        else if (y === 59) hw = 19.5;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / hw;
          let l = 0.55 - u * 0.34 - (y - 51) * 0.04;
          if (y === 52 || y === 55) l += 0.22;
          if (y >= 58) l -= 0.16;
          px(tBuf, 34 + dx, y, pick(D_RAMP, l, 34 + dx, y, 0.18));
        }
      }
      // Small crimson decorative groove ring above base
      for (let dx = -19; dx <= 19; dx++) {
        px(tBuf, 34 + dx, 50, dx < 4 ? U.R1 : U.R0);
      }
    }, U.K, 1);

    // 2. Brass dome body (squashes 1px slightly on button click!)
    const squashY = (t >= 3 && t <= 5) ? 1 : 0;
    const domeBaseY = 49, rx = 19.5 + squashY * 0.7, ry = 20.5 - squashY * 1.1;
    addLayer((tBuf) => {
      for (let y = 26; y <= domeBaseY; y++) {
        const dy = y - domeBaseY;
        const v = dy / ry;
        if (v < -1) continue;
        const hw = rx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / rx;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v * 0.85)));
          let l = 0.24 - 0.36 * u - 0.38 * v + 0.58 * z;
          // Curved bright glossy brass specular arc on top-left
          if (u > -0.62 && u < -0.18 && v > -0.78 && v < -0.22) {
            l = (u > -0.52 && u < -0.28 && v > -0.68 && v < -0.35) ? 1.0 : 0.88;
          }
          // Subtle warm bounce glow band along lower dome
          if (v > -0.22 && v < -0.05) l += 0.14;
          // Deep ringing rim lip shadow at very bottom
          if (y >= domeBaseY - 1) l -= 0.18;
          // Slight flash brighten when struck!
          if (t >= 4 && t <= 7) l += 0.16;
          px(tBuf, cx + dx, y, pick(B_RAMP, l, cx + dx, y, 0.22));
        }
      }
      // Small screw crown flange at very top of dome
      for (let dx = -5; dx <= 5; dx++) {
        px(tBuf, cx + dx, 28 + squashY, dx < 1 ? U.M2 : U.M0);
        px(tBuf, cx + dx, 29 + squashY, dx < 1 ? U.M1 : U.M0);
      }
    }, U.K, 1);

    // 3. Plunger stem + rounded mushroom push button on top
    addLayer((tBuf) => {
      const pyTop = 19 + pressed;
      // Stem
      for (let y = pyTop + 5; y <= 29 + squashY; y++) {
        px(tBuf, cx - 2, y, U.M2);
        px(tBuf, cx - 1, y, U.M3);
        px(tBuf, cx, y, U.M1);
        px(tBuf, cx + 1, y, U.M0);
      }
      // Mushroom top button cap
      for (let y = pyTop; y <= pyTop + 5; y++) {
        const dy = (y - (pyTop + 2.5)) / 2.8;
        const hw = Math.sqrt(Math.max(0, 1 - dy * dy)) * 6.5;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / 6.5;
          let l = 0.68 - u * 0.34 - (y - pyTop) * 0.08;
          if (y === pyTop + 1 && dx >= -3 && dx <= 0) l = 0.98;
          px(tBuf, cx + dx, y, pick(M_RAMP, l, cx + dx, y, 0.16));
        }
      }
    }, U.K, 1);

    // Bold 16bit exterior outline on bell body before sound rings
    outerOutline(U.K, 2);

    // 4. Golden crisp pixel sound-wave arcs radiating gracefully from bell crown
    const wave1 = t - 3;
    if (wave1 >= 0 && wave1 <= 15) {
      const r1 = 17 + wave1 * 0.48;
      const th1 = wave1 < 9 ? 1.8 : 1.0;
      const col1 = wave1 < 6 ? U.B5 : wave1 < 11 ? U.B4 : U.B3;
      addLayer((tBuf) => {
        // Left wave arc angled gracefully above dome shoulder
        drawArc(tBuf, 34, 34, r1, Math.PI * 1.12, Math.PI * 1.42, th1, col1);
        // Right wave arc angled gracefully above dome shoulder
        drawArc(tBuf, 34, 34, r1, -Math.PI * 0.42, -Math.PI * 0.12, th1, col1);
      }, U.K, 1);
    }
    const wave2 = t - 8;
    if (wave2 >= 0 && wave2 <= 13) {
      const r2 = 17 + wave2 * 0.46;
      const col2 = wave2 < 5 ? U.B4 : U.B3;
      addLayer((tBuf) => {
        drawArc(tBuf, 34, 34, r2, Math.PI * 1.16, Math.PI * 1.38, 1.3, col2);
        drawArc(tBuf, 34, 34, r2, -Math.PI * 0.38, -Math.PI * 0.16, 1.3, col2);
      }, U.K, 1);
    }
    // Crisp tiny chime sparkle pop directly above button after click
    if (t >= 4 && t <= 12) {
      const sr = [1, 2, 3, 4, 3, 2, 2, 1, 0][t - 4];
      if (sr > 0) {
        addLayer((tBuf) => {
          px(tBuf, 34, 12, U.W);
          for (let k = 1; k <= sr; k++) {
            const c = k === sr ? U.B4 : U.W;
            px(tBuf, 34 - k, 12, c); px(tBuf, 34 + k, 12, c);
            px(tBuf, 34, 12 - k, c); px(tBuf, 34, 12 + k, c);
          }
        }, U.K, 1);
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
return tool_iron_bell_16bit;
},
function(){
const ui_folder_new_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    Y0: "#6e3c0a", Y1: "#b06612", Y2: "#e89a1a", Y3: "#ffc833", Y4: "#ffe56b", Y5: "#fff8c4",
    P0: "#7d90ad", P1: "#b8c7de", P2: "#e3ecf7", P3: "#ffffff",
    G0: "#0d4026", G1: "#19703d", G2: "#28a852", G3: "#54db6e", G4: "#a2f595", G5: "#e6ffd9",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.18) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function roundBox(x, y, x0, y0, x1, y1, r) {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(0, x0 + r - x, x - (x1 - r));
    const dy = Math.max(0, y0 + r - y, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const Y_RAMP = [U.Y0, U.Y1, U.Y2, U.Y3, U.Y4, U.Y5];
  const G_RAMP = [U.G0, U.G1, U.G2, U.G3, U.G4, U.G5];
  const P_RAMP = [U.P0, U.P1, U.P2, U.P3];

  function drawScene(f) {
    const ph = f / 48 * Math.PI * 2;
    // Gentle open-and-close breathing on folder flap + bouncy pop on green plus badge
    const openAmt = (Math.sin(ph - 0.5) * 0.5 + 0.5);
    const openPx = Math.round(openAmt * 3);
    const popCycle = (f % 24);
    const badgePop = popCycle < 8 ? Math.sin(popCycle / 8 * Math.PI) : 0;
    const badgeScale = 1 + badgePop * 0.14;
    const badgeLift = Math.round(badgePop * -2.2);

    // 1. Rear yellow folder body + rounded top-left index tab
    addLayer((t) => {
      for (let y = 12; y <= 54; y++) {
        for (let x = 9; x <= 53; x++) {
          const inTab = roundBox(x, y, 9, 13, 29, 25, 4);
          const inMain = roundBox(x, y, 9, 19, 53, 53, 4);
          if (!inTab && !inMain) continue;
          let l = 0.5 - ((y - 13) / 40) * 0.25 - ((x - 9) / 44) * 0.1;
          if (y <= 15 && x < 27) l = 0.85;
          if (y >= 20 && y <= 21 && x >= 27) l = 0.78;
          px(t, x, y, pick(Y_RAMP, l, x, y, 0.18));
        }
      }
      // Subtle recessed interior dark cavity when open
      for (let y = 21; y <= 31; y++) {
        for (let x = 12; x <= 50; x++) {
          px(t, x, y, U.Y0);
        }
      }
    }, U.K, 1);

    // 2. Peeking crisp white document sheet rising slightly as folder opens
    const paperLift = Math.round(openAmt * 3.5);
    addLayer((t) => {
      for (let y = 18 - paperLift; y <= 38; y++) {
        for (let x = 14; x <= 48; x++) {
          if (!roundBox(x, y, 14, 18 - paperLift, 48, 39, 2)) continue;
          let l = 0.88 - (x - 14) * 0.008 - (y - (18 - paperLift)) * 0.015;
          if (y === 18 - paperLift) l = 1.0;
          px(t, x, y, pick(P_RAMP, l, x, y, 0.15));
        }
      }
      // Decorative clean layout lines (no text)
      for (let x = 18; x <= 38; x++) px(t, x, 22 - paperLift, U.P0);
      for (let x = 18; x <= 43; x++) px(t, x, 25 - paperLift, U.P1);
    }, U.K, 1);

    // 3. Glossy golden front folder flap tilting forward gently
    const flapTop = 25 + openPx;
    const flapSkew = openPx * 0.9;
    addLayer((t) => {
      for (let y = flapTop; y <= 54; y++) {
        const ty = (y - flapTop) / (54 - flapTop || 1);
        const xSpread = Math.round((1 - ty) * flapSkew);
        const lx0 = 9 - xSpread, lx1 = 53 + xSpread;
        for (let x = lx0; x <= lx1; x++) {
          if (!roundBox(x, y, lx0, flapTop, lx1, 54, 4)) continue;
          const u = (x - lx0) / (lx1 - lx0 || 1);
          let l = 0.72 - u * 0.22 - ty * 0.28;
          // Glossy bevel top lip
          if (y <= flapTop + 1) l = 0.96 - u * 0.18;
          else if (y === flapTop + 2) l += 0.1;
          // Embossed subtle decorative bottom crease
          if (y >= 49 && y <= 50) l -= 0.14;
          if (y >= 52) l -= 0.22;
          // Soft diagonal sheen sweep
          const sh = (f < 26) ? Math.abs((x + y * 0.7) - (f * 2.5 + 10)) : 99;
          if (sh < 3.0) l = Math.min(1, l + 0.26);
          px(t, x, y, pick(Y_RAMP, l, x, y, 0.2));
        }
      }
      // Subtle molded accent groove across lower front
      for (let x = 14; x <= 47; x++) px(t, x, 48, U.Y1);
      for (let x = 14; x <= 47; x++) px(t, x, 49, U.Y4);
    }, U.K, 1);

    // 4. Glossy green circular NEW `+` badge on lower-right corner
    const bcx = 49, bcy = 48 + badgeLift;
    const br = 10.6 * badgeScale;
    addLayer((t) => {
      for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
        for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
          const dx = x - bcx, dy = y - bcy;
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          const u = dx / br, v = dy / br;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.22 - 0.3 * u - 0.32 * v + 0.42 * z;
          if (d > br - 1.6 && (u > 0.1 || v > 0.1)) l -= 0.22;
          if (badgePop > 0.45) l += 0.08;
          // Tight glossy arc on outer rim only so center white plus stays super crisp
          if (d > br - 3.0 && d < br - 1.3 && u < -0.22 && v < -0.22) l = 0.76;
          px(t, x, y, pick(G_RAMP, Math.min(0.76, l), x, y, 0.16));
        }
      }
      // Crisp dark emerald drop-lip beneath thick white `+` mark for unmistakable pop
      const arm = Math.round(5.0 * badgeScale);
      const thick = 2;
      for (let dy = -arm - 1; dy <= arm + 1; dy++) {
        for (let dx = -thick - 1; dx <= thick + 1; dx++) {
          if (Math.abs(dy) <= arm || Math.abs(dx) <= thick) px(t, bcx + dx, bcy + dy + 1, U.G0);
        }
      }
      for (let dx = -arm - 1; dx <= arm + 1; dx++) {
        for (let dy = -thick - 1; dy <= thick + 1; dy++) {
          if (Math.abs(dx) <= arm || Math.abs(dy) <= thick) px(t, bcx + dx, bcy + dy + 1, U.G0);
        }
      }
      for (let dy = -arm; dy <= arm; dy++) {
        for (let dx = -thick; dx <= thick; dx++) {
          px(t, bcx + dx, bcy + dy, U.W);
        }
      }
      for (let dx = -arm; dx <= arm; dx++) {
        for (let dy = -thick; dy <= thick; dy++) {
          px(t, bcx + dx, bcy + dy, U.W);
        }
      }
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Cheerful sparkles near popping badge & folder tab
    const s1 = (f - 3 + 48) % 48;
    if (s1 < 9) star(57, 37, [0, 1, 2, 3, 2, 1, 1, 0, 0][s1], U.G4);
    const s2 = (f - 27 + 48) % 48;
    if (s2 < 9) star(14, 10, [0, 1, 2, 2, 1, 1, 0, 0, 0][s2], U.Y5);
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
return ui_folder_new_16bit;
},
function(){
const ui_file_pdf_doc_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  const C = {
    K: "#251728",
    P0: "#637696", P1: "#9eb1cc", P2: "#d2def0", P3: "#ebf2fc", P4: "#ffffff",
    B0: "#143773", B1: "#1f5cb0", B2: "#3489de", B3: "#68bfff", B4: "#b8e6ff",
    L0: "#6e82a3", L1: "#9bb0cc", L2: "#c2d4eb",
    W: "#ffffff"
  };

  function toU32(hex) {
    let v = cache[hex];
    if (v === undefined) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  const U = {};
  for (const k in C) U[k] = toU32(C[k]);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.16) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(t, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix < S - 2 && iy < S - 2) t[iy * S + ix] = c;
  }
  function addLayer(fn, edge = U.K, thick = 1) {
    tmp.fill(0);
    fn(tmp);
    if (edge && thick > 0) {
      for (let y = 2; y < S - 2; y++) {
        const row = y * S;
        for (let x = 2; x < S - 2; x++) {
          const i = row + x;
          if (tmp[i]) continue;
          if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
        }
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) buf[i] = tmp[i];
  }
  function outerOutline(edge, thick = 2) {
    tmp.set(buf);
    for (let y = 2; y < S - 2; y++) {
      const row = y * S;
      for (let x = 2; x < S - 2; x++) {
        const i = row + x;
        if (tmp[i]) continue;
        let hit = false;
        outer: for (let dy = -thick; dy <= thick; dy++) {
          for (let dx = -thick; dx <= thick; dx++) {
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < S && ny < S && dx * dx + dy * dy <= thick * thick + 1 && tmp[ny * S + nx]) {
              hit = true; break outer;
            }
          }
        }
        if (hit) buf[i] = edge;
      }
    }
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    addLayer((t) => {
      px(t, x, y, U.W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? c : U.W;
        px(t, x - k, y, col); px(t, x + k, y, col);
        px(t, x, y - k, col); px(t, x, y + k, col);
      }
    }, U.K, 1);
  }

  const P_RAMP = [U.P0, U.P1, U.P2, U.P3, U.P4];
  const B_RAMP = [U.B0, U.B1, U.B2, U.B3, U.B4];

  function drawScene(f) {
    const bob = Math.round(Math.sin(f / 48 * Math.PI * 2) * 1.1);
    const x0 = 13, x1 = 54, y0 = 9 + bob, y1 = 58 + bob;
    const fold = 13;

    // 1. Crisp rounded paper sheet with top-right dog-ear cut corner
    addLayer((t) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          // Cut off top-right diagonal corner for dog-ear fold
          if (x > x1 - fold && y < y0 + fold && (x - (x1 - fold)) > (y - y0)) continue;
          // Subtle rounded corners on other 3 corners
          if (x < x0 + 3 && y < y0 + 3 && (x0 + 3 - x) ** 2 + (y0 + 3 - y) ** 2 > 10) continue;
          if (x < x0 + 3 && y > y1 - 3 && (x0 + 3 - x) ** 2 + (y - (y1 - 3)) ** 2 > 10) continue;
          if (x > x1 - 3 && y > y1 - 3 && (x - (x1 - 3)) ** 2 + (y - (y1 - 3)) ** 2 > 10) continue;

          const u = (x - x0) / (x1 - x0);
          const v = (y - y0) / (y1 - y0);
          let l = 0.94 - u * 0.14 - v * 0.2;
          // Soft bottom thick edge bevel
          if (y >= y1 - 3) l -= 0.18;
          if (x >= x1 - 2) l -= 0.1;
          // Crisp cast shadow right beneath the folded dog-ear corner!
          if (x >= x1 - fold - 1 && x <= x1 && y >= y0 + fold && y <= y0 + fold + 4) {
            l -= 0.28 * (1 - (y - (y0 + fold)) / 5);
          }
          px(t, x, y, pick(P_RAMP, l, x, y, 0.15));
        }
      }

      // Blue rounded header band across upper-left of sheet
      for (let y = y0 + 10; y <= y0 + 16; y++) {
        for (let x = x0 + 5; x <= x1 - 16; x++) {
          if ((x === x0 + 5 || x === x1 - 16) && (y === y0 + 10 || y === y0 + 16)) continue;
          const v = (y - (y0 + 10)) / 6;
          let l = 0.66 - v * 0.26 - (x - x0) * 0.004;
          if (y === y0 + 10) l += 0.16;
          // Subtle sequential shimmer sweeping across header
          const sweep = (f < 18) ? Math.abs(x - (x0 + 4 + f * 1.8)) : 99;
          if (sweep < 2.6) l = 0.94;
          px(t, x, y, pick(B_RAMP, Math.max(0.28, l), x, y, 0.12));
        }
      }

      // Structured content layout lines illuminating sequentially top-to-bottom!
      const bars = [
        { y: y0 + 22, w: 30 },
        { y: y0 + 28, w: 26 },
        { y: y0 + 34, w: 30 },
        { y: y0 + 40, w: 19 }
      ];
      for (let b = 0; b < bars.length; b++) {
        const bar = bars[b];
        const phase = (f - b * 7 + 48) % 48;
        const lit = phase < 12;
        for (let dy = 0; dy < 3; dy++) {
          for (let x = x0 + 5; x <= x0 + 5 + bar.w; x++) {
            let col;
            if (lit) {
              const dist = Math.abs(x - (x0 + 5 + (phase / 12) * bar.w));
              col = dist < 4.5 ? U.B3 : (dy === 0 ? U.B2 : U.B1);
            } else {
              col = dy === 0 ? U.L1 : dy === 1 ? U.L2 : U.L0;
            }
            px(t, x, bar.y + dy, col);
          }
        }
      }
      // Subtle rounded blue square badge dot beside top lines (no text)
      for (let dy = 0; dy < 5; dy++) {
        for (let dx = 0; dx < 5; dx++) {
          if ((dx === 0 || dx === 4) && (dy === 0 || dy === 4)) continue;
          px(t, x1 - 11 + dx, y0 + 39 + dy, dy < 2 ? U.B3 : U.B1);
        }
      }
    }, U.K, 1);

    // 2. Folded dog-ear triangular flap at top-right with specular gleam
    addLayer((t) => {
      const fx0 = x1 - fold, fy1 = y0 + fold;
      const glint = (f >= 18 && f < 34) ? (f - 18) : -10;
      for (let y = y0; y <= fy1; y++) {
        for (let x = fx0; x <= x1; x++) {
          // Lower-left triangle matching diagonal fold crease
          if ((x - fx0) > (y - y0)) continue;
          let l = 0.65 + (x - fx0) * 0.015 + (fy1 - y) * 0.025;
          if (Math.abs((x - fx0) - (y - y0)) <= 1.2) l = 0.96;
          if (y === fy1) l = 0.42;
          if (glint >= 0 && Math.abs((x + y) - (fx0 + fy1 - 6 + glint)) < 2.2) l = 1.0;
          px(t, x, y, pick(P_RAMP, l, x, y, 0.14));
        }
      }
    }, U.K, 1);

    // Bold 16bit exterior outline
    outerOutline(U.K, 2);

    // Crisp sparkle on folded dog-ear corner
    const s1 = (f - 22 + 48) % 48;
    if (s1 < 9) star(47, 15 + bob, [0, 1, 2, 3, 4, 3, 2, 1, 0][s1], U.B4);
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
return ui_file_pdf_doc_16bit;
}
]);
