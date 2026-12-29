window.pixelBatch("7261-hi",[
function(){
const folder_color_tab_clip_hi = (() => {
  // 見出し色分けの矢印クリップ束　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.55) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const r = Math.floor(w / 2);
        rect(x - r, y - r, w, w, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }

  function partTo(dest, fn, edgeTop, edgeBot, thickBot = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.52;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dest[i] = temp[i]; continue; }
        const n4 = temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N];
        if (n4) {
          dest[i] = (y > midY || temp[i - N] && !temp[i + N]) ? edgeBot : edgeTop;
        } else if (thickBot > 1 && y > midY && temp[i - N] === 0 && y >= 2 && temp[i - 2 * N]) {
          if (temp[i - N - 1] === 0 && temp[i - N + 1] === 0) continue;
          dest[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Rich multi-stop palettes for enamel arrow clips, kraft folder, laid paper, steel clasps, brass rivets
  const W = rgb("#fffef9");
  const STEEL = R("#252a3b", "#3d455e", "#5b6787", "#7e8cad", "#a5b3d1", "#cbd6eb", "#e8effa", "#ffffff");
  const KRAFT = R("#422a1b", "#613e26", "#7f5434", "#9e6c44", "#bb8658", "#d4a272", "#e7be92", "#f4d7b2");
  const PAPER = R("#8f8377", "#ada294", "#c9bfb0", "#ddd5c8", "#ebe5da", "#f4efe6", "#faf6ef", "#fffdf8");
  const BRASS = R("#4f2f0d", "#7a4c14", "#ad721c", "#d99d2b", "#f4c445", "#ffe078", "#fff5b8");

  const CLIPS = [
    {
      cx: 35, outT: rgb("#5c1622"), outB: rgb("#380b14"),
      r: R("#4a0c18", "#751624", "#a12030", "#c92f3b", "#e64a4c", "#f77368", "#ffa494", "#ffd5cc")
    },
    {
      cx: 66, outT: rgb("#69460e"), outB: rgb("#3d2606"),
      r: R("#4d3006", "#754c0b", "#a16e11", "#cc921b", "#eab62a", "#f8d34a", "#ffeb82", "#fff8c7")
    },
    {
      cx: 97, outT: rgb("#113e2c"), outB: rgb("#092419"),
      r: R("#092b1e", "#124730", "#1c6943", "#298c54", "#42b068", "#6cd182", "#a2edab", "#d6ffda")
    },
    {
      cx: 128, outT: rgb("#14285c"), outB: rgb("#0c183b"),
      r: R("#0e1f4d", "#183378", "#224da6", "#2f6cd1", "#4b8eed", "#7bb4fc", "#aed6ff", "#e0f1ff")
    }
  ];

  // Pre-build static textured kraft folder + stacked index cards into baseBuf
  function buildBase() {
    // Ground ambient shadow strip directly beneath folder base
    for (let y = 139; y <= 143; y++) {
      for (let x = 19; x <= 145; x++) {
        const edge = Math.min(x - 19, 145 - x);
        if (y === 143 && edge < 6) continue;
        if (y === 142 && edge < 2) continue;
        if ((x + y) % 2 === 0 || y <= 141) {
          baseBuf[y * N + x] = y >= 142 ? rgb("#30211c") : rgb("#473026");
        }
      }
    }

    // Back kraft folder flap rim peeking neatly behind top index sheets
    partTo(baseBuf, () => {
      rect(18, 92, 128, 47, (x, y) => {
        const fiber = snoise(x * 0.14, y * 0.72) * 0.18 + (hash2(x, y) - 0.5) * 0.12;
        const v = 0.62 - (y - 92) / 56 * 0.42 + fiber;
        if (y <= 94) return pick(KRAFT, 0.85 + fiber * 0.4, x, y);
        if (y >= 135) return pick(KRAFT, 0.16 + fiber * 0.5, x, y);
        return pick(KRAFT, v, x, y);
      });
      // Subtle diagonal beveled folder tab corners on top lip
      seg(18, 92, 145, 92, KRAFT[7]);
      seg(18, 93, 145, 93, KRAFT[6]);
      // Soft crease line along lower spine fold
      seg(21, 131, 142, 131, KRAFT[2]);
      seg(21, 132, 142, 132, KRAFT[5]);
      // Random kraft pulp fiber specks
      for (let i = 0; i < 90; i++) {
        const fx = 21 + Math.floor(hash2(i, 3) * 122);
        const fy = 95 + Math.floor(hash2(i, 7) * 40);
        px(fx, fy, hash2(i, 11) > 0.5 ? KRAFT[1] : KRAFT[6]);
      }
    }, rgb("#573722"), rgb("#301c11"), 2);

    // Subtle secondary cream card sheet peeking slightly behind front sheet
    partTo(baseBuf, () => {
      rect(24, 79, 116, 36, (x, y) => {
        const grain = (hash2(x, y) - 0.5) * 0.08 + snoise(x * 0.25, y * 0.25) * 0.08;
        return pick(PAPER, 0.72 - (y - 79) / 48 * 0.18 + grain, x, y);
      });
      seg(24, 79, 139, 79, PAPER[7]);
    }, rgb("#75685c"), rgb("#4f4339"), 1);

    // Main front crisp laid-paper index bundle sheet
    partTo(baseBuf, () => {
      rect(21, 83, 122, 39, (x, y) => {
        const laid = (y % 4 === 0) ? -0.045 : 0;
        const grain = (hash2(x, y) - 0.5) * 0.07 + snoise(x * 0.22, y * 0.28) * 0.08;
        const edgeSh = (x < 24 || x > 139) ? -0.10 : 0;
        const v = 0.86 - (y - 83) / 46 * 0.28 + laid + grain + edgeSh;
        if (y >= 119) return pick(PAPER, 0.15 + grain, x, y);
        return pick(PAPER, v, x, y);
      });
      // Sunlit crisp top sheet bevel
      seg(21, 83, 142, 83, PAPER[7]);
      seg(21, 84, 142, 84, PAPER[6]);
      // Subtle lower fanned paper stack edges (2 stacked sheet lines!)
      seg(21, 115, 142, 115, PAPER[2]);
      seg(21, 116, 142, 116, PAPER[6]);
      seg(21, 118, 142, 118, PAPER[1]);
      seg(21, 119, 142, 119, PAPER[4]);
      // Fine index ruling lines across card
      for (const ly of [92, 99, 106, 112]) {
        seg(26, ly, 137, ly, PAPER[2]);
        seg(26, ly + 1, 137, ly + 1, PAPER[5]);
      }
      // Subtle vertical section dividers between the 4 color lanes
      for (const dx of [50, 81, 112]) {
        seg(dx, 86, dx, 114, PAPER[1]);
        seg(dx + 1, 86, dx + 1, 114, PAPER[6]);
      }
      // Color-coded printed header bars under each arrow clip position
      for (const c of CLIPS) {
        rect(c.cx - 8, 107, 16, 5, (x, y) => {
          const u = (x - (c.cx - 8)) / 15;
          if (y === 107) return c.r[5];
          if (y === 111) return c.r[2];
          return u < 0.35 ? c.r[4] : c.r[3];
        });
        // Tiny faux printed micro-title tick dots beside each swatch
        for (let k = -6; k <= 6; k += 3) px(c.cx + k, 109, c.r[6]);
      }
    }, rgb("#786a5e"), rgb("#45392f"), 1);

    // Front folded lower kraft lip cuff holding the stack tightly
    partTo(baseBuf, () => {
      rect(18, 121, 128, 18, (x, y) => {
        const fiber = snoise(x * 0.16, y * 0.8) * 0.18 + (hash2(x, y) - 0.5) * 0.11;
        const t = (y - 121) / 17;
        if (y === 121) return pick(KRAFT, 0.90 + fiber * 0.3, x, y);
        if (y === 122) return pick(KRAFT, 0.72 + fiber * 0.3, x, y);
        if (y >= 136) return pick(KRAFT, 0.12 + fiber * 0.3, x, y);
        return pick(KRAFT, 0.58 - t * 0.38 + fiber, x, y);
      });
      // Subtle stitched cream seam thread along cuff edge
      for (let sx = 25; sx <= 138; sx += 5) {
        seg(sx, 125, sx + 2, 125, rgb("#e8c89c"));
        px(sx + 1, 126, KRAFT[1]);
      }
    }, rgb("#573722"), rgb("#2e1b10"), 2);

    // Two glossy domed brass corner fastener rivets on bottom kraft cuff
    for (const rx of [24, 139]) {
      partTo(baseBuf, () => {
        ell(rx, 132, 4.2, 4.2, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const l = clamp(0.15 + 0.85 * (-0.5 * u - 0.55 * v + 0.65 * z), 0, 1);
          return pick(BRASS, l, x, y, 0.3);
        });
        px(rx - 1, 130, W);
        px(rx, 130, BRASS[6]);
      }, rgb("#5c3810"), rgb("#2e1a05"), 1);
    }

    // Subtle brass label plate centered on bottom cuff
    partTo(baseBuf, () => {
      rect(64, 129, 36, 6, (x, y) => {
        const u = (x - 64) / 35;
        const streak = (y === 130 ? 0.25 : y === 134 ? -0.35 : 0) + (1 - Math.abs(u - 0.35)) * 0.22;
        return pick(BRASS, 0.52 + streak + (hash2(x, y) - 0.5) * 0.08, x, y, 0.25);
      });
      seg(65, 130, 98, 130, BRASS[6]);
      px(66, 132, BRASS[0]); px(97, 132, BRASS[0]);
      // Tiny etched index line ticks
      seg(72, 132, 91, 132, BRASS[1]);
    }, rgb("#633e12"), rgb("#301d06"), 1);
  }

  // Pre-build each arrow tab clip sprite relative to baseline y = 104 (with extra headroom)
  function buildClipSprite(info) {
    const buf = new Uint32Array(N * N);
    const baseY = 106;
    const cx = info.cx;
    const r = info.r;

    // Back dual steel spring-wire clasp legs clamping tightly against card edge
    partTo(buf, () => {
      for (const side of [-1, 1]) {
        const lx = cx + side * 6 - 2;
        rect(lx, baseY - 26, 4, 29, (x, y) => {
          const u = (x - lx) / 3;
          const sheen = Math.sin((y - baseY + 26) * 0.24) * 0.14;
          return pick(STEEL, (side < 0 ? 0.72 : 0.58) - u * 0.35 + sheen, x, y, 0.35);
        });
        px(lx, baseY - 24, W);
        px(lx, baseY - 23, STEEL[6]);
      }
      // Horizontal spring coil bar across bottom edge
      rect(cx - 10, baseY - 2, 20, 5, (x, y) => {
        const v = (y - (baseY - 2)) / 4;
        return pick(STEEL, 0.85 - v * 0.65 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.3);
      });
      seg(cx - 9, baseY - 1, cx + 8, baseY - 1, W);
    }, rgb("#2e374f"), rgb("#181e2d"), 1);

    // Sculpted glossy painted-enamel arrow tab body pointing crisply upward!
    partTo(buf, () => {
      const arrow = [
        [cx, baseY - 68],
        [cx + 14, baseY - 47],
        [cx + 7.5, baseY - 47],
        [cx + 7.5, baseY - 24],
        [cx - 7.5, baseY - 24],
        [cx - 7.5, baseY - 47],
        [cx - 14, baseY - 47]
      ];
      poly(arrow, (x, y) => {
        const dx = (x - cx) / 14;
        const dy = (y - (baseY - 68)) / 44;
        const brush = (hash2(x, Math.floor(y / 2)) - 0.5) * 0.05;
        // Rounded domed enamel highlight sloping top-left -> bottom-right
        let l = 0.64 - dx * 0.38 - dy * 0.28 + brush;
        // Crisp specular ridge band across the left arrowhead bevel
        if (dy < 0.45 && dx < -0.05) l += 0.14;
        // Slight painted metallic lip darkening right above stem bottom
        if (dy > 0.86) l -= 0.26;
        // Subtle vertical enamel gloss reflection strip
        if (x >= cx - 5 && x <= cx - 3 && dy > 0.45 && dy < 0.88) l += 0.20;
        return pick(r, l, x, y, 0.45);
      });

      // Crisp upper-left specular rim bevel tracing the arrow point
      seg(cx, baseY - 67, cx - 12, baseY - 48, r[7]);
      seg(cx - 1, baseY - 65, cx - 11, baseY - 49, r[6]);
      seg(cx - 6, baseY - 46, cx - 6, baseY - 26, r[6]);
      // Soft dark shaded bevel on right side & under arrow shoulders
      seg(cx + 1, baseY - 66, cx + 13, baseY - 48, r[1]);
      seg(cx + 6, baseY - 46, cx + 6, baseY - 26, r[1]);
      seg(cx + 8, baseY - 47, cx + 13, baseY - 47, r[0]);
      seg(cx - 13, baseY - 47, cx - 8, baseY - 47, r[1]);
      // Embossed inner center recess panel + punched rounded eyelet slot
      rect(cx - 3, baseY - 41, 6, 11, (x, y) => {
        if (x === cx - 3) return r[1];
        if (x === cx + 2) return r[6];
        if (y === baseY - 41) return r[0];
        if (y === baseY - 31) return r[5];
        return pick(STEEL, 0.88 - (y - (baseY - 40)) * 0.08 + ((x - cx) * -0.06), x, y, 0.2);
      });
      px(cx - 1, baseY - 39, W);
      px(cx - 1, baseY - 38, W);
      px(cx, baseY - 32, STEEL[0]);
      // Subtle gloss bead dot near arrowhead apex
      px(cx - 1, baseY - 60, W);
      px(cx - 2, baseY - 58, W);
      px(cx - 1, baseY - 58, r[7]);
    }, info.outT, info.outB, 2);

    // Front brushed-steel clamping lip gripping the paper sheet
    partTo(buf, () => {
      rect(cx - 5, baseY - 8, 10, 13, (x, y) => {
        const u = (x - (cx - 5)) / 9;
        const v = (y - (baseY - 8)) / 12;
        if (u < 0.28) return pick(STEEL, 0.90 - v * 0.22, x, y, 0.25);
        if (u > 0.72) return pick(STEEL, 0.24 - v * 0.14, x, y, 0.25);
        return pick(STEEL, 0.56 - v * 0.22 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.3);
      });
      seg(cx - 4, baseY - 7, cx + 3, baseY - 7, W);
      seg(cx - 4, baseY + 3, cx + 4, baseY + 3, STEEL[1]);
      // Tiny rivet dimple center
      px(cx - 1, baseY - 2, STEEL[7]);
      px(cx, baseY - 1, STEEL[1]);
    }, rgb("#343e57"), rgb("#181e2c"), 1);

    // Compute tight row bounds for fast blitting
    let yMin = N, yMax = 0, xMin = N, xMax = 0;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (buf[y * N + x]) {
          if (y < yMin) yMin = y;
          if (y > yMax) yMax = y;
          if (x < xMin) xMin = x;
          if (x > xMax) xMax = x;
        }
      }
    }
    return { buf, yMin, yMax, xMin, xMax, info };
  }

  function blitShift(src, dy) {
    const { buf, yMin, yMax, xMin, xMax } = src;
    for (let y = yMin; y <= yMax; y++) {
      const ty = y + dy;
      if (ty < 7 || ty > N - 8) continue;
      const sr = y * N;
      const dr = ty * N;
      for (let x = xMin; x <= xMax; x++) {
        const c = buf[sr + x];
        if (c) main[dr + x] = c;
      }
    }
  }

  function drawStar(cx, cy, r, colFill, colEdge) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    cur = main;
    for (let k = -r; k <= r; k++) {
      const vc = Math.abs(k) >= r - 1 ? colFill : W;
      px(cx + k, cy, vc);
      px(cx, cy + k, vc);
      if (Math.abs(k) > 0 && Math.abs(k) <= r - 2) {
        px(cx + k, cy - 1, colEdge);
        px(cx + k, cy + 1, colEdge);
        px(cx - 1, cy + k, colEdge);
        px(cx + 1, cy + k, colEdge);
      }
    }
    if (r >= 4) {
      px(cx - 2, cy - 2, colFill); px(cx + 2, cy - 2, colFill);
      px(cx - 2, cy + 2, colFill); px(cx + 2, cy + 2, colFill);
      px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W);
      px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W);
    }
    px(cx, cy, W);
  }

  buildBase();
  const clipSprites = CLIPS.map(buildClipSprite);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(baseBuf);

    // Each clip hops sequentially left-to-right (12 frames per clip)
    const segLen = 12;
    const active = Math.floor(f / segLen);
    const local = f % segLen;

    for (let idx = 0; idx < clipSprites.length; idx++) {
      const cs = clipSprites[idx];
      let hop = 0;
      let spark = 0;
      if (idx === active) {
        const t = local / segLen;
        // Lively eased arc hop with subtle crisp bounce landing feel
        hop = Math.round(Math.sin(t * Math.PI) * 18);
        if (local >= 2 && local <= 8) {
          spark = [2, 4, 6, 6, 5, 3, 2][local - 2];
        }
      }
      // Subtle cast shadow on the cream index card beneath jumping clip
      if (hop > 1) {
        const sw = clamp(12 - Math.floor(hop / 3), 5, 11);
        const cx = cs.info.cx;
        for (let sy = 104; sy <= 108; sy++) {
          for (let sx = cx - sw; sx <= cx + sw; sx++) {
            const dx = Math.abs(sx - cx) / sw;
            if (dx < 0.85 || (sx + sy) % 2 === 0) {
              main[sy * N + sx] = sy === 106 ? rgb("#75685c") : rgb("#998c7d");
            }
          }
        }
      }
      blitShift(cs, -hop);
      if (spark > 0) {
        drawStar(cs.info.cx + 12, 39 - hop, spark, cs.info.r[6], cs.info.outT);
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return folder_color_tab_clip_hi;
},
function(){
const pinecone_hedgehog_kin_hi = (() => {
  // 松ぼっくりの鱗を纏う森の小獣　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.52) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }

  function partTo(dest, fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dest[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          dest[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          dest[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#fffef7");
  const BARK = R("#22100d", "#361913", "#4f251b", "#6b3322", "#8a4429", "#a85a32", "#c4743e", "#de9452", "#f0b975", "#fce0a6");
  const MOSS = R("#1e381f", "#325c2e", "#50873c", "#7eb856");
  const FUR = R("#5e3c2f", "#7d5340", "#9e6d54", "#bd8a6b", "#d6a784", "#e8c29e", "#f5dac0", "#fff0dc");
  const LEAF = R("#0e301a", "#184f29", "#287339", "#3c9c48", "#5cc258", "#88df6b", "#b8f288", "#e3ffba");
  const NOSE = R("#211216", "#3d2228", "#613840", "#8f5b62");
  const CHEEK = R("#d46a6c", "#eb8a88", "#ffaba6");

  // Sculpted individual woody pinecone scale with grain grooves, sunlit lip bevel & AO crease
  function drawScale(dest, cx, cy, rx, ry, shadeBias, mossTip) {
    partTo(dest, () => {
      const pts = [
        [cx - rx, cy - 3],
        [cx - rx + 2.5, cy + ry * 0.48],
        [cx - 3.5, cy + ry * 0.94],
        [cx, cy + ry],
        [cx + 3.5, cy + ry * 0.94],
        [cx + rx - 2.5, cy + ry * 0.48],
        [cx + rx, cy - 3],
        [cx + rx * 0.45, cy - ry * 0.52],
        [cx - rx * 0.45, cy - ry * 0.52]
      ];
      poly(pts, (x, y) => {
        const u = (x - cx) / rx;
        const v = (y - (cy - ry * 0.52)) / (ry * 1.52);
        // Radial woody fiber striations fanning down the pinecone bract
        const ang = Math.atan2(y - (cy - ry * 0.6), x - cx);
        const stria = Math.sin(ang * 19 + cx * 0.3) * 0.08 + (snoise(x * 0.35, y * 0.35) - 0.5) * 0.14;
        // Rounded convex wooden shield shading + sunlit lower lip crest!
        let l = 0.28 + v * 0.58 - u * 0.22 + shadeBias + stria;
        if (v < 0.22) l -= 0.25; // recessed under upper overlapping scale (AO!)
        if (v > 0.78 && Math.abs(u) < 0.72) l += 0.22; // warm sunlit rounded woody lip rim
        if (mossTip && v > 0.70 && u > 0.05 && hash2(x, y) > 0.46) {
          return pick(MOSS, 0.45 + (v - 0.70) * 1.4, x, y, 0.3);
        }
        return pick(BARK, l, x, y, 0.48);
      });
      // Sunlit crisp outer edge highlight tracing bottom rounded rim
      seg(cx - rx + 4, cy + ry * 0.56, cx, cy + ry - 1, BARK[8], 2);
      seg(cx + 1, cy + ry - 1, cx + rx - 5, cy + ry * 0.54, BARK[6]);
      // Subtle center woody ridge knot near tip
      px(cx - 1, cy + ry - 3, BARK[9]);
      px(cx, cy + ry - 3, BARK[9]);
      // Deep shadow wedge tucked under base of scale
      seg(cx - rx * 0.5, cy - ry * 0.32, cx + rx * 0.5, cy - ry * 0.32, BARK[1]);
    }, rgb("#3d1c14"), rgb("#1f0d0a"), 1);
  }

  // Rich botanical leaf with curved center midrib, diagonal veins, slight edge serration & tip glow
  function drawLeaf(dest, bx, by, tx, ty, w, lightBias) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    partTo(dest, () => {
      const steps = 16;
      const sideA = [], sideB = [];
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const arch = Math.sin(u * Math.PI);
        const tooth = (i > 2 && i < steps - 1 && i % 2 === 0) ? 1.1 : 0;
        const hw = (w * Math.pow(arch, 0.78)) + tooth;
        const curve = Math.sin(u * Math.PI) * 1.8;
        const mx = bx + dx * u + nx * curve;
        const my = by + dy * u + ny * curve;
        sideA.push([mx + nx * hw, my + ny * hw]);
        sideB.push([mx - nx * hw, my - ny * hw]);
      }
      poly(sideA.concat(sideB.reverse()), (x, y) => {
        const u = clamp(((x - bx) * dx + (y - by) * dy) / (len * len), 0, 1);
        const side = ((x - bx) * nx + (y - by) * ny) - Math.sin(u * Math.PI) * 1.8;
        const vCoord = u * 8 - Math.abs(side) * 0.42;
        const vein = Math.abs(vCoord - Math.round(vCoord)) < 0.14 ? 0.12 : 0;
        const grain = (snoise(x * 0.4, y * 0.4) - 0.5) * 0.10;
        let l = 0.34 + u * 0.36 + (side > 0 ? 0.18 : -0.14) + lightBias + vein + grain;
        if (Math.abs(side) < 1.0 && u > 0.08 && u < 0.90) l += 0.24;
        return pick(LEAF, l, x, y, 0.45);
      });
      // Delicate luminous midrib vein
      seg(bx + dx * 0.12, by + dy * 0.12, tx - dx * 0.1, ty - dy * 0.1, LEAF[7]);
    }, rgb("#1f4d27"), rgb("#0e2915"), 1);
  }

  // Pre-build static sculpted pinecone shell + hind feet + back pine-tuft into bodyBuf
  function buildBody() {
    // Hind feet tucked gently under woody pinecone base
    for (const fx of [112, 74]) {
      partTo(bodyBuf, () => {
        ell(fx, 137, 11.5, 7.2, (x, y, u, v) => {
          const furN = (hash2(x, Math.floor(y)) - 0.5) * 0.12;
          const l = 0.55 - v * 0.48 - u * 0.15 + furN;
          return pick(FUR, l, x, y, 0.4);
        });
        // Subtle toe crease lines
        seg(fx - 5, 137, fx - 5, 142, FUR[0]);
        seg(fx + 1, 137, fx + 1, 142, FUR[0]);
        px(fx - 3, 133, FUR[7]);
      }, rgb("#4c2e22"), rgb("#291710"), 1);
    }

    // Little curled pine-tip tail tuft emerging at right back
    partTo(bodyBuf, () => {
      poly([[128, 102], [140, 106], [137, 115], [126, 114]], (x, y) =>
        pick(BARK, 0.55 - (y - 102) / 14 * 0.35 + (hash2(x, y) - 0.5) * 0.12, x, y));
      seg(130, 105, 138, 107, BARK[8]);
    }, rgb("#3d1c14"), rgb("#1f0d0a"), 1);

    // Core rounded dark woody pinecone mass (gives tight AO gaps between overlapping bracts)
    partTo(bodyBuf, () => {
      ell(94, 94, 41.5, 43.5, (x, y, u, v) => {
        const l = 0.25 - 0.25 * u - 0.32 * v + (snoise(x * 0.28, y * 0.28) - 0.5) * 0.15;
        return pick(BARK, l, x, y, 0.4);
      });
    }, rgb("#2e150f"), rgb("#190a07"), 2);

    // 5 lush overlapping rows of richly textured woody pinecone scales (top -> bottom)
    const rows = [
      { y: 56, xs: [82, 102], rx: 13.5, ry: 11.5, b: 0.26, m: false },
      { y: 69, xs: [69, 90, 112], rx: 14.2, ry: 12.6, b: 0.18, m: false },
      { y: 84, xs: [60, 82, 104, 124], rx: 14.5, ry: 13.2, b: 0.10, m: true },
      { y: 101, xs: [58, 80, 102, 122], rx: 14.8, ry: 13.2, b: 0.02, m: true },
      { y: 118, xs: [68, 90, 111], rx: 14.2, ry: 12.2, b: -0.06, m: true }
    ];
    for (const row of rows) {
      for (const sx of row.xs) {
        drawScale(bodyBuf, sx, row.y, row.rx, row.ry, row.b + (sx < 92 ? 0.08 : -0.10), row.m && sx >= 98);
      }
    }
  }

  function blitBody(dy) {
    for (let y = 44; y <= 148; y++) {
      const ty = y + dy;
      if (ty < 7 || ty > N - 8) continue;
      const sr = y * N, dr = ty * N;
      for (let x = 40; x <= 146; x++) {
        const c = bodyBuf[sr + x];
        if (c) main[dr + x] = c;
      }
    }
  }

  buildBody();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const sway1 = Math.sin(ph) * 6.0;
    const sway2 = Math.sin(ph + 1.5) * 5.2;
    const sway3 = Math.sin(ph + 0.8) * 4.5;
    const blink = (f === 22 || f === 23);

    // Cute gentle double sniff twitch twice per loop
    let noseX = 0, noseY = 0;
    if (f === 6 || f === 7 || f === 10 || f === 30 || f === 31 || f === 34) noseY = -2;
    if (f === 7 || f === 31) noseX = -2;
    if (f === 8 || f === 32) { noseX = -1; noseY = -1; }

    main.fill(0);

    // Soft grounded shadow pool beneath paws & pinecone
    for (let y = 141; y <= 145; y++) {
      for (let x = 36; x <= 126; x++) {
        const u = (x - 81) / 45, v = (y - 143) / 2.2;
        if (u * u + v * v <= 1 && ((x + y) % 2 === 0 || u * u + v * v < 0.6)) {
          main[y * N + x] = rgb("#2e201d");
        }
      }
    }

    // Swaying back spring-green young sprouts emerging from top pinecone gaps
    partTo(main, () => {
      seg(88, 52 + bob, 90, 40 + bob, LEAF[2], 3);
      seg(87, 50 + bob, 89, 41 + bob, LEAF[4]);
    }, rgb("#1f4d27"), rgb("#0e2915"), 1);
    drawLeaf(main, 88, 43 + bob, 64 + sway1, 18 + bob, 10.0, 0.08);
    drawLeaf(main, 92, 42 + bob, 114 + sway2, 16 + bob, 11.2, 0.02);
    // Side right peeking sprout
    drawLeaf(main, 121, 78 + bob, 146, 62 + bob + sway3, 8.8, -0.02);
    // Left tucked little leaf
    drawLeaf(main, 56, 66 + bob, 32, 52 + bob - sway2 * 0.8, 8.4, 0.12);

    // Blit richly textured pinecone shell body
    blitBody(bob);

    // Peeking velvety forest-sprite head & rounded muzzle facing left!
    partTo(main, () => {
      // Soft head dome
      ell(52, 111 + bob, 23.5, 19.5, (x, y, u, v) => {
        const fur = Math.sin(x * 0.9 + y * 0.35) * 0.05 + (hash2(x, y) - 0.5) * 0.08;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        let l = 0.18 + 0.78 * (-0.35 * u - 0.48 * v + 0.68 * z) + fur;
        // Creamy pale cheek & chin belly fur blend
        if (v > 0.22 && u < 0.2) l += 0.18;
        // Soft pinecone cast shadow along right rear edge
        if (u > 0.45) l -= 0.26 * (u - 0.45) / 0.55;
        return pick(FUR, l, x, y, 0.46);
      });
      // Soft fluffy little rounded snout extending left
      ell(30 + noseX * 0.5, 113 + bob + noseY * 0.5, 13.5, 10.5, (x, y, u, v) => {
        const fur = (hash2(x, y) - 0.5) * 0.07;
        const l = 0.56 - 0.42 * v - 0.22 * u + fur;
        return pick(FUR, l, x, y, 0.42);
      });
      // Subtle whisker pore dots on muzzle
      px(29, 116 + bob, FUR[1]);
      px(33, 117 + bob, FUR[1]);
      px(31, 119 + bob, FUR[1]);

      // Cute tiny tucked rounded ear with warm pink inner hollow
      ell(58, 95 + bob, 5.5, 4.8, (x, y, u, v) =>
        Math.hypot(u, v) < 0.52 ? CHEEK[0] : pick(FUR, 0.65 - v * 0.35, x, y));

      // Rosy soft dithered cheek blush
      ell(52, 117 + bob, 7.2, 4.5, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d < 0.35) return CHEEK[1];
        return bayer(x, y) > (d - 0.35) * 1.45 ? CHEEK[0] : pick(FUR, 0.62, x, y);
      });
      px(49, 115 + bob, CHEEK[2]);

      // Bright glossy button eye (or cute blink)
      const ex = 43, ey = 104 + bob;
      if (blink) {
        seg(ex - 4, ey, ex + 4, ey, rgb("#2b1818"), 2);
        px(ex + 4, ey - 1, rgb("#2b1818"));
      } else {
        ell(ex, ey, 4.6, 5.6, (x, y, u, v) => {
          if (v > 0.52 && Math.abs(u) < 0.65) return rgb("#6e4a44");
          if (Math.hypot(u + 0.32, v + 0.34) < 0.34) return W;
          return rgb("#1a0f1c");
        });
        px(ex + 2, ey + 2, rgb("#ffcfb0"));
      }

      // Glossy dark wet button nose twitching smoothly!
      ell(21 + noseX, 111 + bob + noseY, 5.4, 4.8, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = clamp(0.10 + 0.85 * (-0.42 * u - 0.55 * v + 0.65 * z), 0, 1);
        return pick(NOSE, l, x, y, 0.3);
      });
      px(19 + noseX, 109 + bob + noseY, W);
      px(20 + noseX, 109 + bob + noseY, rgb("#ffded6"));

      // Gentle happy smile crease line
      seg(36, 120 + bob, 40, 122 + bob, FUR[0]);
      seg(40, 122 + bob, 44, 120 + bob, FUR[0]);
    }, rgb("#472a1e"), rgb("#24140e"), 2);

    // Cute soft cream front paw reaching forward below snout
    partTo(main, () => {
      ell(47, 134 + bob, 12.0, 7.6, (x, y, u, v) => {
        const fur = (hash2(x, y) - 0.5) * 0.08;
        return pick(FUR, 0.68 - v * 0.52 - u * 0.16 + fur, x, y, 0.42);
      });
      // Crisp tiny paw toe lines
      seg(40, 134 + bob, 39, 140 + bob, FUR[0]);
      seg(45, 135 + bob, 45, 141 + bob, FUR[0]);
      seg(50, 135 + bob, 51, 140 + bob, FUR[0]);
      px(43, 130 + bob, FUR[7]);
      px(48, 130 + bob, FUR[7]);
    }, rgb("#4c2e22"), rgb("#26150f"), 1);

    // Peaceful golden forest pollen motes drifting slowly upward
    const motes = [
      { bx: 38, by: 62, off: 0, s: 1 },
      { bx: 132, by: 54, off: 14, s: 1 },
      { bx: 78, by: 46, off: 28, s: 2 },
      { bx: 118, by: 72, off: 38, s: 1 }
    ];
    cur = main;
    for (const m of motes) {
      const cyc = (f + m.off) % 36;
      if (cyc < 28) {
        const mx = Math.round(m.bx + Math.sin(cyc * 0.28) * 5.0);
        const my = Math.round(m.by - cyc * 1.15);
        const c = cyc > 22 ? LEAF[5] : cyc < 5 ? rgb("#d8ffa6") : rgb("#fff7bd");
        px(mx, my, c);
        if (m.s > 1 && cyc > 4 && cyc < 20) {
          px(mx - 1, my, LEAF[6]); px(mx + 1, my, LEAF[6]);
          px(mx, my - 1, W); px(mx, my + 1, LEAF[6]);
        }
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pinecone_hedgehog_kin_hi;
},
function(){
const hot_lemon_black_tea_cup_hi = (() => {
  // 輪切りレモン入りのガラス紅茶杯　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const mugBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.48) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function partTo(dest, fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.52;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dest[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          dest[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          dest[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#ffffff");
  const GLASS = R("#2d4266", "#46648f", "#648ab5", "#88b1d9", "#b0d3f0", "#d4ebfc", "#edf7ff", "#ffffff");
  const TEA = R("#2e0906", "#4f1208", "#751f0a", "#9e310d", "#c44b12", "#e06c1c", "#f2962e", "#fcbe4c", "#ffe087");
  const RIND = R("#7a4604", "#a86908", "#d4940e", "#f0be1c", "#fde042", "#fff696");
  const PULP = R("#b07006", "#d6940e", "#f0b91c", "#ffd638", "#ffec75", "#fff9b8");
  const STEAM = R("#c4d2e8", "#dce6f5", "#eef4fc", "#ffffff");

  const CX = 74;
  function glassHalfW(y) {
    const t = clamp((y - 63) / 79, 0, 1);
    return 44.5 - t * t * 9.5;
  }

  function buildMugBase() {
    // Subtle warm amber tabletop caustic glow cast beneath the glass mug pedestal
    for (let y = 143; y <= 148; y++) {
      for (let x = CX - 34; x <= CX + 34; x++) {
        const u = (x - CX) / 34, v = (y - 145.5) / 2.6;
        if (u * u + v * v <= 1) {
          mugBuf[y * N + x] = u * u < 0.25 && v < 0.2 ? rgb("#9c785c") :
            ((x + y) % 2 === 0 ? rgb("#423d52") : rgb("#313142"));
        }
      }
    }

    // Graceful thick heatproof glass handle on right side
    partTo(mugBuf, () => {
      for (let a = -1.28; a <= 1.28; a += 0.03) {
        const hx = CX + 40 + Math.cos(a) * 23.5;
        const hy = 98 + Math.sin(a) * 25.5;
        ell(hx, hy, 5.4, 5.4, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          let l = 0.28 + 0.65 * z - 0.35 * v - 0.18 * u;
          // Subtle warm tea reflection bouncing off the inner handle curve!
          if (Math.cos(a) < 0.65 && Math.abs(a) < 0.7 && u < 0.0) {
            return pick(R("#784830", "#b87a4a", "#e8b478"), 0.55 - Math.abs(a) * 0.4, x, y, 0.3);
          }
          return pick(GLASS, l, x, y, 0.35);
        });
      }
      // Sharp outer curved specular highlight along handle spine
      for (let a = -1.05; a <= 0.45; a += 0.04) {
        px(CX + 40 + Math.cos(a) * 26.2, 98 + Math.sin(a) * 28.0, W);
        px(CX + 40 + Math.cos(a) * 25.0, 98 + Math.sin(a) * 27.0, GLASS[6]);
      }
    }, rgb("#37527a"), rgb("#1e2d47"), 2);

    // Outer glass cup silhouette & heavy stepped glass bottom base
    partTo(mugBuf, () => {
      for (let y = 63; y <= 143; y++) {
        const hw = Math.round(glassHalfW(y));
        for (let x = CX - hw; x <= CX + hw; x++) {
          const u = (x - CX) / (hw || 1);
          const distEdge = hw - Math.abs(x - CX);
          if (y >= 134) {
            // Thick sculpted crystal base catching internal amber glow
            const bt = (y - 134) / 9;
            if (y <= 136 && Math.abs(u) < 0.68) {
              px(x, y, pick(R("#592b18", "#9c5628", "#e09f4c"), 0.6 - bt * 0.3, x, y, 0.35));
            } else {
              px(x, y, pick(GLASS, 0.78 - bt * 0.65 - Math.abs(u) * 0.25, x, y, 0.4));
            }
          } else if (distEdge <= 4.5) {
            // Thick refractive glass side wall
            px(x, y, pick(GLASS, u < 0 ? 0.85 - distEdge * 0.1 : 0.45 - distEdge * 0.06, x, y, 0.3));
          } else {
            px(x, y, pick(GLASS, 0.56 - u * 0.18 - (y - 63) / 140 * 0.22, x, y, 0.35));
          }
        }
      }
      // Top opening concave clear glass rim ellipse
      ell(CX, 63, 44.5, 12.2, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.76) return pick(GLASS, v < 0 ? 0.92 : 0.65 - Math.abs(u) * 0.15, x, y, 0.28);
        return pick(GLASS, 0.38 - v * 0.18 + u * -0.1, x, y, 0.35);
      });
    }, rgb("#37527a"), rgb("#1c2940"), 2);

    // Rich transparent copper-red black tea body viewed through curved glass
    for (let y = 78; y <= 133; y++) {
      const hw = Math.round(glassHalfW(y) - 5);
      const depth = (y - 78) / 55;
      for (let x = CX - hw; x <= CX + hw; x++) {
        const u = (x - CX) / (hw || 1);
        const sideAO = Math.pow(Math.abs(u), 2.2) * 0.28;
        // Internal backlit amber warmth shining near center-lower belly!
        const backlight = Math.exp(-((u + 0.12) * (u + 0.12) * 3.2 + (depth - 0.58) * (depth - 0.58) * 5.0)) * 0.28;
        let l = 0.74 - depth * 0.64 - sideAO + backlight;
        if (depth > 0.85) l = Math.min(l, 0.22);
        // Subtle tiny floating tea-leaf dust shimmer specks
        if (hash2(x * 3, y * 5) > 0.985 && depth > 0.25) l += 0.18;
        mugBuf[y * N + x] = pick(TEA, l, x, y, 0.45);
      }
    }

    // Crisp bright vertical front glass wall highlights (left main + right warm bounce)
    cur = mugBuf;
    for (let y = 69; y <= 132; y++) {
      const hw = glassHalfW(y);
      const lx = Math.round(CX - hw + 6);
      const rx = Math.round(CX + hw - 6);
      px(lx, y, W);
      px(lx + 1, y, GLASS[6]);
      px(lx + 2, y, GLASS[5]);
      if (y > 82 && y < 126 && (y % 2 === 0)) {
        px(lx + 4, y, TEA[7]);
      }
      if (y > 80 && y < 128) {
        px(rx, y, TEA[6]);
        px(rx + 2, y, GLASS[5]);
      }
    }
    // Thick rounded bottom pedestal bright bevel reflection
    seg(CX - 25, 136, CX + 25, 136, GLASS[7]);
    seg(CX - 27, 137, CX + 27, 137, GLASS[6]);
    seg(CX - 24, 140, CX + 24, 140, GLASS[4]);
  }

  function drawSteamRibbon(baseX, baseY, h, f, phase) {
    // Soft billowing warm-white steam puffs with subtle pale mist contour only on undersides
    cur = main;
    for (let k = 0; k < h; k++) {
      const flow = (k + (h - k - f * 0.85) + 192) % 24;
      if (flow >= 17) continue;
      const u = k / h;
      const sx = baseX + Math.sin(k * 0.16 - f * Math.PI / 16 + phase) * (4.4 + u * 4.6);
      const sy = baseY - k;
      const swell = 1 + 0.35 * Math.sin(flow * 0.42);
      const w = Math.max(1.4, (4.0 - Math.abs(u - 0.38) * 2.5) * swell * (flow > 12 ? 0.6 : 1.0));
      ell(sx, sy, w, 1.8, (x, y, eu, ev) => {
        if (Math.abs(eu) > 0.78 && ev > 0.1) return STEAM[0];
        if (eu > 0.42) return STEAM[1];
        if (eu < -0.15) return STEAM[3];
        return STEAM[2];
      });
    }
  }

  buildMugBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const wave = Math.sin(ph);
    const wave2 = Math.cos(ph * 2);

    main.set(mugBuf);
    cur = main;

    // Gentle refracted lemon wheel crescent glowing beneath the amber tea surface!
    const lcx = CX, lcy = 81 + Math.round(wave * 1.8);
    for (let y = lcy + 7; y <= lcy + 20; y++) {
      const t = (y - (lcy + 7)) / 13;
      const hw = Math.round(25.5 * (1 - t * t * 0.72));
      for (let x = lcx - hw; x <= lcx + hw; x++) {
        if ((x + y) % 2 === 0 || y <= lcy + 10) {
          const u = (x - lcx) / (hw || 1);
          main[y * N + x] = y <= lcy + 10 ? rgb("#f7be43") :
            (Math.abs(u) < 0.7 ? rgb("#d98b24") : rgb("#b36019"));
        }
      }
    }

    // Gently rocking copper-amber tea liquid surface ellipse
    const surfHW = Math.round(glassHalfW(78) - 4.5);
    ell(CX, 79, surfHW, 9.8, (x, y, u, v) => {
      const rip = Math.sin(u * 5.2 + ph) * 0.24 + Math.cos(v * 6.0 - ph) * 0.14;
      const d = u * u + v * v;
      if (d > 0.84 && v > 0.2) return TEA[8]; // glowing front meniscus ring
      if (rip > 0.18 && v > -0.3) return TEA[7];
      return pick(TEA, 0.56 - v * 0.26 + rip * 0.25, x, y, 0.4);
    });

    // Crisp floating fresh lemon wheel with pebbled rind, pith ring & 8 translucent pulp wedges!
    partTo(main, () => {
      ell(lcx, lcy - 1, 26.5, 11.4, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.82) {
          // Textured bright yellow citrus rind with tiny oil-pore dimples
          const pore = hash2(x, y) > 0.82 ? -0.18 : 0;
          return pick(RIND, 0.72 - v * 0.42 - u * 0.18 + pore, x, y, 0.35);
        }
        if (d > 0.70) {
          // Soft cream-white citrus pith rim
          return (v < 0.2 || hash2(x, y) > 0.35) ? rgb("#fff7cc") : rgb("#f0df9e");
        }
        if (d < 0.055) return rgb("#fffde0");
        // 8 distinct radial translucent juicy pulp segments
        const ang = Math.atan2(v, u) + Math.PI;
        const sec = ((ang % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4);
        const edgeDist = Math.min(sec, Math.PI / 4 - sec);
        if (edgeDist < 0.075) return rgb("#fff5b8"); // delicate white segment membrane
        // Tiny glistening juice-vesicle texture radiating outward
        const ves = Math.sin(Math.sqrt(d) * 28 + Math.sin(ang * 8) * 1.4) * 0.10;
        return pick(PULP, 0.56 - v * 0.32 + ves + (hash2(x, y) - 0.5) * 0.08, x, y, 0.4);
      });
      // Crisp tiny wet highlights & two pale teardrop lemon pips
      px(lcx - 10, lcy - 5, W); px(lcx - 9, lcy - 5, W);
      px(lcx - 8, lcy - 4, rgb("#fffce0"));
      px(lcx + 6, lcy + 1, rgb("#e8c882")); px(lcx + 7, lcy + 1, rgb("#fff8cc"));
      px(lcx - 5, lcy + 2, rgb("#e8c882"));
    }, rgb("#9c630c"), rgb("#6e3d05"), 1);

    // Front glass lip arch & sparkling rim highlight drawn over liquid top
    for (let x = CX - 44; x <= CX + 44; x++) {
      const u = (x - CX) / 44.5;
      if (Math.abs(u) <= 1) {
        const ly = Math.round(63 + Math.sqrt(1 - u * u) * 12.2);
        px(x, ly - 1, GLASS[7]);
        px(x, ly, W);
        px(x, ly + 1, GLASS[5]);
        px(x, ly + 2, GLASS[3]);
      }
    }

    // Subtle crisp glass side highlight glints traveling smoothly
    if (f >= 8 && f <= 24) {
      const gy = Math.round(76 + (f - 8) * 3.0);
      const gx = Math.round(CX - glassHalfW(gy) + 9 + wave2 * 1.0);
      const r = f >= 13 && f <= 19 ? 4 : 2;
      for (let k = -r; k <= r; k++) {
        px(gx + k, gy, k === 0 ? W : GLASS[6]);
        px(gx, gy + k, k === 0 ? W : GLASS[6]);
      }
    }

    // Three silky curling warm-white steam ribbons drifting gracefully upward
    drawSteamRibbon(CX - 20, 56, 36, f, 0);
    drawSteamRibbon(CX + 1, 53, 40, f, 2.1);
    drawSteamRibbon(CX + 22, 56, 33, f, 4.1);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_lemon_black_tea_cup_hi;
},
function(){
const amethyst_rune_orbit_fx_hi = (() => {
  // 紫の結晶片が周回する守護軌道　12fps・48コマ
  const N = 164;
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
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edgeTop, edgeBot) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 1), x1 = Math.min(N - 8, bx1 + 1);
    const y0 = Math.max(7, by0 - 1), y1 = Math.min(N - 8, by1 + 1);
    const midY = (by0 + by1) * 0.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = y > midY ? edgeBot : edgeTop;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#ffffff");
  const ORB = R("#2d114d", "#481c7a", "#6e2ea8", "#9748d1", "#c278f0", "#e2b3ff", "#f6e0ff");
  const GEM_BACK = R("#240d3d", "#3c1763", "#5c2491", "#7e38bd", "#a35ce0", "#c890f5", "#e8c8ff");
  const GEM_FRONT = R("#321054", "#541c82", "#782cad", "#a044d6", "#c66ef2", "#e4a6ff", "#f7dcff", "#ffffff");

  const CX = 82, CY = 83;
  const RX = 58, RY = 33;
  const TILT = -0.43;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);

  function orbitPt(a, rx = RX, ry = RY) {
    const ex = Math.cos(a) * rx;
    const ey = Math.sin(a) * ry;
    return [CX + ex * CT - ey * ST, CY + ex * ST + ey * CT];
  }

  function drawStar(cx, cy, r, midCol, outerCol) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        const ad = Math.abs(k);
        const c = ad === r ? outerCol : ad >= r * 0.55 ? midCol : W;
        px(cx + k, cy, c);
        px(cx, cy + k, c);
        if (ad <= Math.floor(r * 0.45)) {
          px(cx + k, cy - 1, ad < 2 ? W : midCol);
          px(cx + k, cy + 1, ad < 2 ? W : midCol);
          px(cx - 1, cy + k, ad < 2 ? W : midCol);
          px(cx + 1, cy + k, ad < 2 ? W : midCol);
        }
      }
      if (r >= 6) {
        const dr = Math.floor(r * 0.42);
        for (let d = 1; d <= dr; d++) {
          const dc = d === dr ? outerCol : midCol;
          px(cx - d, cy - d, dc); px(cx + d, cy - d, dc);
          px(cx - d, cy + d, dc); px(cx + d, cy + d, dc);
        }
      }
      px(cx, cy, W);
    }, outerCol, rgb("#291042"));
  }

  // Faceted hexagonal-diamond amethyst crystal shard with razor internal specular ridges
  function drawShard(cx, cy, sz, front, flash) {
    const ramp = front ? GEM_FRONT : GEM_BACK;
    const hw = Math.round(sz * 0.68);
    const hh = Math.round(sz * 1.24);
    const midOff = Math.round(hh * 0.24);

    part(() => {
      const top = [cx, cy - hh];
      const bot = [cx, cy + hh];
      const lt = [cx - hw, cy - midOff];
      const rt = [cx + hw, cy - midOff];
      const lb = [cx - hw * 0.86, cy + midOff];
      const rb = [cx + hw * 0.86, cy + midOff];
      const cTop = [cx - Math.round(hw * 0.14), cy - Math.round(hh * 0.28)];
      const cBot = [cx + Math.round(hw * 0.08), cy + Math.round(hh * 0.28)];

      // Base body fill
      poly([top, rt, rb, bot, lb, lt], (x, y) => {
        if (flash > 0.72) return bayer(x, y) > 0.25 ? W : ramp[ramp.length - 1];
        const dx = x - cx, dy = y - cy;
        if (dy < 0 && dx <= 0) return ramp[Math.min(ramp.length - 1, 5 + (flash > 0.3 ? 1 : 0))];
        if (dy < 0 && dx > 0) return ramp[Math.min(ramp.length - 1, 3 + (flash > 0.3 ? 1 : 0))];
        if (dy >= 0 && dx <= 0) return ramp[2];
        return ramp[0];
      });
      // Distinct crisp upper-left crown facet
      poly([top, cTop, lt], flash > 0.45 ? W : ramp[ramp.length - 1]);
      // Crisp lower-right deep shadow facet
      poly([bot, cBot, rb], flash > 0.65 ? ramp[4] : ramp[0]);
      // Inner translucent central diamond table
      poly([cTop, rt, cBot, lb], (x, y) => {
        if (flash > 0.6) return W;
        const t = clamp(0.45 - (x - cx) / (hw * 2.4) - (y - cy) / (hh * 2.6), 0, 1);
        return ramp[clamp(Math.floor(t * (ramp.length - 1)), 1, ramp.length - 1)];
      });
      // Razor internal facet ridge sparkles
      seg(cx, cy - hh + 1, cTop[0], cTop[1], W);
      seg(cTop[0], cTop[1], cBot[0], cBot[1], flash > 0.25 ? W : ramp[ramp.length - 2]);
      seg(cTop[0], cTop[1], cx - hw + 1, cy - midOff, W);
      px(cx, cy - hh + 1, W);
      px(cx - 1, cy - hh + 3, W);
    }, rgb("#4c227a"), rgb("#210b38"));
  }

  function drawRingArc(a0, a1, rx, ry, width, f, speed, isFront) {
    part(() => {
      const steps = 260;
      for (let i = 0; i <= steps; i++) {
        const a = a0 + (a1 - a0) * (i / steps);
        const [x, y] = orbitPt(a, rx, ry);
        const pulse = (i + f * speed) % 28;
        const c = pulse < 5 ? ORB[6] : pulse < 11 ? ORB[5] : pulse < 18 ? (isFront ? ORB[4] : ORB[3]) : (isFront ? ORB[2] : ORB[1]);
        px(x, y, c);
        if (width > 1 && (pulse < 12 || isFront)) {
          px(x, y + 1, isFront ? ORB[2] : ORB[0]);
          if (width > 2 && Math.sin(a) > 0.15 && i % 2 === 0) px(x, y + 2, ORB[1]);
        }
      }
      // Concentric fine rune dotted inner circle
      for (let i = 0; i < 84; i++) {
        const a = a0 + (a1 - a0) * (i / 84);
        if ((i + Math.floor(f / 2)) % 3 !== 0) continue;
        const [x, y] = orbitPt(a, rx - 11, ry - 6.5);
        px(x, y, isFront ? ORB[4] : ORB[2]);
        if (i % 12 === 0) {
          px(x - 1, y, ORB[5]); px(x + 1, y, ORB[5]);
        }
      }
    }, rgb("#3c1b63"), rgb("#1f0c36"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const rot = (f / 48) * Math.PI * 2;
    main.fill(0);

    // Subtle concentric faint ambient dust ring behind orbit
    cur = main;
    for (let i = 0; i < 42; i++) {
      const a = i / 42 * Math.PI * 2 - rot * 0.5;
      const [dx, dy] = orbitPt(a, RX + 7, RY + 4);
      if ((i + f) % 5 === 0) px(dx, dy, ORB[3]);
    }

    // Back half of tilted amethyst orbital ribbon
    drawRingArc(Math.PI, Math.PI * 2, RX, RY, 2, f, 4, false);

    // Subtle pulsing floating center rune anchor diamond + soft cross rays
    const coreR = Math.round(7 + Math.sin(rot * 2) * 2.5);
    drawStar(CX, CY, coreR, ORB[4], ORB[2]);
    part(() => {
      poly([[CX, CY - 5], [CX + 4, CY], [CX, CY + 5], [CX - 4, CY]], (x, y) =>
        x <= CX && y <= CY ? W : ORB[5]);
    }, rgb("#5a2791"), rgb("#290e47"));

    // Compute 6 evenly-spaced orbiting amethyst crystal shards with depth sort
    const shards = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      const [x, y] = orbitPt(a);
      // Bright luminous flash when passing near top apex!
      const apexNorm = clamp(1 - (y - (CY - 44)) / 24, 0, 1);
      const flash = apexNorm * apexNorm;
      shards.push({ x, y, a, flash });
    }

    // Back shards drawn behind front orbital ring
    shards.filter((s) => s.y < CY).sort((p, q) => p.y - q.y).forEach((s) => {
      // Sparkling wake tail behind orbiting crystal
      for (let t = 1; t <= 4; t++) {
        const [tx, ty] = orbitPt(s.a - t * 0.08);
        if (t <= 2 || bayer(Math.round(tx), Math.round(ty)) > 0.35) {
          px(tx, ty, t === 1 ? ORB[6] : t === 2 ? ORB[5] : ORB[3]);
        }
      }
      const sz = 11.2 + (s.y - CY) / 28 + (s.flash > 0.3 ? 1.8 : 0);
      drawShard(Math.round(s.x), Math.round(s.y), sz, false, s.flash);
      if (s.flash > 0.22) {
        drawStar(Math.round(s.x), Math.round(s.y), Math.round(5 + s.flash * 12), ORB[5], ORB[3]);
      }
    });

    // Front half of tilted amethyst orbital ribbon
    drawRingArc(0, Math.PI, RX, RY, 3, f, 5, true);

    // Front shards drawn boldly in front of orbital ribbon
    shards.filter((s) => s.y >= CY).sort((p, q) => p.y - q.y).forEach((s) => {
      for (let t = 1; t <= 5; t++) {
        const [tx, ty] = orbitPt(s.a - t * 0.075);
        px(tx, ty, t === 1 ? W : t === 2 ? ORB[6] : t === 3 ? ORB[4] : ORB[2]);
      }
      const sz = 12.6 + (s.y - CY) / 26;
      drawShard(Math.round(s.x), Math.round(s.y), sz, true, 0);
    });

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amethyst_rune_orbit_fx_hi;
},
function(){
const cliffside_white_village_hi = (() => {
  // 青い海を見下ろす白い段々街　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const sceneBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.55) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Rounded-corner scenic vignette frame: 136x130 centered (margins 14..17px)
  const X0 = 14, Y0 = 17, X1 = 149, Y1 = 146, RAD = 11;
  const mask = new Uint8Array(N * N);
  function inside(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const dx = x < X0 + RAD ? (X0 + RAD - x) : x > X1 - RAD ? (x - (X1 - RAD)) : 0;
    const dy = y < Y0 + RAD ? (Y0 + RAD - y) : y > Y1 - RAD ? (y - (Y1 - RAD)) : 0;
    return dx * dx + dy * dy <= RAD * RAD;
  }
  for (let y = Y0; y <= Y1; y++) {
    for (let x = X0; x <= X1; x++) {
      if (inside(x, y)) mask[y * N + x] = 1;
    }
  }

  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (mask[i]) buf[i] = c;
  }
  function rect(buf, x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(buf, x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function seg(buf, x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(buf, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  const W = rgb("#ffffff");
  const SKY = R("#1f64ba", "#2e7dd1", "#4497e3", "#64b2f0", "#8ecaf7", "#bde0fc", "#e0f2ff");
  const SEA = R("#082857", "#0d3a78", "#124e99", "#1967bd", "#2584d6", "#3fa3e8", "#6bc4f5", "#a3e2fc");
  const CLIFF = R("#301d21", "#4a2c2b", "#6b3f35", "#8c5442", "#ad6e52", "#c98b68", "#deab84", "#edd0a8");
  const WHITE = R("#7a8eb3", "#98acc9", "#b8c8e0", "#d4e0f2", "#e8effa", "#f5f8ff", "#ffffff");
  const DOME = R("#0c2866", "#163e91", "#2258b8", "#3578de", "#5a9ef2", "#94ccff", "#d4edff");
  const FLOWER = R("#7a1046", "#ad1c62", "#e03888", "#ff6eb0", "#ffb0d6");
  const LEAF = R("#183d23", "#265c32", "#3e8242", "#65ab58");
  const GOLD = R("#9e620c", "#e0a524", "#ffd95e", "#fff4ab");
  const FRAME_OUT = rgb("#212338");

  function cliffEdge(y) {
    return Math.round(67 + (y - 64) * 0.63 + Math.sin(y * 0.16) * 4.5 + Math.cos(y * 0.37) * 2.0);
  }

  // Sculpted Cycladic whitewashed stucco house with cool shaded side wall, parapet & blue windows
  function drawHouse(buf, x, y, w, h, sideW, hasDoor) {
    // Sunlit lime-plaster front wall
    rect(buf, x, y, w, h, (pxX, pxY) => {
      const stucco = (snoise(pxX * 0.35, pxY * 0.35) - 0.5) * 0.10 + (hash2(pxX, pxY) - 0.5) * 0.05;
      const topAO = pxY < y + 4 ? -0.14 : 0;
      return pick(WHITE, 0.90 - (pxY - y) / (h + 10) * 0.18 + topAO + stucco, pxX, pxY, 0.32);
    });
    // Cool sky-blue shaded side wall facing right
    rect(buf, x + w, y, sideW, h, (pxX, pxY) => {
      const stucco = (hash2(pxX, pxY) - 0.5) * 0.08;
      return pick(WHITE, 0.20 + (pxY - y) < 3 ? 0.14 : 0 + stucco, pxX, pxY, 0.3);
    });
    // Crisp projecting white parapet roof lip
    rect(buf, x - 2, y - 3, w + sideW + 3, 4, (pxX, pxY) =>
      pxX >= x + w ? WHITE[2] : pxY === y - 3 ? W : WHITE[5]);
    seg(buf, x - 1, y + 1, x + w - 1, y + 1, WHITE[2]);
    // Crisp corner vertical line dividing sunlit & shaded planes
    seg(buf, x + w, y, x + w, y + h - 1, WHITE[1]);
    // Deep cobalt Mediterranean windows with subtle sash bars & sunlit sills
    const wins = w >= 24 ? [x + 4, x + w - 10] : w >= 14 ? [x + Math.floor(w / 2) - 3] : [x + 3];
    for (const wx of wins) {
      rect(buf, wx - 1, y + 6, 7, 9, WHITE[1]);
      rect(buf, wx, y + 7, 5, 7, DOME[0]);
      px(buf, wx + 1, y + 8, DOME[3]);
      px(buf, wx + 2, y + 8, DOME[2]);
      seg(buf, wx - 1, y + 14, wx + 5, y + 14, W);
    }
    // Optional arched cobalt wooden door
    if (hasDoor && h >= 18) {
      const dx = x + Math.floor(w / 2) - 3;
      const dy = y + h - 11;
      rect(buf, dx, dy + 2, 6, 9, DOME[1]);
      rect(buf, dx + 1, dy, 4, 3, DOME[2]);
      seg(buf, dx + 2, dy + 1, dx + 2, dy + 10, DOME[0]);
      px(buf, dx + 4, dy + 6, GOLD[2]);
    }
    // Subtle dark base shadow grounding house on cliff terrace
    seg(buf, x, y + h, x + w + sideW - 1, y + h, WHITE[0]);
  }

  function buildScene() {
    // Vivid azure Mediterranean sky (y: 17..71)
    for (let y = Y0; y <= 71; y++) {
      const t = (y - Y0) / 54;
      for (let x = X0; x <= X1; x++) {
        px(sceneBuf, x, y, pick(SKY, t, x, y, 0.65));
      }
    }

    // Deep sapphire Mediterranean sea (y: 72..146)
    for (let y = 72; y <= Y1; y++) {
      const t = (y - 72) / 74;
      for (let x = X0; x <= X1; x++) {
        const swell = Math.sin(x * 0.09 + y * 0.28) * 0.045;
        px(sceneBuf, x, y, pick(SEA, t + swell, x, y, 0.55));
      }
    }
    // Crisp glowing sunlit horizon gleam bar
    for (let x = X0; x <= X1; x++) {
      px(sceneBuf, x, 72, SEA[6]);
      if (x % 3 !== 0) px(sceneBuf, x, 73, SEA[5]);
    }

    // Steep stratified warm sandstone/terracotta cliffside plunging into the sea
    for (let y = 65; y <= Y1; y++) {
      const edge = cliffEdge(y);
      for (let x = X0; x <= Math.min(X1, edge); x++) {
        const strata = Math.sin(y * 0.25 + snoise(x * 0.07, y * 0.14) * 3.8) * 0.18;
        const grit = (hash2(x, y) - 0.5) * 0.12;
        const dist = edge - x;
        let l = 0.56 + strata + grit;
        if (dist < 6) l -= (6 - dist) * 0.10;
        else if (dist < 14) l += 0.08;
        px(sceneBuf, x, y, pick(CLIFF, l, x, y, 0.5));
      }
    }

    // Stacked cliffside whitewashed houses & terraces
    drawHouse(sceneBuf, 44, 52, 20, 17, 7, false);
    drawHouse(sceneBuf, 60, 62, 16, 15, 6, false);

    // Iconic cobalt-blue domed church crowning the upper cliff!
    drawHouse(sceneBuf, 16, 60, 32, 24, 9, true);
    const dcx = 32, dcy = 58, dr = 14.5;
    for (let dy = -Math.ceil(dr); dy <= 1; dy++) {
      const hw = Math.round(Math.sqrt(Math.max(0, dr * dr - dy * dy)));
      for (let dx = -hw; dx <= hw; dx++) {
        const u = dx / dr, v = dy / dr;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = clamp(0.10 + 0.88 * (-0.42 * u - 0.56 * v + 0.65 * z), 0, 1);
        px(sceneBuf, dcx + dx, dcy + dy, pick(DOME, l, dcx + dx, dcy + dy, 0.35));
      }
    }
    // Thin white drum base collar & golden cross atop the blue dome
    for (let dx = -14; dx <= 14; dx++) px(sceneBuf, dcx + dx, dcy + 1, WHITE[5]);
    px(sceneBuf, dcx, dcy - 20, GOLD[3]);
    px(sceneBuf, dcx, dcy - 19, GOLD[2]);
    px(sceneBuf, dcx, dcy - 18, GOLD[2]);
    px(sceneBuf, dcx, dcy - 17, GOLD[1]);
    px(sceneBuf, dcx, dcy - 16, GOLD[1]);
    px(sceneBuf, dcx - 3, dcy - 18, GOLD[2]);
    px(sceneBuf, dcx - 2, dcy - 18, GOLD[3]);
    px(sceneBuf, dcx - 1, dcy - 18, GOLD[2]);
    px(sceneBuf, dcx + 1, dcy - 18, GOLD[2]);
    px(sceneBuf, dcx + 2, dcy - 18, GOLD[1]);
    px(sceneBuf, dcx + 3, dcy - 18, GOLD[0]);

    // Mid-tier cascading white terrace houses
    drawHouse(sceneBuf, 48, 72, 24, 21, 7, false);
    drawHouse(sceneBuf, 19, 85, 27, 23, 9, true);
    drawHouse(sceneBuf, 54, 96, 24, 21, 7, false);

    // Lower-tier cozy seaside white houses overhanging the cliff
    drawHouse(sceneBuf, 23, 110, 29, 24, 9, true);
    drawHouse(sceneBuf, 63, 118, 25, 22, 8, false);

    // Iconic sky-blue zigzagging painted stone staircases linking every terrace!
    const stairs = [
      [[48, 73], [51, 75], [54, 77], [56, 79], [53, 81], [50, 83], [47, 85], [45, 87], [43, 89]],
      [[50, 99], [53, 101], [56, 103], [59, 105], [62, 107], [65, 109], [68, 111], [70, 113], [67, 115]],
      [[34, 134], [37, 136], [40, 138], [43, 140], [46, 142], [49, 144]]
    ];
    for (const st of stairs) {
      for (const [sx, sy] of st) {
        rect(sceneBuf, sx, sy, 7, 2, DOME[3]);
        seg(sceneBuf, sx, sy, sx + 6, sy, DOME[5]);
        seg(sceneBuf, sx, sy + 2, sx + 6, sy + 2, DOME[1]);
        // Low sunlit whitewashed stair balustrade
        px(sceneBuf, sx - 1, sy - 1, W);
        px(sceneBuf, sx - 1, sy, WHITE[3]);
      }
    }

    // Small dark Mediterranean olive-cypress tufts hugging walls
    for (const [cx, cy, ch] of [[18, 105, 12], [60, 136, 11]]) {
      for (let dy = 0; dy < ch; dy++) {
        const hw = Math.round(Math.sin((dy / ch) * Math.PI) * 3.8 + 0.6);
        for (let dx = -hw; dx <= hw; dx++) {
          px(sceneBuf, cx + dx, cy - dy, pick(LEAF, 0.72 - dx * 0.14 - dy * 0.02, cx + dx, cy - dy));
        }
      }
    }

    // Crisp rounded vignette border outline
    for (let y = Y0 - 2; y <= Y1 + 2; y++) {
      for (let x = X0 - 2; x <= X1 + 2; x++) {
        const i = y * N + x;
        if (mask[i]) continue;
        if ((x > 0 && mask[i - 1]) || (x + 1 < N && mask[i + 1]) ||
            (y > 0 && mask[i - N]) || (y + 1 < N && mask[i + N])) {
          sceneBuf[i] = FRAME_OUT;
        }
      }
    }
  }

  function drawCloud(cx, cy, rx, ry) {
    for (let dy = -Math.ceil(ry * 1.55); dy <= Math.ceil(ry * 0.9); dy++) {
      for (let dx = -Math.ceil(rx * 1.35); dx <= Math.ceil(rx * 1.35); dx++) {
        const p1 = (dx / rx) * (dx / rx) + (dy / (ry * 0.85)) * (dy / (ry * 0.85));
        const p2 = ((dx + rx * 0.48) / (rx * 0.58)) ** 2 + ((dy + ry * 0.40) / (ry * 0.72)) ** 2;
        const p3 = ((dx - rx * 0.44) / (rx * 0.56)) ** 2 + ((dy + ry * 0.32) / (ry * 0.65)) ** 2;
        const p4 = ((dx + rx * 0.08) / (rx * 0.46)) ** 2 + ((dy + ry * 0.68) / (ry * 0.58)) ** 2;
        if (p1 <= 1 || p2 <= 1 || p3 <= 1 || p4 <= 1) {
          const y = cy + dy;
          if (y > 70) continue;
          const top = dy < -ry * 0.25;
          const bot = dy > ry * 0.32;
          const d = bayer(cx + dx, y);
          const col = bot ? (d > 0.55 ? rgb("#b0d7f5") : rgb("#cbe7fb")) :
                      top ? W : (d > 0.6 ? W : rgb("#eaf5ff"));
          px(main, cx + dx, y, col);
        }
      }
    }
  }

  buildScene();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    main.set(sceneBuf);

    // Gently drifting fluffy Mediterranean cumulus clouds
    const cl1x = 92 + Math.round(((f * 1.1) % 62));
    drawCloud(cl1x > 148 ? cl1x - 90 : cl1x, 38, 17, 6.2);
    const cl2x = 58 + Math.round(((f * 0.75) % 86));
    drawCloud(cl2x > 148 ? cl2x - 90 : cl2x, 29, 12, 4.8);

    // Continuous shimmering sea ripples & endlessly dancing white sunlight glints!
    for (let row = 0; row < 9; row++) {
      const wy = 80 + row * 7;
      const shift = Math.floor(f * (0.4 + row * 0.06) + row * 9) % 20;
      const xStart = Math.max(78, cliffEdge(wy) + 4);
      for (let x = xStart + shift; x <= X1 - 3; x += 20) {
        seg(main, x, wy, x + 5, wy, SEA[6]);
        if ((x + row) % 2 === 0) seg(main, x + 1, wy + 1, x + 4, wy + 1, SEA[5]);
      }
    }
    for (let i = 0; i < 64; i++) {
      const gx = 80 + ((i * 23 + 11) % 66);
      const gy = 74 + ((i * 17 + 5) % 70);
      if (gx <= cliffEdge(gy) + 3) continue;
      const tw = (f + i * 7) % 16;
      if (tw < 4) {
        px(main, gx, gy, W);
        if (tw === 1 || tw === 2) {
          px(main, gx - 1, gy, SEA[7]);
          px(main, gx + 1, gy, SEA[7]);
          px(main, gx - 2, gy, SEA[6]);
          px(main, gx + 2, gy, SEA[6]);
        }
      } else if (tw === 6 || tw === 7) {
        px(main, gx, gy, SEA[7]);
      }
    }

    // Tiny white distant sailboat bobbing gently on the horizon sea
    const bx = 123;
    const by = 81 + Math.round(Math.sin(ph) * 1.2);
    // Triangular crisp white sail + reflection + warm wooden hull
    for (let s = 0; s < 9; s++) {
      const w = Math.floor(s * 0.55) + 1;
      for (let k = 0; k < w; k++) px(main, bx + k, by - 9 + s, k === 0 ? W : rgb("#d8ecff"));
    }
    seg(main, bx - 3, by, bx + 5, by, rgb("#593224"));
    seg(main, bx - 2, by + 1, bx + 4, by + 1, rgb("#3b211a"));
    // Water shimmer below hull
    for (let r = 0; r < 3; r++) px(main, bx - 1 + r * 2, by + 3 + (r % 2), SEA[7]);

    // Animated frothy white surf surging softly against the sandstone cliff foot
    for (let y = 104; y <= Y1; y++) {
      const ce = cliffEdge(y);
      const pulse = Math.sin(ph * 2 + y * 0.25);
      const foamW = pulse > 0.2 ? 4 : pulse > -0.35 ? 2 : 1;
      for (let dx = 1; dx <= foamW; dx++) {
        px(main, ce + dx, y, dx <= 2 ? W : SEA[7]);
      }
    }

    // Vibrant magenta bougainvillea blossoms spilling over sunlit terrace walls
    const sway = Math.round(Math.sin(ph * 2) * 1.2);
    const bushes = [
      [42, 85], [45, 86], [48, 84], [44, 89], [47, 88], [40, 87],
      [71, 108], [74, 110], [77, 107], [73, 112], [76, 113], [79, 109]
    ];
    for (let i = 0; i < bushes.length; i++) {
      const [bxp, byp] = bushes[i];
      const ox = i % 2 === 0 ? sway : 0;
      px(main, bxp + ox, byp, FLOWER[i % 4 === 0 ? 4 : 2]);
      px(main, bxp + ox + 1, byp, FLOWER[3]);
      px(main, bxp + ox, byp + 1, FLOWER[1]);
      px(main, bxp + ox + 1, byp + 1, LEAF[2]);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cliffside_white_village_hi;
},
function(){
const magnetic_grapple_anchor_hi = (() => {
  // 四本爪が開く銀の投げ鉤錨　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const topBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.45) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function partTo(dest, fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.52;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dest[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          dest[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          dest[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#ffffff");
  const ROPE = R("#382012", "#59341d", "#7d4a29", "#a36538", "#c9864c", "#e6ab6e", "#f7ce97", "#fff0cb");
  const STEEL = R("#1a2030", "#2c364d", "#435170", "#617296", "#8396ba", "#a8badb", "#cbd8ed", "#e8f0fc", "#ffffff");
  const BSTEEL = R("#151a26", "#232c40", "#35415c", "#4c5c80", "#697ca3", "#8da0c4", "#b5c6e3");
  const MAG = R("#0f2b66", "#1e4fa8", "#3580db", "#62b5fa", "#a8e0ff", "#ebfbff");
  const COPPER = R("#522612", "#87421d", "#bd6830", "#e69955");

  // Pre-build static twisted climbing rope coil, whipped knot & hollow forged hanging eye-ring
  function buildTop() {
    // Coiled braided climbing rope curving top-left into knot
    partTo(topBuf, () => {
      for (let a = 0; a < Math.PI * 2; a += 0.08) {
        const lx = 50 + Math.cos(a) * 14.2;
        const ly = 29 + Math.sin(a) * 8.2;
        const twist = Math.sin(a * 11) * 0.28;
        ell(lx, ly, 4.0, 3.6, (x, y, u, v) => {
          const grain = (hash2(x, y) - 0.5) * 0.14;
          return pick(ROPE, 0.56 - 0.35 * v - 0.18 * u + twist + grain, x, y, 0.4);
        });
      }
      // Lead twisted braid arching down to top steel ring knot
      for (let i = 0; i <= 42; i++) {
        const t = i / 42;
        const rx = 59 + t * 23;
        const ry = 29 + t * 14 - Math.sin(t * Math.PI) * 5.8;
        const twist = Math.sin(i * 1.1) * 0.26;
        ell(rx, ry, 4.8, 4.2, (x, y, u, v) => {
          const grain = (hash2(x, y) - 0.5) * 0.12;
          return pick(ROPE, 0.62 - 0.4 * v + twist + grain, x, y, 0.38);
        });
      }
    }, rgb("#57321c"), rgb("#29160b"), 1);

    // Tightly whipped bound rope knot gripping forged ring
    partTo(topBuf, () => {
      for (let k = 0; k < 4; k++) {
        const ky = 37 + k * 3.4;
        for (let dx = -7; dx <= 7; dx++) {
          const u = dx / 7;
          const x = 82 + dx;
          const l = 0.62 - u * 0.32 + (k % 2 === 0 ? 0.08 : -0.06) + (hash2(x, Math.round(ky)) - 0.5) * 0.12;
          px(x, ky, pick(ROPE, l, x, Math.round(ky), 0.3));
          px(x, ky + 1, pick(ROPE, l - 0.14, x, Math.round(ky + 1), 0.3));
          px(x, ky + 2, ROPE[1]);
        }
      }
    }, rgb("#57321c"), rgb("#29160b"), 1);

    // Forged hollow steel hanging eye-ring
    partTo(topBuf, () => {
      for (let a = 0; a < Math.PI * 2; a += 0.07) {
        const ex = 82 + Math.cos(a) * 10.6;
        const ey = 56 + Math.sin(a) * 7.6;
        ell(ex, ey, 2.9, 2.8, (x, y, u, v) => {
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(STEEL, 0.32 + 0.55 * z - 0.3 * Math.sin(a) - 0.2 * u, x, y, 0.35);
        });
      }
      for (let a = -Math.PI * 0.85; a <= -Math.PI * 0.15; a += 0.1) {
        px(82 + Math.cos(a) * 11.2, 56 + Math.sin(a) * 8.2, W);
      }
    }, rgb("#34405c"), rgb("#181e2e"), 1);
  }

  // Sculpted curved grappling fluke with tapered beveled blade spine & sharp barbed tip
  function drawClaw(dir, openT, isBack, sheenPos) {
    const ramp = isBack ? BSTEEL : STEEL;
    const xBase = 82 + dir * (isBack ? 5.5 : 9.5);
    const yBase = isBack ? 112 : 122;
    const reach = isBack ? (11 + openT * 21) : (16 + openT * 34);
    const drop = isBack ? (34 - openT * 4) : (39 - openT * 2);

    const p0x = xBase, p0y = yBase;
    const p1x = xBase + dir * reach * 0.94;
    const p1y = yBase + 10 - openT * 4;
    const p2x = xBase + dir * reach;
    const p2y = yBase - drop;

    partTo(main, () => {
      const steps = 48;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const it = 1 - t;
        const cx = it * it * p0x + 2 * it * t * p1x + t * t * p2x;
        const cy = it * it * p0y + 2 * it * t * p1y + t * t * p2y;
        const rad = (isBack ? 4.8 : 6.4) * (1 - t * 0.72);
        const flash = sheenPos > 0 && Math.abs((cx + cy * 0.62) - sheenPos) < 9.0;
        ell(cx, cy, rad, rad, (x, y, u, v) => {
          if (flash) return t > 0.5 ? W : rgb("#d6f2ff");
          const grain = (hash2(x, y) - 0.5) * 0.06;
          // Forged beveled steel cross-section (bright outer edge, dark inner flute shadow!)
          let l = 0.52 - v * 0.36 - (u * dir) * 0.25 + t * 0.18 + grain;
          if (Math.abs(u) < 0.2 && t > 0.15 && t < 0.75) l -= 0.18; // recessed blade fuller
          if (t > 0.84) l += 0.28; // razor polished spear tip
          return pick(ramp, l, x, y, 0.36);
        });
      }
      // Crisp razor inward grappling barb hook at blade tip
      const bx = p2x - dir * (isBack ? 5.8 : 8.8);
      const by = p2y + (isBack ? 6.8 : 10.0);
      const flashTip = sheenPos > 0 && Math.abs((p2x + p2y * 0.62) - sheenPos) < 12;
      seg(p2x, p2y, bx, by, flashTip ? W : ramp[ramp.length - 1], isBack ? 3 : 4);
      seg(p2x, p2y, bx + dir * 2, by - 1, flashTip ? W : ramp[ramp.length - 2], 1);
      px(p2x, p2y, W);
    }, isBack ? rgb("#29334a") : rgb("#3b4969"), rgb("#151a29"), isBack ? 1 : 2);
  }

  function drawStar(cx, cy, r, colFill, colEdge) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r <= 0) return;
    cur = main;
    for (let k = -r; k <= r; k++) {
      const ad = Math.abs(k);
      px(cx + k, cy, ad >= r - 1 ? colEdge : ad >= r * 0.5 ? colFill : W);
      px(cx, cy + k, ad >= r - 1 ? colEdge : ad >= r * 0.5 ? colFill : W);
    }
    px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W);
    px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W);
    px(cx, cy, W);
  }

  buildTop();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const tShift = (f + 5) % 48;
    let openT = 0;
    if (tShift < 9) {
      openT = 1 - Math.pow(1 - tShift / 8, 3);
      if (tShift === 8) openT = 1.05;
    } else if (tShift < 28) {
      openT = 1;
    } else if (tShift < 36) {
      openT = Math.pow(1 - (tShift - 28) / 7, 2);
    } else {
      openT = 0;
    }
    const sheenPos = (tShift >= 11 && tShift <= 26) ? 62 + (tShift - 11) * 10.5 : -1;
    const magPulse = openT > 0.8 && Math.sin(f * 0.9) > 0;

    main.set(topBuf);

    // Back pair of depth-offset curved steel grappling claws (#3 & #4)
    drawClaw(-1, openT, true, sheenPos);
    drawClaw(1, openT, true, sheenPos);

    // Heavy forged central shaft with electromagnetic copper-cyan coil housing
    partTo(main, () => {
      rect(75, 62, 14, 62, (x, y) => {
        const u = (x - 75) / 13;
        const brush = (hash2(x, Math.floor(y / 2)) - 0.5) * 0.06;
        // Machined cylindrical steel sheen
        const l = 0.88 - Math.abs(u - 0.25) * 1.15 - (u > 0.5 ? 0.15 : 0) + brush;
        return pick(STEEL, l, x, y, 0.35);
      });
      seg(77, 64, 77, 118, W);
      seg(87, 64, 87, 118, STEEL[1]);

      // Upper & lower steel collar rings + glowing magnetic induction band
      rect(70, 82, 24, 15, (x, y) => {
        const u = (x - 70) / 23;
        if (y === 82 || y === 83) return pick(STEEL, 0.90 - u * 0.45, x, y);
        if (y >= 95) return pick(STEEL, 0.25 - u * 0.15, x, y);
        // Subtle copper winding coil edge dividers
        if (y === 85 || y === 93) return pick(COPPER, 0.72 - u * 0.4, x, y);
        // Glowing pulsing cyan magnetic flux strip!
        const glow = magPulse ? 0.92 : 0.65;
        return pick(MAG, glow - Math.abs(u - 0.35) * 0.75 + (y === 89 ? 0.18 : 0), x, y, 0.3);
      });
      seg(73, 89, 86, 89, magPulse ? W : MAG[5]);
      // Side micro hex bolt rivets on magnetic housing
      for (const rx of [73, 91]) {
        px(rx, 83, W); px(rx, 95, STEEL[0]);
      }

      // Chunky domed bolted steel hinge collar anchoring all 4 flukes
      ell(82, 124, 14.5, 10.5, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = clamp(0.18 + 0.80 * (-0.42 * u - 0.50 * v + 0.68 * z), 0, 1);
        return pick(STEEL, l, x, y, 0.35);
      });
      // Center hinge axle pin & side rivets
      ell(82, 125, 4.2, 4.2, (x, y, u, v) => pick(STEEL, 0.25 + 0.65 * (-u * 0.5 - v * 0.5 + 0.6), x, y));
      px(81, 124, W);
      px(73, 122, W); px(90, 122, STEEL[6]);
      // Steel bottom cap boss
      rect(77, 134, 10, 6, (x, y) => pick(STEEL, 0.72 - (x - 77) / 9 * 0.58, x, y));
      seg(78, 135, 81, 135, W);
    }, rgb("#374463"), rgb("#151b2b"), 2);

    // Bold wide gleaming front pair of forged silver curved grappling claws (#1 & #2)
    drawClaw(-1, openT, false, sheenPos);
    drawClaw(1, openT, false, sheenPos);

    // Crisp mechanical snap flash on collar & glint star on barbed fluke
    if (tShift === 8 || tShift === 9) {
      drawStar(82, 124, tShift === 9 ? 9 : 6, MAG[4], MAG[2]);
    }
    if (tShift >= 17 && tShift <= 23) {
      const r = [3, 5, 7, 8, 6, 4, 2][tShift - 17];
      drawStar(124, 94, r, MAG[4], MAG[2]);
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_grapple_anchor_hi;
},
function(){
const dried_lavender_wreath_hi = (() => {
  // 紫が香るドライラベンダーの輪　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const ringBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.48) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function partTo(dest, fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.52;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dest[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          dest[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          dest[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const SAGE = R("#1a2b25", "#294037", "#3d5c4e", "#567d6a", "#729e88", "#94bfaa", "#b8dbc9", "#dcf2e6");
  const TWIG = R("#2e1e14", "#4a301f", "#6b472f", "#8f6241", "#b07f58");
  const LAV = R("#241133", "#381c52", "#522a75", "#703c99", "#9158bd", "#b27ad9", "#cfa1ed", "#e8c9fa", "#f8e8ff");
  const LINEN = R("#4d3623", "#6b4d32", "#8f6a46", "#b38b5f", "#d4ae7e", "#ebd0a4", "#f8e6c4", "#fff6e3");

  const WX = 82, WY = 70;

  function buildWreath() {
    // Twisted natural twine hanging loop at top center
    partTo(ringBuf, () => {
      seg(WX - 8, 28, WX, 13, (x, y) => pick(LINEN, 0.72 + Math.sin(y * 1.4) * 0.16, x, y), 3);
      seg(WX + 8, 28, WX, 13, (x, y) => pick(LINEN, 0.45 + Math.sin(y * 1.4) * 0.14, x, y), 3);
      px(WX, 13, LINEN[7]);
    }, rgb("#573e29"), rgb("#362518"), 1);

    // Entwined rustic twig & dried silver-sage stem base ring
    partTo(ringBuf, () => {
      for (let i = 0; i < 200; i++) {
        const a = (i / 200) * Math.PI * 2;
        const rMid = 39.5 + Math.sin(a * 6) * 2.2 + Math.cos(a * 9) * 1.2;
        const x = WX + Math.cos(a) * rMid;
        const y = WY + Math.sin(a) * rMid;
        const isTwig = (i % 5 === 0 || i % 7 === 0);
        const topLight = clamp(0.54 - Math.sin(a) * 0.25 - Math.cos(a) * 0.14, 0.12, 0.92);
        ell(x, y, 8.6, 8.6, (pxX, pxY, u, v) => {
          const grain = (hash2(pxX, pxY) - 0.5) * 0.18;
          const ramp = isTwig ? TWIG : SAGE;
          return pick(ramp, topLight - v * 0.22 - u * 0.12 + grain, pxX, pxY, 0.45);
        });
      }
      // Subtle twisted vine accent strands weaving visibly over the stems
      for (let i = 0; i < 140; i++) {
        const a = (i / 140) * Math.PI * 2;
        const r = 39.5 + Math.sin(a * 7.5) * 6.5;
        const lx = WX + Math.cos(a) * r;
        const ly = WY + Math.sin(a) * r;
        px(lx, ly, Math.sin(a) < 0 ? SAGE[6] : SAGE[1]);
        px(lx + 1, ly, Math.sin(a) < 0 ? TWIG[4] : TWIG[0]);
      }
      // Delicate outward dried sage leaf sprigs fanning gently between flower clusters
      for (let i = 0; i < 16; i++) {
        const a = ((i + 0.45) / 16) * Math.PI * 2;
        const x0 = WX + Math.cos(a) * 41;
        const y0 = WY + Math.sin(a) * 41;
        const x1 = WX + Math.cos(a + 0.28) * 56;
        const y1 = WY + Math.sin(a + 0.28) * 56;
        const dx = x1 - x0, dy = y1 - y0;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len, ny = dx / len;
        for (let t = 0; t <= 16; t++) {
          const u = t / 16;
          const hw = Math.sin(u * Math.PI) * 3.8;
          const mx = x0 + dx * u, my = y0 + dy * u;
          for (let s = -hw; s <= hw; s += 0.8) {
            px(mx + nx * s, my + ny * s,
              Math.abs(s) < 0.7 ? SAGE[7] : pick(SAGE, 0.45 + u * 0.25 + (s > 0 ? 0.14 : -0.14), mx, my));
          }
        }
      }
    }, rgb("#2a4239"), rgb("#15241e"), 1);

    // Richly layered dried lavender flower spikes fanning clockwise all around the ring!
    partTo(ringBuf, () => {
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * Math.PI * 2;
        const rOff = ((i * 11) % 7) - 3;
        const sx0 = WX + Math.cos(a) * (35 + rOff);
        const sy0 = WY + Math.sin(a) * (35 + rOff);
        const dirA = a + 1.12 + (((i % 3) - 1) * 0.13);
        const len = 18 + (i % 3) * 4.5;
        const tx = sx0 + Math.cos(dirA) * len;
        const ty = sy0 + Math.sin(dirA) * len;
        // Thin silver-sage stem holding the flower head
        seg(sx0, sy0, sx0 + (tx - sx0) * 0.55, sy0 + (ty - sy0) * 0.55, SAGE[5], 2);
        // 5 tiered aromatic dried purple florets tapering to a delicate tip bud
        for (let b = 0; b <= 4; b++) {
          const u = 0.20 + b * 0.20;
          const bx = sx0 + (tx - sx0) * u;
          const by = sy0 + (ty - sy0) * u;
          const rad = b === 4 ? 2.2 : b === 3 ? 3.2 : 4.2;
          const sideOff = (b % 2 === 0 ? 1.4 : -1.4);
          const nx = -Math.sin(dirA), ny = Math.cos(dirA);
          const lightBoost = clamp(0.18 - Math.sin(a) * 0.16 - Math.cos(a) * 0.10 + b * 0.08, -0.05, 0.45);
          for (const pair of b === 4 ? [0] : [-sideOff, sideOff]) {
            ell(bx + nx * pair, by + ny * pair, rad * 0.85, rad * 1.05, (pxX, pxY, ex, ey) =>
              pick(LAV, 0.42 + lightBoost - ey * 0.26 - ex * 0.16 + (hash2(pxX, pxY) - 0.5) * 0.12, pxX, pxY, 0.4));
          }
          if (b === 3 && Math.sin(a) < 0.3) px(bx - 1, by - 1, LAV[8]);
        }
      }
      // Inner nestled accent buds giving lush rounded botanical volume
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2 + 0.15;
        const ix = WX + Math.cos(a) * 32.5;
        const iy = WY + Math.sin(a) * 32.5;
        ell(ix, iy, 3.4, 3.4, (x, y, u, v) =>
          pick(LAV, 0.50 - v * 0.25 - Math.sin(a) * 0.15, x, y, 0.4));
      }
    }, rgb("#3d1f59"), rgb("#1c0c2b"), 1);
  }

  function linenTex(x, y, base) {
    // Authentic natural woven oatmeal-linen warp & weft slub micro-grid!
    const warp = (x % 3 === 0) ? -0.05 : 0;
    const weft = (y % 3 === 0) ? 0.05 : 0;
    const slub = (hash2(Math.floor(x / 3), y) - 0.5) * 0.07;
    return pick(LINEN, base + warp + weft + slub, x, y, 0.38);
  }

  buildWreath();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const sway = Math.sin(ph);
    const sway2 = Math.sin(ph - 0.85);
    main.set(ringBuf);

    // Gently fluttering swallowed-tail natural linen ribbon tails below bow!
    partTo(main, () => {
      for (const side of [-1, 1]) {
        const sWave = side < 0 ? sway : sway2;
        const sLag = side < 0 ? sway2 : sway;
        for (let t = 0; t <= 38; t++) {
          const u = t / 38;
          const flutter = Math.sin(u * 2.3 + (side < 0 ? 0 : -0.9)) * sWave * 7.2 + sLag * u * 3.2;
          const cx = WX + side * (7.5 + u * 21.0) + flutter;
          const cy = 110 + u * 34.0;
          const hw = 4.6 + u * 2.2;
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            // Classic notched swallowtail cut at bottom ribbon tips
            if (t >= 31 && Math.abs(dx) < (t - 30) * 0.78) continue;
            const nu = dx / hw;
            const edgeHem = Math.abs(nu) > 0.82 ? 0.09 : 0;
            const shade = 0.62 - nu * 0.24 - u * 0.16 + Math.cos(u * 6 + side) * 0.06 + edgeHem;
            px(cx + dx, cy, linenTex(Math.round(cx + dx), Math.round(cy), shade));
          }
        }
      }
    }, rgb("#5c422c"), rgb("#332215"), 1);

    // Sculpted puffy tied linen bow loops & central gathered knot
    partTo(main, () => {
      for (const side of [-1, 1]) {
        const lx = WX + side * 17.5 + Math.round(sway * 1.4);
        const ly = 108;
        ell(lx, ly, 14.5, 9.2, (x, y, u, v) => {
          // Soft horizontal pinched fabric pleat crease radiating from knot instead of a round dot
          const pleatDist = Math.abs(v - 0.06 * Math.sin(u * 2.2));
          const pleat = (u * side < 0.35 && pleatDist < 0.22) ? -0.30 * (1 - pleatDist / 0.22) : 0;
          const fold = Math.sin(v * 4.5) * 0.07;
          const shade = 0.68 - v * 0.30 - (u * side) * 0.14 + pleat + fold;
          return linenTex(x, y, shade);
        });
        // Sunlit top fold stitch crest on each bow ear
        seg(lx - 8, ly - 5, lx + 8, ly - 5, LINEN[7]);
      }
      // Central tightly wrapped linen knot with diagonal creases
      ell(WX, 108, 8.8, 7.6, (x, y, u, v) => {
        const crease = Math.sin(u * 4.5 + v * 2.0) * 0.09;
        return linenTex(x, y, 0.68 - v * 0.35 - u * 0.16 + crease);
      });
      seg(WX - 4, 104, WX + 4, 104, LINEN[7]);
    }, rgb("#5c422c"), rgb("#302014"), 1);

    // Delicate drifting aromatic lilac scent specks rising softly around the wreath
    cur = main;
    const motes = [
      { bx: 33, by: 56, off: 0 },
      { bx: 132, by: 66, off: 16 },
      { bx: 52, by: 36, off: 32 },
      { bx: 116, by: 40, off: 24 }
    ];
    for (const m of motes) {
      const cyc = (f + m.off) % 48;
      if (cyc < 26) {
        const mx = Math.round(m.bx + Math.sin(cyc * 0.35) * 4.5);
        const my = Math.round(m.by - cyc * 0.85);
        px(mx, my, cyc < 6 || cyc > 19 ? LAV[6] : LAV[8]);
        if (cyc > 7 && cyc < 18) {
          px(mx - 1, my, LAV[6]); px(mx + 1, my, LAV[6]);
        }
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dried_lavender_wreath_hi;
},
function(){
const cordless_ice_shaver_hand_hi = (() => {
  // 手持ち式のコードレス氷削り器　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bodyBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.45) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function partTo(dest, fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dest[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          dest[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          dest[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#ffffff");
  const BODY = R("#1b3f66", "#2b5d8f", "#3f7fb5", "#5ea3d6", "#83c4ed", "#aee0fa", "#d6f2ff", "#f2fbff");
  const SILVER = R("#262f42", "#414e69", "#647494", "#8c9eb8", "#b5c6de", "#dce7f5", "#ffffff");
  const ICE = R("#3870a6", "#5e9ed4", "#90c8f0", "#c2e7fc", "#e6f7ff", "#ffffff");
  const BTN = R("#103b8c", "#1e63c9", "#3699f0", "#64d8ff", "#b8f4ff", "#ffffff");
  const SNOW_EDGE = rgb("#6c90ba");
  const BX = 82;

  function buildBody() {
    // Bottom brushed stainless rotary blade discharge nozzle collar
    partTo(bodyBuf, () => {
      rect(BX - 18, 92, 36, 10, (x, y) => {
        const u = (x - BX) / 18;
        const brush = (hash2(x, Math.floor(y / 2)) - 0.5) * 0.06;
        if (y === 101) return pick(SILVER, 0.14 - Math.abs(u) * 0.08, x, y);
        return pick(SILVER, 0.72 - u * 0.42 - (u > 0 ? 0.1 : 0) + (y === 93 ? 0.18 : 0) + brush, x, y, 0.35);
      });
      seg(BX - 15, 93, BX + 8, 93, W);
      // Angled metal cutting teeth shadow hints under bottom rim
      for (const tx of [BX - 12, BX - 6, BX, BX + 6, BX + 12]) {
        rect(tx - 1, 98, 2, 3, SILVER[0]);
      }
    }, rgb("#354159"), rgb("#181f2e"), 1);

    // Sculpted side ergonomic thumb-grip fin
    partTo(bodyBuf, () => {
      rect(BX + 22, 34, 8, 26, (x, y) => {
        const v = (y - 34) / 25;
        const u = (x - (BX + 22)) / 7;
        return pick(BODY, 0.62 - u * 0.35 - Math.abs(v - 0.5) * 0.25, x, y, 0.32);
      });
      for (let gy = 38; gy <= 56; gy += 4) seg(BX + 24, gy, BX + 28, gy, BODY[0]);
      seg(BX + 23, 36, BX + 23, 57, BODY[6]);
    }, rgb("#234970"), rgb("#12263d"), 1);

    // Slim vertical satin sky-blue cordless cylindrical body housing
    partTo(bodyBuf, () => {
      for (let y = 21; y <= 92; y++) {
        const taper = y < 31 ? (31 - y) * 1.15 : (y > 85 ? (y - 85) * 1.05 : 0);
        const hw = Math.round(24.0 - taper);
        for (let x = BX - hw; x <= BX + hw; x++) {
          const u = (x - BX) / (hw || 1);
          const sheen = Math.exp(-((u + 0.42) * (u + 0.42) * 11)) * 0.32;
          const rimAO = u > 0.68 ? -(u - 0.68) * 0.65 : 0;
          const l = 0.56 - u * 0.34 + sheen + rimAO + (hash2(x, y) - 0.5) * 0.04;
          px(x, y, pick(BODY, l, x, y, 0.36));
        }
      }
      // Glossy rounded dome top cap
      ell(BX, 24, 18.5, 9.0, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(BODY, clamp(0.18 + 0.80 * (-0.38 * u - 0.55 * v + 0.65 * z), 0, 1), x, y, 0.35);
      });
      // Crisp satin white vertical accent stripe along left handle flank
      rect(BX - 13, 37, 4, 23, (x, y) => x === BX - 13 ? W : rgb("#dcf2ff"));
      // Brushed stainless-steel mid-seam dividing upper motor & lower ice chamber
      rect(BX - 23, 59, 46, 5, (x, y) => {
        const u = (x - BX) / 23;
        if (y === 59) return pick(SILVER, 0.92 - u * 0.35, x, y);
        if (y === 61) return SILVER[1];
        return pick(SILVER, 0.58 - u * 0.35, x, y, 0.25);
      });
      // Ergonomic sculpted rubber grip ridges on right side
      for (const gy of [40, 45, 50, 55]) {
        seg(BX + 11, gy, BX + 19, gy, BODY[0]);
        seg(BX + 11, gy + 1, BX + 19, gy + 1, BODY[5]);
      }
      // Recessed bezel framing clear lower ice chamber pane
      rect(BX - 16, 67, 32, 22, (x, y) => {
        if (y === 67 || x === BX - 16) return BODY[0];
        if (y === 88 || x === BX + 15) return BODY[6];
        return ICE[1];
      });
    }, rgb("#214a75"), rgb("#112640"), 2);
  }

  buildBody();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const lit = 0.52 + 0.48 * Math.sin(ph * 2);

    main.set(bodyBuf);

    // Translucent ice chamber showing chunky tumbling shaved cubes & glossy acrylic glare
    cur = main;
    const jx = (f % 6 < 3) ? 0 : 1;
    const jy = (f % 4 < 2) ? 0 : 1;
    rect(BX - 15, 68, 30, 19, ICE[1]);
    // Three faceted translucent ice blocks tumbling softly inside chamber
    const cubes = [
      { x: BX - 12 + jx, y: 71, w: 10, h: 10 },
      { x: BX + 1 - jx, y: 73 + jy, w: 11, h: 10 },
      { x: BX - 4, y: 69 + (jy ? 0 : 1), w: 9, h: 8 }
    ];
    for (const cb of cubes) {
      rect(cb.x, cb.y, cb.w, cb.h, (x, y) => {
        const u = (x - cb.x) / cb.w, v = (y - cb.y) / cb.h;
        if (u < 0.25 || v < 0.25) return ICE[4];
        if (u > 0.78 || v > 0.78) return ICE[2];
        return ICE[3];
      });
      seg(cb.x, cb.y, cb.x + cb.w - 2, cb.y, W);
    }
    // Crisp curved acrylic pane diagonal glare streak
    seg(BX - 12, 70, BX - 12, 84, W);
    seg(BX - 11, 70, BX - 7, 74, W);
    px(BX - 10, 71, ICE[4]);

    // Prominent glowing blue power button on upper front face!
    partTo(main, () => {
      ell(BX - 2, 37, 9.2, 9.2, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.74) return pick(SILVER, 0.85 - v * 0.45 - u * 0.25, x, y, 0.25);
        const core = 0.35 + lit * 0.62 - d * 0.45;
        return pick(BTN, core, x, y, 0.35);
      });
      // Crisp tiny power-symbol ring & line glow icon on button
      for (let a = -0.8; a <= Math.PI + 0.8; a += 0.2) {
        if (Math.abs(a - Math.PI * 1.5) < 0.45) continue;
        px(BX - 2 + Math.cos(a) * 3.8, 37 + Math.sin(a) * 3.8, W);
      }
      seg(BX - 2, 32, BX - 2, 36, W);
      // Small glowing indicator bar below power button
      rect(BX - 5, 49, 6, 3, lit > 0.55 ? BTN[3] : BTN[0]);
      if (lit > 0.68) seg(BX - 4, 50, BX, 50, W);
    }, rgb("#2a4a78"), rgb("#122342"), 1);

    // Subtle green-mint cordless battery LED indicator dot
    const batCol = (f % 16 < 12) ? rgb("#75ffbe") : rgb("#1a6345");
    rect(BX + 10, 35, 3, 3, batCol);
    if (f % 16 < 12) px(BX + 10, 35, W);

    // Crisp luminous cyan blink rays radiating softly from lit upper power button
    if (lit > 0.66) {
      const r = lit > 0.88 ? 6 : 3;
      for (let i = 1; i <= r; i++) {
        const c = i <= 2 ? BTN[5] : i <= 4 ? BTN[3] : BTN[2];
        px(BX - 15 - i, 37, c);
        px(BX - 2, 23 - i, c);
        px(BX - 11 - i, 28 - i, c);
      }
    }

    // Lush feathery cascade of powdery white shaved snow-ice pouring from nozzle!
    partTo(main, () => {
      for (let k = 0; k < 44; k++) {
        const y = 102 + k;
        const spread = 6 + Math.floor(k * 0.66);
        const sway = Math.sin(k * 0.22 - f * 0.45) * 3.2;
        for (let dx = -spread; dx <= spread; dx++) {
          const u = Math.abs(dx) / (spread || 1);
          const n = ((dx * 19 + k * 29 - f * 9) % 13 + 13) % 13;
          if (k > 29 && n > (44 - k) * 0.72 + 1) continue;
          if (u > 0.78 && n > 6) continue;
          if (u > 0.45 && k > 20 && n === 0) continue;
          const x = BX + dx + sway;
          px(x, y, n < 5 ? W : n < 9 ? rgb("#dff4ff") : rgb("#b5dcf7"));
        }
      }
    }, rgb("#8fb6db"), rgb("#739ac4"), 1);

    // Airy un-outlined drifting frost crystals & powdery ice flakes dispersing smoothly
    cur = main;
    for (let i = 0; i < 34; i++) {
      const cyc = (f + i * 3.5) % 24;
      const u = cyc / 24;
      const side = i % 2 === 0 ? -1 : 1;
      const fx = BX + side * (11 + u * 36 + (i % 4) * 4.5) + Math.sin(u * 4.5 + i) * 3.6;
      const fy = 103 + u * 43;
      if (fy <= 147) {
        const c = cyc % 4 < 2 ? W : rgb("#d6f2ff");
        px(fx, fy, c);
        if (i % 3 === 0 && cyc < 14) {
          px(fx + 1, fy, rgb("#e8f8ff"));
          px(fx, fy + 1, rgb("#b8e0fa"));
        }
        if (i % 6 === 0 && cyc < 12) {
          px(fx - 1, fy, W); px(fx + 1, fy, W); px(fx, fy - 1, W); px(fx, fy + 1, W);
        }
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cordless_ice_shaver_hand_hi;
},
function(){
const bolero_cropped_jacket_hi = (() => {
  // 金縁飾りの赤い短丈ボレロ　12fps・48コマ
  const N = 164;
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
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.45) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
        for (let x = x0; x <= x1; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.5;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          main[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          main[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#fffef5");
  const RED = R("#300510", "#4f0b1c", "#731227", "#991b31", "#bf263b", "#de3a48", "#f25b63", "#ff8a8a", "#ffc0b8");
  const LINING = R("#1a040b", "#2e0814", "#470e20", "#63162e");
  const GOLD = R("#4f2d06", "#7a4a0b", "#a86b14", "#d69422", "#f2be3d", "#ffe073", "#fff5b8");

  function velvetTex(x, y, base) {
    // Rich diagonal velvet-twill woven cloth sheen
    const twill = ((x + y) % 3 === 0) ? 0.035 : -0.02;
    const micro = (hash2(x, y) - 0.5) * 0.06;
    return pick(RED, base + twill + micro, x, y, 0.42);
  }

  function goldBraid(x0, y0, x1, y1, w, glint) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 0; i <= n; i++) {
      const mx = x0 + dx * (i / n), my = y0 + dy * (i / n);
      const twist = Math.sin(i * 0.85) * 0.22;
      for (let s = -w * 0.5; s <= w * 0.5; s += 0.8) {
        const pxX = mx + nx * s, pxY = my + ny * s;
        const hitGlint = glint > 0 && Math.abs(pxY - glint) < 5 && Math.abs(s) < 1.3;
        if (hitGlint) {
          px(pxX, pxY, W);
        } else {
          const edge = Math.abs(s) > w * 0.36 ? -0.26 : 0;
          px(pxX, pxY, pick(GOLD, 0.65 - (s / w) * 0.28 + twist + edge, Math.round(pxX), Math.round(pxY), 0.3));
        }
      }
    }
  }

  function drawSleeve(dir, bob, flare, glint) {
    part(() => {
      const shx = 82 + dir * 29;
      const shy = 53 + bob;
      const elx = 82 + dir * (45 + flare * 0.38);
      const ely = 82 + bob;
      const cfx = 82 + dir * (50 + flare * 0.55);
      const cfy = 115 + bob;

      const pts = [
        [shx - dir * 7, shy - 10],
        [shx + dir * 15, shy - 7],
        [elx + dir * 12, ely + 2],
        [cfx + dir * 11, cfy - 2],
        [cfx - dir * 12, cfy + 3],
        [elx - dir * 10, ely + 5],
        [shx - dir * 7, shy + 19]
      ];
      poly(pts, (x, y) => {
        const dist = (x - 82) * dir;
        const u = (y - (shy - 10)) / (cfy - (shy - 10));
        const fold = Math.sin(u * 10 + (x - shx) * 0.14 * dir) * 0.10;
        let l = 0.58 - (dir > 0 ? 0.12 : 0) - u * 0.22 + fold;
        if (dist < 40) l -= 0.24; // underarm AO shadow
        if (y < 60 + bob && dist > 30) l += 0.16;
        return velvetTex(x, y, l);
      });

      // Sculpted puffed shoulder cap gather folds
      ell(shx + dir * 4, shy + 2, 13.5, 11.2, (x, y, u, v) => {
        const pleat = Math.sin((u * dir - v * 0.4) * 9) * 0.08;
        return velvetTex(x, y, 0.66 - v * 0.35 - u * dir * 0.18 + pleat);
      });

      // Ornate curved gold-braid epaulette shoulder trim
      for (let a = -0.95; a <= 1.25; a += 0.08) {
        const ex = shx + dir * (5 + Math.cos(a) * 11.2);
        const ey = shy - 7 + Math.sin(a) * 10.6;
        px(ex, ey, GOLD[5]); px(ex, ey + 1, GOLD[3]); px(ex, ey + 2, GOLD[1]);
      }

      // Double-band embroidered gold cuff trim with pearl beading!
      goldBraid(cfx - dir * 12, cfy - 5, cfx + dir * 10, cfy - 7, 4.5, glint);
      goldBraid(cfx - dir * 12, cfy + 1, cfx + dir * 10, cfy - 1, 3.8, glint);
      for (let k = -9; k <= 8; k += 4) {
        ell(cfx + k, cfy - 9, 1.4, 1.4, GOLD[6]);
        px(cfx + k, cfy - 9, W);
      }
      // Deep inner sleeve hollow shadow rim
      seg(cfx - dir * 10, cfy + 4, cfx + dir * 8, cfy + 2, LINING[1], 3);
    }, rgb("#571022"), rgb("#29040e"), 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const ph = (f / 48) * Math.PI * 2;
    const dance = Math.sin(ph * 2);
    const bob = Math.round(Math.sin(ph * 2) * 3.2);
    const flare = (Math.sin(ph * 2 - 0.5) + 1) * 0.5 * 13.0;
    const glint = 32 + ((f * 2.2) % 90);

    main.fill(0);

    // Rich deep burgundy inner back lining inside the open bolero chest
    part(() => {
      poly([
        [58, 44 + bob], [106, 44 + bob],
        [116, 94 + bob], [48, 94 + bob]
      ], (x, y) => {
        const u = Math.abs(x - 82) / 34;
        const v = (y - (44 + bob)) / 50;
        return pick(LINING, 0.72 - v * 0.52 + u * 0.16 + (hash2(x, y) - 0.5) * 0.08, x, y, 0.35);
      });
      // Delicate woven cream & gold neck brand label tag inside back collar
      rect(75, 49 + bob, 14, 5, rgb("#f2e4c4"));
      seg(76, 50 + bob, 87, 50 + bob, GOLD[3]);
      seg(78, 52 + bob, 85, 52 + bob, GOLD[0]);
    }, rgb("#3d0918"), rgb("#1c030a"), 1);

    // Left & right flared puff-shoulder sleeves
    drawSleeve(-1, bob, flare * 0.42, glint);
    drawSleeve(1, bob, flare * 0.42, glint);

    // Sculpted high standing crimson collar bordered in antique gold braid
    part(() => {
      poly([
        [58, 36 + bob], [82, 31 + bob], [106, 36 + bob],
        [110, 48 + bob], [101, 48 + bob], [82, 43 + bob],
        [63, 48 + bob], [54, 48 + bob]
      ], (x, y) => {
        const u = (x - 82) / 28;
        return velvetTex(x, y, 0.62 - Math.abs(u) * 0.24 - (y - (31 + bob)) * 0.015);
      });
      goldBraid(58, 36 + bob, 82, 31 + bob, 3.6, glint);
      goldBraid(82, 31 + bob, 106, 36 + bob, 3.6, glint);
      goldBraid(57, 45 + bob, 82, 40 + bob, 2.4, glint);
      goldBraid(82, 40 + bob, 107, 45 + bob, 2.4, glint);
    }, rgb("#611325"), rgb("#29050f"), 1);

    // Symmetrical dancing cropped front panels flaring gracefully open & closed!
    for (const dir of [-1, 1]) {
      part(() => {
        const inTop = 82 + dir * 6.0;
        const inMid = 82 + dir * (14.5 + flare * 0.65);
        const inBot = 82 + dir * (27.0 + flare);
        const outTop = 82 + dir * 32.0;
        const outBot = 82 + dir * (39.0 + flare * 0.55);
        const topY = 44 + bob;
        const midY = Math.round(topY + 34);
        const botY = 108 + bob - Math.round(flare * 0.6);

        poly([
          [inTop, topY],
          [outTop, topY + 5],
          [outBot, botY - 12],
          [inBot, botY],
          [inMid, midY]
        ], (x, y) => {
          const u = (y - topY) / (botY - topY);
          const side = (x - 82) * dir;
          const drape = Math.sin(u * 6.5 - side * 0.14) * 0.11;
          let l = 0.64 - u * 0.36 - (side > 26 ? 0.16 : 0) + (dir > 0 ? -0.06 : 0.04) + drape;
          if (side < 20 && u < 0.36) l += 0.12;
          return velvetTex(x, y, l);
        });
        // Deep sculpted fabric fold crease sweeping down each flaring panel
        seg(outTop - dir * 5, topY + 14, inBot + dir * 5, botY - 12, RED[1], 2);
        seg(outTop - dir * 7, topY + 14, inBot + dir * 3, botY - 12, RED[6]);

        // Ornate woven gold-braid lapel & curved lower hem embroidery trim
        goldBraid(inTop, topY, inMid, midY, 5.2, glint);
        goldBraid(inMid, midY, inBot, botY, 5.2, glint);
        goldBraid(inBot, botY, outBot, botY - 12, 4.8, glint);
        // Inner secondary thin gold soutache scroll border
        goldBraid(inTop + dir * 6, topY + 3, inMid + dir * 6, midY, 1.8, glint);
        goldBraid(inMid + dir * 6, midY, inBot + dir * 4, botY - 6, 1.8, glint);

        // Three ornate braided gold frog fasteners with hanging knot buttons
        for (let k = 0; k < 3; k++) {
          const fy = topY + 15 + k * 14.5;
          const fx = inTop + dir * (9 + k * 3.8 + flare * k * 0.14);
          goldBraid(fx, fy, fx + dir * 9, fy + 1, 2.8, glint);
          ell(fx + dir * 9.5, fy + 1, 2.6, 2.4, GOLD[5]);
          px(fx + dir * 9, fy, W);
          px(fx + dir * 10, fy + 2, GOLD[0]);
        }
      }, rgb("#571022"), rgb("#29040e"), 2);
    }

    // Crisp gold embroidery twinkle sparkling at widest dancing flare!
    cur = main;
    if (flare > 9.5) {
      const spR = dance > 0.65 ? 5 : 3;
      for (const sx of [82 - 33, 82 + 33]) {
        const sy = 101 + bob;
        for (let k = -spR; k <= spR; k++) {
          px(sx + k, sy, Math.abs(k) < 2 ? W : GOLD[5]);
          px(sx, sy + k, Math.abs(k) < 2 ? W : GOLD[5]);
        }
      }
    }

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bolero_cropped_jacket_hi;
},
function(){
const stealth_sound_ripple_ui_hi = (() => {
  // 足音の大きさを示す靴音波紋UI　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const dialBuf = new Uint32Array(N * N);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(rgb); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, t, x, y, amt = 0.45) {
    const i = Math.floor(clamp(t, 0, 1) * (ramp.length - 0.001) + (bayer(x, y) - 0.5) * amt);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 7 || y < 7 || x > N - 8 || y > N - 8 || !c) return;
    cur[y * N + x] = typeof c === "function" ? c(x, y) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function partTo(dest, fn, edgeTop, edgeBot, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = dest;
    if (bx1 < bx0) return;
    const x0 = Math.max(7, bx0 - 2), x1 = Math.min(N - 8, bx1 + 2);
    const y0 = Math.max(7, by0 - 2), y1 = Math.min(N - 8, by1 + 2);
    const midY = (by0 + by1) * 0.52;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { dest[i] = temp[i]; continue; }
        if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) {
          dest[i] = (y > midY || (temp[i - N] && !temp[i + N])) ? edgeBot : edgeTop;
        } else if (thick > 1 && y > midY && temp[i - 2 * N] && (temp[i - N - 1] || temp[i - N + 1])) {
          dest[i] = edgeBot;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const W = rgb("#ffffff");
  const BEZEL = R("#141a2e", "#222e4f", "#344775", "#4c67a1", "#6e8dc7", "#9bb7e6", "#cbe0fa", "#f0f7ff");
  const DIAL = R("#070c1a", "#0c152b", "#121f3d", "#182b52", "#203969", "#2b4980");
  const RING = R("#12418a", "#1d63bd", "#2d92e0", "#5cc8fa", "#a8edff", "#e8fcff");
  const FOOT = R("#7a9ec9", "#a3c1e3", "#cde2f7", "#e8f3ff", "#ffffff");
  const CX = 82, CY = 82, RAD = 65;

  function buildDial() {
    // Machined metallic gunmetal/indigo circular UI medallion bezel + recessed midnight navy dial
    partTo(dialBuf, () => {
      for (let y = CY - RAD; y <= CY + RAD; y++) {
        for (let x = CX - RAD; x <= CX + RAD; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r > RAD) continue;
          const u = dx / RAD, v = dy / RAD;
          const ang = Math.atan2(dy, dx);
          if (r > 55.5) {
            // Brushed machined metallic bezel with chamfered rim light
            const brush = Math.sin(r * 2.2) * 0.08 + (hash2(x, y) - 0.5) * 0.06;
            const l = 0.52 - 0.45 * u - 0.45 * v + brush;
            if (r > 63.0) {
              px(x, y, pick(BEZEL, l + 0.16, x, y, 0.3));
            } else if (r < 57.5) {
              px(x, y, pick(BEZEL, 0.25 + 0.35 * (u + v), x, y, 0.3)); // inner recessed step!
            } else {
              px(x, y, pick(BEZEL, l, x, y, 0.35));
            }
          } else {
            // Deep recessed midnight-navy stealth sonar dial with radial gradient & subtle grain
            const rn = r / 55.5;
            const grain = (hash2(x, y) - 0.5) * 0.05;
            let l = 0.85 - rn * 0.72 + grain;
            // Subtle concentric sonar distance circles
            if (Math.abs(r - 22) < 0.7 || Math.abs(r - 39) < 0.7) l -= 0.28;
            // Subtle dashed stealth crosshair ticks outside center
            if ((Math.abs(dx) < 0.8 && Math.abs(dy) > 22 && Math.abs(dy) < 51 && (Math.abs(dy) % 6 < 3)) ||
                (Math.abs(dy) < 0.8 && Math.abs(dx) > 22 && Math.abs(dx) < 51 && (Math.abs(dx) % 6 < 3))) {
              l -= 0.22;
            }
            px(x, y, pick(DIAL, l, x, y, 0.5));
          }
          // Subtle radial degree notches around the outer inner-bezel ring
          if (r >= 50 && r <= 53.5) {
            const deg = ((ang * 180 / Math.PI) + 360) % 90;
            if (deg < 3.5 || deg > 86.5) px(x, y, BEZEL[6]);
            else if (Math.abs(deg - 45) < 3.2) px(x, y, BEZEL[4]);
          }
        }
      }
      // Crisp N/E/S/W raised bezel jewel ticks
      for (const [tx, ty] of [[CX, CY - 59], [CX, CY + 59], [CX - 59, CY], [CX + 59, CY]]) {
        ell(tx, ty, 2.2, 2.2, BEZEL[6]);
        px(tx - 1, ty - 1, W);
      }
      // Subtle curved glass lens reflection arc sweeping upper-left inner dial edge
      for (let a = Math.PI * 1.07; a <= Math.PI * 1.50; a += 0.03) {
        const rx = CX + Math.cos(a) * 51.5;
        const ry = CY + Math.sin(a) * 51.5;
        px(rx, ry, BEZEL[7]);
        px(rx + 1, ry + 1, BEZEL[5]);
      }
    }, rgb("#2a3b63"), rgb("#0e1324"), 2);
  }

  function drawRipple(cx, cy, t) {
    // Crisp expanding elliptical sound-wave ripple gently fragmenting into quiet dashes
    const r = 14 + t * 39;
    const steps = Math.max(48, Math.round(r * 6.5));
    cur = main;
    for (let i = 0; i < steps; i++) {
      if (t > 0.78 && i % 4 !== 0) continue;
      if (t > 0.56 && i % 3 === 0) continue;
      if (t > 0.34 && i % 7 === 0) continue;
      const a = (i / steps) * Math.PI * 2;
      const rx = cx + Math.cos(a) * r;
      const ry = cy + Math.sin(a) * r * 0.88;
      if (Math.hypot(rx - CX, ry - CY) > 52.5) continue;
      const c = t < 0.20 ? RING[5] : t < 0.42 ? RING[4] : t < 0.65 ? RING[3] : t < 0.84 ? RING[2] : RING[0];
      px(rx, ry, c);
      if (t < 0.32) {
        px(rx, ry + (Math.sin(a) > 0 ? -1 : 1), RING[2]);
      }
    }
  }

  buildDial();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.set(dialBuf);

    // Gentle quiet sinking cadence matching two soft stealth steps per 4s loop
    let sink = 0;
    if (f >= 4 && f < 16) sink = Math.sin((f - 4) / 12 * Math.PI) * 5.2;
    else if (f >= 28 && f < 40) sink = Math.sin((f - 28) / 12 * Math.PI) * 3.6;
    const fy = Math.round(sink);

    // Expanding concentric cyan sound-wave ripples quietly fading outward
    const r1 = ((f - 6 + 48) % 48) / 48;
    const r2 = ((f - 30 + 48) % 48) / 48;
    if (r1 < 0.85) drawRipple(CX, CY + 5, r1 / 0.85);
    if (r2 < 0.85) drawRipple(CX, CY + 5, r2 / 0.85);

    // Soft floating drop shadow directly underneath footprint
    if (fy < 4) {
      cur = main;
      ell(CX, CY + 31, 13.5 - fy * 0.8, 4.2, (x, y, u, v) =>
        (x + y) % 2 === 0 || u * u + v * v < 0.55 ? DIAL[0] : main[y * N + x]);
    }

    // Crisp luminous white bare footprint emblem centered cleanly inside dial!
    partTo(main, () => {
      // Ball of foot curving gracefully
      ell(CX + 2, CY - 12 + fy, 14.2, 12.2, (x, y, u, v) =>
        pick(FOOT, 0.88 - v * 0.55 - u * 0.16, x, y, 0.35));
      // Sweeping outer lateral arch bridge connecting ball cleanly to heel
      ell(CX + 7.5, CY + 3 + fy, 6.8, 11.0, (x, y, u, v) =>
        pick(FOOT, 0.78 - u * 0.38 - v * 0.22, x, y, 0.32));
      // Slightly narrower rounded heel pad
      ell(CX - 1, CY + 17 + fy, 9.2, 10.6, (x, y, u, v) =>
        pick(FOOT, 0.84 - v * 0.58 - u * 0.14, x, y, 0.35));
      // Five crisp graduated toes arcing across the top (big toe on left!)
      const toes = [
        { x: CX - 11.5, y: CY - 30, rx: 5.0, ry: 5.8 },
        { x: CX - 1.2, y: CY - 33, rx: 3.8, ry: 4.5 },
        { x: CX + 7.2, y: CY - 31.5, rx: 3.4, ry: 4.0 },
        { x: CX + 14.2, y: CY - 27.5, rx: 3.1, ry: 3.6 },
        { x: CX + 19.6, y: CY - 22.0, rx: 2.7, ry: 3.1 }
      ];
      for (const t of toes) {
        ell(t.x, t.y + fy, t.rx, t.ry, (x, y, u, v) =>
          pick(FOOT, 0.90 - v * 0.55 - u * 0.18, x, y, 0.28));
      }
      // Bright glossy top highlights on ball & big toe
      ell(CX - 2, CY - 17 + fy, 4.5, 2.2, W);
      px(CX - 13, CY - 32 + fy, W);
    }, rgb("#3d68a6"), rgb("#0a142b"), 1);

    // Subtle glass specular sparkle on upper-left outer bezel rim
    cur = main;
    px(CX - 43, CY - 40, W); px(CX - 42, CY - 41, W);
    px(CX - 41, CY - 41, BEZEL[7]);

    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stealth_sound_ripple_ui_hi;
}
]);
