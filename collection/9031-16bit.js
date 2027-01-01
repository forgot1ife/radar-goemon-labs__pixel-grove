window.pixelBatch("9031-16bit",[
function(){
const street_ticket_machine_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function roundBox(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        let ok = true;
        if (i < r && j < r) ok = (r - 0.5 - i) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i >= w - r && j < r) ok = (i - (w - r - 0.5)) ** 2 + (r - 0.5 - j) ** 2 <= r * r;
        else if (i < r && j >= h - r) ok = (r - 0.5 - i) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        else if (i >= w - r && j >= h - r) ok = (i - (w - r - 0.5)) ** 2 + (j - (h - r - 0.5)) ** 2 <= r * r;
        if (ok) dot(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    const glow = Math.sin(f * Math.PI / 12) * 0.5 + 0.5;
    // Ticket bobbing cheerfully up & down out of dispenser slot
    const pop = Math.round(Math.sin(f * Math.PI / 12) * 2.2);

    // 1) Main slim sky-blue & brushed-silver cabinet body in 3/4 view
    layer(() => {
      // right chamfered side wall (silver + sky-blue vertical header strip)
      poly([[47, 8], [54, 11], [54, 57], [47, 60]], (x, y) => {
        if (y < 18) return x > 50 ? "#1967b0" : "#2684d4";
        if (y > 53) return "#364059";
        return x > 51 ? "#687694" : "#8797b5";
      });
      // top bevel cap
      poly([[16, 8], [47, 8], [54, 11], [22, 11]], "#9ce4ff");
      poly([[16, 8], [47, 8], [46, 9], [17, 9]], "#e0f7ff");

      // dark metallic pedestal kickplate base
      box(16, 55, 32, 5, "#2f3852");
      box(16, 55, 32, 1, "#5c6887");
      box(17, 58, 30, 2, "#1e2436");

      // silver front body chassis
      roundBox(15, 8, 33, 49, 2, (x, y) => {
        if (y < 17) {
          // sky-blue top header canopy!
          if (y === 8 || y === 9) return x < 34 ? "#b8f0ff" : "#70d4ff";
          if (y >= 15) return "#1b6ec2";
          return x < 30 ? "#38b3ff" : "#2693eb";
        }
        if (x === 15) return "#f0f5fc";
        if (x === 16) return "#d8e3f5";
        if (x >= 46) return "#7c8ca8";
        if (y === 17) return "#4f5c7a";
        if (y === 55) return "#6b7996";
        return (x < 28) ? "#cbd7eb" : "#b0bfd6";
      });

      // decorative sky-blue side trim stripes
      box(15, 17, 2, 38, "#31a6f5");
      box(15, 17, 1, 38, "#8ce0ff");
      box(46, 17, 2, 38, "#1e74c4");

      // glowing top header indicator bar (NO text!)
      box(19, 11, 20, 3, "#0d356b");
      box(20, 12, 18, 1, glow > 0.5 ? "#c4f8ff" : "#59d4ff");
      box(41, 11, 3, 3, glow > 0.6 ? "#8cffb8" : "#22b867");

      // 2) Glowing blue touchscreen panel (recessed slanted bezel, NO text!)
      roundBox(19, 19, 25, 17, 2, "#1c2640");
      roundBox(20, 20, 23, 15, 1, (x, y) => {
        if (glow > 0.6 && Math.hypot(x - 31, y - 27) < 8) return "#63e0ff";
        return y < 25 ? "#2cb8ff" : y < 31 ? "#1f8ce6" : "#1564b8";
      });
      // colorful clean UI tile grid inside touchscreen (zero letters!)
      box(21, 21, 10, 4, "#e6faff");
      box(33, 21, 9, 4, "#ffe066");
      box(21, 26, 6, 4, "#ff7899");
      box(28, 26, 6, 4, "#6ef0b4");
      box(35, 26, 7, 4, "#ffffff");
      box(21, 31, 21, 3, glow > 0.5 ? "#c2f5ff" : "#7ad8ff");
      // tiny soft button shadow separators
      for (const bx of [21, 33]) box(bx, 24, 1, 1, "#1e78c8");
      // animated diagonal glass sheen across touchscreen
      const sw = (f % 48) * 1.1 - 8;
      for (let y = 20; y <= 34; y++) {
        const sx = Math.round(20 + sw - (y - 20) * 0.6);
        if (sx >= 20 && sx <= 42) {
          dot(sx, y, "#e0fbff");
          if (sx + 1 <= 42) dot(sx + 1, y, "#a6ecff");
        }
      }

      // 3) Mid silver console: coin slot, IC card pad, bill acceptor
      box(18, 37, 27, 1, "#8292b0");
      // left coin slot & return bezel
      box(20, 39, 5, 6, "#5c6a87");
      box(22, 40, 1, 4, "#151a29");
      box(21, 40, 1, 4, "#e3ecfa");
      // bill slot
      box(27, 39, 7, 3, "#1b2133");
      box(27, 39, 7, 1, "#45516e");
      box(28, 40, 5, 1, "#3ec97d");
      // glowing IC card reader pad on right
      roundBox(36, 39, 7, 6, 1, "#253b63");
      box(37, 40, 5, 4, glow > 0.45 ? "#4ce8ff" : "#1f9de0");
      box(38, 41, 3, 2, "#e0fcff");
      // recessed silver trim divider
      box(18, 46, 27, 1, "#667491");

      // 4) Lower dark ticket dispenser chute
      roundBox(20, 48, 22, 6, 1, "#181d2e");
      box(21, 49, 20, 1, "#0d101c");
      box(21, 53, 20, 1, "#8a9ab8"); // shiny lower tray rim
    });

    // 5) Cute little ticket popping cheerfully up & down from the dispenser chute!
    layer(() => {
      const tx = 26, ty = 46 - pop;
      const th = 7 + pop;
      // clip bottom inside dispenser mouth y=52
      for (let j = 0; j < th; j++) {
        const py = ty + j;
        if (py > 52) continue;
        for (let i = 0; i < 11; i++) {
          // classic side semicircular punch notches
          if ((i === 0 || i === 10) && j === 3) continue;
          let c = "#fff3d6";
          if (j === 0 || i === 0) c = "#ffffff";
          else if (j === 1 || j === 2) c = "#47b8ff"; // sky-blue ticket band
          else if (j === 4 && i >= 2 && i <= 8) c = "#d99d55"; // clean geometric stripe
          else if (i === 10) c = "#e6cfa3";
          dot(tx + i, py, c);
        }
      }
    });

    // subtle sparkle beside the popped-up ticket at peak bounce
    if (f >= 3 && f <= 11) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][f - 3];
      sparkle(38, 45, r, "#ffe678");
    }
    if (f >= 27 && f <= 35) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0][f - 27];
      sparkle(22, 22, r, "#a8f2ff");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_ticket_machine_16bit;
},
function(){
const street_park_bench_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, fn) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, (x, y, dx, dy) => typeof fn === "function" ? fn(x, y, t, dx, dy) : fn);
    }
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }

  // Evaluate swaying dappled leaf sunlight patch intensity at (x, y, f)
  function sunPatch(x, y, f) {
    const ph = f * Math.PI / 24;
    const dx1 = (x - (22 + Math.sin(ph) * 4.5)) / 7.5;
    const dy1 = (y - (32 + Math.cos(ph) * 2.0)) / 5.0;
    const d1 = dx1 * dx1 + dy1 * dy1;
    const dx2 = (x - (43 + Math.sin(ph + 1.8) * 5.0)) / 8.5;
    const dy2 = (y - (38 + Math.sin(ph * 2) * 1.6)) / 4.8;
    const d2 = dx2 * dx2 + dy2 * dy2;
    const dx3 = (x - (34 + Math.cos(ph + 0.7) * 4.0)) / 6.0;
    const dy3 = (y - (26 + Math.sin(ph + 0.5) * 2.0)) / 3.8;
    const d3 = dx3 * dx3 + dy3 * dy3;
    const minD = Math.min(d1, d2, d3);
    if (minD < 0.7) return 1; // bright warm sunbeam spot!
    if (minD > 1.7 && ((x + Math.round(Math.sin(ph) * 3) + y) % 13 < 5)) return -1; // swaying leaf shade!
    return 0;
  }

  function woodColor(baseIdx, shadeDelta, grain) {
    const ramp = ["#4d2514", "#6e381e", "#944e28", "#ba6b36", "#db8f4d", "#f5be75", "#ffe4a3"];
    let idx = baseIdx + shadeDelta;
    if (grain && shadeDelta >= 0) idx -= 1;
    return ramp[Math.max(0, Math.min(6, idx))];
  }

  const ironCol = (x, y, t, dx, dy) => (dx < -0.3 || dy < -0.4) ? "#5a6485" : (dx > 0.5 || dy > 0.5) ? "#1c2030" : "#30364f";

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // 1) Rear black wrought-iron legs & angled backrest frame posts
    layer(() => {
      // right rear leg & backrest post (behind wood planks)
      seg(51, 21, 51, 39, 1.5, ironCol);
      seg(51, 39, 55, 51, 1.4, ironCol);
      // left rear leg & backrest post
      seg(19, 19, 19, 36, 1.5, ironCol);
      seg(19, 36, 17, 49, 1.4, ironCol);
      // lower cross stretcher bar connecting sides
      seg(16, 48, 52, 48, 1.1, ironCol);
      // diagonal center support brace behind seat
      seg(34, 34, 34, 48, 1.2, ironCol);
    });

    // 2) Warm wooden backrest slats (3 thick beveled cedar planks with dappled sun/leaf shadows!)
    const drawBackSlat = (y0, slope, h) => {
      layer(() => {
        poly([[11, y0], [56, y0 + slope], [56, y0 + slope + h], [11, y0 + h]], (x, y) => {
          const ly = y - (y0 + slope * ((x - 11) / 45));
          const grain = ((x * 3 + y * 11) % 13 === 0) && x > 14 && x < 54;
          const sp = sunPatch(x, y, f);
          if (ly <= 0.8) return woodColor(5, sp > 0 ? 1 : 0, false);
          if (ly >= h - 1.1) return woodColor(1, sp > 0 ? 1 : 0, false);
          if (x > 53) return woodColor(1, 0, false); // right end shadow
          return woodColor(3, sp, grain);
        });
        // tiny dark iron bolt rivets on left/right slat mounts
        for (const rx of [16, 34, 51]) {
          dot(rx, y0 + slope * ((rx - 11) / 45) + 2, "#2a3047");
          dot(rx, y0 + slope * ((rx - 11) / 45) + 1, "#7b87ab");
        }
      });
    };
    drawBackSlat(18, 0, 5);
    drawBackSlat(25, 0, 5);
    drawBackSlat(32, 0, 4);

    // 3) Warm wooden seat slats (3 wide planks tapering forward in 3/4 view!)
    const seatPlanks = [
      { xL0: 12, xR0: 55, y0: 36, xL1: 10, xR1: 57, y1: 40, base: 3 },
      { xL0: 10, xR0: 57, y0: 41, xL1: 8,  xR1: 59, y1: 45, base: 4 },
      { xL0: 8,  xR0: 59, y0: 46, xL1: 7,  xR1: 60, y1: 49, base: 4 }
    ];
    seatPlanks.forEach((p, idx) => {
      layer(() => {
        // top surface of plank
        poly([[p.xL0, p.y0], [p.xR0, p.y0], [p.xR1, p.y1], [p.xL1, p.y1]], (x, y) => {
          const grain = ((x + y * 9) % 15 === 0);
          const sp = sunPatch(x, y, f);
          if (y === p.y0) return woodColor(5, sp > 0 ? 1 : 0, false);
          return woodColor(p.base, sp, grain);
        });
        // front thick lip bevel of plank (strongest on front-most plank!)
        if (idx === 2) {
          poly([[p.xL1, p.y1], [p.xR1, p.y1], [p.xR1, p.y1 + 3], [p.xL1, p.y1 + 3]], (x, y) => {
            if (y === p.y1) return "#f7c986";
            return y === p.y1 + 2 ? "#592b15" : "#874523";
          });
        }
        // tiny bolts
        for (const bx of [15, 34, 53]) {
          dot(bx, p.y0 + 2, "#24293d");
        }
      });
    });

    // 4) Ornate foreground black wrought-iron armrests & curved S-scroll legs
    const drawSideIron = (side) => {
      layer(() => {
        const xPost = side < 0 ? 11 : 57;
        const xArm = side < 0 ? 8 : 60;
        const xFoot = side < 0 ? 9 : 59;
        // outer vertical-curved leg cleanly flanking the seat edge
        seg(xArm, 35, xPost, 49, 1.5, ironCol);
        seg(xPost, 49, xFoot, 54, 1.5, ironCol);
        // flared rounded foot pad
        disc(xFoot, 54.5, 1.8, (x, y, dx, dy) => dy < 0 ? "#4d5775" : "#1c2030");
        // classic sweeping side armrest curving neatly from mid-backrest to front edge!
        seg(xPost + (side < 0 ? 1 : -1), 30, xArm, 32, 1.5, ironCol);
        seg(xArm, 32, xArm, 38, 1.5, ironCol);
        seg(xArm, 38, xPost + (side < 0 ? 1 : -1), 43, 1.2, ironCol);
        // subtle decorative scroll loop beneath seat corner
        const cx = xPost + (side < 0 ? 3 : -3);
        for (let a = 0; a < Math.PI * 1.65; a += 0.28) {
          dot(cx + Math.cos(a) * 2.5, 49 + Math.sin(a) * 2.2, "#4a5473");
        }
        // subtle metallic rivets at armrest elbow & mount
        dot(xArm, 32, "#cbd7eb");
        dot(xPost + (side < 0 ? 1 : -1), 30, "#8e9abf");
      });
    };
    drawSideIron(-1);
    drawSideIron(1);

    // 5) Drifting tiny golden sunlight leaf-mote floating playfully across bench
    const mx = Math.round(18 + ((f * 0.7) % 34));
    const my = Math.round(17 + Math.sin(f * Math.PI / 12) * 3 + (f % 48) * 0.4);
    if (my >= 15 && my <= 46 && mx >= 12 && mx <= 54) {
      layer(() => {
        dot(mx, my, "#ffe87d");
        dot(mx + 1, my, "#ffd14a");
        dot(mx, my + 1, "#d99e26");
      }, K);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_park_bench_16bit;
},
function(){
const street_clock_pillar_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const s = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= s; i++) dot(x0 + (x1 - x0) * i / s, y0 + (y1 - y0) * i / s, c);
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // ticking clock hand steps ("カチコチと進み文字盤が光る")
    const tick = Math.floor(f / 6); // 8 crisp ticks per 48-frame cycle
    const secAng = -Math.PI / 2 + tick * (Math.PI / 4);
    const minAng = -Math.PI / 2 + 0.55 + (f / 48) * (Math.PI / 6);
    const hrAng = -Math.PI / 2 - 1.15;
    const dialGlow = Math.sin(f * Math.PI / 24) * 0.5 + 0.5;

    // 1) Classic deep-green fluted iron pillar & ornate pedestal base
    layer(() => {
      // stepped ground plinth
      box(21, 57, 26, 3, "#273b36");
      box(21, 57, 26, 1, "#5e8f75");
      box(23, 53, 22, 4, "#1e473a");
      box(23, 53, 22, 1, "#4d9170");
      box(25, 53, 4, 4, "#36735a");
      box(40, 53, 5, 4, "#142e27");

      // flared classic urn-like base collar
      for (let y = 45; y <= 52; y++) {
        const hw = Math.round(4.5 + (y - 45) * 0.72);
        for (let x = 34 - hw; x <= 34 + hw; x++) {
          const u = (x - 34) / hw;
          let c = "#235444";
          if (u < -0.45) c = "#5fa880";
          else if (u < -0.1) c = "#387a5e";
          else if (u > 0.45) c = "#132e26";
          dot(x, y, c);
        }
      }
      // brass trim collar rings on pillar
      for (const ry of [46, 38]) {
        box(28, ry, 12, 2, "#d99a24");
        box(28, ry, 5, 1, "#ffe87d");
        box(36, ry + 1, 4, 1, "#8f5910");
      }
      // vertical fluted cast-iron column shaft (y=31..46)
      for (let y = 31; y <= 46; y++) {
        for (let x = 30; x <= 38; x++) {
          let c = "#1f4d3f";
          if (x === 30 || x === 31) c = "#5aa37c";
          else if (x === 32) c = "#34755a";
          else if (x === 34) c = "#143028"; // flute groove
          else if (x === 36) c = "#2a614b";
          else if (x >= 37) c = "#122b24";
          dot(x, y, c);
        }
      }
      // decorative wrought-iron scroll brackets cradling the clock drum!
      for (const side of [-1, 1]) {
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const bx = Math.round(34 + side * (4 + t * 13));
          const by = Math.round(39 - Math.sin(t * Math.PI * 0.65) * 9);
          box(bx, by, 2, 2, side < 0 ? "#3c8566" : "#1c4538");
          if (side < 0 && i % 2 === 0) dot(bx, by, "#7bc296");
        }
        // inner curl spiral under bracket
        for (let a = 0; a < Math.PI * 1.6; a += 0.35) {
          dot(Math.round(34 + side * 9 + Math.cos(a) * 2.2), Math.round(36 + Math.sin(a) * 2.2), "#2f6b54");
        }
      }
    });

    // 2) Big Double-Sided Round Clock Housing (offset thickness right edge hints 2nd face!)
    const cx = 32, cy = 22;
    layer(() => {
      // cute brass finial spire atop the clock
      box(31, 6, 4, 2, "#ffe066");
      box(32, 5, 2, 2, "#fff5ad");
      box(30, 8, 6, 2, "#d99a24");
      dot(35, 8, "#8c570f");

      // deep-green thick side drum depth visible on viewer's right (classic double-sided clock!)
      disc(cx + 5, cy, 13.5, (x, y, dx, dy) => {
        if (dy < -8) return "#4a916e";
        if (dy > 8) return "#122b24";
        return dx > 6 ? "#1b4236" : "#285c48";
      });
      // faint rim peek of the opposite white clock face on far right side
      for (let a = -0.8; a <= 0.8; a += 0.1) {
        dot(Math.round(cx + 16 + Math.cos(a) * 1.5), Math.round(cy + Math.sin(a) * 10), "#c9bfa8");
      }

      // front ornate deep-green bezel ring
      disc(cx, cy, 13.6, (x, y, dx, dy) => {
        const l = -dx * 0.45 - dy * 0.65;
        if (l > 8) return "#80c79b";
        if (l > 2) return "#3d8263";
        if (l > -5) return "#225242";
        return "#132e26";
      });
      // inner brushed brass ring
      disc(cx, cy, 11.4, (x, y, dx, dy) => {
        const l = -dx * 0.5 - dy * 0.6;
        if (l > 5) return "#fff2a3";
        if (l > 0) return "#f0b938";
        return "#9c6212";
      });
      // glowing luminous cream clock dial (NO numbers!)
      disc(cx, cy, 10.0, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        if (dialGlow > 0.55 && d < 6.5) return "#fffef2";
        if (d > 8.6) return "#d4c5a3";
        if (dx + dy < -4) return "#ffffff";
        return "#f5eed9";
      });

      // 12 crisp clock tick marks around dial (zero numerals!)
      for (let h = 0; h < 12; h++) {
        const a = h * Math.PI / 6;
        const rIn = h % 3 === 0 ? 6.8 : 7.8;
        const rOut = 9.0;
        const tx0 = cx + Math.cos(a) * rIn;
        const ty0 = cy + Math.sin(a) * rIn;
        const tx1 = cx + Math.cos(a) * rOut;
        const ty1 = cy + Math.sin(a) * rOut;
        seg(tx0, ty0, tx1, ty1, h % 3 === 0 ? "#241926" : "#665c6b");
      }

      // subtle warm diagonal glass reflection sweep across dial
      const sw = (f % 48) * 0.85 - 12;
      for (let dy = -8; dy <= 8; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          if (dx * dx + dy * dy <= 78 && Math.abs((dx + dy * 0.65) - sw) < 1.2) {
            dot(cx + dx, cy + dy, "#ffffff");
          }
        }
      }

      // crisp dark hour hand
      seg(cx, cy, cx + Math.cos(hrAng) * 5.2, cy + Math.sin(hrAng) * 5.2, "#1c1724");
      seg(cx + 0.5, cy, cx + Math.cos(hrAng) * 4.8 + 0.5, cy + Math.sin(hrAng) * 4.8, "#1c1724");
      // minute hand
      seg(cx, cy, cx + Math.cos(minAng) * 7.6, cy + Math.sin(minAng) * 7.6, "#2a2236");
      // crisp crimson-red ticking second hand!
      seg(cx, cy, cx + Math.cos(secAng) * 7.2, cy + Math.sin(secAng) * 7.2, "#d92b3f");
      // tiny golden center cap
      disc(cx, cy, 1.3, "#ffdb57");
      dot(cx, cy, "#fff8cf");
    });

    // golden twinkle on dial / finial rim when dial glows brightest
    if (f % 24 < 7) {
      sparkle(cx - 8, cy - 9, [0, 1, 2, 3, 2, 1, 0][f % 24], "#ffe875");
    }
    if ((f + 12) % 24 < 6) {
      sparkle(cx + 12, cy - 6, [0, 1, 2, 2, 1, 0][((f + 12) % 24)], "#fff2b3");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_clock_pillar_16bit;
},
function(){
const street_crosswalk_sign_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  // Clean handcrafted white walking-person pictogram (NO text)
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

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // 1) Small chamfered gray pavement base collar & crisp white steel pole
    layer(() => {
      // base concrete collar
      box(26, 56, 16, 4, "#6b7996");
      box(26, 56, 16, 1, "#aebdd4");
      box(27, 59, 14, 1, "#3b445c");
      // vertical white pole
      for (let y = 39; y <= 57; y++) {
        for (let x = 31; x <= 37; x++) {
          let c = "#d5e0f0";
          if (x === 31) c = "#f2f7ff";
          else if (x === 32 || x === 33) c = "#ffffff";
          else if (x === 35) c = "#b8c7e0";
          else if (x === 36) c = "#94a4c2";
          else if (x === 37) c = "#6b7a96";
          if (y === 44) c = x < 34 ? "#c4d1e6" : "#5d6c87"; // collar shadow under sign
          dot(x, y, c);
        }
      }
      // silver clamp bracket band right below plate
      box(30, 44, 9, 3, "#8a99b8");
      box(30, 44, 9, 1, "#e8effa");
      box(30, 46, 9, 1, "#4f5c78");
    });

    // 2) Iconic Japanese blue pentagonal crosswalk plate (3/4 right edge bevel!)
    const outer = [[34, 8], [53, 21], [53, 43], [15, 43], [15, 21]];
    const inner = [[34, 11], [50, 22], [50, 40], [18, 40], [18, 22]];

    // sheen sweep diagonal position
    const sheenPos = f < 30 ? (f * 2.1 - 16) : 999;

    layer(() => {
      // thick metallic plate edge depth on viewer's right
      poly([[53, 21], [56, 22], [56, 44], [53, 43]], (x, y) => y < 30 ? "#8a9ab8" : "#4b5670");
      poly([[34, 8], [37, 9], [56, 22], [53, 21]], "#b8c7e0");
      poly([[15, 43], [53, 43], [56, 44], [18, 44]], "#4f5c7a");

      // crisp white reflective pentagon border
      poly(outer, (x, y) => {
        if (y < 14 || x < 20) return "#ffffff";
        if (x > 49 || y > 41) return "#b8c7e0";
        return "#eef4fc";
      });

      // rich royal-cerulean blue sign plate interior
      poly(inner, (x, y) => {
        let c = "#1a68d4";
        if (y < 17) c = "#2c8cf5";
        else if (x < 24) c = "#247be8";
        else if (x > 45 || y > 36) c = "#124ca6";
        // bold inner diagonal gloss sheen sweeping cleanly across plate!
        const diag = (x - 18) * 0.72 + (y - 11) * 0.68;
        if (Math.abs(diag - sheenPos) < 2.2) c = "#ffffff";
        else if (Math.abs(diag - sheenPos) < 4.5) c = "#8ee0ff";
        else if (Math.abs(diag - sheenPos) < 6.5) c = "#47abff";
        return c;
      });

      // classic white crosswalk perspective stripes along bottom of plate (inside pentagon)
      for (let s = 0; s < 3; s++) {
        const bx = 22 + s * 9;
        poly([[bx, 35], [bx + 5, 35], [bx + 6, 38], [bx - 1, 38]], (x, y) => {
          const diag = (x - 18) * 0.72 + (y - 11) * 0.68;
          if (Math.abs(diag - sheenPos) < 3) return "#ffffff";
          return y === 35 ? "#ffffff" : "#dceaff";
        });
      }

      // subtle inner blue-triangle ground line behind walker
      // Crisp white walking-person pictogram (handcrafted 16x17 matrix!)
      WALKER.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === "X") {
            const px = 26 + i;
            const py = 17 + j;
            const diag = (px - 18) * 0.72 + (py - 11) * 0.68;
            let wc = "#f5faff";
            if (Math.abs(diag - sheenPos) < 3.5) wc = "#ffffff";
            else if (j > 12) wc = "#e0eeff";
            dot(px, py, wc);
          }
        }
      });

      // top mounting screw bolts subtly tinted into blue face
      dot(34, 14, "#103c85"); dot(34, 13, "#8ccaff");
      dot(34, 39, "#103c85");
    });

    // crisp white-cyan star sparkle when the glossy sheen hits the apex corner!
    if (f >= 20 && f <= 30) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 1, 0, 0][f - 20];
      sparkle(49, 20, r, "#a6ecff");
    }
    if (f >= 6 && f <= 13) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][f - 6];
      sparkle(21, 21, r, "#d6f7ff");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_crosswalk_sign_16bit;
},
function(){
const street_road_cone_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function bval(x, y) { return (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  const RED_RAMP = ["#5c1121", "#8c172b", "#c42431", "#e83e35", "#ff6d57", "#ffad99"];
  const BAND_RAMP = ["#6f809e", "#9aaac7", "#c9d6eb", "#ebf2fc", "#ffffff"];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Reflective sweep timing: upper band glints frames 6..20, lower band 18..34
    const upSweep = f >= 6 && f <= 20 ? -1.1 + ((f - 6) / 14) * 2.2 : 99;
    const loSweep = f >= 18 && f <= 34 ? -1.1 + ((f - 18) / 16) * 2.2 : 99;

    // 1) Square chamfered red weighted base pad in 3/4 view
    layer(() => {
      // dark rubber underside shadow rim
      poly([[11, 52], [57, 52], [60, 56], [56, 59], [12, 59], [8, 56]], "#3d1221");
      // side vertical front thickness of base
      poly([[10, 53], [34, 58], [58, 53], [58, 56], [34, 60], [10, 56]], (x, y) => {
        return x < 34 ? "#c42431" : "#781427";
      });
      // top flat diamond-square base plate
      poly([[34, 41], [59, 51], [34, 57], [9, 51]], (x, y) => {
        if (y < 46) return x < 34 ? "#ff7a66" : "#d92b36";
        if (x < 24) return "#f0483a";
        if (x > 46) return "#8f172b";
        // soft contact shadow cast by cone onto base pad
        if (Math.hypot((x - 34) / 17, (y - 49) / 6) < 1.05) return "#781326";
        return "#c92632";
      });
      // subtle beveled rim highlight along front-left edge
      for (let i = 0; i <= 24; i++) {
        dot(10 + i, 51 + i * 0.25, "#ff9d8a");
      }
      // molded corner grip pads
      dot(15, 51, "#ffbdad"); dot(53, 51, "#5c1121"); dot(34, 56, "#ffd0c2");
    });

    // 2) Smooth tapered conical red traffic cone with TWO glowing white reflective bands!
    layer(() => {
      const yTop = 10, yBot = 50;
      for (let y = yTop; y <= yBot; y++) {
        const t = (y - yTop) / (yBot - yTop);
        const rx = 3.2 + t * 14.5;
        for (let x = Math.ceil(34 - rx); x <= Math.floor(34 + rx); x++) {
          const u = (x - 34) / rx;
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          // curved band coordinates bend downward smoothly across the front cone!
          const curvedY = y - z * (1.2 + t * 2.2);
          const inUpper = curvedY >= 20 && curvedY <= 25.5;
          const inLower = curvedY >= 31 && curvedY <= 38.0;

          if (inUpper || inLower) {
            // retro-reflective silver-white band shading
            let l = 0.25 + 0.78 * Math.max(0, -0.5 * u + 0.72 * z);
            // subtle micro-prism sparkle texture
            if ((x + y) % 3 === 0) l += 0.08;
            // crisp moving glint flash across band!
            const sw = inUpper ? upSweep : loSweep;
            const dFlash = Math.abs(u - sw);
            if (dFlash < 0.22) {
              dot(x, y, "#ffffff");
              continue;
            } else if (dFlash < 0.42) {
              l += 0.42;
            }
            // subtle border bevel top/bottom of white band
            const edgeDist = inUpper ? Math.min(curvedY - 20, 25.5 - curvedY) : Math.min(curvedY - 31, 38.0 - curvedY);
            if (edgeDist < 0.7) l -= 0.16;
            dot(x, y, BAND_RAMP[Math.max(0, Math.min(4, Math.floor(l * 4.5)))]);
            continue;
          }

          // smooth curved red vinyl cone shading
          let l = 0.20 + 0.80 * Math.max(0, -0.54 * u + 0.68 * z);
          if (y === yBot) l -= 0.2;
          l += bval(x, y) * 0.11;
          let c = RED_RAMP[Math.max(0, Math.min(5, Math.floor(l * 5.2)))];
          // crisp vertical specular vinyl gloss ribbon down left flank
          if (u > -0.56 && u < -0.40 && y > 13 && y < 48) c = "#ffb9a8";
          dot(x, y, c);
        }
      }
      // cute flattened top rim & dark inner cone hole at peak
      for (let x = 31; x <= 37; x++) {
        dot(x, 10, "#ff9d8a");
        dot(x, 9, "#e83e35");
      }
      dot(33, 9, "#781427"); dot(34, 9, "#5c1121"); dot(35, 9, "#781427");
      // round bottom lip skirt overlapping the base pad
      for (let x = 16; x <= 52; x++) {
        const u = (x - 34) / 18;
        const drop = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 2.2);
        dot(x, 50 + drop, u < -0.2 ? "#ff7b66" : u < 0.35 ? "#d92b36" : "#781427");
      }
    });

    // crisp twinkling star glints on the reflective white bands!
    if (f >= 10 && f <= 18) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0][f - 10];
      sparkle(29, 24, r, "#fff099");
    }
    if (f >= 23 && f <= 31) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0][f - 23];
      sparkle(40, 36, r, "#a8f0ff");
    }
    if (f >= 36 && f <= 42) {
      const r = [0, 1, 2, 2, 1, 0, 0][f - 36];
      sparkle(36, 23, r, "#ffffff");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_road_cone_16bit;
},
function(){
const deco_party_balloon_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function bval(x, y) { return (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  function drawString(x0, y0, x1, y1, waveAmp, ph) {
    const steps = 32;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = x0 + (x1 - x0) * t + Math.sin(t * Math.PI * 2 + ph) * waveAmp * Math.sin(t * Math.PI);
      const sy = y0 + (y1 - y0) * t;
      dot(sx, sy, t < 0.7 ? "#eef4fc" : "#cbd7eb");
      if (i % 4 === 0 && t < 0.8) dot(sx + 1, sy, "#9fb1cc");
    }
  }

  function drawBalloon(cx, cy, rx, ry, ramp, bounceCol, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    layer(() => {
      // cute rubber knot tail at bottom of balloon
      const kx = cx - sa * (ry + 1.5);
      const ky = cy + ca * (ry + 1.5);
      for (let j = 0; j <= 3; j++) {
        const hw = j === 0 ? 1 : j === 1 ? 1.6 : 2.3;
        for (let i = -Math.ceil(hw); i <= Math.ceil(hw); i++) {
          dot(kx + i * ca, ky + j * ca, i < 0 ? ramp[3] : ramp[1]);
        }
      }

      // plump teardrop rubber balloon body
      const pad = Math.max(rx, ry) + 2;
      for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
        for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
          const dx = x - cx, dy = y - cy;
          const lx = dx * ca + dy * sa;
          const ly = -dx * sa + dy * ca;
          // slightly narrower taper at bottom for authentic balloon silhouette!
          const taper = ly > 0 ? 1.0 - (ly / ry) * 0.16 : 1.0 + (-ly / ry) * 0.04;
          const u = lx / (rx * taper);
          const v = ly / ry;
          const d = u * u + v * v;
          if (d > 1.0) continue;
          const z = Math.sqrt(Math.max(0, 1 - d));
          let l = 0.22 + 0.82 * Math.max(0, -0.45 * u - 0.56 * v + 0.72 * z);
          l += bval(x, y) * 0.12;
          let c = ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * (ramp.length - 0.3))))];
          // soft cool/warm bottom-right rim bounce light
          if (u > 0.35 && v > 0.2 && d > 0.58) c = bounceCol;
          // crisp glossy curved reflection highlight (top-left)
          const h1 = ((u + 0.42) / 0.20) ** 2 + ((v + 0.38) / 0.32) ** 2;
          if (h1 < 1.0) c = h1 < 0.48 ? "#ffffff" : ramp[ramp.length - 1];
          // secondary tiny specular droplet
          const h2 = ((u + 0.25) / 0.09) ** 2 + ((v + 0.05) / 0.09) ** 2;
          if (h2 < 1.0) c = "#ffffff";
          dot(x, y, c);
        }
      }
    });
  }

  const BLUE = ["#123b8a", "#1c63c9", "#2e96f2", "#6bccff", "#c4f0ff"];
  const YELLOW = ["#94580c", "#cf8714", "#f7bd28", "#ffe369", "#fff7ba"];
  const RED = ["#6e1124", "#ab1c32", "#e33039", "#ff685c", "#ffc4ba"];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const ph = f * Math.PI / 24;

    const b1x = 21 + Math.sin(ph) * 2.0, b1y = 26 + Math.cos(ph) * 2.2;
    const b2x = 47 + Math.sin(ph + 2.1) * 2.2, b2y = 27 + Math.cos(ph + 1.4) * 2.0;
    const b3x = 34 + Math.sin(ph + 1.0) * 1.4, b3y = 21 + Math.sin(ph * 2) * 1.8;

    const tieX = 34, tieY = 56;

    // 1) White swaying balloon strings tied in a neat little bundle knot at bottom
    layer(() => {
      drawString(b1x + 1, b1y + 13, tieX, tieY, 2.2, ph);
      drawString(b2x - 1, b2y + 13, tieX, tieY, -2.0, ph + 1.2);
      drawString(b3x, b3y + 14, tieX, tieY, 1.4, ph + 0.6);
      // tiny fluttering white tie ribbon tails below knot
      for (let i = 0; i < 6; i++) {
        dot(tieX - 1 - i * 0.7, tieY + 1 + i * 0.6, "#eef4fc");
        dot(tieX + 1 + i * 0.7, tieY + 1 + i * 0.6, "#cbd7eb");
      }
      // gathered knot bow dot
      dot(tieX, tieY, "#ffffff"); dot(tieX - 1, tieY, "#dce6f5");
      dot(tieX + 1, tieY, "#b8c7e0"); dot(tieX, tieY + 1, "#9aaac7");
    });

    // 2) Back-left BLUE balloon
    drawBalloon(b1x, b1y, 10.6, 12.2, BLUE, "#5bc4ff", -0.22);
    // 3) Back-right YELLOW balloon
    drawBalloon(b2x, b2y, 10.6, 12.2, YELLOW, "#ffea85", 0.22);
    // 4) Hero front-center RED balloon
    drawBalloon(b3x, b3y, 11.4, 13.0, RED, "#ff9985", 0.04);

    // joyful floating celebratory sparkles
    const sp1 = f % 24;
    if (sp1 < 8) sparkle(10, 14, [0, 1, 2, 2, 1, 0, 0, 0][sp1], "#ffe678");
    const sp2 = (f + 12) % 24;
    if (sp2 < 8) sparkle(57, 16, [0, 1, 2, 3, 2, 1, 0, 0][sp2], "#99eeff");
    const sp3 = (f + 6) % 24;
    if (sp3 < 6) sparkle(34, 6, [0, 1, 2, 1, 0, 0][sp3], "#ffd4cc");

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_party_balloon_16bit;
},
function(){
const deco_trophy_cup_16bit = (() => {
  // 金メダルリボン (red neck ribbon + big round gold medal with carved 5-point star)
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function bval(x, y) { return (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  // Test point inside 5-pointed star centered at (0,0) with outer radius R, inner radius r
  function inStar(dx, dy, R, r, rot) {
    const a = Math.atan2(dy, dx) + Math.PI / 2 - rot;
    const sector = Math.PI / 5;
    let t = ((a % (2 * sector)) + 2 * sector) % (2 * sector);
    if (t > sector) t = 2 * sector - t;
    const p0x = 0, p0y = -R;
    const p1x = Math.sin(sector) * r, p1y = -Math.cos(sector) * r;
    const px = Math.sin(t) * Math.hypot(dx, dy);
    const py = -Math.cos(t) * Math.hypot(dx, dy);
    const side = (p1x - p0x) * (py - p0y) - (p1y - p0y) * (px - p0x);
    return side <= 0;
  }

  const GOLD_RAMP = ["#6e3b0f", "#a35e12", "#d9941e", "#ffca3d", "#ffec85", "#ffffff"];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Gentle pendulum sway!
    const sway = Math.sin(f * Math.PI / 24);
    const mx = 34 + sway * 3.0;
    const my = 43 + Math.abs(sway) * -0.5;
    const tilt = -sway * 0.14;
    const bx = 34 + sway * 1.4;
    const by = 27;

    // 1) Red satin V-shaped neck ribbon descending to the medal bail!
    layer(() => {
      // back curved neckband hint connecting both ribbon straps
      poly([[16, 8], [52, 8], [51, 13], [17, 13]], (x, y) => {
        if (y === 8) return "#8f172b";
        if (y === 12) return "#ff7875";
        return "#661020";
      });
      // right ribbon strap (behind fold)
      poly([[42, 8], [54, 10], [bx + 7, by + 2], [bx - 1, by + 2]], (x, y) => {
        const across = ((x - (42 - (y - 8) * 0.55)) / 11);
        if (across > 0.12 && across < 0.24) return "#ffe066"; // gold woven edge stripe!
        if (across > 0.74 && across < 0.86) return "#d99e26";
        if (y > 22) return "#8f172b";
        return across < 0.45 ? "#e3303b" : "#ab1a2c";
      });
      // left ribbon strap (overlapping neatly in front!)
      poly([[14, 10], [26, 8], [bx + 2, by + 2], [bx - 7, by + 2]], (x, y) => {
        const across = ((x - (14 + (y - 10) * 0.65)) / 11);
        if (across > 0.12 && across < 0.24) return "#fff099"; // bright gold edge piping
        if (across > 0.76 && across < 0.88) return "#e3a624";
        if (y < 14) return "#ff6e66";
        if (y > 22) return "#c72234";
        return across < 0.5 ? "#f03a40" : "#bf1d30";
      });
    });

    // 2) Gold rectangular ribbon clasp bar & jump ring
    layer(() => {
      poly([[bx - 8, by - 2], [bx + 8, by - 2], [bx + 8, by + 2], [bx - 8, by + 2]], (x, y) => {
        if (y === by - 2) return "#fff5ad";
        if (y === by + 2) return "#8c4e10";
        return x < bx ? "#ffcf40" : "#c77d16";
      });
      // vertical jump ring connecting clasp to medal eyelet
      disc(bx, by + 3, 2.4, (x, y, dx, dy) => (dx + dy < 0 ? "#fff5ad" : "#9c5910"));
      disc(bx, by + 3, 1.0, "#251728");
    });

    // 3) Big chunky 3/4 golden round medal with carved/embossed five-pointed star!
    const sw = f >= 6 && f <= 34 ? -22 + ((f - 6) / 28) * 44 : 99;
    layer(() => {
      // visible gold coin side edge thickness shifting smoothly with sway!
      const sideShift = -sway * 1.3 + 1.2;
      disc(mx + sideShift, my + 2.0, 15.8, (x, y, dx, dy) => {
        const rib = ((x + y) % 3 === 0);
        if (dy < -8) return rib ? "#ffd24a" : "#c77e16";
        return rib ? "#8a4d0e" : "#5c300a";
      });

      // main front golden coin body
      disc(mx, my, 15.8, (x, y, dx, dy) => {
        const d = Math.hypot(dx, dy);
        // subtle specular shine sweep gliding diagonally across the entire medal!
        const diag = dx * 0.72 + dy * 0.68;
        const onSweep = Math.abs(diag - sw) < 2.2;
        const nearSweep = Math.abs(diag - sw) < 4.2;

        // outer raised beaded gold rim (12.6..15.8)
        if (d > 12.6) {
          let l = 0.28 + 0.70 * ((-dx * 0.5 - dy * 0.6) / 16 + 0.4);
          if (d > 14.6) l += 0.14;
          else if (d < 13.5) l -= 0.18;
          const ang = Math.atan2(dy, dx);
          if (Math.sin(ang * 20) > 0.65 && d > 13.4 && d < 15.0) l += 0.2;
          if (onSweep) return "#ffffff";
          if (nearSweep) l += 0.3;
          l += bval(x, y) * 0.08;
          return GOLD_RAMP[Math.max(0, Math.min(5, Math.floor(l * 5.0)))];
        }

        // recessed warm bronze-gold inner medallion field (gives strong contrast behind bright star!)
        let l = 0.26 + 0.36 * ((-dx * 0.35 - dy * 0.45) / 12 + 0.35);
        if (d > 11.4) l -= 0.18;
        if (onSweep) return "#fff6bf";
        if (nearSweep) l += 0.2;
        l += bval(x, y) * 0.07;
        return GOLD_RAMP[Math.max(0, Math.min(3, Math.floor(l * 3.8)))];
      });

      // crisp embossed FIVE-POINTED STAR drawn as explicit symmetric faceted polygon!
      const R = 10.6, r = 4.3;
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + tilt + i * (Math.PI / 5);
        const rad = i % 2 === 0 ? R : r;
        pts.push([mx + Math.cos(a) * rad, my + Math.sin(a) * rad]);
      }
      // crisp warm-bronze recessed groove outline beneath star
      for (let i = 0; i < 5; i++) {
        const pOut = pts[i * 2];
        const pPrev = pts[(i * 2 + 9) % 10];
        const pNext = pts[(i * 2 + 1) % 10];
        poly([[mx, my], pPrev, pOut, pNext], "#7a410b");
      }
      // 10 crisp luminous facets radiating from star apex (classic beveled medal star!)
      const sc = [[mx, my]];
      for (let i = 0; i < 10; i++) {
        const pA = pts[i];
        const pB = pts[(i + 1) % 10];
        // even indices = outer->inner, odd = inner->outer
        const brightFacet = (i === 0 || i === 1 || i === 8 || i === 9 || i === 2);
        const midFacet = (i === 3 || i === 7);
        poly([[mx, my], pA, pB], (x, y) => {
          const diag = (x - mx) * 0.72 + (y - my) * 0.68;
          if (Math.abs(diag - sw) < 2.1) return "#ffffff";
          if (i === 9) return "#fffbe0";
          if (i === 8 || i === 0) return "#fff2a3";
          if (brightFacet) return "#ffd84f";
          if (midFacet) return "#eb9f1e";
          return "#bd6d12";
        });
      }
      // pinpoint bright highlight dot at star center
      dot(mx, my, "#ffffff");
      dot(mx - 1, my - 1, "#fff6bd");
    });

    // crisp golden twinkling sparkles!
    if (f >= 11 && f <= 20) {
      const r = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0][f - 11];
      sparkle(Math.round(mx - 8), Math.round(my - 9), r, "#fff099");
    }
    if (f >= 28 && f <= 37) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][f - 28];
      sparkle(Math.round(mx + 10), Math.round(my + 6), r, "#ffe066");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_trophy_cup_16bit;
},
function(){
const deco_gift_ribbon_box_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // Joyful gift hop ("箱がぽんと嬉しそうに弾みリボンが光る")
    let dy = 0, lidLift = 0, sq = 0;
    if (f >= 8 && f < 13) { dy = 1; sq = 1; }
    else if (f >= 13 && f < 25) {
      const t = (f - 13) / 12;
      const h = Math.sin(t * Math.PI);
      dy = -Math.round(h * 5);
      lidLift = h > 0.35 ? -Math.round((h - 0.3) * 2.5) : 0;
      sq = h > 0.5 ? -1 : 0;
    } else if (f >= 25 && f < 29) { dy = 1; sq = 1; }

    const cx = 34;
    const sw = f >= 14 && f <= 36 ? (f - 14) * 2.4 - 16 : 999;
    const ribbonShine = (x, y, base) => {
      const d = Math.abs((x - 16) * 0.7 + (y - 16) * 0.7 - sw);
      if (d < 2.2) return "#ffffff";
      if (d < 4.5) return "#fff6b8";
      return base;
    };

    // 1) Lower square red gift box body in crisp 3/4 view
    const bxL = 16 - sq, bxR = 52 + sq, byT = 33 + dy, byB = 57 + dy;
    layer(() => {
      // right shaded face of box
      poly([[42, byT], [bxR, byT - 5], [bxR, byB - 5], [42, byB]], (x, y) => {
        if (y < byT + 4) return "#590e20"; // cast shadow under overhanging lid
        if (x > bxR - 2) return "#701224";
        return "#961a2e";
      });
      // gold vertical ribbon wrapping right side face
      poly([[46, byT - 2], [50, byT - 4], [50, byB - 4], [46, byB - 2]], (x, y) => {
        if (y < byT + 3) return "#8f5610";
        return ribbonShine(x, y, x === 46 ? "#ffe05c" : x === 49 ? "#a86614" : "#d9981f");
      });

      // front bright red square face
      poly([[bxL, byT], [42, byT], [42, byB], [bxL, byB]], (x, y) => {
        if (y < byT + 3) return "#781326"; // overhanging lid cast shadow
        if (x === bxL || x === bxL + 1) return "#ff6d59";
        if (y === byB || y === byB - 1) return "#8f172b";
        if (x > 39) return "#ad1b2e";
        return "#db2c37";
      });
      // gold vertical center ribbon on front face
      poly([[26, byT], [32, byT], [32, byB], [26, byB]], (x, y) => {
        if (y < byT + 3) return "#995c10";
        let c = "#f2b82e";
        if (x === 26) c = "#fff099";
        else if (x === 27) c = "#ffe05c";
        else if (x === 31) c = "#b57214";
        return ribbonShine(x, y, c);
      });
      // crisp subtle woven edge dots on ribbon
      for (let y = byT + 4; y < byB; y += 3) {
        dot(27, y, "#fff7c7");
        dot(30, y, "#d9981f");
      }
    });

    // 2) Slightly overhanging red gift box lid (lifts joyfully 1-2px at jump apex!)
    const lxL = 14 - sq, lxR = 54 + sq, lyT = 26 + dy + lidLift, lyB = 34 + dy + lidLift;
    layer(() => {
      // right side lip of lid
      poly([[43, lyT], [lxR, lyT - 6], [lxR, lyB - 6], [43, lyB]], (x, y) => {
        if (y === lyB - 6) return "#6b1024";
        return "#ab1b2f";
      });
      // gold ribbon edge on right lid lip
      poly([[47, lyT - 3], [51, lyT - 5], [51, lyB - 5], [47, lyB - 3]], (x, y) => ribbonShine(x, y, "#d99a24"));

      // front side lip of lid
      poly([[lxL, lyT], [43, lyT], [43, lyB], [lxL, lyB]], (x, y) => {
        if (y === lyT) return "#ff9985";
        if (y === lyB || y === lyB - 1) return "#9e192c";
        return "#e83c38";
      });
      // gold ribbon vertical stripe down front lid lip
      poly([[26, lyT], [32, lyT], [32, lyB], [26, lyB]], (x, y) => ribbonShine(x, y, x < 28 ? "#ffe875" : x === 31 ? "#b87414" : "#f5bf30"));

      // flat 3/4 top lid surface
      poly([[lxL, lyT], [27, lyT - 6], [lxR, lyT - 6], [43, lyT]], (x, y) => {
        if (y < lyT - 4) return "#ff826e";
        if (x < 28) return "#fa574b";
        return "#db2c37";
      });
      // gold cross ribbons across lid top!
      // front-to-back strip
      poly([[26, lyT], [37, lyT - 6], [43, lyT - 6], [32, lyT]], (x, y) => ribbonShine(x, y, y < lyT - 3 ? "#ffe875" : "#f5bf30"));
      // left-to-right strip
      poly([[21, lyT - 3], [48, lyT - 3], [46, lyT - 5], [23, lyT - 5]], (x, y) => ribbonShine(x, y, "#ffe875"));
    });

    // 3) BIG plump golden satin bow & fluttering swallowtail streamers on top of the lid!
    const bowY = lyT - 6;
    layer(() => {
      // swallowtail ribbon streamers trailing down front edge of lid
      poly([[29, bowY + 3], [21, bowY + 12], [23, bowY + 13], [26, bowY + 11], [27, bowY + 14], [32, bowY + 5]], (x, y) => {
        return ribbonShine(x, y, x < 26 ? "#ffe366" : "#d9981f");
      });
      poly([[34, bowY + 3], [42, bowY + 11], [39, bowY + 13], [37, bowY + 10], [36, bowY + 13], [31, bowY + 5]], (x, y) => {
        return ribbonShine(x, y, x > 37 ? "#b87214" : "#f2b82e");
      });

      // big plump LEFT golden bow loop
      for (let y = bowY - 8; y <= bowY + 4; y++) {
        for (let x = 18; x <= 32; x++) {
          const u = (x - 24.5) / 6.8;
          const v = (y - (bowY - 2.0 + (x - 24.5) * 0.25)) / 5.4;
          if (u * u + v * v > 1.0) continue;
          // dark hollow satin fold near knot
          if (u > 0.12 && v > -0.35 && v < 0.35 && u < 0.65) {
            dot(x, y, "#8c4f0d");
            continue;
          }
          let c = "#f5bd2e";
          if (v < -0.45 && u < 0.3) c = "#fff7bd";
          else if (v < -0.1) c = "#ffe366";
          else if (v > 0.45) c = "#ad6a12";
          dot(x, y, ribbonShine(x, y, c));
        }
      }

      // big plump RIGHT golden bow loop
      for (let y = bowY - 8; y <= bowY + 4; y++) {
        for (let x = 35; x <= 49; x++) {
          const u = (x - 41.5) / 6.8;
          const v = (y - (bowY - 2.0 - (x - 41.5) * 0.25)) / 5.4;
          if (u * u + v * v > 1.0) continue;
          if (u < -0.12 && v > -0.35 && v < 0.35 && u > -0.65) {
            dot(x, y, "#8c4f0d");
            continue;
          }
          let c = "#ebae26";
          if (v < -0.45 && u > -0.3) c = "#fff4ad";
          else if (v < -0.1) c = "#ffda54";
          else if (v > 0.45) c = "#9c5c10";
          dot(x, y, ribbonShine(x, y, c));
        }
      }

      // plump central golden bow knot
      disc(cx - 1, bowY + 1, 3.8, (x, y, dx, dy) => {
        let c = "#f5bc2c";
        if (dx + dy < -1.5) c = "#fff8c4";
        else if (dx + dy < 0.5) c = "#ffe05c";
        else if (dx + dy > 2.2) c = "#a66312";
        return ribbonShine(x, y, c);
      });
    });

    // celebratory star sparkles around the joyful hopping gift!
    if (f >= 15 && f <= 26) {
      const r = [0, 1, 2, 3, 4, 3, 2, 2, 1, 1, 0, 0][f - 15];
      sparkle(53, 14, r, "#ffe678");
    }
    if (f >= 18 && f <= 27) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][f - 18];
      sparkle(13, 18, r, "#fff2ad");
    }
    if (f >= 32 && f <= 40) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0, 0][f - 32];
      sparkle(cx + 12, 48, r, "#ffeb85");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_gift_ribbon_box_16bit;
},
function(){
const deco_photo_frame_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, c);
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);

    // diagonal white glass sheen sliding smoothly across picture glass!
    const sweep = f < 34 ? -18 + f * 2.4 : 999;

    // 1) Wooden tabletop easel kickstand strut peeking behind bottom-right edge
    layer(() => {
      poly([[50, 32], [58, 53], [53, 55], [47, 36]], (x, y) => {
        if (x > 55) return "#4a2614";
        return y < 44 ? "#7d4524" : "#61341a";
      });
    });

    // 2) Light-brown chunky wooden photo frame with mitered corners & 3/4 side depth!
    layer(() => {
      // outer right wood edge depth
      poly([[54, 12], [58, 15], [58, 53], [54, 55]], (x, y) => {
        if (y < 20) return "#b86d37";
        if (y > 46) return "#592d16";
        return x > 56 ? "#6e391c" : "#8f4e28";
      });
      // top bevel thickness
      poly([[10, 12], [54, 12], [58, 15], [14, 15]], "#f5be78");

      // four mitered wood molding bars (top, left, bottom, right)
      // top bar
      poly([[9, 12], [54, 12], [48, 18], [15, 18]], (x, y) => {
        const grain = ((x + y * 5) % 13 === 0);
        if (y === 12) return "#ffe6ad";
        if (y === 13) return "#f5be78";
        if (y === 17) return "#824521";
        return grain ? "#bd7239" : "#d98f4c";
      });
      // left bar
      poly([[9, 12], [15, 18], [15, 49], [9, 55]], (x, y) => {
        const grain = ((x * 5 + y) % 11 === 0);
        if (x === 9) return "#ffdca3";
        if (x === 10) return "#f0b46e";
        if (x === 14) return "#854723";
        return grain ? "#ab6230" : "#cf8444";
      });
      // right bar
      poly([[54, 12], [54, 55], [48, 49], [48, 18]], (x, y) => {
        const grain = ((x * 5 + y) % 11 === 0);
        if (x === 48) return "#f2ba77";
        if (x === 53) return "#633318";
        return grain ? "#804320" : "#9e572b";
      });
      // bottom bar
      poly([[9, 55], [15, 49], [48, 49], [54, 55]], (x, y) => {
        const grain = ((x + y * 5) % 13 === 0);
        if (y === 49) return "#f5c282";
        if (y === 54) return "#592d16";
        return grain ? "#7a401f" : "#9c552a";
      });

      // crisp dark mitered diagonal corner joint grooves
      for (let i = 0; i < 6; i++) {
        dot(9 + i, 12 + i, "#6e391c");
        dot(54 - i, 12 + i, "#5c2e16");
        dot(9 + i, 55 - i, "#6e391c");
        dot(54 - i, 55 - i, "#4a2412");
      }

      // inner cream-white photo mat board framing the picture
      box(15, 18, 33, 31, "#f2ece0");
      box(15, 18, 33, 1, "#d9cfb8");
      box(15, 18, 1, 31, "#d9cfb8");
      box(47, 19, 1, 30, "#ffffff");
      box(16, 48, 32, 1, "#ffffff");

      // 3) Miniature landscape photo (blue sky, fluffy clouds, rolling green hills!)
      for (let y = 21; y <= 45; y++) {
        for (let x = 18; x <= 44; x++) {
          let c = "#5ab4ff";
          // soft blue sky gradient
          if (y < 25) c = "#2c82e0";
          else if (y < 29) c = "#4fa8ff";
          else if (y < 34) c = "#85d0ff";
          else c = "#bfeaff";

          // cute warm sunny disc in top-right sky
          const sunD = Math.hypot(x - 39, y - 26);
          if (sunD < 2.6) c = "#fff7b8";
          else if (sunD < 3.6) c = "#ffe166";

          // fluffy white cloud on left sky
          if (Math.hypot((x - 24) / 4.2, (y - 26) / 1.9) < 1.0 ||
              Math.hypot((x - 27) / 2.8, (y - 25) / 1.7) < 1.0 ||
              Math.hypot((x - 21) / 2.4, (y - 27) / 1.4) < 1.0) {
            c = y >= 27 ? "#dbefff" : "#ffffff";
          }

          // distant pale misty teal-green hill ridge
          const hBack = 35 - Math.sin((x - 16) * 0.14) * 3.0;
          if (y >= hBack) c = y < hBack + 1.5 ? "#57bd86" : "#3a9668";

          // middle rolling emerald green hill (left slope)
          const hMid = 37 + Math.sin((x - 19) * 0.22) * 3.2;
          if (y >= hMid) {
            if (y < hMid + 1.4) c = "#94eb78";
            else if (y < hMid + 3.2) c = "#4fc758";
            else c = "#288f46";
          }

          // foreground plump sunny green hill (right-front)
          const hFront = 40.5 + Math.cos((x - 36) * 0.2) * 2.8;
          if (y >= hFront) {
            if (y < hFront + 1.2) c = "#b8f78b";
            else if (y < hFront + 3.0) c = "#3bb350";
            else c = "#1d6e3a";
          }

          // cute miniature winding cream meadow path on right hill
          if (y >= 41 && Math.abs((x - 31) - (y - 41) * 0.8) < 1.2) {
            c = y === 41 ? "#fff4d4" : "#e3cfa3";
          }

          // tiny dark-green cypress/pine tree accents on left hill
          if ((x === 23 && y >= 33 && y <= 37) || (x === 22 && y >= 35 && y <= 37) || (x === 24 && y >= 35 && y <= 37)) {
            c = y <= 34 ? "#3b8c47" : "#1a5233";
          }

          // silky diagonal WHITE glass reflection sliding across the entire glass pane!
          const diag = (x - 18) * 0.72 + (y - 21) * 0.68;
          if (Math.abs(diag - sweep) < 1.9) c = "#ffffff";
          else if (Math.abs(diag - sweep) < 3.6) c = "#e0f6ff";
          else if (Math.abs(diag - sweep - 6.5) < 1.0) c = "#dcf4ff"; // secondary crisp narrow streak!

          dot(x, y, c);
        }
      }
      // crisp glass recessed edge shadow inside mat cutout
      box(18, 21, 27, 1, "#2a5d94");
      box(18, 21, 1, 25, "#3a76ad");
    });

    // subtle white corner glints on glass/frame when sheen finishes sweeping
    if (f >= 18 && f <= 26) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][f - 18];
      sparkle(42, 23, r, "#ffffff");
    }
    if (f >= 4 && f <= 10) {
      const r = [0, 1, 2, 1, 0, 0, 0][f - 4];
      sparkle(13, 14, r, "#ffe9ad");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_photo_frame_16bit;
},
function(){
const deco_wall_wreath_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const K = 0xff281725;
  const rgb = {};
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function col(hex) {
    if (rgb[hex]) return rgb[hex];
    const n = parseInt(hex.slice(1), 16);
    return (rgb[hex] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0);
  }
  function bval(x, y) { return (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }

  let g = buf;
  function dot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 2 || iy < 2 || ix > N - 3 || iy > N - 3 || !c) return;
    g[iy * N + ix] = typeof c === "number" ? c : col(c);
  }
  function disc(cx, cy, r, fn) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        if (dx * dx + dy * dy <= r * r) dot(x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function layer(fn, edge = K) {
    tmp.fill(0);
    g = tmp;
    fn();
    g = buf;
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) buf[i] = edge;
      }
    }
  }
  function sparkle(cx, cy, r, c) {
    if (r < 0) return;
    dot(cx, cy, "#ffffff");
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : "#ffffff";
      dot(cx - k, cy, cc); dot(cx + k, cy, cc);
      dot(cx, cy - k, cc); dot(cx, cy + k, cc);
    }
  }

  const PINE = ["#0c2922", "#154233", "#1f6142", "#2f854f", "#4dad5f", "#8ad678"];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    const cx = 34, cy = 36;
    const sway = Math.sin(f * Math.PI / 24);

    // 1) Lush deep-green circular fir wreath woven from spiky overlapping needle tufts!
    layer(() => {
      for (let y = 10; y <= 61; y++) {
        for (let x = 8; x <= 60; x++) {
          const dx = x - cx, dy = y - cy;
          const d = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          // spiky evergreen fir needle fringe around BOTH outer and inner wreath rims!
          const outerJag = 2.6 * Math.abs(Math.sin(ang * 14 + 0.3)) + 1.1 * Math.cos(ang * 29);
          const innerJag = 1.6 * Math.abs(Math.cos(ang * 12));
          const rOut = 21.6 + outerJag;
          const rIn = 10.6 - innerJag;
          if (d > rOut || d < rIn) continue;

          // layered braided tuft volume shading!
          const midD = (rOut + rIn) * 0.5;
          const ringProfile = 1 - Math.abs(d - midD) / ((rOut - rIn) * 0.55);
          const tuftWave = Math.sin(ang * 18 + d * 0.38) * 0.25;
          const lightDir = (-dx * 0.4 - dy * 0.55) / 24;
          let l = 0.26 + ringProfile * 0.42 + lightDir * 0.34 + tuftWave;
          // cast darker shadow directly beneath top red bow!
          if (dy < -8 && Math.abs(dx) < 12) l -= 0.28;
          // inner edge deeper occlusion
          if (d < rIn + 2.0) l -= 0.26;
          l += bval(x, y) * 0.14;
          dot(x, y, PINE[Math.max(0, Math.min(5, Math.floor(l * 5.2)))]);
        }
      }

      // subtle golden tiny decorative ornament beads nestled among the pine needles
      const beads = [
        [21, 31], [47, 32], [24, 48], [44, 48], [34, 52]
      ];
      beads.forEach(([bx, by], i) => {
        const shine = ((f + i * 9) % 48) < 10;
        disc(bx, by, 1.8, (x, y, dx, dy) => {
          if (shine && dx + dy < 0) return "#ffffff";
          return dx + dy < -0.5 ? "#fff2a3" : dx + dy < 1 ? "#f2b82e" : "#9c5e10";
        });
      });
    });

    // 2) Six clusters of crisp small round glossy RED holly berries!
    const clusters = [
      [18, 29], [50, 29],
      [17, 42], [51, 42],
      [27, 52], [41, 52]
    ];
    clusters.forEach(([bx, by], ci) => {
      const berryOffsets = [[-2, -1], [2, 0], [0, 2]];
      const isGlint = ((f - ci * 8 + 48) % 48) < 9;
      layer(() => {
        berryOffsets.forEach(([ox, oy], bi) => {
          disc(bx + ox, by + oy, 1.85, (x, y, dx, dy) => {
            if (isGlint && bi === 0 && dx < 0 && dy < 0) return "#ffffff";
            const d = dx + dy;
            if (d < -0.9) return "#ff8c85";
            if (d < 0.6) return "#eb2d38";
            return "#941427";
          });
          dot(bx + ox - 1, by + oy - 1, isGlint ? "#ffffff" : "#ffccc7");
        });
      }, col("#3b0e19"));
    });

    // 3) Big gorgeous crimson satin BOW perched at top-center with gently swaying notched tails!
    const bowY = 17;
    layer(() => {
      // swaying left swallowtail ribbon tail hanging down inside the arch!
      const lx = Math.round(sway * 1.8);
      poly([[31, bowY + 3], [21 + lx, bowY + 16], [24 + lx, bowY + 15], [27 + lx, bowY + 18], [33, bowY + 5]], (x, y) => {
        return y < bowY + 9 ? "#f54045" : x < 26 + lx ? "#ff6e66" : "#a8192c";
      });
      // swaying right swallowtail ribbon tail
      const rx = Math.round(sway * 2.1);
      poly([[37, bowY + 3], [46 + rx, bowY + 16], [43 + rx, bowY + 15], [40 + rx, bowY + 18], [35, bowY + 5]], (x, y) => {
        return y < bowY + 9 ? "#d92638" : x > 42 + rx ? "#8f1527" : "#f03a40";
      });

      // cute small top hanging gold loop peeking behind bow!
      for (let a = -Math.PI; a <= 0; a += 0.2) {
        dot(34 + Math.cos(a) * 3.0, 9 + Math.sin(a) * 2.6, "#ffe066");
      }

      // plump LEFT red satin bow loop
      for (let y = bowY - 8; y <= bowY + 5; y++) {
        for (let x = 18; x <= 32; x++) {
          const u = (x - 24.5) / 6.8;
          const v = (y - (bowY - 1.5 + (x - 24.5) * 0.25)) / 5.5;
          if (u * u + v * v > 1.0) continue;
          if (u > 0.12 && v > -0.35 && v < 0.35 && u < 0.65) {
            dot(x, y, "#6b1024");
            continue;
          }
          let c = "#e32d38";
          if (v < -0.45 && u < 0.3) c = "#ffbab3";
          else if (v < -0.1) c = "#ff6359";
          else if (v > 0.45) c = "#94172b";
          dot(x, y, c);
        }
      }
      // plump RIGHT red satin bow loop
      for (let y = bowY - 8; y <= bowY + 5; y++) {
        for (let x = 35; x <= 49; x++) {
          const u = (x - 41.5) / 6.8;
          const v = (y - (bowY - 1.5 - (x - 41.5) * 0.25)) / 5.5;
          if (u * u + v * v > 1.0) continue;
          if (u < -0.12 && v > -0.35 && v < 0.35 && u > -0.65) {
            dot(x, y, "#6b1024");
            continue;
          }
          let c = "#cc2233";
          if (v < -0.45 && u > -0.3) c = "#ffa8a1";
          else if (v < -0.1) c = "#f5514a";
          else if (v > 0.45) c = "#851326";
          dot(x, y, c);
        }
      }
      // central puffed red satin knot
      disc(34, bowY, 3.8, (x, y, dx, dy) => {
        if (dx + dy < -1.5) return "#ffc4bd";
        if (dx + dy < 0.6) return "#ff5e54";
        if (dx + dy > 2.2) return "#8f1527";
        return "#d92638";
      });
    });

    // glossy twinkle sparkles hopping around the shiny red berries & bow!
    const spIdx = Math.floor(f / 8) % clusters.length;
    const spSub = f % 8;
    const [sx, sy] = clusters[spIdx];
    if (spSub < 6) {
      sparkle(sx - 2, sy - 2, [0, 1, 2, 2, 1, 0][spSub], "#fff2b3");
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return deco_wall_wreath_16bit;
}
]);
