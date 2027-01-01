window.pixelBatch("9231-mono",[
function(){
const bld_lighthouse_red_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0, bakedBase = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.1, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function drawBeams(f) {
    // Rotating lighthouse beams sweeping smoothly in front/side perspective
    const p = (f / 48) * Math.PI * 2;
    const amp = Math.cos(p); // swings from left (-1) through center (0) to right (+1)
    const reachL = 43 * (0.55 + 0.45 * Math.abs(Math.sin(p + 0.5)));
    const reachR = 43 * (0.55 + 0.45 * Math.abs(Math.sin(p + 0.5)));
    const tiltL = -8 + amp * 12;
    const tiltR = 8 - amp * 12;

    const beamPoly = (side, reach, tilt) => {
      const x0 = 78 + side * 12;
      const x1 = x0 + side * reach;
      const pts = [
        [x0, 36],
        [x1, 24 + tilt],
        [x1, 56 + tilt],
        [x0, 48]
      ];
      stampLayer(() => {
        fillPoly(pts, (x, y) => {
          const t = clamp(Math.abs(x - x0) / reach, 0, 1);
          const wave = Math.sin(t * 14 - (f / 48) * Math.PI * 4) * 0.14;
          // Airy luminous cone: pure white near lamp, dashed crisp rays fading outward
          if (t < 0.25) return 2;
          if (Math.abs(y - (42 + tilt * t)) < 3.5 * (1 - t * 0.4)) return 2;
          return bayer(x, y) < clamp(0.08 + t * 0.34 + wave, 0.02, 0.65) ? 1 : 2;
        });
        // Dashed delicate ink ray lines slicing beam
        stroke(x0 + side * 4, 42, x1 - side * 4, 40 + tilt, 0.5, 2);
      }, 1.3, 1);
    };

    beamPoly(-1, reachL, tiltL);
    beamPoly(1, reachR, tiltR);
  }

  function buildBase() {
    // Rugged rocky coastal islet under tower
    stampLayer(() => {
      fillPoly([[32, 128], [46, 114], [62, 110], [96, 110], [116, 116], [126, 128]], (x, y) => {
        const crag = hash(x >> 2, y >> 2);
        const litTop = y < 116 && x < 92;
        if (litTop && crag > 0.35) return bayer(x, y) < 0.36 ? 1 : 2;
        const dens = clamp(0.54 + (y - 110) * 0.02 + (x - 50) * 0.005 + (crag - 0.5) * 0.24, 0.34, 0.94);
        return bayer(x, y) < dens ? 1 : 2;
      });
    }, 2.4, 1);

    // Tapered cylindrical red-and-white striped lighthouse tower
    stampLayer(() => {
      for (let y = 55; y <= 116; y++) {
        const t = (y - 55) / 61;
        const halfW = 14 + t * 14;
        const band = Math.floor(t * 4); // 0=red, 1=white, 2=red, 3=white
        const isRed = (band % 2 === 0);
        for (let x = Math.round(78 - halfW); x <= Math.round(78 + halfW); x++) {
          const u = (x - 78) / halfW; // -1..+1 cylinder shade
          // Strong 3D cylindrical lighting from upper-left!
          const shade = clamp((u + 0.55) * 0.52, 0, 0.95);
          // Crisp bright specular strip along left curve
          if (u > -0.68 && u < -0.40) {
            put(x, y, isRed ? (bayer(x, y) < 0.26 ? 1 : 2) : 2);
            continue;
          }
          // Subtle horizontal curved stripe seam line
          if (Math.abs(t * 4 - band) < 0.04) {
            put(x, y, 1);
            continue;
          }
          if (isRed) {
            // Bold engraved dark red band
            put(x, y, bayer(x, y) < clamp(0.50 + shade * 0.44, 0.42, 0.95) ? 1 : 2);
          } else {
            // Crisp clean white band shading cleanly into right shadow
            put(x, y, bayer(x, y) < clamp(shade * 0.48 - 0.05, 0, 0.62) ? 1 : 2);
          }
        }
      }
    }, 2.6, 1);

    // Arched lighthouse door at base
    stampLayer(() => {
      oval(78, 106, 6.2, 6.2, (x, y) => bayer(x, y) < 0.80 ? 1 : 2);
      rect(72, 106, 12, 10, (x, y) => bayer(x, y) < 0.80 ? 1 : 2);
      oval(78, 106, 2.2, 2.2, 2);
    }, 1.7, 1);

    // Stacked porthole windows climbing the tower
    for (const wy of [66, 86]) {
      stampLayer(() => {
        oval(78, wy, 3.6, 4.2, (x, y) => {
          return Math.hypot(x - 77, y - (wy - 1)) < 1.8 ? 2 : 1;
        });
      }, 1.5, 1);
    }

    // Observation gallery balcony deck + crisp railings
    stampLayer(() => {
      rect(57, 51, 42, 5, (x, y) => y === 52 ? 2 : 1);
      stroke(59, 46, 97, 46, 0.9, 1);
      for (let rx = 59; rx <= 97; rx += 6) {
        stroke(rx, 46, rx, 51, 0.7, 1);
      }
    }, 1.8, 1);

    // Glass lantern room housing beacon
    stampLayer(() => {
      rect(66, 33, 24, 18, (x, y) => {
        if (x === 72 || x === 84) return 1;
        return 2;
      });
    }, 2.1, 1);

    // Conical dark red dome cap + finial spire
    stampLayer(() => {
      fillPoly([[63, 33], [78, 19], [93, 33]], (x, y) => {
        const u = (x - 78) / 15;
        if (u > -0.55 && u < -0.25) return 2;
        return bayer(x, y) < clamp(0.56 + u * 0.35, 0.35, 0.94) ? 1 : 2;
      });
      oval(78, 19, 3.2, 3.2, 1);
      stroke(78, 19, 78, 13, 0.9, 1);
      oval(78, 13, 1.5, 1.5, 1);
    }, 2.1, 1);
  }

  function drawSeaWaves(f) {
    // Deep ocean base with undulating bright foaming white wave crests
    const p = (f / 48) * Math.PI * 2;
    stampLayer(() => {
      for (let y = 122; y <= 137; y++) {
        const t = (y - 122) / 15;
        const hw = 48 + Math.sin(t * Math.PI) * 11;
        const crest = Math.sin((y * 0.25) + p) * 2.0;
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const waveY = Math.sin(x * 0.19 - p * 2) * 2.1;
          const isCrest = (y < 126 + waveY) || (Math.abs((y - 131) - Math.cos(x * 0.16 + p * 2) * 1.6) < 1.2);
          if (isCrest && x + crest > 30) {
            put(x, y, 2);
          } else {
            put(x, y, bayer(x, y) < clamp(0.66 + (y - 122) * 0.018, 0.52, 0.92) ? 1 : 2);
          }
        }
      }
    }, 2.2, 1);
  }

  function drawBeaconCore(f) {
    const p = (f / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(p * 2);
    const r = 4.5 + pulse * 3.0;
    oval(78, 42, r, r, 2);
    stroke(78 - r - 3, 42, 78 + r + 3, 42, 0.6, 2);
    stroke(78, 42 - r - 2, 78, 42 + r + 2, 0.6, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!bakedBase) {
      buf.fill(0);
      buildBase();
      const idxs = [], vals = [];
      for (let i = 0; i < TOTAL; i++) {
        if (buf[i]) {
          idxs.push(i);
          vals.push(buf[i]);
        }
      }
      bakedBase = { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
    }
    buf.fill(0);
    // Draw rotating light beams BEHIND tower cap/room, then stamp tower on top
    drawBeams(f);
    for (let k = 0; k < bakedBase.i.length; k++) buf[bakedBase.i[k]] = bakedBase.v[k];
    drawBeaconCore(f);
    drawSeaWaves(f);

    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_lighthouse_red_mono;
},
function(){
const bld_castle_gate_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0, bakedBase = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.1, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function stoneWall(x, y, base) {
    const row = Math.floor(y / 8);
    const ly = y % 8;
    const off = (row & 1) * 8;
    const lx = (x + off) % 16;
    if (ly === 0 || lx === 0) return 1;
    if (ly === 1 && lx > 1 && lx < 15) return 2;
    const sh = hash(Math.floor((x + off) / 16), row);
    const dens = clamp(base + (sh - 0.5) * 0.24 + (ly === 7 ? 0.14 : 0), 0.10, 0.78);
    return bayer(x, y) < dens ? 1 : 2;
  }

  function drawTower(x0, w, darkBias) {
    stampLayer(() => {
      // Main tower masonry shaft
      rect(x0, 56, w, 78, (x, y) => {
        if (x > x0 + w - 8) return stoneWall(x, y, 0.44 + darkBias);
        return stoneWall(x, y, 0.24 + darkBias);
      });
      // Overhanging crenellated parapet cornice
      rect(x0 - 3, 52, w + 6, 8, (x, y) => {
        if (y === 53) return 2;
        if (y === 59) return 1;
        return stoneWall(x, y, 0.34);
      });
      // 3 crisp stone merlons (battlement teeth)
      for (let i = 0; i < 3; i++) {
        rect(x0 - 2 + i * 13, 44, 9, 9, (x, y) => y === 45 ? 2 : stoneWall(x, y, 0.28));
      }
      // Tall dark arrow-slit opening centered in tower
      const cx = x0 + Math.floor(w / 2);
      rect(cx - 2, 70, 5, 16, 1);
      rect(cx - 4, 75, 9, 3, 1);
      // Battered stone base plinth
      rect(x0 - 2, 128, w + 4, 8, (x, y) => y === 129 ? 2 : stoneWall(x, y, 0.42));
    }, 2.4, 1);
  }

  function buildBase() {
    // Flagpoles on both towers
    stampLayer(() => {
      stroke(36, 44, 36, 18, 1.4, 1);
      stroke(120, 44, 120, 18, 1.4, 1);
      oval(36, 18, 2.2, 2.2, 2);
      oval(120, 18, 2.2, 2.2, 2);
    }, 1.0, 1);

    // Central sturdy gatehouse wall spanning between twin towers
    stampLayer(() => {
      rect(48, 66, 60, 68, (x, y) => stoneWall(x, y, 0.28));
      // Gatehouse battlements
      for (let i = 0; i < 4; i++) {
        rect(54 + i * 14, 58, 9, 8, (x, y) => y === 59 ? 2 : stoneWall(x, y, 0.26));
      }
      // Crest shield emblem mounted centered above arch
      oval(78, 78, 6.2, 6.8, (x, y) => {
        if (Math.abs(x - 78) < 1.2 || Math.abs(y - 78) < 1.2) return 2;
        return 1;
      });
    }, 2.3, 1);

    // Twin watchtowers flanking central gate
    drawTower(19, 34, 0);
    drawTower(103, 34, 0.08);

    // Wide recessed arched stone gateway + crisp iron portcullis lattice
    stampLayer(() => {
      // Keystone stone arch ring
      oval(78, 106, 23, 21, (x, y) => {
        const ang = Math.atan2(y - 106, x - 78);
        return Math.abs(Math.sin(ang * 9)) < 0.14 ? 1 : (bayer(x, y) < 0.34 ? 1 : 2);
      });
      // Deep dark gate interior passage
      oval(78, 106, 17, 15.5, 1);
      rect(61, 106, 34, 29, 1);
      // Crisp heavy iron portcullis bars with subtle white edge glints
      for (let gx = 66; gx <= 90; gx += 6) {
        rect(gx, 92, 2, 41, (x, y) => (y % 4 === 0 && x === gx) ? 2 : 1);
      }
      for (let gy = 98; gy <= 126; gy += 7) {
        rect(61, gy, 34, 2, (x, y) => (x % 3 === 0 && y === gy) ? 2 : 1);
      }
      // Bottom cobblestone road sill
      rect(52, 132, 52, 6, (x, y) => y === 133 ? 2 : stoneWall(x, y, 0.44));
    }, 2.0, 1);

    // Flanking iron torch sconces on gate piers
    for (const tx of [56, 100]) {
      stampLayer(() => {
        rect(tx - 2, 108, 4, 10, 1);
        rect(tx - 4, 105, 8, 4, (x, y) => y === 106 ? 2 : 1);
      }, 1.3, 1);
    }
  }

  function drawFlag(px, phase) {
    // Fluttering swallowtail medieval pennant flag waving continuously in breeze
    stampLayer(() => {
      for (let x = px + 1; x <= px + 26; x++) {
        const t = (x - px) / 26;
        const wy = 24 + Math.sin(t * 4.5 - phase) * 3.4 * t;
        const h = 7.5 * (1 - t * 0.25);
        for (let y = Math.round(wy - h); y <= Math.round(wy + h); y++) {
          // Swallowtail V-notch cut on outer tip
          if (t > 0.72 && Math.abs(y - wy) < (t - 0.72) * 24) continue;
          const stripe = Math.abs(y - wy) < 1.8;
          put(x, y, stripe ? 2 : (bayer(x, y) < 0.62 + t * 0.14 ? 1 : 2));
        }
      }
    }, 1.7, 1);
  }

  function drawTorches(f) {
    const p = (f / 48) * Math.PI * 2;
    for (let i = 0; i < 2; i++) {
      const tx = i === 0 ? 56 : 100;
      const sway = Math.sin(p * 3 + i * 2.1) * 1.4;
      const h = 9 + Math.sin(p * 4 + i * 1.3) * 2.2;
      stampLayer(() => {
        oval(tx, 101, 4.2, 5.2, 2);
        stroke(tx, 99, tx + sway, 99 - h, 2.0, 2);
        oval(tx, 102, 1.8, 2.2, 1);
      }, 1.4, 1);
      // Tiny rising ember spark
      const ep = ((f / 48) * 2 + i * 0.5) % 1;
      const ey = 92 - ep * 12;
      if (ey > 78) put(tx + Math.sin(ep * 6 + i) * 2.5, ey, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!bakedBase) {
      buf.fill(0);
      buildBase();
      const idxs = [], vals = [];
      for (let i = 0; i < TOTAL; i++) {
        if (buf[i]) {
          idxs.push(i);
          vals.push(buf[i]);
        }
      }
      bakedBase = { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
    }
    buf.fill(0);
    for (let k = 0; k < bakedBase.i.length; k++) buf[bakedBase.i[k]] = bakedBase.v[k];

    const p = (f / 48) * Math.PI * 2;
    drawFlag(36, p * 2);
    drawFlag(120, p * 2 + 1.4);
    drawTorches(f);

    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_castle_gate_mono;
},
function(){
const bld_shrine_torii_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0, bakedBase = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.1, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  // Vermilion lacquer wood shading (vibrant rich cylindrical 1-bit tone)
  function vermilionCyl(x, cx, hw) {
    const u = (x - cx) / hw;
    if (u > -0.78 && u < -0.42) return 0.14;
    return clamp(0.46 + (u + 0.35) * 0.38, 0.34, 0.90);
  }

  function drawPillar(xTop, xBot) {
    stampLayer(() => {
      for (let y = 39; y <= 126; y++) {
        const t = (y - 39) / 87;
        const cx = xTop + (xBot - xTop) * t;
        const hw = 7.2 + t * 1.4;
        for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
          const d = vermilionCyl(x, cx, hw);
          put(x, y, bayer(x, y) < d ? 1 : 2);
        }
      }
      // Dark stone collar base (nemaki)
      fillPoly([[xBot - 10, 120], [xBot + 10, 120], [xBot + 11.5, 138], [xBot - 11.5, 138]], (x, y) => {
        if (y === 121 || y === 122) return 2;
        if (y === 132) return 1;
        return bayer(x, y) < clamp(0.68 + (x - xBot) * 0.02, 0.45, 0.94) ? 1 : 2;
      });
    }, 2.4, 1);
  }

  function buildBase() {
    // Sturdy battered twin pillars
    drawPillar(46, 41);
    drawPillar(110, 115);

    // Lower tie beam (nuki) intersecting both pillars with protruding end wedges
    stampLayer(() => {
      rect(24, 59, 108, 10, (x, y) => {
        if (y === 60 || y === 61) return 2;
        return bayer(x, y) < clamp(0.48 + (y - 59) * 0.04, 0.36, 0.86) ? 1 : 2;
      });
      // Black end caps on nuki beam
      rect(22, 58, 4, 12, 1);
      rect(130, 58, 4, 12, 1);
      // Dark wooden collar wedges gripping pillars
      rect(37, 56, 4, 16, 1);
      rect(52, 56, 4, 16, 1);
      rect(100, 56, 4, 16, 1);
      rect(115, 56, 4, 16, 1);
    }, 2.2, 1);

    // Central wooden shrine name tablet (gakuzuka) framed between upper beams
    stampLayer(() => {
      rect(70, 41, 16, 22, (x, y) => {
        if (x < 73 || x > 82 || y < 44 || y > 59) return 1;
        return (Math.abs(x - 78) < 1.2 && y > 46 && y < 57) ? 1 : 2;
      });
    }, 1.9, 1);

    // Graceful upturned lower lintel beam (shimaki) + bold dark curved cap (kasagi)
    stampLayer(() => {
      for (let x = 16; x <= 140; x++) {
        const u = (x - 78) / 62;
        const curve = -Math.pow(Math.abs(u), 2.15) * 14.5;
        // Vermilion shimaki underside beam
        const sy0 = Math.round(36 + curve);
        const sy1 = Math.round(44 + curve * 0.92);
        for (let y = sy0; y <= sy1; y++) {
          put(x, y, bayer(x, y) < clamp(0.44 + (y - sy0) * 0.055, 0.30, 0.86) ? 1 : 2);
        }
        // Bold solid black curved kasagi roof cap with crisp gleaming white ridge edge
        const cy0 = Math.round(27 + curve);
        const cy1 = Math.round(36 + curve);
        for (let y = cy0; y <= cy1; y++) {
          if (y === cy0 + 1 || y === cy0 + 2) put(x, y, 2);
          else put(x, y, 1);
        }
      }
    }, 2.4, 1);

    // Twisted sacred straw rope (shimenawa) draped between pillars under nuki
    stampLayer(() => {
      for (let x = 44; x <= 112; x++) {
        const u = (x - 78) / 34;
        const sag = 68 + (1 - u * u) * 8.5;
        const thick = 3.2 + (1 - u * u) * 3.4;
        for (let y = Math.round(sag - thick); y <= Math.round(sag + thick); y++) {
          // Crisp diagonal rope twist plaiting lines
          const twist = ((x + y * 1.4) % 7 + 7) % 7;
          put(x, y, twist < 2 ? 1 : 2);
        }
      }
    }, 1.9, 1);
  }

  function drawShide(ax, ay, phase) {
    // Crisp folded white zig-zag paper streamer (shide) swaying gently in breeze
    const pts = [
      [ax, ay],
      [ax + Math.sin(phase) * 2.2, ay + 6],
      [ax - 2.6 + Math.sin(phase - 0.5) * 4.0, ay + 12],
      [ax + 2.4 + Math.sin(phase - 1.0) * 5.8, ay + 18],
      [ax - 1.6 + Math.sin(phase - 1.5) * 7.2, ay + 25]
    ];
    stampLayer(() => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const w = 3.2;
        fillPoly([
          [a[0] - w, a[1]],
          [a[0] + w, a[1]],
          [b[0] + w, b[1]],
          [b[0] - w, b[1]]
        ], (x, y) => (y === Math.round(a[1]) ? 1 : 2));
      }
    }, 1.5, 1);
  }

  function drawWindPetals(f) {
    // Delicate floating white sakura/wind flecks drifting softly past torii
    for (let i = 0; i < 4; i++) {
      const t = ((f / 48) + i * 0.27) % 1;
      const px = 18 + t * 120;
      const py = 28 + i * 24 + Math.sin(t * Math.PI * 2 + i) * 10;
      stampLayer(() => {
        put(px, py, 2);
        put(px + 1, py, 2);
        put(px, py + 1, 2);
      }, 1.1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!bakedBase) {
      buf.fill(0);
      buildBase();
      const idxs = [], vals = [];
      for (let i = 0; i < TOTAL; i++) {
        if (buf[i]) {
          idxs.push(i);
          vals.push(buf[i]);
        }
      }
      bakedBase = { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
    }
    buf.fill(0);
    for (let k = 0; k < bakedBase.i.length; k++) buf[bakedBase.i[k]] = bakedBase.v[k];

    const p = (f / 48) * Math.PI * 2;
    drawShide(58, 76, p);
    drawShide(78, 80, p - 0.8);
    drawShide(98, 76, p - 1.5);
    drawWindPetals(f);

    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_shrine_torii_mono;
},
function(){
const bld_wooden_pier_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0, bakedPier = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.0, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function drawLakeWater(f) {
    const p = (f / 48) * Math.PI * 2;
    stampLayer(() => {
      oval(78, 114, 58, 25, (x, y, u, v) => {
        // Calm deep lake oval with rippling horizontal shimmering light bands
        const w1 = Math.sin(y * 0.65 - p * 2 + Math.sin(x * 0.08) * 2);
        const w2 = Math.cos(x * 0.09 + p);
        // Bright lantern water reflection shimmer under x=116
        const lanDist = Math.abs(x - 116);
        const lanReflect = lanDist < 12 * (1 - v * 0.35) && y > 96 && (Math.sin(y * 0.9 - p * 3) > 0.08);
        if (lanReflect) return 2;
        if (w1 > 0.80 && w2 > -0.2) return 2;
        const dens = clamp(0.62 + v * 0.16 - w1 * 0.14, 0.36, 0.92);
        return bayer(x, y) < dens ? 1 : 2;
      });
    }, 2.4, 1);
  }

  function buildPierStatic() {
    // Sturdy vertical log pilings rising from lake bed
    const pilings = [[30, 88, 122], [58, 92, 128], [86, 94, 132], [116, 92, 128]];
    for (const [px, y0, y1] of pilings) {
      stampLayer(() => {
        rect(px - 5, y0, 10, y1 - y0, (x, y) => {
          const u = (x - px) / 5;
          if (y > y1 - 8) return bayer(x, y) < 0.82 ? 1 : 2; // damp dark waterline
          if (u > -0.7 && u < -0.3) return 2;
          return bayer(x, y) < clamp(0.50 + u * 0.34, 0.30, 0.90) ? 1 : 2;
        });
        // Crisp white elliptical water ripple ring around piling base
        stroke(px - 8, y1, px + 8, y1, 0.8, 2);
      }, 2.0, 1);
    }

    // Thick wooden railing posts along back edge + draped mooring rope
    const posts = [[24, 52], [56, 52], [88, 52]];
    for (const [px, py] of posts) {
      stampLayer(() => {
        rect(px - 4.5, py, 9, 26, (x, y) => {
          if (y === py + 1) return 2;
          return bayer(x, y) < clamp(0.32 + (x - px + 4.5) * 0.05, 0.18, 0.82) ? 1 : 2;
        });
      }, 1.9, 1);
    }
    // Draped slender braided rope sagging gently between railing posts
    for (let x = 26; x <= 86; x++) {
      const seg = x < 56 ? (x - 26) / 30 : (x - 56) / 30;
      const sag = 61 + Math.sin(seg * Math.PI) * 6.5;
      stroke(x, sag, x, sag + 0.8, 1.0, 1);
      if (x % 3 !== 0) put(x, sag - 1, 2);
    }

    // Tall timber lantern post at right tip of pier
    stampLayer(() => {
      rect(109, 22, 9, 60, (x, y) => {
        if (x === 111) return 2;
        return bayer(x, y) < clamp(0.46 + (x - 113) * 0.05, 0.25, 0.88) ? 1 : 2;
      });
      // Overhanging arm holding glowing iron lantern
      rect(109, 22, 22, 6, (x, y) => y === 23 ? 2 : 1);
      stroke(118, 36, 125, 28, 1.3, 1);
    }, 2.0, 1);

    // Perspective weathered wooden plank deck + side skirt fascia
    stampLayer(() => {
      fillPoly([[18, 72], [134, 72], [136, 92], [16, 92]], (x, y) => {
        const plankX = (x - 16) % 10;
        const seam = plankX === 0;
        if (seam) return 1;
        if (y === 73 || y === 74) return 2;
        // Side front apron beam below deck lip
        if (y > 84) {
          if (y === 85) return 2;
          return bayer(x, y) < 0.62 ? 1 : 2;
        }
        // Subtle wood plank grain ticks & nail heads
        if (plankX === 2 && (y === 76 || y === 82)) return 1;
        if (plankX === 7 && y === 79) return 1;
        return bayer(x, y) < clamp(0.24 + (y - 72) * 0.02 + (x > 110 ? 0.14 : 0), 0.10, 0.56) ? 1 : 2;
      });
    }, 2.3, 1);

    // Crisp white cylindrical mooring bollard coiled with rope on right edge
    stampLayer(() => {
      oval(98, 86, 5.5, 4.2, (x, y, u, v) => bayer(x, y) < clamp(0.16 + u * 0.30, 0.02, 0.58) ? 1 : 2);
      rect(93, 73, 10, 13, (x, y) => {
        // Coiled rope wrap near base
        if (y > 80) return ((x + y) % 3 === 0) ? 1 : 2;
        return bayer(x, y) < clamp(0.08 + (x - 93) * 0.04, 0.02, 0.45) ? 1 : 2;
      });
      oval(98, 73, 6.2, 3.0, 2);
    }, 1.9, 1);
  }

  function drawLantern(f) {
    const p = (f / 48) * Math.PI * 2;
    const lx = 127 + Math.sin(p) * 1.8;
    const ly = 42;
    const glow = 0.5 + 0.5 * Math.sin(p * 2);

    // Faint glowing halo aura radiating from lantern glass
    const haloR = 12 + glow * 4.5;
    for (let j = -Math.ceil(haloR); j <= Math.ceil(haloR); j++) {
      for (let i = -Math.ceil(haloR); i <= Math.ceil(haloR); i++) {
        const d = Math.hypot(i, j);
        if (d > 6.5 && d <= haloR && ((Math.round(lx + i) + Math.round(ly + j)) & 1) === 0) {
          if (bayer(Math.round(lx + i), Math.round(ly + j)) < 0.25 * (1 - d / haloR) * (0.6 + glow * 0.4)) {
            put(lx + i, ly + j, 2);
          }
        }
      }
    }

    // Hanging chain
    stroke(127, 28, lx, ly - 9, 0.7, 1);

    // Iron-framed glowing glass lantern
    stampLayer(() => {
      // Warm glass pane framing + bright glowing flame core
      rect(lx - 6, ly - 8, 12, 16, (x, y) => {
        const d = Math.hypot(x - lx, (y - ly) * 0.8);
        return d < 4.2 ? 2 : (bayer(x, y) < 0.25 ? 1 : 2);
      });
      // Top cap & bottom base
      rect(lx - 7, ly - 10, 14, 3, 1);
      rect(lx - 6, ly + 7, 12, 3, 1);
      // Corner iron ribs
      stroke(lx - 6, ly - 8, lx - 6, ly + 7, 0.7, 1);
      stroke(lx + 6, ly - 8, lx + 6, ly + 7, 0.7, 1);
      stroke(lx, ly - 8, lx, ly + 7, 0.5, 1);
      // Bright candle core
      oval(lx, ly + 1, 2.2 + glow * 0.6, 3.2 + glow * 0.6, 2);
      if (glow > 0.35) {
        stroke(lx - 8, ly, lx + 8, ly, 0.5, 2);
        stroke(lx, ly - 6, lx, ly + 6, 0.5, 2);
      }
    }, 1.7, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!bakedPier) {
      buf.fill(0);
      buildPierStatic();
      const idxs = [], vals = [];
      for (let i = 0; i < TOTAL; i++) {
        if (buf[i]) {
          idxs.push(i);
          vals.push(buf[i]);
        }
      }
      bakedPier = { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
    }
    buf.fill(0);
    drawLakeWater(f);
    for (let k = 0; k < bakedPier.i.length; k++) buf[bakedPier.i[k]] = bakedPier.v[k];
    drawLantern(f);

    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_wooden_pier_mono;
},
function(){
const bld_park_gazebo_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0, bakedBase = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.0, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function drawStar(cx, cy, arm) {
    const a = Math.round(arm);
    if (a < 2) return;
    stampLayer(() => {
      stroke(cx - a, cy, cx + a, cy, 0.5, 2);
      stroke(cx, cy - a, cx, cy + a, 0.5, 2);
    }, 1.2, 1);
  }

  function buildBase() {
    // Raised hexagonal stone pavilion foundation plinth
    stampLayer(() => {
      rect(24, 125, 108, 12, (x, y) => {
        if (y === 126 || y === 127) return 2;
        if (x % 18 === 0 && y > 127) return 1;
        return bayer(x, y) < clamp(0.28 + (y - 125) * 0.04, 0.2, 0.72) ? 1 : 2;
      });
      // Front center entry step
      rect(60, 129, 36, 9, (x, y) => y === 130 ? 2 : (bayer(x, y) < 0.34 ? 1 : 2));
    }, 2.2, 1);

    // Shadowed pavilion interior backing + curved slatted wooden bench
    stampLayer(() => {
      rect(34, 72, 88, 53, (x, y) => {
        if (y < 79) return bayer(x, y) < 0.74 ? 1 : 2;
        return bayer(x, y) < 0.52 ? 1 : 2;
      });
      // Curved wooden park bench silhouette visible inside
      rect(44, 103, 68, 7, (x, y) => (y === 104 ? 2 : (bayer(x, y) < 0.36 ? 1 : 2)));
      rect(44, 110, 68, 4, (x, y) => bayer(x, y) < 0.62 ? 1 : 2);
      rect(48, 114, 4, 11, 1);
      rect(104, 114, 4, 11, 1);
    }, 1.8, 1);

    // Low white ornamental X-lattice railings on left & right bays
    stampLayer(() => {
      for (const [rx, rw] of [[34, 24], [98, 24]]) {
        rect(rx, 102, rw, 3, 2);
        rect(rx, 121, rw, 3, 2);
        stroke(rx + 2, 105, rx + rw - 2, 121, 1.3, 2);
        stroke(rx + rw - 2, 105, rx + 2, 121, 1.3, 2);
      }
    }, 1.5, 1);

    // 4 crisp slender turned white columns holding roof canopy
    const cols = [32, 60, 96, 124];
    for (const cx of cols) {
      stampLayer(() => {
        rect(cx - 3, 72, 6, 53, (x, y) => {
          return bayer(x, y) < clamp(0.06 + (x - cx + 3) * 0.06, 0, 0.45) ? 1 : 2;
        });
        // Column capital & plinth moldings
        rect(cx - 5, 72, 10, 4, 2);
        rect(cx - 5, 121, 10, 4, 2);
      }, 1.8, 1);
    }

    // Sloped hexagonal green dome roof (shaded in crisp distinct faceted planes!)
    stampLayer(() => {
      const leftFace = [[78, 30], [18, 69], [52, 70]];
      const centerFace = [[78, 30], [52, 70], [104, 70]];
      const rightFace = [[78, 30], [104, 70], [138, 69]];

      fillPoly(leftFace, (x, y) => bayer(x, y) < clamp(0.24 + (y - 30) * 0.005, 0.16, 0.50) ? 1 : 2);
      fillPoly(centerFace, (x, y) => {
        const rib = ((y - 30) % 6 === 0);
        return rib ? 1 : (bayer(x, y) < clamp(0.46 + (y - 30) * 0.004, 0.36, 0.72) ? 1 : 2);
      });
      fillPoly(rightFace, (x, y) => {
        const cross = ((x + y) % 4 === 0) || ((x - y) % 5 === 0);
        return cross ? 1 : (bayer(x, y) < 0.72 ? 1 : 2);
      });

      // Crisp bright white roof ridge ribs
      stroke(78, 30, 52, 70, 1.3, 2);
      stroke(78, 30, 104, 70, 1.3, 2);

      // Decorative scalloped valance eave band
      rect(18, 69, 120, 4, (x, y) => y === 70 ? 2 : 1);
      for (let i = 0; i < 12; i++) {
        oval(24 + i * 9.8, 74, 4.2, 3.2, 2);
      }
    }, 2.4, 1);

    // Ornate roof pinnacle base
    stampLayer(() => {
      oval(78, 29, 6.2, 4.2, 2);
      stroke(78, 27, 78, 17, 1.4, 1);
      oval(78, 18, 3.6, 3.6, 2);
    }, 1.7, 1);
  }

  function drawShrub(cx, by, swayX) {
    stampLayer(() => {
      oval(cx + swayX, by - 9, 14, 11, (x, y, u, v) => {
        const n = hash(x >> 1, y >> 1);
        const lit = clamp(0.16 + (v + 0.8) * 0.34 + (u + 0.4) * 0.28 + (n - 0.5) * 0.25, 0.04, 0.90);
        return bayer(x, y) < lit ? 1 : 2;
      });
      oval(cx - 5 + swayX * 1.2, by - 14, 7, 5.5, (x, y) => bayer(x, y) < 0.14 ? 1 : 2);
      oval(cx + 6 + swayX * 0.8, by - 7, 6.5, 5.5, (x, y) => bayer(x, y) < 0.65 ? 1 : 2);
    }, 1.9, 1);
  }

  function scene(f) {
    const p = (f / 48) * Math.PI * 2;
    const swayL = Math.sin(p) * 1.4;
    const swayR = Math.sin(p - 0.9) * 1.4;

    drawShrub(25, 134, swayL);
    drawShrub(131, 134, swayR);

    // Gleaming star sparkle crowning the gazebo roof finial spire
    const s1 = Math.max(0, Math.sin(p * 2));
    const s2 = Math.max(0, Math.sin(p * 2 + 2.4));
    if (s1 > 0.15) drawStar(78, 17, 4 + 6 * s1);
    if (s2 > 0.25) drawStar(58, 42, 2.5 + 3.5 * s2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!bakedBase) {
      buf.fill(0);
      buildBase();
      const idxs = [], vals = [];
      for (let i = 0; i < TOTAL; i++) {
        if (buf[i]) {
          idxs.push(i);
          vals.push(buf[i]);
        }
      }
      bakedBase = { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
    }
    buf.fill(0);
    for (let k = 0; k < bakedBase.i.length; k++) buf[bakedBase.i[k]] = bakedBase.v[k];
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_park_gazebo_mono;
},
function(){
const bld_greenhouse_small_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0, bakedFrame = null;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.0, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function drawStar(cx, cy, arm) {
    const a = Math.round(arm);
    if (a < 2) return;
    stampLayer(() => {
      stroke(cx - a, cy, cx + a, cy, 0.5, 2);
      stroke(cx, cy - a, cx, cy + a, 0.5, 2);
    }, 1.1, 1);
  }

  function brickBase(x, y) {
    const row = Math.floor(y / 6);
    const ly = y % 6;
    const off = (row & 1) * 7;
    const lx = (x + off) % 14;
    if (ly === 0 || lx === 0) return 1;
    if (ly === 1 && lx > 1 && lx < 13) return 2;
    const sh = hash(Math.floor((x + off) / 14), row);
    return bayer(x, y) < clamp(0.42 + (sh - 0.5) * 0.24 + (x > 102 ? 0.12 : 0), 0.22, 0.80) ? 1 : 2;
  }

  function drawPlants(f) {
    const p = (f / 48) * Math.PI * 2;
    const sway = Math.sin(p) * 1.6;
    const sway2 = Math.sin(p - 1.2) * 1.4;

    // Wooden shelves inside transparent greenhouse (framed neatly across 3 bays: 26-46, 46-66, 66-88)
    rect(26, 86, 62, 3, 1);
    rect(26, 109, 62, 3, 1);

    // Bay 1 top: cute terracotta pot with blooming flower plant (centered at x=36)
    stampLayer(() => {
      fillPoly([[31, 77], [41, 77], [39, 86], [33, 86]], (x, y) => bayer(x, y) < 0.50 ? 1 : 2);
      stroke(36, 77, 36 + sway * 0.8, 66, 1.1, 1);
      oval(32 + sway * 0.4, 72, 4.0, 2.2, 1);
      oval(40 + sway * 0.4, 73, 3.8, 2.2, 1);
      oval(36 + sway * 0.8, 65, 4.2, 4.2, (x, y, u, v) => Math.hypot(u, v) < 0.40 ? 1 : 2);
    }, 1.0, 1);

    // Bay 2 top: leafy potted fern swaying gently (centered at x=56)
    stampLayer(() => {
      fillPoly([[51, 77], [61, 77], [59, 86], [53, 86]], (x, y) => bayer(x, y) < 0.46 ? 1 : 2);
      oval(56 + sway2 * 0.7, 70, 6.8, 5.8, (x, y, u, v) => {
        if (Math.abs(u) < 0.18 && v > -0.6) return 2;
        return bayer(x, y) < clamp(0.42 + v * 0.30, 0.18, 0.84) ? 1 : 2;
      });
    }, 1.0, 1);

    // Bay 3 top: dainty hanging herb sprout (centered at x=77)
    stampLayer(() => {
      fillPoly([[72, 77], [82, 77], [80, 86], [74, 86]], (x, y) => bayer(x, y) < 0.48 ? 1 : 2);
      oval(75 + sway * 0.5, 71, 4.4, 5.4, (x, y, u, v) => Math.abs(u) < 0.18 ? 2 : (bayer(x, y) < 0.52 ? 1 : 2));
      oval(80 + sway2 * 0.5, 72, 4.0, 4.6, (x, y, u, v) => Math.abs(u) < 0.18 ? 2 : (bayer(x, y) < 0.46 ? 1 : 2));
    }, 1.0, 1);

    // Bay 1 bottom: broad tropical leaves (centered at x=36)
    stampLayer(() => {
      fillPoly([[31, 100], [41, 100], [39, 109], [33, 109]], (x, y) => bayer(x, y) < 0.52 ? 1 : 2);
      oval(34 + sway * 0.6, 94, 4.6, 6.2, (x, y, u, v) => Math.abs(u) < 0.22 ? 2 : (bayer(x, y) < 0.54 ? 1 : 2));
      oval(39 + sway2 * 0.5, 96, 4.2, 5.0, (x, y, u, v) => Math.abs(u) < 0.22 ? 2 : (bayer(x, y) < 0.48 ? 1 : 2));
    }, 1.0, 1);

    // Bay 2 bottom: cute potted ribbed cactus (centered at x=56)
    stampLayer(() => {
      fillPoly([[51, 101], [61, 101], [59, 109], [53, 109]], (x, y) => bayer(x, y) < 0.44 ? 1 : 2);
      oval(56, 96, 4.8, 6.0, (x, y) => ((x % 3 === 0) ? 2 : (bayer(x, y) < 0.72 ? 1 : 2)));
    }, 1.0, 1);

    // Bay 3 bottom: little blooming tulip pot (centered at x=77)
    stampLayer(() => {
      fillPoly([[72, 100], [82, 100], [80, 109], [74, 109]], (x, y) => bayer(x, y) < 0.46 ? 1 : 2);
      stroke(77, 100, 77 + sway2 * 0.7, 92, 1.0, 1);
      oval(77 + sway2 * 0.7, 92, 3.8, 3.8, 2);
      oval(77 + sway2 * 0.7, 92, 1.6, 1.6, 1);
    }, 1.0, 1);
  }

  function buildFrame() {
    // Low weathered brick foundation knee wall
    stampLayer(() => {
      rect(22, 112, 68, 22, brickBase);
      // Stone step beneath door on right
      rect(90, 130, 38, 6, (x, y) => y === 131 ? 2 : brickBase(x, y));
      // Ground base plinth lip
      rect(18, 133, 120, 5, (x, y) => y === 134 ? 2 : 1);
    }, 2.4, 1);

    // Right wall side brick return
    stampLayer(() => {
      rect(120, 112, 14, 22, brickBase);
    }, 2.2, 1);

    // Outer white iron greenhouse frame structure
    stampLayer(() => {
      // Sloped arched/gabled glass roof panes base frame
      fillPoly([[18, 61], [50, 27], [106, 27], [138, 61]], 2);
      // Wall frames
      rect(22, 61, 112, 52, 2);
      // Glass front door frame on right
      rect(90, 66, 30, 66, 2);
    }, 2.6, 1);
  }

  function drawGlassAndMullions(f) {
    // Subtle airy tinted glass interior across roof & side panes
    const sheenPos = 10 + ((f % 48) / 48) * 140;

    const glassFill = (x, y) => {
      if (Math.abs((x - y * 0.55) - sheenPos + 55) < 5.5) return 2;
      return bayer(x, y) < 0.08 ? 1 : 2;
    };

    // Roof glass
    fillPoly([[24, 59], [52, 31], [104, 31], [132, 59]], glassFill);
    // Left wall glass background (plants render over this!)
    rect(26, 65, 60, 46, glassFill);
    // Door upper glass
    rect(94, 71, 22, 40, glassFill);
    // Right slender side pane
    rect(123, 65, 7, 46, glassFill);

    // Render swaying potted plants INSIDE transparent left glass pane!
    drawPlants(f);

    // Crisp white iron roof rafters & wall mullions layered cleanly OVER glass & plants
    const drawMullionV = (x, y0, y1) => {
      rect(x - 1, y0, 3, y1 - y0, 2);
      stroke(x - 2, y0, x - 2, y1, 0.5, 1);
      stroke(x + 2, y0, x + 2, y1, 0.5, 1);
    };
    const drawMullionH = (x0, x1, y) => {
      rect(x0, y - 1, x1 - x0, 3, 2);
      stroke(x0, y - 2, x1, y - 2, 0.5, 1);
      stroke(x0, y + 2, x1, y + 2, 0.5, 1);
    };

    // Roof ribs
    for (const [bx, tx] of [[42, 62], [65, 75], [88, 88], [112, 100]]) {
      stroke(tx, 29, bx, 61, 2.2, 1);
      stroke(tx, 29, bx, 61, 1.0, 2);
    }
    // Roof mid transom bar
    drawMullionH(36, 120, 45);
    // Eave ridge bar
    drawMullionH(18, 138, 61);
    // Roof peak ridge cap
    drawMullionH(48, 108, 28);
    // Vertical wall mullions
    drawMullionV(46, 62, 112);
    drawMullionV(66, 62, 112);
    drawMullionV(88, 62, 131);
    drawMullionV(121, 62, 131);
    // Glass door crossbar, wooden lower kick panel & brass knob
    rect(93, 111, 24, 19, (x, y) => {
      if (y === 112) return 2;
      return bayer(x, y) < 0.36 ? 1 : 2;
    });
    drawMullionH(91, 119, 90);
    oval(96, 105, 1.8, 1.8, 1);
  }

  function scene(f) {
    drawGlassAndMullions(f);
    // Crisp glass corner twinkle sparkles
    const p = (f / 48) * Math.PI * 2;
    const s1 = Math.max(0, Math.sin(p * 2));
    const s2 = Math.max(0, Math.sin(p * 2 + 2.3));
    if (s1 > 0.2) drawStar(48, 39, 3 + 4.5 * s1);
    if (s2 > 0.2) drawStar(112, 76, 2.5 + 4 * s2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    if (!bakedFrame) {
      buf.fill(0);
      buildFrame();
      const idxs = [], vals = [];
      for (let i = 0; i < TOTAL; i++) {
        if (buf[i]) {
          idxs.push(i);
          vals.push(buf[i]);
        }
      }
      bakedFrame = { i: Int32Array.from(idxs), v: Uint8Array.from(vals) };
    }
    buf.fill(0);
    for (let k = 0; k < bakedFrame.i.length; k++) buf[bakedFrame.i[k]] = bakedFrame.v[k];
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_greenhouse_small_mono;
},
function(){
const veh_blue_compact_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.2, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function drawWheel(cx, cy, r, spin) {
    // Bold rubber tire with rotating tread ticks & bright 5-spoke alloy rim
    stampLayer(() => {
      oval(cx, cy, r, r, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        if (d > r - 1.5) {
          return Math.sin(ang * 12 + spin * 2) > 0.4 ? 1 : 1;
        }
        // Dark rubber sidewall with crisp tread groove gleam
        if (d > r * 0.60) {
          if (Math.sin(ang * 10 + spin) > 0.86 && d > r * 0.78) return 2;
          return 1;
        }
        // Bright alloy wheel hub dish
        if (d > r * 0.53) return 1;
        if (d < r * 0.16) return 1;
        // 5 rotating radial spokes separated by dark cutouts
        const spoke = Math.cos((ang + spin) * 5);
        return spoke > 0.08 ? 2 : 1;
      });
    }, 2.0, 1);
  }

  function drawExhaust(f) {
    // Cheerful popping ink-outlined white puffs drifting right behind tailpipe
    for (let i = 0; i < 3; i++) {
      const life = ((f / 48) * 2 + i / 3) % 1;
      const px = 128 + life * 16;
      const py = 109 - life * 14 + Math.sin(life * 5) * 1.6;
      const rad = Math.sin(life * Math.PI) * 5.2 + 1.8;
      if (px < 145 && rad > 2.2) {
        stampLayer(() => {
          oval(px, py, rad, rad * 0.85, (x, y, u, v) => bayer(x, y) < (v > 0.35 ? 0.25 : 0.04) ? 1 : 2);
        }, 1.4, 1);
      }
    }
  }

  function drawBody(by, antSway) {
    // Tiny stubby roof antenna swaying as compact car zips along
    stroke(102, 52 + by, 108 + antSway, 38 + by, 1.1, 1);
    oval(108 + antSway, 38 + by, 1.8, 1.8, 1);

    // Cute rounded compact hatchback body silhouette facing left
    stampLayer(() => {
      // Lower body chassis hull
      const bodyPts = [
        [20, 99 + by],
        [20, 86 + by],
        [28, 76 + by],
        [46, 72 + by],
        [62, 52 + by],
        [108, 52 + by],
        [123, 73 + by],
        [128, 88 + by],
        [127, 104 + by],
        [23, 104 + by]
      ];
      fillPoly(bodyPts, (x, y) => {
        // Glossy crisp white roofline & hood reflection highlight
        if (y >= 53 + by && y <= 56 + by && x > 62 && x < 107) return 2;
        if (y >= 74 + by && y <= 78 + by && x > 26 && x < 48) return 2;
        // Bold comic diagonal sheen stripe across car door panel
        const diag = Math.abs((x - 74) + (y - (78 + by)) * 0.65);
        if (diag < 3.0 && y > 74 + by && y < 96 + by) return 2;
        // Lower skirt shadow band darkening toward undercarriage
        const vShade = clamp((y - (52 + by)) / 52, 0, 1);
        const dens = clamp(0.24 + vShade * 0.48 + (x > 110 ? 0.16 : 0), 0.18, 0.88);
        return bayer(x, y) < dens ? 1 : 2;
      });
      // Rounded roof plump dome arc
      oval(85, 56 + by, 24, 7, (x, y) => y < 54 + by ? 2 : (bayer(x, y) < 0.24 ? 1 : 2));
      // Rounded nose hood curve
      oval(30, 88 + by, 13, 14, (x, y, u, v) => {
        if (u < -0.25 && v < -0.25) return 2;
        return bayer(x, y) < clamp(0.28 + v * 0.34, 0.16, 0.82) ? 1 : 2;
      });
      // Side crease accent line
      stroke(32, 86 + by, 124, 86 + by, 0.7, 2);
      stroke(32, 88 + by, 124, 88 + by, 0.7, 1);
      // Side door panel seam & cute door handle
      stroke(78, 56 + by, 78, 102 + by, 0.6, 1);
      rect(85, 80 + by, 7, 3, 2);
    }, 2.6, 1);

    // Side arched greenhouse windows with crisp diagonal reflection streaks
    stampLayer(() => {
      fillPoly([[50, 74 + by], [64, 57 + by], [78, 57 + by], [78, 74 + by]], (x, y) => {
        if (Math.abs((x - 54) + (y - (58 + by)) * 0.9 - 14) < 2.2) return 2;
        return bayer(x, y) < 0.14 ? 1 : 2;
      });
      fillPoly([[82, 57 + by], [104, 57 + by], [116, 74 + by], [82, 74 + by]], (x, y) => {
        if (Math.abs((x - 86) + (y - (58 + by)) * 0.9 - 12) < 2.2) return 2;
        return bayer(x, y) < 0.16 ? 1 : 2;
      });
    }, 1.8, 1);

    // Cute side-view mirror dot
    stampLayer(() => {
      oval(55, 75 + by, 4.2, 3.0, 2);
    }, 1.5, 1);

    // Wheel well dark recessed arches cradling both tires
    oval(43, 104 + by, 18.5, 16, 1);
    oval(105, 104 + by, 18.5, 16, 1);

    // Cute gleaming front headlight & smiling bumper grille
    stampLayer(() => {
      oval(21, 86 + by, 4.5, 5.8, 2);
    }, 1.6, 1);
    rect(16, 98 + by, 10, 5, (x, y) => y === 99 + by ? 2 : 1);
    // Tail lamp on rear edge
    rect(122, 85 + by, 5, 8, (x, y) => (y % 2 === 0 ? 1 : 2));
    // Rear chrome exhaust pipe stub
    rect(122, 104 + by, 8, 4, (x, y) => y === 105 + by ? 2 : 1);
  }

  function scene(f) {
    const p = (f / 48) * Math.PI * 2;
    const bounce = Math.round(Math.sin(p * 4) * 2.2);
    const spin = -p * 2; // smooth continuous counter-clockwise rolling forward (facing left!)

    // Drifting cheerful exhaust puffs behind car
    drawExhaust(f);

    // Crisp ground shadow dashes zooming past beneath tires
    for (let i = 0; i < 4; i++) {
      const gx = 20 + ((i * 30 + (f * 3.5)) % 112);
      stroke(gx, 127, gx + 10, 127, 0.7, 1);
    }

    // Main car body bouncing cheerfully on suspension
    drawBody(bounce, Math.sin(p * 2) * 3.0);

    // Two rotating alloy wheels planted solidly at y=108
    drawWheel(43, 108, 16.5, spin);
    drawWheel(105, 108, 16.5, spin);

    // Small twinkling headlight spark beam pulsing ahead
    if (Math.sin(p * 4) > 0.25) {
      stroke(14, 86 + bounce, 18, 86 + bounce, 0.5, 1);
      stroke(16, 80 + bounce, 18, 82 + bounce, 0.5, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_blue_compact_mono;
},
function(){
const veh_pickup_truck_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.2, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function drawCrate(x0, y0, w, h) {
    // Sturdy slatted wooden cargo crate with diagonal X-brace board
    stampLayer(() => {
      rect(x0, y0, w, h, (x, y) => {
        // Wooden frame border
        if (x < x0 + 3 || x >= x0 + w - 3 || y < y0 + 3 || y >= y0 + h - 3) {
          return y === y0 + 1 ? 2 : (bayer(x, y) < 0.36 ? 1 : 2);
        }
        // Horizontal wood slat seams
        if ((y - y0) % 5 === 0) return 1;
        return bayer(x, y) < 0.44 ? 1 : 2;
      });
      // Diagonal brace board
      stroke(x0 + 3, y0 + 3, x0 + w - 4, y0 + h - 4, 1.3, 2);
      stroke(x0 + 3, y0 + 4, x0 + w - 4, y0 + h - 3, 0.7, 1);
    }, 1.9, 1);
  }

  function drawOffroadWheel(cx, cy, r, spin) {
    stampLayer(() => {
      oval(cx, cy, r, r, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        // Thick chunky rugged off-road tire lugs around edge
        if (d > r * 0.56) {
          if (Math.sin(ang * 10 + spin) > 0.75 && d > r * 0.78) return 2;
          return 1;
        }
        // Bright steel hub rim + 6 rotating lug dots
        if (d > r * 0.46) return 1;
        if (d < r * 0.16) return 1;
        const spoke = Math.cos((ang + spin) * 6);
        return spoke > 0.25 ? 2 : (d < r * 0.32 ? 2 : 1);
      });
    }, 2.1, 1);
  }

  function drawExhaust(f) {
    for (let i = 0; i < 3; i++) {
      const life = ((f / 48) * 2 + i / 3) % 1;
      const px = 132 + life * 12;
      const py = 109 - life * 13 + Math.sin(life * 5) * 1.4;
      const rad = Math.sin(life * Math.PI) * 4.8 + 1.8;
      if (px < 145 && rad > 2.2) {
        stampLayer(() => {
          oval(px, py, rad, rad * 0.85, (x, y, u, v) => bayer(x, y) < (v > 0.35 ? 0.26 : 0.05) ? 1 : 2);
        }, 1.4, 1);
      }
    }
  }

  function scene(f) {
    const p = (f / 48) * Math.PI * 2;
    const by = Math.round(Math.sin(p * 4) * 2.0);
    const crateJiggle = Math.round(Math.sin(p * 4 - 0.8) * 2.3);
    const spin = -p * 2;

    drawExhaust(f);

    // Crisp ground speed ticks scrolling past
    for (let i = 0; i < 4; i++) {
      const gx = 18 + ((i * 30 + (f * 3.5)) % 114);
      stroke(gx, 129, gx + 10, 129, 0.7, 1);
    }

    // Slatted wooden cargo crates stacked inside rear pickup flatbed
    drawCrate(89, 55 + crateJiggle, 22, 23);
    drawCrate(107, 61 + crateJiggle, 21, 18);

    // Sturdy rugged green pickup truck body (rich engraved mid-dark halftone)
    stampLayer(() => {
      // Cab roof & back wall + flat cargo bed + boxy hood
      fillPoly([[46, 72 + by], [54, 46 + by], [87, 46 + by], [87, 74 + by]], (x, y) => {
        if (y < 49 + by) return 2;
        return bayer(x, y) < clamp(0.46 + (x - 46) * 0.005, 0.38, 0.78) ? 1 : 2;
      });
      rect(18, 72 + by, 113, 33, (x, y) => {
        // Crisp bright sunlit hood & bed rail highlight
        if (y === 73 + by || y === 74 + by) return 2;
        // Bold side body crease line
        if (y === 89 + by) return 2;
        if (y === 90 + by) return 1;
        // Deep lower rocker shadow
        const vShade = clamp((y - (72 + by)) / 33, 0, 1);
        return bayer(x, y) < clamp(0.38 + vShade * 0.42 + (x > 112 ? 0.12 : 0), 0.30, 0.88) ? 1 : 2;
      });
      // Cab door vertical seam & handle
      stroke(50, 74 + by, 50, 102 + by, 0.6, 1);
      stroke(83, 49 + by, 83, 102 + by, 0.6, 1);
      rect(73, 81 + by, 6, 3, 2);
      // Side running board step bar
      rect(57, 104 + by, 30, 4, (x, y) => y === 105 + by ? 2 : 1);
    }, 2.6, 1);

    // Bright angled cab side glass & windshield corner
    stampLayer(() => {
      fillPoly([[53, 71 + by], [59, 51 + by], [81, 51 + by], [81, 71 + by]], (x, y) => {
        if (Math.abs((x - 58) + (y - (52 + by)) * 0.9 - 13) < 2.3) return 2;
        return bayer(x, y) < 0.14 ? 1 : 2;
      });
    }, 1.8, 1);

    // Side mirror
    rect(48, 66 + by, 4, 7, 1);

    // Wheel arch dark recessed flares
    oval(40, 105 + by, 20.5, 17, 1);
    oval(107, 105 + by, 20.5, 17, 1);

    // Bold square chrome front bumper, grille & headlight
    rect(15, 96 + by, 9, 7, (x, y) => y === 97 + by ? 2 : 1);
    stampLayer(() => rect(18, 79 + by, 6, 9, 2), 1.5, 1);
    // Rear tail light & exhaust tailpipe
    rect(127, 81 + by, 4, 9, (x, y) => (y % 2 === 0 ? 1 : 2));
    rect(126, 104 + by, 8, 4, (x, y) => y === 105 + by ? 2 : 1);

    // Heavy rugged spinning off-road tires planted along bottom
    drawOffroadWheel(40, 108, 18.2, spin);
    drawOffroadWheel(107, 108, 18.2, spin);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_pickup_truck_mono;
},
function(){
const veh_scooter_mint_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 2.1, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function drawScooterWheel(cx, cy, r, spin) {
    stampLayer(() => {
      oval(cx, cy, r, r, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        if (d > r * 0.56) return 1;
        if (d > r * 0.44) return 2;
        if (d < r * 0.16) return 1;
        return Math.cos((ang + spin) * 4) > 0.05 ? 2 : 1;
      });
    }, 1.9, 1);
  }

  function drawExhaust(f) {
    for (let i = 0; i < 3; i++) {
      const life = ((f / 48) * 2.5 + i / 3) % 1;
      const px = 126 + life * 16;
      const py = 109 - life * 13 + Math.sin(life * 6) * 1.4;
      const rad = Math.sin(life * Math.PI) * 4.5 + 1.6;
      if (px < 145 && rad > 2.0) {
        stampLayer(() => {
          oval(px, py, rad, rad * 0.85, (x, y, u, v) => bayer(x, y) < (v > 0.35 ? 0.24 : 0.04) ? 1 : 2);
        }, 1.3, 1);
      }
    }
  }

  function scene(f) {
    const p = (f / 48) * Math.PI * 2;
    const by = Math.round(Math.sin(p * 6) * 1.8); // cheerful puttering buzz bounce!
    const vib = Math.sin(p * 6) * 1.4;
    const spin = -p * 2;

    drawExhaust(f);

    // Crisp zooming road shadow ticks
    for (let i = 0; i < 4; i++) {
      const gx = 20 + ((i * 28 + (f * 3.5)) % 112);
      stroke(gx, 130, gx + 9, 130, 0.7, 1);
    }

    // Two small chunky retro scooter tires
    drawScooterWheel(39, 112, 16, spin);
    drawScooterWheel(106, 112, 16, spin);

    // Chrome side exhaust muffler pipe behind rear tire
    stampLayer(() => {
      fillPoly([[98, 108 + by], [124, 103 + by], [125, 109 + by], [98, 112 + by]], (x, y) => {
        return y < 107 + by ? 2 : (bayer(x, y) < 0.65 ? 1 : 2);
      });
    }, 1.7, 1);

    // Airy mint-green retro scooter body panels (delicate light Bayer halftone!)
    stampLayer(() => {
      // Curved front mudguard hugging front wheel
      oval(39, 101 + by, 18, 9, (x, y, u, v) => {
        if (y > 103 + by) return 0;
        return bayer(x, y) < clamp(0.14 + v * 0.30, 0.02, 0.50) ? 1 : 2;
      });
      // Swept curved front leg-shield apron
      fillPoly([
        [34, 62 + by],
        [49, 54 + by],
        [56, 56 + by],
        [52, 92 + by],
        [61, 103 + by],
        [36, 103 + by],
        [30, 84 + by]
      ], (x, y) => {
        // Glossy white edge highlight down front apron curve
        if (x < 36 && y > 68 + by) return 2;
        return bayer(x, y) < clamp(0.16 + (x - 32) * 0.008 + (y - (56 + by)) * 0.004, 0.06, 0.48) ? 1 : 2;
      });
      // Flat low step-through footboard deck
      rect(52, 98 + by, 34, 8, (x, y) => {
        if (y === 99 + by) return 2;
        return bayer(x, y) < 0.42 ? 1 : 2;
      });
      // Plump smooth rounded rear engine cowl shell
      oval(101, 91 + by, 23, 16, (x, y, u, v) => {
        if (y > 103 + by && x > 92 && x < 120) return 0;
        if (v < -0.45 && u < 0.35) return 2;
        return bayer(x, y) < clamp(0.14 + v * 0.28 + u * 0.22, 0.04, 0.52) ? 1 : 2;
      });
      // Little chrome body trim strip
      stroke(84, 92 + by, 118, 92 + by, 0.9, 2);
      stroke(84, 94 + by, 118, 94 + by, 0.6, 1);
      // Rear vertical fender lip & tail lamp
      rect(120, 81 + by, 5, 8, (x, y) => (y % 2 === 0 ? 1 : 2));
    }, 2.4, 1);

    // Tall steering column & swept vintage handlebar cowl
    stampLayer(() => {
      fillPoly([[46, 56 + by], [50, 38 + by], [58, 38 + by], [56, 56 + by]], (x, y) => {
        return bayer(x, y) < 0.22 ? 1 : 2;
      });
      // Handlebar grip bar
      stroke(44, 42 + by, 63, 44 + by, 2.8, 1);
      stroke(46, 41 + by, 56, 42 + by, 1.0, 2);
    }, 1.9, 1);

    // Cute retro oval chrome side-view mirror on stalk vibrating playfully!
    stroke(55, 41 + by, 62 + vib, 29 + by, 1.1, 1);
    stampLayer(() => {
      oval(63 + vib, 27 + by, 6.2, 4.4, (x, y, u, v) => {
        if (Math.abs(u + v * 0.6) < 0.35) return 2;
        return bayer(x, y) < 0.22 ? 1 : 2;
      });
    }, 1.7, 1);

    // Vintage round headlamp glowing on front handlebar stem
    stampLayer(() => {
      oval(38, 48 + by, 6.8, 7.6, (x, y, u, v) => {
        if (u < 0.0) return 2;
        return bayer(x, y) < 0.28 ? 1 : 2;
      });
    }, 1.8, 1);

    // Plush cream/paper-white quilted saddle seat with tucked stitch lines
    stampLayer(() => {
      oval(96, 72 + by, 21, 7.8, (x, y, u, v) => {
        if (v > 0.45) return bayer(x, y) < 0.45 ? 1 : 2;
        if (Math.abs(x - 90) < 0.8 || Math.abs(x - 102) < 0.8) return 1;
        return 2;
      });
    }, 2.1, 1);

    // Tiny pulsing headlight beam sparkle ticks
    if (Math.sin(p * 4) > 0.15) {
      stroke(21, 48 + by, 28, 48 + by, 0.5, 1);
      stroke(23, 41 + by, 29, 44 + by, 0.5, 1);
      stroke(23, 55 + by, 29, 52 + by, 0.5, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_scooter_mint_mono;
},
function(){
const veh_city_bicycle_mono = (() => {
  const D = 156;
  const TOTAL = D * D;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = D;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(D, D);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);
  const discs = {};
  let dst = buf, xMin = D, yMin = D, xMax = 0, yMax = 0;

  const bayer = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const disc = (r) => {
    const k = Math.round(r * 4);
    if (discs[k]) return discs[k];
    const pts = [], n = Math.ceil(r);
    for (let j = -n; j <= n; j++) {
      for (let i = -n; i <= n; i++) {
        if (i * i + j * j <= r * r + 0.25) pts.push([i, j]);
      }
    }
    return (discs[k] = pts);
  };

  function put(x, y, c) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || yi < 3 || xi > D - 4 || yi > D - 4 || !c) return;
    dst[yi * D + xi] = c;
    if (dst === tmp) {
      if (xi < xMin) xMin = xi;
      if (xi > xMax) xMax = xi;
      if (yi < yMin) yMin = yi;
      if (yi > yMax) yMax = yi;
    }
  }

  function rect(x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }

  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function fillPoly(pts, fn) {
    let lo = D, hi = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][1] < lo) lo = pts[i][1];
      if (pts[i][1] > hi) hi = pts[i][1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k]); x <= Math.round(xs[k + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function stroke(x0, y0, x1, y1, r, c) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const offs = r <= 0.6 ? [[0, 0]] : disc(r);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = Math.round(x0 + (x1 - x0) * t);
      const cy = Math.round(y0 + (y1 - y0) * t);
      for (let k = 0; k < offs.length; k++) put(cx + offs[k][0], cy + offs[k][1], c);
    }
  }

  function stampLayer(drawFn, edgeW = 1.6, edgeCol = 1) {
    xMin = yMin = D;
    xMax = yMax = 0;
    dst = tmp;
    drawFn();
    dst = buf;
    if (xMax < xMin) return;
    const offs = edgeW > 0 ? disc(edgeW) : [];
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!tmp[i]) continue;
        if (edgeW > 0 && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - D] || !tmp[i + D])) {
          for (let k = 0; k < offs.length; k++) {
            const nx = x + offs[k][0], ny = y + offs[k][1];
            if (nx >= 3 && ny >= 3 && nx <= D - 4 && ny <= D - 4 && !tmp[ny * D + nx]) {
              buf[ny * D + nx] = edgeCol;
            }
          }
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      const row = y * D;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
          tmp[i] = 0;
        }
      }
    }
  }

  function drawSpokedWheel(cx, cy, rOuter, spin) {
    // Rotating slender wire spokes inside open negative space
    for (let i = 0; i < 8; i++) {
      const a = spin + (i * Math.PI) / 4;
      stroke(cx, cy, cx + Math.cos(a) * (rOuter - 3), cy + Math.sin(a) * (rOuter - 3), 0.6, 1);
    }
    // Thin black rubber tire ring + crisp bright white inner wheel rim
    for (let y = Math.floor(cy - rOuter - 2); y <= Math.ceil(cy + rOuter + 2); y++) {
      for (let x = Math.floor(cx - rOuter - 2); x <= Math.ceil(cx + rOuter + 2); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= rOuter && d >= rOuter - 4.0) {
          put(x, y, 1);
        } else if (d < rOuter - 4.0 && d >= rOuter - 6.0) {
          put(x, y, 2);
        } else if (d < rOuter - 6.0 && d >= rOuter - 7.1) {
          put(x, y, 1);
        }
      }
    }
    // Center axle hub dot
    oval(cx, cy, 4.2, 4.2, 2);
    oval(cx, cy, 2.0, 2.0, 1);
  }

  function drawFender(cx, cy, r, a0, a1) {
    // Crisp curved chrome mudguard fender arc hugging wheel top
    stampLayer(() => {
      for (let a = a0; a <= a1; a += 0.04) {
        const fx = cx + Math.cos(a) * r;
        const fy = cy + Math.sin(a) * r;
        stroke(fx, fy, fx, fy + 1, 1.5, 2);
      }
    }, 1.3, 1);
  }

  function drawTube(x0, y0, x1, y1, r) {
    // Bright sunlit tubular bicycle frame (evoking cheerful pastel yellow!)
    stampLayer(() => {
      stroke(x0, y0, x1, y1, r, 2);
    }, 1.4, 1);
  }

  function scene(f) {
    const p = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(p * 4) * 1.4);
    const spin = -p * 2; // smooth 2 full rotations facing left!

    const fx = 42, fy = 104, rx = 114, ry = 104;

    // Ground motion speed ticks beneath spinning tires
    for (let i = 0; i < 4; i++) {
      const gx = 18 + ((i * 29 + (f * 3.5)) % 114);
      stroke(gx, 132, gx + 10, 132, 0.7, 1);
    }

    // Two breezy trailing wind lines behind luggage rack
    const wShift = (f * 2.5) % 14;
    stroke(131 + (wShift > 7 ? 3 : 0), 58 + bob, 141, 58 + bob, 0.6, 1);
    stroke(129, 68 + bob, 140 - (wShift > 7 ? 3 : 0), 68 + bob, 0.6, 1);

    // Front & rear large thin spoked wheels
    drawSpokedWheel(fx, fy, 24.5, spin);
    drawSpokedWheel(rx, ry, 24.5, spin);

    // Curved silver fenders hugging top arc of both tires
    drawFender(fx, fy, 27, -2.5, -0.3);
    drawFender(rx, ry, 27, -2.85, -0.6);

    // Rear chrome luggage rack & fender stay struts
    stampLayer(() => {
      stroke(98, 72 + bob, 134, 72 + bob, 1.5, 2);
      stroke(102, 73 + bob, rx, ry, 0.9, 1);
      stroke(128, 73 + bob, rx + 2, ry - 4, 0.9, 1);
    }, 1.0, 1);

    // Rear frame triangles & classic step-through curved loop frame
    const crankX = 83, crankY = 103 + bob;
    drawTube(rx, ry, crankX, crankY, 1.6); // chainstay
    drawTube(rx, ry, 92, 69 + bob, 1.6); // seatstay
    drawTube(92, 69 + bob, crankX, crankY, 2.0); // seat tube
    // Curved swept mamachari loop down-tube connecting head-tube to crank
    drawTube(52, 57 + bob, 59, 86 + bob, 2.0);
    drawTube(59, 86 + bob, crankX, crankY, 2.0);
    // Front fork down to front axle
    drawTube(52, 57 + bob, fx, fy, 1.8);
    // Lower reinforcement bar on step-through frame
    drawTube(55, 76 + bob, 88, 76 + bob, 1.4);

    // Chain guard housing protecting rear chain
    stampLayer(() => {
      fillPoly([[80, 99 + bob], [114, 100 + bob], [114, 108 + bob], [80, 110 + bob]], (x, y) => {
        if (y === 101 + bob) return 2;
        return bayer(x, y) < 0.22 ? 1 : 2;
      });
    }, 1.5, 1);

    // Seatpost & padded dark brown/ink curved bicycle saddle
    stroke(92, 69 + bob, 94, 54 + bob, 1.5, 1);
    stampLayer(() => {
      oval(94, 54 + bob, 11.5, 4.8, (x, y, u, v) => {
        if (v < -0.35 && u < 0.4) return 2;
        return bayer(x, y) < 0.68 ? 1 : 2;
      });
    }, 1.8, 1);

    // Tall swept chrome handlebars + black grips + tiny gleaming handlebar bell
    stroke(52, 57 + bob, 50, 41 + bob, 1.7, 1);
    stroke(50, 41 + bob, 64, 38 + bob, 1.9, 1);
    stroke(61, 38 + bob, 70, 39 + bob, 2.5, 1); // grip
    stampLayer(() => oval(56, 36 + bob, 3.2, 2.8, 2), 1.3, 1); // bell

    // Classic front dynamo headlamp below basket
    stampLayer(() => {
      oval(33, 73 + bob, 4.2, 4.2, 2);
    }, 1.4, 1);

    // Woven cross-wire lattice front basket mounted to stem
    stampLayer(() => {
      fillPoly([[19, 46 + bob], [46, 46 + bob], [43, 68 + bob], [22, 68 + bob]], (x, y) => {
        // Open wire mesh lattice grid (transparent-feel crisp white/ink!)
        const gx = (x - 19) % 5 === 0;
        const gy = (y - (46 + bob)) % 5 === 0;
        return (gx || gy) ? 1 : 2;
      });
      stroke(46, 46 + bob, 52, 57 + bob, 0.9, 1);
    }, 1.8, 1);

    // Rotating front/back pedal crank arms + flat horizontal pedals!
    for (let side = 0; side < 2; side++) {
      const ca = -p * 2 + side * Math.PI;
      const px = crankX + Math.cos(ca) * 11.5;
      const py = crankY + Math.sin(ca) * 11.5;
      stroke(crankX, crankY, px, py, 1.3, side === 0 ? 1 : 1);
      rect(px - 4.5, py - 1.5, 9, 3, (x, y) => y === Math.round(py - 1) ? 2 : 1);
    }
    oval(crankX, crankY, 5.2, 5.2, (x, y) => bayer(x, y) < 0.25 ? 1 : 2);
    oval(crankX, crankY, 2.0, 2.0, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    scene(f);
    for (let i = 0; i < TOTAL; i++) {
      out[i] = buf[i] === 1 ? INK : buf[i] === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return veh_city_bicycle_mono;
}
]);
