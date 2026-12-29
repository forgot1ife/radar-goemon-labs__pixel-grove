window.pixelBatch("7261-16bit",[
function(){
const folder_color_tab_clip_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");
  const W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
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
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, c) {
    if (r <= 0) return;
    part(() => {
      px(x, y, W);
      for (let k = 1; k <= r; k++) {
        const vc = k === r ? col(c) : W;
        px(x - k, y, vc); px(x + k, y, vc);
        px(x, y - k, vc); px(x, y + k, vc);
      }
    }, K);
  }

  const CLIPS = [
    { cx: 14, r: ["#7d1626", "#b82436", "#ea464d", "#ff8d80", "#ffd6cc"] },
    { cx: 27, r: ["#8c5c0c", "#c88d16", "#f2c330", "#ffea78", "#fff9c4"] },
    { cx: 40, r: ["#124f38", "#207d4c", "#3eb364", "#8ce696", "#d2ffd2"] },
    { cx: 53, r: ["#183478", "#285eb8", "#4d92ed", "#9cd0ff", "#dff0ff"] }
  ];
  const PAPER = ["#b2a89e", "#d6cfc2", "#ede8de", "#fffcf5"];
  const METAL = ["#363c52", "#5d6887", "#8e9dbd", "#c4d0e6", "#f0f6ff"];
  const FOLDER = ["#7a5634", "#a87c4e", "#d4a874", "#ebd0a6"];

  function drawClip(info, hop, spark) {
    const cx = info.cx;
    const r = info.r;
    const baseY = 44 - hop;

    // Cast shadow on the index folder strip
    if (hop > 0) {
      const sh = Math.max(2, 5 - Math.floor(hop / 2));
      rect(cx - sh, 45, sh * 2 + 1, 2, "#8f8378");
    }

    // Back silver spring-wire clasp legs gripping the edge
    part(() => {
      rect(cx - 3, baseY - 12, 2, 13, METAL[2]);
      px(cx - 3, baseY - 11, METAL[4]);
      rect(cx - 3, baseY, 6, 2, METAL[1]);
      rect(cx + 1, baseY - 12, 2, 13, METAL[2]);
      px(cx + 1, baseY - 11, METAL[3]);
      rect(cx - 4, baseY - 1, 8, 2, METAL[2]);
      rect(cx - 3, baseY - 1, 4, 1, METAL[4]);
      rect(cx - 4, baseY + 1, 8, 1, METAL[0]);
    }, K);

    // Arrow-shaped painted metal tab head pointing upward
    part(() => {
      const arrow = [
        [cx, baseY - 30],
        [cx + 6, baseY - 21],
        [cx + 3, baseY - 21],
        [cx + 3, baseY - 11],
        [cx - 3, baseY - 11],
        [cx - 3, baseY - 21],
        [cx - 6, baseY - 21]
      ];
      poly(arrow, (x, y) => {
        const dy = y - (baseY - 30);
        const dx = x - cx;
        let idx = 2;
        if (dx <= -2) idx = 3;
        else if (dx >= 2) idx = 1;
        if (dy < 6 && dx <= 0) idx = Math.min(4, idx + 1);
        if (dy > 14 && dx >= 1) idx = 0;
        return r[idx];
      });
      // Crisp bevel & metallic enamel sheen
      seg(cx, baseY - 29, cx - 5, baseY - 22, r[4]);
      seg(cx - 2, baseY - 20, cx - 2, baseY - 13, r[4]);
      seg(cx + 2, baseY - 20, cx + 2, baseY - 13, r[0]);
      seg(cx + 1, baseY - 28, cx + 5, baseY - 22, r[0]);
      rect(cx - 1, baseY - 17, 2, 4, METAL[4]);
      px(cx - 1, baseY - 17, W);
      px(cx, baseY - 13, METAL[0]);
      rect(cx - 2, baseY - 12, 4, 1, r[0]);
    }, K);

    // Front steel clip prong notch holding the paper edge
    part(() => {
      rect(cx - 2, baseY - 3, 4, 5, METAL[2]);
      rect(cx - 2, baseY - 3, 2, 4, METAL[4]);
      rect(cx + 1, baseY - 3, 1, 5, METAL[0]);
      px(cx - 1, baseY + 1, METAL[1]);
      px(cx, baseY + 1, METAL[3]);
    }, K);

    if (spark > 0) {
      star(cx + 4, baseY - 29, spark, r[3]);
    }
  }

  function render(f) {
    // Stacked kraft folder backing & white index card bundle
    part(() => {
      rect(7, 36, 54, 18, FOLDER[1]);
      rect(7, 36, 54, 2, FOLDER[3]);
      rect(8, 38, 52, 13, FOLDER[2]);
      rect(7, 51, 54, 3, FOLDER[0]);
      seg(10, 49, 58, 49, FOLDER[1]);
      // Subtle kraft grain ticks
      for (let i = 0; i < 14; i++) px(9 + ((i * 11) % 48), 51 + (i % 2), FOLDER[1]);
    }, K);

    // Stepped crisp paper sheets inside the folder sleeve
    part(() => {
      rect(9, 32, 50, 15, PAPER[2]);
      rect(9, 32, 50, 2, PAPER[3]);
      rect(9, 44, 50, 3, PAPER[1]);
      rect(9, 46, 50, 1, PAPER[0]);
      // Subtle horizontal index ruling lines
      for (const ly of [36, 39, 42]) seg(11, ly, 56, ly, PAPER[1]);
      // Colored index label dots printed below each clip lane
      CLIPS.forEach((c) => {
        rect(c.cx - 3, 42, 6, 2, c.r[2]);
        px(c.cx - 3, 42, c.r[3]);
      });
      // Vertical fold divider ticks
      for (const dx of [20, 33, 46]) seg(dx, 33, dx, 45, PAPER[0]);
    }, K);

    // Soft brass fastener corner rivets on bottom folder band
    for (const rx of [10, 56]) {
      part(() => {
        rect(rx, 50, 2, 2, "#f2c330");
        px(rx, 50, "#fff9c4");
        px(rx + 1, 51, "#8c5c0c");
      }, K);
    }

    // Draw the 4 arrow tab clips left to right; each jumps cleanly in sequence
    const segLen = 12;
    const active = Math.floor(f / segLen);
    const local = f % segLen;
    CLIPS.forEach((info, idx) => {
      let hop = 0;
      let spark = 0;
      if (idx === active) {
        // Smooth lively pop: quick launch, gentle apex hold, crisp landing
        const t = local / segLen;
        hop = Math.round(Math.sin(t * Math.PI) * 7);
        if (local >= 3 && local <= 7) spark = [1, 2, 2, 1, 0][local - 3];
      }
      drawClip(info, hop, spark);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return folder_color_tab_clip_16bit;
},
function(){
const pinecone_hedgehog_kin_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BARK = ["#331914", "#592b1d", "#874427", "#b86b3a", "#e6a462"];
  const SKIN = ["#8f5f4c", "#ba886c", "#e3ba98", "#f7dfc4"];
  const LEAF = ["#174727", "#28783c", "#52b850", "#9ee874", "#e0ffad"];
  const CHEEK = "#e88882";

  function drawLeaf(bx, by, tx, ty, w) {
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    part(() => {
      const pts = [
        [bx, by],
        [bx + dx * 0.4 + nx * w, by + dy * 0.4 + ny * w],
        [tx, ty],
        [bx + dx * 0.4 - nx * w, by + dy * 0.4 - ny * w]
      ];
      poly(pts, (x, y) => {
        const u = ((x - bx) * dx + (y - by) * dy) / (len * len);
        const side = ((x - bx) * nx + (y - by) * ny);
        if (side > 0.6) return u > 0.55 ? LEAF[3] : LEAF[2];
        if (side < -0.6) return u > 0.7 ? LEAF[2] : LEAF[1];
        return u > 0.65 ? LEAF[4] : LEAF[3];
      });
      seg(bx + dx * 0.15, by + dy * 0.15, tx - dx * 0.12, ty - dy * 0.12, LEAF[4]);
    }, K);
  }

  function drawScale(cx, cy, rx, ry, shadeBias) {
    part(() => {
      const pts = [
        [cx - rx, cy - 1],
        [cx - rx + 1, cy + ry * 0.55],
        [cx, cy + ry],
        [cx + rx - 1, cy + ry * 0.55],
        [cx + rx, cy - 1],
        [cx, cy - ry * 0.5]
      ];
      poly(pts, (x, y) => {
        const t = (y - (cy - ry * 0.5)) / (ry * 1.5);
        const sx = (x - cx) / rx;
        let idx = Math.floor((1 - t * 0.75 - sx * 0.35 + shadeBias) * 4);
        idx = Math.max(0, Math.min(4, idx));
        return BARK[idx];
      });
      // Sunlit rounded outer lip ridge of the woody pinecone scale
      seg(cx - rx + 1, cy + Math.round(ry * 0.45), cx, cy + ry - 1, BARK[4]);
      px(cx + 1, cy + ry - 2, BARK[3]);
      px(cx, cy - 1, BARK[0]);
    }, BARK[0]);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 0.7);
    const leafSway = Math.sin(ph);
    const leafSway2 = Math.sin(ph + 1.4);
    const blink = f === 22 || f === 23;
    // Cute double sniff twitch twice per loop
    let noseX = 0, noseY = 0;
    if (f === 7 || f === 10 || f === 31 || f === 34) noseY = -1;
    if (f === 8 || f === 32) noseX = -1;

    // Tiny hind feet anchored gently beneath shell
    part(() => {
      ell(46, 56, 4.5, 3, (x, y, u, v) => v < -0.1 ? SKIN[2] : SKIN[0]);
      px(44, 57, "#3d221c"); px(47, 57, "#3d221c");
    }, K);
    part(() => {
      ell(31, 56, 4.5, 3, (x, y, u, v) => v < -0.1 ? SKIN[2] : SKIN[0]);
      px(29, 57, "#3d221c"); px(32, 57, "#3d221c");
    }, K);

    // Back-side sprouting young leaves peeking from pinecone scale gaps
    const sw1 = Math.round(leafSway * 2.5);
    const sw2 = Math.round(leafSway2 * 2.5);
    drawLeaf(36, 20 + bob, 27 + sw1, 10 + bob, 3.8);
    drawLeaf(39, 19 + bob, 47 + sw2, 9 + bob, 4.2);
    // Tiny stem
    part(() => {
      seg(37, 23 + bob, 37, 19 + bob, LEAF[1]);
      px(38, 22 + bob, LEAF[0]);
    }, K);

    // Side young sprout popping from the right pinecone gap
    drawLeaf(50, 34 + bob, 59, 28 + bob + Math.round(leafSway * 2), 3.4);

    // Left tiny sprout tucked behind left crest
    drawLeaf(24, 29 + bob, 14, 24 + bob - Math.round(leafSway2 * 2), 3.2);

    // Dark core silhouette of the plump pinecone shell
    part(() => {
      ell(39, 39 + bob, 17, 18, (x, y, u, v) => {
        const l = -0.45 * u - 0.55 * v;
        if (l > 0.35) return BARK[2];
        if (l > -0.1) return BARK[1];
        return BARK[0];
      });
    }, K);

    // Overlapping rows of carved pinecone scales (top to bottom)
    const rows = [
      { y: 24, xs: [34, 42], rx: 5, ry: 4.5, b: 0.32 },
      { y: 29, xs: [29, 37, 46], rx: 5.5, ry: 5, b: 0.22 },
      { y: 35, xs: [25, 34, 43, 51], rx: 5.6, ry: 5.2, b: 0.12 },
      { y: 42, xs: [24, 33, 42, 50], rx: 5.8, ry: 5.2, b: 0.02 },
      { y: 49, xs: [28, 37, 46], rx: 5.5, ry: 4.8, b: -0.08 }
    ];
    for (const row of rows) {
      for (const sx of row.xs) {
        drawScale(sx, row.y + bob, row.rx, row.ry, row.b + (sx < 38 ? 0.1 : -0.12));
      }
    }

    // Little side front peeking forest-sprite head & rounded snout facing left-front
    part(() => {
      ell(22, 46 + bob, 9.5, 8, (x, y, u, v) => {
        const l = -0.4 * u - 0.55 * v;
        if (l > 0.35) return SKIN[3];
        if (l > 0.0) return SKIN[2];
        if (l > -0.45) return SKIN[1];
        return SKIN[0];
      });
      // Soft muzzle cone projecting left
      ell(13 + noseX, 47 + bob + noseY, 5.2, 4.2, (x, y, u, v) => {
        if (v < -0.2) return SKIN[3];
        if (v < 0.35) return SKIN[2];
        return SKIN[1];
      });
      // Cute dark button nose tip
      ell(10 + noseX, 46 + bob + noseY, 2.2, 2.0, "#3b2024");
      px(9 + noseX, 45 + bob + noseY, "#ffdcd4");

      // Rosy little cheek patch
      rect(22, 48 + bob, 3, 2, CHEEK);
      px(22, 48 + bob, "#ffb4b0");

      // Round bright eye / blink
      if (blink) {
        seg(17, 44 + bob, 20, 44 + bob, K);
      } else {
        rect(17, 42 + bob, 3, 4, K);
        px(17, 42 + bob, "#fffefd");
        px(19, 45 + bob, "#594c66");
      }

      // Tiny smiling cheek crease
      px(17, 49 + bob, "#703c32");
      px(18, 49 + bob, "#703c32");
    }, K);

    // Adorable peeking cream front paw reaching forward
    part(() => {
      ell(20, 54 + bob, 5, 3.2, (x, y, u, v) => v < -0.15 ? SKIN[3] : v < 0.4 ? SKIN[2] : SKIN[0]);
      px(17, 55 + bob, "#59342c");
      px(19, 55 + bob, "#59342c");
      px(21, 55 + bob, "#59342c");
    }, K);

    // Little curled pine-tip tuft right on the back
    part(() => {
      rect(52, 44 + bob, 3, 3, BARK[2]);
      px(53, 44 + bob, BARK[4]);
    }, K);

    // Floating tiny forest pollen motes drifting peacefully upward
    const m1y = 26 - (f % 24);
    if (m1y >= 8 && m1y <= 26) {
      const m1x = 18 + Math.round(Math.sin(f * 0.35) * 2);
      px(m1x, m1y, f % 24 > 19 ? LEAF[3] : "#fff7b8");
    }
    const m2y = 28 - ((f + 12) % 24);
    if (m2y >= 8 && m2y <= 28) {
      const m2x = 53 + Math.round(Math.cos(f * 0.3) * 2);
      px(m2x, m2y, (f + 12) % 24 > 19 ? LEAF[3] : "#fff7b8");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pinecone_hedgehog_kin_16bit;
},
function(){
const hot_lemon_black_tea_cup_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");
  const W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const GLASS = ["#46618c", "#749ac4", "#aad0f0", "#d8eeff", "#f6fcff"];
  const TEA = ["#4d110a", "#85220c", "#c24412", "#e8781f", "#ffb94a", "#ffe08a"];
  const RIND = ["#9c6004", "#d99d0c", "#fadc20", "#fff475"];
  const PULP = ["#c98508", "#f0ba14", "#ffe43b", "#fff58c"];
  const STEAM_LINE = col("#848cb0");
  const STEAM_FILL = col("#f5f8ff");

  function drawSteam(baseX, baseY, h, f, phase) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const cyc = (k + Math.floor(f / 2) * 0 + (h - k - Math.floor(f / 2) + 96)) % 14;
        if (cyc >= 9) continue;
        const sx = baseX + Math.sin(k * 0.42 - f * Math.PI / 12 + phase) * 2.2;
        const sy = baseY - k;
        px(sx, sy, STEAM_FILL);
        if (k < h - 4 && cyc < 7) px(sx + 1, sy, STEAM_FILL);
      }
    }, STEAM_LINE);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const wave = Math.sin(ph);
    const wave2 = Math.cos(ph * 2);

    // Curved heatproof glass handle on the right side
    part(() => {
      for (let a = -1.25; a <= 1.25; a += 0.06) {
        const hx = 48 + Math.cos(a) * 9.5;
        const hy = 40 + Math.sin(a) * 10;
        const c = a < -0.3 ? GLASS[4] : a < 0.4 ? GLASS[2] : GLASS[1];
        ell(hx, hy, 2.2, 2.2, c);
      }
      // Crisp bright outer reflection strip along handle curve
      for (let a = -0.9; a <= 0.35; a += 0.1) {
        px(48 + Math.cos(a) * 10.6, 40 + Math.sin(a) * 10.8, GLASS[4]);
      }
    }, K);

    // Clear glass mug thick rounded outer silhouette
    part(() => {
      for (let y = 26; y <= 58; y++) {
        const t = (y - 26) / 32;
        const hw = Math.round(18.5 - t * t * 3.8);
        for (let x = 31 - hw; x <= 31 + hw; x++) {
          const edge = Math.abs(x - 31) >= hw - 2;
          if (y >= 54) {
            px(x, y, y === 55 ? GLASS[3] : y === 56 ? GLASS[2] : GLASS[0]);
          } else if (edge) {
            px(x, y, x < 31 ? GLASS[3] : GLASS[1]);
          } else {
            px(x, y, t < 0.3 ? GLASS[3] : GLASS[2]);
          }
        }
      }
      // Top opening ellipse glass rim
      ell(31, 26, 18.5, 5.2, (x, y, u, v) => {
        if (u * u + v * v < 0.72) return GLASS[1];
        return v < 0 ? GLASS[4] : GLASS[2];
      });
    }, K);

    // Rich copper-amber black tea body seen through the glass wall
    const topY = 33;
    for (let y = topY; y <= 53; y++) {
      const t = (y - 26) / 32;
      const hw = Math.round(16.2 - t * t * 3.6);
      for (let x = 31 - hw; x <= 31 + hw; x++) {
        const sway = Math.round(Math.sin((x - 15) * 0.25 + ph) * 0.7);
        if (y === topY && y + sway > topY) continue;
        const depth = (y - topY) / 20;
        const side = Math.abs(x - 31) / hw;
        let idx = 3;
        if (depth > 0.72) idx = 0;
        else if (depth > 0.45) idx = 1;
        else if (depth > 0.2) idx = 2;
        if (side > 0.76) idx = Math.max(0, idx - 1);
        if (depth < 0.14 && x < 36) idx = 4;
        px(x, y, TEA[idx]);
      }
    }

    // Translucent floating round lemon wheel viewed partially above & under the surface
    const lemBob = Math.round(wave * 0.8);
    const lcx = 31, lcy = 34 + lemBob;
    part(() => {
      // Back upper slice curve emerging above tea surface
      ell(lcx, lcy - 1, 11.2, 5.0, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.78) return RIND[v < 0 ? 2 : 0];
        if (d > 0.65) return "#ffe899";
        const ang = Math.atan2(v, u);
        const spoke = Math.abs(((ang + Math.PI * 2) % (Math.PI / 4)) - Math.PI / 8);
        if (spoke > 0.36 || d < 0.06) return "#fff0a8";
        return v < 0 ? PULP[2] : PULP[1];
      });
      // Soft wet lemon sheen dot
      px(lcx - 4, lcy - 3, W);
      px(lcx - 3, lcy - 3, W);
    }, "#8f4d06");

    // Glowing liquid tea surface ellipse rocking gently around the lemon slice
    ell(31, 33, 15.8, 4.0, (x, y, u, v) => {
      const ripple = Math.sin(u * 4.5 + ph) * 0.3;
      const dist = Math.hypot(x - lcx, (y - (lcy - 1)) * 2.2);
      if (dist < 10.2) return null; // let floating lemon wheel show crisp on top
      if (v > 0.55) return TEA[5];
      if (ripple > 0.15) return TEA[4];
      return v < -0.25 ? TEA[2] : TEA[3];
    });

    // Subtle refracted lemon crescent showing through front amber tea
    for (let y = 37; y <= 41; y++) {
      const hw = Math.round(9.5 - (y - 37) * 1.4);
      for (let x = lcx - hw; x <= lcx + hw; x++) {
        if ((x + y) % 2 === 0 || y === 38) px(x, y, y === 38 ? "#ffd252" : "#e39b1c");
      }
    }

    // Bright glass front vertical curved highlight & subtle warm bounce on right
    for (let y = 29; y <= 52; y++) {
      const t = (y - 26) / 32;
      const lx = Math.round(31 - (15.5 - t * t * 3.5));
      px(lx + 1, y, GLASS[4]);
      px(lx + 2, y, GLASS[3]);
      if (y > 32 && y < 48 && y % 2 === 0) px(lx + 3, y, "#ffe8b0");
      const rx = Math.round(31 + (15.5 - t * t * 3.5));
      if (y > 34 && y < 51) px(rx - 1, y, GLASS[2]);
    }

    // Crisp thick bottom glass pedestal shine
    seg(22, 54, 40, 54, GLASS[4]);
    seg(20, 56, 42, 56, GLASS[2]);

    // Front glass lip arch so mug feels truly three-dimensional
    for (let x = 14; x <= 48; x++) {
      const u = (x - 31) / 17.5;
      if (Math.abs(u) <= 1) {
        const ly = Math.round(26 + Math.sqrt(1 - u * u) * 4.8);
        px(x, ly, GLASS[4]);
        px(x, ly + 1, GLASS[2]);
      }
    }

    // Rising silky warm white steam wisps
    drawSteam(24, 24, 15, f, 0);
    drawSteam(32, 23, 18, f, 2.1);
    drawSteam(40, 24, 14, f, 4.0);

    // Subtle traveling glass shimmer glint on front-left wall
    if (f >= 10 && f <= 20) {
      const gy = 31 + Math.floor((f - 10) * 1.4);
      const gx = 19 + Math.round(wave2 * 0.5);
      px(gx, gy, W);
      if (f >= 13 && f <= 17) { px(gx - 1, gy, W); px(gx + 1, gy, W); px(gx, gy - 1, W); px(gx, gy + 1, W); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hot_lemon_black_tea_cup_16bit;
},
function(){
const amethyst_rune_orbit_fx_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");
  const W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, c) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, W);
      for (let k = 1; k <= r; k++) {
        const vc = k === r ? col(c) : W;
        px(cx - k, cy, vc); px(cx + k, cy, vc);
        px(cx, cy - k, vc); px(cx, cy + k, vc);
      }
      if (r >= 3) {
        px(cx - 1, cy - 1, W); px(cx + 1, cy - 1, W);
        px(cx - 1, cy + 1, W); px(cx + 1, cy + 1, W);
      }
    }, K);
  }

  const ORB = ["#421d6b", "#7538ad", "#b569eb", "#e8baff", "#fff5ff"];
  const GEM_BACK = ["#361452", "#5d268c", "#8c44c7", "#c484f2", "#ebd4ff"];
  const GEM_FRONT = ["#4c1c75", "#8632c4", "#c462f5", "#f0b0ff", "#ffffff"];

  const CX = 34, CY = 35;
  const RX = 25, RY = 14;
  const TILT = -0.44;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);

  function orbitPt(a, rx = RX, ry = RY) {
    const ex = Math.cos(a) * rx;
    const ey = Math.sin(a) * ry;
    return [CX + ex * CT - ey * ST, CY + ex * ST + ey * CT];
  }

  function drawShard(x, y, size, front, flash) {
    const ramp = front ? GEM_FRONT : GEM_BACK;
    const hw = Math.round(size * 0.72);
    const hh = Math.round(size * 1.18);
    part(() => {
      const pts = [
        [x, y - hh],
        [x + hw, y],
        [x, y + hh],
        [x - hw, y]
      ];
      poly(pts, (pxx, pyy) => {
        if (flash >= 0.7) return W;
        const dx = pxx - x, dy = pyy - y;
        if (dx <= 0 && dy <= 0) return ramp[flash > 0.25 ? 4 : 3];
        if (dx > 0 && dy <= 0) return ramp[flash > 0.25 ? 3 : 2];
        if (dx <= 0 && dy > 0) return ramp[1];
        return ramp[0];
      });
      // Internal crystal facet highlights
      px(x, y - hh + 1, W);
      px(x - 1, y - hh + 2, ramp[4]);
      px(x, y - 1, ramp[4]);
      px(x, y, ramp[2]);
    }, K);
  }

  function render(f) {
    const rot = f / 48 * Math.PI * 2;

    // Back half of the tilted thin violet ward orbit line
    part(() => {
      for (let i = 0; i < 160; i++) {
        const a = Math.PI + i / 160 * Math.PI;
        const [x, y] = orbitPt(a);
        const dash = (i + f * 2) % 20;
        px(x, y, dash < 4 ? ORB[3] : ORB[1]);
      }
      // Faint inner concentric dotted rune ring (back arc)
      for (let i = 0; i < 64; i++) {
        const a = Math.PI + i / 64 * Math.PI;
        if ((i + Math.floor(f / 2)) % 4 !== 0) continue;
        const [x, y] = orbitPt(a, RX - 6, RY - 4);
        px(x, y, ORB[1]);
      }
    }, K);

    // Subtle floating center rune star anchor so the ward reads magically balanced
    const corePulse = Math.round(2 + Math.sin(rot * 2) * 1);
    part(() => {
      const [cx, cy] = [CX, CY];
      px(cx, cy, W);
      for (let k = 1; k <= corePulse; k++) {
        const c = k === corePulse ? ORB[2] : ORB[3];
        px(cx - k, cy, c); px(cx + k, cy, c);
        px(cx, cy - k, c); px(cx, cy + k, c);
      }
    }, K);

    // Compute 6 diamond amethyst shards evenly spaced around the ellipse
    const shards = [];
    for (let i = 0; i < 6; i++) {
      const a = rot + i * Math.PI / 3;
      const [x, y] = orbitPt(a);
      // Depth sorting by screen y (lower screen y = farther back)
      // Also detect apex: minimum screen y = brightest top flash!
      const apexNorm = Math.max(0, 1 - (y - (CY - 19)) / 9);
      const flash = apexNorm * apexNorm;
      shards.push({ x, y, a, front: Math.sin(a) >= 0, flash });
    }

    // Back shards first
    shards.filter((s) => s.y < CY).sort((p, q) => p.y - q.y).forEach((s) => {
      // Short trailing pixel sparkle behind each shard
      const [tx, ty] = orbitPt(s.a - 0.14);
      px(tx, ty, ORB[3]);
      const sz = 4.6 + (s.y - CY) / 36 + (s.flash > 0.35 ? 1.0 : 0);
      drawShard(Math.round(s.x), Math.round(s.y), sz, false, s.flash);
      if (s.flash > 0.25) {
        star(Math.round(s.x), Math.round(s.y), Math.round(2 + s.flash * 5), "#f2c6ff");
      }
    });

    // Front half of the tilted violet orbital ribbon
    part(() => {
      for (let i = 0; i < 180; i++) {
        const a = i / 180 * Math.PI;
        const [x, y] = orbitPt(a);
        const dash = (i + f * 3) % 18;
        px(x, y, dash < 5 ? ORB[4] : dash < 11 ? ORB[3] : ORB[2]);
        if (Math.sin(a) > 0.35 && i % 3 === 0) px(x, y + 1, ORB[1]);
      }
      // Inner rune ring front dashes
      for (let i = 0; i < 64; i++) {
        const a = i / 64 * Math.PI;
        if ((i + Math.floor(f / 2)) % 4 !== 0) continue;
        const [x, y] = orbitPt(a, RX - 6, RY - 4);
        px(x, y, ORB[2]);
      }
    }, K);

    // Front shards in front of ribbon
    shards.filter((s) => s.y >= CY).sort((p, q) => p.y - q.y).forEach((s) => {
      const [tx, ty] = orbitPt(s.a - 0.14);
      px(tx, ty, ORB[4]);
      const [tx2, ty2] = orbitPt(s.a - 0.26);
      px(tx2, ty2, ORB[2]);
      const sz = 5.4 + (s.y - CY) / 36;
      drawShard(Math.round(s.x), Math.round(s.y), sz, true, 0);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amethyst_rune_orbit_fx_16bit;
},
function(){
const cliffside_white_village_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const cmap = {};

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");

  // Rounded-corner vignette frame bounds: 56x54 centered (x: 6..61, y: 7..60)
  const X0 = 6, Y0 = 7, X1 = 61, Y1 = 60;
  function inside(x, y) {
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const dx = x < X0 + 4 ? (X0 + 4 - x) : x > X1 - 4 ? (x - (X1 - 4)) : 0;
    const dy = y < Y0 + 4 ? (Y0 + 4 - y) : y > Y1 - 4 ? (y - (Y1 - 4)) : 0;
    return dx * dx + dy * dy <= 18;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (!inside(x, y) || !c) return;
    main[y * N + x] = typeof c === "string" ? col(c) : c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  const SKY = ["#2c78cf", "#4ba1e6", "#82ccf7", "#c6eeff"];
  const SEA = ["#0c346b", "#144d96", "#1e6ec4", "#3b9de0", "#7ad2f5"];
  const CLIFF = ["#422b2e", "#6b433b", "#96614e", "#c28c6e", "#deaf8c"];
  const WHITE = ["#98a8c7", "#c8d6eb", "#ebf2ff", "#ffffff"];
  const DOME = ["#143880", "#2258b5", "#3f87e8", "#88c6ff", "#ffffff"];
  const FLOWER = ["#a81d62", "#e83c8a", "#ff8cc0"];
  const GOLD = "#ffd95e";

  function drawHouse(x, y, w, h, sideW) {
    // Sunlit white front wall
    rect(x, y, w, h, WHITE[3]);
    rect(x, y, w, 1, WHITE[2]);
    // Shaded cool blue-white side wall
    rect(x + w, y, sideW, h, WHITE[0]);
    rect(x + w, y, sideW, 1, WHITE[1]);
    // Crisp parapet roof cap
    rect(x - 1, y - 1, w + sideW + 1, 2, WHITE[3]);
    rect(x + w, y - 1, sideW + 1, 1, WHITE[1]);
    // Dark cobalt shadow under roof overhang
    seg(x, y + 1, x + w - 1, y + 1, WHITE[1]);
    // Deep blue windows
    if (w >= 7) {
      rect(x + 2, y + 3, 2, 3, DOME[0]);
      px(x + 2, y + 3, DOME[2]);
      if (w >= 11) {
        rect(x + w - 4, y + 3, 2, 3, DOME[0]);
        px(x + w - 4, y + 3, DOME[2]);
      }
    } else if (w >= 4) {
      rect(x + 1, y + 3, 2, 2, DOME[0]);
    }
    if (h >= 9 && w >= 8) {
      rect(x + Math.floor(w / 2) - 1, y + h - 4, 2, 4, DOME[1]);
    }
    // Crisp dark edge along house base
    seg(x, y + h, x + w + sideW - 1, y + h, WHITE[0]);
  }

  function render(f) {
    // Clear vivid azure sky gradient (y: 7..29)
    for (let y = Y0; y <= 29; y++) {
      const t = (y - Y0) / 22;
      const c = t < 0.35 ? SKY[0] : t < 0.65 ? SKY[1] : t < 0.88 ? SKY[2] : SKY[3];
      for (let x = X0; x <= X1; x++) px(x, y, c);
    }

    // Slow drifting fluffy white cumulus clouds
    const clShift = Math.floor(f / 6);
    const clouds = [
      { x: ((32 + clShift) % 52) + 8, y: 14, w: 12 },
      { x: ((12 + Math.floor(f / 8)) % 52) + 8, y: 11, w: 9 }
    ];
    for (const cl of clouds) {
      rect(cl.x, cl.y, cl.w, 3, "#ffffff");
      rect(cl.x + 2, cl.y - 2, cl.w - 4, 2, "#ffffff");
      rect(cl.x, cl.y + 2, cl.w, 1, "#d8efff");
    }

    // Deep sapphire Mediterranean ocean (y: 30..60)
    for (let y = 30; y <= Y1; y++) {
      const t = (y - 30) / 30;
      const c = t < 0.18 ? SEA[0] : t < 0.45 ? SEA[1] : t < 0.72 ? SEA[2] : t < 0.9 ? SEA[3] : SEA[4];
      for (let x = X0; x <= X1; x++) px(x, y, c);
    }
    // Crisp horizon glint bar
    seg(X0, 30, X1, 30, SEA[4]);

    // Tiny distant white sailboat bobbing softly on the horizon sea
    const boatY = 33 + Math.round(Math.sin(f / 48 * Math.PI * 2) * 0.6);
    const bx = 51;
    px(bx, boatY, "#ffffff"); px(bx, boatY - 1, "#ffffff"); px(bx + 1, boatY, "#d6ebff");
    seg(bx - 1, boatY + 1, bx + 2, boatY + 1, "#4a2e28");

    // Endless sparkling white sunlight glints dancing across the blue sea!
    for (let i = 0; i < 36; i++) {
      const gx = 32 + ((i * 13 + 7) % 29);
      const gy = 31 + ((i * 7 + 3) % 29);
      const ph = (f + i * 5) % 16;
      if (ph < 4) {
        px(gx, gy, "#ffffff");
        if (ph === 1 || ph === 2) {
          px(gx - 1, gy, "#bfe8ff");
          px(gx + 1, gy, "#bfe8ff");
        }
      } else if (ph === 6 || ph === 7) {
        px(gx, gy, "#7ad2f5");
      }
    }
    // Subtle rolling horizontal wave dashes
    for (let row = 0; row < 6; row++) {
      const wy = 36 + row * 4;
      const off = (Math.floor(f / 4) + row * 5) % 12;
      for (let x = 33 + off; x <= X1 - 2; x += 12) {
        px(x, wy, SEA[3]); px(x + 1, wy, SEA[4]);
      }
    }

    // Steep warm terracotta sandstone cliff cascading down into the sea
    for (let y = 27; y <= Y1; y++) {
      const edge = Math.round(28 + (y - 27) * 0.62 + Math.sin(y * 0.4) * 2);
      for (let x = X0; x <= Math.min(X1, edge + 8); x++) {
        if (x > edge) continue;
        const d = (x + y * 2) % 7;
        const c = x > edge - 2 ? CLIFF[0] : d < 2 ? CLIFF[1] : d < 4 ? CLIFF[2] : d === 5 ? CLIFF[4] : CLIFF[3];
        px(x, y, c);
      }
    }
    // Sea-foam splash kissing the cliff foot
    for (let y = 48; y <= Y1; y++) {
      const edge = Math.round(28 + (y - 27) * 0.62 + Math.sin(y * 0.4) * 2);
      const pulse = (f + y * 3) % 12 < 6;
      px(edge + 1, y, pulse ? "#ffffff" : "#9ce4ff");
      if (pulse && y % 2 === 0) px(edge + 2, y, "#9ce4ff");
    }

    // Stacked cliffside whitewashed village houses & terraces
    // Upper tier right-side distant cube
    drawHouse(19, 22, 8, 7, 3);
    // Iconic cobalt-blue domed church crowning the upper cliff!
    drawHouse(7, 25, 13, 10, 4);
    for (let dy = -6; dy <= 0; dy++) {
      const hw = Math.round(Math.sqrt(Math.max(0, 36 - dy * dy)));
      for (let dx = -hw; dx <= hw; dx++) {
        const c = dx < -2 ? DOME[3] : dx > 3 ? DOME[0] : dy < -3 ? DOME[4] : DOME[2];
        px(13 + dx, 24 + dy, c);
      }
    }
    // Golden cross atop the blue dome
    px(13, 16, GOLD); px(13, 17, GOLD); px(12, 17, GOLD); px(14, 17, GOLD);

    // Mid tier cascading houses
    drawHouse(20, 30, 10, 9, 3);
    drawHouse(8, 35, 11, 10, 4);
    drawHouse(23, 40, 10, 9, 3);

    // Lower tier cozy seaside white houses overhanging the cliff
    drawHouse(10, 46, 12, 10, 4);
    drawHouse(27, 49, 10, 9, 3);

    // Iconic sky-blue painted zigzagging stone staircases linking terraces!
    const stairA = [[20, 30], [21, 31], [22, 32], [23, 33], [22, 34], [21, 35], [20, 36], [19, 37]];
    for (const [sx, sy] of stairA) {
      rect(sx, sy, 3, 1, DOME[2]);
      px(sx, sy, DOME[3]);
      px(sx + 2, sy + 1, DOME[0]);
    }
    const stairB = [[21, 41], [22, 42], [23, 43], [24, 44], [25, 45], [26, 46], [27, 47], [28, 48]];
    for (const [sx, sy] of stairB) {
      rect(sx, sy, 3, 1, DOME[2]);
      px(sx, sy, DOME[3]);
      px(sx + 2, sy + 1, DOME[0]);
    }
    const stairC = [[14, 55], [15, 56], [16, 57], [17, 58], [18, 59]];
    for (const [sx, sy] of stairC) {
      rect(sx, sy, 3, 1, DOME[2]);
      px(sx, sy, DOME[3]);
    }

    // Vibrant magenta bougainvillea blossoms spilling over a terrace
    const flSway = Math.round(Math.sin(f / 48 * Math.PI * 2 * 2) * 0.6);
    for (const [fx, fy] of [[18, 35], [19, 36], [20, 35], [19, 37], [30, 45], [31, 46], [32, 45]]) {
      px(fx + (fy % 2 === 0 ? flSway : 0), fy, (fx + fy) % 3 === 0 ? FLOWER[2] : (fx % 2 ? FLOWER[1] : FLOWER[0]));
    }
    // Tiny cypress olive green tuft by lower wall
    rect(8, 43, 2, 3, "#265934");
    px(8, 43, "#54ab58");

    // Crisp dark rounded vignette outer frame & subtle sky bevel highlight
    for (let y = Y0 - 1; y <= Y1 + 1; y++) {
      for (let x = X0 - 1; x <= X1 + 1; x++) {
        if (inside(x, y)) continue;
        if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) {
          main[y * N + x] = K;
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cliffside_white_village_16bit;
},
function(){
const magnetic_grapple_anchor_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");
  const W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      else ell(x, y, w / 2, w / 2, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, c) {
    if (r <= 0) return;
    part(() => {
      px(cx, cy, W);
      for (let k = 1; k <= r; k++) {
        const vc = k === r ? col(c) : W;
        px(cx - k, cy, vc); px(cx + k, cy, vc);
        px(cx, cy - k, vc); px(cx, cy + k, vc);
      }
    }, K);
  }

  const ROPE = ["#59351e", "#8a5430", "#c2864a", "#ebc07c", "#fff0be"];
  const STEEL = ["#2b3347", "#4f5e7d", "#879aba", "#c4d4eb", "#f2f8ff"];
  const BACK_STEEL = ["#202738", "#3d4a66", "#66789c", "#9eb0cf"];
  const MAG = ["#1e408a", "#3d82de", "#86d0ff", "#e8fbff"];

  function drawCurvedClaw(dir, openT, isBack, sheenPos) {
    // 4 clean unmistakable curved grappling flukes hinging smoothly from bottom collar (y=49)
    // Open: flare wide sideways & curve upward-inward into sharp barbed points!
    // Closed: tuck neatly upright parallel to the shaft!
    const ramp = isBack ? BACK_STEEL : STEEL;
    const xBase = 34 + dir * (isBack ? 2.2 : 3.8);
    const yBase = isBack ? 45 : 49;
    const outReach = isBack ? (4.0 + openT * 8.2) : (6.5 + openT * 13.0);
    const tipDrop = isBack ? (13 - openT * 2) : (15 - openT * 1);

    // Quadratic curve from hinge -> rounded elbow curving outward -> sharp upward-inward barb tip
    const p0x = xBase, p0y = yBase;
    const p1x = xBase + dir * outReach * 0.92;
    const p1y = yBase + 4 - openT * 1.5;
    const p2x = xBase + dir * outReach;
    const p2y = yBase - tipDrop;

    part(() => {
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const it = 1 - t;
        const cx = it * it * p0x + 2 * it * t * p1x + t * t * p2x;
        const cy = it * it * p0y + 2 * it * t * p1y + t * t * p2y;
        const r = (isBack ? 2.1 : 2.7) * (1 - t * 0.72);
        const flash = sheenPos > 0 && Math.abs((cx + cy * 0.65) - sheenPos) < 3.6;
        ell(cx, cy, r, r, (x, y, u, v) => {
          if (flash) return t > 0.62 ? W : "#d4f2ff";
          if (t > 0.8) return ramp[ramp.length - 1];
          if (v < -0.25 || u * dir < -0.2) return ramp[Math.min(ramp.length - 1, 3)];
          if (v > 0.4) return ramp[0];
          return ramp[1];
        });
      }
      // Crisp inward hook barb right at the tip
      const bx = p2x - dir * (isBack ? 2.2 : 3.2);
      const by = p2y + (isBack ? 2.6 : 3.6);
      const flashTip = sheenPos > 0 && Math.abs((p2x + p2y * 0.65) - sheenPos) < 5;
      seg(p2x, p2y, bx, by, flashTip ? W : ramp[ramp.length - 1], isBack ? 1.2 : 1.8);
    }, K);
  }

  function render(f) {
    // Frame 0 starts proudly mid-open (60%) so thumbnail immediately shows all 4 silver claws clearly!
    const tShift = (f + 4) % 48;
    let openT = 0;
    if (tShift < 8) {
      openT = 1 - Math.pow(1 - tShift / 7, 3);
      if (tShift === 7) openT = 1.05;
    } else if (tShift < 28) {
      openT = 1;
    } else if (tShift < 36) {
      openT = Math.pow(1 - (tShift - 28) / 7, 2);
    } else {
      openT = 0;
    }
    const sheenPos = (tShift >= 11 && tShift <= 25) ? 26 + (tShift - 11) * 4.2 : -1;

    // Coiled climbing rope arching down from top-left cleanly into knot (y=9..19)
    part(() => {
      // Tidy braided coil loop at top-left
      for (let a = 0; a < Math.PI * 2; a += 0.25) {
        const lx = 22 + Math.cos(a) * 5.2;
        const ly = 13 + Math.sin(a) * 3.0;
        const band = Math.floor(a * 2.5) % 2;
        ell(lx, ly, 1.5, 1.4, band ? ROPE[2] : ROPE[3]);
      }
      // Lead braid arching into the steel top ring knot
      for (let i = 0; i <= 18; i++) {
        const t = i / 18;
        const rx = 25 + t * 9;
        const ry = 13 + t * 5 - Math.sin(t * Math.PI) * 2.2;
        const braid = Math.floor(i / 2) % 3;
        ell(rx, ry, 1.9, 1.7, braid === 0 ? ROPE[3] : braid === 1 ? ROPE[2] : ROPE[1]);
        if (braid === 0) px(rx - 1, ry - 1, ROPE[4]);
      }
    }, K);

    // Neat bound rope knot gripping steel hanging eye-ring
    part(() => {
      rect(31, 15, 6, 5, ROPE[2]);
      rect(31, 15, 3, 4, ROPE[3]);
      seg(31, 17, 36, 17, ROPE[0]);
      px(32, 15, ROPE[4]);
    }, K);

    // Hollow forged steel hanging ring (crisp hole inside!)
    part(() => {
      for (let a = 0; a < Math.PI * 2; a += 0.16) {
        const ex = 34 + Math.cos(a) * 4.2;
        const ey = 23 + Math.sin(a) * 3.0;
        ell(ex, ey, 1.2, 1.2, Math.sin(a) < 0 ? STEEL[4] : STEEL[1]);
      }
    }, K);

    // Back pair of slightly narrower depth-offset curved claws (claws #3 and #4!)
    drawCurvedClaw(-1, openT, true, sheenPos);
    drawCurvedClaw(1, openT, true, sheenPos);

    // Central forged steel shaft with glowing magnetic band collar
    part(() => {
      rect(31, 26, 6, 25, STEEL[2]);
      rect(31, 26, 2, 25, STEEL[4]);
      rect(35, 26, 2, 25, STEEL[0]);
      seg(32, 27, 32, 47, W);
      const magPulse = openT > 0.8 && (f % 6 < 3);
      rect(29, 34, 10, 5, STEEL[1]);
      rect(29, 34, 10, 1, STEEL[4]);
      rect(29, 38, 10, 1, STEEL[0]);
      rect(30, 35, 8, 2, magPulse ? MAG[3] : MAG[2]);
      px(31, 35, W);
      // Heavy bolted hinge collar housing all 4 claws
      ell(34, 50, 5.8, 4.2, (x, y, u, v) => {
        if (v < -0.35) return STEEL[4];
        if (u > 0.35 || v > 0.45) return STEEL[0];
        return STEEL[2];
      });
      px(31, 49, W); px(37, 49, STEEL[4]);
      // Short steel bottom cap
      rect(32, 54, 4, 2, STEEL[1]);
      px(33, 54, STEEL[4]);
    }, K);

    // Front wide pair of forged silver curved grappling claws (claws #1 and #2!)
    drawCurvedClaw(-1, openT, false, sheenPos);
    drawCurvedClaw(1, openT, false, sheenPos);

    if (tShift === 7 || tShift === 8) {
      star(34, 50, tShift === 8 ? 3 : 2, "#86d0ff");
    }
    if (tShift >= 16 && tShift <= 20) {
      const r = [1, 2, 3, 2, 1][tShift - 16];
      star(51, 38, r, "#a8e6ff");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return magnetic_grapple_anchor_16bit;
},
function(){
const dried_lavender_wreath_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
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
      else ell(x, y, w / 2, w / 2, c);
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const SAGE = ["#2c4239", "#4f7060", "#7da38e", "#b5d6c1"];
  const LAV = ["#381c4a", "#603480", "#915eb8", "#c292e6", "#ead0ff"];
  const TWIG = ["#4a3222", "#755138", "#9c704e"];
  const LINEN = ["#664b33", "#947352", "#c4a47c", "#e8cfa8", "#fcf0d4"];

  // Precompute deterministic organic spike clusters along the ring
  const SPIKES = [];
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * Math.PI * 2;
    const tilt = ((i % 3) - 1) * 0.14;
    const len = 7.5 + (i % 2) * 2.2;
    SPIKES.push({ a, tilt, len, rOff: ((i * 7) % 3) - 1 });
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const sway = Math.sin(ph);
    const sway2 = Math.sin(ph - 0.8);
    const wx = 34, wy = 29;

    // Hanging twine loop at top center
    part(() => {
      seg(wx - 3, 10, wx, 6, LINEN[2]);
      seg(wx + 3, 10, wx, 6, LINEN[1]);
      px(wx, 6, LINEN[4]);
    }, K);

    // Base woven twig & dried silver-sage stem ring
    part(() => {
      for (let i = 0; i < 96; i++) {
        const a = i / 96 * Math.PI * 2;
        const rMid = 16.5 + Math.sin(a * 5) * 0.8;
        const x = wx + Math.cos(a) * rMid;
        const y = wy + Math.sin(a) * rMid;
        const strand = i % 3;
        ell(x, y, 3.8, 3.8, strand === 0 ? SAGE[1] : strand === 1 ? SAGE[2] : TWIG[1]);
      }
      // Lighter upper-left sage leaf highlights & deep lower-right twig shade
      for (let i = 0; i < 64; i++) {
        const a = i / 64 * Math.PI * 2;
        const lx = wx + Math.cos(a) * (16.5 + Math.cos(a * 4) * 1.6);
        const ly = wy + Math.sin(a) * (16.5 + Math.cos(a * 4) * 1.6);
        const top = Math.sin(a) < 0;
        px(lx, ly, top ? SAGE[3] : SAGE[0]);
      }
      // Small delicate outward sage leaf sprigs tucked between blooms
      for (let i = 0; i < 12; i++) {
        const a = (i + 0.5) / 12 * Math.PI * 2;
        const x0 = wx + Math.cos(a) * 17;
        const y0 = wy + Math.sin(a) * 17;
        const x1 = wx + Math.cos(a + 0.25) * 23;
        const y1 = wy + Math.sin(a + 0.25) * 23;
        seg(x0, y0, x1, y1, i % 2 ? SAGE[3] : SAGE[2], 1.5);
      }
    }, K);

    // Richly layered dried lavender flower spikes fanning gently clockwise around the wreath
    part(() => {
      SPIKES.forEach((sp, idx) => {
        const a0 = sp.a;
        const sx0 = wx + Math.cos(a0) * (14.5 + sp.rOff);
        const sy0 = wy + Math.sin(a0) * (14.5 + sp.rOff);
        // Tangent + slightly outward splay
        const dirA = a0 + 1.15 + sp.tilt;
        const tipX = sx0 + Math.cos(dirA) * sp.len;
        const tipY = sy0 + Math.sin(dirA) * sp.len;
        // Thin silver stem tucked beneath flower buds
        seg(sx0, sy0, (sx0 + tipX) * 0.5, (sy0 + tipY) * 0.5, SAGE[2]);
        // Multi-tiered tiny pointed purple lavender buds
        for (let b = 0; b <= 3; b++) {
          const u = 0.22 + b * 0.24;
          const bx = sx0 + (tipX - sx0) * u;
          const by = sy0 + (tipY - sy0) * u;
          const topLight = (Math.sin(a0) < 0.25 ? 1 : 0);
          const colIdx = Math.min(4, (idx % 2 === 0 ? 2 : 1) + (b >= 2 ? 1 : 0) + topLight);
          ell(bx, by, b === 3 ? 1.2 : 1.9, b === 3 ? 1.2 : 1.9, LAV[colIdx]);
          if (b === 2 && topLight) px(bx - 1, by - 1, LAV[4]);
        }
      });
      // Extra inner accent bud tufts for soft organic depth
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2 + 0.2;
        const ix = wx + Math.cos(a) * 13.5;
        const iy = wy + Math.sin(a) * 13.5;
        ell(ix, iy, 1.5, 1.5, i < 6 ? LAV[2] : LAV[3]);
      }
    }, K);

    // Rustic natural-linen bow tails fluttering gently in the breeze underneath!
    part(() => {
      // Left ribbon tail with curved swallowtail tip
      for (let t = 0; t <= 16; t++) {
        const u = t / 16;
        const flutter = Math.sin(u * 2.2) * sway * 3.0 + sway2 * u * 1.4;
        const tx = 31 - u * 8.5 + flutter;
        const ty = 46 + u * 13.5;
        const hw = 1.9 + u * 0.7;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (t >= 14 && Math.abs(dx) < 1) continue; // notched swallowtail end
          const c = dx < 0 ? LINEN[3] : dx > 1 ? LINEN[0] : LINEN[2];
          px(tx + dx, ty, c);
        }
        if (t % 3 === 1) px(tx - 1, ty, LINEN[4]);
      }
      // Right ribbon tail with slightly delayed phase ripple
      for (let t = 0; t <= 16; t++) {
        const u = t / 16;
        const flutter = Math.sin(u * 2.2 - 0.9) * sway2 * 3.0 + sway * u * 1.6;
        const tx = 37 + u * 8.5 + flutter;
        const ty = 46 + u * 13.5;
        const hw = 1.9 + u * 0.7;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          if (t >= 14 && Math.abs(dx) < 1) continue;
          const c = dx < 0 ? LINEN[3] : dx > 1 ? LINEN[0] : LINEN[2];
          px(tx + dx, ty, c);
        }
        if (t % 3 === 2) px(tx - 1, ty, LINEN[4]);
      }
    }, K);

    // Puffy tied linen bow loops & central woven knot
    part(() => {
      // Left bow loop
      ell(27 + Math.round(sway * 0.5), 45, 5.8, 3.6, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.35) return LINEN[0];
        if (v < -0.25) return LINEN[4];
        if (v > 0.45) return LINEN[1];
        return LINEN[2];
      });
      // Right bow loop
      ell(41 + Math.round(sway * 0.5), 45, 5.8, 3.6, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.35) return LINEN[0];
        if (v < -0.25) return LINEN[3];
        if (v > 0.45) return LINEN[0];
        return LINEN[2];
      });
      // Center knot
      ell(34, 45, 3.4, 3.0, (x, y, u, v) => {
        if (v < -0.3) return LINEN[4];
        if (u > 0.3 || v > 0.4) return LINEN[0];
        return LINEN[2];
      });
    }, K);

    // Delicate drifting lilac scent specks rising softly around the wreath
    const motes = [
      { bx: 15, by: 20, off: 0 },
      { bx: 53, by: 26, off: 16 },
      { bx: 24, by: 12, off: 32 }
    ];
    for (const m of motes) {
      const t = (f + m.off) % 48;
      if (t < 20) {
        const mx = Math.round(m.bx + Math.sin(t * 0.45) * 2);
        const my = Math.round(m.by - t * 0.35);
        px(mx, my, t < 5 || t > 15 ? LAV[3] : LAV[4]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dried_lavender_wreath_16bit;
},
function(){
const cordless_ice_shaver_hand_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");
  const W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BODY = ["#285685", "#4c8ec2", "#7bc2ed", "#b8e6fc", "#ebfbff"];
  const SILVER = ["#39455c", "#667896", "#9eb0c9", "#d6e2f2", "#ffffff"];
  const ICE = ["#5c9cd1", "#98d4f5", "#d4f2ff", "#ffffff"];
  const BTN = ["#1a4ea8", "#2d82e6", "#5ee3ff", "#e8ffff"];
  const SNOW_EDGE = col("#7a9ec4");

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const buzz = (f % 4 === 0) ? 0 : (f % 2 === 0 ? 1 : 0); // subtle motor micro-hum
    const lit = 0.55 + 0.45 * Math.sin(ph * 2);

    // Floating sparkling powdery white snow-ice stream falling from bottom nozzle!
    part(() => {
      for (let k = 0; k < 20; k++) {
        const y = 42 + k;
        const spread = 2 + Math.floor(k * 0.42);
        const sway = Math.sin(k * 0.45 - f * 0.55) * 1.4;
        for (let dx = -spread; dx <= spread; dx++) {
          // Delicate feathery density thinning softly at the bottom edge
          const hash = ((dx * 17 + k * 23 - f * 7) % 11 + 11) % 11;
          if (k > 13 && hash > (20 - k) + 1) continue;
          if (Math.abs(dx) === spread && hash > 5) continue;
          const x = 34 + dx + sway;
          px(x, y, hash < 4 ? W : hash < 8 ? "#dcf2ff" : "#a8d2f2");
        }
      }
      // Small cascading white ice-flake tufts fluttering smoothly sideways & downward
      for (let i = 0; i < 16; i++) {
        const cyc = (f + i * 5) % 24;
        const u = cyc / 24;
        const side = (i % 2 === 0 ? -1 : 1);
        const fx = 34 + side * (4 + u * 13 + (i % 3) * 2) + Math.sin(u * 4 + i) * 1.5;
        const fy = 43 + u * 18;
        if (fy <= 60) {
          px(fx, fy, cyc % 4 < 2 ? W : "#c9ebff");
          if (cyc < 10 && i % 3 === 0) px(fx + 1, fy, "#e8f8ff");
        }
      }
    }, SNOW_EDGE);

    // Bottom silver rotary blade discharge nozzle ring
    part(() => {
      rect(27 + 0, 39, 14, 4, SILVER[2]);
      rect(27, 39, 5, 4, SILVER[4]);
      rect(37, 39, 4, 4, SILVER[0]);
      rect(28, 42, 12, 1, SILVER[0]);
      // Subtle angled metallic teeth shadow inside bottom rim
      for (const tx of [30, 33, 36]) px(tx, 41, SILVER[0]);
    }, K);

    // Slim vertical pastel sky-blue cordless body housing
    const bx = 34 + (buzz ? 0 : 0);
    part(() => {
      // Rounded ergonomic vertical cylinder body (top y=9 to nozzle y=39)
      for (let y = 10; y <= 38; y++) {
        const taper = y < 14 ? (14 - y) * 0.8 : (y > 35 ? (y - 35) * 0.7 : 0);
        const hw = Math.round(9.5 - taper);
        for (let x = bx - hw; x <= bx + hw; x++) {
          const u = (x - bx) / (hw || 1);
          let idx = 2;
          if (u < -0.52) idx = 4;
          else if (u < -0.15) idx = 3;
          else if (u > 0.6) idx = 0;
          else if (u > 0.25) idx = 1;
          px(x, y, BODY[idx]);
        }
      }
      // Crisp dome top cap
      ell(bx, 11, 7.8, 3.6, (x, y, u, v) => {
        if (v < -0.35 && u < 0.2) return BODY[4];
        if (u > 0.45) return BODY[0];
        return BODY[2];
      });
      // Vertical white side inlay stripe on sleek handle
      rect(bx - 5, 16, 2, 11, "#e8f8ff");
      // Metallic separation seam rings dividing upper motor & lower ice chamber
      seg(bx - 9, 24, bx + 9, 24, SILVER[4]);
      seg(bx - 9, 25, bx + 9, 25, SILVER[0]);
      seg(bx - 8, 26, bx + 8, 26, SILVER[2]);

      // Small side ergonomic grip grooves
      for (const gy of [17, 19, 21]) seg(bx + 5, gy, bx + 7, gy, BODY[0]);

      // Clear translucent lower ice chamber pane showing chunky icy cubes!
      rect(bx - 6, 28, 12, 9, ICE[1]);
      rect(bx - 6, 28, 12, 1, ICE[0]);
      rect(bx - 6, 36, 12, 1, BODY[0]);
      // Rotating/jittering frosty ice blocks inside pane
      const jx = (f % 6 < 3) ? 0 : 1;
      const jy = (f % 4 < 2) ? 0 : 1;
      rect(bx - 5 + jx, 30, 4, 4, ICE[2]);
      px(bx - 5 + jx, 30, W);
      rect(bx + 0 - jx, 31 + jy, 4, 4, ICE[2]);
      px(bx + 0 - jx, 31 + jy, W);
      rect(bx - 2, 29, 3, 3, W);
      // Curved diagonal clear-plastic pane glare
      seg(bx - 5, 29, bx - 5, 35, W);
      px(bx - 4, 29, W);
    }, K);

    // Subtle left-side rounded grip thumb-fin & accent badge
    part(() => {
      rect(bx + 9, 14, 3, 10, BODY[1]);
      rect(bx + 9, 14, 1, 9, BODY[3]);
      px(bx + 11, 22, BODY[0]);
    }, K);

    // Prominent glowing blue power button on upper front face!
    part(() => {
      ell(bx - 1, 15, 3.6, 3.6, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.72) return SILVER[2];
        if (lit > 0.7) return d < 0.35 ? BTN[3] : BTN[2];
        return d < 0.35 ? BTN[2] : BTN[1];
      });
      px(bx - 2, 14, W);
      // Tiny power dot ring accent below button
      rect(bx - 2, 20, 2, 1, lit > 0.55 ? BTN[2] : BTN[0]);
    }, K);

    // Crisp luminous cyan blink rays radiating softly from lit upper button
    if (lit > 0.65) {
      const len = lit > 0.88 ? 2 : 1;
      for (let i = 1; i <= len; i++) {
        px(bx - 7 - i, 15, i === 1 ? BTN[3] : BTN[2]);
        px(bx - 1, 7 - i, i === 1 ? BTN[3] : BTN[2]);
        px(bx - 5 - i, 10 - i, BTN[2]);
      }
    }

    // Little battery status green-cyan LED dot beside top ridge
    px(bx + 4, 15, (f % 16 < 12) ? "#6bffb8" : "#1c6b4d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cordless_ice_shaver_hand_16bit;
},
function(){
const bolero_cropped_jacket_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#251728");
  const W = col("#fffefd");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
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
      else ell(x, y, w / 2, w / 2, c);
    }
  }
  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const RED = ["#470a18", "#82142b", "#c4233b", "#eb4656", "#ff8784"];
  const LINING = ["#2b0712", "#4d1022", "#701a32"];
  const GOLD = ["#70420a", "#b87414", "#f0b636", "#fff096"];

  function drawSleeve(dir, bob, flare) {
    part(() => {
      const shx = 34 + dir * 12;
      const shy = 22 + bob;
      const elx = 34 + dir * (18.5 + flare * 0.35);
      const ely = 34 + bob;
      const cfx = 34 + dir * (20.5 + flare * 0.5);
      const cfy = 47 + bob;

      // Upper arm puff sleeve
      const pts = [
        [shx - dir * 3, shy - 4],
        [shx + dir * 6, shy - 3],
        [elx + dir * 5, ely + 1],
        [cfx + dir * 4, cfy - 1],
        [cfx - dir * 5, cfy + 1],
        [elx - dir * 4, ely + 2],
        [shx - dir * 3, shy + 8]
      ];
      poly(pts, (x, y) => {
        const dist = (x - 34) * dir;
        if (y < 23 + bob && dist < 21) return RED[3];
        if (dist < 16) return RED[1];
        if (y > 39 + bob) return RED[1];
        return dist < 20 ? RED[3] : RED[2];
      });
      // Puffed shoulder cap highlight & subtle fold line
      ell(shx + dir * 1.5, shy + 1, 5.5, 4.5, (x, y, u, v) => {
        if (v < -0.3 && u * dir < 0.3) return RED[4];
        if (v > 0.5) return RED[1];
        return RED[2];
      });
      // Gold braided epaulette shoulder trim arc
      for (let a = -0.9; a <= 1.2; a += 0.25) {
        const ex = shx + dir * (2 + Math.cos(a) * 4.5);
        const ey = shy - 3 + Math.sin(a) * 4.5;
        px(ex, ey, GOLD[2]);
        px(ex, ey + 1, GOLD[0]);
      }
      // Intricate double-band gold embroidery cuff!
      for (let dy = -3; dy <= 1; dy++) {
        const c = dy === -3 || dy === 0 ? GOLD[3] : dy === -1 ? GOLD[1] : GOLD[2];
        seg(cfx - dir * 5, cfy + dy, cfx + dir * 4, cfy + dy - 1, c);
      }
      // Scalloped tiny gold cuff pearls
      for (let k = -3; k <= 3; k += 2) {
        px(cfx + k, cfy - 4, GOLD[3]);
      }
      // Inner sleeve rim shadow
      seg(cfx - dir * 4, cfy + 2, cfx + dir * 3, cfy + 1, LINING[1]);
    }, K);
  }

  function render(f) {
    const ph = f / 48 * Math.PI * 2;
    const dance = Math.sin(ph * 2); // lively double breeze sway per 4s
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const flare = (Math.sin(ph * 2 - 0.5) + 1) * 0.5 * 5.2; // 0..5.2px graceful open/close flare!
    const glint = (f * 2) % 48;

    // Deep wine-red inner back lining peeking inside open cropped bolero chest
    part(() => {
      poly([
        [24, 18 + bob],
        [44, 18 + bob],
        [48, 38 + bob],
        [20, 38 + bob]
      ], (x, y) => {
        if (y < 23 + bob) return LINING[2];
        if (Math.abs(x - 34) < 5) return LINING[0];
        return LINING[1];
      });
      // Tiny crisp white collar tag / inner gold seam piping
      rect(31, 20 + bob, 6, 2, GOLD[1]);
      px(32, 20 + bob, GOLD[3]); px(35, 20 + bob, GOLD[3]);
    }, K);

    // Left & right flared puff-shoulder sleeves
    drawSleeve(-1, bob, flare * 0.4);
    drawSleeve(1, bob, flare * 0.4);

    // High curved crimson standing collar around the neck opening
    part(() => {
      poly([
        [24, 15 + bob],
        [34, 13 + bob],
        [44, 15 + bob],
        [46, 20 + bob],
        [42, 20 + bob],
        [34, 18 + bob],
        [26, 20 + bob],
        [22, 20 + bob]
      ], (x, y) => y < 16 + bob ? GOLD[2] : RED[2]);
      seg(24, 15 + bob, 34, 13 + bob, GOLD[3]);
      seg(34, 13 + bob, 44, 15 + bob, GOLD[2]);
      seg(24, 16 + bob, 44, 16 + bob, GOLD[1]);
    }, K);

    // Left & right dancing open cropped front panels flaring outward & inward!
    for (const dir of [-1, 1]) {
      part(() => {
        const innerTop = 34 + dir * 2.5;
        const innerMid = 34 + dir * (6 + flare * 0.65);
        const innerBot = 34 + dir * (11 + flare);
        const outerTop = 34 + dir * 13;
        const outerBot = 34 + dir * (16 + flare * 0.55);
        const topY = 18 + bob;
        const botY = 44 + bob - Math.round(flare * 0.25);

        const panel = [
          [innerTop, topY],
          [outerTop, topY + 2],
          [outerBot, botY - 5],
          [innerBot, botY],
          [innerMid, Math.round((topY + botY) * 0.55)]
        ];
        poly(panel, (x, y) => {
          const u = (y - topY) / (botY - topY);
          const side = (x - 34) * dir;
          if (side < 9 && u < 0.35) return RED[3];
          if (u > 0.72) return RED[0];
          if (side > 11 && u > 0.4) return RED[1];
          return u < 0.45 ? RED[3] : RED[2];
        });
        // Deep velvet cloth crease curve sweeping with flare motion
        seg(outerTop - dir * 2, topY + 6, innerBot + dir * 2, botY - 5, RED[1]);

        // Ornate woven gold-braid lapel & curved lower hem trim!
        seg(innerTop, topY, innerMid, Math.round((topY + botY) * 0.55), GOLD[2], 2.0);
        seg(innerMid, Math.round((topY + botY) * 0.55), innerBot, botY, GOLD[2], 2.0);
        seg(innerBot, botY, outerBot, botY - 5, GOLD[2], 2.0);
        // Inner bright highlight stitch tracing the gold braid
        seg(innerTop, topY, innerMid, Math.round((topY + botY) * 0.55), GOLD[3]);
        seg(innerMid, Math.round((topY + botY) * 0.55), innerBot, botY, GOLD[3]);
        // Cute decorative braided gold frog fasteners & tassels on each chest side!
        for (let k = 0; k < 3; k++) {
          const fy = topY + 6 + k * 6;
          const fx = innerTop + dir * (3.5 + k * 1.6 + flare * k * 0.14);
          px(fx, fy, GOLD[3]);
          px(fx + dir * 1, fy, GOLD[2]);
          px(fx + dir * 2, fy + 1, GOLD[1]);
          // Tiny gold dot sparkle sweep
          if (Math.abs(fy - (14 + glint * 0.7)) < 3) px(fx, fy, W);
        }
      }, K);
    }

    // Little golden trim twinkle dancing along the hem during widest open sway
    if (flare > 4.2) {
      px(34 - 13, 42 + bob, W);
      px(34 + 13, 42 + bob, W);
      if (dance > 0.7) {
        px(34 - 14, 42 + bob, GOLD[3]);
        px(34 - 12, 42 + bob, GOLD[3]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bolero_cropped_jacket_16bit;
},
function(){
const stealth_sound_ripple_ui_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cmap = {};
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    let v = cmap[h];
    if (v) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cmap[h] = v;
    return v;
  }
  const K = col("#181629");
  const W = col("#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = typeof c === "string" ? col(c) : c;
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
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), x1 = Math.min(N - 5, bx1 + 1);
    const y0 = Math.max(4, by0 - 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BEZEL = ["#1d2540", "#34456e", "#5872a8", "#94b4e6", "#d8ebff"];
  const DIAL = ["#0c1326", "#13203d", "#1c2f57", "#274170"];
  const RING = ["#1b58ab", "#2d92e0", "#64d8ff", "#d4faff"];
  const FOOT = ["#96b8e0", "#d4e8ff", "#ffffff"];

  function drawRipple(cx, cy, t) {
    // t in [0..1): crisp ring starts near footprint, expands outward & dissolves via pixel gaps
    const r = 6 + t * 15.5;
    const steps = Math.max(24, Math.round(r * 6.4));
    for (let i = 0; i < steps; i++) {
      const a = i / steps * Math.PI * 2;
      // Smoothly fragment into clean dotted sound-wave dashes as it fades outward
      if (t > 0.78 && i % 4 !== 0) continue;
      if (t > 0.56 && i % 3 === 0) continue;
      if (t > 0.36 && i % 2 === 0 && (i % 6 === 0)) continue;
      const rx = cx + Math.cos(a) * r;
      const ry = cy + Math.sin(a) * r * 0.88;
      if (Math.hypot(rx - 34, ry - 34) > 21.5) continue;
      const c = t < 0.22 ? RING[3] : t < 0.48 ? RING[2] : t < 0.74 ? RING[1] : RING[0];
      px(rx, ry, c);
      if (t < 0.28 && i % 2 === 0) px(rx, ry + (Math.sin(a) > 0 ? -1 : 1), RING[1]);
    }
  }

  function render(f) {
    // Footprint gently sinks downward slightly near f=6..14 then floats gently back up
    let sink = 0;
    if (f >= 4 && f < 16) sink = Math.sin((f - 4) / 12 * Math.PI) * 2.2;
    else if (f >= 28 && f < 40) sink = Math.sin((f - 28) / 12 * Math.PI) * 1.4;
    const fy = Math.round(sink);

    // Circular gunmetal/indigo UI bezel medallion (54px diameter -> 79% occupancy)
    part(() => {
      ell(34, 34, 26, 26, (x, y, u, v) => {
        const d = u * u + v * v;
        const l = -0.55 * u - 0.55 * v;
        if (d > 0.82) return l > 0.4 ? BEZEL[4] : l > 0.0 ? BEZEL[2] : l > -0.45 ? BEZEL[1] : BEZEL[0];
        // Deep midnight navy recessed stealth gauge inner dial
        if (d > 0.70) return l > 0.1 ? BEZEL[0] : DIAL[2];
        // Subtle radial gradient brightening smoothly toward center
        if (d < 0.28) return DIAL[3];
        if (d < 0.52) return DIAL[2];
        return DIAL[1];
      });
      // Crisp N/E/S/W stealth sensor tick marks around the inner bezel
      for (const [tx, ty] of [[34, 11], [34, 57], [11, 34], [57, 34]]) {
        px(tx, ty, BEZEL[4]);
      }
      // Diagonal inner subtle compass ticks
      for (const [tx, ty] of [[18, 18], [50, 18], [18, 50], [50, 50]]) {
        px(tx, ty, BEZEL[2]);
      }
      // Faint static stealth radar crosshair guide dashes
      for (let k = -18; k <= 18; k += 4) {
        if (Math.abs(k) > 9) {
          px(34 + k, 34, DIAL[0]);
          px(34, 34 + k, DIAL[0]);
        }
      }
    }, K);

    // Expanding concentric cyan sound-wave ripples radiating quietly outward
    const r1 = ((f - 6 + 48) % 48) / 48;
    const r2 = ((f - 30 + 48) % 48) / 48;
    if (r1 < 0.82) drawRipple(34, 36, r1 / 0.82);
    if (r2 < 0.82) drawRipple(34, 36, r2 / 0.82);

    // Subtle soft cast ring shadow directly beneath floating footprint when lifted
    if (fy === 0) {
      ell(34, 46, 5.2, 1.8, DIAL[0]);
    }

    // Crisp bold white shoe/footprint silhouette centered inside the dark navy dial!
    part(() => {
      // Classic connected right-foot sole curving gracefully inward at arch
      ell(35, 29 + fy, 5.8, 5.0, (x, y, u, v) => {
        if (v > 0.52) return FOOT[0];
        if (v > 0.25) return FOOT[1];
        return FOOT[2];
      });
      // Outer curved side arch bridge joining ball cleanly to heel
      ell(37, 35 + fy, 2.8, 4.2, (x, y, u, v) => u > 0.45 ? FOOT[0] : FOOT[2]);
      // Slightly narrower tapered heel pad
      ell(33.5, 41 + fy, 3.7, 4.2, (x, y, u, v) => {
        if (v > 0.55) return FOOT[0];
        if (v > 0.2) return FOOT[1];
        return FOOT[2];
      });
      // Five crisp distinct graduated toes curving across top-right (big toe on left!)
      const toes = [
        { x: 29.2, y: 21.8, r: 2.0 }, // big toe
        { x: 33.4, y: 20.6, r: 1.55 },
        { x: 36.8, y: 21.2, r: 1.45 },
        { x: 39.6, y: 22.8, r: 1.35 },
        { x: 41.8, y: 25.0, r: 1.2 }
      ];
      for (const toe of toes) {
        ell(toe.x, toe.y + fy, toe.r, toe.r * 1.15, (x, y, u, v) => v > 0.45 ? FOOT[0] : FOOT[2]);
      }
      // Subtle sole highlight glint
      px(33, 27 + fy, W); px(34, 27 + fy, W);
    }, col("#0a1428"));

    // Curved glass-lens specular highlight arc along upper-left rim of the circular UI badge
    for (let a = Math.PI * 1.08; a <= Math.PI * 1.48; a += 0.08) {
      px(34 + Math.cos(a) * 21.5, 34 + Math.sin(a) * 21.5, BEZEL[4]);
    }
    px(17, 19, W); px(18, 18, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stealth_sound_ripple_ui_16bit;
}
]);
