window.pixelBatch("9331-16bit",[
function(){
const street_drinking_fountain_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    W0: "#7a88a8", W1: "#abb9d4", W2: "#dbe5f2", W3: "#f4f8fd", W4: "#fffefd",
    M0: "#39445c", M1: "#6a7996", M2: "#a8b8cf", M3: "#e3edf7",
    A0: "#175ca1", A1: "#2598e0", A2: "#5cd4ff", A3: "#b2f0ff", A4: "#f2fdff",
    C0: "#50576e", C1: "#788099", C2: "#a6aec4", C3: "#d2d9e8",
    G0: "#1d6138", G1: "#38a152", G2: "#85e070",
    D0: "#202438"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function cap(ax, ay, bx, by, r, fn) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy;
        const d = Math.sqrt(ex * ex + ey * ey) / r;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, ex / r, ey / r, t) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawScene(f) {
    const P = 24;
    const t = f / P * Math.PI * 2;

    // 1. Grounded stone park base slab & tiny grass blades
    layer(() => {
      ell(34, 57, 15.5, 4.4, (x, y, u, v) => {
        if (v > 0.35) return C.C0;
        if (v < -0.35 && u < 0.25) return C.C3;
        return u < 0 ? C.C2 : C.C1;
      });
      dot(23, 56, C.C3); dot(45, 58, C.C0);
    });
    // Cheerful little grass tufts at base sides
    layer(() => {
      cap(18, 57, 15, 51, 1.0, C.G1);
      cap(19, 57, 20, 52, 0.9, C.G2);
      cap(49, 57, 52, 52, 1.0, C.G1);
      cap(48, 57, 47, 53, 0.9, C.G0);
    });

    // 2. Sculpted white/stone tapered pedestal column
    layer(() => {
      poly([[27, 36], [41, 36], [43, 56], [25, 56]], (x, y) => {
        const u = (x - 34) / 8;
        if (y === 36) return C.W0;
        if (y >= 54) return C.W0;
        if (u < -0.45) return C.W3;
        if (u < 0.05) return C.W2;
        if (u < 0.55) return C.W1;
        return C.W0;
      });
      // Slight pedestal side highlight & shadow groove
      box(28, 39, 2, 14, C.W4);
      box(39, 39, 1, 14, C.C0);
      // Small maintenance access panel hatch
      box(32, 46, 5, 6, C.W1);
      box(32, 46, 5, 1, C.W0);
      dot(35, 49, C.M1);
      // Collar ring under basin
      ell(34, 38, 9.2, 3.0, (x, y, u, v) => v > 0.25 ? C.W0 : u < 0 ? C.W2 : C.W1);
    });

    // 3. Plump glossy white ceramic round basin
    layer(() => {
      // Rounded ceramic belly underside
      ell(34, 31, 19.5, 9.8, (x, y, u, v, d) => {
        const l = -0.45 * u - 0.55 * v + 0.55 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.65) return C.W4;
        if (l > 0.35) return C.W3;
        if (l > 0.05) return C.W2;
        if (l > -0.28) return C.W1;
        return C.W0;
      });
      // Wide upper ceramic rolled rim lip
      ell(34, 27, 20.0, 7.6, (x, y, u, v) => {
        if (v < -0.45 && u < 0.2) return C.W4;
        if (u < -0.3) return C.W3;
        if (u > 0.5) return C.W1;
        return C.W2;
      });
      // Concave shaded inner porcelain bowl
      ell(34, 27.3, 16.5, 5.4, (x, y, u, v) => {
        if (v < -0.25) return C.W0;
        if (v < 0.15) return C.W1;
        if (v < 0.55) return C.W2;
        return C.W3;
      });
      // Drain hole & clear sparkling aqua puddle at bowl center
      ell(36, 28, 7.8, 2.7, (x, y, u, v, d) => {
        if (d < 0.20) return C.D0;
        if (d < 0.55) return C.A1;
        return C.A2;
      });
      // Expanding concentric ripple ring inside puddle!
      const rip = ((f % 12) / 12);
      const rx = 1.6 + rip * 6.0;
      const ry = 0.6 + rip * 2.0;
      for (let a = 0; a < Math.PI * 2; a += 0.32) {
        dot(Math.round(36 + Math.cos(a) * rx), Math.round(28 + Math.sin(a) * ry), rip < 0.55 ? C.A4 : C.A3);
      }
      // Front side silver chrome push-button knob
      ell(46, 35, 3.0, 2.4, (x, y, u, v) => v < -0.15 ? C.M3 : v > 0.3 ? C.M0 : C.M1);
      dot(45, 34, C.W4);
    });

    // 4. Shiny silver arched faucet spout on left rim
    layer(() => {
      // Base mount collar on ceramic rim
      ell(19, 25, 3.4, 2.0, (x, y, u, v) => u < 0 ? C.M2 : C.M0);
      // Curved spout neck pointing upward-right
      cap(19, 24, 19, 18, 2.2, (x, y, u, v) => u < -0.25 ? C.M3 : u < 0.35 ? C.M2 : C.M0);
      cap(19, 18, 23, 17, 2.1, (x, y, u, v) => v < -0.2 ? C.M3 : v < 0.35 ? C.M2 : C.M0);
      // Nozzle tip ring
      ell(23.5, 17.5, 1.8, 1.8, (x, y, u, v) => u < 0 ? C.M3 : C.M0);
      dot(23, 16, C.W4);
    });

    // 5. Sparkling clear aqua water parabolic arch shooting smoothly to bowl center!
    layer(() => {
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const wx = 24.5 + s * 13.5;
        const wy = 16.5 - Math.sin(s * Math.PI) * 7.2 + s * 11.2;
        const dash = ((s * 6 - (f / P) * 6 + 12) % 1.0);
        const r = s < 0.25 ? 1.5 : s < 0.75 ? 1.9 : 2.1;
        ell(wx, wy, r, r, (x, y, u, v) => {
          if (dash < 0.28 && v < 0.1) return C.A4;
          if (dash < 0.62) return v < 0.2 ? C.A3 : C.A2;
          return v > 0.25 ? C.A0 : C.A1;
        });
      }
      // Crown froth crest where water hits the puddle
      const fx = 38, fy = 27.5;
      ell(fx, fy, 2.8 + (f % 2) * 0.4, 1.4, C.A4);
    }, C.A0);

    // 6. Hopping sparkling water droplets & splashes arcing out from landing spot
    const drops = [
      { ph: 0.0, vx: 3.5, h: 6.5 },
      { ph: 0.25, vx: -4.2, h: 5.5 },
      { ph: 0.5, vx: 5.5, h: 4.5 },
      { ph: 0.72, vx: -2.5, h: 7.5 },
      { ph: 0.15, vx: 1.5, h: 8.0 }
    ];
    for (const dr of drops) {
      const s = ((f / P) * 2 + dr.ph) % 1.0;
      const dx = 38 + dr.vx * s;
      const dy = 27 - Math.sin(s * Math.PI) * dr.h;
      const px = Math.round(dx), py = Math.round(dy);
      dot(px, py, s < 0.5 ? C.W4 : C.A3);
      if (s < 0.35) dot(px, py + 1, C.A2);
    }

    // Tiny rim glint twinkle on glossy white ceramic lip
    const sp = f % 24;
    if (sp < 7) {
      const r = [0, 1, 2, 2, 1, 0, 0][sp];
      const sx = 20, sy = 31;
      dot(sx, sy, C.W4);
      for (let k = 1; k <= r; k++) {
        dot(sx - k, sy, C.A3); dot(sx + k, sy, C.A3);
        dot(sx, sy - k, C.A3); dot(sx, sy + k, C.A3);
      }
    }
    // Slight arc crest sparkle
    if ((f + 8) % 12 < 4) {
      dot(30, 10, C.W4); dot(29, 10, C.A3); dot(31, 10, C.A3);
    }
    void t;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_drinking_fountain_16bit;
},
function(){
const street_bike_rack_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    M0: "#394259", M1: "#64728f", M2: "#98a6c2", M3: "#ccd6e8", M4: "#edf3fc", M5: "#fffefd",
    C0: "#26283b", C1: "#444861", C2: "#6b728e", C3: "#99a1ba",
    B0: "#123485", B1: "#236ee8", B2: "#5ec4ff", B3: "#d4f2ff",
    Y1: "#fff2a8"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.M5);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.M5;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  function drawArch(baseX, baseY, legH, span, rPipe, sheenX, shadeOff) {
    layer(() => {
      // Mounting steel base flange plates with rivets
      ell(baseX - span, baseY, 4.6, 2.1, (x, y, u, v) => v < 0 ? C.C2 : C.C0);
      ell(baseX + span, baseY, 4.6, 2.1, (x, y, u, v) => v < 0 ? C.C2 : C.C0);
      dot(baseX - span - 2, baseY, C.M3);
      dot(baseX + span + 2, baseY, C.M2);

      // Helper for shading steel tube + moving diagonal light band!
      function metal(x, y, nx, ny) {
        const band = Math.abs((x + y * 0.45) - sheenX);
        if (band < 1.8) return C.M5;
        if (band < 3.6) return C.M4;
        const l = -0.55 * nx - 0.65 * ny + shadeOff;
        if (l > 0.55) return C.M4;
        if (l > 0.18) return C.M3;
        if (l > -0.18) return C.M2;
        if (l > -0.55) return C.M1;
        return C.M0;
      }

      // Left vertical pipe leg
      for (let y = baseY - legH; y <= baseY; y++) {
        for (let dx = -rPipe; dx <= rPipe; dx++) {
          dot(Math.round(baseX - span + dx), y, metal(baseX - span + dx, y, dx / rPipe, -0.1));
        }
      }
      // Right vertical pipe leg
      for (let y = baseY - legH; y <= baseY; y++) {
        for (let dx = -rPipe; dx <= rPipe; dx++) {
          dot(Math.round(baseX + span + dx), y, metal(baseX + span + dx, y, dx / rPipe, -0.1));
        }
      }
      // Curved semi-circular top arch
      const cy = baseY - legH;
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const a = Math.PI + (Math.PI * i) / steps;
        const cx = baseX + Math.cos(a) * span;
        const py = cy + Math.sin(a) * span;
        ell(cx, py, rPipe + 0.15, rPipe + 0.15, (x, y, u, v) => metal(x, y, u, v));
      }
      // Inner subtle horizontal bracing crossbar
      const barY = baseY - Math.round(legH * 0.45);
      for (let x = baseX - span + 2; x <= baseX + span - 2; x++) {
        for (let dy = -1; dy <= 1; dy++) {
          dot(x, barY + dy, metal(x, barY + dy, 0, dy));
        }
      }
    });
  }

  function drawScene(f) {
    const P = 36;
    const sheenX = -4 + ((f % P) / P) * 92;

    // 1. Sturdy angled dark concrete/steel mounting rail strip across ground
    layer(() => {
      poly([[6, 52], [58, 41], [62, 46], [10, 58]], (x, y) => {
        if (y <= 47 && x < 54 && y - (52 - (x - 6) * 0.21) < 1.5) return C.C3;
        if (y >= 54 || (x > 40 && y >= 45)) return C.C0;
        return C.C1;
      });
      // Beveled front edge lip
      for (let i = 0; i < 48; i++) {
        const lx = 10 + i;
        const ly = Math.round(57 - i * 0.22);
        dot(lx, ly, C.C0);
        dot(lx, ly - 3, C.C2);
      }
    });

    // 2. Three tubular steel arches arranged cleanly in 3/4 depth (back→front)
    // Back-right arch
    drawArch(50, 42, 16, 6.8, 2.3, sheenX, -0.14);
    // Middle arch
    drawArch(34, 46, 17, 7.6, 2.5, sheenX, -0.05);
    // Front-left hero arch
    drawArch(18, 50, 18, 8.2, 2.7, sheenX, 0.08);

    // 3. Prominent vivid blue safety reflectors mounted on left & right end arches!
    // Front-left big blue diamond/rectangular safety reflector
    const refFlashL = Math.abs(12 + 36 * 0.45 - sheenX) < 5.5;
    layer(() => {
      // Backing silver clip
      box(7, 36, 7, 7, C.M1);
      // Blue faceted reflector disc
      ell(10, 39, 3.8, 3.8, (x, y, u, v, d) => {
        if (refFlashL) return d < 0.35 ? C.M5 : C.B3;
        const facet = ((x + y) & 1) === 0;
        if (u < -0.2 && v < -0.2) return C.B3;
        if (d > 0.65) return C.B0;
        return facet ? C.B2 : C.B1;
      });
    });

    // Back-right smaller blue safety reflector
    const refFlashR = Math.abs(57 + 30 * 0.45 - sheenX) < 5.5;
    layer(() => {
      ell(57, 32, 3.0, 3.0, (x, y, u, v, d) => {
        if (refFlashR) return d < 0.35 ? C.M5 : C.B3;
        if (u < -0.15 && v < -0.15) return C.B3;
        return d > 0.65 ? C.B0 : ((x + y) & 1 ? C.B1 : C.B2);
      });
    });

    // 4. Crisp specular sparkles when light band sweeps past reflectors & crown
    if (f >= 7 && f <= 13) {
      cross(10, 36, [0, 1, 2, 3, 2, 1, 0][f - 7], C.B3);
    }
    if (f >= 16 && f <= 22) {
      cross(34, 21, [0, 1, 2, 3, 2, 1, 0][f - 16], C.Y1);
    }
    if (f >= 25 && f <= 31) {
      cross(57, 29, [0, 1, 2, 3, 2, 1, 0][f - 25], C.B3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bike_rack_16bit;
},
function(){
const street_road_mirror_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    O0: "#732214", O1: "#bd3c15", O2: "#eb661c", O3: "#ff9633", O4: "#ffce73",
    M0: "#404961", M1: "#707e99", M2: "#a8b6cc", M3: "#e4ecf5", M4: "#fffefd",
    B0: "#1d4996", B1: "#367ee0", B2: "#73bbff", B3: "#c4e5ff",
    G0: "#2e5940", G1: "#498559",
    A0: "#4b526b", A1: "#6f7791", A2: "#99a1ba",
    Y1: "#ffe875"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.M4);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.M4;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  function drawScene(f) {
    const P = 36;
    const t = f / P * Math.PI * 2;
    const cx = 34, cy = 27;

    // 1. Sturdy heavy base flange & upright steel pole
    layer(() => {
      ell(34, 57.5, 10.5, 3.3, (x, y, u, v) => v > 0.35 ? C.M0 : u < 0 ? C.M2 : C.M1);
      ell(34, 55.5, 7.5, 2.5, (x, y, u, v) => u < 0 ? C.M3 : C.M1);
      dot(28, 57, C.M3); dot(40, 57, C.M0);
      // Striped orange-white Japanese curve-mirror post!
      for (let y = 41; y <= 55; y++) {
        const stripe = Math.floor((y - 41) / 4) % 2 === 0;
        for (let dx = -2; dx <= 2; dx++) {
          let col;
          if (stripe) col = dx === -2 ? C.O3 : dx === 2 ? C.O0 : C.O2;
          else col = dx === -2 ? C.M4 : dx === -1 ? C.M3 : dx === 2 ? C.M0 : C.M2;
          dot(34 + dx, y, col);
        }
      }
      // Metal collar bracket underneath mirror rim
      box(30, 42, 8, 3, C.M1);
      box(31, 42, 3, 1, C.M3);
      dot(32, 43, C.M0); dot(36, 43, C.M0);
    });

    // 2. Round orange protective housing rim + back 3D depth
    layer(() => {
      // Back slight 3D depth edge
      ell(cx + 1.5, cy + 1.0, 18.8, 18.8, C.O0);
      // Main orange frame ring
      ell(cx, cy, 18.5, 18.5, (x, y, u, v, d) => {
        const l = -0.5 * u - 0.55 * v + 0.45 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.65) return C.O4;
        if (l > 0.30) return C.O3;
        if (l > -0.10) return C.O2;
        if (l > -0.45) return C.O1;
        return C.O0;
      });
    });

    // 3. Convex curved glass mirror face reflecting bright blue sky, cloud & street horizon!
    const cloudShift = Math.sin(t) * 3.5;
    const sweep = (f / P) * 44 - 22;
    ell(cx, cy, 15.2, 15.2, (x, y, u, v, d) => {
      // Warped convex coordinates
      const wz = Math.sqrt(Math.max(0, 1 - d));
      const cv = v / (0.65 + 0.35 * wz);
      const cu = u / (0.65 + 0.35 * wz);
      // Base reflected world inside mirror
      let col;
      if (cv < 0.25) {
        // Blue sky dome gradient
        col = cv < -0.5 ? C.B0 : cv < -0.1 ? C.B1 : C.B2;
        // Soft curved puffy white cloud drifting across blue sky!
        const clx = cu * 10 - cloudShift;
        const cly = (cv + 0.30) * 10;
        const c1 = (clx + 2) ** 2 / 14 + cly ** 2 / 4.5;
        const c2 = (clx - 3) ** 2 / 10 + (cly - 0.5) ** 2 / 3.5;
        if (c1 < 1.0 || c2 < 1.0) col = cly < -0.5 ? C.M4 : C.B3;
      } else if (cv < 0.45 + 0.08 * Math.sin(cu * 5.0)) {
        // Distant green street-corner tree line
        col = cv < 0.35 ? C.G1 : C.G0;
      } else {
        // Curved asphalt street reflection at bottom
        const road = Math.abs(cu) < 0.25 * (cv - 0.3);
        if (road && ((Math.floor(cv * 8) & 1) === 0)) col = C.M3;
        else col = cv < 0.72 ? C.A2 : cv < 0.9 ? C.A1 : C.A0;
      }
      // Curved diagonal specular white glossy bands sliding across convex glass!
      const bandCoord = (u + v * 0.72) * 16 - sweep;
      if (Math.abs(bandCoord) < 1.55) {
        col = Math.abs(bandCoord) < 0.75 ? C.M4 : C.B3;
      } else if (Math.abs(bandCoord + 5.2) < 0.9) {
        col = C.B3;
      }
      // Subtle rim darkening for spherical glass thickness
      if (d > 0.85) col = cv < 0.2 ? C.B0 : C.A0;
      return col;
    });
    // Crisp dark inner gasket border ring between glass and orange hood
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      const gx = Math.round(cx + Math.cos(a) * 15.6);
      const gy = Math.round(cy + Math.sin(a) * 15.6);
      dot(gx, gy, C.K);
    }

    // 4. Prominent curved vivid orange sun-hood / visor overhanging top arch!
    layer(() => {
      for (let a = Math.PI * 1.04; a <= Math.PI * 1.96; a += 0.03) {
        const vx = cx + Math.cos(a) * 17.6;
        const vy = cy - 1.2 + Math.sin(a) * 17.6;
        const arch = Math.sin(a - Math.PI);
        ell(vx, vy - arch * 1.4, 2.6, 2.2, (x, y, u, v) => {
          if (v < -0.25 && arch > 0.45) return C.O4;
          if (v < 0.08) return C.O3;
          if (v < 0.45) return C.O2;
          return C.O0;
        });
      }
      // Thin underside visor shadow lip curving above mirror top
      for (let a = Math.PI * 1.15; a <= Math.PI * 1.85; a += 0.05) {
        dot(Math.round(cx + Math.cos(a) * 15.3), Math.round(cy + Math.sin(a) * 15.3), C.O0);
      }
    });

    // Crisp sun-hood & mirror edge sparkles
    const sp = f % 36;
    if (sp >= 5 && sp <= 13) {
      cross(22, 13, [0, 1, 2, 3, 3, 2, 1, 0, 0][sp - 5], C.Y1);
    }
    const sp2 = (f + 18) % 36;
    if (sp2 >= 2 && sp2 <= 9) {
      cross(46, 17, [0, 1, 2, 2, 1, 0, 0, 0][sp2 - 2], C.B3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_road_mirror_16bit;
},
function(){
const street_bollards_chain_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    W0: "#7a86a3", W1: "#aebbd1", W2: "#dde5f2", W3: "#f4f8fd", W4: "#fffefd",
    R0: "#70142a", R1: "#b52135", R2: "#e84148", R3: "#ff8278", R4: "#ffcfc7",
    M0: "#374057", M1: "#62708a", M2: "#99a7c2", M3: "#d4e0f0", M4: "#fffefd",
    D0: "#26283b", D1: "#454a66", D2: "#707896", D3: "#9ea6bf"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  function drawBollard(cx, topY, botY, rx, glintY) {
    layer(() => {
      // Heavy round cast-iron bolted flange base
      ell(cx, botY + 1, rx + 4.4, 3.2, (x, y, u, v) => {
        if (v > 0.35) return C.D0;
        if (v < -0.35 && u < 0.2) return C.D3;
        return u < 0 ? C.D2 : C.D1;
      });
      dot(cx - rx - 2, botY + 1, C.D3);
      dot(cx + rx + 2, botY + 1, C.D0);

      // Cylindrical red-and-white striped pole shaft
      for (let y = topY + rx; y <= botY; y++) {
        const bandPhase = (y - topY) * 0.19;
        const isRed = Math.floor(bandPhase) % 2 === 0;
        const sheen = Math.abs(y - glintY) < 1.5;
        for (let dx = -rx; dx <= rx; dx++) {
          const nx = dx / rx;
          let col;
          if (isRed) {
            if (sheen && nx < 0.15) col = C.R4;
            else if (nx < -0.5) col = C.R3;
            else if (nx < 0.1) col = C.R2;
            else if (nx < 0.58) col = C.R1;
            else col = C.R0;
          } else {
            if (sheen && nx < 0.15) col = C.W4;
            else if (nx < -0.45) col = C.W4;
            else if (nx < 0.05) col = C.W3;
            else if (nx < 0.45) col = C.W2;
            else if (nx < 0.78) col = C.W1;
            else col = C.W0;
          }
          dot(Math.round(cx + dx), y, col);
        }
      }

      // Rounded crimson-red dome top cap
      ell(cx, topY + rx, rx, rx * 0.92, (x, y, u, v, d) => {
        const l = -0.5 * u - 0.6 * v + 0.55 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.72) return C.R4;
        if (l > 0.40) return C.R3;
        if (l > 0.08) return C.R2;
        if (l > -0.32) return C.R1;
        return C.R0;
      });
      // Specular glossy catchlight dot on dome
      dot(cx - 2, topY + 2, C.W4);
      dot(cx - 1, topY + 2, C.R4);
    });
  }

  function drawScene(f) {
    const P = 36;
    const t = f / P * Math.PI * 2;
    const sway = Math.sin(t) * 2.4;
    const dip = 16.5 + Math.cos(t * 2) * 1.4;
    const glintY = 16 + ((f % P) / P) * 40;

    // 1. Two chunky red-and-white striped bollards (slight 3/4 offset)
    drawBollard(15, 16, 53, 5.2, glintY);
    drawBollard(53, 15, 51, 5.2, glintY + 4);

    // 2. Metal eye-rings mounted on inner sides of both bollards
    layer(() => {
      ell(21, 25, 2.3, 2.6, (x, y, u, v) => v < 0 ? C.M3 : C.M1);
      dot(21, 25, C.M0);
      ell(47, 24, 2.3, 2.6, (x, y, u, v) => v < 0 ? C.M3 : C.M1);
      dot(47, 24, C.M0);
    });

    // 3. Graceful swaying silver catenary chain of interlocking oval links!
    const links = 11;
    const xA = 21, yA = 25;
    const xB = 47, yB = 24;
    layer(() => {
      for (let i = 0; i < links; i++) {
        const s = (i + 0.5) / links;
        const arch = 4.0 * s * (1.0 - s);
        const lx = xA + (xB - xA) * s + sway * arch * 0.65;
        const ly = yA + (yB - yA) * s + dip * arch;
        const edge = (i % 2 === 0);
        // Alternating flat/edge-on oval links for authentic interlocking chain depth!
        const rX = edge ? 2.4 : 1.5;
        const rY = edge ? 1.8 : 2.3;
        const linkLit = Math.abs(s - (f / P)) < 0.14 || Math.abs(s + 1 - (f / P)) < 0.14;
        ell(lx, ly, rX, rY, (x, y, u, v, d) => {
          if (edge && d < 0.25) return 0; // open hole in flat link
          if (linkLit) return C.M4;
          if (v < -0.25) return C.M3;
          if (v > 0.35) return C.M0;
          return u < 0 ? C.M2 : C.M1;
        });
      }
    });

    // Crisp traveling twinkle along chain midpoint & bollard domes
    const sp = f % 24;
    if (sp < 7) {
      const r = [0, 1, 2, 2, 1, 0, 0][sp];
      const cx = Math.round(34 + sway * 0.65);
      const cy = Math.round(24.5 + dip);
      dot(cx, cy, C.M4);
      for (let k = 1; k <= r; k++) {
        dot(cx - k, cy, C.M3); dot(cx + k, cy, C.M3);
        dot(cx, cy - k, C.M3); dot(cx, cy + k, C.M3);
      }
    }
    if ((f + 12) % 36 < 6) {
      const bx = 13, by = 17;
      dot(bx, by, C.W4); dot(bx - 1, by, C.R4); dot(bx + 1, by, C.R4);
      dot(bx, by - 1, C.R4); dot(bx, by + 1, C.R4);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_bollards_chain_16bit;
},
function(){
const street_manhole_round_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    I0: "#242738", I1: "#363b54", I2: "#505875", I3: "#76809e", I4: "#a4b0c9", I5: "#d7e1f0", I6: "#f5f9ff",
    T0: "#294b61", T1: "#42738c", T2: "#73adc2", T3: "#b8e2eb",
    F0: "#6e3d4c", F1: "#a65f70", F2: "#d99aa5", F3: "#fae0e4",
    G0: "#856224", G1: "#c99f3c", G2: "#fae182",
    W: "#fffefd"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  function drawScene(f) {
    const P = 36;
    const sweep = -38 + (f / P) * 76;
    const cx = 34, cy = 32.5, rx = 25.5, ry = 22.8;

    // Thick 3D cast-iron outer frame rim & tilted manhole lid
    layer(() => {
      // Lower beveled 3D thickness edge
      ell(cx, cy + 3.2, rx, ry, (x, y, u, v) => u < -0.2 ? C.I2 : u > 0.35 ? C.I0 : C.I1);
      // Main circular iron lid surface
      ell(cx, cy, rx, ry, (x, y, u, v, d) => {
        const r = Math.sqrt(d);
        const ang = Math.atan2(v, u);
        // Subtle weathered iron pitting specks
        const grit = (((x * 13 + y * 7) ^ (x * 3)) & 15) === 0;
        const onSweep = Math.abs((x - cx) + (y - cy) * 0.72 - sweep);

        // Classify whether pixel is on a RAISED relief ridge or recessed trough!
        let kind = 0; // 0 = trough, 1 = iron ridge, 2 = wave relief, 3 = flower petal, 4 = gold center
        if (r > 0.90) {
          // Outer heavy collar ring with subtle radial grip notches
          kind = ((Math.floor((ang + Math.PI) / (Math.PI / 8)) & 1) === 0 || r > 0.95) ? 1 : 0;
        } else if (r > 0.84) {
          kind = 0;
        } else if (r > 0.79) {
          kind = 1;
        } else if (r > 0.44) {
          // Geometric Japanese wave arcs (Seigaiha-style concentric scallops!)
          const wx = u * 4.2;
          const wy = v * 4.0;
          const row = Math.floor(wy + 4.5);
          const off = (row & 1) ? 0.5 : 0.0;
          const cellX = ((wx + 4.5 + off) % 1.0) - 0.5;
          const cellY = ((wy + 4.5) % 1.0) - 0.15;
          const wd = Math.sqrt(cellX * cellX + cellY * cellY);
          const waveBand = (wd > 0.36 && wd < 0.54) || (wd > 0.12 && wd < 0.25);
          kind = waveBand ? 2 : 0;
        } else if (r > 0.38) {
          // Raised inner framing ring around central flower
          kind = 1;
        } else if (r > 0.13) {
          // Stylized 6-petal sakura/camellia relief blossom centerpiece!
          const petal = Math.cos(ang * 6.0);
          const lobe = 0.25 + 0.13 * petal;
          if (r < lobe && Math.abs(Math.sin(ang * 3.0)) > 0.18) {
            kind = 3;
          } else {
            kind = 0;
          }
        } else {
          // Golden raised center pistil boss
          kind = r < 0.08 ? 4 : 0;
        }

        // Key-lift notch recesses at left & right edges
        if (Math.abs(v) < 0.08 && Math.abs(Math.abs(u) - 0.86) < 0.06) return C.I0;

        // Lighting: diagonal sheen lights up ONLY raised relief ridges dramatically!
        const lit = -0.35 * u - 0.45 * v;
        if (kind === 0) {
          return grit ? C.I0 : (lit > 0.2 ? C.I2 : C.I1);
        }
        if (onSweep < 2.2) return C.W;
        if (onSweep < 4.5) {
          if (kind === 2) return C.T3;
          if (kind === 3) return C.F3;
          if (kind === 4) return C.G2;
          return C.I6;
        }
        if (kind === 1) {
          if (lit > 0.35) return C.I5;
          if (lit > -0.05) return C.I4;
          if (lit > -0.38) return C.I3;
          return C.I2;
        }
        if (kind === 2) {
          if (lit > 0.28) return C.T3;
          if (lit > -0.1) return C.T2;
          return C.T1;
        }
        if (kind === 3) {
          if (lit > 0.2) return C.F3;
          if (lit > -0.15) return C.F2;
          return C.F1;
        }
        return lit > 0.1 ? C.G2 : C.G1;
      });
      // Outer crisp bolt dots
      for (let k = 0; k < 4; k++) {
        const a = Math.PI * 0.25 + k * Math.PI * 0.5;
        dot(Math.round(cx + Math.cos(a) * rx * 0.92), Math.round(cy + Math.sin(a) * ry * 0.92), C.I0);
      }
      // Subtle top-left metallic rim catchlight arc
      for (let a = Math.PI * 1.1; a <= Math.PI * 1.55; a += 0.05) {
        dot(Math.round(cx + Math.cos(a) * (rx - 1)), Math.round(cy + Math.sin(a) * (ry - 1)), C.I6);
      }
    });

    // Crisp metallic glints twinkling on raised flower & wave ridge
    const sp1 = f % 36;
    if (sp1 >= 10 && sp1 <= 18) {
      cross(34, 31, [0, 1, 2, 3, 2, 1, 0, 0, 0][sp1 - 10], C.G2);
    }
    const sp2 = (f + 16) % 36;
    if (sp2 >= 4 && sp2 <= 11) {
      cross(47, 23, [0, 1, 2, 2, 1, 0, 0, 0][sp2 - 4], C.T3);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_manhole_round_16bit;
},
function(){
const street_public_clock_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    M0: "#3d4761", M1: "#6c7a96", M2: "#a6b5cc", M3: "#dce6f5", M4: "#fffefd",
    N0: "#141d36", N1: "#223461", N2: "#344e8c", N3: "#597dc9", N4: "#9cb9f0",
    D0: "#0d1121", D1: "#181e36", D2: "#262f52",
    Y0: "#8c570c", Y1: "#dea016", Y2: "#ffd93b", Y3: "#fff399", Y4: "#fffef2",
    C1: "#58b8ff"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function rbox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r && (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i >= w - r && j < r && (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 > r * r) ok = false;
        if (i < r && j >= h - r && (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (i >= w - r && j >= h - r && (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 > r * r) ok = false;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function ledDot(cx, cy, bright) {
    if (bright === 0) {
      box(cx, cy, 2, 2, C.Y0);
      return;
    }
    box(cx, cy, 2, 2, bright === 3 ? C.Y4 : bright === 2 ? C.Y3 : C.Y2);
    if (bright >= 2) {
      dot(cx, cy, C.Y4);
    }
  }

  function drawScene(f) {
    const P = 24;
    const t = f / P * Math.PI * 2;
    const colonOn = (f % 12) < 7;

    // 1. Heavy metallic base pedestal & twin-ribbed silver pole
    layer(() => {
      ell(34, 57, 13.0, 4.0, (x, y, u, v) => v > 0.35 ? C.M0 : u < 0 ? C.M3 : C.M1);
      ell(34, 54.5, 9.8, 3.0, (x, y, u, v) => u < 0 ? C.M3 : C.M1);
      dot(26, 57, C.M3); dot(42, 57, C.M0);
      // Support silver column with beveled center groove
      rbox(29, 36, 10, 20, 1, (x, y) => {
        if (x === 29) return C.M3;
        if (x === 30) return C.M2;
        if (x === 34) return C.M0;
        if (x >= 37) return C.M0;
        return C.M1;
      });
      // Maintenance seam hatch on column
      box(31, 46, 6, 6, C.M2);
      box(31, 46, 6, 1, C.M0);
      dot(35, 49, C.M0);
      // Neck bracket collar under navy display box
      box(25, 36, 18, 4, C.N1);
      box(26, 36, 16, 1, C.N3);
    });

    // 2. Wide navy-blue LED station display housing (3/4 view, silver accent trim)
    layer(() => {
      // Right metallic side thickness edge
      rbox(10, 14, 52, 24, 3, (x, y) => {
        if (y < 20) return C.N2;
        if (y > 33) return C.N0;
        return C.N1;
      });
      // Front thick rounded navy frame casing
      rbox(6, 13, 53, 24, 3, (x, y) => {
        if (y === 13) return C.N4;
        if (y === 14) return C.N3;
        if (x === 6) return C.N3;
        if (x >= 57 || y >= 35) return C.N0;
        return y < 22 ? C.N2 : C.N1;
      });
      // Thin silver trim rail along top & bottom of display frame
      box(11, 13, 43, 1, C.M3);
      box(11, 35, 43, 1, C.M1);
      // Tiny top solar/light sensor nub
      box(30, 11, 6, 2, C.M2);
      box(31, 11, 4, 1, C.M4);
      dot(33, 12, C.C1);
    });

    // 3. Recessed pitch-navy LED matrix panel (NO text or readable numbers!)
    rbox(9, 17, 47, 16, 1.5, (x, y) => {
      // Fine subtle dark matrix dot-grid background
      if ((x & 1) === 0 && (y & 1) === 0) return C.D2;
      return (y === 17 || x === 9) ? C.D0 : C.D1;
    });

    // Abstract glowing yellow LED clock motif (NO digits!):
    // Left: 8-dot circular luminous clock-dial indicator with rotating chase hand dot!
    const dialCx = 18, dialCy = 24.5;
    const chase = Math.floor((f / P) * 8) % 8;
    for (let i = 0; i < 8; i++) {
      const a = -Math.PI * 0.5 + (i / 8) * Math.PI * 2;
      const dx = Math.round(dialCx + Math.cos(a) * 5.2);
      const dy = Math.round(dialCy + Math.sin(a) * 4.8);
      const diff = (i - chase + 8) % 8;
      const bright = diff === 0 ? 3 : diff === 7 ? 2 : diff === 6 ? 1 : 0;
      ledDot(dx, dy, bright);
    }
    // Center dot of dial pulsing softly
    ledDot(dialCx, dialCy, colonOn ? 2 : 1);

    // Center: pulsing twin colon LED dots
    ledDot(28, 21, colonOn ? 3 : 0);
    ledDot(28, 27, colonOn ? 3 : 0);

    // Right: symmetrical rhythmic yellow dot-matrix equalizer / pulse bars (NOT numbers!)
    const colXs = [33, 37, 41, 45, 49];
    colXs.forEach((cx, ci) => {
      const lvl = 1 + Math.round(1.6 + 1.4 * Math.sin(t + ci * 1.15));
      for (let r = 0; r < 4; r++) {
        const ry = 28 - r * 3;
        const on = r < lvl;
        const b = !on ? 0 : (r === lvl - 1 ? 3 : r === 0 ? 1 : 2);
        ledDot(cx, ry, b);
      }
    });

    // Crisp diagonal glass glare sweeping across navy display glass
    const sweep = (f % P) * 2.5 - 10;
    for (let y = 17; y <= 32; y++) {
      const gx = 9 + Math.round(sweep - (y - 17) * 0.55);
      if (gx >= 9 && gx < 55) {
        const idx = y * S + gx;
        if (buf[idx] === C.D1 || buf[idx] === C.D2) buf[idx] = C.N3;
        if (gx + 1 < 55 && (buf[idx + 1] === C.D1 || buf[idx + 1] === C.D2)) buf[idx + 1] = C.N2;
      }
    }

    // Small golden glint sparkle at top-right corner of housing
    const sp = f % 24;
    if (sp < 6) {
      const r = [0, 1, 2, 2, 1, 0][sp];
      const sx = 58, sy = 14;
      dot(sx, sy, C.Y4);
      for (let k = 1; k <= r; k++) {
        dot(sx - k, sy, C.Y2); dot(sx + k, sy, C.Y2);
        dot(sx, sy - k, C.Y2); dot(sx, sy + k, C.Y2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_public_clock_16bit;
},
function(){
const deco_wind_chime_glass_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    G0: "#1a528c", G1: "#3389d4", G2: "#6bc4f5", G3: "#b2ebff", G4: "#e6faff", G5: "#fffefd",
    F0: "#991d1b", F1: "#eb4731", F2: "#ff936b",
    R0: "#73132b", R1: "#bd223b", R2: "#f04854", R3: "#ff9185",
    Y0: "#b07612", Y1: "#ffd24a", Y2: "#fff2a8",
    C1: "#55b8e8"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function cap(ax, ay, bx, by, r, c) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy;
        if (ex * ex + ey * ey <= r * r) dot(x, y, c);
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      dot(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), c);
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.G5);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.G5;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  function drawScene(f) {
    const P = 36;
    const t = f / P * Math.PI * 2;
    const domeSway = Math.round(Math.sin(t) * 1.1);
    const beadSway = Math.sin(t - 0.55) * 3.8;
    const stripBaseX = 34 + Math.sin(t - 0.9) * 5.2;
    const stripSwing = Math.sin(t - 1.35) * 8.5;

    // 1. Top red silk hanging loop knot
    layer(() => {
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.14) {
        dot(Math.round(34 + Math.cos(a) * 3.2), Math.round(10 + Math.sin(a) * 3.6), C.R2);
        dot(Math.round(34 + Math.cos(a) * 2.2), Math.round(10 + Math.sin(a) * 2.6), C.R1);
      }
      ell(34 + domeSway * 0.3, 12.2, 2.2, 1.3, C.R1);
    });

    // 2. Lower string + wide swaying crimson-red paper tanzaku strip (NO text!)
    const sTopX = 34 + beadSway * 0.65;
    const sTopY = 33;
    const sBotX = stripBaseX;
    const sBotY = 41;
    seg(Math.round(sTopX), sTopY, Math.round(sBotX), sBotY, C.R1);
    seg(Math.round(sTopX) + 1, sTopY, Math.round(sBotX) + 1, sBotY, C.R0);

    layer(() => {
      const stripH = 19;
      for (let j = 0; j < stripH; j++) {
        const s = j / (stripH - 1);
        // Smoothly curved fluttering paper bending gracefully in the summer breeze!
        const cx = sBotX + stripSwing * Math.pow(s, 1.35);
        const cy = sBotY + j;
        const halfW = 4.5 + Math.sin(s * Math.PI * 0.7) * 0.3;
        const bendLight = Math.cos(t - 1.35) * s * 0.35;
        for (let dx = -halfW; dx <= halfW; dx += 0.5) {
          const px = Math.round(cx + dx);
          const nx = dx / halfW;
          let col;
          // Crisp gold summer wave/frame accent stripes (zero text!)
          if (j === 1 || j === stripH - 2) {
            col = C.Y1;
          } else if (j >= 11 && j <= 13 && Math.abs(Math.sin(nx * 3.1 + j * 0.9)) > 0.65) {
            col = C.Y2;
          } else if (j === 0 && Math.abs(dx) < 1.2) {
            col = C.R0;
          } else {
            const shade = -nx * 0.45 + bendLight;
            if (shade > 0.38) col = C.R3;
            else if (shade > -0.15) col = C.R2;
            else if (shade > -0.5) col = C.R1;
            else col = C.R0;
          }
          dot(px, Math.round(cy), col);
        }
      }
      // Small brass eyelet dot at top hole of strip
      dot(Math.round(sBotX), sBotY + 1, C.Y2);
    });

    // 3. Translucent sky-blue rounded glass wind-chime bell (opaque 16bit glass shading!)
    const gx = 34 + domeSway, gy = 23;
    layer(() => {
      // Main plump glass dome shape (cut smoothly flat-curved at lower mouth)
      ell(gx, gy, 14.5, 11.6, (x, y, u, v, d) => {
        if (y > gy + 8) return 0; // open lower mouth cavity
        const rim = Math.sqrt(d);
        if (rim > 0.88 && (u + v) > 0.1) return C.G0;
        if (rim > 0.84 && (-u - v) > 0.25) return C.G5;
        if (u > 0.55 && v > -0.1) return C.G1;
        if (u < -0.55 && v < 0.2) return C.G4;
        if (v < -0.55) return C.G4;
        if (v > 0.35) return C.G1;
        return C.G2;
      });
      // Lower curved rim opening showing concave inner sapphire edge
      ell(gx, gy + 8.5, 11.2, 3.2, (x, y, u, v) => {
        if (v < -0.25) return C.G0;
        if (v < 0.25) return C.G1;
        return C.G3;
      });
      // Subtle cord silhouette visible faintly inside translucent glass
      seg(gx, gy - 10, Math.round(34 + beadSway * 0.65), gy + 9, C.G0);

      // Cute internal hanging glass clapper bead peeking out of bell mouth!
      const bx = 34 + beadSway * 0.72;
      const by = gy + 9.2;
      ell(bx, by, 2.5, 2.1, (x, y, u, v) => v < -0.15 && u < 0.2 ? C.G5 : v > 0.35 ? C.G0 : C.G2);

      // Charming painted vermilion goldfish motif swimming across front sky-blue glass!
      const fx = gx + 1, fy = gy + 1;
      // Wavy fish tail fin
      cap(fx + 3, fy, fx + 7, fy - 2, 1.1, C.F1);
      cap(fx + 3, fy + 1, fx + 7, fy + 2, 1.0, C.F2);
      // Plump goldfish body
      ell(fx - 1, fy, 4.0, 2.4, (x, y, u, v) => {
        if (u > 0.35 && v > 0.1) return C.G5; // cute white tail-base patch
        if (v < -0.25) return C.F2;
        if (v > 0.35) return C.F0;
        return C.F1;
      });
      // Tiny dark fish eye & top dorsal fin
      dot(fx - 3, fy - 1, C.K);
      dot(fx - 1, fy - 3, C.F2); dot(fx, fy - 3, C.F1);
      // Tiny rising water bubbles & graceful painted ripple line
      dot(fx - 6, fy - 2, C.G5);
      dot(fx - 7, fy - 5, C.G4);
      seg(fx - 6, fy + 4, fx + 2, fy + 4, C.G4);

      // Curved bright glass glare highlights left-top
      ell(gx - 8, gy - 5, 2.8, 3.6, (x, y, u, v) => (u < 0.1 || v < 0.1) ? C.G5 : C.G4);
      dot(gx - 9, gy - 1, C.G4);
      dot(gx + 9, gy + 2, C.G4);
    });

    // 4. Tiny twinkling summer-breeze sparkles near glass rim
    const sp1 = f % 36;
    if (sp1 >= 4 && sp1 <= 13) {
      cross(18, 17, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][sp1 - 4], C.G3);
    }
    const sp2 = (f + 18) % 36;
    if (sp2 >= 2 && sp2 <= 10) {
      cross(50, 28, [0, 1, 2, 3, 2, 1, 0, 0, 0][sp2 - 2], C.Y2);
    }
    // Delicate breeze swirl dashes drifting past right side
    const bz = (f % 18) / 18;
    const by = 42 + Math.round(Math.sin(t) * 2);
    const bx = Math.round(52 - bz * 8);
    if (bz > 0.1 && bz < 0.85) {
      dot(bx, by, C.G4);
      dot(bx + 1, by, C.G3);
      dot(bx + 2, by, C.G2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_wind_chime_glass_16bit;
},
function(){
const deco_table_plant_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    W0: "#7a84a1", W1: "#aeb8d1", W2: "#dbe2f0", W3: "#f4f6fc", W4: "#fffefd",
    S0: "#2e1c1a", S1: "#4f3126", S2: "#7a4d35", S3: "#a87a58",
    D0: "#0e2926", D1: "#164538", D2: "#246e48", D3: "#3e9956",
    G0: "#133b2e", G1: "#1e633e", G2: "#2f994f", G3: "#59c95d", G4: "#a3eb78", G5: "#e3ffb5",
    Y2: "#fff2a8"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function cap(ax, ay, bx, by, r, c) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r - 1); y <= Math.ceil(Math.max(ay, by) + r + 1); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r - 1); x <= Math.ceil(Math.max(ax, bx) + r + 1); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy;
        if (ex * ex + ey * ey <= r * r) dot(x, y, c);
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.W4);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W4;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  // Sculpted plump heart-shaped pothos leaf rotated by angle `ang`!
  function heartLeaf(cx, cy, size, ang, isBack) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = size * 1.4;
    layer(() => {
      for (let dy = -R; dy <= R; dy += 0.5) {
        for (let dx = -R; dx <= R; dx += 0.5) {
          // Rotate local coords: +v points to leaf tip, -v points to twin heart lobes
          const u = (dx * ca + dy * sa) / size;
          const v = (-dx * sa + dy * ca) / size;
          const au = Math.abs(u);
          // Classic crisp heart curve: two rounded top lobes tapering into a cute point
          const lobeDist = (au - 0.34) ** 2 + (v + 0.24) ** 2;
          const bodyDist = au <= 0.68 && v >= -0.24 && v <= 0.88 && (au <= (0.88 - v) * 0.62);
          if (lobeDist <= 0.145 || bodyDist) {
            const vein = Math.abs(u) < 0.07 && v > -0.22 && v < 0.72;
            const sideVein = (Math.abs((v - au * 0.8 + 0.1) % 0.36) < 0.04) && au < 0.45 && v < 0.5 && v > -0.15;
            const light = -0.5 * (dx / R) - 0.55 * (dy / R);
            let col;
            if (isBack) {
              if (vein) col = C.D0;
              else if (light > 0.22) col = C.D3;
              else if (light > -0.15) col = C.D2;
              else col = C.D1;
            } else {
              if (vein) col = C.G4;
              else if (sideVein) col = C.G1;
              else if (light > 0.48) col = C.G5;
              else if (light > 0.18) col = C.G4;
              else if (light > -0.12) col = C.G3;
              else if (light > -0.45) col = C.G2;
              else col = C.G1;
            }
            dot(Math.round(cx + dx), Math.round(cy + dy), col);
          }
        }
      }
    });
  }

  function drawScene(f) {
    const P = 48;
    const t = f / P * Math.PI * 2;
    const b1 = Math.sin(t);
    const b2 = Math.sin(t - 0.9);
    const b3 = Math.sin(t - 1.8);

    // 1. Shaded back-layer stems & lush dark-emerald background heart leaves
    layer(() => {
      cap(31, 41, 22 + b2 * 1.5, 22, 1.3, C.D1);
      cap(37, 41, 46 + b3 * 1.5, 23, 1.3, C.D1);
    });
    heartLeaf(22 + b2 * 1.8, 22 + b1 * 0.6, 8.6, -2.55 + b2 * 0.08, true);
    heartLeaf(46 + b3 * 1.8, 22 + b2 * 0.6, 8.4, 2.52 + b3 * 0.08, true);

    // 2. Plump rounded white ceramic tabletop pot (anchored cleanly!)
    layer(() => {
      // Bottom rounded ceramic belly
      ell(34, 49.5, 14.8, 10.6, (x, y, u, v, d) => {
        if (y > 58) return 0; // flat grounded bottom
        const l = -0.5 * u - 0.52 * v + 0.52 * Math.sqrt(Math.max(0, 1 - d));
        if (l > 0.72) return C.W4;
        if (l > 0.42) return C.W3;
        if (l > 0.08) return C.W2;
        if (l > -0.28) return C.W1;
        return C.W0;
      });
      // Soft glossy curved stripe left belly
      ell(25, 49, 2.0, 4.0, C.W4);
      // Flat bottom rim shadow strip
      for (let x = 25; x <= 43; x++) dot(x, 58, C.W0);
      // Thick rolled upper collar rim of ceramic pot
      ell(34, 41, 14.6, 4.4, (x, y, u, v) => {
        if (v < -0.35 && u < 0.2) return C.W4;
        if (u < -0.3) return C.W3;
        if (u > 0.5) return C.W1;
        return C.W2;
      });
      // Rich dark potting soil ellipse inside rim with subtle pebble specks
      ell(34, 41, 12.0, 2.9, (x, y, u, v) => {
        const spec = ((x * 7 + y * 11) % 13) === 0;
        if (spec) return C.S3;
        return v < -0.2 ? C.S0 : ((x + y) & 1 ? C.S1 : C.S2);
      });
    });

    // 3. Foreground lively olive-green stems emerging gracefully from soil
    layer(() => {
      cap(33, 40, 34 + b1 * 1.4, 18, 1.4, C.G1);
      cap(29, 40, 17 + b2 * 2.0, 31, 1.4, C.G2);
      cap(39, 40, 51 + b3 * 2.0, 31, 1.4, C.G2);
      cap(31, 40, 27 + b1 * 1.3, 37, 1.2, C.G1);
      cap(37, 40, 41 + b2 * 1.3, 36, 1.2, C.G1);
    });

    // 4. Five plump sunlit foreground heart-shaped leaves swaying softly!
    heartLeaf(34 + b1 * 1.8, 17 + Math.abs(b1) * 0.4, 9.4, Math.PI + 0.08 + b1 * 0.10, false);
    heartLeaf(17 + b2 * 2.1, 31 + b2 * 0.5, 8.8, -1.32 + b2 * 0.10, false);
    heartLeaf(51 + b3 * 2.1, 30 + b3 * 0.5, 8.8, 1.30 + b3 * 0.10, false);
    heartLeaf(27 + b1 * 1.2, 36 + b1 * 0.3, 7.6, -0.52 + b1 * 0.08, false);
    heartLeaf(41 + b2 * 1.2, 36 + b2 * 0.3, 7.5, 0.54 + b2 * 0.08, false);

    // 5. Tiny crisp sunlit sparkle glints & dewdrop shimmer across leaves
    const sp1 = f % 48;
    if (sp1 >= 6 && sp1 <= 15) {
      cross(31, 15, [0, 1, 2, 3, 3, 2, 1, 0, 0, 0][sp1 - 6], C.G5);
    }
    const sp2 = (f + 22) % 48;
    if (sp2 >= 4 && sp2 <= 12) {
      cross(47, 29, [0, 1, 2, 2, 1, 0, 0, 0, 0][sp2 - 4], C.Y2);
    }
    // Tiny gleaming morning dewdrop on front-left leaf
    dot(Math.round(25 + b1 * 1.2), 34, C.W4);
    dot(Math.round(25 + b1 * 1.2), 35, C.G5);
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
return deco_table_plant_16bit;
},
function(){
const deco_star_garland_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    T0: "#694b36", T1: "#a37b56", T2: "#deb98a", T3: "#ffefd0",
    B0: "#754b14", B1: "#cf9123", B2: "#ffdb66",
    Y0: "#94540f", Y1: "#e39817", Y2: "#ffd63b", Y3: "#fff39c",
    C0: "#174f8f", C1: "#308fe6", C2: "#70ceff", C3: "#def6ff",
    P0: "#8c1e4f", P1: "#de4382", P2: "#ff85ba", P3: "#ffe0ee",
    W: "#fffefd"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) {
      dot(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), c);
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }
  function cross(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, C.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W;
      dot(cx - k, cy, col); dot(cx + k, cy, col);
      dot(cx, cy - k, col); dot(cx, cy + k, col);
    }
  }

  // Plump beveled 3D origami 5-pointed star ornament with rotation!
  function starOrn(cx, cy, rOut, rIn, rot, ramp, lit) {
    const [c0, c1, c2, c3] = ramp;
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI * 0.5 + rot + i * Math.PI / 5;
      const r = (i % 2 === 0) ? rOut : rIn;
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    layer(() => {
      for (let y = Math.floor(cy - rOut - 1); y <= Math.ceil(cy + rOut + 1); y++) {
        for (let x = Math.floor(cx - rOut - 1); x <= Math.ceil(cx + rOut + 1); x++) {
          let inside = false;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const xi = pts[i][0], yi = pts[i][1] - 0.01;
            const xj = pts[j][0], yj = pts[j][1] - 0.01;
            if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
          }
          if (!inside) continue;
          const dx = x - cx, dy = y - cy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (lit && dist < rOut * 0.45) {
            dot(x, y, C.W);
            continue;
          }
          const ang = Math.atan2(dy, dx) - rot;
          const sector = (Math.floor(((ang + Math.PI * 2.5) % (Math.PI * 2)) / (Math.PI / 5)) & 1);
          const l = -0.5 * (dx / rOut) - 0.55 * (dy / rOut) + (sector ? 0.14 : -0.14);
          if (lit) dot(x, y, l > 0 ? c3 : c2);
          else if (l > 0.36) dot(x, y, c3);
          else if (l > 0.02) dot(x, y, c2);
          else if (l > -0.34) dot(x, y, c1);
          else dot(x, y, c0);
        }
      }
      // Crisp bright center jewel pin
      dot(Math.round(cx), Math.round(cy), C.W);
    });
  }

  function drawScene(f) {
    const P = 36;
    const t = f / P * Math.PI * 2;
    const cordDip = 17.5 + Math.sin(t) * 1.1;

    // Helper: y along main looping catenary cord
    function cordY(x) {
      const u = (x - 34) / 25;
      return 13 + cordDip * (1 - u * u);
    }

    // 1. Main draped braided cream cord strung between two wall hooks
    layer(() => {
      for (let x = 9; x <= 59; x++) {
        const y = Math.round(cordY(x));
        dot(x, y, (x & 1) ? C.T2 : C.T1);
        dot(x, y + 1, C.T0);
      }
    });

    // 2. Five hanging stars (Yellow, Sky Blue, Pink center hero, Yellow, Sky Blue!)
    const stars = [
      { x: 14, drop: 14, r: 5.8, ramp: [C.Y0, C.Y1, C.Y2, C.Y3], sign: 1 },
      { x: 24, drop: 18, r: 6.0, ramp: [C.C0, C.C1, C.C2, C.C3], sign: -1 },
      { x: 34, drop: 20, r: 7.4, ramp: [C.P0, C.P1, C.P2, C.P3], sign: 1 },
      { x: 44, drop: 18, r: 6.0, ramp: [C.Y0, C.Y1, C.Y2, C.Y3], sign: -1 },
      { x: 54, drop: 14, r: 5.8, ramp: [C.C0, C.C1, C.C2, C.C3], sign: 1 }
    ];

    const twinkleIdx = Math.floor(f / 7) % 5;
    stars.forEach((st, idx) => {
      const anchorX = st.x;
      const anchorY = Math.round(cordY(anchorX));
      const swing = Math.sin(t + (st.sign > 0 ? 0 : Math.PI) + idx * 0.25) * 3.0;
      const cx = anchorX + swing;
      const cy = anchorY + st.drop;
      const rot = swing * 0.08;
      const lit = (idx === twinkleIdx) && (f % 7 < 4);

      // Thin hanging drop string
      seg(Math.round(anchorX), anchorY + 1, Math.round(cx), Math.round(cy - st.r + 1), C.T1);
      // Cute golden knot bead perched on cord where string attaches
      ell(anchorX, anchorY, 1.7, 1.7, (x, y, u, v) => v < 0 ? C.B2 : C.B0);

      // Plump beveled star ornament
      starOrn(cx, cy, st.r, st.r * 0.48, rot, st.ramp, lit);

      // Crisp surrounding sparkle cross when this star twinkles
      if (lit) {
        const spR = [1, 2, 2, 1][f % 7];
        cross(Math.round(cx + st.r * 0.65), Math.round(cy - st.r * 0.65), spR, st.ramp[3]);
      }
    });

    // 3. Cute brass wall push-pin hooks at top-left and top-right ends
    layer(() => {
      ell(9, 13, 2.5, 2.5, (x, y, u, v) => v < -0.2 && u < 0.2 ? C.B2 : u > 0.3 ? C.B0 : C.B1);
      dot(8, 12, C.W);
      ell(59, 13, 2.5, 2.5, (x, y, u, v) => v < -0.2 && u < 0.2 ? C.B2 : u > 0.3 ? C.B0 : C.B1);
      dot(58, 12, C.W);
    });

    // Extra delicate ambient confetti sparkles bobbing between ornaments
    const d1 = (f + 10) % 36;
    if (d1 < 10) cross(19, 49, [0, 1, 2, 1, 0, 0, 0, 0, 0, 0][d1], C.Y3);
    const d2 = (f + 26) % 36;
    if (d2 < 10) cross(49, 48, [0, 1, 2, 1, 0, 0, 0, 0, 0, 0][d2], C.C3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_star_garland_16bit;
},
function(){
const deco_snow_globe_tree_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);

  const HEX = {
    K: "#251728",
    N0: "#142447", N1: "#1d3b6e", N2: "#2c5d94", N3: "#4886ba", N4: "#87c0e6",
    G0: "#c2e8ff", G1: "#e8f8ff", W: "#fffefd",
    SN0: "#8ea6c7", SN1: "#c7d8ed", SN2: "#ebf4ff",
    T0: "#11362a", T1: "#1a5c3f", T2: "#2a8a4f", T3: "#57ba62", T4: "#a1e084",
    TR0: "#3d2217", TR1: "#6b3e26",
    R0: "#631122", R1: "#a31c2e", R2: "#db383c", R3: "#ff7a6b", R4: "#ffc2ba",
    Y0: "#8c5612", Y1: "#d4941e", Y2: "#ffcf4a", Y3: "#fff3a8"
  };
  const C = {};
  for (const k in HEX) {
    const n = parseInt(HEX[k].slice(1), 16);
    C[k] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }

  let cur = buf, x0 = S, y0 = S, x1 = 0, y1 = 0;
  function dot(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > S - 4 || y > S - 4 || !c) return;
    cur[y * S + x] = c;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) dot(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let minY = S, maxY = 0;
    for (const p of pts) {
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }
  function layer(fn, edge = C.K) {
    cur = tmp; x0 = y0 = S; x1 = y1 = 0;
    fn();
    cur = buf;
    if (x1 < x0) return;
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        const idx = y * S + x;
        if (tmp[idx]) buf[idx] = tmp[idx];
        else if (edge && (tmp[idx - 1] || tmp[idx + 1] || tmp[idx - S] || tmp[idx + S])) buf[idx] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * S + x0, y * S + x1 + 1);
  }

  // Deterministic snowflake array inside globe
  const FLAKES = [
    { bx: -13, by: 0.05, sp: 1, big: 1, ph: 0.2 },
    { bx: -8,  by: 0.28, sp: 1, big: 0, ph: 1.4 },
    { bx: -3,  by: 0.14, sp: 1, big: 0, ph: 2.6 },
    { bx: 4,   by: 0.08, sp: 1, big: 1, ph: 3.1 },
    { bx: 10,  by: 0.34, sp: 1, big: 0, ph: 4.5 },
    { bx: 14,  by: 0.18, sp: 1, big: 0, ph: 5.2 },
    { bx: -15, by: 0.56, sp: 1, big: 0, ph: 0.9 },
    { bx: -9,  by: 0.72, sp: 1, big: 1, ph: 2.1 },
    { bx: -2,  by: 0.62, sp: 1, big: 0, ph: 3.8 },
    { bx: 6,   by: 0.58, sp: 1, big: 1, ph: 1.7 },
    { bx: 12,  by: 0.75, sp: 1, big: 0, ph: 4.9 },
    { bx: -11, by: 0.44, sp: 2, big: 0, ph: 0.5 },
    { bx: 1,   by: 0.38, sp: 2, big: 0, ph: 2.9 },
    { bx: 8,   by: 0.42, sp: 2, big: 0, ph: 4.1 },
    { bx: -5,  by: 0.85, sp: 2, big: 0, ph: 5.7 },
    { bx: 3,   by: 0.80, sp: 2, big: 0, ph: 1.1 },
    { bx: 15,  by: 0.52, sp: 2, big: 0, ph: 3.4 },
    { bx: -1,  by: 0.02, sp: 2, big: 0, ph: 0.0 }
  ];

  function drawScene(f) {
    const P = 48;
    const t = f / P * Math.PI * 2;
    const cx = 34, cy = 27.5, gr = 19.2;

    // 1. Round transparent-illusion winter glass globe interior
    layer(() => {
      ell(cx, cy, gr, gr, (x, y, u, v, d) => {
        if (d > 0.86) return v < 0.2 ? C.N4 : C.N0;
        if (v < -0.5) return C.N0;
        if (v < -0.1) return C.N1;
        if (v < 0.25) return C.N2;
        return C.N3;
      });
      // Tiny subtle distant stars twinkling in upper night sky
      const stBlink = (f % 16) < 9;
      dot(23, 18, stBlink ? C.W : C.G0);
      dot(45, 20, stBlink ? C.G0 : C.W);
      dot(40, 14, C.G0);

      // Soft rounded snowbank mound resting inside bottom curve
      ell(cx, cy, gr - 1.1, gr - 1.1, (x, y, u, v) => {
        const mound = 0.42 + 0.06 * Math.cos(u * 3.8);
        if (v < mound) return 0; // skip upper sky
        if (v < mound + 0.14) return C.W;
        if (v < mound + 0.30) return C.SN2;
        if (v < mound + 0.44) return C.SN1;
        return C.SN0;
      });

      // Tiny background falling snowflakes behind tree
      for (let i = 0; i < FLAKES.length; i += 2) {
        const fl = FLAKES[i];
        const fy = (fl.by + (f / P) * fl.sp) % 1.0;
        const sx = cx + fl.bx + Math.sin(t + fl.ph) * 2.1;
        const sy = cy - 16 + fy * 28;
        const dx = sx - cx, dy = sy - cy;
        if (dx * dx + dy * dy < (gr - 2.6) ** 2 && sy < cy + 10) {
          dot(Math.round(sx), Math.round(sy), C.G0);
        }
      }

      // Lush 3-tiered evergreen fir/pine tree centered on snowbank!
      box(cx - 2, cy + 5, 4, 5, C.TR0);
      box(cx - 1, cy + 5, 2, 5, C.TR1);

      const tiers = [
        { yTop: cy - 3, yBot: cy + 7, w: 11.5 },
        { yTop: cy - 9, yBot: cy + 1, w: 9.0 },
        { yTop: cy - 14, yBot: cy - 4, w: 6.2 }
      ];
      tiers.forEach((tr) => {
        poly([[cx, tr.yTop], [cx + tr.w, tr.yBot], [cx - tr.w, tr.yBot]], (x, y) => {
          const u = (x - cx) / tr.w;
          const v = (y - tr.yTop) / (tr.yBot - tr.yTop);
          // Snowy frost dusting tufts along tips & top edges!
          if (v < 0.25 || (v > 0.78 && Math.abs(u) > 0.45 && (x & 1) === 0)) return v < 0.16 ? C.W : C.SN2;
          if (u < -0.45) return C.T3;
          if (u < -0.05) return C.T2;
          if (u < 0.42) return C.T1;
          return C.T0;
        });
        // Soft snow-cap rim across left & right bough edge
        dot(Math.round(cx - tr.w + 1), Math.round(tr.yBot), C.W);
        dot(Math.round(cx - tr.w + 2), Math.round(tr.yBot), C.SN2);
        dot(Math.round(cx + tr.w - 1), Math.round(tr.yBot), C.SN1);
      });

      // Festive miniature red & gold ornament baubles on tree
      dot(cx - 3, cy - 2, C.R2);
      dot(cx + 3, cy - 1, C.Y2);
      dot(cx - 5, cy + 4, C.Y2);
      dot(cx + 2, cy + 4, C.R2);
      dot(cx + 6, cy + 5, C.Y3);
      dot(cx - 1, cy - 7, C.R2);

      // Tiny twinkling golden star topper!
      const starHi = (f % 12) < 6;
      const sty = cy - 15;
      dot(cx, sty, C.W);
      dot(cx - 1, sty, starHi ? C.Y3 : C.Y2);
      dot(cx + 1, sty, starHi ? C.Y3 : C.Y2);
      dot(cx, sty - 1, starHi ? C.Y3 : C.Y2);
      dot(cx, sty + 1, C.Y1);

      // Lush foreground snowflakes drifting & softly swirling across globe!
      for (let i = 1; i < FLAKES.length; i += 2) {
        const fl = FLAKES[i];
        const fy = (fl.by + (f / P) * fl.sp) % 1.0;
        const sx = cx + fl.bx + Math.sin(t + fl.ph) * 2.6;
        const sy = cy - 16 + fy * 29;
        const dx = sx - cx, dy = sy - cy;
        if (dx * dx + dy * dy < (gr - 2.3) ** 2 && sy < cy + 12) {
          const px = Math.round(sx), py = Math.round(sy);
          dot(px, py, C.W);
          if (fl.big && dx * dx + dy * dy < (gr - 3.5) ** 2) {
            dot(px + 1, py, C.G1);
            dot(px, py + 1, C.G1);
          }
        }
      }

      // Curved bright glass dome specular reflection arcs (top-left & edge rim!)
      for (let a = Math.PI * 1.12; a <= Math.PI * 1.48; a += 0.05) {
        dot(Math.round(cx + Math.cos(a) * (gr - 2.6)), Math.round(cy + Math.sin(a) * (gr - 2.6)), C.W);
        dot(Math.round(cx + Math.cos(a) * (gr - 3.5)), Math.round(cy + Math.sin(a) * (gr - 3.5)), C.G0);
      }
      ell(cx - 12, cy - 8, 2.2, 3.0, C.W);
      dot(cx + 14, cy + 2, C.G0);
      dot(cx + 15, cy - 1, C.G1);
    });

    // 2. Stepped glossy crimson-red circular base pedestal with gold trim ring!
    layer(() => {
      // Lower wide stepped skirt
      poly([[15, 56], [53, 56], [51, 60], [17, 60]], (x, y) => {
        if (y >= 59) return C.R0;
        const u = (x - 34) / 19;
        return u < -0.35 ? C.R3 : u < 0.15 ? C.R2 : u < 0.55 ? C.R1 : C.R0;
      });
      ell(34, 59.5, 17.5, 2.5, (x, y, u, v) => v > 0.25 ? C.R0 : u < -0.2 ? C.R2 : C.R1);

      // Main plump crimson pedestal drum
      poly([[18, 45], [50, 45], [53, 56], [15, 56]], (x, y) => {
        const u = (x - 34) / 18;
        if (y === 45) return C.R0;
        if (u < -0.45) return C.R3;
        if (u < 0.05) return C.R2;
        if (u < 0.52) return C.R1;
        return C.R0;
      });
      // Glossy red vertical highlight band left-side
      box(21, 47, 2, 7, C.R4);
      // Gold trim collar ring connecting globe & pedestal
      ell(34, 44.5, 16.0, 2.8, (x, y, u, v) => {
        if (v < -0.2 && u < 0.15) return C.Y3;
        if (u < 0.15) return C.Y2;
        if (u < 0.6) return C.Y1;
        return C.Y0;
      });
      // Lower crisp gold accent rim
      for (let x = 16; x <= 52; x++) {
        const u = (x - 34) / 18;
        dot(x, 55, u < -0.2 ? C.Y3 : u < 0.35 ? C.Y2 : C.Y0);
      }
      // Cute tiny brass oval nameplate accent on front center (NO text!)
      ell(34, 50.5, 5.2, 2.4, (x, y, u, v) => {
        if (Math.abs(u) > 0.72 || Math.abs(v) > 0.68) return C.Y0;
        return u < -0.1 && v < -0.1 ? C.Y3 : C.Y2;
      });
    });

    // Subtle tiny traveling sparkle on rim of glass globe
    const sp = f % 24;
    if (sp >= 6 && sp <= 12) {
      const r = [0, 1, 2, 2, 1, 0, 0][sp - 6];
      const sx = 20, sy = 15;
      dot(sx, sy, C.W);
      for (let k = 1; k <= r; k++) {
        dot(sx - k, sy, C.G0); dot(sx + k, sy, C.G0);
        dot(sx, sy - k, C.G0); dot(sx, sy + k, C.G0);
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
return deco_snow_globe_tree_16bit;
}
]);
