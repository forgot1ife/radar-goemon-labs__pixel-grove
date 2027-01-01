window.pixelBatch("9031-mono",[
function(){
const street_ticket_machine_mono = (() => {
  // 駅の券売機　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function rect(arr, x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function roundBox(arr, x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) put(arr, x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  const machineBase = new Uint8Array(TOTAL);
  {
    buf.fill(0);
    commitLayer(g => {
      // right chamfered depth side wall
      poly(g, [[107, 17], [123, 24], [123, 130], [107, 137]], (x, y) => {
        if (y < 39) return hatch(x, y, 3, 1, 1);
        if (y > 122) return 1;
        return hatch(x, y, 3, 2, 1);
      });
      // top bevel cap
      poly(g, [[37, 17], [107, 17], [123, 24], [50, 24]], 2);

      // dark metallic pedestal base kickplate
      rect(g, 37, 126, 72, 11, (x, y) => {
        if (y <= 128) return tone(x, y, 0.55);
        return 1;
      });

      // main slim silver front cabinet chassis
      roundBox(g, 35, 17, 74, 112, 5, (x, y) => {
        if (y < 38) {
          // header canopy in mid halftone
          if (y <= 21) return 2;
          if (y >= 34) return 1;
          return tone(x, y, 0.62);
        }
        if (x <= 37) return 2;
        if (x >= 105) return hatch(x, y, 3, 1, 1);
        if (y <= 40) return 1;
        return tone(x, y, x < 64 ? 0.9 : 0.78);
      });

      // side vertical accent trim stripes
      rect(g, 35, 39, 5, 86, (x) => x <= 36 ? 2 : 1);
      rect(g, 105, 39, 4, 86, 1);

      // recessed top header indicator frame (zero text)
      rect(g, 44, 24, 46, 8, 1);

      // mid console divider line
      rect(g, 42, 84, 60, 2, 1);
      // left coin slot bezel
      rect(g, 46, 89, 12, 14, (x, y) => x < 50 ? 2 : hatch(x, y, 3, 1, 0));
      rect(g, 51, 91, 3, 10, 1);
      // bill acceptor slot
      rect(g, 62, 89, 16, 7, 1);
      rect(g, 64, 92, 12, 2, (x, y) => tone(x, y, 0.72));
      // recessed divider above ticket chute
      rect(g, 42, 105, 60, 2, 1);
      // lower dark ticket dispenser chute
      roundBox(g, 46, 110, 50, 13, 3, 1);
      rect(g, 48, 121, 46, 2, 2); // shiny tray lip rim
    }, 3);
    machineBase.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const glow = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    const pop = Math.round(Math.sin(f * Math.PI / 12) * 5.0);
    buf.set(machineBase);

    // Glowing top header status bar & small indicator LED
    rect(buf, 46, 26, 42, 4, glow > 0.45 ? 2 : (x, y) => tone(x, y, 0.6));
    rect(buf, 94, 24, 7, 7, glow > 0.55 ? 2 : 1);

    // Glowing touchscreen display bezel & clean graphic UI tiles (zero text!)
    roundBox(buf, 43, 42, 57, 39, 4, 1);
    roundBox(buf, 46, 45, 51, 33, 2, (x, y) => tone(x, y, glow > 0.55 ? 0.45 : 0.25));

    // UI button tiles inside screen
    roundBox(buf, 48, 47, 23, 9, 1, 2);
    roundBox(buf, 74, 47, 21, 9, 1, (x, y) => tone(x, y, 0.85));
    roundBox(buf, 48, 59, 14, 9, 1, (x, y) => hatch(x, y, 3, 1, 1));
    roundBox(buf, 65, 59, 14, 9, 1, (x, y) => tone(x, y, 0.72));
    roundBox(buf, 82, 59, 13, 9, 1, 2);
    roundBox(buf, 48, 70, 47, 6, 1, glow > 0.5 ? 2 : (x, y) => tone(x, y, 0.75));

    // Diagonal glass sheen sweeping across touchscreen
    const sw = (f % 48) * 2.5 - 18;
    for (let y = 45; y <= 77; y++) {
      const sx = Math.round(46 + sw - (y - 45) * 0.6);
      for (let d = 0; d < 5; d++) {
        const px = sx + d;
        if (px >= 46 && px <= 96) buf[y * N + px] = 2;
      }
    }

    // Glowing IC card reader pad on mid-right console
    roundBox(buf, 82, 89, 16, 13, 2, 1);
    rect(buf, 84, 91, 12, 9, glow > 0.45 ? 2 : (x, y) => tone(x, y, 0.55));
    if (glow > 0.45) rect(buf, 87, 94, 6, 3, 1);

    // Cute punched paper ticket popping cheerfully up & down out of dispenser slot!
    commitLayer(g => {
      const tx = 59, ty = 105 - pop;
      const th = 16 + pop;
      for (let j = 0; j < th; j++) {
        const py = ty + j;
        if (py > 120) continue;
        for (let i = 0; i < 25; i++) {
          // classic side semicircular punch notches
          if ((i <= 1 || i >= 23) && j >= 6 && j <= 9) continue;
          let c = 2;
          if (j >= 2 && j <= 5) c = tone(tx + i, py, 0.45); // dark header stripe
          else if (j >= 10 && j <= 11 && i >= 4 && i <= 20) c = 1; // printed bar
          else if (i >= 23) c = tone(tx + i, py, 0.65);
          put(g, tx + i, py, c);
        }
      }
    }, 2);

    // Re-draw chute bottom rim over lower edge of ticket so it sits snugly inside slot
    rect(buf, 48, 121, 46, 2, 2);

    // Cheerful star sparkles at peak ticket bounce & touchscreen
    if (f >= 3 && f <= 11) {
      const r = [2, 3, 5, 6, 5, 3, 2, 0, 0][f - 3];
      if (r >= 2) spark(90, 102, r);
    }
    if (f >= 27 && f <= 35) {
      const r = [2, 3, 4, 4, 3, 2, 0, 0, 0][f - 27];
      if (r >= 2) spark(51, 50, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_ticket_machine_mono;
},
function(){
const street_park_bench_mono = (() => {
  // 公園のベンチ　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  const DISC_OFF = {};
  function getOff(r) {
    if (DISC_OFF[r]) return DISC_OFF[r];
    const o = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if ((dx || dy) && dx * dx + dy * dy <= r * r + 1) o.push(dy * N + dx);
    }
    return (DISC_OFF[r] = o);
  }
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) {
      arr[iy * N + ix] = v;
      if (ix < bx0) bx0 = ix;
      if (ix > bx1) bx1 = ix;
      if (iy < by0) by0 = iy;
      if (iy > by1) by1 = iy;
    }
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function seg(arr, x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      disc(arr, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, (x, y, dx, dy) => typeof fn === "function" ? fn(x, y, t, dx, dy) : fn);
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn(tmp);
    if (bx1 < bx0) return;
    const e = edgePx === undefined ? 2 : edgePx;
    const off = e > 0 ? getOff(e) : null;
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const val = tmp[i];
        if (!val) continue;
        buf[i] = val;
        if (off && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - N] || !tmp[i + N])) {
          for (let k = 0; k < off.length; k++) {
            const ni = i + off[k];
            if (!tmp[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Swaying dappled sunlight and soft leaf shade across wooden planks
  function dappled(x, y, f) {
    const ph = f * Math.PI / 24;
    const dx1 = (x - (50 + Math.sin(ph) * 9)) / 20;
    const dy1 = (y - (74 + Math.cos(ph) * 4)) / 13;
    const d1 = dx1 * dx1 + dy1 * dy1;
    const dx2 = (x - (102 + Math.sin(ph + 1.8) * 10)) / 22;
    const dy2 = (y - (88 + Math.sin(ph * 2) * 3)) / 12;
    const d2 = dx2 * dx2 + dy2 * dy2;
    const dx3 = (x - (76 + Math.cos(ph + 0.7) * 8)) / 16;
    const dy3 = (y - (56 + Math.sin(ph + 0.5) * 4)) / 10;
    const d3 = dx3 * dx3 + dy3 * dy3;
    const minD = Math.min(d1, d2, d3);
    if (minD < 0.78) return 0.24;
    if (minD > 1.75) return -0.18;
    return 0;
  }

  const ironTone = (x, y, t, dx, dy) => {
    if (dx < -1.8 && dy < -1.0) return 2;
    return 1;
  };

  // Pre-bake rear iron legs once
  const backIron = new Uint8Array(TOTAL);
  {
    buf.fill(0);
    commitLayer(g => {
      seg(g, 117, 36, 117, 89, 3.4, ironTone);
      seg(g, 117, 89, 126, 125, 3.2, ironTone);
      seg(g, 41, 36, 41, 84, 3.4, ironTone);
      seg(g, 41, 84, 33, 125, 3.2, ironTone);
      seg(g, 33, 116, 124, 116, 2.4, ironTone);
      seg(g, 78, 80, 78, 116, 2.5, ironTone);
      // rear vertical top caps
      disc(g, 41, 36, 3.5, 1);
      disc(g, 117, 36, 3.5, 1);
    }, 1);
    backIron.set(buf);
  }

  function woodPixel(x, y, baseLit, isTop, isBot, f) {
    const grain = ((y % 5 === 0) && ((x + y * 3) % 17 < 8)) && x > 26 && x < 128;
    const sp = dappled(x, y, f);
    if (isTop) return sp < -0.1 ? tone(x, y, 0.85) : 2;
    if (isBot) return 1;
    let lit = baseLit + sp - (grain ? 0.16 : 0);
    if (x > 124) lit -= 0.18;
    return tone(x, y, Math.max(0.18, Math.min(0.96, lit)));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(backIron);

    // 1) Three warm cedar backrest planks with clean gaps & soft dappled light
    const backSlats = [
      { y0: 36, h: 12 },
      { y0: 52, h: 12 },
      { y0: 68, h: 11 }
    ];
    backSlats.forEach(s => {
      commitLayer(g => {
        poly(g, [[25, s.y0], [131, s.y0], [131, s.y0 + s.h], [25, s.y0 + s.h]], (x, y) => {
          return woodPixel(x, y, 0.72, y <= s.y0 + 1, y >= s.y0 + s.h - 2, f);
        });
        for (const rx of [37, 78, 117]) {
          disc(g, rx, s.y0 + 5, 1.5, 1);
        }
      }, 2);
    });

    // 2) Three wide perspective-tapering seat planks
    const seatPlanks = [
      { xL0: 26, xR0: 130, y0: 81, xL1: 22, xR1: 134, y1: 90, base: 0.68 },
      { xL0: 22, xR0: 134, y0: 92, xL1: 18, xR1: 138, y1: 101, base: 0.78 },
      { xL0: 18, xR0: 138, y0: 103, xL1: 15, xR1: 141, y1: 110, base: 0.82 }
    ];
    seatPlanks.forEach((p, idx) => {
      commitLayer(g => {
        poly(g, [[p.xL0, p.y0], [p.xR0, p.y0], [p.xR1, p.y1], [p.xL1, p.y1]], (x, y) => {
          return woodPixel(x, y, p.base, y <= p.y0 + 1, false, f);
        });
        if (idx === 2) {
          poly(g, [[p.xL1, p.y1], [p.xR1, p.y1], [p.xR1, p.y1 + 6], [p.xL1, p.y1 + 6]], (x, y) => {
            if (y === p.y1) return 2;
            if (y >= p.y1 + 4) return 1;
            return tone(x, y, 0.35);
          });
        }
        for (const bx of [33, 78, 123]) {
          disc(g, bx, p.y0 + 4, 1.5, 1);
        }
      }, 2);
    });

    // 3) Crisp dark wrought-iron front legs, armrests & subtle scroll braces
    const drawSideIron = side => {
      commitLayer(g => {
        const xPost = side < 0 ? 25 : 131;
        const xArm = side < 0 ? 19 : 137;
        const xFoot = side < 0 ? 21 : 135;
        // front leg column reaching clearly to ground level (y=129)
        seg(g, xArm, 77, xPost, 114, 3.2, ironTone);
        seg(g, xPost, 114, xFoot, 129, 3.2, ironTone);
        disc(g, xFoot, 130, 3.6, 1);
        // clean curved armrest joining backrest to front leg
        seg(g, xPost + (side < 0 ? 3 : -3), 66, xArm, 71, 2.8, ironTone);
        seg(g, xArm, 71, xArm, 86, 2.8, ironTone);
        seg(g, xArm, 86, xPost + (side < 0 ? 2 : -2), 98, 2.2, ironTone);
        // delicate iron scroll under seat corner
        const cx = xPost + (side < 0 ? 7 : -7);
        for (let a = 0; a < Math.PI * 1.6; a += 0.22) {
          disc(g, cx + Math.cos(a) * 4.8, 117 + Math.sin(a) * 4.5, 1.2, 1);
        }
        // tiny specular rivets on armrest elbows
        put(g, xArm, 71, 2);
        put(g, xPost + (side < 0 ? 3 : -3), 66, 2);
        put(g, xArm - (side < 0 ? 1 : -1), 79, 2);
      }, 1);
    };
    drawSideIron(-1);
    drawSideIron(1);

    // 4) Drifting tiny bright sunlit leaf-mote floating gently over bench
    const mx = Math.round(41 + ((f * 1.6) % 78));
    const my = Math.round(39 + Math.sin(f * Math.PI / 12) * 6 + f * 0.8);
    if (my >= 34 && my <= 104 && mx >= 26 && mx <= 126) {
      commitLayer(g => {
        disc(g, mx, my, 2.0, 2);
        put(g, mx + 2, my - 1, 2);
      }, 1);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_park_bench_mono;
},
function(){
const street_clock_pillar_mono = (() => {
  // 公園の時計柱　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function rect(arr, x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function seg(arr, x0, y0, x1, y1, v, w) {
    const r = w ? w - 1 : 0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const cx = Math.round(x0 + (x1 - x0) * i / steps);
      const cy = Math.round(y0 + (y1 - y0) * i / steps);
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy <= r * r + 0.5) put(arr, cx + dx, cy + dy, v);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  const CX = 73, CY = 51;
  const pillarBase = new Uint8Array(TOTAL);
  {
    buf.fill(0);

    // 1) Classic fluted cast-iron column pillar & ornate pedestal base
    commitLayer(g => {
      // stepped ground plinth
      rect(g, 48, 130, 60, 8, (x, y) => {
        if (y <= 132) return 2;
        return hatch(x, y, 3, 2, 1);
      });
      rect(g, 53, 121, 50, 9, (x, y) => {
        if (y <= 122) return 2;
        if (x < 65) return tone(x, y, 0.58);
        if (x > 92) return 1;
        return hatch(x, y, 3, 2, 0);
      });

      // flared urn-like collar base
      for (let y = 103; y <= 121; y++) {
        const hw = Math.round(10 + (y - 103) * 1.6);
        for (let x = 78 - hw; x <= 78 + hw; x++) {
          const u = (x - 78) / hw;
          let c = tone(x, y, 0.36);
          if (u < -0.45) c = 2;
          else if (u < -0.1) c = tone(x, y, 0.55);
          else if (u > 0.45) c = 1;
          put(g, x, y, c);
        }
      }

      // fluted vertical iron column shaft
      for (let y = 71; y <= 105; y++) {
        for (let x = 68; x <= 88; x++) {
          let c = tone(x, y, 0.32);
          if (x <= 71) c = 2;
          else if (x === 74) c = 1;
          else if (x === 78) c = 1; // center flute groove
          else if (x >= 84) c = 1;
          put(g, x, y, c);
        }
      }

      // decorative collar rings on column
      for (const ry of [105, 87]) {
        rect(g, 64, ry, 28, 5, (x, y) => {
          if (y === ry && x < 80) return 2;
          if (y >= ry + 3) return 1;
          return tone(x, y, 0.72);
        });
      }

      // wrought-iron scroll brackets cradling the round clock drum
      for (const side of [-1, 1]) {
        for (let i = 0; i <= 18; i++) {
          const t = i / 18;
          const bx = 78 + side * (9 + t * 29);
          const by = 89 - Math.sin(t * Math.PI * 0.65) * 21;
          disc(g, bx, by, 2.8, side < 0 ? 2 : tone(bx, by, 0.38));
        }
        // inner curl spiral under bracket
        for (let a = 0; a < Math.PI * 1.65; a += 0.22) {
          disc(g, 78 + side * 21 + Math.cos(a) * 5.2, 82 + Math.sin(a) * 5.2, 1.3, 2);
        }
      }
    }, 3);

    // 2) Double-sided round clock housing & finial spire
    commitLayer(g => {
      // brass finial spire atop drum
      rect(g, CX - 4, 14, 8, 5, 2);
      rect(g, CX - 2, 11, 4, 4, 2);
      rect(g, CX - 7, 18, 14, 5, (x, y) => y === 18 ? 2 : tone(x, y, 0.55));

      // side drum depth visible on right (classic double-sided street clock!)
      disc(g, CX + 12, CY, 31, (x, y, dx, dy) => {
        if (dy < -18) return tone(x, y, 0.68);
        if (dy > 18) return 1;
        return hatch(x, y, 3, 2, 1);
      });
      // subtle opposite white dial edge peeking on far right
      for (let a = -0.82; a <= 0.82; a += 0.06) {
        put(g, CX + 37 + Math.cos(a) * 3.5, CY + Math.sin(a) * 23, 2);
        put(g, CX + 38 + Math.cos(a) * 3.5, CY + Math.sin(a) * 23, 2);
      }

      // front ornate dark bezel ring
      disc(g, CX, CY, 31.2, (x, y, dx, dy) => {
        const l = -dx * 0.45 - dy * 0.65;
        if (l > 16) return 2;
        if (l > 2) return tone(x, y, 0.45);
        return hatch(x, y, 3, 2, 1);
      });
      // inner bright engraved ring
      disc(g, CX, CY, 26.2, (x, y, dx, dy) => {
        const l = -dx * 0.5 - dy * 0.6;
        return l > 4 ? 2 : tone(x, y, 0.42);
      });
      // luminous crisp dial interior outline
      disc(g, CX, CY, 23.2, 1);
    }, 3);

    pillarBase.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const tick = Math.floor(f / 6);
    const secAng = -Math.PI / 2 + tick * (Math.PI / 4);
    const minAng = -Math.PI / 2 + 0.55 + (f / 48) * (Math.PI / 6);
    const hrAng = -Math.PI / 2 - 1.15;
    buf.set(pillarBase);

    // Pure white luminous clock dial face
    disc(buf, CX, CY, 22.0, (x, y, dx, dy) => {
      const d = Math.hypot(dx, dy);
      if (d > 19.6) return tone(x, y, 0.72);
      return 2;
    });

    // Subtle glass reflection sweep across dial
    const sw = (f % 48) * 1.9 - 28;
    for (let dy = -18; dy <= 18; dy++) {
      for (let dx = -18; dx <= 18; dx++) {
        if (dx * dx + dy * dy <= 340 && Math.abs((dx + dy * 0.65) - sw) < 2.2) {
          put(buf, CX + dx, CY + dy, 2);
        }
      }
    }

    // 12 crisp radial clock tick marks (zero numerals!)
    for (let h = 0; h < 12; h++) {
      const a = h * Math.PI / 6;
      const rIn = h % 3 === 0 ? 15.2 : 17.6;
      const rOut = 20.4;
      seg(buf,
        CX + Math.cos(a) * rIn, CY + Math.sin(a) * rIn,
        CX + Math.cos(a) * rOut, CY + Math.sin(a) * rOut,
        1, h % 3 === 0 ? 2 : 1
      );
    }

    // Bold hour hand & long minute hand
    seg(buf, CX, CY, CX + Math.cos(hrAng) * 11.8, CY + Math.sin(hrAng) * 11.8, 1, 3);
    seg(buf, CX, CY, CX + Math.cos(minAng) * 17.2, CY + Math.sin(minAng) * 17.2, 1, 2);
    // Crisp ticking second hand (thin line with tail counter-dot)
    seg(buf, CX - Math.cos(secAng) * 4, CY - Math.sin(secAng) * 4, CX + Math.cos(secAng) * 16.5, CY + Math.sin(secAng) * 16.5, 1, 1);
    disc(buf, CX, CY, 3.0, 1);
    disc(buf, CX - 0.5, CY - 0.5, 1.3, 2);

    // Golden twinkles on dial rim
    if (f % 24 < 7) {
      const r = [2, 3, 5, 6, 5, 3, 2][f % 24];
      spark(CX - 18, CY - 21, r);
    }
    if ((f + 12) % 24 < 6) {
      const r = [2, 3, 4, 4, 3, 2][(f + 12) % 24];
      spark(CX + 26, CY - 14, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_clock_pillar_mono;
},
function(){
const street_crosswalk_sign_mono = (() => {
  // 横断歩道標識　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function rect(arr, x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  // Handcrafted crisp walking-person pictogram (zero text)
  const WALKER = [
    ".......XXX......",
    "......XXXXX.....",
    "......XXXXX.....",
    ".......XXX......",
    "....XXXXXXXX....",
    "...XXXXXXXXXX...",
    "..XX.XXXXXX.XX..",
    ".XX..XXXXXX..XX.",
    ".X...XXXXXX...X.",
    ".....XXXXXX.....",
    "....XXXXXXXX....",
    "....XXXX.XXX....",
    "...XXXX..XXXX...",
    "..XXXX....XXX...",
    "..XXX.....XXXX..",
    ".XXX.......XXX..",
    "XX..........XXX."
  ];

  const poleBase = new Uint8Array(TOTAL);
  {
    buf.fill(0);
    commitLayer(g => {
      // concrete base collar
      rect(g, 58, 129, 37, 9, (x, y) => {
        if (y <= 131) return 2;
        if (y >= 136) return 1;
        return hatch(x, y, 3, 1, 1);
      });
      // white steel pole with cylindrical shading
      for (let y = 90; y <= 130; y++) {
        for (let x = 70; x <= 84; x++) {
          const u = (x - 77) / 7;
          let c = u < 0.15 ? 2 : tone(x, y, 0.72 - u * 0.45);
          if (y >= 98 && y <= 104) c = u < 0 ? tone(x, y, 0.5) : 1; // shadow under sign plate
          put(g, x, y, c);
        }
      }
      // clamp bracket band
      rect(g, 67, 100, 21, 7, (x, y) => y === 100 ? 2 : (y >= 105 ? 1 : tone(x, y, 0.58)));
    }, 3);
    poleBase.set(buf);
  }

  const OUTER = [[77, 17], [121, 47], [121, 98], [33, 98], [33, 47]];
  const INNER = [[77, 24], [114, 50], [114, 91], [40, 91], [40, 50]];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sheenPos = f < 30 ? (f * 4.8 - 36) : 999;
    buf.set(poleBase);

    commitLayer(g => {
      // thick metallic right & bottom bevel edge depth
      poly(g, [[121, 47], [128, 50], [128, 101], [121, 98]], (x, y) => hatch(x, y, 3, 2, 1));
      poly(g, [[77, 17], [84, 20], [128, 50], [121, 47]], (x, y) => tone(x, y, 0.65));
      poly(g, [[33, 98], [121, 98], [128, 101], [40, 101]], 1);

      // crisp white reflective pentagon outer border
      poly(g, OUTER, (x, y) => {
        if (y < 30 || x < 44) return 2;
        if (x > 113 || y > 93) return tone(x, y, 0.68);
        return 2;
      });
      // thin crisp inner ink frame framing sign field
      poly(g, INNER, 1);

      // shaded blue sign plate interior rendered with fine uniform dark Bayer screen
      poly(g, [[77, 26], [112, 51], [112, 89], [42, 89], [42, 51]], (x, y) => {
        const diag = (x - 42) * 0.72 + (y - 26) * 0.68;
        if (Math.abs(diag - sheenPos) < 5.2) return 2;
        if (Math.abs(diag - sheenPos) < 10.2) return tone(x, y, 0.72);
        return b4(x, y) < 0.24 ? 2 : 1;
      });

      // classic white crosswalk perspective stripes along bottom of pentagon
      for (let s = 0; s < 3; s++) {
        const bx = 50 + s * 20;
        poly(g, [[bx, 80], [bx + 11, 80], [bx + 13, 87], [bx - 2, 87]], 2);
      }

      // crisp white walking-person pictogram scaled cleanly onto 156px plate
      const px0 = 59, py0 = 39, sc = 2.25;
      for (let j = 0; j < WALKER.length; j++) {
        for (let i = 0; i < WALKER[j].length; i++) {
          if (WALKER[j][i] !== "X") continue;
          const x0 = Math.round(px0 + i * sc);
          const y0 = Math.round(py0 + j * sc);
          const x1 = Math.round(px0 + (i + 1) * sc);
          const y1 = Math.round(py0 + (j + 1) * sc);
          for (let py = y0; py < y1; py++) {
            for (let px = x0; px < x1; px++) {
              put(g, px, py, 2);
            }
          }
        }
      }

      // subtle top & bottom screw bolt dots
      rect(g, 76, 30, 3, 3, 2);
      rect(g, 76, 85, 3, 3, 1);
    }, 3);

    // Apex diamond sparkles when diagonal sheen sweeps past!
    if (f >= 20 && f <= 30) {
      const r = [2, 4, 6, 7, 8, 6, 5, 4, 2, 0, 0][f - 20];
      if (r >= 2) spark(113, 45, r);
    }
    if (f >= 6 && f <= 13) {
      const r = [2, 3, 5, 5, 4, 3, 2, 0][f - 6];
      if (r >= 2) spark(48, 48, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_crosswalk_sign_mono;
},
function(){
const street_road_cone_mono = (() => {
  // 赤いカラーコーン　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  const CX = 78;
  const basePlate = new Uint8Array(TOTAL);
  {
    buf.fill(0);
    // 1) Square chamfered weighted base pad in crisp 3/4 view
    commitLayer(g => {
      // dark rubber underside rim
      poly(g, [[25, 119], [131, 119], [138, 128], [128, 136], [28, 136], [18, 128]], 1);
      // front vertical thickness bevels
      poly(g, [[23, 122], [78, 133], [133, 122], [133, 128], [78, 138], [23, 128]], (x, y) => {
        if (x < 78) return tone(x, y, 0.55);
        return hatch(x, y, 3, 2, 1);
      });
      // top flat diamond-square base pad
      poly(g, [[78, 94], [135, 117], [78, 131], [21, 117]], (x, y) => {
        if (y < 105) return x < 78 ? tone(x, y, 0.72) : tone(x, y, 0.45);
        // contact shadow ellipse cast directly under cone
        if (Math.hypot((x - CX) / 39, (y - 113) / 14) < 1.05) return hatch(x, y, 3, 2, 1);
        return x < 78 ? tone(x, y, 0.58) : tone(x, y, 0.25);
      });
      // crisp front-left bevel highlight
      for (let i = 0; i <= 54; i++) {
        put(g, 23 + i, 117 + i * 0.25, 2);
      }
      // tiny corner grip bolts
      put(g, 34, 117, 2); put(g, 35, 117, 2);
      put(g, 121, 117, 1);
      put(g, 78, 128, 2);
    }, 3);
    basePlate.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const upSweep = f >= 6 && f <= 20 ? -1.1 + ((f - 6) / 14) * 2.2 : 99;
    const loSweep = f >= 18 && f <= 34 ? -1.1 + ((f - 18) / 16) * 2.2 : 99;
    buf.set(basePlate);

    // 2) Smooth tapered red vinyl safety cone with TWO glowing white retro-reflective bands!
    commitLayer(g => {
      const yTop = 23, yBot = 115;
      for (let y = yTop; y <= yBot; y++) {
        const t = (y - yTop) / (yBot - yTop);
        const rx = 7.4 + t * 33.4;
        for (let x = Math.ceil(CX - rx); x <= Math.floor(CX + rx); x++) {
          const u = (x - CX) / rx;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          const curvedY = y - z * (2.8 + t * 5.0);
          const inUpper = curvedY >= 46 && curvedY <= 59;
          const inLower = curvedY >= 71 && curvedY <= 87;

          if (inUpper || inLower) {
            // crisp white reflective safety band
            const edgeDist = inUpper
              ? Math.min(curvedY - 46, 59 - curvedY)
              : Math.min(curvedY - 71, 87 - curvedY);
            if (edgeDist < 1.3) {
              put(g, x, y, 1);
              continue;
            }
            const sw = inUpper ? upSweep : loSweep;
            const dFlash = Math.abs(u - sw);
            if (dFlash < 0.25) {
              put(g, x, y, 2);
              continue;
            }
            let l = 0.52 + 0.52 * Math.max(0, -0.45 * u + 0.72 * z);
            if (dFlash < 0.45) l += 0.35;
            // subtle micro-prism sparkle weave on white band
            if ((x + y) % 5 === 0 && u > 0.25) l -= 0.14;
            put(g, x, y, tone(x, y, clamp(l, 0.25, 1.0)));
            continue;
          }

          // smooth curved red vinyl body rendered in rich mid-dark woodcut Bayer tone
          let l = 0.18 + 0.64 * Math.max(0, -0.54 * u + 0.68 * z);
          if (y >= yBot - 2) l -= 0.18;
          let c = tone(x, y, clamp(l, 0.08, 0.8));
          // woodcut shading strokes along right shadow flank
          if (u > 0.48 && (y % 4 === 0)) c = 1;
          // bold vertical glossy specular vinyl ribbon down left flank
          if (u > -0.56 && u < -0.42 && y > 29 && y < 110) c = 2;
          put(g, x, y, c);
        }
      }

      // flattened top rim & dark inner cone hole
      for (let x = CX - 7; x <= CX + 7; x++) {
        put(g, x, 22, 2);
        put(g, x, 21, 1);
      }
      for (let x = CX - 3; x <= CX + 3; x++) put(g, x, 21, 1);

      // bottom rounded lip skirt overlapping base pad
      for (let x = 37; x <= 119; x++) {
        const u = (x - CX) / 41;
        const drop = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 5.0);
        put(g, x, 115 + drop, u < -0.15 ? 2 : (u < 0.35 ? tone(x, 115, 0.52) : 1));
      }
    }, 3);

    // Crisp twinkling star sparkles on the reflective bands
    if (f >= 10 && f <= 18) {
      const r = [2, 4, 6, 7, 8, 6, 5, 3, 2][f - 10];
      spark(66, 55, r);
    }
    if (f >= 23 && f <= 31) {
      const r = [2, 4, 6, 7, 8, 6, 5, 3, 2][f - 23];
      spark(92, 83, r);
    }
    if (f >= 36 && f <= 42) {
      const r = [2, 3, 5, 5, 4, 2, 0][f - 36];
      if (r >= 2) spark(82, 52, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_road_cone_mono;
},
function(){
const deco_party_balloon_mono = (() => {
  // 風船の束　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  const DISC_OFF = {};
  function getOff(r) {
    if (DISC_OFF[r]) return DISC_OFF[r];
    const o = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if ((dx || dy) && dx * dx + dy * dy <= r * r + 1) o.push(dy * N + dx);
    }
    return (DISC_OFF[r] = o);
  }
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) {
      arr[iy * N + ix] = v;
      if (ix < bx0) bx0 = ix;
      if (ix > bx1) bx1 = ix;
      if (iy < by0) by0 = iy;
      if (iy > by1) by1 = iy;
    }
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn(tmp);
    if (bx1 < bx0) return;
    const e = edgePx === undefined ? 2 : edgePx;
    const off = e > 0 ? getOff(e) : null;
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const val = tmp[i];
        if (!val) continue;
        buf[i] = val;
        if (off && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - N] || !tmp[i + N])) {
          for (let k = 0; k < off.length; k++) {
            const ni = i + off[k];
            if (!tmp[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  function drawString(g, x0, y0, x1, y1, waveAmp, ph) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x0 + (x1 - x0) * t + Math.sin(t * Math.PI * 2 + ph) * waveAmp * Math.sin(t * Math.PI);
      const sy = y0 + (y1 - y0) * t;
      put(g, sx, sy, 2);
      put(g, sx + 1, sy, 2);
    }
  }

  // styleMode: 0=mid-tone hatched (blue), 1=bright airy (yellow), 2=rich dark woodcut (red)
  function drawBalloon(cx, cy, rx, ry, styleMode, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    commitLayer(g => {
      // cute rubber knot tail at bottom
      const kx = cx - sa * (ry + 3.5);
      const ky = cy + ca * (ry + 3.5);
      for (let j = 0; j <= 7; j++) {
        const hw = j <= 2 ? 2.2 : j <= 4 ? 3.5 : 5.2;
        for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
          put(g, kx + i * ca, ky + j * ca, i < 0 ? 2 : 1);
        }
      }

      const pad = Math.max(rx, ry) + 4;
      for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
        for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
          const dx = x - cx, dy = y - cy;
          const lx = dx * ca + dy * sa;
          const ly = -dx * sa + dy * ca;
          const taper = ly > 0 ? 1.0 - (ly / ry) * 0.16 : 1.0 + (-ly / ry) * 0.04;
          const u = lx / (rx * taper);
          const v = ly / ry;
          const d = u * u + v * v;
          if (d > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d));
          const l = clamp(0.18 + 0.85 * Math.max(0, -0.45 * u - 0.56 * v + 0.72 * z), 0.05, 1.0);

          let c = 2;
          if (styleMode === 0) {
            // medium woodcut tone with subtle curved hatching on lower-right
            if (u > 0.25 && v > 0.1 && hatch(x, y, 4, 1, 1) === 1) c = 1;
            else c = tone(x, y, clamp(l * 0.78 + 0.05, 0.12, 0.9));
          } else if (styleMode === 1) {
            // airy bright balloon (mostly crisp paper white with delicate halftone shadow rim)
            c = tone(x, y, clamp(l * 0.65 + 0.42, 0.35, 1.0));
          } else {
            // rich darker hero foreground balloon with strong glossy contrast
            c = tone(x, y, clamp(l * 0.62 - 0.04, 0.06, 0.72));
            if (u > 0.4 && v > 0.15 && (y % 4 === 0)) c = 1;
          }

          // subtle crisp rim bounce light on bottom-right edge
          if (u > 0.42 && v > 0.22 && d > 0.66 && d < 0.88) c = 2;
          // crisp glossy curved reflection oval (upper-left)
          const h1 = ((u + 0.42) / 0.22) ** 2 + ((v + 0.38) / 0.33) ** 2;
          if (h1 < 1.0) c = 2;
          // tiny secondary specular droplet
          const h2 = ((u + 0.24) / 0.10) ** 2 + ((v + 0.04) / 0.10) ** 2;
          if (h2 < 1.0) c = 2;

          put(g, x, y, c);
        }
      }
    }, 3);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = f * Math.PI / 24;
    buf.fill(0);

    const b1x = 48 + Math.sin(ph) * 4.5, b1y = 60 + Math.cos(ph) * 5.0;
    const b2x = 108 + Math.sin(ph + 2.1) * 5.0, b2y = 62 + Math.cos(ph + 1.4) * 4.5;
    const b3x = 78 + Math.sin(ph + 1.0) * 3.2, b3y = 49 + Math.sin(ph * 2) * 4.0;
    const tieX = 78, tieY = 128;

    // 1) Ink-framed white swaying strings & cute bow tie tails at bottom
    commitLayer(g => {
      drawString(g, b1x + 3, b1y + 30, tieX, tieY, 5.0, ph);
      drawString(g, b2x - 3, b2y + 30, tieX, tieY, -4.5, ph + 1.2);
      drawString(g, b3x, b3y + 32, tieX, tieY, 3.2, ph + 0.6);
      // fluttering tie ribbon tails
      for (let i = 0; i < 14; i++) {
        put(g, tieX - 2 - i * 1.5, tieY + 2 + i * 1.1, 2);
        put(g, tieX - 3 - i * 1.5, tieY + 3 + i * 1.1, 2);
        put(g, tieX + 2 + i * 1.5, tieY + 2 + i * 1.1, 2);
        put(g, tieX + 3 + i * 1.5, tieY + 3 + i * 1.1, 2);
      }
      disc(g, tieX, tieY, 3.8, (x, y, dx, dy) => dx + dy < 0 ? 2 : tone(x, y, 0.55));
    }, 2);

    // 2) Back-left balloon (hatched mid-tone)
    drawBalloon(b1x, b1y, 24.5, 28.0, 0, -0.22);
    // 3) Back-right balloon (bright airy paper-tone)
    drawBalloon(b2x, b2y, 24.5, 28.0, 1, 0.22);
    // 4) Hero front-center balloon (rich dark woodcut tone with bold specular highlight)
    drawBalloon(b3x, b3y, 26.2, 29.8, 2, 0.04);

    // Joyful celebratory floating sparkles
    const sp1 = f % 24;
    if (sp1 < 8) {
      const r = [2, 3, 5, 5, 4, 3, 2, 0][sp1];
      if (r >= 2) spark(27, 34, r);
    }
    const sp2 = (f + 12) % 24;
    if (sp2 < 8) {
      const r = [2, 3, 5, 6, 5, 3, 2, 0][sp2];
      if (r >= 2) spark(132, 38, r);
    }
    const sp3 = (f + 6) % 24;
    if (sp3 < 6) {
      const r = [2, 3, 4, 3, 2, 0][sp3];
      if (r >= 2) spark(78, 15, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_party_balloon_mono;
},
function(){
const deco_trophy_cup_mono = (() => {
  // 金メダルリボン　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  const DISC_OFF = {};
  function getOff(r) {
    if (DISC_OFF[r]) return DISC_OFF[r];
    const o = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if ((dx || dy) && dx * dx + dy * dy <= r * r + 1) o.push(dy * N + dx);
    }
    return (DISC_OFF[r] = o);
  }
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) {
      arr[iy * N + ix] = v;
      if (ix < bx0) bx0 = ix;
      if (ix > bx1) bx1 = ix;
      if (iy < by0) by0 = iy;
      if (iy > by1) by1 = iy;
    }
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn(tmp);
    if (bx1 < bx0) return;
    const e = edgePx === undefined ? 2 : edgePx;
    const off = e > 0 ? getOff(e) : null;
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const val = tmp[i];
        if (!val) continue;
        buf[i] = val;
        if (off && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - N] || !tmp[i + N])) {
          for (let k = 0; k < off.length; k++) {
            const ni = i + off[k];
            if (!tmp[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    const sway = Math.sin(f * Math.PI / 24);
    const mx = 78 + sway * 6.8;
    const my = 99 - Math.abs(sway) * 1.1;
    const tilt = -sway * 0.14;
    const bx = 78 + sway * 3.2;
    const by = 62;

    // 1) Red satin V-shaped neck ribbon with bright white woven edge stripes
    commitLayer(g => {
      // rear neckband shadow
      poly(g, [[37, 19], [119, 19], [117, 30], [39, 30]], (x, y) => {
        if (y >= 28) return 2;
        return hatch(x, y, 3, 2, 1);
      });
      // right strap (behind fold)
      poly(g, [[96, 19], [124, 24], [bx + 16, by + 4], [bx - 2, by + 4]], (x, y) => {
        const across = (x - (96 - (y - 19) * 0.55)) / 25;
        if (across > 0.12 && across < 0.24) return 2;
        if (across > 0.74 && across < 0.86) return 2;
        if (y > 50) return hatch(x, y, 3, 2, 1);
        return tone(x, y, across < 0.48 ? 0.36 : 0.18);
      });
      // left strap (overlapping crisply in front!)
      poly(g, [[32, 24], [60, 19], [bx + 4, by + 4], [bx - 16, by + 4]], (x, y) => {
        const across = (x - (32 + (y - 24) * 0.65)) / 25;
        if (across > 0.12 && across < 0.24) return 2;
        if (across > 0.76 && across < 0.88) return 2;
        if (y < 32) return tone(x, y, 0.52);
        return tone(x, y, across < 0.52 ? 0.44 : 0.22);
      });
    }, 3);

    // 2) Rectangular metallic clasp bar & jump ring
    commitLayer(g => {
      poly(g, [[bx - 18, by - 5], [bx + 18, by - 5], [bx + 18, by + 5], [bx - 18, by + 5]], (x, y) => {
        if (y <= by - 3) return 2;
        if (y >= by + 3) return 1;
        return tone(x, y, x < bx ? 0.82 : 0.48);
      });
      disc(g, bx, by + 7, 5.5, (x, y, dx, dy) => dx + dy < 0 ? 2 : 1);
      disc(g, bx, by + 7, 2.3, 1);
    }, 2);

    // 3) Big chunky swaying gold coin medal with beaded rim & carved 5-pointed star!
    const sw = f >= 6 && f <= 34 ? -50 + ((f - 6) / 28) * 100 : 999;
    commitLayer(g => {
      const sideShift = -sway * 3.0 + 2.8;
      // milled ribbed coin side edge thickness
      disc(g, mx + sideShift, my + 4.5, 36.2, (x, y, dx, dy) => {
        const rib = ((x + y) % 5 < 2);
        if (dy < -16) return rib ? 2 : tone(x, y, 0.5);
        return rib ? tone(x, y, 0.22) : 1;
      });

      // main front medallion disc
      disc(g, mx, my, 36.2, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        const diag = dx * 0.72 + dy * 0.68;
        const onSweep = Math.abs(diag - sw) < 4.8;
        const nearSweep = Math.abs(diag - sw) < 9.0;

        // outer raised beaded gold rim
        if (d > 28.8) {
          let l = 0.35 + 0.65 * ((-dx * 0.5 - dy * 0.6) / 36 + 0.4);
          if (d > 33.4) l += 0.2;
          else if (d < 30.8) l -= 0.22;
          const ang = Math.atan2(dy, dx);
          if (Math.sin(ang * 22) > 0.65 && d > 30.8 && d < 34.4) l += 0.25;
          if (onSweep) return 2;
          if (nearSweep) l += 0.3;
          return tone(x, y, clamp(l, 0.12, 1.0));
        }

        // darker recessed inner medallion field behind star for high contrast!
        if (d > 26.8) return 1;
        let l = 0.16 + 0.28 * ((-dx * 0.35 - dy * 0.45) / 26 + 0.35);
        if (onSweep) return 2;
        if (nearSweep) l += 0.28;
        return b4(x, y) < clamp(l, 0.08, 0.65) ? 2 : 1;
      });

      // explicit beveled 5-pointed star polygon (10 radiating triangular facets!)
      const R = 24.4, r = 9.8;
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + tilt + i * (Math.PI / 5);
        const rad = i % 2 === 0 ? R : r;
        pts.push([mx + Math.cos(a) * rad, my + Math.sin(a) * rad]);
      }
      // crisp ink outline groove around star
      for (let i = 0; i < 5; i++) {
        const pOut = pts[i * 2];
        const pPrev = pts[(i * 2 + 9) % 10];
        const pNext = pts[(i * 2 + 1) % 10];
        poly(g, [[mx, my], pPrev, pOut, pNext], 1);
      }
      for (let i = 0; i < 10; i++) {
        const pA = pts[i];
        const pB = pts[(i + 1) % 10];
        poly(g, [[mx, my], pA, pB], (x, y) => {
          const diag = (x - mx) * 0.72 + (y - my) * 0.68;
          if (Math.abs(diag - sw) < 4.5) return 2;
          if (i === 9 || i === 8 || i === 0) return 2;
          if (i === 1 || i === 2) return tone(x, y, 0.85);
          if (i === 3 || i === 7) return tone(x, y, 0.56);
          return hatch(x, y, 3, 2, 1);
        });
      }
      // razor-sharp bright center star apex
      disc(g, mx - 1, my - 1, 2.2, 2);
    }, 3);

    // Golden twinkling sparkles
    if (f >= 11 && f <= 20) {
      const r = [2, 4, 6, 7, 8, 6, 5, 3, 2, 0][f - 11];
      if (r >= 2) spark(Math.round(mx - 19), Math.round(my - 20), r);
    }
    if (f >= 28 && f <= 37) {
      const r = [2, 3, 5, 6, 5, 3, 2, 2, 0, 0][f - 28];
      if (r >= 2) spark(Math.round(mx + 22), Math.round(my + 14), r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_trophy_cup_mono;
},
function(){
const deco_gift_ribbon_box_mono = (() => {
  // 赤いギフト箱　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  const DISC_OFF = {};
  function getOff(r) {
    if (DISC_OFF[r]) return DISC_OFF[r];
    const o = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if ((dx || dy) && dx * dx + dy * dy <= r * r + 1) o.push(dy * N + dx);
    }
    return (DISC_OFF[r] = o);
  }
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) {
      arr[iy * N + ix] = v;
      if (ix < bx0) bx0 = ix;
      if (ix > bx1) bx1 = ix;
      if (iy < by0) by0 = iy;
      if (iy > by1) by1 = iy;
    }
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn(tmp);
    if (bx1 < bx0) return;
    const e = edgePx === undefined ? 2 : edgePx;
    const off = e > 0 ? getOff(e) : null;
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const val = tmp[i];
        if (!val) continue;
        buf[i] = val;
        if (off && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - N] || !tmp[i + N])) {
          for (let k = 0; k < off.length; k++) {
            const ni = i + off[k];
            if (!tmp[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Joyful hop with squash & lid pop
    let dy = 0, lidLift = 0, sq = 0;
    if (f >= 8 && f < 13) { dy = 2; sq = 2; }
    else if (f >= 13 && f < 25) {
      const t = (f - 13) / 12;
      const h = Math.sin(t * Math.PI);
      dy = -Math.round(h * 11);
      lidLift = h > 0.35 ? -Math.round((h - 0.3) * 5.5) : 0;
      sq = h > 0.5 ? -2 : 0;
    } else if (f >= 25 && f < 29) { dy = 2; sq = 2; }

    const cx = 78;
    const sw = f >= 14 && f <= 36 ? (f - 14) * 5.5 - 36 : 999;
    const ribShine = (x, y, base) => {
      const d = Math.abs((x - 36) * 0.7 + (y - 36) * 0.7 - sw);
      if (d < 4.5) return 2;
      return base;
    };

    // 1) Lower square red gift box body in crisp 3/4 view
    const bxL = 37 - sq, bxR = 119 + sq, byT = 76 + dy, byB = 130 + dy;
    commitLayer(g => {
      // right shaded woodcut cross-hatch face
      poly(g, [[96, byT], [bxR, byT - 11], [bxR, byB - 11], [96, byB]], (x, y) => {
        if (y < byT + 8) return 1;
        return hatch(x, y, 3, 2, 1);
      });
      // bright white vertical satin ribbon wrapping right side face
      poly(g, [[105, byT - 5], [114, byT - 9], [114, byB - 9], [105, byB - 5]], (x, y) => {
        if (y < byT + 7) return tone(x, y, 0.45);
        return ribShine(x, y, x <= 107 ? 2 : tone(x, y, 0.78));
      });

      // front face (rich mid-dark Bayer tone so bright white satin ribbon pops!)
      poly(g, [[bxL, byT], [96, byT], [96, byB], [bxL, byB]], (x, y) => {
        if (y < byT + 6) return 1;
        if (x <= bxL + 2) return 2;
        if (y >= byB - 3 || x >= 91) return 1;
        return tone(x, y, 0.42);
      });
      // bright pure-white satin center ribbon on front face
      poly(g, [[59, byT], [74, byT], [74, byB], [59, byB]], (x, y) => {
        if (y < byT + 6) return tone(x, y, 0.55);
        let c = ribShine(x, y, x <= 61 || x >= 72 ? 1 : 2);
        if ((y - byT) % 7 === 0 && (x === 62 || x === 70)) c = 1; // delicate stitched edge hint
        return c;
      });
    }, 3);

    // 2) Slightly overhanging gift box lid (lifts gently at jump apex!)
    const lxL = 32 - sq, lxR = 124 + sq, lyT = 59 + dy + lidLift, lyB = 78 + dy + lidLift;
    commitLayer(g => {
      // right side lid lip
      poly(g, [[98, lyT], [lxR, lyT - 13], [lxR, lyB - 13], [98, lyB]], (x, y) => hatch(x, y, 3, 2, 1));
      poly(g, [[107, lyT - 6], [116, lyT - 11], [116, lyB - 11], [107, lyB - 6]], (x, y) => ribShine(x, y, tone(x, y, 0.8)));

      // front lid lip
      poly(g, [[lxL, lyT], [98, lyT], [98, lyB], [lxL, lyB]], (x, y) => {
        if (y <= lyT + 2) return 2;
        if (y >= lyB - 2) return 1;
        return tone(x, y, 0.48);
      });
      poly(g, [[59, lyT], [74, lyT], [74, lyB], [59, lyB]], (x, y) => ribShine(x, y, x <= 60 || x >= 73 ? 1 : 2));

      // flat 3/4 top lid surface
      poly(g, [[lxL, lyT], [62, lyT - 13], [lxR, lyT - 13], [98, lyT]], (x, y) => {
        if (y <= lyT - 10) return tone(x, y, 0.72);
        return tone(x, y, 0.52);
      });
      // white cross ribbons atop lid
      poly(g, [[59, lyT], [85, lyT - 13], [98, lyT - 13], [74, lyT]], (x, y) => ribShine(x, y, 2));
      poly(g, [[48, lyT - 6], [110, lyT - 6], [105, lyT - 11], [53, lyT - 11]], (x, y) => ribShine(x, y, 2));
    }, 3);

    // 3) Big plump pure-white satin bow & fluttering swallowtail streamers!
    const bowY = lyT - 13;
    commitLayer(g => {
      // swallowtail ribbon streamers trailing down lid front
      poly(g, [[66, bowY + 6], [48, bowY + 27], [53, bowY + 29], [59, bowY + 24], [62, bowY + 31], [73, bowY + 11]], (x, y) => {
        return ribShine(x, y, x < 59 ? 2 : tone(x, y, 0.72));
      });
      poly(g, [[78, bowY + 6], [96, bowY + 25], [89, bowY + 29], [85, bowY + 22], [82, bowY + 29], [71, bowY + 11]], (x, y) => {
        return ribShine(x, y, x > 86 ? tone(x, y, 0.58) : 2);
      });

      // plump LEFT satin bow loop
      for (let y = bowY - 19; y <= bowY + 9; y++) {
        for (let x = 40; x <= 74; x++) {
          const u = (x - 56) / 15.5;
          const v = (y - (bowY - 4.5 + (x - 56) * 0.25)) / 12.2;
          if (u * u + v * v > 1.0) continue;
          if (u > 0.12 && v > -0.35 && v < 0.35 && u < 0.65) {
            put(g, x, y, 1);
            continue;
          }
          let c = v < 0.15 ? 2 : tone(x, y, 0.65 - (v * 0.5));
          put(g, x, y, ribShine(x, y, c));
        }
      }

      // plump RIGHT satin bow loop
      for (let y = bowY - 19; y <= bowY + 9; y++) {
        for (let x = 80; x <= 114; x++) {
          const u = (x - 95) / 15.5;
          const v = (y - (bowY - 4.5 - (x - 95) * 0.25)) / 12.2;
          if (u * u + v * v > 1.0) continue;
          if (u < -0.12 && v > -0.35 && v < 0.35 && u > -0.65) {
            put(g, x, y, 1);
            continue;
          }
          let c = v < 0.1 ? 2 : tone(x, y, 0.58 - (v * 0.48));
          put(g, x, y, ribShine(x, y, c));
        }
      }

      // plump central bow knot
      disc(g, cx - 2, bowY + 2, 8.8, (x, y, dx, dy) => {
        if (dx + dy < 2) return 2;
        if (dx + dy > 6) return 1;
        return tone(x, y, 0.62);
      });
    }, 3);

    // Joyful celebratory sparkles
    if (f >= 15 && f <= 26) {
      const r = [2, 4, 6, 7, 8, 6, 5, 4, 2, 2, 0, 0][f - 15];
      if (r >= 2) spark(121, 32, r);
    }
    if (f >= 18 && f <= 27) {
      const r = [2, 3, 5, 6, 5, 3, 2, 0, 0, 0][f - 18];
      if (r >= 2) spark(29, 41, r);
    }
    if (f >= 32 && f <= 40) {
      const r = [2, 3, 5, 4, 3, 2, 0, 0, 0][f - 32];
      if (r >= 2) spark(cx + 28, 110, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_gift_ribbon_box_mono;
},
function(){
const deco_photo_frame_mono = (() => {
  // 木の写真立て　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  function hatch(x, y, gap, w, dir) {
    const k = dir === 1 ? (x + y) : (x - y);
    return (((k % gap) + gap) % gap) < w ? 1 : 2;
  }
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) arr[iy * N + ix] = v;
  }
  function rect(arr, x, y, w, h, fn) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        put(arr, i, j, typeof fn === "function" ? fn(i, j) : fn);
      }
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    tmp.fill(0);
    fn(tmp);
    const e = edgePx === undefined ? 2 : edgePx;
    for (let y = 4; y < N - 4; y++) {
      for (let x = 4; x < N - 4; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (e > 0) {
          let hit = false;
          for (let dy = -e; dy <= e && !hit; dy++) {
            for (let dx = -e; dx <= e; dx++) {
              if (dx * dx + dy * dy <= e * e + 1 && tmp[(y + dy) * N + (x + dx)]) {
                hit = true;
                break;
              }
            }
          }
          if (hit) buf[i] = 1;
        }
      }
    }
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  const frameBase = new Uint8Array(TOTAL);
  {
    buf.fill(0);

    // 1) Tabletop easel kickstand strut behind bottom-right corner
    commitLayer(g => {
      poly(g, [[114, 74], [134, 121], [122, 126], [108, 82]], (x, y) => hatch(x, y, 3, 2, 1));
    }, 3);

    // 2) Mitered wooden photo frame with engraved grain & 3/4 depth!
    commitLayer(g => {
      // right depth bevel edge
      poly(g, [[124, 27], [133, 34], [133, 121], [124, 127]], (x, y) => hatch(x, y, 3, 2, 1));
      // top depth bevel edge
      poly(g, [[23, 27], [124, 27], [133, 34], [32, 34]], 2);

      // top bar
      poly(g, [[21, 27], [124, 27], [110, 41], [35, 41]], (x, y) => {
        if (y <= 29) return 2;
        if (y >= 39) return 1;
        const gLine = ((y - 29) % 4 === 0) && ((x + y * 2) % 9 !== 0);
        return gLine ? 1 : tone(x, y, 0.85);
      });
      // left bar
      poly(g, [[21, 27], [35, 41], [35, 113], [21, 127]], (x, y) => {
        if (x <= 23) return 2;
        if (x >= 33) return 1;
        const gLine = ((x - 23) % 4 === 0) && ((y + x * 2) % 9 !== 0);
        return gLine ? 1 : tone(x, y, 0.78);
      });
      // right bar
      poly(g, [[124, 27], [124, 127], [110, 113], [110, 41]], (x, y) => {
        if (x <= 112) return 2;
        if (x >= 121) return 1;
        const gLine = ((x - 112) % 4 === 0);
        return gLine ? 1 : tone(x, y, 0.56);
      });
      // bottom bar
      poly(g, [[21, 127], [35, 113], [110, 113], [124, 127]], (x, y) => {
        if (y <= 115) return 2;
        if (y >= 124) return 1;
        const gLine = ((y - 115) % 4 === 0);
        return gLine ? 1 : tone(x, y, 0.52);
      });

      // crisp mitered diagonal corner joints
      for (let i = 0; i < 14; i++) {
        put(g, 21 + i, 27 + i, 1);
        put(g, 124 - i, 27 + i, 1);
        put(g, 21 + i, 127 - i, 1);
        put(g, 124 - i, 127 - i, 1);
      }

      // clean pure-white inner photo mat board
      rect(g, 35, 41, 75, 72, 2);
      rect(g, 35, 41, 75, 2, (x, y) => tone(x, y, 0.6));
      rect(g, 35, 41, 2, 72, (x, y) => tone(x, y, 0.6));
      // recessed picture frame rim
      rect(g, 40, 47, 65, 60, 1);
    }, 3);

    frameBase.set(buf);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sweep = f < 34 ? -36 + f * 5.2 : 999;
    buf.set(frameBase);

    // Miniature scenic landscape picture inside glass (x: 42..102, y: 49..104)
    for (let y = 49; y <= 104; y++) {
      for (let x = 42; x <= 102; x++) {
        // pale airy sky gradient
        let c = y < 60 ? tone(x, y, 0.68) : y < 72 ? tone(x, y, 0.84) : 2;

        // bright sun disc top-right
        const sunD = Math.hypot(x - 89, y - 60);
        if (sunD < 6.5) c = 2;
        else if (sunD < 8.2) c = (Math.round(Math.atan2(y - 60, x - 89) * 6) & 1) === 0 ? 1 : 2;

        // fluffy crisp white cloud on left sky
        const inCloud =
          Math.hypot((x - 56) / 9.5, (y - 60) / 4.2) < 1.0 ||
          Math.hypot((x - 63) / 6.5, (y - 57) / 3.8) < 1.0 ||
          Math.hypot((x - 49) / 5.4, (y - 62) / 3.2) < 1.0;
        if (inCloud) c = y >= 63 ? 1 : 2;

        // distant misty hill ridge (airy fine stipple)
        const hBack = 80 - Math.sin((x - 36) * 0.065) * 6.8;
        if (y >= hBack) {
          c = y < hBack + 1.4 ? 1 : tone(x, y, 0.56);
        }

        // middle rolling hill (woodcut diagonal hatching)
        const hMid = 85 + Math.sin((x - 44) * 0.1) * 7.2;
        if (y >= hMid) {
          c = y < hMid + 1.4 ? 1 : hatch(x, y, 4, 2, 1);
        }

        // foreground plump hill (dense dark Bayer stipple)
        const hFront = 93 + Math.cos((x - 82) * 0.09) * 6.2;
        if (y >= hFront) {
          c = y < hFront + 1.5 ? 2 : (y < hFront + 3.0 ? 1 : tone(x, y, 0.25));
        }

        // winding white meadow path on foreground hill
        if (y >= 94 && Math.abs((x - 71) - (y - 94) * 0.85) < 2.6) {
          c = y === 94 ? 1 : 2;
        }

        // cute tiny evergreen tree accent on left slope
        if ((Math.abs(x - 53) <= 1 && y >= 76 && y <= 84) ||
            (Math.abs(x - 53) <= 3 && y >= 80 && y <= 85)) {
          c = 1;
        }

        // silky diagonal pure-white glass reflection streak gliding across glass!
        const diag = (x - 42) * 0.72 + (y - 49) * 0.68;
        if (Math.abs(diag - sweep) < 4.4 || Math.abs(diag - sweep - 14.5) < 2.1) {
          c = 2;
        }

        buf[y * N + x] = c;
      }
    }

    // Crisp recessed inner glass edge shadow
    rect(buf, 42, 49, 61, 1, 1);
    rect(buf, 42, 49, 1, 56, 1);

    // Subtle corner sparkles when glass sheen finishes sweeping
    if (f >= 18 && f <= 26) {
      const r = [2, 3, 5, 6, 5, 3, 2, 0, 0][f - 18];
      if (r >= 2) spark(96, 53, r);
    }
    if (f >= 4 && f <= 10) {
      const r = [2, 3, 4, 3, 2, 0, 0][f - 4];
      if (r >= 2) spark(30, 32, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_photo_frame_mono;
},
function(){
const deco_wall_wreath_mono = (() => {
  // 緑のドアリース　1bit 12fps・48コマ
  const N = 156;
  const TOTAL = N * N;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(TOTAL);
  const tmp = new Uint8Array(TOTAL);

  function b4(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function tone(x, y, lit) { return b4(x, y) < lit ? 2 : 1; }
  const DISC_OFF = {};
  function getOff(r) {
    if (DISC_OFF[r]) return DISC_OFF[r];
    const o = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if ((dx || dy) && dx * dx + dy * dy <= r * r + 1) o.push(dy * N + dx);
    }
    return (DISC_OFF[r] = o);
  }
  let bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  function put(arr, x, y, v) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5 && v) {
      arr[iy * N + ix] = v;
      if (ix < bx0) bx0 = ix;
      if (ix > bx1) bx1 = ix;
      if (iy < by0) by0 = iy;
      if (iy > by1) by1 = iy;
    }
  }
  function disc(arr, cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) put(arr, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function poly(arr, pts, fn) {
    let minX = N, minY = N, maxX = 0, maxY = 0;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1];
      if (p[1] > maxY) maxY = p[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) put(arr, x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function commitLayer(fn, edgePx) {
    bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn(tmp);
    if (bx1 < bx0) return;
    const e = edgePx === undefined ? 2 : edgePx;
    const off = e > 0 ? getOff(e) : null;
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        const val = tmp[i];
        if (!val) continue;
        buf[i] = val;
        if (off && (!tmp[i - 1] || !tmp[i + 1] || !tmp[i - N] || !tmp[i + N])) {
          for (let k = 0; k < off.length; k++) {
            const ni = i + off[k];
            if (!tmp[ni]) buf[ni] = 1;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      put(buf, cx + i, cy - 1, 1); put(buf, cx + i, cy + 1, 1);
      put(buf, cx - 1, cy + i, 1); put(buf, cx + 1, cy + i, 1);
    }
    put(buf, cx - r - 2, cy, 1); put(buf, cx + r + 2, cy, 1);
    put(buf, cx, cy - r - 2, 1); put(buf, cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { put(buf, cx + i, cy, 2); put(buf, cx, cy + i, 2); }
    if (r >= 4) {
      put(buf, cx - 1, cy - 1, 2); put(buf, cx + 1, cy - 1, 2);
      put(buf, cx - 1, cy + 1, 2); put(buf, cx + 1, cy + 1, 2);
    }
  }

  const CX = 78, CY = 83;
  const wreathBase = new Uint8Array(TOTAL);
  {
    buf.fill(0);
    // Lush spiky evergreen fir wreath woven from layered pine needle tufts
    commitLayer(g => {
      for (let y = 24; y <= 140; y++) {
        for (let x = 18; x <= 138; x++) {
          const dx = x - CX, dy = y - CY;
          const d = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const outerJag = 5.8 * Math.abs(Math.sin(ang * 14 + 0.3)) + 2.4 * Math.cos(ang * 29);
          const innerJag = 3.6 * Math.abs(Math.cos(ang * 12));
          const rOut = 49.5 + outerJag;
          const rIn = 24.4 - innerJag;
          if (d > rOut || d < rIn) continue;

          const midD = (rOut + rIn) * 0.5;
          const ringProfile = 1 - Math.abs(d - midD) / ((rOut - rIn) * 0.55);
          const tuftWave = Math.sin(ang * 18 + d * 0.16) * 0.28;
          const lightDir = (-dx * 0.4 - dy * 0.55) / 52;
          let l = 0.24 + ringProfile * 0.42 + lightDir * 0.32 + tuftWave;
          // dark shadow directly beneath top bow
          if (dy < -18 && Math.abs(dx) < 28) l -= 0.28;
          if (d < rIn + 4.5) l -= 0.26;
          // crisp evergreen needle texture lines radiating outward
          if (Math.sin(ang * 44 + d * 0.12) > 0.72) l += 0.2;
          put(g, x, y, tone(x, y, clamp(l, 0.06, 0.85)));
        }
      }
    }, 3);
    wreathBase.set(buf);
  }

  const BEADS = [[48, 71], [108, 73], [55, 110], [101, 110], [78, 119]];
  const CLUSTERS = [
    [41, 66], [115, 66],
    [39, 96], [117, 96],
    [62, 119], [94, 119]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sway = Math.sin(f * Math.PI / 24);
    buf.set(wreathBase);

    // Subtle shining round ornament beads nestled in the pine wreath
    BEADS.forEach(([bx, by], i) => {
      const glint = ((f + i * 9) % 48) < 10;
      commitLayer(g => {
        disc(g, bx, by, 4.2, (x, y, dx, dy) => {
          if (glint && dx + dy < 0) return 2;
          return dx + dy < -0.5 ? 2 : tone(x, y, 0.55);
        });
      }, 2);
    });

    // Six clusters of glossy round berries with crisp white specular dots
    CLUSTERS.forEach(([bx, by], ci) => {
      const offsets = [[-4.5, -2.5], [4.5, 0], [0, 4.5]];
      const glint = ((f - ci * 8 + 48) % 48) < 9;
      commitLayer(g => {
        offsets.forEach(([ox, oy], bi) => {
          disc(g, bx + ox, by + oy, 4.3, (x, y, dx, dy) => {
            if (glint && bi === 0 && dx <= 0 && dy <= 0) return 2;
            return dx + dy < -1.2 ? 2 : tone(x, y, 0.25);
          });
          disc(g, bx + ox - 1.5, by + oy - 1.5, 1.2, 2);
        });
      }, 2);
    });

    // Big plump satin bow perched at top-center with gently swaying ribbon tails!
    const bowY = 39;
    commitLayer(g => {
      // small hanging cord loop peeking above knot
      for (let a = -Math.PI; a <= 0; a += 0.14) {
        disc(g, CX + Math.cos(a) * 6.8, 20 + Math.sin(a) * 5.8, 1.4, 2);
      }

      // left & right swaying swallowtail ribbon tails
      const lx = Math.round(sway * 4.2);
      poly(g, [[71, bowY + 6], [48 + lx, bowY + 36], [55 + lx, bowY + 34], [62 + lx, bowY + 41], [76, bowY + 11]], (x, y) => {
        return y < bowY + 19 ? 2 : tone(x, y, x < 60 + lx ? 0.88 : 0.42);
      });
      const rx = Math.round(sway * 4.8);
      poly(g, [[85, bowY + 6], [105 + rx, bowY + 36], [98 + rx, bowY + 34], [91 + rx, bowY + 41], [80, bowY + 11]], (x, y) => {
        return y < bowY + 19 ? tone(x, y, 0.72) : tone(x, y, x > 95 + rx ? 0.35 : 0.78);
      });

      // plump LEFT satin bow loop
      for (let y = bowY - 19; y <= bowY + 11; y++) {
        for (let x = 41; x <= 74; x++) {
          const u = (x - 56) / 15.5;
          const v = (y - (bowY - 3.5 + (x - 56) * 0.25)) / 12.6;
          if (u * u + v * v > 1.0) continue;
          if (u > 0.12 && v > -0.35 && v < 0.35 && u < 0.65) {
            put(g, x, y, 1);
            continue;
          }
          put(g, x, y, v < -0.1 ? 2 : tone(x, y, 0.68 - v * 0.45));
        }
      }
      // plump RIGHT satin bow loop
      for (let y = bowY - 19; y <= bowY + 11; y++) {
        for (let x = 80; x <= 113; x++) {
          const u = (x - 95) / 15.5;
          const v = (y - (bowY - 3.5 - (x - 95) * 0.25)) / 12.6;
          if (u * u + v * v > 1.0) continue;
          if (u < -0.12 && v > -0.35 && v < 0.35 && u > -0.65) {
            put(g, x, y, 1);
            continue;
          }
          put(g, x, y, v < -0.1 ? 2 : tone(x, y, 0.62 - v * 0.45));
        }
      }
      // plump central bow knot
      disc(g, CX, bowY, 8.8, (x, y, dx, dy) => dx + dy < 1.5 ? 2 : (dx + dy > 5.5 ? 1 : tone(x, y, 0.65)));
    }, 3);

    // Hopping glossy sparkles around shiny berries
    const spIdx = Math.floor(f / 8) % CLUSTERS.length;
    const spSub = f % 8;
    const [sx, sy] = CLUSTERS[spIdx];
    if (spSub < 6) {
      const r = [2, 3, 5, 5, 3, 2][spSub];
      if (r >= 2) spark(sx - 5, sy - 5, r);
    }

    for (let i = 0; i < TOTAL; i++) {
      screen[i] = buf[i] === 2 ? PAPER : buf[i] === 1 ? INK : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_wall_wreath_mono;
}
]);
