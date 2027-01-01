window.pixelBatch("9011-16bit",[
function(){
const stat_fountain_pen_blue_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    B0: rgb("#0f1733"),
    B1: rgb("#1a2b5c"),
    B2: rgb("#2a458c"),
    B3: rgb("#4067ba"),
    B4: rgb("#6a94e0"),
    B5: rgb("#a8c8f5"),
    B6: rgb("#eaf4ff"),
    G0: rgb("#6b400c"),
    G1: rgb("#a86a12"),
    G2: rgb("#de9e1f"),
    G3: rgb("#ffd147"),
    G4: rgb("#fff09c"),
    G5: rgb("#fffde6"),
    IK0: rgb("#142f78"),
    IK1: rgb("#2559bf"),
    IK2: rgb("#4c96f5"),
    IK3: rgb("#a8d8ff"),
    W: rgb("#fffefd"),
  };

  const NAVY = [C.B0, C.B1, C.B2, C.B3, C.B4];
  const GOLD = [C.G0, C.G1, C.G2, C.G3, C.G4];

  function pick(ramp, v) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const bob = Math.sin(a) * 1.1;
    const sheenU = ((f * 1.75) % 86) - 10;

    // Nib tip bottom-left (11, 56) -> barrel finial top-right (58, 9)
    const ox = 11.5, oy = 56.5 + bob;
    const ang = -Math.PI / 4; // axis unit vector = (+0.707, -0.707)
    const ca = Math.cos(ang), sa = Math.sin(ang);

    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - ox, dy = y - oy;
        // s = distance along pen from nib tip (0..67), t = perpendicular distance
        const s = dx * ca + dy * sa;
        const t = -dx * sa + dy * ca;
        if (s < 0 || s > 66) continue;

        let halfW = 0;
        let part = 0; // 1=nib, 2=gold band, 3=grip, 4=barrel, 5=finial

        if (s < 18.5) {
          // Sculpted ornate gold fountain nib with wide shoulder
          part = 1;
          if (s < 11.5) {
            halfW = 0.65 + Math.pow(s / 11.5, 0.82) * 5.6;
          } else {
            halfW = 6.25 - ((s - 11.5) / 7.0) * 1.3;
          }
        } else if (s < 21.5) {
          part = 2;
          halfW = 5.3;
        } else if (s < 32.5) {
          // Slightly concave ergonomic grip section
          part = 3;
          const gt = (s - 21.5) / 11.0;
          halfW = 4.95 - Math.sin(gt * Math.PI) * 0.45 + gt * 0.7;
        } else if (s < 37.5) {
          // Double ornate gold center cap/barrel band
          part = 2;
          halfW = 6.0;
        } else if (s < 61.5) {
          // Glossy thick deep-navy barrel body
          part = 4;
          const bt = (s - 37.5) / 24.0;
          halfW = 6.1 - bt * bt * 1.1;
        } else {
          // Gold collar + rounded domed navy finial end
          const ft = (s - 61.5) / 4.5;
          if (s < 63.2) {
            part = 2;
            halfW = 4.95;
          } else {
            part = 5;
            const r = Math.max(0, 1 - Math.pow((s - 63.2) / 2.8, 2));
            halfW = 4.6 * Math.sqrt(r);
          }
        }

        if (Math.abs(t) > halfW || halfW < 0.4) continue;
        const u = t / halfW; // -1 (upper-left lit side) to +1 (lower-right dark side)
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let col = C.B2;

        if (part === 1) {
          // Gold fountain nib with central slit, breather hole & gleaming glint
          const slit = Math.abs(t) < 0.48 && s >= 1.5 && s <= 11.8;
          const hole = Math.hypot(s - 12.2, t) < 1.15;
          if (slit || hole) {
            col = C.B0;
          } else {
            let lum = 0.24 + 0.64 * (0.65 * z - 0.38 * u);
            // Decorative engraved scrollwork edge line on nib shoulders
            if (s > 7 && s < 16 && Math.abs(Math.abs(u) - 0.68) < 0.14) lum -= 0.25;
            // Traveling shine sweeping across gold nib
            if (Math.abs(s - sheenU) < 2.2 && u < 0.3) lum += 0.35;
            col = lum > 0.92 ? C.G5 : pick(GOLD, lum);
          }
          // Tiny wet blue ink hint coating very tip of nib
          if (s < 2.2 && Math.abs(t) < 0.9) col = C.IK1;
        } else if (part === 2) {
          let lum = 0.2 + 0.66 * (0.62 * z - 0.42 * u);
          if (Math.abs(s - 34.8) < 0.65) lum -= 0.35; // divider groove in double ring
          if (Math.abs(s - sheenU) < 2.4 && u < 0.35) lum += 0.35;
          col = lum > 0.9 ? C.G5 : pick(GOLD, lum);
        } else {
          // Glossy deep-navy lacquer finish with crisp long specular highlight
          let lum = 0.16 + 0.62 * (0.64 * z - 0.4 * u);
          if (Math.abs(u + 0.42) < 0.17 && part !== 5) {
            col = Math.abs(s - sheenU) < 4.5 ? C.B6 : C.B5;
          } else if (Math.abs(s - sheenU) < 2.2 && u < 0.25) {
            col = C.B5;
          } else {
            col = pick(NAVY, lum);
          }
          // Subtle inner rim light on dark underside of lacquer barrel
          if (u > 0.72 && u < 0.92 && part === 4) col = C.B2;
        }
        buf[y * N + x] = col;
      }
    }

    // Swelling glossy blue ink droplet hanging/gleaming at nib tip!
    const dp = f % 48;
    const dropScale = dp < 18 ? 0.55 + (dp / 18) * 0.55 : (dp < 28 ? 1.1 - (dp - 18) * 0.08 : 0.3 + Math.sin(dp * 0.3) * 0.15);
    const dropFall = dp >= 18 && dp < 28 ? (dp - 18) * 0.32 : 0;
    const dcx = 8.5, dcy = 58.2 + bob + dropFall;
    const rx = 2.6 * dropScale, ry = 3.0 * dropScale;
    if (rx > 0.6) {
      for (let y = Math.floor(dcy - ry); y <= Math.ceil(dcy + ry); y++) {
        for (let x = Math.floor(dcx - rx); x <= Math.ceil(dcx + rx); x++) {
          if (x < 4 || x >= N - 4 || y < 4 || y >= N - 4) continue;
          const u = (x - dcx) / rx, v = (y - dcy) / ry;
          if (u * u + v * v <= 1) {
            buf[y * N + x] = (u < -0.15 && v < -0.1) ? C.IK3 : (v < 0.25 ? C.IK2 : (v < 0.65 ? C.IK1 : C.IK0));
          }
        }
      }
    }

    outlineAll(C.K);

    // Crisp gold nib sparkle & barrel glint
    const sp = f % 48;
    if (sp >= 10 && sp < 19) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0, 0][sp - 10];
      const sx = 20, sy = Math.round(47 + bob);
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.W;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.G4;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.G4;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.G4;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.G4;
        }
      }
    }
    if (sp >= 30 && sp < 38) {
      const r = [0, 1, 2, 1, 1, 0, 0, 0][sp - 30];
      const sx = 47, sy = Math.round(20 + bob);
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.W;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.B6;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.B6;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.B6;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.B6;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_fountain_pen_blue_16bit;
},
function(){
const stat_pastel_markers_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    W0: rgb("#b8c2d6"),
    W1: rgb("#dce4f0"),
    W2: rgb("#f0f4fa"),
    W3: rgb("#fffefd"),
    PL0: rgb("#5f86a8"),
    PL1: rgb("#93bddb"),
    PL2: rgb("#c4e3f5"),
    PL3: rgb("#ebf7ff"),
    SH: rgb("#89a3bf"),
  };

  const MARKERS = [
    // Pink, Sky Blue, Mint Green, Pastel Yellow
    { x: 14, cols: [rgb("#8f395a"), rgb("#cf618b"), rgb("#f792b6"), rgb("#ffc4d9"), rgb("#fff0f5")] },
    { x: 25, cols: [rgb("#2d6391"), rgb("#4f98d1"), rgb("#80c8f5"), rgb("#bfe5fc"), rgb("#eff9ff")] },
    { x: 36, cols: [rgb("#347a46"), rgb("#59b065"), rgb("#91de8a"), rgb("#c8f5bf"), rgb("#f2ffed")] },
    { x: 47, cols: [rgb("#9c781e"), rgb("#d4a72e"), rgb("#f7d863"), rgb("#ffeba1"), rgb("#fff9db")] },
  ];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function pick(ramp, v) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function drawMarker(m, hop, flash) {
    const x0 = m.x;
    const w = 8; // width 8px + dark divider
    const topY = 12 - hop;
    const botY = 55;
    const ramp = m.cols;

    // Rounded top cap dome
    for (let y = topY; y <= topY + 19; y++) {
      const capEdge = y < topY + 2 ? 1 : 0;
      for (let x = x0 + capEdge; x <= x0 + w - capEdge; x++) {
        const u = (x - (x0 + w * 0.5)) / (w * 0.5);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let lum = 0.28 + 0.58 * (0.64 * z - 0.36 * u) + flash * 0.22;
        if (y === topY) lum += 0.2;
        if (Math.abs(u + 0.45) < 0.22) lum += 0.25;
        // Molded cap pocket clip ridge on right side
        if (x === x0 + w - 2 && y >= topY + 3 && y <= topY + 14) lum += 0.14;
        if (x === x0 + w - 1 && y >= topY + 3 && y <= topY + 14) lum -= 0.22;
        px(x, y, pick(ramp, lum));
      }
    }
    // Cap bottom ring lip
    for (let x = x0; x <= x0 + w; x++) {
      px(x, topY + 19, ramp[0]);
      px(x, topY + 20, ramp[1]);
    }

    // Crisp white marker barrel body with pastel tint band
    for (let y = topY + 21; y <= botY; y++) {
      for (let x = x0; x <= x0 + w; x++) {
        const u = (x - (x0 + w * 0.5)) / (w * 0.5);
        if (y >= topY + 25 && y <= topY + 29) {
          // Decorative colored collar stripe (no text!)
          px(x, y, pick(ramp, 0.55 - u * 0.25));
        } else {
          // Clean shaded white body
          const col = u < -0.35 ? C.W3 : (u < 0.15 ? C.W2 : (u < 0.65 ? C.W1 : C.W0));
          px(x, y, col);
        }
      }
    }

    // Dark side separator between sibling markers
    for (let y = topY + 1; y <= botY; y++) {
      if (x0 + w + 1 < N - 3) buf[y * N + x0 + w + 1] = C.K;
    }
  }

  function render(f) {
    // Back panel rim of clear plastic pouch
    for (let y = 26; y <= 57; y++) {
      for (let x = 10; x <= 59; x++) {
        const r = y === 26 && (x < 12 || x > 57);
        if (r) continue;
        buf[y * N + x] = (x === 10 || x === 59 || y === 26) ? C.PL0 : C.PL2;
      }
    }
    // Cute rounded hanging tab hole at back top of pouch? Skip so markers shine boldly!

    // Compute wave hop & flash for each of the 4 pastel markers
    const hops = [];
    const flashes = [];
    for (let i = 0; i < 4; i++) {
      const t = ((f - i * 12) + 48) % 48;
      if (t < 10) {
        const p = Math.sin(t / 10 * Math.PI);
        hops.push(Math.round(p * 4));
        flashes.push(p);
      } else {
        hops.push(0);
        flashes.push(0);
      }
    }

    // Draw all 4 markers in sequence
    for (let i = 0; i < 4; i++) {
      drawMarker(MARKERS[i], hops[i], flashes[i]);
    }

    // Clear glossy front plastic pouch overlay (opaque cool-tint specular illusion!)
    for (let y = 34; y <= 57; y++) {
      for (let x = 10; x <= 59; x++) {
        // Rounded bottom corners
        if (y >= 55 && (x <= 11 || x >= 58)) continue;
        if (y === 57 && (x <= 13 || x >= 56)) continue;
        const i = y * N + x;
        // Molded clear pouch perimeter borders
        if (x === 10 || x === 11 || x === 58 || x === 59 || y === 56 || y === 57) {
          buf[i] = (x <= 11 && y < 56) ? C.PL3 : C.PL0;
          continue;
        }
        // Top pouch front opening glossy rim line
        if (y === 34) {
          buf[i] = C.PL3;
          continue;
        }
        if (y === 35) {
          buf[i] = C.PL1;
          continue;
        }
        // Crisp diagonal white sheen streaks across clear vinyl front
        const d1 = (x + y * 0.85) - 56;
        const d2 = (x + y * 0.85) - 70;
        const d3 = (x + y * 0.85) - 74;
        if ((d1 >= 0 && d1 < 3.2) || (d2 >= 0 && d2 < 2.2) || (d3 >= 0 && d3 < 1.2)) {
          buf[i] = C.PL3;
        } else if (y >= 53) {
          // Bottom sealed pouch crease reflection
          buf[i] = (y === 54) ? C.PL2 : C.PL1;
        }
      }
    }

    // Subtle tiny aqua side highlight ticks inside case edge
    for (let y = 36; y <= 53; y += 2) {
      buf[y * N + 12] = C.PL2;
      buf[y * N + 57] = C.SH;
    }

    outlineAll(C.K);

    // Cute 4-point star sparkle popping above whichever marker is bouncing!
    for (let i = 0; i < 4; i++) {
      if (flashes[i] > 0.3) {
        const r = flashes[i] > 0.78 ? 2 : 1;
        const sx = MARKERS[i].x + 4;
        const sy = Math.max(5, 8 - hops[i] + 1);
        buf[sy * N + sx] = C.W3;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = MARKERS[i].cols[3];
          if (sx + k < N - 3) buf[sy * N + sx + k] = MARKERS[i].cols[3];
          if (sy - k >= 3) buf[(sy - k) * N + sx] = MARKERS[i].cols[3];
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = MARKERS[i].cols[3];
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_pastel_markers_16bit;
},
function(){
const stat_eraser_sleeve_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    E0: rgb("#93a1b8"),
    E1: rgb("#bcc7d9"),
    E2: rgb("#dfe6f0"),
    E3: rgb("#f3f6fb"),
    E4: rgb("#fffefd"),
    B0: rgb("#163273"),
    B1: rgb("#2350ab"),
    B2: rgb("#3872de"),
    B3: rgb("#6ba1f7"),
    B4: rgb("#b8d7ff"),
    SW0: rgb("#a6b1c4"),
    SW1: rgb("#cfd7e6"),
    SW2: rgb("#edf1f7"),
    SW3: rgb("#fffefd"),
    D0: rgb("#161826"),
    D1: rgb("#2c324a"),
    D2: rgb("#464f70"),
    D3: rgb("#6a759c"),
    Y: rgb("#fff2a8"),
  };

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function quadFill(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(N - 4, Math.ceil(maxY)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i]));
        const xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = fn(x, y);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  // Bilinear projection into isometric 3D box faces
  function lerpPt(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const tilt = Math.sin(a) * 0.055;
    const bob = Math.sin(a * 2) * 1.1;
    const sheenPos = ((f * 1.7) % 64) - 10;

    const local = new Uint32Array(N * N);
    const prev = buf.slice();
    buf.fill(0);

    // 3D tilted rectangular eraser block vertices:
    // Top face corners: TL (8,28), TR (42,14), BR (60,29), BL (26,44)
    // Extruded downward by thickness H = 14px -> crisp chunky iconic eraser!
    const H = 14;
    const TL = [8, 28], TR = [42, 13], BR = [60, 29], BL = [26, 44];
    const TLb = [TL[0], TL[1] + H], BLb = [BL[0], BL[1] + H], BRb = [BR[0], BR[1] + H];

    // Exposed white rubber portion: u in [0, 0.34] along TL->TR and BL->BR
    const sU = 0.34;
    const S_TL = lerpPt(TL, TR, sU);
    const S_BL = lerpPt(BL, BR, sU);
    const S_BLb = lerpPt(BLb, BRb, sU);

    // Helper for iconic classic Blue / White / Black horizontal paper sleeve bands!
    // v goes from front-left (0) to back-right (1) across the sleeve width
    function sleeveCol(u, v, face, d) {
      // Top band: deep classic royal blue (v in 0..0.34)
      // Mid band: crisp clean white stripe (v in 0.34..0.67)
      // Low band: deep charcoal-black stripe (v in 0.67..1.0)
      if (v < 0.34) {
        if (face === "top") return d ? C.B4 : (u < 0.55 ? C.B3 : C.B2);
        if (face === "front") return u < 0.48 ? C.B2 : C.B1;
        return C.B0;
      }
      if (v < 0.67) {
        if (face === "top") return d ? C.SW3 : (u < 0.55 ? C.SW3 : C.SW2);
        if (face === "front") return C.SW1;
        return C.SW0;
      }
      if (face === "top") return d ? C.D3 : (u < 0.55 ? C.D2 : C.D1);
      if (face === "front") return C.D1;
      return C.D0;
    }

    // 1) White eraser exposed LEFT END FACE
    quadFill([TL, BL, BLb, TLb], (x, y) => {
      const t = (y - TL[1]) / (BLb[1] - TL[1]);
      if (y < TL[1] + 2) return C.E4;
      if (Math.abs(x - TL[0]) < 1.6) return C.E3;
      return t < 0.55 ? C.E2 : C.E1;
    });

    // 2) White eraser exposed TOP FACE
    quadFill([TL, S_TL, S_BL, BL], (x, y) => {
      const gx = (x - TL[0]) / 14;
      const gy = (y - TL[1]) / 16;
      const isSheen = Math.abs((x + y * 0.8) - (sheenPos + 20)) < 2.2;
      if (isSheen) return C.E4;
      return (gx + gy < 0.85) ? C.E4 : C.E3;
    });

    // 3) White eraser exposed FRONT-LOWER FACE
    quadFill([BL, S_BL, S_BLb, BLb], (x, y) => {
      const t = (y - BL[1]) / H;
      if (t < 0.2) return C.E3;
      return t < 0.65 ? C.E2 : C.E0;
    });

    // 4) Iconic striped paper sleeve TOP FACE (u = 0.34..1.0)
    // Sample grid cleanly onto top quad
    for (let iu = 0; iu <= 60; iu++) {
      const u = iu / 60;
      const pTop = lerpPt(S_TL, TR, u);
      const pBot = lerpPt(S_BL, BR, u);
      for (let iv = 0; iv <= 48; iv++) {
        const v = iv / 48;
        const px_ = Math.round(pTop[0] + (pBot[0] - pTop[0]) * v);
        const py_ = Math.round(pTop[1] + (pBot[1] - pTop[1]) * v);
        if (px_ < 3 || px_ >= N - 3 || py_ < 3 || py_ >= N - 3) continue;
        // Slight crisp diagonal paper shine across sleeve
        const gloss = Math.abs((px_ + py_ * 0.7) - (sheenPos + 36)) < 2.0;
        let col = sleeveCol(u, v, "top", gloss);
        // Subtle bevel highlight right along sleeve opening rim
        if (u < 0.04) col = v < 0.34 ? C.B4 : (v < 0.67 ? C.SW3 : C.D3);
        buf[py_ * N + px_] = col;
      }
    }

    // 5) Striped paper sleeve FRONT-RIGHT thickness wall (matching top stripes wrapped around corner!)
    for (let iu = 0; iu <= 56; iu++) {
      const u = iu / 56;
      const pTop = lerpPt(S_BL, BR, u);
      const pBot = lerpPt(S_BLb, BRb, u);
      for (let ih = 0; ih <= 30; ih++) {
        const h = ih / 30;
        const px_ = Math.round(pTop[0] + (pBot[0] - pTop[0]) * h);
        const py_ = Math.round(pTop[1] + (pBot[1] - pTop[1]) * h);
        if (px_ < 3 || px_ >= N - 3 || py_ < 3 || py_ >= N - 3) continue;
        // Wrap black band neatly along front edge, blue lip hint near left edge
        const vWrap = 0.85;
        let col = sleeveCol(u, vWrap, "front", false);
        if (h < 0.14) col = C.D3;
        if (u > 0.45 && u < 0.75 && h > 0.35 && h < 0.7) col = C.D2;
        if (u < 0.04) col = C.D2;
        buf[py_ * N + px_] = col;
      }
    }

    // Crisp recessed shadow line separating exposed white rubber from paper sleeve lip!
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const p1 = lerpPt(S_TL, S_BL, t);
      const p2 = lerpPt(S_BL, S_BLb, t);
      buf[Math.round(p1[1]) * N + Math.round(p1[0]) - 1] = C.E0;
      buf[Math.round(p1[1]) * N + Math.round(p1[0])] = C.K;
      buf[Math.round(p2[1]) * N + Math.round(p2[0]) - 1] = C.E0;
      buf[Math.round(p2[1]) * N + Math.round(p2[0])] = C.K;
    }

    // Subtle crisp corner crease highlight along white eraser block ridge
    for (let i = 0; i <= 24; i++) {
      const p = lerpPt(TL, BL, i / 24);
      buf[Math.round(p[1]) * N + Math.round(p[0])] = C.E4;
    }

    // Subtle crisp ridge highlight & dark crease separating top/front sleeve corners
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const p = lerpPt(S_BL, BR, t);
      const rx = Math.round(p[0]), ry = Math.round(p[1]);
      if (ry >= 4 && ry < N - 4) buf[(ry - 1) * N + rx] = C.D3;
      buf[ry * N + rx] = C.K;
    }

    outlineAll(C.K);

    // Apply charming gentle rocking tilt around center
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    local.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - 34, dy = y - (34 + bob);
        const sx = Math.round(34 + dx * ct + dy * st);
        const sy = Math.round(34 - dx * st + dy * ct);
        if (sx >= 3 && sx < N - 3 && sy >= 3 && sy < N - 3 && buf[sy * N + sx]) {
          local[y * N + x] = buf[sy * N + sx];
        }
      }
    }
    buf.set(prev);
    for (let i = 0; i < N * N; i++) if (local[i]) buf[i] = local[i];

    // Sparkling shine on exposed white rubber corner!
    const sp = f % 48;
    if (sp >= 12 && sp < 21) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0, 0][sp - 12];
      const sx = 14, sy = Math.round(25 + bob);
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.E4;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.Y;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.Y;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.Y;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.Y;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_eraser_sleeve_16bit;
},
function(){
const stat_clear_ruler_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    A0: rgb("#2a6d8f"),
    A1: rgb("#4ea0c4"),
    A2: rgb("#7ccbe6"),
    A3: rgb("#aee6f7"),
    A4: rgb("#daf6fc"),
    A5: rgb("#f2fcff"),
    W: rgb("#fffefd"),
    TK0: rgb("#172842"),
    TK1: rgb("#28466b"),
    SP: rgb("#ffffff"),
  };

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const bob = Math.sin(a) * 1.1;
    // Traveling diagonal sheen sweeping smoothly from left end to right end
    const sheenU = ((f * 1.75) % 86) - 43;

    const cx = 34, cy = 34 + bob;
    const ang = -0.58; // Dynamic ~-33 deg diagonal
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const halfL = 28.5;
    const halfW = 8.4;

    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - cx, dy = y - cy;
        // Ruler local coordinates: u along length (-31..+31), v across width (-8.6..+8.6)
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        if (Math.abs(u) > halfL || Math.abs(v) > halfW) continue;

        // Slightly rounded molded plastic corners
        const cu = Math.max(0, Math.abs(u) - (halfL - 2.2));
        const cv = Math.max(0, Math.abs(v) - (halfW - 2.2));
        if (cu * cu + cv * cv > 4.84) continue;

        // Circular hanging hole punched near right end (u=+25.2, v=0.8)
        const holeD = Math.hypot(u - 25.2, v - 0.8);
        if (holeD < 2.2) continue;

        // Crisp dark molded plastic edge around hanging hole
        let col = C.A3;
        if (holeD < 3.1) {
          col = v > 0.8 ? C.A0 : C.A5;
        } else if (v < -halfW + 1.5) {
          // Top beveled edge catchlight
          col = C.A5;
        } else if (v > halfW - 2.2) {
          // Bottom thick molded acrylic depth rim
          col = v > halfW - 1.0 ? C.A0 : C.A1;
        } else if (Math.abs(v - 1.2) < 1.3 && Math.abs(u) < 21.5) {
          // Classic recessed molded finger grip groove along center!
          col = v < 1.2 ? C.A2 : C.A4;
        } else if (Math.abs(u) > halfL - 1.5) {
          col = u < 0 ? C.A4 : C.A1;
        } else {
          // Clean icy-aqua transparent plastic surface tint
          col = v < 0 ? C.A3 : C.A2;
        }

        // Fixed soft acrylic angled reflection streaks for instant glass feel
        const ref1 = Math.abs((u - v * 0.6) + 12);
        const ref2 = Math.abs((u - v * 0.6) - 10);
        if (ref1 < 2.0 || ref2 < 1.4) {
          col = C.A4;
        }

        // Animated bright light band gliding diagonally across transparent body!
        const sw = Math.abs((u - v * 0.85) - sheenU);
        if (sw < 2.6) {
          col = sw < 1.15 ? C.W : C.A5;
        }

        // Crisp dark-navy millimeter / half-cm / full-cm graduation ticks along top beveled edge!
        // Placed from u=-27 to u=+21 (NO text or digits)
        if (u >= -27 && u <= 21.5 && v >= -halfW + 0.3 && v <= -1.2) {
          const tickPos = u + 27;
          const mod = Math.abs(tickPos - Math.round(tickPos / 1.5) * 1.5);
          if (mod < 0.42) {
            const idx = Math.round(tickPos / 1.5);
            const len = (idx % 4 === 0) ? 5.6 : ((idx % 2 === 0) ? 4.0 : 2.6);
            if (v <= -halfW + 0.3 + len) {
              col = (idx % 4 === 0) ? C.TK0 : C.TK1;
            }
          }
        }

        buf[y * N + x] = col;
      }
    }

    // Subtle crisp dark edge outline separating acrylic edge from background
    outlineAll(C.K);

    // Extra crisp dark inner rim inside hanging hole so hole reads instantaneously
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - cx, dy = y - cy;
        const u = dx * ca + dy * sa;
        const v = -dx * sa + dy * ca;
        const d = Math.hypot(u - 25.2, v - 0.8);
        if (d >= 2.0 && d < 2.6 && !buf[y * N + x]) buf[y * N + x] = C.K;
      }
    }

    // Crisp star glint twinkling near right hanging hole when light sweeps past!
    const sp = f % 48;
    if (sp >= 28 && sp < 37) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0, 0][sp - 28];
      const hx = Math.round(cx + 25.2 * ca - 0.8 * sa);
      const hy = Math.round(cy + 25.2 * sa + 0.8 * ca) - 3;
      if (hx >= 5 && hx < N - 5 && hy >= 5 && hy < N - 5) {
        buf[hy * N + hx] = C.SP;
        for (let k = 1; k <= r; k++) {
          if (hx - k >= 3) buf[hy * N + hx - k] = C.A5;
          if (hx + k < N - 3) buf[hy * N + hx + k] = C.A5;
          if (hy - k >= 3) buf[(hy - k) * N + hx] = C.A5;
          if (hy + k < N - 3) buf[(hy + k) * N + hx] = C.A5;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_clear_ruler_16bit;
},
function(){
const stat_hole_punch_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    BL0: rgb("#112652"),
    BL1: rgb("#1e438a"),
    BL2: rgb("#3168c2"),
    BL3: rgb("#5894eb"),
    BL4: rgb("#93c2ff"),
    BL5: rgb("#d6ebff"),
    SL0: rgb("#424c63"),
    SL1: rgb("#6d7b96"),
    SL2: rgb("#9ca9c2"),
    SL3: rgb("#ccd5e6"),
    SL4: rgb("#eef3fa"),
    SL5: rgb("#fffefd"),
    RB0: rgb("#1c1c29"),
    RB1: rgb("#2e3045"),
    RB2: rgb("#464a66"),
    P0: rgb("#c2cde0"),
    P1: rgb("#fffefd"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function polyFill(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.max(3, Math.floor(minY)); y <= Math.min(N - 4, Math.ceil(maxY)); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.max(3, Math.round(xs[i]));
        const xb = Math.min(N - 4, Math.round(xs[i + 1]));
        for (let x = xa; x <= xb; x++) {
          const c = fn(x, y);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function drawChad(cx, cy, r) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    if (cx < 5 || cx > N - 6 || cy < 5 || cy > N - 6) return;
    // Crisp tiny white punched paper circle with dark outline!
    for (let dy = -r - 1; dy <= r + 1; dy++) {
      for (let dx = -r - 1; dx <= r + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= r + 0.15) {
          buf[(cy + dy) * N + (cx + dx)] = (dx + dy > 0.6) ? C.P0 : C.P1;
        } else if (d <= r + 1.05) {
          buf[(cy + dy) * N + (cx + dx)] = C.K;
        }
      }
    }
  }

  function render(f) {
    // Tactile crisp *SNAP* punch timing across 48 frames
    // 0..10: rest up; 10..14: tiny anticipation lift; 14..18: snappy push down;
    // 18..22: held depressed; 22..30: springy return up; 30..48: rest up
    let press = 0;
    if (f >= 10 && f < 14) press = -0.14 * Math.sin((f - 10) / 4 * Math.PI);
    else if (f >= 14 && f < 18) press = Math.sin((f - 14) / 4 * Math.PI * 0.5);
    else if (f >= 18 && f < 22) press = 1.0;
    else if (f >= 22 && f < 30) {
      const t = (f - 22) / 8;
      press = Math.cos(t * Math.PI * 0.5) * (1 - 0.12 * Math.sin(t * Math.PI));
    }

    const baseSquash = press > 0.85 ? 1 : 0;
    const leverDrop = press * 7.2;

    // 1) Heavy dark rubberized bottom chip tray / foot deck
    const tray = [
      [10, 46 + baseSquash], [56, 46 + baseSquash],
      [60, 52 + baseSquash], [56, 56], [10, 56], [6, 52 + baseSquash]
    ];
    polyFill(tray, (x, y) => {
      if (y <= 47 + baseSquash) return C.RB2;
      if (y >= 54) return C.RB0;
      return x > 48 ? C.RB0 : C.RB1;
    });

    // 2) Lower sturdy brushed-steel deck base plate
    const deck = [
      [8, 41 + baseSquash], [53, 41 + baseSquash],
      [59, 46 + baseSquash], [56, 50 + baseSquash],
      [10, 50 + baseSquash], [6, 45 + baseSquash]
    ];
    polyFill(deck, (x, y) => {
      if (y === 41 + baseSquash) return C.SL5;
      if (y <= 43 + baseSquash) return x < 42 ? C.SL4 : C.SL3;
      if (y <= 46 + baseSquash) return x < 38 ? C.SL2 : C.SL1;
      return C.SL0;
    });

    // Cute tiny silver center paper-guide alignment tab peeking out front!
    for (let x = 28; x <= 34; x++) {
      px(x, 49 + baseSquash, C.SL3);
      px(x, 50 + baseSquash, C.SL1);
    }

    // 3) Horizontal recessed dark paper insertion slot gap
    for (let y = 37 + baseSquash; y <= 41 + baseSquash; y++) {
      for (let x = 11; x <= 48; x++) {
        buf[y * N + x] = y === 37 + baseSquash ? C.RB0 : C.RB1;
      }
    }

    // 4) Two unmistakable shiny cylindrical steel punch dies inside slot!
    for (const dx of [18, 37]) {
      const dieTop = 30 + Math.round(press * 4.5);
      for (let y = dieTop; y <= 41 + baseSquash; y++) {
        for (let x = dx - 2; x <= dx + 2; x++) {
          const u = x - dx;
          buf[y * N + x] = u === -1 ? C.SL5 : (u === 0 ? C.SL3 : (u < 0 ? C.SL2 : (u === 1 ? C.SL1 : C.SL0)));
        }
      }
    }

    // 5) Sturdy rear hinge block in blue metal (supports handle pivot at x=50, y=34)
    const hinge = [
      [44, 30 + baseSquash], [55, 30 + baseSquash],
      [58, 41 + baseSquash], [45, 41 + baseSquash]
    ];
    polyFill(hinge, (x, y) => {
      const l = (55 - x) * 0.05 + (40 - y) * 0.03;
      return l > 0.55 ? C.BL3 : (l > 0.25 ? C.BL2 : (l > 0 ? C.BL1 : C.BL0));
    });
    // Silver steel hinge pivot pin rivet
    px(51, 35 + baseSquash, C.SL5); px(52, 35 + baseSquash, C.SL2);
    px(51, 36 + baseSquash, C.SL2); px(52, 36 + baseSquash, C.SL0);

    // 6) Arched glossy bright-blue enameled steel top LEVER HANDLE!
    // Pivots cleanly from hinge (52, 34) down across left side (x=9)
    const handlePts = [
      [8, 25 + leverDrop], [13, 19 + leverDrop], [27, 17 + leverDrop * 0.72],
      [43, 21 + leverDrop * 0.35], [54, 29 + baseSquash],
      [53, 33 + baseSquash], [42, 29 + leverDrop * 0.35],
      [28, 28 + leverDrop * 0.72], [11, 32 + leverDrop], [7, 29 + leverDrop]
    ];
    polyFill(handlePts, (x, y) => {
      const topApprox = 18 + Math.pow((x - 28) / 22, 2) * 8 + leverDrop * (1 - (x - 8) / 48);
      const d = y - topApprox;
      // Classic bright glossy enamel blue dome highlight
      if (d < 1.8) return x < 34 ? C.BL5 : C.BL4;
      if (d < 4.5) return x < 36 ? C.BL4 : C.BL3;
      if (d < 7.8) return x < 38 ? C.BL2 : C.BL1;
      return C.BL0;
    });

    // Crisp recessed blue front face thickness bevel along left thumb-pad
    for (let x = 10; x <= 26; x++) {
      const py = Math.round(21 + leverDrop * (1 - (x - 8) / 48) - Math.sin((x - 10) / 16 * Math.PI) * 1.5);
      px(x, py, C.BL5);
      if (x % 3 === 0) px(x, py + 1, C.BL4);
    }

    // Little silver circular guide plate rivet visible on blue side cheek
    px(18, Math.round(27 + leverDrop * 0.8), C.SL4);
    px(19, Math.round(27 + leverDrop * 0.8), C.SL1);

    outlineAll(C.K);

    // 7) Joyful tiny white punched paper confetti chads popping up right on the SNAP!
    const chads = [
      { start: 18, sx: 17, sy: 38, vx: -9, vy: -21, dur: 20, r: 2 },
      { start: 19, sx: 36, sy: 37, vx: 6, vy: -23, dur: 21, r: 2 },
      { start: 20, sx: 27, sy: 39, vx: -2, vy: -25, dur: 22, r: 1 },
    ];
    for (const c of chads) {
      const t = ((f - c.start + 48) % 48) / c.dur;
      if (t >= 0 && t < 1 && f >= 18 && f <= 44) {
        const x = c.sx + c.vx * t + Math.sin(t * 9) * 1.5;
        const y = c.sy + c.vy * t + 26 * t * t;
        drawChad(x, y, c.r);
      }
    }

    // Crisp enamel sparkle flash on lever nose when depressed/rising
    if (f >= 23 && f < 30) {
      const r = [0, 1, 2, 2, 1, 1, 0][f - 23];
      const sx = 14, sy = Math.round(18 + leverDrop);
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.SL5;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.BL5;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.BL5;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.BL5;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.BL5;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_hole_punch_16bit;
},
function(){
const stat_clipboard_pad_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    WD0: rgb("#3b2115"),
    WD1: rgb("#5c331f"),
    WD2: rgb("#824b2c"),
    WD3: rgb("#a8693e"),
    WD4: rgb("#cf8f5d"),
    WD5: rgb("#ebb98a"),
    SL0: rgb("#424b61"),
    SL1: rgb("#6d7a94"),
    SL2: rgb("#9da9c2"),
    SL3: rgb("#cdd6e6"),
    SL4: rgb("#eef3fa"),
    SL5: rgb("#fffefd"),
    P0: rgb("#9aa6bd"),
    P1: rgb("#c2cde0"),
    P2: rgb("#e0e7f2"),
    P3: rgb("#f3f6fb"),
    P4: rgb("#fffefd"),
    LN0: rgb("#6a7d9c"),
    LN1: rgb("#95a7c2"),
    CK0: rgb("#18734b"),
    CK1: rgb("#29ab6e"),
    CK2: rgb("#54e69a"),
    CK3: rgb("#c4ffdc"),
    Y: rgb("#fff29c"),
  };

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function roundBox(x0, y0, x1, y1, r, fn) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.max(0, x0 + r - x, x - (x1 - r));
        const dy = Math.max(0, y0 + r - y, y - (y1 - r));
        if (dx * dx + dy * dy <= r * r + 0.4) {
          const c = fn(x, y);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const curlAmt = 6.5 + Math.sin(a) * 2.8;
    const activeRow = Math.floor(f / 12) % 4;
    const rowPulse = Math.sin(((f % 12) / 12) * Math.PI);

    // 1) Sturdy warm-brown hardboard clipboard backing (with depth rim on right/bottom)
    roundBox(14, 13, 56, 60, 4, (x, y) => {
      return y >= 57 || x >= 53 ? C.WD0 : C.WD1;
    });
    roundBox(12, 11, 54, 58, 4, (x, y) => {
      if (x <= 13 || y <= 12) return C.WD5;
      if (x >= 53 || y >= 57) return C.WD0;
      // Subtle warm wood/hardboard vertical fiber flecks
      const g = ((x * 23 + y * 5) ^ (x * 3)) & 7;
      const base = (x - 12) / 42 * 0.4 + (y - 11) / 47 * 0.45;
      if (base < 0.35) return g === 0 ? C.WD4 : C.WD3;
      if (base < 0.72) return g === 1 ? C.WD3 : C.WD2;
      return g === 2 ? C.WD2 : C.WD1;
    });

    // 2) Crisp white checklist sheet clamped onto board
    const px0 = 17, py0 = 16, px1 = 49, py1 = 54;
    for (let y = py0; y <= py1; y++) {
      for (let x = px0; x <= px1; x++) {
        const distCorner = (x - (px1 - curlAmt)) + (y - (py1 - curlAmt));
        if (distCorner > curlAmt) {
          // Board & crisp cast shadow revealed under lifted fluttering page corner!
          const shadow = distCorner < curlAmt + 3.2;
          buf[y * N + x] = shadow ? C.WD0 : C.WD1;
          continue;
        }
        // Subtle shade right near curled crease & clip top edge
        if (y <= py0 + 2) buf[y * N + x] = C.P1;
        else if (distCorner > curlAmt - 2.0) buf[y * N + x] = C.P2;
        else if (x <= px0 + 1) buf[y * N + x] = C.P4;
        else if (x >= px1 - 1 || y >= py1 - 1) buf[y * N + x] = C.P2;
        else buf[y * N + x] = (x + y < 65) ? C.P4 : C.P3;
      }
    }

    // 3) Four crisp checklist rows (square checkbox + clean horizontal bar, NO text!)
    for (let r = 0; r < 4; r++) {
      const ry = 23 + r * 7;
      const isLit = r === activeRow && rowPulse > 0.2;
      const glowCol = isLit ? (rowPulse > 0.7 ? C.CK3 : C.CK2) : null;

      // Checkbox square (5x5)
      for (let dy = 0; dy < 5; dy++) {
        for (let dx = 0; dx < 5; dx++) {
          const edge = dx === 0 || dx === 4 || dy === 0 || dy === 4;
          const x = 21 + dx, y = ry + dy;
          if (edge) buf[y * N + x] = isLit ? C.CK0 : C.LN0;
          else buf[y * N + x] = isLit ? glowCol : C.P4;
        }
      }
      // Crisp checkmark inside top 3 checkboxes (and pulsing active 4th!)
      if (r < 3 || (isLit && rowPulse > 0.45)) {
        const ckC = isLit ? C.CK0 : C.CK1;
        px(22, ry + 2, ckC);
        px(23, ry + 3, ckC);
        px(24, ry + 2, ckC);
        px(25, ry + 1, C.CK2);
      }

      // Clean horizontal line bars (NO text characters!)
      const barLen = r === 3 ? 13 : (r === 1 ? 15 : 17);
      for (let x = 28; x < 28 + barLen; x++) {
        // Respect curling paper corner so row doesn't float off page!
        const distCorner = (x - (px1 - curlAmt)) + (ry + 2 - (py1 - curlAmt));
        if (distCorner > curlAmt - 1.5) continue;
        buf[(ry + 1) * N + x] = isLit ? C.CK2 : C.LN0;
        buf[(ry + 2) * N + x] = isLit ? C.CK1 : C.LN1;
      }
    }

    // 4) Fluttering dog-eared curled-up bottom-right paper corner flap!
    const cBase = Math.round(curlAmt);
    const fx0 = px1 - cBase, fy0 = py1 - cBase;
    for (let y = fy0; y <= py1; y++) {
      for (let x = fx0; x <= px1; x++) {
        const u = x - fx0, v = y - fy0;
        // Folded triangle lies in upper-left half of the cut corner square (u + v <= cBase)
        if (u + v <= cBase) {
          const distCrease = (cBase - (u + v)) / cBase;
          let col = C.P3;
          if (distCrease < 0.14) col = C.P0;
          else if (distCrease < 0.42) col = C.P2;
          else if (u < 1 || v < 1) col = C.P1;
          else col = C.P4;
          buf[y * N + x] = col;
        }
      }
    }
    // Crisp dark top & left borders around the curled paper flap so it pops unmistakably!
    for (let i = 0; i <= cBase; i++) {
      px(fx0 + i, fy0, C.P0);
      px(fx0, fy0 + i, C.P0);
      px(fx0 + i, py1 - i, C.WD0);
    }

    // 5) Glossy brushed-silver sturdy clamp clip centered at top!
    // Hanging arch loop tab sticking up
    for (let y = 6; y <= 11; y++) {
      for (let x = 28; x <= 38; x++) {
        const u = (x - 33) / 5.2;
        const v = (y - 9.5) / 3.5;
        if (u * u + v * v <= 1) {
          if (Math.hypot(x - 33, y - 9.2) < 1.8) continue;
          buf[y * N + x] = y <= 7 ? C.SL5 : (x < 33 ? C.SL3 : C.SL1);
        }
      }
    }
    // Main horizontal brushed silver clamping plate + flared gripping lip
    roundBox(21, 10, 45, 19, 2, (x, y) => {
      if (y === 10) return C.SL5;
      if (y === 11 || y === 12) return x < 37 ? C.SL4 : C.SL3;
      if (y <= 15) return x < 36 ? C.SL3 : C.SL2;
      if (y === 16) return C.SL0; // hinge seam line
      if (y === 17) return C.SL4;
      if (y === 18) return C.SL2;
      return C.SL0;
    });
    // Two cute steel rivets on clip wings
    px(25, 13, C.SL0); px(25, 12, C.SL5);
    px(41, 13, C.SL0); px(41, 12, C.SL5);

    // Subtle dark border separating white paper edges from brown hardboard
    for (let x = px0; x <= px1; x++) {
      if (buf[(py0 - 1) * N + x] !== C.SL0) px(x, py0 - 1, C.WD0);
      const dist = (x - (px1 - cBase)) + (py1 - (py1 - cBase));
      if (dist < cBase) px(x, py1 + 1, C.WD0);
    }
    for (let y = py0; y <= py1; y++) {
      px(px0 - 1, y, C.WD0);
      const dist = (px1 - (px1 - cBase)) + (y - (py1 - cBase));
      if (dist < cBase) px(px1 + 1, y, C.WD0);
    }

    outlineAll(C.K);

    // Crisp dark hole outline inside silver top hanging loop
    for (let y = 7; y <= 11; y++) {
      for (let x = 31; x <= 35; x++) {
        if (Math.hypot(x - 33, y - 9.2) < 1.7) buf[y * N + x] = 0;
      }
    }

    // Sparkle glint on silver top clip & active checked box
    const sp = f % 48;
    if (sp >= 16 && sp < 24) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp - 16];
      const sx = 28, sy = 11;
      buf[sy * N + sx] = C.SL5;
      for (let k = 1; k <= r; k++) {
        if (sx - k >= 3) buf[sy * N + sx - k] = C.Y;
        if (sx + k < N - 3) buf[sy * N + sx + k] = C.Y;
        if (sy - k >= 3) buf[(sy - k) * N + sx] = C.Y;
        if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.Y;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_clipboard_pad_16bit;
},
function(){
const stat_sticky_notes_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    Y0: rgb("#8a5d0d"),
    Y1: rgb("#ba8616"),
    Y2: rgb("#e0ae24"),
    Y3: rgb("#f7cf3e"),
    Y4: rgb("#ffe56e"),
    Y5: rgb("#fff4a8"),
    Y6: rgb("#fffde0"),
    SH0: rgb("#7d520e"),
    SH1: rgb("#a67115"),
    AD: rgb("#edc032"),
    W: rgb("#fffefd"),
  };

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function lerpPt(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    // Smooth gentle breeze waving the lifted top sticky note!
    const lift = 9.0 + Math.sin(a) * 3.8 + Math.cos(a * 2) * 0.9;

    // Isometric square sticky-note block base coordinates:
    // Top-left back: (8, 30), Top-right back: (40, 17), Front-right: (59, 31), Front-left: (27, 45)
    const H = 13; // Thick stacked pad height showing dozens of crisp sheet edges!
    const TL = [8, 30], TR = [40, 17], BR = [59, 31], BL = [27, 45];

    // 1) Left front stacked paper edge wall (TL -> BL extruded down H)
    for (let iu = 0; iu <= 64; iu++) {
      const u = iu / 64;
      const p = lerpPt(TL, BL, u);
      for (let dy = 0; dy <= H; dy++) {
        const x = Math.round(p[0]), y = Math.round(p[1] + dy);
        if (x < 3 || x >= N - 3 || y < 3 || y >= N - 3) continue;
        // Distinct alternating stacked sheet horizontal lines!
        const c = dy === H ? C.Y0 : ((dy & 1) === 0 ? C.Y3 : C.Y1);
        buf[y * N + x] = c;
      }
    }

    // 2) Right front stacked paper edge wall (BL -> BR extruded down H)
    for (let iu = 0; iu <= 72; iu++) {
      const u = iu / 72;
      const p = lerpPt(BL, BR, u);
      for (let dy = 0; dy <= H; dy++) {
        const x = Math.round(p[0]), y = Math.round(p[1] + dy);
        if (x < 3 || x >= N - 3 || y < 3 || y >= N - 3) continue;
        const c = dy === H ? C.Y0 : (dy < 2 ? C.SH0 : ((dy & 1) === 0 ? C.Y2 : C.Y0));
        buf[y * N + x] = c;
      }
    }

    // 3) Flat second sheet surface beneath the peeling top sticky note
    for (let iu = 0; iu <= 80; iu++) {
      const u = iu / 80;
      const pA = lerpPt(TL, TR, u);
      const pB = lerpPt(BL, BR, u);
      for (let iv = 0; iv <= 80; iv++) {
        const v = iv / 80;
        const x = Math.round(pA[0] + (pB[0] - pA[0]) * v);
        const y = Math.round(pA[1] + (pB[1] - pA[1]) * v);
        if (x < 3 || x >= N - 3 || y < 3 || y >= N - 3) continue;
        // Realistic soft cast shadow under the lifted right flap!
        const shadowEdge = 0.42 + (1 - lift / 14) * 0.14;
        if (u > shadowEdge) {
          const st = (u - shadowEdge) / (1 - shadowEdge);
          buf[y * N + x] = st < 0.48 ? C.SH0 : (st < 0.8 ? C.SH1 : C.Y2);
        } else {
          buf[y * N + x] = C.Y3;
        }
      }
    }

    // 4) Top peeling bright sunny-yellow sticky note!
    // Left portion (u: 0..0.28) stays stuck down neatly with adhesive strip;
    // Right portion (u: 0.28..1.0) curls smoothly upward into the breeze!
    for (let iu = 0; iu <= 96; iu++) {
      const u = iu / 96;
      const pA = lerpPt(TL, TR, u);
      const pB = lerpPt(BL, BR, u);
      const peelT = Math.max(0, (u - 0.22) / 0.78);
      // Graceful curved curl rising smoothly and pulling slightly left as it arches up
      const dyCurl = -Math.pow(peelT, 1.75) * lift;
      const dxCurl = -Math.pow(peelT, 2.3) * (lift * 0.22);

      for (let iv = 0; iv <= 84; iv++) {
        const v = iv / 84;
        // Slight organic corner flutter wave (front-right corner lifts slightly more!)
        const cornerBoost = 1.0 + (v - 0.5) * 0.35 * peelT;
        const x = Math.round(pA[0] + (pB[0] - pA[0]) * v + dxCurl);
        const y = Math.round(pA[1] + (pB[1] - pA[1]) * v + dyCurl * cornerBoost);
        if (x < 3 || x >= N - 3 || y < 3 || y >= N - 3) continue;

        let col = C.Y4;
        if (u < 0.16) {
          // Subtle slightly darker top adhesive glued strip band
          col = v < 0.1 ? C.Y5 : C.AD;
        } else if (u < 0.28) {
          // Crease bend catching gentle light/shadow
          col = C.Y3;
        } else if (peelT > 0.72) {
          // Sunlit glowing curled outer right flap!
          col = peelT > 0.88 ? C.Y6 : C.Y5;
        } else if (peelT > 0.3) {
          col = C.Y5;
        }
        // Crisp sunlit paper rim border
        if (v < 0.04 || (u > 0.96)) col = C.Y6;
        if (v > 0.96 && peelT > 0.15) col = C.Y2;

        // Mark underside edge when peeled sharply near bottom front corner
        buf[y * N + x] = col;
        if (peelT > 0.32 && v > 0.97 && y + 1 < N - 3) {
          buf[(y + 1) * N + x] = C.Y1;
        }
      }
    }

    // Subtle crisp corner crease highlight along peeled front-left sticky edge
    for (let i = 0; i <= 20; i++) {
      const p = lerpPt(TL, BL, i / 20);
      const ix = Math.round(p[0]), iy = Math.round(p[1]);
      if (ix >= 3 && iy >= 3) buf[iy * N + ix] = C.Y6;
    }

    outlineAll(C.K);

    // Subtle crisp dark edge separating top curled note lip from lower shadowed pad
    for (let iu = 26; iu <= 96; iu++) {
      const u = iu / 96;
      const pB = lerpPt(BL, BR, u);
      const peelT = Math.max(0, (u - 0.22) / 0.78);
      const dyCurl = -Math.pow(peelT, 1.75) * lift * 1.175;
      const dxCurl = -Math.pow(peelT, 2.3) * (lift * 0.22);
      const x = Math.round(pB[0] + dxCurl);
      const y = Math.round(pB[1] + dyCurl) + 1;
      if (x >= 3 && x < N - 3 && y >= 3 && y < N - 3 && buf[y * N + x] !== C.K) {
        buf[y * N + x] = C.K;
      }
    }

    // Playful tiny sparkle dot twinkling near lifted right corner!
    const sp = f % 48;
    if (sp >= 8 && sp < 16) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp - 8];
      const sx = 54, sy = Math.round(14 + (13 - lift) * 0.45);
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.W;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.Y6;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.Y6;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.Y6;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.Y6;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_sticky_notes_16bit;
},
function(){
const stat_paper_clip_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    S0: rgb("#313c57"),
    S1: rgb("#526385"),
    S2: rgb("#7d92b8"),
    S3: rgb("#aebfd9"),
    S4: rgb("#dbe5f5"),
    S5: rgb("#f3f7fc"),
    W: rgb("#fffefd"),
    SKY: rgb("#89c4f7"),
    B0: rgb("#5d7fb3"),
  };

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  // Smooth classic double-loop gem paper clip centerline with generous transparent gaps!
  const path = [];
  let totalLen = 0;
  function addPt(x, y) {
    if (path.length > 0) {
      const p = path[path.length - 1];
      totalLen += Math.hypot(x - p[0], y - p[1]);
    }
    path.push([x, y, totalLen]);
  }
  function addLine(x0, y0, x1, y1, steps) {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      addPt(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t);
    }
  }
  function addArc(cx, cy, r, a0, a1, steps) {
    for (let i = 1; i <= steps; i++) {
      const a = a0 + (a1 - a0) * (i / steps);
      addPt(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
  }

  // Parallel strand X positions: outerL = -16.5, innerL = -7.5, innerR = +6.5, outerR = +16.5
  // Every gap is 9-14px center-to-center -> 4-5px clear transparent gap between wires!
  addPt(-7.5, 11);
  addLine(-7.5, 11, -7.5, -13, 28);
  // 1. Small inner top arch (-7.5 to +6.5, radius 7.0, arches UP through 3*PI/2)
  addArc(-0.5, -13, 7.0, Math.PI, 2 * Math.PI, 24);
  // 2. Inner-right stem running down to bottom outer bend
  addLine(6.5, -13, 6.5, 15, 30);
  // 3. Bottom outer arch (+6.5 to -16.5, radius 11.5, arches DOWN through PI/2)
  addArc(-5.0, 15, 11.5, 0, Math.PI, 30);
  // 4. Long outer-left stem running high up
  addLine(-16.5, 15, -16.5, -16, 34);
  // 5. Large outer top arch (-16.5 to +16.5, radius 16.5, arches UP through 3*PI/2)
  addArc(0.0, -16, 16.5, Math.PI, 2 * Math.PI, 38);
  // 6. Outer-right stem ending cleanly mid-lower side
  addLine(16.5, -16, 16.5, 12, 28);

  function nearestOnClip(lx, ly) {
    let bestD2 = Infinity;
    let bestS = 0;
    let bestNx = 0, bestNy = 0;
    for (let i = 0; i < path.length; i++) {
      const p = path[i];
      const dx = lx - p[0], dy = ly - p[1];
      const d2 = dx * dx + dy * dy;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestS = p[2];
        const d = Math.sqrt(d2) || 1;
        bestNx = dx / d;
        bestNy = dy / d;
      }
    }
    return { d: Math.sqrt(bestD2), s: bestS, nx: bestNx, ny: bestNy };
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    const bob = Math.sin(a) * 1.1;
    // Continuous glossy highlight wave racing along the full double-loop steel wire!
    const glintS = (f / 48) * totalLen;
    const glintS2 = (glintS + totalLen * 0.5) % totalLen;

    const cx = 34.5, cy = 35.5 + bob;
    const tilt = 0.56; // Dynamic ~32 deg diagonal pose
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const tubeR = 2.05; // Sleek crisp chrome wire (~4px wide) with clear gaps inside!
    const scale = 0.88;

    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = (x - cx) / scale, dy = (y - cy) / scale;
        const lx = dx * ct + dy * st;
        const ly = -dx * st + dy * ct;
        const hit = nearestOnClip(lx, ly);
        if (hit.d > tubeR) continue;

        const rn = hit.d / tubeR;
        const nz = Math.sqrt(Math.max(0, 1 - rn * rn));
        const sxN = hit.nx * ct - hit.ny * st;
        const syN = hit.nx * st + hit.ny * ct;
        const ndl = -0.52 * sxN * rn - 0.62 * syN * rn + 0.58 * nz;

        let col = C.S2;
        if (ndl > 0.48) col = C.W;
        else if (ndl > 0.28) col = C.S5;
        else if (ndl > 0.1) col = C.S4;
        else if (ndl > -0.08) col = C.S3;
        else if (ndl > -0.26) col = C.S2;
        else if (ndl > -0.46) col = C.S1;
        else col = (syN > 0.35 && rn > 0.65) ? C.B0 : C.S0;

        // Sleek bright metallic glint sliding smoothly around both loops
        const d1 = Math.min(Math.abs(hit.s - glintS), totalLen - Math.abs(hit.s - glintS));
        const d2 = Math.min(Math.abs(hit.s - glintS2), totalLen - Math.abs(hit.s - glintS2));
        if (d1 < 10 || d2 < 6) {
          col = (d1 < 5.5 || d2 < 3) ? C.W : C.SKY;
        }

        buf[y * N + x] = col;
      }
    }

    // Crisp outer and inner steel outline enclosing each clear loop cleanly!
    outlineAll(C.K);

    // Timed crisp 4-point star sparkles peaking at top arch and bottom curve
    const sp = f % 48;
    const toScreen = (lx, ly) => [
      Math.round(cx + (lx * ct - ly * st) * scale),
      Math.round(cy + (lx * st + ly * ct) * scale)
    ];

    if (sp >= 28 && sp < 37) {
      const r = [0, 1, 2, 3, 2, 2, 1, 0, 0][sp - 28];
      const [sx, sy] = toScreen(0.0, -32.5);
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.W;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.SKY;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.SKY;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.SKY;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.SKY;
        }
      }
    }
    if (sp >= 8 && sp < 16) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp - 8];
      const [sx, sy] = toScreen(-5.0, 27.5);
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.W;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.S5;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.S5;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.S5;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.S5;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_paper_clip_16bit;
},
function(){
const stat_highlighter_yellow_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    Y0: rgb("#6b5c08"),
    Y1: rgb("#a8940e"),
    Y2: rgb("#d9cb1a"),
    Y3: rgb("#f5eb2c"),
    Y4: rgb("#ffff6b"),
    Y5: rgb("#ffffbd"),
    NB0: rgb("#93a80c"),
    NB1: rgb("#cbe617"),
    NB2: rgb("#f0ff33"),
    NB3: rgb("#ffffa3"),
    DK0: rgb("#1d202e"),
    DK1: rgb("#32384d"),
    DK2: rgb("#505a75"),
    DK3: rgb("#7985a3"),
    ST0: rgb("#ffe82e"),
    ST1: rgb("#ffff7a"),
    ST2: rgb("#ffffcc"),
    W: rgb("#fffefd"),
  };

  const YEL = [C.Y0, C.Y1, C.Y2, C.Y3, C.Y4];

  function pick(ramp, v) {
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function render(f) {
    const a = f * Math.PI * 2 / 48;
    // Smooth back-and-forth highlighter gliding motion across the glowing stroke!
    const glide = Math.sin(a) * 5.2;
    const strokeProg = 0.52 + 0.42 * Math.sin(a - 0.25);
    const sheenU = ((f * 1.9) % 72) - 10;

    // 1) Crisp glowing neon-yellow highlighter ink stroke underneath chisel tip!
    const sStart = 8;
    const sEnd = Math.round(14 + strokeProg * 42);
    for (let y = 51; y <= 57; y++) {
      const slant = (54 - y) * 0.7; // Chisel-angled slanted ends!
      const lx0 = Math.round(sStart + slant);
      const lx1 = Math.round(sEnd + slant);
      for (let x = Math.max(4, lx0); x <= Math.min(N - 5, lx1); x++) {
        const sheen = Math.abs(x - sheenU) < 4.0;
        let col = C.ST1;
        if (sheen) col = C.ST2;
        else if (y === 51) col = C.ST2;
        else if (y === 57) col = C.ST0;
        else if (y >= 55) col = C.Y3;
        buf[y * N + x] = col;
      }
    }

    // 2) Highlighter marker body tilted diagonally (~-40 deg) above the stroke!
    const ox = 23 + glide * 1.2;
    const oy = 48.5;
    const ang = -0.68; // ~-39 deg
    const ca = Math.cos(ang), sa = Math.sin(ang);

    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const dx = x - ox, dy = y - oy;
        const s = dx * ca + dy * sa;
        const t = -dx * sa + dy * ca;
        if (s < 0 || s > 51) continue;

        let halfW = 0;
        let part = 0; // 1=chisel nib, 2=dark grip collar, 3=neon yellow barrel, 4=end cap

        if (s < 7.8) {
          // Wide slanted chisel felt tip nib pointing down toward stroke!
          part = 1;
          const nt = s / 7.8;
          // Asymmetric chisel bevel edge at s=0
          if (s < (t + 3.2) * 0.52) continue;
          halfW = 3.2 + nt * 1.2;
        } else if (s < 16.5) {
          // Dark charcoal angled neck collar
          part = 2;
          const nt = (s - 7.8) / 8.7;
          halfW = 5.0 + nt * 2.1;
        } else if (s < 46.0) {
          // Chunky glossy neon-yellow oval highlighter barrel!
          part = 3;
          halfW = 7.4;
        } else {
          // Rounded dark charcoal ribbed back end cap
          part = 4;
          const et = (s - 46.0) / 5.0;
          halfW = 7.2 * Math.sqrt(Math.max(0.18, 1 - et * et * 0.65));
        }

        if (Math.abs(t) > halfW) continue;
        const u = t / halfW;
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let col = C.Y3;

        if (part === 1) {
          // Glowing felt chisel nib
          if (s < 2.2) col = C.NB3;
          else if (u < -0.1) col = C.NB2;
          else if (u < 0.55) col = C.NB1;
          else col = C.NB0;
        } else if (part === 2) {
          // Dark matte collar with subtle highlight rib & groove rings
          let lum = 0.25 + 0.55 * (0.65 * z - 0.35 * u);
          if (Math.abs(s - 12.2) < 0.7 || Math.abs(s - 14.5) < 0.7) lum -= 0.22;
          col = lum > 0.66 ? C.DK3 : (lum > 0.42 ? C.DK2 : (lum > 0.24 ? C.DK1 : C.DK0));
        } else if (part === 3) {
          // Vibrant neon yellow cylindrical plastic barrel (NO text!)
          let lum = 0.22 + 0.62 * (0.64 * z - 0.36 * u);
          // Crisp decorative minimal graphic band stripe (no letters)
          if (s > 24 && s < 35 && Math.abs(u) < 0.52) {
            col = u < -0.05 ? C.W : C.Y5;
          } else if (Math.abs(u + 0.46) < 0.16) {
            col = C.Y5; // bright specular plastic gloss bar
          } else if (s < 18.2) {
            col = C.Y1;
          } else if (Math.abs(s - sheenU * 0.7) < 2.5 && u < 0.3) {
            col = C.Y5;
          } else {
            col = pick(YEL, lum);
          }
          // Subtle inner side bevel shadow
          if (s > 44.5) col = C.Y1;
        } else {
          // Dark charcoal ribbed rear end plug
          let lum = 0.25 + 0.52 * (0.64 * z - 0.34 * u);
          if (Math.abs(s - 48.2) < 0.7) lum -= 0.2;
          col = lum > 0.64 ? C.DK3 : (lum > 0.4 ? C.DK2 : (lum > 0.22 ? C.DK1 : C.DK0));
        }
        buf[y * N + x] = col;
      }
    }

    // Crisp outer dark contour enclosing marker + glowing ink stroke
    outlineAll(C.K);

    // Sparkling bright yellow-white star flashing right beside the glowing chisel tip!
    const sp = f % 24;
    if (sp >= 4 && sp < 12) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][sp - 4];
      const sx = Math.round(ox - 2), sy = 45;
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.W;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.Y4;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.Y4;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.Y4;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.Y4;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_highlighter_yellow_16bit;
},
function(){
const stat_pencil_sharpener_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const mark = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  const C = {
    K: rgb("#251728"),
    R0: rgb("#57101f"),
    R1: rgb("#8a1b2e"),
    R2: rgb("#c22738"),
    R3: rgb("#e6464a"),
    R4: rgb("#ff786e"),
    R5: rgb("#ffb5a8"),
    SL0: rgb("#3e485e"),
    SL1: rgb("#6a7894"),
    SL2: rgb("#9aa9c4"),
    SL3: rgb("#cdd7e8"),
    SL4: rgb("#edf2fa"),
    SL5: rgb("#fffefd"),
    GL0: rgb("#3c617d"),
    GL1: rgb("#699ec2"),
    GL2: rgb("#a1d1ed"),
    GL3: rgb("#d8f1fc"),
    GL4: rgb("#f0faff"),
    WD0: rgb("#7d4f25"),
    WD1: rgb("#bd8246"),
    WD2: rgb("#e6b677"),
    GR: rgb("#3a3b47"),
    FT0: rgb("#1d1d29"),
    FT1: rgb("#36384d"),
    Y: rgb("#fff2a8"),
  };

  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];

  function px(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function pickRed(v) {
    return RED[Math.max(0, Math.min(RED.length - 1, Math.floor(v * RED.length)))];
  }

  function line(x0, y0, x1, y1, r, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.35) {
            px(cx + dx, cy + dy, fn(dx, dy, t));
          }
        }
      }
    }
  }

  function ovalFill(cx, cy, rx, ry, fn) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      if (y < 3 || y > N - 4) continue;
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        if (x < 3 || x > N - 4) continue;
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = fn(x, y, u, v);
          if (c) buf[y * N + x] = c;
        }
      }
    }
  }

  function outlineAll(col) {
    mark.fill(0);
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) mark[i] = 1;
      }
    }
    for (let i = 0; i < N * N; i++) if (mark[i]) buf[i] = col;
  }

  function drawCrank(ang, front) {
    // Crank hub at rear-right (43, 27), arm orbits smoothly in 3D foreshortened ellipse!
    const hx = 43, hy = 27;
    const rx = 5.5;
    const ry = 13.5;
    const kx = hx + 7 + Math.cos(ang) * rx;
    const ky = hy + Math.sin(ang) * ry;
    const zDepth = Math.cos(ang); // +1 toward front/right, -1 behind

    // Only draw in the matching depth pass so handle properly passes behind/in front!
    if (front && zDepth < 0) return;
    if (!front && zDepth >= 0) return;

    // Spindle boss sticking out back side of sharpener
    ovalFill(hx, hy, 3.2, 4.2, (x, y, u, v) => v < 0 ? C.SL4 : C.SL1);

    // Bent gleaming silver steel crank arm connecting spindle to knob axle
    line(hx + 1, hy, kx, ky, 1.9, (dx, dy) => (dx + dy < -0.2) ? C.SL5 : (dx + dy < 0.8 ? C.SL3 : C.SL1));
    line(kx, ky, kx + 5, ky, 1.5, (dx, dy) => dy < 0 ? C.SL4 : C.SL1);

    // Retro chunky red wooden crank knob handle!
    ovalFill(kx + 6.5, ky, 4.2, 3.1, (x, y, u, v) => {
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const lum = 0.24 + 0.62 * (0.68 * z - 0.36 * u - 0.38 * v);
      if (u < -0.2 && v < -0.25) return C.R5;
      return pickRed(lum);
    });
    // Silver knob end cap button
    px(kx + 9, ky, C.SL4);
  }

  function render(f) {
    // 2 smooth lively full crank turns across 48 frames (24 frames/revolution)!
    const ang = (f / 24) * Math.PI * 2;
    const jitter = Math.sin(ang * 2) * 0.8;

    // Rear pass of crank handle (when passing behind housing!)
    drawCrank(ang, false);

    // 1) Dark rubberized sturdy desktop feet underneath base
    for (const fx of [13, 35]) {
      for (let y = 55; y <= 58; y++) {
        for (let x = fx; x <= fx + 7; x++) {
          buf[y * N + x] = y === 55 ? C.FT1 : C.FT0;
        }
      }
    }

    // 2) Clear icy-blue translucent shavings drawer box (opaque glass illusion!)
    for (let y = 36; y <= 55; y++) {
      for (let x = 11; x <= 44; x++) {
        // Rounded bottom corners
        if (y === 55 && (x <= 12 || x >= 43)) continue;
        // Outer molded plastic wall frame vs bright clear front panel
        const wall = x <= 12 || x >= 43 || y >= 54 || y <= 37;
        if (wall) {
          buf[y * N + x] = (x <= 12 || y <= 37) ? C.GL3 : C.GL0;
        } else if (x >= 35) {
          // Right side 3D glass wall
          buf[y * N + x] = C.GL0;
        } else {
          // Clear tinted acrylic interior
          buf[y * N + x] = (y < 41) ? C.GL2 : C.GL1;
        }
      }
    }
    // Cute tumbled curled tan wood pencil shavings + graphite specks inside drawer!
    const chips = [
      [15, 51, 3.2], [20, 49, 2.8], [26, 52, 3.5], [31, 49, 2.6], [17, 46, 2.2], [24, 46 + jitter * 0.8, 2.4], [29, 52, 2.2]
    ];
    for (const [cx, cy, r] of chips) {
      ovalFill(cx, cy + jitter * 0.4, r, r * 0.72, (x, y, u, v) => {
        if (v < -0.25) return C.WD2;
        return u > 0.25 ? C.WD0 : C.WD1;
      });
    }
    px(19, 52, C.GR); px(27, 50, C.GR); px(22, 53, C.GR);
    // Crisp slanted glass specular reflection streaks drawn across clear front!
    for (let y = 39; y <= 52; y++) {
      const gx1 = Math.round(15 + (y - 39) * 0.55);
      const gx2 = Math.round(28 + (y - 39) * 0.55);
      if (gx1 < 34) { buf[y * N + gx1] = C.GL4; buf[y * N + gx1 + 1] = C.GL3; }
      if (gx2 < 34) buf[y * N + gx2] = C.GL3;
    }
    // Cute tiny recessed finger pull tab on drawer front
    for (let x = 20; x <= 28; x++) {
      buf[41 * N + x] = C.GL4;
      buf[42 * N + x] = C.GL0;
    }

    // 3) Vintage glossy crimson-red rounded steel housing body!
    for (let y = 10; y <= 38; y++) {
      const arch = y < 22 ? Math.pow((22 - y) / 12, 1.8) * 6 : 0;
      const xL = Math.round(9 + arch * 0.7);
      const xR = Math.round(44 - arch * 0.6);
      for (let x = xL; x <= xR; x++) {
        // Side perspective wall (right side x > 34) vs rounded front face
        const isSide = x > 35;
        let lum = 0.68 - (y - 10) * 0.015;
        if (isSide) {
          lum = 0.42 - (x - 35) * 0.04 - (y - 12) * 0.012;
        } else {
          const u = (x - 22) / 14;
          lum = 0.72 - u * 0.16 - u * u * 0.18 - (y - 14) * 0.012;
          // Glossy rounded vintage red highlight dome on upper-left!
          if (y >= 12 && y <= 17 && x >= 15 && x <= 29) {
            lum += 0.24;
          }
        }
        // Bottom lip overhanging clear shavings drawer
        if (y === 37) lum += 0.12;
        if (y === 38) lum -= 0.24;
        buf[y * N + x] = (y === 12 && x >= 17 && x <= 26) ? C.R5 : pickRed(lum);
      }
    }
    // Crisp dark vertical ridge separating front red plate from right side wall
    for (let y = 15; y <= 37; y++) {
      px(35, y, C.R0);
      px(34, y, C.R3);
    }

    // 4) Iconic front brushed-silver chuck faceplate collar + dark pencil entry hole!
    // Outer metal bevel plate
    ovalFill(22, 26, 9.8, 9.2, (x, y, u, v) => {
      const l = 0.65 - u * 0.24 - v * 0.28;
      if (Math.hypot(u, v) > 0.86) return C.SL0;
      return l > 0.76 ? C.SL5 : (l > 0.54 ? C.SL4 : (l > 0.34 ? C.SL2 : C.SL1));
    });
    // Cute silver pinch-lever chuck ears protruding gently top/bottom-side of faceplate
    px(14, 21, C.SL4); px(15, 20, C.SL5); px(15, 21, C.SL2);
    px(29, 21, C.SL3); px(30, 20, C.SL4); px(29, 22, C.SL1);
    // Dark recessed circular pencil entry socket!
    ovalFill(22, 26, 5.4, 5.1, (x, y, u, v) => {
      const d = Math.hypot(u, v);
      if (d < 0.68) return C.FT0;
      return v < 0 ? C.SL0 : C.FT1;
    });
    // Metallic inner collar sheen dot
    px(18, 22, C.SL5);

    // Subtle crisp top silver decorative trim strip across red dome
    for (let x = 19; x <= 26; x++) px(x, 10, C.SL4);

    // Outer dark contour around housing + drawer + back crank
    outlineAll(C.K);

    // Front pass of crank handle (passes cleanly in front of sharpener right side!)
    const prevBuf = buf.slice();
    buf.fill(0);
    drawCrank(ang, true);
    outlineAll(C.K);
    for (let i = 0; i < N * N; i++) {
      if (buf[i]) prevBuf[i] = buf[i];
    }
    buf.set(prevBuf);

    // Tiny retro chrome sparkle glint near red housing dome!
    const sp = f % 24;
    if (sp >= 10 && sp < 17) {
      const r = [0, 1, 2, 1, 1, 0, 0][sp - 10];
      const sx = 17, sy = 13;
      if (sx >= 5 && sx < N - 5 && sy >= 5 && sy < N - 5) {
        buf[sy * N + sx] = C.SL5;
        for (let k = 1; k <= r; k++) {
          if (sx - k >= 3) buf[sy * N + sx - k] = C.Y;
          if (sx + k < N - 3) buf[sy * N + sx + k] = C.Y;
          if (sy - k >= 3) buf[(sy - k) * N + sx] = C.Y;
          if (sy + k < N - 3) buf[(sy + k) * N + sx] = C.Y;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stat_pencil_sharpener_16bit;
}
]);
