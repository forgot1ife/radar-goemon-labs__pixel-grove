window.pixelBatch("9241-hi",[
function(){
const veh_propeller_biplane_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1b1329");
  const KB = hex("#122447");
  const W = hex("#ffffff");
  const BLUE = ramp(["#0f2b57", "#1a4685", "#2768bd", "#3e8ce0", "#68b6f7", "#9cd8ff", "#d4f0ff"]);
  const CREAM = ramp(["#768ca8", "#9cb2cc", "#c4d6e8", "#e3eef7", "#f7fbff", "#ffffff"]);
  const RED = ramp(["#591224", "#8f1e35", "#c4303e", "#eb524d", "#ff8470", "#ffb8a3"]);
  const BRASS = ramp(["#4f270e", "#824517", "#b56c22", "#e09d38", "#f7cb5e", "#ffeb9e"]);
  const STEEL = ramp(["#252d40", "#3f4b66", "#62718f", "#8e9eb8", "#beccd9", "#e6eff7"]);
  const GLASS = ramp(["#152e4a", "#24527a", "#3f87b5", "#76c4e8", "#b9ecff", "#e8fbff"]);
  const TIRE = ramp(["#161421", "#262336", "#3d3954", "#5c5878"]);
  const WOOD = ramp(["#3b1c12", "#63321b", "#914f27", "#bf7239", "#de9a5b"]);
  const WIND = ramp(["#7c98bd", "#aec8e6", "#d8ecff", "#ffffff"]);
  const LEATH = ramp(["#331a14", "#592f20", "#874b30", "#bd744b", "#e3a574"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.18 + 0.82 * Math.max(0, -0.42 * u - 0.58 * v + 0.69 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.25));
        }
      }
    }
  }
  function poly(pts, colOrRmp, d) {
    let lo = N, hi = 0, lx = N, hx = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0]; if (q[0] > hx) hx = q[0];
    }
    const sy = Math.max(1, hi - lo), sx = Math.max(1, hx - lx);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const scan = y + 0.03;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= scan) !== (b[1] <= scan)) xs.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) {
          if (typeof colOrRmp === "number") px(x, y, colOrRmp);
          else if (typeof colOrRmp === "function") px(x, y, colOrRmp(x, y));
          else {
            const l = 1 - ((y - lo) / sy * 0.68 + (x - lx) / sx * 0.32);
            px(x, y, pick(colOrRmp, l, x, y, d || 0.3));
          }
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = typeof edge === "function" ? edge(x, y) : (edge || K);
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function stampLayer(buf, dy) {
    for (let y = 8; y < N - 8; y++) {
      const sy = y - dy;
      if (sy < 8 || sy >= N - 8) continue;
      const src = sy * N, dst = y * N;
      for (let x = 8; x < N - 8; x++) {
        const c = buf[src + x];
        if (c) main[dst + x] = c;
      }
    }
  }

  // Pre-bake static biplane body centered at (82, 82)
  const bodyBuf = new Uint32Array(N * N);
  function bakeBody() {
    main.fill(0);
    const ink = (x, y) => (y < 60 ? KB : K);

    // Far upper wing panel with fabric ribbing
    part(() => {
      poly([[46, 36], [112, 39], [124, 50], [54, 48]], (x, y) => {
        const rib = ((x - y * 0.4) % 9 + 9) % 9 < 1.2 ? -0.14 : 0;
        const v = 0.85 - (y - 36) / 14 * 0.58 + rib;
        return pick(BLUE, v, x, y, 0.25);
      });
      poly([[71, 37], [84, 38], [93, 49], [79, 48]], CREAM, 0.2);
      seg(47, 37, 112, 40, BLUE[6], 1.5);
      seg(55, 47, 122, 49, BLUE[0], 1.5);
    }, ink, 1);

    // Far horizontal tailplane stabilizer
    part(() => {
      poly([[15, 71], [41, 69], [48, 77], [21, 80]], BLUE, 0.22);
      seg(16, 71, 41, 69, BLUE[5], 1.5);
      seg(22, 79, 47, 76, BLUE[0], 1.5);
    }, ink, 1);

    // Far steel landing strut & spoked wheel
    part(() => {
      seg(103, 98, 111, 118, STEEL[2], 4);
      seg(90, 99, 111, 118, STEEL[1], 3);
      seg(103, 98, 111, 117, STEEL[4], 1);
    }, K, 1);
    part(() => {
      ell(112, 122, 10.5, 10.5, TIRE, 0.25);
      ell(112, 122, 5.2, 5.2, STEEL, 0.2);
      ell(112, 122, 2.2, 2.2, BRASS[3]);
      px(111, 121, W);
    }, K, 1);

    // Far lower wing stub
    part(() => {
      poly([[92, 87], [131, 82], [140, 92], [99, 98]], (x, y) => {
        const rib = (x % 8) < 1 ? -0.1 : 0;
        return pick(BLUE, 0.72 - (y - 82) / 16 * 0.55 + rib, x, y, 0.25);
      });
      seg(93, 87, 130, 83, BLUE[5], 1.5);
      seg(100, 97, 138, 91, BLUE[0], 1.5);
    }, ink, 1);

    // Tail vertical fin with heritage tricolor stripes
    part(() => {
      poly([[22, 68], [32, 41], [44, 39], [52, 64], [49, 80], [23, 81]], (x, y) => {
        const l = 0.88 - (y - 39) / 42 * 0.58 - (x - 22) / 30 * 0.14;
        return pick(BLUE, l, x, y, 0.25);
      });
      poly([[29, 51], [47, 48], [49, 55], [27, 58]], CREAM, 0.2);
      poly([[27, 58], [49, 55], [51, 63], [24, 66]], RED, 0.2);
      seg(33, 42, 43, 40, BLUE[6], 2);
      seg(24, 69, 25, 79, BLUE[0], 1.5);
      // Rudder hinge seam & rivets
      seg(34, 42, 31, 79, BLUE[0], 1);
      for (let ry = 46; ry < 78; ry += 6) px(32, ry, BLUE[4]);
    }, ink, 1);

    // Main plump fuselage with rivets, panel lines, racing stripes & brass cowl
    part(() => {
      poly([
        [23, 75], [48, 63], [78, 59], [109, 61], [128, 68],
        [133, 80], [131, 95], [116, 104], [78, 105], [46, 98], [23, 85]
      ], (x, y) => {
        const cy = 81;
        const v = (y - (cy - 22)) / 44;
        let l = 0.96 - v * 0.82;
        if (v < 0.22) l += 0.14;
        // subtle fuselage panel seam & rivets
        if (x === 58 || x === 82 || x === 104) l -= 0.15;
        if (Math.abs((x - 58) % 24) === 2 && (y === 65 || y === 98)) l += 0.16;
        return pick(BLUE, l, x, y, 0.25);
      });
      // Sweeping cream racing band + crimson pinstripe
      poly([[25, 78], [62, 77], [106, 80], [119, 80], [119, 88], [104, 89], [60, 86], [25, 84]], (x, y) => {
        const l = 0.95 - (y - 77) / 13 * 0.45;
        return pick(CREAM, l, x, y, 0.2);
      });
      seg(26, 85, 118, 90, RED[3], 2.5);
      seg(26, 87, 118, 92, RED[0], 1);
      seg(26, 77, 118, 79, BLUE[0], 1);
      // Curved glossy top deck highlight
      seg(51, 64, 104, 62, BLUE[6], 2);
      seg(56, 66, 98, 64, W, 1);
      // Deep belly shadow
      seg(47, 96, 78, 103, BLUE[0], 2.5);
      seg(78, 103, 114, 102, BLUE[0], 2.5);
      // Brass radial engine cowling nose band
      poly([[112, 62], [127, 67], [133, 81], [129, 96], [114, 103]], (x, y) => {
        const v = (y - 62) / 41;
        const spec = Math.abs(v - 0.24) < 0.08 ? 0.24 : 0;
        return pick(BRASS, 0.88 - v * 0.72 + spec, x, y, 0.22);
      });
      seg(112, 62, 114, 103, BRASS[0], 1.5);
      // Cooling louver vents & brass rivets
      for (let vy = 68; vy <= 94; vy += 5) {
        seg(121, vy, 126, vy + 1, BRASS[0], 2);
        px(121, vy - 1, BRASS[5]);
      }
      for (let ry = 66; ry <= 98; ry += 6) {
        px(115, ry, BRASS[0]);
        px(116, ry - 1, BRASS[5]);
      }
      // Subtle roundel star insignia on tail fuselage side
      ell(60, 81, 5.2, 5.0, BLUE[2]);
      ell(60, 81, 3.3, 3.2, RED[3]);
      px(60, 81, W);
    }, ink, 1);

    // Exhaust manifold pipe stub & heat rivets
    part(() => {
      seg(105, 88, 120, 89, STEEL[1], 5);
      seg(106, 87, 119, 88, STEEL[4], 2);
      ell(105, 88, 2.2, 2.4, TIRE[0]);
      px(108, 86, STEEL[5]);
    }, K, 1);

    // Cockpit leather coaming rim & aviator head/goggles
    part(() => {
      ell(74, 62, 14.5, 9.0, LEATH, 0.25);
      ell(74, 64, 11.8, 6.2, TIRE[0]);
      // Leather aviator cap head
      ell(72, 56, 8.6, 8.2, LEATH, 0.25);
      // Small ear flap & cute face cheek
      ell(76, 56, 4.4, 4.2, ramp(["#d98b68", "#f0b08a", "#ffd1b3"]));
      // Brass aviator goggles resting on brow
      ell(76, 53, 3.4, 2.6, BRASS[3]);
      ell(76, 53, 2.2, 1.7, GLASS[4]);
      px(75, 52, W);
      ell(70, 53, 2.6, 2.4, BRASS[2]);
      ell(70, 53, 1.5, 1.4, GLASS[3]);
      seg(64, 54, 68, 53, TIRE[1], 1.5);
    }, K, 1);

    // Curved cyan-tinted glass windshield with steel frame
    part(() => {
      poly([[82, 60], [93, 49], [100, 60]], GLASS, 0.2);
      seg(84, 59, 93, 50, STEEL[4], 1.5);
      seg(87, 57, 94, 51, W, 1.5);
      seg(90, 58, 95, 53, GLASS[4], 1);
      px(93, 52, W);
    }, K, 1);

    // Flying rigging wires & angled steel wing struts
    part(() => {
      // Crossed thin tension wires
      seg(56, 53, 86, 87, STEEL[2], 1);
      seg(78, 51, 56, 92, STEEL[2], 1);
      // Fore & aft brushed steel interplane struts
      seg(73, 51, 64, 94, STEEL[2], 4.5);
      seg(73, 51, 64, 94, STEEL[5], 1.5);
      seg(96, 50, 88, 91, STEEL[2], 4.5);
      seg(96, 50, 88, 91, STEEL[5], 1.5);
    }, K, 1);

    // Near foreground lower wing (ribbed blue canvas + linen/red tip bands)
    part(() => {
      poly([[44, 95], [92, 87], [104, 102], [52, 111]], (x, y) => {
        const rib = ((x + y * 0.35) % 10 + 10) % 10 < 1.3 ? -0.13 : 0;
        const v = (y - 87) / 24;
        return pick(BLUE, 0.88 - v * 0.56 + rib, x, y, 0.25);
      });
      poly([[60, 92], [75, 90], [84, 105], [69, 108]], CREAM, 0.2);
      poly([[44, 95], [55, 93], [62, 109], [52, 111]], RED, 0.2);
      seg(45, 95, 91, 88, BLUE[6], 2);
      seg(53, 110, 103, 101, BLUE[0], 2);
    }, ink, 1);

    // Bold near foreground upper wing with visible stitched ribs & wingtip markings
    part(() => {
      poly([[37, 42], [101, 39], [114, 52], [47, 56]], (x, y) => {
        const rib = ((x - y * 0.3) % 10 + 10) % 10 < 1.4 ? -0.13 : 0;
        const v = (y - 39) / 17;
        return pick(BLUE, 0.94 - v * 0.54 + rib, x, y, 0.22);
      });
      poly([[58, 41], [73, 40], [80, 54], [65, 55]], CREAM, 0.2);
      poly([[37, 42], [49, 41], [56, 55], [47, 56]], RED, 0.2);
      seg(38, 43, 100, 40, BLUE[6], 2);
      seg(42, 44, 95, 42, W, 1);
      seg(48, 55, 112, 51, BLUE[0], 2);
      // Stitched wing rib highlight ticks
      for (const rx of [52, 82, 92, 101]) seg(rx, 41, rx + 5, 52, BLUE[5], 1);
    }, ink, 1);

    // Sturdy near landing gear struts & chunky ribbed tire
    part(() => {
      seg(82, 102, 74, 123, STEEL[2], 5);
      seg(99, 102, 78, 123, STEEL[1], 3.5);
      seg(82, 102, 74, 122, STEEL[5], 1.5);
      seg(74, 123, 112, 122, STEEL[1], 2.5);
    }, K, 1);
    part(() => {
      ell(74, 125, 12.6, 12.6, (x, y, u, v, dd) => {
        const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.58 * v + 0.68 * Math.sqrt(1 - dd));
        const tread = (dd > 0.72 && ((Math.atan2(v, u) * 14) | 0) % 2 === 0) ? -0.14 : 0;
        return pick(TIRE, l + tread, x, y, 0.22);
      });
      ell(74, 125, 6.2, 6.2, STEEL, 0.2);
      ell(74, 125, 2.8, 2.8, BRASS, 0.2);
      px(72, 123, W);
      px(68, 118, TIRE[3]);
    }, K, 1);

    // Tail skid wheel
    part(() => {
      seg(29, 85, 26, 98, STEEL[2], 3);
      ell(26, 100, 5.4, 5.4, TIRE, 0.2);
      ell(26, 100, 2.2, 2.2, STEEL[4]);
      px(25, 99, W);
    }, K, 1);

    bodyBuf.set(main);
  }
  bakeBody();

  function drawProp(cx, cy, f) {
    // High-speed translucent-free pixel motion-blur arc segments
    part(() => {
      const rx = 8.2, ry = 30.5;
      for (let i = 0; i < 32; i++) {
        if ((i + f) % 3 !== 0) continue;
        const a0 = (i / 32) * Math.PI * 2 + f * 0.28;
        const a1 = a0 + 0.22;
        const c = (i % 2 === 0) ? WIND[3] : WIND[1];
        seg(cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry, cx + Math.cos(a1) * rx, cy + Math.sin(a1) * ry, c, 2);
      }
      // Faint inner concentric blur ring ticks
      for (let i = 0; i < 18; i++) {
        if ((i + f * 2) % 3 !== 0) continue;
        const a = (i / 18) * Math.PI * 2 - f * 0.2;
        seg(cx + Math.cos(a) * 5.2, cy + Math.sin(a) * 19.5, cx + Math.cos(a + 0.18) * 5.5, cy + Math.sin(a + 0.18) * 20.5, WIND[2], 1.5);
      }
    }, 0);

    // Primary spinning wooden propeller blades with red safety tips
    const ang = (f * Math.PI * 2) / 6;
    part(() => {
      for (let b = 0; b < 2; b++) {
        const th = ang + b * Math.PI;
        const dx = Math.cos(th) * 7.8;
        const dy = Math.sin(th) * 29.0;
        const nx = -Math.sin(th) * 3.0;
        const ny = Math.cos(th) * 1.4;
        poly([
          [cx + nx * 0.5, cy + ny * 0.5],
          [cx + dx * 0.6 + nx, cy + dy * 0.6 + ny],
          [cx + dx, cy + dy],
          [cx + dx * 0.6 - nx, cy + dy * 0.6 - ny],
          [cx - nx * 0.5, cy - ny * 0.5]
        ], (x, y) => {
          const dist = Math.hypot((x - cx) / 8, (y - cy) / 29);
          if (dist > 0.78) return pick(RED, 0.85 - (y - cy) / 60 * 0.4, x, y, 0.2);
          return pick(WOOD, 0.78 - dist * 0.25 + (hash(x, y) - 0.5) * 0.1, x, y, 0.2);
        });
        seg(cx + dx * 0.22, cy + dy * 0.22, cx + dx * 0.65, cy + dy * 0.65, WOOD[4], 1);
      }
    }, K, 1);

    // Glossy red/brass propeller spinner cone
    part(() => {
      ell(cx, cy, 8.6, 8.6, RED, 0.2);
      ell(cx - 1, cy - 1, 5.2, 5.0, (x, y, u, v, dd) => {
        const l = 0.25 + 0.75 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * Math.sqrt(1 - dd));
        return pick(RED, l + 0.14, x, y, 0.15);
      });
      px(cx - 3, cy - 3, W);
      px(cx - 2, cy - 3, W);
      px(cx - 3, cy - 2, RED[5]);
      // Spinner base brass flange
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + ang * 0.5;
        px(cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 6.5, BRASS[4]);
      }
    }, K, 1);
  }

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(t) * 5.0);

    // Speed breeze streaks trailing behind biplane
    for (let i = 0; i < 3; i++) {
      const ph = ((f * 2 + i * 16) % 48) / 48;
      const sx = Math.round(34 - ph * 22);
      const len = Math.round(14 - Math.abs(ph - 0.5) * 16);
      const sy = 50 + i * 26 + dy;
      if (len >= 3 && sx >= 6) {
        part(() => {
          seg(sx, sy, sx + len, sy, i % 2 === 0 ? WIND[3] : WIND[2], 2);
          seg(sx + 2, sy + 1, sx + len - 2, sy + 1, WIND[0], 1);
        }, 0);
      }
    }

    // Stamp baked high-bit biplane body
    stampLayer(bodyBuf, dy);

    // Fluttering red aviator scarf trailing out of cockpit
    part(() => {
      const sw1 = Math.sin(t * 4) * 2.5;
      const sw2 = Math.cos(t * 4) * 3.5;
      seg(64, 62 + dy, 54, 63 + dy + sw1, RED[3], 3.5);
      seg(54, 63 + dy + sw1, 45, 65 + dy + sw2, RED[2], 2.5);
      seg(64, 61 + dy, 54, 62 + dy + sw1, RED[5], 1);
    }, K, 1);

    // Animated nose propeller right at cowling front
    drawProp(135, 81 + dy, f);

    // Crisp twinkling sun glint on upper wing leading edge & windshield
    const g = (f + 10) % 48;
    if (g < 10) {
      const r = [0, 2, 4, 5, 5, 3, 2, 1, 0, 0][g];
      if (r > 0) {
        const sx = 86, sy = 41 + dy;
        part(() => {
          seg(sx - r, sy, sx + r, sy, BRASS[5], 1);
          seg(sx, sy - r, sx, sy + r, BRASS[5], 1);
          px(sx, sy, W);
          px(sx - 1, sy, W); px(sx + 1, sy, W);
          px(sx, sy - 1, W); px(sx, sy + 1, W);
        }, 0);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_propeller_biplane_hi;
},
function(){
const veh_rescue_helicopter_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#211226");
  const W = hex("#ffffff");
  const RED = ramp(["#4f0c1f", "#7d152a", "#b02232", "#db353c", "#f55c51", "#ff907a", "#ffc7b3"]);
  const CREAM = ramp(["#7589a6", "#9bb0c9", "#c2d4e6", "#e0ecf5", "#f5faff", "#ffffff"]);
  const GLASS = ramp(["#11273d", "#1d4669", "#347aa6", "#64b3db", "#a8e4fa", "#e6f9ff"]);
  const STEEL = ramp(["#222738", "#39425c", "#596787", "#8494b3", "#b4c3d9", "#e3ecf7"]);
  const AMBER = ramp(["#6b300d", "#ab5815", "#e08e1f", "#ffd147", "#fff4a8"]);
  const WIND = ramp(["#6d92b5", "#a4c9e8", "#d6edff", "#ffffff"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, colOrRmp, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrRmp === "number") px(x, y, colOrRmp);
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrRmp, l, x, y, d || 0.24));
        }
      }
    }
  }
  function poly(pts, colOrFn, d) {
    let lo = N, hi = 0, lx = N, hx = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0]; if (q[0] > hx) hx = q[0];
    }
    const sy = Math.max(1, hi - lo), sx = Math.max(1, hx - lx);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const scan = y + 0.03;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= scan) !== (b[1] <= scan)) xs.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) {
          if (typeof colOrFn === "number") px(x, y, colOrFn);
          else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y));
          else {
            const l = 1 - ((y - lo) / sy * 0.72 + (x - lx) / sx * 0.28);
            px(x, y, pick(colOrFn, l, x, y, d || 0.28));
          }
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function stampLayer(buf, dy) {
    for (let y = 8; y < N - 8; y++) {
      const sy = y - dy;
      if (sy < 8 || sy >= N - 8) continue;
      const src = sy * N, dst = y * N;
      for (let x = 8; x < N - 8; x++) {
        const c = buf[src + x];
        if (c) main[dst + x] = c;
      }
    }
  }

  // Pre-bake static fuselage, skids, boom & cockpit
  const bodyBuf = new Uint32Array(N * N);
  function bakeBody() {
    main.fill(0);

    // Far landing skid behind cabin
    part(() => {
      seg(86, 106, 83, 121, STEEL[2], 4.5);
      seg(119, 106, 117, 121, STEEL[2], 4.5);
      seg(67, 121, 134, 121, STEEL[1], 5);
      seg(134, 121, 141, 116, STEEL[2], 4);
      seg(68, 120, 132, 120, STEEL[3], 1.5);
    }, K, 1);

    // Swept vertical tail fin & tapered tail boom
    part(() => {
      // Swept vertical stabilizer
      poly([[22, 72], [25, 42], [35, 42], [47, 68], [41, 87], [26, 84]], (x, y) => {
        const v = (y - 42) / 45;
        return pick(RED, 0.9 - v * 0.62 - (x - 22) / 30 * 0.14, x, y, 0.25);
      });
      poly([[24, 52], [41, 49], [44, 57], [24, 60]], CREAM, 0.2);
      seg(26, 43, 34, 43, RED[6], 2);
      // Small horizontal tailplane winglet
      poly([[37, 75], [56, 72], [61, 80], [42, 83]], RED, 0.25);
      seg(39, 75, 56, 73, RED[5], 1.5);
      // Tapered structural tail boom
      poly([[36, 70], [77, 63], [81, 83], [36, 82]], (x, y) => {
        const v = (y - 63) / 20;
        const seam = (x === 52 || x === 66) ? -0.15 : 0;
        return pick(RED, 0.94 - v * 0.78 + seam, x, y, 0.25);
      });
      poly([[37, 75], [78, 72], [79, 77], [37, 79]], CREAM, 0.2);
      seg(38, 71, 75, 64, RED[6], 2);
      seg(38, 81, 78, 82, RED[0], 2);
      // Rivet highlights along boom
      for (const rx of [45, 58, 70]) { px(rx, 69, RED[6]); px(rx, 80, RED[0]); }
    }, K, 1);

    // Turbine roof cowling hump & main rotor shaft
    part(() => {
      poly([[68, 57], [76, 43], [113, 45], [123, 60]], (x, y) => {
        const v = (y - 43) / 17;
        return pick(RED, 0.92 - v * 0.6, x, y, 0.24);
      });
      seg(76, 44, 111, 46, RED[6], 2);
      // Metallic turbine exhaust port
      rect(71, 47, 11, 8, STEEL[2]);
      rect(72, 48, 9, 6, STEEL[0]);
      seg(73, 48, 80, 48, STEEL[4], 1);
      // Intake grille louver lines
      for (let gx = 99; gx <= 109; gx += 3) seg(gx, 49, gx, 54, RED[0], 1);
      // Rotor mast & swashplate collar
      rect(93, 30, 9, 17, STEEL[2]);
      seg(95, 31, 95, 45, STEEL[5], 2);
      seg(100, 31, 100, 45, STEEL[0], 1.5);
      rect(89, 37, 17, 4, STEEL[3]);
      seg(90, 37, 105, 37, STEEL[5], 1);
    }, K, 1);

    // Rounded rescue cabin fuselage with painted door panel, rivets & rescue emblem
    part(() => {
      poly([
        [63, 61], [80, 50], [112, 50], [130, 60], [142, 76],
        [142, 95], [130, 108], [100, 112], [73, 106], [62, 89]
      ], (x, y) => {
        const v = (y - 50) / 62;
        const spec = (y > 54 && y < 60 && x > 76 && x < 120) ? 0.16 : 0;
        const panel = (x === 100 && y > 54 && y < 106) ? -0.18 : 0;
        return pick(RED, 0.96 - v * 0.8 + spec + panel, x, y, 0.22);
      });
      // Sweeping white rescue stripe wrapping lower body
      poly([[63, 81], [103, 84], [141, 82], [141, 92], [103, 94], [64, 91]], (x, y) => {
        const v = (y - 81) / 13;
        return pick(CREAM, 0.95 - v * 0.42, x, y, 0.2);
      });
      seg(64, 80, 140, 81, RED[0], 1);
      seg(65, 92, 139, 93, RED[0], 1);
      // Curved shoulder highlight
      seg(81, 52, 110, 52, RED[6], 2.5);
      seg(85, 54, 107, 54, W, 1);
      // Deep belly shadow
      seg(75, 105, 101, 110, RED[0], 3);
      seg(101, 110, 128, 106, RED[0], 2.5);
      // Rescue emblem cross badge on sliding side door
      rect(73, 68, 22, 22, CREAM[4]);
      rect(73, 68, 22, 1, CREAM[5]);
      rect(73, 89, 22, 1, CREAM[1]);
      rect(81, 71, 6, 16, RED[3]);
      rect(76, 76, 16, 6, RED[3]);
      rect(82, 72, 4, 2, RED[5]);
      // Side door recess frame & latch handle
      seg(101, 55, 101, 103, RED[0], 1.5);
      rect(96, 85, 4, 3, STEEL[1]);
      px(97, 85, STEEL[5]);
      // Step rail rivets under door
      for (const rx of [78, 86, 94, 108, 116]) {
        px(rx, 99, RED[6]);
        px(rx + 1, 100, RED[0]);
      }
      // Nose searchlight bezel dome
      ell(136, 94, 5.8, 5.2, STEEL[1]);
      ell(137, 94, 4.2, 3.8, AMBER, 0.2);
      px(136, 92, W);
    }, K, 1);

    // Panoramic curved cyan glass bubble cockpit
    part(() => {
      poly([[103, 57], [122, 57], [136, 71], [137, 82], [122, 84], [103, 81]], (x, y) => {
        const v = (y - 57) / 27;
        const u = (x - 103) / 34;
        return pick(GLASS, 0.88 - v * 0.62 - u * 0.16, x, y, 0.25);
      });
      // Faint pilot seat silhouette behind tint
      poly([[108, 66], [116, 66], [118, 79], [108, 79]], GLASS[0]);
      // Steel cabin center divider mullion
      seg(121, 57, 126, 83, STEEL[0], 3);
      seg(122, 58, 127, 82, STEEL[3], 1);
      // Glossy diagonal glass specular bands
      seg(107, 62, 118, 59, GLASS[5], 3);
      seg(108, 64, 115, 61, W, 2);
      seg(106, 70, 116, 64, GLASS[4], 2);
      seg(126, 65, 132, 71, GLASS[4], 2);
      px(129, 69, W);
    }, K, 1);

    // Foreground sturdy tubular landing skid with clamps
    part(() => {
      seg(76, 106, 71, 126, STEEL[2], 5.5);
      seg(115, 106, 110, 126, STEEL[2], 5.5);
      seg(76, 106, 71, 125, STEEL[5], 2);
      seg(115, 106, 110, 125, STEEL[5], 2);
      // Collar clamps
      rect(73, 106, 6, 4, STEEL[0]);
      rect(112, 106, 6, 4, STEEL[0]);
      // Horizontal runner bar + upturned bumper toe
      seg(57, 126, 132, 126, STEEL[2], 7);
      seg(132, 126, 141, 119, STEEL[2], 6);
      seg(59, 124, 130, 124, STEEL[5], 2);
      seg(59, 128, 131, 128, STEEL[0], 2);
      // Safety bumper cap
      ell(142, 118, 3.0, 2.8, RED[4]);
      px(141, 117, W);
    }, K, 1);

    bodyBuf.set(main);
  }
  bakeBody();

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const dy = Math.round(Math.sin(t) * 6.0);
    const beaconOn = (f % 16) < 7;

    // Animated downwash air-ring ripples beneath skids
    const ph = (f % 16) / 16;
    const wy = 136 + dy + Math.round(ph * 10);
    if (wy < N - 8) {
      const rx = 28 + Math.round(ph * 14);
      part(() => {
        for (let i = -3; i <= 3; i += 2) {
          seg(96 + i * 10 - rx * 0.18, wy, 96 + i * 10 + rx * 0.18, wy, ph < 0.5 ? WIND[3] : WIND[1], 2);
        }
        seg(72, wy + 4, 122, wy + 4, WIND[0], 1);
      }, 0);
    }

    // Spinning 4-blade tail rotor behind tail fin
    part(() => {
      const ta = f * Math.PI / 3;
      const cx = 27, cy = 65 + dy;
      for (let b = 0; b < 4; b++) {
        const th = ta + b * Math.PI / 2;
        const dx = Math.cos(th) * 14.2;
        const dy2 = Math.sin(th) * 14.2;
        seg(cx, cy, cx + dx, cy + dy2, b % 2 === 0 ? STEEL[4] : STEEL[2], 4);
        seg(cx + dx * 0.72, cy + dy2 * 0.72, cx + dx * 0.96, cy + dy2 * 0.96, RED[4], 3);
      }
      ell(cx, cy, 4.8, 4.8, STEEL, 0.2);
      px(cx - 1, cy - 1, W);
    }, K, 1);

    // Stamp baked helicopter body
    stampLayer(bodyBuf, dy);

    // Tail fin warning beacon light with pulsing glint rays
    part(() => {
      ell(30, 38 + dy, 4.5, 4.2, beaconOn ? AMBER : RED);
      if (beaconOn) {
        px(29, 36 + dy, W); px(30, 36 + dy, W);
        seg(30, 29 + dy, 30, 32 + dy, AMBER[3], 2);
        seg(21, 38 + dy, 24, 38 + dy, AMBER[3], 2);
        seg(36, 38 + dy, 39, 38 + dy, AMBER[3], 2);
      }
    }, K, 1);

    // Pulsing nose searchlight sparkle cone tip
    if (f % 12 < 6) {
      part(() => {
        seg(142, 92 + dy, 148, 94 + dy, AMBER[4], 1.5);
        seg(142, 96 + dy, 148, 96 + dy, AMBER[3], 1.5);
        px(138, 93 + dy, W);
      }, 0);
    }

    // Main overhead spinning rotor disk motion-blur arc segments
    const rcy = 28 + dy;
    const rcx = 97;
    part(() => {
      for (let i = 0; i < 20; i++) {
        if ((i + f) % 2 !== 0) continue;
        const a0 = (i / 20) * Math.PI * 2 + f * 0.35;
        const a1 = a0 + 0.28;
        seg(rcx + Math.cos(a0) * 44, rcy + Math.sin(a0) * 6.0, rcx + Math.cos(a1) * 48, rcy + Math.sin(a1) * 6.4, i % 4 === 1 ? WIND[3] : WIND[1], 2);
      }
    }, 0);

    // Spinning cross-shaped main rotor blades with safety tip stripes
    const spin = f * Math.PI / 4;
    const rx1 = Math.cos(spin) * 49.0, ry1 = Math.sin(spin) * 6.2;
    const rx2 = Math.cos(spin + Math.PI / 2) * 49.0, ry2 = Math.sin(spin + Math.PI / 2) * 6.2;
    part(() => {
      // Back/secondary blade pair
      seg(rcx, rcy, rcx - rx2, rcy - ry2, STEEL[1], 5);
      seg(rcx, rcy, rcx + rx2, rcy + ry2, STEEL[3], 5);
      seg(rcx + rx2 * 0.85, rcy + ry2 * 0.85, rcx + rx2 * 0.98, rcy + ry2 * 0.98, RED[4], 4);
      seg(rcx - rx2 * 0.85, rcy - ry2 * 0.85, rcx - rx2 * 0.98, rcy - ry2 * 0.98, RED[4], 4);
      // Primary blade pair with crisp edge glint
      seg(rcx, rcy, rcx - rx1, rcy - ry1, STEEL[2], 6.5);
      seg(rcx, rcy, rcx + rx1, rcy + ry1, STEEL[4], 6.5);
      seg(rcx + rx1 * 0.22, rcy + ry1 * 0.22, rcx + rx1 * 0.78, rcy + ry1 * 0.78, W, 1.5);
      seg(rcx + rx1 * 0.84, rcy + ry1 * 0.84, rcx + rx1 * 0.98, rcy + ry1 * 0.98, RED[4], 5);
      seg(rcx - rx1 * 0.84, rcy - ry1 * 0.84, rcx - rx1 * 0.98, rcy - ry1 * 0.98, RED[4], 5);
      // Machined hub cap dome
      ell(rcx, rcy, 9.5, 5.6, STEEL, 0.2);
      ell(rcx - 1, rcy - 1, 5.2, 2.8, STEEL[5]);
      px(rcx - 2, rcy - 2, W);
    }, K, 1);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_rescue_helicopter_hi;
},
function(){
const veh_steam_train_red_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1a1121");
  const W = hex("#ffffff");
  const IRON = ramp(["#151424", "#24243b", "#3a3c5c", "#595d82", "#848cb0", "#bcc4de"]);
  const RED = ramp(["#4f0c1e", "#82162b", "#b82433", "#de3a3e", "#f76557", "#ff9e8a", "#ffd1c2"]);
  const BRASS = ramp(["#4d260b", "#824514", "#bd7220", "#ebaa36", "#ffe06e", "#fff6bd"]);
  const STEEL = ramp(["#2c3547", "#48546e", "#70809e", "#9fb0cc", "#d1dff0", "#f2f7fc"]);
  const GLASS = ramp(["#162d42", "#265073", "#4689b5", "#86cef2", "#d8f6ff"]);
  const PUFF = ramp(["#76839e", "#9aa8c4", "#c3cee3", "#e3eaf5", "#f5f8fc", "#ffffff"]);
  const WOOD = ramp(["#301b14", "#54301f", "#7d4a2d", "#ab6b42"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, colOrRmp, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrRmp === "number") px(x, y, colOrRmp);
        else if (typeof colOrRmp === "function") px(x, y, colOrRmp(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.18 + 0.82 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrRmp, l, x, y, d || 0.25));
        }
      }
    }
  }
  function poly(pts, colOrFn, d) {
    let lo = N, hi = 0, lx = N, hx = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0]; if (q[0] > hx) hx = q[0];
    }
    const sy = Math.max(1, hi - lo), sx = Math.max(1, hx - lx);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const scan = y + 0.03;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= scan) !== (b[1] <= scan)) xs.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) {
          if (typeof colOrFn === "number") px(x, y, colOrFn);
          else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y));
          else {
            const l = 1 - ((y - lo) / sy * 0.72 + (x - lx) / sx * 0.28);
            px(x, y, pick(colOrFn, l, x, y, d || 0.26));
          }
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function stampLayer(buf, dy) {
    for (let y = 8; y < N - 8; y++) {
      const sy = y - dy;
      if (sy < 8 || sy >= N - 8) continue;
      const src = sy * N, dst = y * N;
      for (let x = 8; x < N - 8; x++) {
        const c = buf[src + x];
        if (c) main[dst + x] = c;
      }
    }
  }

  // Pre-bake static track bed and locomotive upper body
  const trackBuf = new Uint32Array(N * N);
  const locoBuf = new Uint32Array(N * N);

  function bakeStatic() {
    main.fill(0);
    // Steel rail & timber sleepers
    part(() => {
      for (let x = 22; x <= 140; x += 14) {
        poly([[x, 141], [x + 8, 141], [x + 10, 146], [x - 2, 146]], (px0, py0) =>
          pick(WOOD, 0.8 - (py0 - 141) / 5 * 0.6 + (hash(px0, py0) - 0.5) * 0.14, px0, py0, 0.2));
      }
      seg(18, 138, 146, 138, STEEL[1], 5);
      seg(19, 136, 145, 136, STEEL[4], 2);
      seg(19, 135, 145, 135, STEEL[5], 1);
      seg(18, 140, 146, 140, IRON[0], 1.5);
    }, K, 1);
    trackBuf.set(main);

    main.fill(0);
    // Polished brass steam dome & tiny whistle valve
    part(() => {
      ell(84, 71, 11.2, 12.6, BRASS, 0.22);
      rect(73, 73, 22, 11, BRASS[2]);
      seg(76, 65, 83, 62, BRASS[5], 2);
      px(79, 64, W);
      // Little brass safety valve peg
      rect(82, 57, 4, 4, BRASS[3]);
      px(83, 57, BRASS[5]);
    }, K, 1);

    // Classic flared chimney smokestack with scrolled brass crown
    part(() => {
      poly([[104, 53], [123, 53], [119, 77], [108, 77]], (x, y) => {
        const u = (x - 104) / 19;
        return pick(IRON, 0.2 + 0.78 * Math.max(0, 1 - Math.abs(u - 0.34) * 2.1), x, y, 0.25);
      });
      // Ornate flared brass rim crown
      poly([[99, 45], [128, 45], [124, 55], [103, 55]], (x, y) => {
        const u = (x - 99) / 29;
        const spec = Math.max(0, 1 - Math.abs(u - 0.32) * 2.6);
        return pick(BRASS, 0.25 + spec * 0.72 - (y - 45) / 10 * 0.16, x, y, 0.2);
      });
      seg(101, 47, 126, 47, BRASS[5], 2);
      seg(103, 54, 124, 54, BRASS[0], 1);
      px(106, 46, W);
    }, K, 1);

    // Riveted cylindrical iron boiler barrel with brass bands & smokebox door
    part(() => {
      for (let y = 73; y <= 112; y++) {
        const v = (y - 73) / 39;
        // Cylindrical specular sheen centered near upper-third
        const sheen = Math.exp(-Math.pow((v - 0.17) / 0.14, 2)) * 0.55;
        const baseL = 0.78 - v * 0.78 + sheen;
        for (let x = 64; x <= 125; x++) {
          const grain = (hash(x, y) - 0.5) * 0.06;
          px(x, y, pick(IRON, baseL + grain, x, y, 0.22));
        }
      }
      // Rivet rows & brass handrail along boiler side
      seg(68, 86, 118, 86, BRASS[4], 1.5);
      for (const rx of [75, 97, 118]) px(rx, 86, BRASS[0]);
      // Three gleaming brass boiler straps
      for (const bx of [76, 98, 117]) {
        for (let y = 73; y <= 111; y++) {
          const v = (y - 73) / 38;
          const sheen = Math.exp(-Math.pow((v - 0.18) / 0.15, 2)) * 0.45;
          px(bx - 1, y, IRON[0]);
          px(bx, y, pick(BRASS, 0.78 - v * 0.65 + sheen, bx, y, 0.18));
          px(bx + 1, y, pick(BRASS, 0.72 - v * 0.68 + sheen, bx + 1, y, 0.18));
          px(bx + 2, y, IRON[0]);
        }
      }
      // Front bolted smokebox face disk
      ell(124, 92, 9.5, 19.0, IRON, 0.2);
      ell(124, 92, 5.4, 10.6, (x, y, u, v, dd) =>
        pick(IRON, 0.22 + 0.7 * Math.max(0, -0.4 * u - 0.55 * v + 0.7 * Math.sqrt(1 - dd)), x, y, 0.2));
      for (let a = 0; a < 8; a++) {
        const ang = a * Math.PI / 4;
        px(124 + Math.cos(ang) * 7.8, 92 + Math.sin(ang) * 14.5, STEEL[4]);
      }
      // Ornate brass headlamp mounted on smokebox front
      ell(132, 77, 6.2, 6.2, BRASS, 0.2);
      ell(133, 77, 3.8, 4.2, BRASS[5]);
      px(132, 75, W);
    }, K, 1);

    // Classic crimson driver cab with gold trim, nameplate & arched glass pane
    part(() => {
      for (let y = 59; y <= 111; y++) {
        const v = (y - 59) / 52;
        for (let x = 23; x <= 68; x++) {
          const u = (x - 23) / 45;
          let l = 0.85 - v * 0.45 - Math.abs(u - 0.45) * 0.26;
          if (x < 27 || x > 64) l -= 0.28;
          if (y < 63) l += 0.16;
          px(x, y, pick(RED, l, x, y, 0.25));
        }
      }
      // Gold horizontal waist trim stripe
      rect(24, 91, 44, 3, BRASS[3]);
      rect(24, 94, 44, 1, BRASS[0]);
      // Ornate brass builder plaque
      rect(34, 97, 23, 9, BRASS[1]);
      rect(36, 99, 19, 5, BRASS[4]);
      seg(37, 99, 54, 99, BRASS[5], 1);
      // Corner rivets
      for (const ry of [66, 75, 84, 102]) { px(26, ry, RED[6]); px(65, ry, RED[0]); }
      // Arched brass-framed glass cab pane
      poly([[32, 66], [59, 66], [59, 87], [32, 87]], BRASS[3]);
      rect(34, 68, 23, 17, GLASS[1]);
      for (let y = 68; y < 85; y++) {
        for (let x = 34; x < 57; x++) {
          const diag = (x - 34) + (y - 68);
          let col = GLASS[1];
          if (diag > 6 && diag < 12) col = GLASS[3];
          else if (diag >= 12 && diag < 16) col = GLASS[4];
          else if (y > 80) col = GLASS[0];
          px(x, y, col);
        }
      }
      seg(36, 71, 44, 69, W, 1.5);
      // Small brass side grab rail
      seg(67, 68, 67, 105, BRASS[4], 1.5);
    }, K, 1);

    // Overhanging arched iron cab roof with ventilator cap
    part(() => {
      poly([[16, 61], [23, 51], [67, 51], [74, 61]], (x, y) => {
        const v = (y - 51) / 10;
        return pick(IRON, 0.9 - v * 0.68, x, y, 0.25);
      });
      rect(38, 47, 15, 4, IRON[2]);
      seg(24, 53, 66, 53, IRON[5], 2);
      seg(18, 60, 72, 60, IRON[0], 2);
    }, K, 1);

    // Crimson lower chassis frame, rear coupling & front angled cowcatcher (pilot)
    part(() => {
      rect(21, 111, 114, 11, RED[2]);
      for (let x = 21; x <= 135; x++) {
        px(x, 111, RED[5]); px(x, 112, RED[4]);
        px(x, 120, RED[1]); px(x, 121, RED[0]);
      }
      // Rear coupling bracket
      rect(16, 113, 6, 9, STEEL[2]);
      seg(17, 114, 20, 114, STEEL[4], 1);
      // Front angled cowcatcher (pilot) with steel ribs
      poly([[132, 112], [148, 134], [123, 134], [123, 112]], (x, y) =>
        pick(RED, 0.8 - (y - 112) / 22 * 0.55, x, y, 0.25));
      for (let r = 0; r < 4; r++) {
        seg(127 + r * 3, 115, 131 + r * 4, 133, r % 2 === 0 ? STEEL[3] : STEEL[1], 1.5);
      }
      // Round red buffer knob
      rect(133, 105, 6, 6, STEEL[2]);
      ell(140, 108, 3.2, 4.2, RED[3]);
      px(139, 106, RED[6]);
    }, K, 1);

    // Steel piston cylinder housing on front side
    part(() => {
      rect(107, 109, 18, 12, IRON[2]);
      seg(108, 110, 124, 110, STEEL[4], 2);
      seg(108, 120, 124, 120, IRON[0], 1.5);
      px(110, 114, BRASS[4]); px(121, 114, BRASS[4]);
    }, K, 1);

    locoBuf.set(main);
  }
  bakeStatic();

  function drawWheel(cx, cy, r, ang) {
    part(() => {
      ell(cx, cy, r, r, STEEL, 0.2);
      ell(cx, cy, r - 2.6, r - 2.6, RED, 0.2);
      ell(cx, cy, r - 4.8, r - 4.8, IRON[0]);
      // 6 rotating spokes
      for (let s = 0; s < 6; s++) {
        const a = ang + (s * Math.PI) / 3;
        seg(cx, cy, cx + Math.cos(a) * (r - 3.6), cy + Math.sin(a) * (r - 3.6), RED[3], 2.5);
      }
      // Counterweight crescent
      const ca = ang + Math.PI;
      ell(cx + Math.cos(ca) * (r - 6.8), cy + Math.sin(ca) * (r - 6.8), 3.6, 3.6, RED[1]);
      // Brass axle hub
      ell(cx, cy, 4.6, 4.6, BRASS, 0.2);
      px(cx - 1, cy - 1, W);
    }, K, 1);
  }

  function renderFrame(f) {
    main.fill(0);
    const chug = (f % 12 === 2 || f % 12 === 3 || f % 12 === 8 || f % 12 === 9) ? -2 : 0;
    const ang = (f * Math.PI * 2) / 24;

    // Animated billowing round ivory steam puffs drifting up-left from chimney
    for (let p = 0; p < 4; p++) {
      const life = ((f + p * 12) % 48) / 48;
      if (life > 0.94) continue;
      const sx = 112 - life * 72 - Math.sin(life * 5.2) * 3.5;
      const sy = 44 - life * 26 - Math.sin(life * Math.PI) * 6;
      const rad = 7.0 + Math.sin(life * Math.PI) * 9.5;
      if (sy - rad < 6 || sx - rad < 6) continue;
      part(() => {
        ell(sx, sy, rad + 1.5, rad * 0.88 + 1, PUFF, 0.35);
        ell(sx + rad * 0.4, sy - rad * 0.18, rad * 0.72, rad * 0.64, PUFF, 0.35);
        ell(sx - rad * 0.32, sy - rad * 0.26, rad * 0.56, rad * 0.48, PUFF, 0.3);
        px(Math.round(sx - 2), Math.round(sy - rad * 0.45), W);
      }, IRON[3], 1);
    }

    // Track bed static stamp
    stampLayer(trackBuf, 0);

    // Locomotive chugging body
    stampLayer(locoBuf, chug);

    // Warm glowing headlamp beam glint
    if (f % 12 < 6) {
      part(() => {
        seg(140, 74 + chug, 146, 72 + chug, BRASS[5], 1.5);
        seg(141, 78 + chug, 148, 78 + chug, BRASS[4], 2);
        seg(140, 82 + chug, 145, 84 + chug, BRASS[3], 1.5);
      }, 0);
    }

    // Three spoked crimson wheels turning smoothly
    drawWheel(40, 123, 14.5, ang);
    drawWheel(77, 123, 14.5, ang);
    drawWheel(111, 125, 11.8, ang * 1.25);

    // Orbiting polished steel coupling rod linking wheels
    const ox = Math.round(Math.cos(ang) * 5.6);
    const oy = Math.round(Math.sin(ang) * 5.6);
    part(() => {
      seg(40 + ox, 123 + oy, 77 + ox, 123 + oy, STEEL[3], 6);
      seg(77 + ox, 123 + oy, 110 + ox, 121 + oy, STEEL[3], 4.5);
      seg(40 + ox, 121 + oy, 77 + ox, 121 + oy, W, 1.5);
      seg(77 + ox, 121 + oy, 109 + ox, 119 + oy, STEEL[5], 1.5);
      ell(40 + ox, 123 + oy, 3.6, 3.6, BRASS, 0.2);
      ell(77 + ox, 123 + oy, 3.6, 3.6, BRASS, 0.2);
      ell(110 + ox, 121 + oy, 2.8, 2.8, BRASS[4]);
    }, K, 1);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_steam_train_red_hi;
},
function(){
const veh_rubber_raft_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1d1624");
  const W = hex("#ffffff");
  const YELLOW = ramp(["#6b320b", "#9e5111", "#d47f17", "#f2b21d", "#ffda47", "#fff28c", "#fffad1"]);
  const FLOOR = ramp(["#402a10", "#69461a", "#96692a", "#bf8e3f", "#e0b765"]);
  const ORANGE = ramp(["#5e1610", "#9c281a", "#d94a29", "#f77842", "#ffab7a"]);
  const OAR = ramp(["#112854", "#1d448a", "#2e6ec2", "#529de8", "#91d0ff", "#d9f3ff"]);
  const WATER = ramp(["#10305c", "#1a4f8a", "#2c7ab8", "#50abd9", "#94d9f2", "#def8ff"]);
  const STEEL = ramp(["#2c3545", "#515e75", "#8393ab", "#c4d4e6", "#eef5fc"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrRmp, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrRmp === "number") px(x, y, colOrRmp);
        else if (typeof colOrRmp === "function") px(x, y, colOrRmp(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrRmp, l, x, y, d || 0.25));
        }
      }
    }
  }
  function poly(pts, colOrFn, d) {
    let lo = N, hi = 0, lx = N, hx = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0]; if (q[0] > hx) hx = q[0];
    }
    const sy = Math.max(1, hi - lo), sx = Math.max(1, hx - lx);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const scan = y + 0.03;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= scan) !== (b[1] <= scan)) xs.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) {
          if (typeof colOrFn === "number") px(x, y, colOrFn);
          else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y));
          else {
            const l = 1 - ((y - lo) / sy * 0.68 + (x - lx) / sx * 0.32);
            px(x, y, pick(colOrFn, l, x, y, d || 0.26));
          }
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function stampLayer(buf, dy) {
    for (let y = 8; y < N - 8; y++) {
      const sy = y - dy;
      if (sy < 8 || sy >= N - 8) continue;
      const src = sy * N, dst = y * N;
      for (let x = 8; x < N - 8; x++) {
        const c = buf[src + x];
        if (c) main[dst + x] = c;
      }
    }
  }

  // Pre-bake detailed yellow inflatable raft hull centered at (82, 82)
  const hullBuf = new Uint32Array(N * N);
  function bakeHull() {
    main.fill(0);
    const cy = 78;

    part(() => {
      // Plump lower & upper inflatable yellow hull rings
      ell(82, cy + 12, 58.0, 27.5, YELLOW, 0.25);
      ell(82, cy + 3, 58.5, 25.5, YELLOW, 0.22);

      // Sculpted coral-orange rub-strake bumper band around outer tube
      for (let x = 26; x <= 138; x++) {
        const u = (x - 82) / 58.0;
        if (Math.abs(u) >= 0.99) continue;
        const ym = Math.round(cy + 14 + Math.sqrt(1 - u * u) * 22.0);
        const shade = 0.78 - Math.abs(u) * 0.35;
        px(x, ym - 1, pick(ORANGE, shade + 0.12, x, ym - 1, 0.2));
        px(x, ym, pick(ORANGE, shade, x, ym, 0.2));
        px(x, ym + 1, pick(ORANGE, shade - 0.12, x, ym + 1, 0.2));
        px(x, ym + 2, ORANGE[1]);
        px(x, ym + 3, ORANGE[0]);
      }

      // Welded air-chamber seam lines
      for (const sx of [51, 82, 113]) {
        const u = (sx - 82) / 58.0;
        const ys = cy + 2 + Math.sqrt(Math.max(0, 1 - u * u)) * 25.5;
        seg(sx, ys - 11, sx, ys + 10, YELLOW[0], 1.5);
        seg(sx - 1.5, ys - 10, sx - 1.5, ys + 9, YELLOW[5], 1);
      }

      // Recessed warm ribbed inflated floor panels inside raft
      ell(82, cy, 42.0, 15.8, FLOOR, 0.22);
      for (let fx = 49; fx <= 115; fx += 9) {
        seg(fx, cy - 10, fx, cy + 10, FLOOR[0], 2);
        seg(fx + 2, cy - 9, fx + 2, cy + 9, FLOOR[3], 1.5);
        seg(fx + 3, cy - 9, fx + 3, cy + 9, FLOOR[4], 1);
      }

      // Two plump yellow inflated thwart benches
      for (const bx of [65, 99]) {
        ell(bx, cy, 6.4, 14.0, (x, y, u, v) => {
          const l = 0.72 - u * 0.24 - v * 0.22;
          return pick(YELLOW, l, x, y, 0.22);
        });
        seg(bx - 2.5, cy - 10, bx - 2.5, cy + 5, YELLOW[5], 1.5);
        seg(bx + 4.5, cy - 7, bx + 4.5, cy + 8, YELLOW[0], 1.5);
      }

      // Glossy curved rubber rim highlight along top back tube
      for (let x = 35; x <= 129; x++) {
        const u = (x - 82) / 55.0;
        if (Math.abs(u) >= 0.99) continue;
        const hy = Math.round(cy - Math.sqrt(1 - u * u) * 21.8);
        px(x, hy, x < 92 ? W : YELLOW[6]);
        px(x, hy + 1, YELLOW[6]);
        px(x, hy + 2, YELLOW[5]);
      }

      // Crisp inner cockpit contact shadow ring
      for (let x = 42; x <= 122; x++) {
        const u = (x - 82) / 42.0;
        if (Math.abs(u) >= 0.99) continue;
        const iy = Math.round(cy - Math.sqrt(1 - u * u) * 15.2);
        px(x, iy, YELLOW[0]);
        px(x, iy + 1, FLOOR[0]);
      }

      // Welded steel D-ring mounts & draped rescue grab-rope loops
      for (let i = 0; i < 3; i++) {
        const lx = 44 + i * 25;
        const ly = cy + 18 + (i === 1 ? 6 : 2);
        const rx = lx + 24;
        const ry = cy + 18 + (i === 1 ? 6 : i === 0 ? 6 : 2);
        seg(lx, ly, (lx + rx) / 2, Math.max(ly, ry) + 6, ORANGE[3], 2.5);
        seg((lx + rx) / 2, Math.max(ly, ry) + 6, rx, ry, ORANGE[2], 2.5);
        seg(lx + 1, ly - 1, (lx + rx) / 2, Math.max(ly, ry) + 5, ORANGE[4], 1);
        ell(lx, ly, 3.0, 2.5, STEEL[2]); px(lx, ly - 1, W);
        ell(rx, ry, 3.0, 2.5, STEEL[2]); px(rx, ry - 1, W);
      }

      // Air valve cap patch & brushed steel oarlock mounts
      ell(124, cy + 5, 4.2, 2.8, STEEL[0]);
      ell(124, cy + 5, 2.6, 1.8, STEEL[3]);
      px(123, cy + 4, W);
      ell(58, cy - 17, 4.6, 3.2, STEEL[1]); px(57, cy - 18, STEEL[4]);
      ell(94, cy + 19, 5.2, 3.8, STEEL[1]); px(93, cy + 18, W);
    }, K, 1);

    hullBuf.set(main);
  }
  bakeHull();

  function drawOar(hx, hy, bx, by, ang) {
    part(() => {
      // Cylindrical cobalt shaft + specular streak
      seg(hx, hy, bx, by, OAR[2], 5.5);
      seg(hx, hy - 1.5, bx, by - 1.5, OAR[5], 1.5);
      // Black rubber ergonomic grip handle
      const gx = hx - Math.cos(ang) * 7, gy = hy - Math.sin(ang) * 7;
      seg(gx, gy, hx, hy, K, 6.5);
      seg(gx, gy - 1, hx, hy - 1, STEEL[2], 1.5);
      // Sculpted wide curved paddle blade
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      poly([
        [bx + nx * 4.2, by + ny * 4.2],
        [bx + dx * 12 + nx * 9.5, by + dy * 12 + ny * 9.5],
        [bx + dx * 24 + nx * 6.5, by + dy * 24 + ny * 6.5],
        [bx + dx * 25 - nx * 6.5, by + dy * 25 - ny * 6.5],
        [bx + dx * 12 - nx * 9.5, by + dy * 12 - ny * 9.5],
        [bx - nx * 4.2, by - ny * 4.2]
      ], (x, y) => {
        const u = ((x - bx) * dx + (y - by) * dy) / 25;
        return pick(OAR, 0.86 - u * 0.35 - ((x - bx) * nx + (y - by) * ny) / 22, x, y, 0.25);
      });
      seg(bx + dx * 3, by + dy * 3, bx + dx * 19, by + dy * 19, OAR[4], 2);
      px(Math.round(bx + dx * 16 + nx * 2), Math.round(by + dy * 16 + ny * 2), W);
    }, K, 1);
  }

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 4.2);
    const sweep = Math.sin(t * 2) * 0.24;

    // Back scrolling cerulean wave crest peeking behind raft
    part(() => {
      for (let x = 16; x <= 147; x++) {
        const top = 92 + Math.sin(x * 0.095 + t * 2) * 5.2;
        const bot = 122;
        for (let y = Math.round(top); y <= bot; y++) {
          const d = y - top;
          let col = d < 3 ? WATER[5] : d < 8 ? WATER[4] : d < 16 ? WATER[2] : WATER[1];
          if (d < 2 && ((x + f) % 14) < 7) col = W;
          px(x, y, col);
        }
      }
    }, K, 1);

    // Far blue oar sweeping behind raft edge
    const angB = -2.2 + sweep;
    drawOar(58, 66 + bob, 58 + Math.cos(angB) * 29, 66 + bob + Math.sin(angB) * 21, angB);

    // Stamp baked detailed inflatable raft hull
    stampLayer(hullBuf, bob);

    // Front curling layered river waves with ivory foam highlights
    part(() => {
      for (let x = 14; x <= 149; x++) {
        const u = (x - 82) / 68;
        if (Math.abs(u) > 1) continue;
        const crest = 109 + Math.sin(x * 0.11 - t * 2) * 5.0 + u * u * 7;
        const bot = 138 - u * u * 18;
        if (bot < crest) continue;
        for (let y = Math.round(crest); y <= Math.round(bot); y++) {
          const d = y - crest;
          let col = d < 3 ? WATER[5] : d < 8 ? WATER[4] : d < 15 ? WATER[3] : d < 22 ? WATER[2] : WATER[1];
          if (y > bot - 4) col = WATER[0];
          if (d > 6 && d < 20 && ((x - f * 2 + Math.round(y * 0.8)) % 22 + 22) % 22 < 5) col = WATER[4];
          px(x, y, col);
        }
      }
      // Sculpted curling white foam caps
      for (let i = 0; i < 5; i++) {
        const fx = 28 + ((i * 25 + Math.floor(f * 1.4)) % 100);
        const fy = Math.round(118 + Math.sin(fx * 0.11 - t * 2) * 4);
        seg(fx, fy, fx + 10, fy, W, 2);
        seg(fx + 2, fy + 2, fx + 8, fy + 2, WATER[4], 1);
      }
    }, K, 1);

    // Foreground sweeping blue oar dipping across front wave
    const angF = 0.85 - sweep * 1.4;
    drawOar(94, 96 + bob, 94 + Math.cos(angF) * 26, 96 + bob + Math.sin(angF) * 18, angF);

    // Crisp bouncing water splash droplets near paddle blade tip
    const sp = f % 24;
    if (sp < 13) {
      const lift = Math.sin((sp / 13) * Math.PI) * 12;
      part(() => {
        ell(128 + sp * 0.9, 120 - lift, 3.0, 3.0, WATER[5]);
        px(127 + sp * 0.9, 119 - lift, W);
        ell(134 + sp * 0.5, 125 - lift * 0.7, 2.2, 2.2, W);
      }, WATER[1], 1);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_rubber_raft_hi;
},
function(){
const veh_wooden_rowboat_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#21141c");
  const W = hex("#ffffff");
  const WOOD = ramp(["#2e1812", "#4d281a", "#733e23", "#9c592e", "#c47b43", "#e3a364", "#f7ce92"]);
  const INNER = ramp(["#241312", "#3b1f18", "#593022", "#78442e"]);
  const OAR = ramp(["#4f2b16", "#7a4622", "#ab6c36", "#d69958", "#f2c885"]);
  const BRASS = ramp(["#59360e", "#99611a", "#d69a2c", "#ffd95e", "#fff4b0"]);
  const WATER = ramp(["#113245", "#1c506b", "#2d7894", "#54aac0", "#95d9e3", "#e3fbff"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrRmp, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrRmp === "number") px(x, y, colOrRmp);
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.42 * u - 0.58 * v + 0.69 * nz);
          px(x, y, pick(colOrRmp, l, x, y, d || 0.24));
        }
      }
    }
  }
  function poly(pts, colOrFn, d) {
    let lo = N, hi = 0, lx = N, hx = 0;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1];
      if (q[0] < lx) lx = q[0]; if (q[0] > hx) hx = q[0];
    }
    const sy = Math.max(1, hi - lo), sx = Math.max(1, hx - lx);
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const scan = y + 0.03;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= scan) !== (b[1] <= scan)) xs.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) {
          if (typeof colOrFn === "number") px(x, y, colOrFn);
          else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y));
          else {
            const l = 1 - ((y - lo) / sy * 0.68 + (x - lx) / sx * 0.32);
            px(x, y, pick(colOrFn, l, x, y, d || 0.26));
          }
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function stampLayer(buf, dy) {
    for (let y = 8; y < N - 8; y++) {
      const sy = y - dy;
      if (sy < 8 || sy >= N - 8) continue;
      const src = sy * N, dst = y * N;
      for (let x = 8; x < N - 8; x++) {
        const c = buf[src + x];
        if (c) main[dst + x] = c;
      }
    }
  }

  // Pre-bake rich wood-grained clinker rowboat hull
  const boatBuf = new Uint32Array(N * N);
  function bakeBoat() {
    main.fill(0);

    // Interior cavity, curved structural oak ribs & cedar thwarts
    part(() => {
      poly([[24, 68], [43, 60], [82, 56], [121, 60], [140, 66], [126, 94], [82, 96], [38, 94]], (x, y) => {
        const grain = (noise(x * 0.08, y * 0.35) - 0.5) * 0.25;
        return pick(INNER, 0.72 - (y - 56) / 40 * 0.55 + grain, x, y, 0.22);
      });
      // Structural ribs inside boat cavity
      for (let rx = 44; rx <= 120; rx += 14) {
        seg(rx, 67, rx, 92, INNER[0], 2.5);
        seg(rx + 2, 68, rx + 2, 91, INNER[3], 1);
      }
      // Far gunwale lip curving gracefully to bow & stern
      seg(26, 67, 82, 58, WOOD[5], 3.5);
      seg(82, 58, 138, 66, WOOD[4], 3.5);
      // Two varnished cedar bench thwarts
      for (const bx of [60, 104]) {
        poly([[bx - 7, 65], [bx + 7, 65], [bx + 9, 88], [bx - 9, 88]], (x, y) => {
          const gr = Math.sin(x * 0.65 + noise(x * 0.2, y * 0.12) * 3) * 0.1;
          return pick(WOOD, 0.82 - (y - 65) / 23 * 0.42 + gr, x, y, 0.2);
        });
        seg(bx - 6, 66, bx + 6, 66, WOOD[6], 2);
      }
      // Brass bow mooring ring
      ell(133, 69, 3.8, 3.8, BRASS, 0.2);
      px(132, 68, W);
    }, K, 1);

    // Overlapping clinker cedar outer hull planks with rivets & wood grain
    part(() => {
      poly([[23, 68], [38, 78], [82, 85], [126, 78], [141, 66], [131, 104], [114, 118], [50, 118], [33, 104]], (x, y) => {
        const u = (x - 82) / 59;
        const v = (y - 68) / 50;
        const grain = (Math.sin(y * 0.72 + noise(x * 0.08, y * 0.14) * 5.2) * 0.09);
        const l = 0.88 - v * 0.62 - Math.abs(u - -0.2) * 0.2 + grain;
        return pick(WOOD, l, x, y, 0.22);
      });
      // Five crisp clinker plank overlap seams with top bevel catch-light
      for (let p = 0; p < 5; p++) {
        const yOff = 78 + p * 8.5;
        for (let x = 26 + p * 4; x <= 138 - p * 4; x++) {
          const u = (x - 82) / (56 - p * 4);
          const sag = (1 - u * u) * 9.0;
          const yy = Math.round(yOff + sag);
          if (yy < 117) {
            px(x, yy, WOOD[0]);
            if (yy - 1 > 68) px(x, yy - 1, p < 2 ? WOOD[5] : WOOD[4]);
            if (yy + 1 < 117) px(x, yy + 1, WOOD[1]);
          }
        }
        // Small iron plank rivets
        for (const rx of [44, 62, 82, 102, 120]) {
          if (rx > 30 + p * 4 && rx < 134 - p * 4) {
            const u = (rx - 82) / (56 - p * 4);
            const ry = Math.round(yOff + (1 - u * u) * 9.0) - 3;
            px(rx, ry, WOOD[0]);
            px(rx + 1, ry - 1, WOOD[5]);
          }
        }
      }
      // Thick foreground gunwale rail
      seg(25, 69, 39, 79, WOOD[6], 4);
      seg(39, 79, 82, 86, WOOD[6], 4);
      seg(82, 86, 125, 79, WOOD[5], 4);
      seg(125, 79, 139, 68, WOOD[5], 4);
      // Dark upturned stern & bow stem cap timbers
      poly([[20, 66], [30, 64], [32, 80], [25, 80]], WOOD[1]);
      poly([[134, 64], [144, 64], [139, 80], [132, 78]], WOOD[1]);
      // Brass oarlock forks
      ell(91, 83, 4.8, 4.2, BRASS, 0.2); px(90, 81, W);
      ell(60, 61, 4.2, 3.6, BRASS, 0.2); px(59, 60, W);
    }, K, 1);

    boatBuf.set(main);
  }
  bakeBoat();

  function drawOar(hx, hy, bx, by, ang) {
    part(() => {
      seg(hx, hy, bx, by, OAR[2], 5.5);
      seg(hx, hy - 1.5, bx, by - 1.5, OAR[4], 1.5);
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      poly([
        [bx + nx * 3.8, by + ny * 3.8],
        [bx + dx * 14 + nx * 8.6, by + dy * 14 + ny * 8.6],
        [bx + dx * 28 + nx * 5.2, by + dy * 28 + ny * 5.2],
        [bx + dx * 28 - nx * 5.2, by + dy * 28 - ny * 5.2],
        [bx + dx * 14 - nx * 8.6, by + dy * 14 - ny * 8.6],
        [bx - nx * 3.8, by - ny * 3.8]
      ], (x, y) => {
        const gr = (noise(x * 0.22, y * 0.22) - 0.5) * 0.22;
        const u = ((x - bx) * dx + (y - by) * dy) / 28;
        return pick(OAR, 0.85 - u * 0.36 + gr, x, y, 0.2);
      });
      seg(bx + dx * 5, by + dy * 5, bx + dx * 22, by + dy * 22, OAR[4], 1.5);
      px(Math.round(bx + dx * 20 + nx * 2), Math.round(by + dy * 20 + ny * 2), W);
    }, K, 1);
  }

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 3.8);
    const stroke = Math.sin(t * 2);
    const sweep = stroke * 0.27;
    const dip = Math.max(0, Math.cos(t * 2)) * 4.5;

    // Back serene lake water oval behind boat
    part(() => {
      ell(82, 115, 60.0, 20.0, WATER[1]);
      for (let x = 28; x <= 136; x++) {
        if (((x + Math.floor(f * 0.9)) % 18) < 8) {
          px(x, Math.round(101 + Math.sin(x * 0.1 + t) * 2), WATER[4]);
        }
      }
    }, K, 1);

    // Far wooden oar sweeping above far gunwale
    const angB = -2.25 + sweep * 0.9;
    drawOar(60, 70 + bob, 60 + Math.cos(angB) * 30, 70 + bob + Math.sin(angB) * 18 - dip * 0.5, angB);

    // Stamp baked wood-grained clinker rowboat
    stampLayer(boatBuf, bob);

    // Calm layered lake water hugging waterline with shimmering highlights
    part(() => {
      for (let x = 22; x <= 142; x++) {
        const u = (x - 82) / 60;
        if (Math.abs(u) > 1) continue;
        const top = 113 + Math.sin(x * 0.11 + t * 2) * 2.8 + u * u * 5;
        const bot = 138 - u * u * 16;
        if (bot < top) continue;
        for (let y = Math.round(top); y <= Math.round(bot); y++) {
          const d = y - top;
          px(x, y, d < 3 ? WATER[4] : d < 9 ? WATER[3] : d < 16 ? WATER[2] : d < 21 ? WATER[1] : WATER[0]);
        }
      }
      // Subtle hull waterline foam wisps
      for (let x = 38; x <= 126; x++) {
        if (((x + Math.floor(f * 0.8)) % 12) < 5) {
          px(x, Math.round(115 + Math.sin(x * 0.11 + t * 2) * 2.2), WATER[5]);
        }
      }
      // Horizontal rippling water glint bars
      for (let i = 0; i < 5; i++) {
        const rx = 34 + ((i * 22 + Math.floor(f * 1.1)) % 82);
        const ry = 121 + (i % 3) * 5;
        seg(rx, ry, rx + 11, ry, i % 2 === 0 ? WATER[5] : WATER[4], 1.5);
      }
    }, K, 1);

    // Foreground wooden oar dipping & rowing smoothly
    const angF = 0.86 - sweep * 1.3;
    drawOar(91, 86 + bob, 91 + Math.cos(angF) * 27, 86 + bob + Math.sin(angF) * 18 + dip, angF);

    // Expanding concentric ripple arcs around blade water entry
    const rPulse = (f % 24) / 24;
    const tx = Math.round(91 + Math.cos(angF) * 48);
    const ty = Math.min(133, Math.max(116, Math.round(86 + bob + Math.sin(angF) * 32 + dip)));
    part(() => {
      const rx = 6 + rPulse * 14;
      for (let a = -1.25; a <= 1.25; a += 0.22) {
        const px0 = tx + Math.cos(a) * rx;
        const py0 = Math.min(136, Math.max(112, ty + Math.sin(a) * rx * 0.42));
        px(px0, py0, rPulse < 0.55 ? W : WATER[5]);
      }
    }, 0);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_wooden_rowboat_hi;
},
function(){
const veh_ufo_saucer_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1b122b");
  const W = hex("#ffffff");
  const METAL = ramp(["#252c42", "#3e4b69", "#607091", "#899ab8", "#b8c8de", "#e0ebf7", "#f7fbff"]);
  const DOME = ramp(["#153552", "#225a80", "#388bb3", "#64c0e0", "#a6ecfa", "#e3fcff"]);
  const ALIEN = ramp(["#1b4a3c", "#2d7d60", "#52b886", "#8ee8ab"]);
  const BEAM = ramp(["#3a5f94", "#64b6e3", "#9ee8ff", "#e8fbff"]);
  const BRASS = ramp(["#593810", "#99641e", "#d99b30", "#ffe06e"]);
  const LAMPS = [
    ramp(["#691229", "#d92b4c", "#ff7a8c", "#ffd6dc"]),
    ramp(["#7d430f", "#f0991f", "#ffdb57", "#fff7c2"]),
    ramp(["#12593e", "#28c273", "#7df2a8", "#d9ffe6"]),
    ramp(["#14427a", "#269eff", "#80d6ff", "#dcf4ff"]),
    ramp(["#541b69", "#d442f5", "#f59eff", "#fce0ff"]),
    ramp(["#7d430f", "#f0991f", "#ffdb57", "#fff7c2"]),
    ramp(["#12593e", "#28c273", "#7df2a8", "#d9ffe6"]),
    ramp(["#14427a", "#269eff", "#80d6ff", "#dcf4ff"]),
    ramp(["#691229", "#d92b4c", "#ff7a8c", "#ffd6dc"])
  ];

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.18 + 0.82 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.24));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    if (r < 1) return;
    part(() => {
      seg(x - r, y, x + r, y, c, 1);
      seg(x, y - r, x, y + r, c, 1);
      px(x, y, W);
      px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W);
    }, 0);
  }

  // Pre-bake brushed chrome saucer dish
  const hullBuf = new Uint32Array(N * N);
  function bakeHull() {
    main.fill(0);
    const cy = 82;

    // Lower stabilizer landing pads
    part(() => {
      ell(49, cy + 20, 5.8, 4.4, METAL, 0.25);
      ell(115, cy + 20, 5.8, 4.4, METAL, 0.25);
      ell(82, cy + 25, 29.0, 12.2, (x, y, u, v, dd) => {
        const l = 0.25 + 0.65 * Math.max(0, -0.35 * u - 0.5 * v + 0.72 * Math.sqrt(1 - dd));
        return pick(METAL, l * 0.85, x, y, 0.24);
      });
    }, K, 1);

    // Lower brushed-silver saucer dish with radial armor seams
    part(() => {
      ell(82, cy + 7, 65.0, 24.5, (x, y, u, v, dd) => {
        const nz = Math.sqrt(1 - dd);
        // Anisotropic chrome sheen ribbon
        const ribbon = Math.exp(-Math.pow((u + 0.28) / 0.26, 2)) * 0.25;
        let l = 0.2 + 0.68 * Math.max(0, -0.45 * u - 0.45 * v + 0.74 * nz) + ribbon;
        if (v > 0.4 && v < 0.56) l += 0.14;
        return pick(METAL, l, x, y, 0.22);
      });
      // Radial plate seams & rivets
      for (const sx of [38, 60, 82, 104, 126]) {
        seg(sx, cy + 12, 82 + (sx - 82) * 0.42, cy + 27, METAL[0], 1.5);
        px(sx + 1, cy + 13, METAL[5]);
      }
      // Crisp beveled chrome outer lip highlight
      for (let x = 19; x <= 145; x++) {
        const u = (x - 82) / 64.5;
        if (Math.abs(u) >= 0.99) continue;
        const ey = Math.round(cy + 7 + Math.sqrt(1 - u * u) * 18.2);
        px(x, ey - 1, METAL[6]);
        px(x, ey, METAL[4]);
        px(x, ey + 1, METAL[2]);
      }
    }, K, 1);

    // Upper polished chrome deck skirt & waist ring
    part(() => {
      ell(82, cy - 2, 64.0, 22.8, (x, y, u, v, dd) => {
        const nz = Math.sqrt(1 - dd);
        const band = Math.exp(-Math.pow((u + 0.38 - v * 0.2) / 0.22, 2)) * 0.34;
        const l = 0.22 + 0.72 * Math.max(0, -0.42 * u - 0.62 * v + 0.66 * nz) + band;
        return pick(METAL, l, x, y, 0.2);
      });
      // Radial riveted armor deck lines
      for (const dx of [-42, -21, 0, 21, 42]) {
        seg(82 + dx * 0.52, cy - 14, 82 + dx * 1.12, cy + 5, METAL[1], 1.5);
        seg(82 + dx * 0.52 + 1.5, cy - 14, 82 + dx * 1.12 + 1.5, cy + 4, METAL[5], 1);
        px(82 + dx * 0.9, cy + 2, METAL[0]);
      }
      // Raised dark-steel cockpit collar bezel
      ell(82, cy - 10, 38.0, 13.8, METAL[1]);
      ell(82, cy - 10, 34.5, 11.2, METAL[0]);
      // Crisp specular highlight rim left edge
      for (let x = 23; x <= 84; x++) {
        const u = (x - 82) / 62.0;
        const ry = Math.round(cy - 2 - Math.sqrt(Math.max(0, 1 - u * u)) * 20.4);
        px(x, ry, x < 64 ? W : METAL[6]);
        px(x, ry + 1, METAL[6]);
      }
    }, K, 1);

    hullBuf.set(main);
  }
  bakeHull();

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(t) * 6.0);
    const cy = 82 + bob;
    const pulse = (f % 16) / 16;

    // Expanding glowing sci-fi levitation rings underneath thruster
    for (let k = 0; k < 2; k++) {
      const ph = ((f + k * 8) % 16) / 16;
      const ry = cy + 31 + Math.round(ph * 22);
      const rx = 24 + ph * 19;
      if (ry > N - 8) continue;
      part(() => {
        for (let a = -0.25; a <= Math.PI + 0.25; a += 0.14) {
          const px0 = 82 + Math.cos(a) * rx;
          const py0 = ry + Math.sin(a) * (rx * 0.2);
          px(px0, py0, ph < 0.45 ? BEAM[3] : ph < 0.78 ? BEAM[2] : BEAM[1]);
          if (ph < 0.5) px(px0, py0 + 1, BEAM[1]);
        }
      }, 0);
    }

    // Stamp pre-baked chrome saucer hull shifted by bob
    for (let y = 8; y < N - 8; y++) {
      const sy = y - bob;
      if (sy < 8 || sy >= N - 8) continue;
      const src = sy * N, dst = y * N;
      for (let x = 8; x < N - 8; x++) {
        const c = hullBuf[src + x];
        if (c) main[dst + x] = c;
      }
    }

    // Glowing cyan ion thruster core underneath belly
    part(() => {
      ell(82, cy + 27, 19.0, 7.6, pulse < 0.5 ? BEAM[2] : BEAM[1]);
      ell(82, cy + 27, 11.2, 4.4, pulse < 0.5 ? W : BEAM[3]);
      px(82, cy + 26, W);
    }, METAL[0], 0);

    // Crystal glass bubble dome with cute green alien pilot inside
    part(() => {
      ell(82, cy - 17, 31.8, 30.2, DOME, 0.24);
      // Trim dome smoothly into waist collar curve
      for (let y = cy - 8; y <= cy + 16; y++) {
        for (let x = 48; x <= 116; x++) {
          const u = (x - 82) / 33.0;
          const cut = cy - 8 + Math.sqrt(Math.max(0, 1 - u * u)) * 9.5;
          if (y > cut) temp[y * N + x] = 0;
        }
      }
      // Faint cute alien pilot head & shoulders behind glass tint
      ell(82, cy - 20, 8.8, 10.0, ALIEN, 0.2);
      ell(82, cy - 8, 10.8, 5.8, ALIEN[0]);
      // Classic large glossy dark alien eyes
      ell(78, cy - 19, 2.4, 3.0, K);
      ell(86, cy - 19, 2.4, 3.0, K);
      px(77, cy - 20, DOME[5]); px(85, cy - 20, DOME[5]);
      // Tiny cockpit console blink dots
      px(73, cy - 7, f % 12 < 6 ? LAMPS[1][2] : LAMPS[1][1]);
      px(91, cy - 7, f % 16 < 8 ? LAMPS[2][2] : LAMPS[2][1]);
      // Curved glossy glass specular reflections
      seg(61, cy - 29, 71, cy - 39, W, 4);
      seg(58, cy - 18, 61, cy - 26, DOME[5], 3.5);
      px(73, cy - 41, DOME[5]);
      // Moving diagonal glass sheen streak
      const sh = 46 + (f % 48) * 1.4;
      if (sh >= 54 && sh <= 108) {
        seg(sh, cy - 36, sh - 8, cy - 18, DOME[5], 2);
      }
      // Subtle right bounce highlight
      seg(104, cy - 26, 106, cy - 14, DOME[4], 2);
    }, K, 1);

    // slender antenna mast on dome roof with blinking ruby bulb
    part(() => {
      seg(82, cy - 46, 82, cy - 55, METAL[3], 2.5);
      ell(82, cy - 57, 3.6, 3.6, f % 12 < 6 ? LAMPS[0][3] : LAMPS[0][1]);
      if (f % 12 < 6) px(81, cy - 58, W);
    }, K, 1);

    // 9 sequential jewel-like chasing equator lamps in metallic bezels
    const active = Math.floor(f / 3) % 9;
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 0.12 + (i / 8) * (Math.PI * 0.76);
      const lx = Math.round(82 + Math.cos(Math.PI - a) * 55.0);
      const ly = Math.round(cy + 6 + Math.sin(a) * 12.2);
      const lit = (i === active) || ((i + 8) % 9 === active && (f % 3) < 2);
      const pal = LAMPS[i];
      part(() => {
        ell(lx, ly, 5.4, 4.6, BRASS[0]);
        ell(lx, ly, 4.2, 3.5, lit ? pal[3] : pal[1]);
        ell(lx - 0.5, ly - 0.5, 2.2, 1.8, lit ? W : pal[2]);
      }, K, 1);
    }

    // Twinkling star glints around hovering UFO
    const s1 = f % 24;
    if (s1 < 8) star(28, cy - 24, [0, 2, 4, 5, 4, 2, 1, 0][s1], DOME[4]);
    const s2 = (f + 12) % 24;
    if (s2 < 8) star(136, cy - 18, [0, 2, 4, 5, 3, 2, 1, 0][s2], LAMPS[1][2]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return veh_ufo_saucer_hi;
},
function(){
const nat_palm_tree_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1f1520");
  const W = hex("#fffce8");
  const TRUNK = ramp(["#301a14", "#4f2b1c", "#734227", "#995e36", "#bf814e", "#e0ab74"]);
  const NUT = ramp(["#241210", "#422116", "#693620", "#8f5130", "#b87448"]);
  const LEAF = ramp(["#0f3020", "#1a4d2c", "#2c7336", "#4b9e3d", "#7bc94a", "#b4ed68", "#e3ff99"]);
  const SAND = ramp(["#87582c", "#b57e3e", "#d9a959", "#f0cc7a", "#fff0ad"]);
  const SHELL = ramp(["#bf7a8e", "#f0b6c4", "#fff0f4"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.26));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-bake sandy beach islet & curved fibrous diamond-ring palm trunk
  const baseBuf = new Uint32Array(N * N);
  function bakeBase() {
    main.fill(0);

    // Golden beach mound with tiny shell, pebbles & grass tufts
    part(() => {
      ell(68, 136, 40.0, 12.6, (x, y, u, v, dd) => {
        const nz = Math.sqrt(1 - dd);
        const speck = (hash(x, y) - 0.5) * 0.16;
        const l = 0.22 + 0.78 * Math.max(0, -0.4 * u - 0.65 * v + 0.64 * nz) + speck;
        return pick(SAND, l, x, y, 0.28);
      });
      // Soft tiny pink shell & shore pebble
      ell(46, 136, 3.6, 2.5, SHELL, 0.2);
      ell(87, 138, 3.2, 2.0, ramp(["#5c5966", "#9a96a8", "#d4d2e0"]), 0.2);
      // Small grass blades flanking base
      seg(41, 134, 35, 123, LEAF[4], 2);
      seg(44, 134, 46, 121, LEAF[2], 2);
      seg(92, 133, 97, 122, LEAF[4], 2);
      seg(95, 134, 102, 127, LEAF[3], 1.5);
    }, K, 1);

    baseBuf.set(main);
  }
  bakeBase();

  function drawTrunk(crownX) {
    part(() => {
      const segs = 17;
      for (let i = 0; i <= segs; i++) {
        const u = i / segs;
        const tx = 65 + Math.sin(u * Math.PI * 0.66) * 20 + (u > 0.45 ? (u - 0.45) * 1.8 * (crownX - 85) : 0);
        const ty = 134 - u * 78;
        const rad = 13.0 - u * 4.5;
        ell(tx, ty, rad, 6.2, (x, y, ux, vy, dd) => {
          const nz = Math.sqrt(1 - dd);
          const fiber = (hash(Math.round(x * 0.7), y) - 0.5) * 0.14;
          const l = 0.18 + 0.8 * Math.max(0, -0.52 * ux - 0.45 * vy + 0.72 * nz) + fiber;
          return pick(TRUNK, l, x, y, 0.26);
        });
        // Carved overlapping palm bark ring seam
        if (i < segs) {
          for (let dx = Math.ceil(-rad + 2); dx <= Math.floor(rad - 2); dx++) {
            const arc = Math.cos((dx / rad) * 1.2) * 1.8;
            px(tx + dx, ty + 3.2 + arc, dx < 1 ? TRUNK[1] : TRUNK[0]);
            px(tx + dx, ty + 1.8 + arc, dx < -1 ? TRUNK[5] : TRUNK[3]);
          }
        }
      }
      // Flared gripping surface roots
      seg(53, 134, 48, 139, TRUNK[2], 5);
      seg(76, 134, 83, 139, TRUNK[1], 5);
      seg(65, 135, 66, 140, TRUNK[3], 4);
    }, K, 1);
  }

  function frond(ox, oy, ang, len, droop, sway, back) {
    part(() => {
      const steps = 28;
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const a = ang + sway * u * u;
        pts.push([ox + Math.cos(a) * len * u, oy + Math.sin(a) * len * u + droop * u * u]);
      }
      const dirX = Math.cos(ang) >= 0 ? 1 : -1;
      // Individual feathered palm leaflets curving downward
      for (let i = 3; i < steps; i++) {
        const u = i / steps;
        const [bx, by] = pts[i];
        const lLen = Math.sin(u * Math.PI) * 23.0 + 4.5;
        const tx = bx + dirX * lLen * 0.24 + sway * 4.5 * u;
        const ty = by + lLen;
        const colMain = back ? (u < 0.5 ? LEAF[2] : LEAF[1]) : (i % 2 === 0 ? LEAF[3] : LEAF[4]);
        const colTip = back ? LEAF[0] : LEAF[2];
        const mx = bx + dirX * lLen * 0.14 + sway * 2.0 * u;
        const my = by + lLen * 0.52;
        seg(bx, by, mx, my, colMain, 3.5);
        seg(mx, my, tx, ty, colTip, 2);
        // Sunlit upward serrated feather notches on foreground fronds
        if (!back && i < steps - 4) {
          seg(bx, by, bx + dirX * 3.5, by - lLen * 0.28, u > 0.22 && u < 0.8 ? LEAF[5] : LEAF[4], 2);
        }
        // Bright sunlit catch-line on upper edge of leaflet
        if (!back && i % 3 === 0) seg(bx, by + 2, mx, my, LEAF[5], 1);
      }
      // Arching sunlit central midrib spine
      for (let i = 0; i < steps; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        seg(x0, y0, x1, y1, back ? LEAF[3] : (i < steps * 0.65 ? LEAF[6] : LEAF[5]), 3.5);
        if (!back) seg(x0, y0 + 1.5, x1, y1 + 1.5, LEAF[2], 1);
      }
    }, K, 1);
  }

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const sw = Math.sin(t) * 0.14;
    const crownX = 85 + Math.sin(t) * 2.4;
    const crownY = 55;

    // Sandy beach mound static stamp
    for (let i = 0; i < N * N; i++) if (baseBuf[i]) main[i] = baseBuf[i];

    // Dark recessed rear palm fronds
    frond(crownX, crownY, -2.55, 50, 22, sw * 0.9, true);
    frond(crownX, crownY, -0.55, 50, 22, sw * 0.8, true);
    frond(crownX, crownY, -1.62, 38, 7, sw * 1.1, true);

    // Gracefully curved segmented brown trunk
    drawTrunk(crownX);

    // Lush sweeping foreground palm fronds
    frond(crownX, crownY - 2, -2.92, 54, 31, sw * 1.2, false);
    frond(crownX, crownY - 2, -2.18, 52, 16, sw * 1.0, false);
    frond(crownX, crownY - 2, -0.92, 52, 16, sw * 1.0, false);
    frond(crownX, crownY - 2, -0.18, 54, 31, sw * 1.25, false);

    // Three plump glossy husked coconuts nestled under crown
    const nuts = [
      [crownX - 9, crownY + 8],
      [crownX + 9, crownY + 8],
      [crownX, crownY + 13]
    ];
    for (let i = 0; i < nuts.length; i++) {
      const [nx, ny] = nuts[i];
      part(() => {
        ell(nx, ny, 8.6, 8.2, (x, y, u, v, dd) => {
          const nz = Math.sqrt(1 - dd);
          const fiber = (hash(x, y) - 0.5) * 0.12;
          const l = 0.18 + 0.82 * Math.max(0, -0.45 * u - 0.58 * v + 0.67 * nz) + fiber;
          return pick(NUT, l, x, y, 0.22);
        });
        // Three tiny husk dimples & sunlit specular dot
        px(nx - 3, ny - 3, W);
        px(nx - 2, ny - 3, TRUNK[5]);
        px(nx + 2, ny + 4, NUT[0]);
      }, K, 1);
    }

    // Subtle sunlit breeze sparkle near upper-left frond
    const gl = f % 24;
    if (gl < 8) {
      const r = [0, 2, 4, 3, 1, 0, 0, 0][gl];
      if (r > 0) {
        const gx = Math.round(48 + Math.sin(t) * 2), gy = 33;
        part(() => {
          seg(gx - r, gy, gx + r, gy, LEAF[6], 1);
          seg(gx, gy - r, gx, gy + r, LEAF[6], 1);
          px(gx, gy, W);
        }, 0);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_palm_tree_hi;
},
function(){
const nat_bamboo_stalks_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#16211b");
  const W = hex("#f7fff0");
  const CULM = ramp(["#0f2e1e", "#1c5230", "#2f7d40", "#52ad50", "#84d468", "#c2f299"]);
  const NODE = ramp(["#4a522a", "#99a654", "#d1dc84", "#f5fabf"]);
  const LEAF = ramp(["#0e2b1f", "#18472e", "#2b733e", "#4da34d", "#82d162", "#c2f291"]);
  const MOSS = ramp(["#1a2e20", "#2c5432", "#4c8546", "#80ba5c"]);
  const STONE = ramp(["#2c3342", "#515b70", "#828ea6", "#b8c3d9"]);
  const MOTE = hex("#ebff99");

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrRmp, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrRmp === "number") px(x, y, colOrRmp);
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrRmp, l, x, y, d || 0.26));
        }
      }
    }
  }
  function poly(pts, colOrFn, d) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const scan = y + 0.03;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= scan) !== (b[1] <= scan)) xs.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) {
          if (typeof colOrFn === "number") px(x, y, colOrFn);
          else px(x, y, colOrFn(x, y));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function leaf(ox, oy, ang, len, wid, dark) {
    part(() => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      const mx = ox + dx * len * 0.42, my = oy + dy * len * 0.42;
      const tx = ox + dx * len, ty = oy + dy * len;
      poly([[ox, oy], [mx + nx * wid, my + ny * wid], [tx, ty], [mx - nx * wid, my - ny * wid]], (x, y) => {
        const side = (x - ox) * nx + (y - oy) * ny;
        const dist = ((x - ox) * dx + (y - oy) * dy) / len;
        let l = (dark ? 0.42 : 0.72) + (side < 0 ? 0.14 : -0.1) - dist * 0.18;
        return pick(LEAF, l, x, y, 0.24);
      });
      // Crisp central midrib highlight
      seg(ox + dx, oy + dy, tx - dx * 4, ty - dy * 4, dark ? LEAF[3] : LEAF[5], 1.5);
      if (!dark) px(mx - nx * wid * 0.45, my - ny * wid * 0.45, W);
    }, K, 1);
  }

  function stalk(bx, byTop, byBot, w, lean, nodes, sway) {
    part(() => {
      for (let y = byBot; y >= byTop; y--) {
        const u = (byBot - y) / Math.max(1, byBot - byTop);
        const cx = bx + lean * u + sway * u * u;
        for (let i = Math.floor(-w); i <= Math.ceil(w); i++) {
          const v = (i + w) / (2 * w);
          // Silky cylindrical bamboo sheen centered slightly left-of-middle
          const spec = Math.exp(-Math.pow((v - 0.28) / 0.18, 2)) * 0.3;
          const grain = (hash(Math.round(cx + i), Math.floor(y * 0.5)) - 0.5) * 0.05;
          px(cx + i, y, pick(CULM, 0.85 - v * 0.72 + spec + grain, Math.round(cx + i), y, 0.18));
        }
      }
      // Raised pale-ivory ringed bamboo nodes with subtle dark collars
      for (const nu of nodes) {
        const ny = Math.round(byBot - (byBot - byTop) * nu);
        const cx = bx + lean * nu + sway * nu * nu;
        for (let i = Math.floor(-w - 2); i <= Math.ceil(w + 2); i++) {
          const v = (i + w + 2) / (2 * (w + 2));
          px(cx + i, ny - 2, CULM[0]);
          px(cx + i, ny - 1, pick(NODE, 0.9 - v * 0.45, Math.round(cx + i), ny - 1, 0.15));
          px(cx + i, ny, pick(NODE, 0.75 - v * 0.45, Math.round(cx + i), ny, 0.15));
          px(cx + i, ny + 1, CULM[0]);
          px(cx + i, ny + 2, CULM[1]);
        }
      }
      // Hollow cut top opening ring
      const tx = bx + lean + sway;
      ell(tx, byTop, w + 0.8, 3.6, NODE[2]);
      ell(tx, byTop, w - 1.8, 1.8, CULM[0]);
    }, K, 1);
  }

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const sw1 = Math.sin(t) * 3.4;
    const sw2 = Math.sin(t + 1.1) * 2.8;
    const sw3 = Math.sin(t + 2.2) * 3.8;
    const leafSw = Math.sin(t + 0.5) * 0.14;

    // Grounded mossy stone mound cradling bamboo trio
    part(() => {
      ell(82, 134, 39.0, 9.2, MOSS, 0.28);
      ell(74, 131, 26.0, 5.2, MOSS[3]);
      ell(56, 135, 8.6, 5.4, STONE, 0.24);
      ell(106, 136, 6.8, 4.2, STONE, 0.24);
    }, K, 1);

    // Back-layer dark teal bamboo leaves
    leaf(50, 67, -2.55 + leafSw, 28, 6.2, true);
    leaf(111, 74, -0.4 + leafSw, 28, 6.0, true);
    leaf(82, 46, -2.0 + leafSw * 0.8, 26, 5.8, true);

    // Three staggered jade-green bamboo culms
    stalk(55, 50, 134, 6.6, -7.2, [0.24, 0.5, 0.76], sw1);
    stalk(106, 60, 134, 6.0, 7.6, [0.28, 0.57, 0.84], sw3);
    stalk(79, 36, 136, 7.8, 2.4, [0.22, 0.45, 0.68, 0.88], sw2);

    // Delicate node twigs + fanned spring-green bamboo leaf clusters
    const bxL = 55 - 7.2 * 0.76 + sw1 * 0.58;
    const bxR = 106 + 7.6 * 0.84 + sw3 * 0.70;
    const bxM = 79 + 2.4 * 0.88 + sw2 * 0.77;
    const bxM2 = 79 + 2.4 * 0.68 + sw2 * 0.46;

    // Left spray
    part(() => seg(bxL, 70, bxL - 10, 60, CULM[1], 2), K, 0);
    leaf(bxL - 7, 62, -2.75 + leafSw * 1.1, 27, 5.8, false);
    leaf(bxL - 5, 62, 2.65 + leafSw * 1.2, 24, 5.4, false);
    leaf(bxL - 7, 60, -1.9 + leafSw, 24, 5.2, false);

    // Center crown spray
    part(() => seg(bxM, 48, bxM + 10, 41, CULM[1], 2), K, 0);
    leaf(bxM - 5, 48, -2.4 + leafSw * 0.9, 27, 6.0, false);
    leaf(bxM + 5, 43, -0.55 + leafSw * 1.0, 29, 6.0, false);
    leaf(bxM + 7, 46, 0.35 + leafSw * 1.2, 24, 5.4, false);

    // Center mid-right spray
    part(() => seg(bxM2 + 5, 70, bxM2 + 14, 60, CULM[1], 2), K, 0);
    leaf(bxM2 + 12, 62, -0.25 + leafSw * 1.3, 27, 5.8, false);
    leaf(bxM2 + 10, 65, 0.75 + leafSw * 1.1, 24, 5.2, false);

    // Right spray
    part(() => seg(bxR + 5, 72, bxR + 14, 63, CULM[1], 2), K, 0);
    leaf(bxR + 12, 65, -0.35 + leafSw * 1.2, 26, 5.8, false);
    leaf(bxR + 12, 67, 0.68 + leafSw * 1.0, 24, 5.2, false);

    // Fresh low sprig sprouting near base left
    leaf(50, 106, 2.7 + leafSw * 0.7, 21, 4.6, false);
    leaf(52, 104, -2.5 + leafSw * 0.7, 19, 4.2, false);

    // Gentle drifting sunlit breeze motes
    for (let i = 0; i < 4; i++) {
      const ph = ((f + i * 12) % 48) / 48;
      const mx = Math.round(32 + ph * 96);
      const my = Math.round(44 + i * 24 + Math.sin(ph * Math.PI * 2 + i) * 7);
      if (ph > 0.1 && ph < 0.9) {
        px(mx, my, i % 2 === 0 ? W : MOTE);
        if (i === 1) { px(mx + 1, my, MOTE); px(mx, my + 1, MOTE); }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_bamboo_stalks_hi;
},
function(){
const nat_weeping_willow_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1b171f");
  const W = hex("#f7fff0");
  const BARK = ramp(["#2c1915", "#4a2a1e", "#6e432a", "#96613e", "#bf875c", "#dbaf84"]);
  const DEEP = ramp(["#0f2e24", "#184735", "#296949", "#428f5d"]);
  const LEAF = ramp(["#16422e", "#266b43", "#429954", "#70c462", "#a8e67e", "#dbffa8"]);
  const TURF = ramp(["#204a2b", "#387338", "#61a84c", "#9bd668"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.26));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function stampLayer(buf) {
    for (let i = 0; i < N * N; i++) if (buf[i]) main[i] = buf[i];
  }

  // Pre-bake gnarled riverside trunk, roots & mossy turf mound
  const trunkBuf = new Uint32Array(N * N);
  const crownBuf = new Uint32Array(N * N);
  function bakeStatic() {
    main.fill(0);
    // Mossy riverside mound
    part(() => {
      ell(82, 138, 39.0, 10.6, TURF, 0.28);
      ell(74, 134, 24.0, 5.2, TURF[3]);
      px(58, 139, TURF[0]); px(106, 138, TURF[0]);
    }, K, 1);
    // Gnarled furrowed bark trunk & flaring roots
    part(() => {
      for (let y = 62; y <= 137; y++) {
        const u = (y - 62) / 75;
        const cx = 82 + Math.sin(u * 3.1) * 3.8;
        const rad = 7.6 + u * 8.6 + (u > 0.78 ? (u - 0.78) * 32 : 0);
        for (let dx = Math.floor(-rad); dx <= Math.ceil(rad); dx++) {
          const v = (dx + rad) / (2 * rad);
          const ridge = Math.sin((dx + Math.sin(y * 0.08) * 2.5) * 0.9) * 0.1;
          px(cx + dx, y, pick(BARK, 0.88 - v * 0.72 + ridge, Math.round(cx + dx), y, 0.22));
        }
      }
      // Deep vertical bark crevices
      seg(76, 80, 74, 118, BARK[0], 2);
      seg(87, 86, 90, 127, BARK[0], 2);
      seg(74, 82, 72, 114, BARK[5], 1);
      // Forking surface roots
      seg(70, 129, 57, 139, BARK[2], 5);
      seg(94, 129, 107, 139, BARK[1], 5);
      seg(79, 131, 82, 141, BARK[3], 4.5);
      // Arching upper main boughs supporting canopy
      seg(79, 70, 50, 52, BARK[2], 7);
      seg(85, 70, 114, 52, BARK[1], 7);
    }, K, 1);
    trunkBuf.set(main);

    main.fill(0);
    // Lush billowing upper canopy dome with rich leaf-cluster texture
    part(() => {
      const puffs = [
        [82, 46, 44, 24], [48, 55, 25, 20], [116, 55, 25, 20],
        [60, 34, 22, 17], [84, 29, 21, 15], [106, 36, 20, 15]
      ];
      for (const [cx, cy, rx, ry] of puffs) {
        ell(cx, cy, rx, ry, (x, y, u, v, dd) => {
          const nz = Math.sqrt(1 - dd);
          const cl = Math.sin(x * 0.28 + Math.cos(y * 0.31) * 2.2) * 0.14;
          const dapple = (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.22;
          const l = 0.14 + 0.72 * Math.max(0, -0.45 * u - 0.62 * v + 0.64 * nz) + cl + dapple;
          return pick(LEAF, l, x, y, 0.28);
        });
      }
      // Sub-cluster foliage shadows & sunlit leaf scallops
      for (const [sx, sy, sr] of [[52, 52, 9], [72, 56, 10], [95, 55, 10], [114, 52, 9]]) {
        ell(sx, sy, sr, sr * 0.62, LEAF[1]);
      }
      for (const [hx, hy, rx, ry] of [[56, 27, 8, 5.5], [82, 22, 9, 5.5], [43, 46, 7, 4.5], [99, 31, 7, 4.5], [68, 39, 7, 4]]) {
        ell(hx, hy, rx, ry, (x, y, u, v) => pick(LEAF, 0.84 - v * 0.24 - u * 0.1 + (hash(x, y) - 0.5) * 0.12, x, y, 0.22));
      }
      for (const [lx, ly] of [[53, 25], [80, 21], [41, 44]]) px(lx, ly, W);
    }, K, 1);
    crownBuf.set(main);
  }
  bakeStatic();

  function drawStrand(bx, by, len, t, phase, tier) {
    const rmp = tier === 0 ? DEEP : LEAF;
    const cMain = tier === 0 ? rmp[1] : tier === 1 ? rmp[2] : rmp[3];
    const cLit = tier === 0 ? rmp[3] : tier === 1 ? rmp[4] : rmp[5];
    const cDark = rmp[0];
    for (let k = 0; k <= len; k += 2) {
      const u = k / len;
      const sway = Math.sin(t + phase - u * 1.45) * (2.6 + u * 6.8);
      const sx = bx + sway;
      const sy = by + k;
      seg(sx, sy, sx, sy + 2, u < 0.22 ? cLit : cMain, 2);
      // Delicate paired willow leaves sprouting along hanging tendril
      if (k % 6 === 2 && u < 0.94) {
        const dir = (k % 12 === 2) ? 1 : -1;
        px(sx + dir * 2, sy, tier === 2 ? cLit : cMain);
        px(sx + dir * 3, sy + 1, cDark);
      }
      if (k + 2 > len) px(sx, sy + 1, cDark);
    }
  }

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;

    // Back deep teal curtain of hanging willow tendrils
    part(() => {
      const xs = [37, 46, 56, 67, 97, 108, 118, 127];
      xs.forEach((x, idx) => drawStrand(x, 62, 58 + (idx % 3) * 9, t, idx * 0.65, 0));
    }, K, 1);

    // Baked trunk, roots & mossy mound
    stampLayer(trunkBuf);

    // Baked upper billowing canopy
    stampLayer(crownBuf);

    // Mid emerald willow curtain draping around sides
    part(() => {
      const xs = [28, 39, 51, 63, 100, 112, 124, 134];
      xs.forEach((x, idx) => {
        const y0 = (idx === 0 || idx === 7) ? 58 : 53;
        const len = (idx === 0 || idx === 7) ? 50 : 62 + (idx % 2) * 8;
        drawStrand(x, y0, len, t, idx * 0.6 + 0.45, 1);
      });
    }, K, 1);

    // Sunlit foreground chartreuse strands framing central trunk opening
    part(() => {
      const xs = [33, 45, 59, 74, 90, 105, 119, 130];
      xs.forEach((x, idx) => {
        const center = (idx === 3 || idx === 4);
        const y0 = center ? 46 : 51;
        const len = center ? 34 : 56 + (idx % 3) * 7;
        drawStrand(x, y0, len, t, idx * 0.55 + 1.15, 2);
      });
    }, K, 1);

    // Drifting sunlit willow pollen motes
    for (let i = 0; i < 4; i++) {
      const ph = ((f + i * 12) % 48) / 48;
      const sx = Math.round(36 + ph * 88);
      const sy = Math.round(44 + i * 24 + Math.sin(ph * Math.PI * 2 + i) * 7);
      if (ph > 0.12 && ph < 0.88) {
        px(sx, sy, i % 2 === 0 ? W : LEAF[5]);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_weeping_willow_hi;
},
function(){
const nat_pink_rose_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#261224");
  const W = hex("#ffffff");
  const PETAL = ramp(["#59112b", "#8a1e44", "#bd3462", "#e35b87", "#fa8eb0", "#ffc4d6", "#ffebf2"]);
  const LEAF = ramp(["#102e1f", "#1c5230", "#307d3f", "#56ad4c", "#8cd968", "#caf59d"]);
  const DEW = ramp(["#3c94ba", "#7cd4f0", "#c9f4ff", "#ffffff"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.42 * u - 0.6 * v + 0.68 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.28));
        }
      }
    }
  }
  function poly(pts, colOrFn, d) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const scan = y + 0.03;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= scan) !== (b[1] <= scan)) xs.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) {
          if (typeof colOrFn === "number") px(x, y, colOrFn);
          else px(x, y, colOrFn(x, y));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    if (r < 1) return;
    part(() => {
      seg(x - r, y, x + r, y, DEW[2], 1);
      seg(x, y - r, x, y + r, DEW[2], 1);
      px(x, y, W); px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W);
    }, 0);
  }

  function roseLeaf(ox, oy, ang, len, wid, litSign) {
    part(() => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const ser = (i % 2 === 1 && i > 1 && i < 9) ? 1.15 : 0.94;
        const w = Math.sin(u * Math.PI) * wid * ser;
        pts.push([ox + dx * len * u + nx * w, oy + dy * len * u + ny * w]);
      }
      for (let i = 9; i >= 1; i--) {
        const u = i / 10;
        const ser = (i % 2 === 1 && i > 1 && i < 9) ? 1.15 : 0.94;
        const w = Math.sin(u * Math.PI) * wid * ser;
        pts.push([ox + dx * len * u - nx * w, oy + dy * len * u - ny * w]);
      }
      poly(pts, (x, y) => {
        const side = ((x - ox) * nx + (y - oy) * ny) * litSign;
        const u = ((x - ox) * dx + (y - oy) * dy) / len;
        let l = (side > 0 ? 0.68 : 0.44) + (1 - u) * 0.14;
        // Subtle lateral veins
        if (Math.abs((u * 5) % 1 - 0.5) < 0.08) l -= 0.12;
        return pick(LEAF, l, x, y, 0.28);
      });
      seg(ox + dx * 2, oy + dy * 2, ox + dx * (len - 5), oy + dy * (len - 5), LEAF[5], 1.5);
    }, K, 1);
  }

  function velvetPetal(cx, cy, rx, ry, baseIdx, midIdx, rimIdx) {
    part(() => {
      ell(cx, cy, rx, ry, (x, y, u, v) => {
        let l = (midIdx / 6) - v * 0.22 - u * 0.12;
        if (v < -0.52) l = rimIdx / 6 + 0.06;
        else if (v > 0.42) l = baseIdx / 6 - 0.04;
        return pick(PETAL, l, x, y, 0.26);
      });
      // Soft curled bright upper lip highlight
      for (let x = Math.floor(cx - rx * 0.7); x <= Math.ceil(cx + rx * 0.7); x++) {
        const u = (x - cx) / rx;
        const py0 = Math.round(cy - Math.sqrt(Math.max(0, 1 - u * u)) * ry);
        px(x, py0, PETAL[Math.min(6, rimIdx + 1)]);
        if (Math.abs(u) < 0.42) px(x, py0 + 1, PETAL[rimIdx]);
      }
    }, PETAL[1], 1);
  }

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const sw = Math.sin(t) * 3.4;
    const bx = 84 + sw;
    const by = 58;
    const breath = Math.sin(t * 2) * 1.4;

    // Arching emerald rose stem with sharp curved thorns
    part(() => {
      for (let i = 0; i <= 48; i++) {
        const u = i / 48;
        const sx = bx - u * 10 - Math.sin(u * Math.PI) * 5;
        const sy = 80 + u * 61;
        seg(sx, sy, sx, sy, LEAF[2], 6);
        px(sx - 2, sy, LEAF[4]);
        px(sx + 2, sy, LEAF[0]);
      }
      // Sharp crimson-tipped rose thorns
      poly([[bx - 8, 98], [bx - 19, 95], [bx - 8, 105]], LEAF[0]);
      seg(bx - 9, 99, bx - 16, 96, PETAL[2], 1.5);
      poly([[bx - 5, 114], [bx + 7, 111], [bx - 5, 121]], LEAF[0]);
      seg(bx - 3, 115, bx + 4, 112, LEAF[2], 1.5);
    }, K, 1);

    // Pair of lush serrated rose leaves flanking stem
    roseLeaf(bx - 7, 106, 2.74 + Math.sin(t + 0.5) * 0.08, 41, 14.5, -1);
    roseLeaf(bx - 3, 113, 0.36 + Math.sin(t + 0.8) * 0.08, 43, 15.2, 1);

    // Pointed emerald calyx sepals cradling the rose bloom
    part(() => {
      poly([[bx - 24, by + 26], [bx - 6, by + 18], [bx + 2, by + 31]], LEAF[3]);
      poly([[bx + 24, by + 26], [bx + 6, by + 18], [bx - 2, by + 31]], LEAF[2]);
      ell(bx, by + 26, 12.2, 8.6, LEAF, 0.25);
      px(bx - 4, by + 23, LEAF[5]);
    }, K, 1);

    // Outer velvet rose silhouette mass
    part(() => {
      ell(bx - 21 - breath, by + 3, 21.0, 19.6, PETAL[3], 0.24);
      ell(bx + 21 + breath, by + 3, 21.0, 19.6, PETAL[2], 0.24);
      ell(bx, by - 11 - breath * 0.5, 25.0, 19.0, PETAL[4], 0.24);
      ell(bx, by + 12, 26.8, 18.2, PETAL[3], 0.24);
    }, K, 1);

    // Layered spiral velvet petals with berry-tinted inner outlines
    velvetPetal(bx - 19 - breath * 0.6, by, 17.2, 16.0, 2, 4, 5);
    velvetPetal(bx + 19 + breath * 0.6, by, 16.8, 15.6, 1, 3, 5);
    velvetPetal(bx, by - 12 - breath * 0.3, 20.0, 13.5, 2, 4, 6);
    velvetPetal(bx, by + 10, 20.6, 13.5, 1, 3, 5);

    // Middle cupped rosette swirl
    velvetPetal(bx - 10, by - 2, 13.2, 11.8, 2, 4, 6);
    velvetPetal(bx + 10, by - 2, 12.4, 11.2, 1, 4, 5);
    velvetPetal(bx, by + 4, 13.8, 9.6, 1, 3, 5);

    // Deep velvety crimson spiral rose heart
    part(() => {
      ell(bx, by - 4, 9.2, 7.6, PETAL[1]);
      ell(bx, by - 5, 5.6, 4.6, PETAL[0]);
      // Curved highlight inner swirl
      seg(bx - 5, by - 6, bx - 2, by - 9, PETAL[6], 1.5);
      seg(bx + 1, by - 2, bx + 4, by - 3, PETAL[4], 1.5);
    }, PETAL[0], 1);

    // Specular sunlit velvet edge touches
    px(bx - 22, by - 10, W); px(bx - 10, by - 21, W);

    // Glistening crystal morning dewdrop resting on right serrated leaf
    const dx = Math.round(bx + 24);
    const dy = 120;
    part(() => {
      ell(dx, dy, 5.4, 4.8, DEW, 0.2);
      px(dx - 2, dy - 2, W); px(dx - 1, dy - 2, W);
      px(dx + 2, dy + 2, DEW[0]);
    }, LEAF[0], 1);

    // Twinkling dewdrop & upper petal prism glints
    const g1 = f % 24;
    if (g1 < 8) star(dx, dy - 2, [0, 2, 4, 5, 4, 2, 1, 0][g1]);
    const g2 = (f + 12) % 24;
    if (g2 < 6) star(Math.round(bx - 17), by - 14, [0, 2, 4, 3, 1, 0][g2]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_pink_rose_hi;
}
]);
