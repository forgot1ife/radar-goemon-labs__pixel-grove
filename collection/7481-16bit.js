window.pixelBatch("7481-16bit",[
function(){
const ui_web_before_after_slider_16bit = (() => {
  // 前後比較スライダーUI（左・淡灰色／右・鮮やかな青空／丸つまみ往復）12fps・48コマ
  const N = 68;
  const K = "#202436";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function inRR(x, y, x0, y0, x1, y1, r) {
    const cx = x < x0 + r ? x0 + r : (x > x1 - r ? x1 - r : x);
    const cy = y < y0 + r ? y0 + r : (y > y1 - r ? y1 - r : y);
    const dx = x - cx, dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // Shared scenic landscape rendered either in pale muted gray (LEFT) or vivid sky blue & green (RIGHT)
  function sampleScene(x, y, isAfter) {
    // Cloud cluster near upper left & right
    const c1 = Math.hypot((x - 20) / 7, (y - 24) / 3.4) <= 1 || Math.hypot((x - 26) / 4.5, (y - 23) / 2.8) <= 1;
    const c2 = Math.hypot((x - 45) / 6.5, (y - 22) / 3.0) <= 1 || Math.hypot((x - 50) / 4.2, (y - 23) / 2.4) <= 1;
    // Bright sun orb in upper-right sky
    const sunD = Math.hypot(x - 49, y - 27);
    // Distant mountain peak & gentle rolling hills
    const mtn = 42 - Math.max(0, 14 - Math.abs(x - 35) * 0.85);
    const hillBack = 43 + Math.sin(x * 0.14 + 0.5) * 3.5;
    const hillFront = 48 + Math.sin(x * 0.11 + 2.4) * 2.5;
    const b = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.04;

    if (y >= hillFront) {
      if (!isAfter) return y === Math.floor(hillFront) ? "#aeb6c4" : (y < 51 ? "#98a1b0" : "#808999");
      return y === Math.floor(hillFront) ? "#96e86b" : (y < 51 ? "#4cb859" : "#2f8f47");
    }
    if (y >= hillBack) {
      if (!isAfter) return y < 46 ? "#bec6d4" : "#a7b0bf";
      return y < 46 ? "#66cc72" : "#3da158";
    }
    if (y >= mtn) {
      if (!isAfter) return (x < 35) ? "#cfd6e0" : "#b3bcc9";
      return (x < 35) ? "#6aa1d9" : "#4473ad";
    }
    if (sunD <= 4.3) {
      if (!isAfter) return sunD < 2.6 ? "#e8edf2" : "#d0d6e0";
      return sunD < 2.8 ? "#fff8b8" : "#ffd84d";
    }
    if (c1 || c2) {
      const top = y < 23;
      if (!isAfter) return top ? "#f0f2f6" : "#d7dde6";
      return top ? "#ffffff" : "#d4edff";
    }
    // Sky vertical gradient
    const t = (y - 14) / 34 + b;
    if (!isAfter) {
      if (t < 0.35) return "#cfd5df";
      if (t < 0.7) return "#dde2ea";
      return "#ebeef3";
    }
    if (t < 0.3) return "#2d7ee0";
    if (t < 0.62) return "#53a7f5";
    if (t < 0.85) return "#8ad0ff";
    return "#bce6ff";
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    // Divider smoothly glides back & forth between x=18 and x=50 (starts cleanly at center x=34!)
    const splitX = Math.round(34 + Math.sin((f / 48) * Math.PI * 2) * 14);

    // Slight drop shadow thickness under card frame
    part(() => {
      for (let y = 14; y <= 57; y++) {
        for (let x = 6; x <= 61; x++) {
          if (inRR(x, y, 6, 14, 61, 57, 7)) px(x, y, "#343b52");
        }
      }
    }, K);

    // Outer sleek rounded white/silver bezel frame + before/after image viewport
    part(() => {
      for (let y = 12; y <= 55; y++) {
        for (let x = 6; x <= 61; x++) {
          if (!inRR(x, y, 6, 12, 61, 55, 7)) continue;
          const inside = inRR(x, y, 9, 15, 58, 52, 4);
          if (!inside) {
            // Crisp beveled frame rim
            if (y <= 13) px(x, y, "#ffffff");
            else if (y >= 54) px(x, y, "#9ea8bd");
            else px(x, y, x < 34 ? "#edf1f7" : "#d0d9e8");
            continue;
          }
          // Subtle inner 1px inset top shadow inside viewport
          let c = sampleScene(x, y, x > splitX);
          if (y === 15) c = x > splitX ? "#2464b8" : "#9aa3b2";
          px(x, y, c);
        }
      }
      // Subtle top glass edge highlight across the blue sky right pane
      for (let x = Math.max(12, splitX + 2); x <= 55; x++) {
        if (x % 3 !== 0 && x < splitX + 12) px(x, 16, "#b8e3ff");
      }
    }, K);

    // Crisp vertical divider line separating BEFORE (left grey) & AFTER (right vivid blue sky)
    part(() => {
      for (let y = 13; y <= 54; y++) {
        px(splitX - 1, y, "#384159");
        px(splitX, y, "#ffffff");
        px(splitX + 1, y, "#eef6ff");
      }
    }, K);

    // Tactile round draggable handle knob centered on divider with clean opposing arrows
    const ky = 34;
    part(() => {
      // Soft knob shadow
      for (let y = ky - 7; y <= ky + 8; y++) {
        for (let x = splitX - 7; x <= splitX + 7; x++) {
          const d = Math.hypot(x - splitX, y - (ky + 1));
          if (d <= 7.2) px(x, y, "#4f5e7d");
        }
      }
      // Crisp white circular disc with subtle cool lower bevel
      for (let y = ky - 7; y <= ky + 7; y++) {
        for (let x = splitX - 7; x <= splitX + 7; x++) {
          const d = Math.hypot(x - splitX, y - ky);
          if (d > 6.8) continue;
          if (d > 5.7) px(x, y, y < ky ? "#ffffff" : "#b8c7de");
          else if (y > ky + 3) px(x, y, "#dfe7f5");
          else px(x, y, "#ffffff");
        }
      }
      // Left arrow chevron (muted cool blue-slate)
      px(splitX - 4, ky, "#3b78bd");
      rect(splitX - 3, ky - 1, 1, 3, "#3b78bd");
      rect(splitX - 2, ky - 2, 1, 5, "#2b5e9c");
      // Right arrow chevron (vibrant azure)
      px(splitX + 4, ky, "#2f8ef0");
      rect(splitX + 3, ky - 1, 1, 3, "#2f8ef0");
      rect(splitX + 2, ky - 2, 1, 5, "#1f6bc4");
    }, K);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_web_before_after_slider_16bit;
},
function(){
const elephant_trunk_curl_16bit = (() => {
  // くるんと巻くゾウの長い鼻（深い皺・牙の付け根・器用に開く二つの指状突起）12fps・48コマ
  const N = 70;
  const K = "#251e2c";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    // Smooth curling cycle: frame 0 curls upward charmingly; mid-cycle stretches out & opens two finger tips wide!
    const ph = (f / 48) * Math.PI * 2;
    const curl = 0.5 + 0.5 * Math.cos(ph); // 1.0 curled up .. 0.0 uncurled forward-down
    const openAmt = 1.0 - curl;            // fingers open wide as trunk reaches out!

    // Trunk spine starting from upper-left brow junction (25, 23), draping down & curling up-right
    const segs = 22;
    const pts = [];
    let cx = 25, cy = 23;
    let ang = 1.05 - curl * 0.14; // slopes downward-right smoothly
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const r = 9.0 * (1 - t * 0.56); // thick root tapering cleanly to dexterous wrist
      pts.push({ x: cx, y: cy, ang, r, t });
      const step = 1.98 - curl * 0.18;
      // Smooth progressive curve: gently forward when relaxed, tight endearing upward curl when curled!
      const bend = -(0.03 + curl * 0.185) * Math.pow(t, 0.95) - curl * 0.16 * Math.pow(t, 2.2);
      ang += bend;
      cx += Math.cos(ang) * step;
      cy += Math.sin(ang) * step;
    }

    // Small sculpted brow/cheek junction anchoring the upper-left corner cleanly
    part(() => {
      oval(20, 24, 9.6, 10.6, (x, y, u, v) => {
        if (u + v < -0.5) return "#c7c3d6";
        if (u + v < 0.1) return "#9d99b0";
        if (u + v < 0.55) return "#757187";
        return "#524e63";
      });
      // Soft dark brow hint so silhouette reads unmistakably as an elephant muzzle crop
      seg(14, 18, 19, 19, "#3e394c");
      oval(18, 22, 1.8, 1.8, "#251e2c");
      px(17, 21, "#fffef8"); // tiny calm kindly glint
    }, K);

    // Muscular grey trunk body with sculptural curved skin-crease folds!
    part(() => {
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const ca = Math.cos(p.ang), sa = Math.sin(p.ang);
        const nx = -sa, ny = ca;
        const R = Math.ceil(p.r) + 1;
        const isCrease = (i >= 2 && i <= segs - 2 && i % 3 === 0);
        const isRidge = (i >= 2 && i <= segs - 2 && (i + 1) % 3 === 0);
        for (let dy = -R; dy <= R; dy++) {
          for (let dx = -R; dx <= R; dx++) {
            if (dx * dx + dy * dy > p.r * p.r) continue;
            // Cross-section lighting from upper-right/top
            const cross = (dx * nx + dy * ny) / (p.r || 1);
            let c;
            if (isCrease && cross > -0.78 && cross < 0.52) {
              c = cross < -0.25 ? "#5a566b" : "#444054"; // soft realistic wrinkle shadow
            } else if (isRidge && cross > -0.82 && cross < -0.15) {
              c = "#d0cde0"; // raised skin fold highlight
            } else if (cross < -0.52) {
              c = "#c4c0d4";
            } else if (cross < -0.08) {
              c = "#9d99b0";
            } else if (cross < 0.42) {
              c = "#77738a";
            } else if (cross < 0.78) {
              c = "#585469";
            } else {
              c = "#423e52";
            }
            px(p.x + dx, p.y + dy, c);
          }
        }
      }

      // Two dexterous opposing finger-like prehensile lobes at the trunk tip!
      const tip = pts[pts.length - 1];
      const spread = 0.34 + openAmt * 0.52;
      const f1 = tip.ang - spread; // upper dorsal finger (slightly longer!)
      const f2 = tip.ang + spread; // lower ventral thumb lobe
      const tx = tip.x, ty = tip.y;

      // Soft dusty-pink nostril rim inside open tip
      oval(tx + Math.cos(tip.ang) * 1.4, ty + Math.sin(tip.ang) * 1.4, 1.8, 1.6, "#9c6274");
      px(tx + Math.cos(tip.ang) * 1.5, ty + Math.sin(tip.ang) * 1.5, "#592b3b");

      // Upper longer elephant trunk finger
      const f1x = tx + Math.cos(f1) * 5.6, f1y = ty + Math.sin(f1) * 5.6;
      poly([
        [tx + Math.cos(f1 - 1.4) * 2.1, ty + Math.sin(f1 - 1.4) * 2.1],
        [f1x, f1y],
        [tx + Math.cos(f1 + 1.4) * 1.5, ty + Math.sin(f1 + 1.4) * 1.5]
      ], (x, y) => (y < f1y + 1.5 ? "#d2cfe0" : "#938fa6"));

      // Lower smaller opposing thumb lobe
      const f2x = tx + Math.cos(f2) * 4.2, f2y = ty + Math.sin(f2) * 4.2;
      poly([
        [tx + Math.cos(f2 - 1.4) * 1.5, ty + Math.sin(f2 - 1.4) * 1.5],
        [f2x, f2y],
        [tx + Math.cos(f2 + 1.4) * 1.9, ty + Math.sin(f2 + 1.4) * 1.9]
      ], (x, y) => (y < f2y + 1.0 ? "#a4a0b8" : "#646078"));
    }, K);

    // Prominent gleaming curved IVORY TUSK base emerging IN FRONT of lower cheek/trunk junction!
    part(() => {
      poly([
        [13, 29], [20, 32], [28, 39], [23, 40], [15, 36], [12, 32]
      ], (x, y) => {
        if (y <= 33) return "#fffdf2";
        if (y <= 36) return "#f0e1c2";
        return "#baa37f";
      });
      seg(15, 31, 25, 38, "#ffffff");
    }, K);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return elephant_trunk_curl_16bit;
},
function(){
const apothecaries_pill_roller_16bit = (() => {
  // 木製丸薬板（等間隔の深い真鍮溝・ころころ往復する白い丸薬）12fps・36コマ
  const N = 70;
  const K = "#26161d";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);

    // Subtle ground cast shadow under wooden pill machine
    part(() => {
      poly([[7, 46], [59, 46], [62, 54], [10, 54]], "#2d1d26");
    }, K);

    // Warm antique mahogany wooden base board (3D block with front bevel apron)
    part(() => {
      // Top surface wood slab (slightly tilted perspective for richness!)
      poly([[8, 22], [61, 22], [63, 45], [6, 45]], (x, y) => {
        const grain = Math.sin(x * 0.25 + y * 0.9) * 0.5;
        if (y <= 24) return "#de9152"; // bright upper wood rim
        if (x < 12 || x > 57) return grain > 0 ? "#c4743b" : "#9c5328";
        return grain > 0 ? "#b86734" : "#8f4a24";
      });
      // Thick front wooden cabinet skirt facing viewer
      poly([[6, 45], [63, 45], [62, 52], [7, 52]], (x, y) => {
        if (y === 45) return "#e39b5e";
        if (y <= 47) return x < 34 ? "#994e26" : "#7d3d1e";
        if (y <= 50) return x < 34 ? "#73361b" : "#5e2b17";
        return "#401c12";
      });
      // Little brass corner reinforcement brackets & rivets
      rect(8, 45, 4, 6, "#c9922c"); px(9, 46, "#fff0a8"); px(9, 49, "#6e4710");
      rect(57, 45, 4, 6, "#a6741f"); px(58, 46, "#f5d470"); px(58, 49, "#5c3b0e");
      // Subtle recessed decorative brass inlay line along wood skirt
      seg(15, 48, 54, 48, "#d4a238");
      seg(15, 49, 54, 49, "#593314");
      // Top wooden corner pegs
      px(10, 24, "#ffd875"); px(59, 24, "#e3ad42");
      px(9, 43, "#c98b2c"); px(60, 43, "#9e681b");
    }, K);

    // Classic evenly spaced deeply fluted ANTIQUE BRASS pill-forming plate (6 wide crisp grooves!)
    const gx0 = 13, gx1 = 56, gy0 = 26, gy1 = 42;
    const grooveCount = 6;
    const gw = (gx1 - gx0) / grooveCount; // ~7.16px each groove for ultra crisp readability!

    part(() => {
      // Brass side walls framed smoothly into wood bed
      poly([[gx0 - 1, gy0 - 1], [gx1 + 1, gy0 - 1], [gx1 + 2, gy1 + 1], [gx0 - 2, gy1 + 1]], "#5e3d12");
      for (let y = gy0; y <= gy1; y++) {
        const v = (y - gy0) / (gy1 - gy0); // 0 back .. 1 front
        const xLeft = gx0 - v * 1.4;
        const xRight = gx1 + v * 1.4;
        const span = xRight - xLeft;
        for (let x = Math.round(xLeft); x <= Math.round(xRight); x++) {
          const u = (x - xLeft) / span; // 0..1 across plate
          const slot = (u * grooveCount) % 1; // 0..1 inside each semicircular fluted groove
          // Deep semicircular concave trough shading + razor-bright brass ridge crest!
          let c;
          if (slot < 0.1 || slot > 0.9) c = "#fff09e"; // bright sharp dividing crest!
          else if (slot < 0.22) c = "#d9a234";
          else if (slot < 0.42) c = "#704914"; // deep shadowed trough wall
          else if (slot < 0.62) c = "#94641e";
          else if (slot < 0.8) c = "#c98f28";
          else c = "#f2c852";
          // Slight perspective end bevel
          if (y === gy0) c = slot < 0.12 || slot > 0.88 ? "#fff8c8" : "#4a2f0e";
          px(x, y, c);
        }
      }
      // Subtle rounded end-cap brass lip at bottom of grooves facing viewer
      for (let g = 0; g < grooveCount; g++) {
        const cx = gx0 - 1.4 + (g + 0.5) * ((gx1 - gx0 + 2.8) / grooveCount);
        seg(cx - 2, gy1 + 1, cx + 2, gy1 + 1, "#3b240b");
      }
    }, K);

    // Six plump white apothecary pills rolling cleanly back-and-forth together along the brass grooves!
    const roll = Math.sin((f / 36) * Math.PI * 2); // -1 back .. +1 front
    const py = 34 + roll * 4.2;
    const v = (py - gy0) / (gy1 - gy0);
    const xLeft = gx0 - v * 1.4;
    const span = (gx1 + v * 1.4) - xLeft;

    for (let g = 0; g < grooveCount; g++) {
      const pcx = xLeft + (g + 0.5) * (span / grooveCount);
      // Slight gentle rounding squash-to-sphere shimmer as they roll!
      const stretchY = 1.0 - Math.abs(Math.cos((f / 36) * Math.PI * 2)) * 0.12;
      const rx = 2.9, ry = 3.1 * stretchY;
      // Soft dark groove shadow right behind/below each rolling white pill
      oval(pcx, py + 2.2, 2.7, 1.3, "#3b250e");
      part(() => {
        oval(pcx, py, rx, ry, (x, y, u, vv) => {
          const rotShift = Math.sin((f / 36) * Math.PI * 2) * 0.25;
          const lit = -0.35 * u - 0.55 * (vv + rotShift) + 0.65 * Math.sqrt(Math.max(0, 1 - u * u - vv * vv));
          if (lit > 0.72) return "#ffffff";
          if (lit > 0.42) return "#eef2f8";
          if (lit > 0.16) return "#cfd8e6";
          return "#98a4ba";
        });
        px(Math.round(pcx - 1), Math.round(py - 1), "#ffffff");
      }, "#323045");
    }

    // Companion handheld wooden-and-brass roller paddle resting neatly on top edge, echoing the roll motion!
    const barY = 18 + Math.round(roll * 1.6);
    part(() => {
      // Wide mahogany roller bar
      poly([[11, barY], [59, barY], [60, barY + 5], [10, barY + 5]], (x, y) => {
        if (y === barY) return "#f0aa6e";
        if (y <= barY + 2) return "#c46f38";
        return "#874320";
      });
      // Two sculpted turned side handle knobs
      oval(9, barY + 2.5, 3.2, 2.5, (x, y, u, v) => v < 0 ? "#d98448" : "#6e3319");
      oval(61, barY + 2.5, 3.2, 2.5, (x, y, u, v) => v < 0 ? "#d98448" : "#6e3319");
      // Glimpse of brass ridge strip along underside edge of paddle
      seg(13, barY + 5, 57, barY + 5, "#e6b848");
    }, K);

    // Subtle delicate polish glints on finished white pills
    const sp = f % 18;
    if (sp < 6) {
      const idx = f < 18 ? 1 : 4;
      const sx = Math.round(xLeft + (idx + 0.5) * (span / grooveCount) - 1);
      const sy = Math.round(py - 2);
      const r = [0, 1, 2, 2, 1, 0][sp];
      part(() => {
        px(sx, sy, "#ffffff");
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, "#fff8d6"); px(sx + k, sy, "#fff8d6");
          px(sx, sy - k, "#fff8d6"); px(sx, sy + k, "#fff8d6");
        }
      }, "#4a3826");
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return apothecaries_pill_roller_16bit;
},
function(){
const tarot_spread_cloth_16bit = (() => {
  // 紫のベルベット布に扇状に並ぶ三枚のタロット占い札（中央が返って黄金の太陽紋様が輝く）12fps・48コマ
  const N = 68;
  const K = "#1b1026";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function drawCloth() {
    // Rich deep purple velvet tarot spread cloth with antique-gold border & hanging corner tassels
    part(() => {
      const cloth = [[14, 18], [54, 18], [62, 50], [6, 50]];
      poly(cloth, (x, y) => {
        // Compute rough distance to border to paint crisp double gold trim!
        const leftEdge = 14 - (y - 18) * (8 / 32);
        const rightEdge = 54 + (y - 18) * (8 / 32);
        const dTop = y - 18, dBot = 50 - y;
        const dL = x - leftEdge, dR = rightEdge - x;
        const dMin = Math.min(dTop, dBot, dL, dR);
        if (dMin < 1.3) return "#f0c850";
        if (dMin < 2.2) return "#8a5314";
        if (dMin >= 3.2 && dMin < 4.1) return "#c99228";
        // Lush velvet sheen waves with subtle Bayer dither!
        const fold = Math.sin(x * 0.16 + y * 0.12) * 0.35 + Math.cos(x * 0.08 - y * 0.18) * 0.25;
        const b = (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) * 0.025;
        const v = fold + b + 0.1;
        if (v > 0.35) return "#793fb8";
        if (v > 0.08) return "#592b91";
        if (v > -0.2) return "#3d1b6b";
        return "#271047";
      });
      // Soft fabric thickness skirt along bottom edge
      poly([[6, 50], [62, 50], [62, 53], [6, 53]], (x, y) => {
        if (y === 50) return "#ffe385";
        return (x % 4 === 0) ? "#301454" : "#4b237d";
      });
      // Cute dangling gold tassels at front-left & front-right cloth corners
      for (const tx of [7, 61]) {
        rect(tx - 1, 51, 3, 2, "#ffd966");
        rect(tx - 1, 53, 3, 3, "#b87a1c");
        px(tx, 53, "#ffe896");
      }
      // Subtle cloth shadow directly beneath the three fanned cards
      oval(34, 43, 20, 6, "#1f0c38");
    }, K);
  }

  function drawCardBack(cx, cy, ang, sxScale) {
    // Classic tarot card back: deep midnight indigo with ornate gold border & golden star-dot crest
    const hw = 8.0 * Math.max(0.08, sxScale);
    const hh = 13.0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      for (let ly = -hh; ly <= hh; ly += 0.5) {
        for (let lx = -hw; lx <= hw; lx += 0.5) {
          const x = cx + lx * ca - ly * sa;
          const y = cy + lx * sa + ly * ca;
          const ax = Math.abs(lx) / hw, ay = Math.abs(ly) / hh;
          // Crisp cream-gold outer edge + inner midnight blue border
          if (ax > 0.86 || ay > 0.9) {
            px(x, y, lx + ly < 0 ? "#fff3c4" : "#d9a438");
          } else if (ax > 0.72 || ay > 0.8) {
            px(x, y, "#422c6b");
          } else {
            // Deep starry indigo field
            let c = (Math.abs(ly) < 6 && Math.abs(lx) < 5 * sxScale) ? "#212e6b" : "#151d47";
            // Centered dainty golden 4-point star emblem (NO text!)
            if (sxScale > 0.35) {
              const ux = Math.abs(lx) / sxScale, uy = Math.abs(ly);
              if ((ux < 0.8 && uy < 3.6) || (uy < 0.8 && ux < 3.6) || (ux < 1.8 && uy < 1.8)) {
                c = "#ffd966";
              }
              if (ux < 0.9 && uy < 0.9) c = "#fff8d4";
              // Delicate corner stars
              if (ax > 0.45 && ax < 0.62 && ay > 0.56 && ay < 0.7) c = "#f2c652";
            }
            px(x, y, c);
          }
        }
      }
    }, K);
  }

  function drawSunCardFront(cx, cy, sxScale, f) {
    // Center tarot card face: warm cream parchment, gold double-border, shining GOLDEN SUN emblem (zero text!)
    const hw = 9.0 * Math.max(0.08, sxScale);
    const hh = 14.5;
    const pulse = 0.5 + 0.5 * Math.sin((f / 48) * Math.PI * 4);
    part(() => {
      for (let ly = -hh; ly <= hh; ly += 0.5) {
        for (let lx = -hw; lx <= hw; lx += 0.5) {
          const x = cx + lx, y = cy + ly;
          const ax = Math.abs(lx) / hw, ay = Math.abs(ly) / hh;
          if (ax > 0.88 || ay > 0.91) {
            px(x, y, lx + ly < 0 ? "#fff6cc" : "#d99e2e");
          } else if (ax > 0.78 || ay > 0.83) {
            px(x, y, "#8c5318");
          } else {
            // Soft warm parchment card background with subtle sun glow halo
            const ux = lx / Math.max(0.15, sxScale);
            const r = Math.hypot(ux, ly + 1.5);
            let c;
            if (r < 9.5) c = pulse > 0.4 ? "#fff9e0" : "#f7ebd0";
            else c = ly < 0 ? "#f2e2be" : "#e3cfa3";

            if (sxScale > 0.25) {
              // Radiant beaming golden sun rays (8 crisp alternating long/short rays)
              const ang = Math.atan2(ly + 1.5, ux);
              const rayWave = Math.cos(ang * 8 + (f / 48) * Math.PI * 2);
              const inRay = r >= 4.0 && r <= 7.8 + rayWave * 1.4 && rayWave > 0.25;
              const inDisc = r <= 4.3;
              if (inDisc) {
                if (r > 3.5) c = "#c97d14";
                else if (r < 2.2) c = "#fff7b8";
                else c = "#ffbe2e";
              } else if (inRay) {
                c = r < 6.5 ? "#ffd447" : "#f09c24";
              }
              // Minimal dainty celestial dot row at bottom (no letters/numbers!)
              if (ly >= 8.5 && ly <= 10.5 && (Math.abs(ux) < 1.2 || (Math.abs(Math.abs(ux) - 4.0) < 0.9))) {
                c = "#c9851e";
              }
            }
            px(x, y, c);
          }
        }
      }
      // Subtle gleam edge when flipping nearly vertical
      if (sxScale <= 0.25) {
        rect(Math.round(cx - 1), Math.round(cy - hh), 2, Math.round(hh * 2), "#fff3b0");
      }
    }, K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    drawCloth();

    // Side fanned tarot cards (navy starry backs)
    drawCardBack(19, 34, -0.34, 1.0);
    drawCardBack(49, 34, 0.34, 1.0);

    // Center card smoothly flips open (frame 0 = shining golden sun!) -> back -> open again!
    // cos(0) = +1 (front golden sun), cos(PI) = -1 (back star pattern)
    const cFlip = Math.cos((f / 48) * Math.PI * 2);
    const lift = Math.round(Math.max(0, cFlip) * 2.5);
    const cy = 32 - lift;
    if (cFlip >= 0) {
      drawSunCardFront(34, cy, cFlip, f);
    } else {
      drawCardBack(34, cy, 0, -cFlip);
    }

    // Dainty golden sparkles twinkling around the open sun card!
    if (cFlip > 0.35) {
      const sp = f % 12;
      if (sp < 6) {
        const r = [0, 1, 2, 2, 1, 0][sp];
        const sx = (f < 24) ? 24 : 44;
        const sy = 17;
        part(() => {
          px(sx, sy, "#ffffff");
          for (let k = 1; k <= r; k++) {
            const c = k === r ? "#ffd85e" : "#fff9d4";
            px(sx - k, sy, c); px(sx + k, sy, c);
            px(sx, sy - k, c); px(sx, sy + k, c);
          }
        }, "#3a1e59");
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tarot_spread_cloth_16bit;
},
function(){
const smart_thermostat_dial_16bit = (() => {
  // 壁掛けスマート温調ダイヤル（銀色リング・黒い円形画面・青から橙へ移り変わる光環）12fps・48コマ
  const N = 68;
  const K = "#1e2030";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = new Map();

  function col(hex) {
    let v = cache.get(hex);
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    cache.set(hex, v);
    return v;
  }
  function rgb(r, g, b) {
    r = Math.max(0, Math.min(255, Math.round(r)));
    g = Math.max(0, Math.min(255, Math.round(g)));
    b = Math.max(0, Math.min(255, Math.round(b)));
    return (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
  }
  function lerpCol(a, b, t) {
    return rgb(
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    );
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = typeof c === "number" ? c : col(c);
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(fn, edge = K) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const ec = edge ? (typeof edge === "number" ? edge : col(edge)) : 0;
    const yA = Math.max(1, by0 - 1), yB = Math.min(N - 2, by1 + 1);
    const xA = Math.max(1, bx0 - 1), xB = Math.min(N - 2, bx1 + 1);
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (ec && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = ec;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  const CX = 34, CY = 33;
  const COOL_DARK = [26, 98, 178];
  const COOL_MID  = [56, 184, 255];
  const COOL_HI   = [184, 240, 255];
  const WARM_DARK = [194, 62, 24];
  const WARM_MID  = [255, 134, 42];
  const WARM_HI   = [255, 232, 148];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);

    // Smooth shift from 0 (cool blue) -> 1 (warm glowing orange) -> back to 0!
    const warmth = 0.5 - 0.5 * Math.cos((f / 48) * Math.PI * 2);
    const pulse = 0.5 + 0.5 * Math.sin((f / 48) * Math.PI * 6);
    const ringDark = lerpCol(COOL_DARK, WARM_DARK, warmth);
    const ringMid  = lerpCol(COOL_MID, WARM_MID, warmth);
    const ringHi   = lerpCol(COOL_HI, WARM_HI, warmth);
    // Subtle bounce tint on inner silver bezel matching ring temperature
    const rimBounce = lerpCol([92, 152, 206], [218, 132, 86], warmth);

    // Wall-mounted side depth base bevel (bottom rounded rim thickness)
    part(() => {
      for (let y = CY - 24; y <= CY + 28; y++) {
        for (let x = CX - 27; x <= CX + 27; x++) {
          const d = Math.hypot(x - CX, y - (CY + 2.5));
          if (d <= 26.2) {
            const ang = Math.atan2(y - (CY + 2.5), x - CX);
            // Delicate knurled grip notches along bottom brushed metal edge
            const notch = (Math.floor((ang + 4) * 16) & 1) === 0;
            px(x, y, notch ? "#4f566b" : "#353b4d");
          }
        }
      }
    }, K);

    // Outer brushed stainless-silver aluminum dial ring + glossy jet-black OLED screen
    part(() => {
      // Arc sweep angle of the active glowing LED temperature ring:
      // Starts bottom-left (2.35 rad) and sweeps clockwise toward ~220° (cool) up to ~285° (warm)!
      const startAng = 2.35; // 135 deg (bottom-left)
      const sweepMax = 3.6 + warmth * 1.15; // sweeps further clockwise as warmth rises!
      const tipAng = startAng + sweepMax;

      for (let y = CY - 27; y <= CY + 27; y++) {
        for (let x = CX - 27; x <= CX + 27; x++) {
          const dx = x - CX, dy = y - CY;
          const r = Math.hypot(dx, dy);
          if (r > 26.0) continue;
          const ang = Math.atan2(dy, dx);

          if (r >= 20.5) {
            // Brushed metallic stainless-silver bezel with realistic radial anisotropic sheen!
            const sheen = Math.cos((ang + 2.2) * 2) * 0.45 + (-0.35 * dx - 0.55 * dy) / 26;
            const ringStep = r > 24.8 ? -0.35 : (r < 21.6 ? 0.35 : 0);
            const v = sheen + ringStep;
            // Subtle LED glow bouncing softly along the inner chamfered silver lip!
            if (r < 21.5) {
              px(x, y, rimBounce);
            } else if (v > 0.72) {
              px(x, y, "#ffffff");
            } else if (v > 0.38) {
              px(x, y, "#dfe7f2");
            } else if (v > 0.05) {
              px(x, y, "#b4bfcf");
            } else if (v > -0.28) {
              px(x, y, "#818ca0");
            } else {
              px(x, y, "#586278");
            }
            continue;
          }

          // Glossy jet-black circular OLED screen
          let sc = r > 18.8 ? "#08090f" : (r < 11.5 ? "#141824" : "#0e111b");

          // Subtle curved diagonal sapphire-glass sheen across upper-left quadrant
          if (r < 19.0 && (dx + dy * 1.1) < -6 && (dx + dy * 1.1) > -15 && dy < 4) {
            sc = (dx + dy * 1.1) > -10 ? "#242b3f" : "#1c2233";
          }

          // Outer LED temperature ring track (r = 14.2..18.0) with crisp radial segments!
          if (r >= 14.0 && r <= 18.2) {
            let rel = ang - startAng;
            while (rel < 0) rel += Math.PI * 2;
            while (rel >= Math.PI * 2) rel -= Math.PI * 2;
            // Crisp open gap at very bottom (around PI/2)
            if (rel <= 4.72) {
              const segGap = (Math.floor(rel * 11) !== Math.floor((rel + 0.03) * 11));
              if (segGap) {
                sc = "#090b12";
              } else if (rel <= sweepMax) {
                // Smooth glowing color blend from cool blue tail to bright warm head!
                const tPos = rel / Math.max(0.1, sweepMax);
                const nearEdge = r < 14.7 || r > 17.5;
                if (nearEdge) sc = ringDark;
                else if (tPos > 0.85 || (pulse > 0.55 && r > 15.6 && r < 16.6)) sc = ringHi;
                else sc = ringMid;
              } else {
                // Inactive unlit subtle dark tick segment
                sc = "#1d2233";
              }
            }
          }
          px(x, y, sc);
        }
      }

      // Bright round white LED knob pointer riding along the sweeping tip of the glowing ring!
      const tx = Math.round(CX + Math.cos(tipAng) * 16.1);
      const ty = Math.round(CY + Math.sin(tipAng) * 16.1);
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4.2) {
            px(tx + dx, ty + dy, dx * dx + dy * dy <= 1.2 ? "#ffffff" : ringHi);
          }
        }
      }

      // Minimal iconic center indicator (ZERO text/numbers!)
      // Subtle ambient circular glow halo pulsing softly inside the dark screen
      for (let dy = -7; dy <= 7; dy++) {
        for (let dx = -7; dx <= 7; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 6.2 && d >= 5.2) px(CX + dx, CY + dy, pulse > 0.4 ? ringDark : "#1f2538");
        }
      }
      if (warmth < 0.48) {
        // Cool mode: clean minimalist cyan snowflake star icon
        for (let k = -4; k <= 4; k++) {
          px(CX + k, CY, k === 0 ? "#ffffff" : ringMid);
          px(CX, CY + k, k === 0 ? "#ffffff" : ringMid);
        }
        px(CX - 2, CY - 2, ringHi); px(CX + 2, CY - 2, ringHi);
        px(CX - 2, CY + 2, ringHi); px(CX + 2, CY + 2, ringHi);
        px(CX - 3, CY - 3, ringDark); px(CX + 3, CY - 3, ringDark);
        px(CX - 3, CY + 3, ringDark); px(CX + 3, CY + 3, ringDark);
      } else {
        // Warm mode: clean minimalist glowing flame droplet icon
        for (let dy = -5; dy <= 4; dy++) {
          const hw = dy < -1 ? (dy + 5) * 0.72 : (dy < 2 ? 3.5 : (4.8 - dy) * 1.1);
          for (let dx = -Math.round(hw); dx <= Math.round(hw); dx++) {
            const dist = Math.hypot(dx, dy - 1);
            px(CX + dx, CY + dy, dist < 1.8 ? "#fff9c8" : (dy < 0 ? ringHi : ringMid));
          }
        }
        px(CX, CY - 4, ringHi);
        px(CX, CY + 1, "#ffffff");
      }
    }, K);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_thermostat_dial_16bit;
},
function(){
const charcoal_stick_box_16bit = (() => {
  const N = 68;
  const K = 0xff281725;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#251728"),
    p0: col("#6e593d"), p1: col("#917755"), p2: col("#b89c72"),
    p3: col("#d4bd95"), p4: col("#e8d5b0"), p5: col("#f5ead0"),
    in0: col("#423426"), in1: col("#5e4b36"), in2: col("#7a6247"),
    lb0: col("#9e8f76"), lb1: col("#ebe1cc"), lb2: col("#fff8ea"),
    c0: col("#16131c"), c1: col("#272330"), c2: col("#3d3747"),
    c3: col("#595264"), c4: col("#7c7488"), c5: col("#a49cb0"),
    d0: col("#1e1a26"), d1: col("#383242"), d2: col("#574f63"),
    tw: col("#c7baa1"), tr: col("#4f3e2c"),
    w: col("#fffefd")
  };

  const BOX = [C.p0, C.p1, C.p2, C.p3, C.p4, C.p5];
  const STICK = [C.c0, C.c1, C.c2, C.c3, C.c4, C.c5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, c) {
    let lo = 999, hi = -999, xl = 999, xr = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
      if (q[0] < xl) xl = q[0];
      if (q[0] > xr) xr = q[0];
    }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? c(x, y, xl, lo, xr, hi) : c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = bx0 ? by0 - 1 : by0; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function hash(x, y) {
    return ((x * 73 + y * 139) ^ (x * y * 13)) & 15;
  }

  function paperShade(base) {
    return (x, y) => {
      const h = hash(x, y);
      if (h === 0) return BOX[Math.max(0, base - 1)];
      if (h === 15) return BOX[Math.min(5, base + 1)];
      return BOX[base];
    };
  }

  function ease(t) {
    return t * t * (3 - 2 * t);
  }

  function stickAt(idx, slide, knotSeed) {
    // 5 slender charcoal sticks laid along upper-right -> lower-left axis
    const sx = 18 + idx * 6.5;
    const sy = 24 + idx * 2.2;
    const len = idx === 2 ? 29 : (27 + (idx % 2));
    const dx = -0.34, dy = 0.94;
    const pxn = 0.94, pyn = 0.34;
    const x0 = sx - dx * slide, y0 = sy - dy * slide; // top tip moves forward down-left
    const bx = sx + dx * (len + slide * 0.1), by = sy + dy * (len + slide * 0.1);
    const fx = sx + dx * (-3 - slide), fy = sy + dy * (-3 - slide);

    // Draw organic stick from back to front
    part(() => {
      const steps = 36;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const cx = fx * (1 - u) + bx * u;
        const cy = fy * (1 - u) + by * u;
        // subtle organic wave & natural knot bump
        const wave = Math.sin(u * 9 + knotSeed) * 0.45;
        const k1 = Math.exp(-Math.pow((u - (0.32 + knotSeed * 0.05)) * 12, 2));
        const k2 = Math.exp(-Math.pow((u - (0.68 - knotSeed * 0.04)) * 13, 2));
        const rad = 1.9 + 0.7 * Math.max(k1, k2) + (idx === 2 ? 0.25 : 0);
        for (let r = -3; r <= 3; r++) {
          if (Math.abs(r) > rad) continue;
          const ox = cx + pxn * (r + wave);
          const oy = cy + pyn * (r + wave);
          let sh = 2;
          if (r <= -1.2) sh = 4;
          else if (r <= -0.3) sh = 3;
          else if (r >= 1.2) sh = 0;
          else if (r >= 0.4) sh = 1;
          if (k1 > 0.65 || k2 > 0.65) {
            if (Math.abs(r) < 0.7) sh = 0;
            else if (r < 0) sh = 5;
          } else if (hash(Math.round(ox), Math.round(oy)) === 2 && sh > 0) {
            sh--;
          }
          px(ox, oy, STICK[sh]);
        }
      }
      // Matte snapped top tip face
      for (let rx = -2; rx <= 2; rx++) {
        for (let ry = -1; ry <= 1; ry++) {
          if (rx * rx + ry * ry <= 3.5) {
            const c = (rx === 0 && ry === 0) ? C.c0 : (rx < 0 ? C.c2 : C.c1);
            px(fx + rx, fy + ry, c);
          }
        }
      }
      // Front protruding end tip (viewer side, lower end)
      for (let rx = -2; rx <= 2; rx++) {
        for (let ry = -1; ry <= 1; ry++) {
          if (rx * rx + ry * ry <= 3.5) {
            const c = (rx === 0 && ry === 0) ? C.c0 : (ry < 0 ? C.c4 : C.c1);
            px(bx + rx, by + ry, c);
          }
        }
      }
      // Crisp specular streak on the hero stick
      if (idx === 2) {
        for (let s = 4; s < 30; s += 2) {
          const u = s / 36;
          const cx = fx * (1 - u) + bx * u - pxn * 1.1;
          const cy = fy * (1 - u) + by * u - pyn * 1.1;
          if (s % 6 !== 0) px(cx, cy, C.c5);
        }
      }
    }, C.k);
    void x0; void y0;
  }

  function renderStickInBox(idx, slide, seed) {
    // Upper-right back -> lower-left front sticks lying flat inside box
    const offX = (idx - 2) * 5.8;
    const offY = (idx - 2) * 1.45;
    const tx = 31 + offX - slide * 0.56;
    const ty = 22 + offY + slide * 0.83;
    const bx = 20 + offX - slide * 0.56;
    const by = 45 + offY + slide * 0.83;
    const nx = 0.90, ny = 0.43;

    part(() => {
      const steps = 42;
      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const cx = tx + (bx - tx) * u;
        const cy = ty + (by - ty) * u;
        const sway = Math.sin(u * 8.5 + seed) * 0.35;
        const k1 = Math.exp(-Math.pow((u - (0.30 + (seed % 3) * 0.06)) * 14, 2));
        const k2 = Math.exp(-Math.pow((u - (0.72 - (seed % 2) * 0.05)) * 15, 2));
        const rad = 1.9 + (Math.max(k1, k2) > 0.5 ? 0.65 : 0);
        for (let w = -2.6; w <= 2.6; w += 0.5) {
          if (Math.abs(w) > rad) continue;
          const ox = cx + nx * (w + sway);
          const oy = cy + ny * (w + sway);
          let sh = 2;
          if (w < -1.1) sh = 4;
          else if (w < -0.2) sh = 3;
          else if (w > 1.0) sh = 0;
          else if (w > 0.3) sh = 1;
          if (k1 > 0.6 || k2 > 0.6) {
            if (Math.abs(w) < 0.5) sh = 0;
            else if (w < -0.5) sh = 5;
          } else if (hash(Math.round(ox), Math.round(oy)) === 3 && sh > 0) {
            sh--;
          }
          px(ox, oy, STICK[sh]);
        }
      }
      // Subtle chalky specular highlight dot on knot & upper edge
      const ku = 0.30 + (seed % 3) * 0.06;
      px(tx + (bx - tx) * ku - nx * 1.1, ty + (by - ty) * ku - ny * 1.1, C.c5);
      // Broken oval end face at lower-front tip
      for (let i = -2; i <= 2; i++) {
        for (let j = -1; j <= 1; j++) {
          if (i * i + j * j <= 3.2) {
            px(bx + i, by + j, (i === 0 && j === 0) ? C.c0 : (j < 0 ? C.c3 : C.c1));
          }
        }
      }
      // Upper end face
      for (let i = -2; i <= 2; i++) {
        px(tx + i, ty, i < 0 ? C.c3 : C.c1);
      }
    }, C.k);
  }

  function render(f) {
    main.fill(0);
    // Smooth cycle: 0..10 rest, 10..24 center stick glides out, 24..34 hold, 34..46 glides back
    let sNorm = 0;
    if (f >= 8 && f < 22) sNorm = ease((f - 8) / 14);
    else if (f >= 22 && f < 30) sNorm = 1;
    else if (f >= 30 && f < 44) sNorm = 1 - ease((f - 30) / 14);
    const slide = sNorm * 10.5;
    const lidLift = Math.round(sNorm * 1.5);

    // 1. Hinged back lid slightly popped open upward
    part(() => {
      poly([[15, 22 - lidLift], [26, 11 - lidLift], [57, 17 - lidLift], [48, 28 - lidLift]], paperShade(4));
      // inner lid lip crease
      line(16, 22 - lidLift, 48, 28 - lidLift, C.p2);
      line(26, 12 - lidLift, 56, 18 - lidLift, C.p5);
      // decorative paper seal label (no text, geometric border lines)
      poly([[29, 14 - lidLift], [47, 18 - lidLift], [43, 22 - lidLift], [25, 18 - lidLift]], C.lb1);
      line(29, 14 - lidLift, 47, 18 - lidLift, C.lb0);
      line(25, 18 - lidLift, 43, 22 - lidLift, C.lb0);
      line(30, 16 - lidLift, 43, 19 - lidLift, C.p1);
      line(29, 17 - lidLift, 38, 19 - lidLift, C.p2);
      // tucked kraft side flap
      poly([[57, 17 - lidLift], [58, 25 - lidLift], [48, 28 - lidLift]], paperShade(2));
    }, C.k);

    // 2. Inner box cavity (back tray walls & dark lining)
    part(() => {
      poly([[13, 23], [48, 28], [39, 50], [9, 44]], (x, y) => {
        if (y < 29) return C.in0;
        return hash(x, y) === 1 ? C.in0 : C.in1;
      });
      // left inner wall
      poly([[13, 23], [16, 24], [12, 43], [9, 44]], paperShade(2));
      // right inner wall
      poly([[48, 28], [50, 29], [41, 50], [39, 50]], paperShade(1));
      // corrugated divider lines inside
      for (let i = 0; i < 4; i++) {
        line(21 + i * 5.8, 25 + i * 1.4, 14 + i * 5.8, 43 + i * 1.4, C.in0);
      }
      // back inner bottom strip
      line(16, 24, 47, 29, C.in2);
    }, C.k);

    // 3. Back charcoal dust speckles inside bottom tray
    for (let i = 0; i < 10; i++) {
      px(17 + ((i * 11) % 23), 38 + ((i * 7) % 8), i % 2 ? C.d0 : C.d1);
    }

    // 4. Five slender charcoal sticks (draw back-to-front so center glides cleanly over front lip)
    renderStickInBox(0, 0, 1);
    renderStickInBox(1, 0, 2);
    renderStickInBox(3, 0, 4);
    renderStickInBox(4, 0, 5);

    // 5. Lower front cardboard tray outer side & front lip with curved thumb notch
    part(() => {
      // right outer wall
      poly([[48, 28], [51, 32], [43, 55], [39, 50]], paperShade(2));
      line(49, 30, 41, 51, C.p0);
      // front vertical face (with shallow central cutout notch for stick reveal)
      poly([[9, 44], [39, 50], [43, 55], [10, 49]], paperShade(3));
      // front upper lip bevel
      line(9, 44, 19, 46, C.p5);
      line(29, 48, 39, 50, C.p5);
      // cardboard ply lines along right thickness
      line(44, 54, 51, 33, C.p3);
      line(42, 54, 10, 48, C.p1);
      // left side outer edge
      poly([[9, 44], [10, 49], [13, 28], [13, 23]], paperShade(3));
      // crisp thumb notch band in front face
      poly([[20, 46], [28, 48], [27, 50], [21, 49]], C.in0);
      // subtle red/brown stamp stripe band across front corner
      line(13, 47, 19, 48, C.tr);
      line(31, 51, 38, 52, C.tr);
      line(13, 48, 18, 49, C.tw);
    }, C.k);

    // 6. Hero center stick glides right out over the front thumb notch!
    renderStickInBox(2, slide, 3);

    // 7. Delicate airborne charcoal dust motes drifting off the sliding tip
    if (sNorm > 0.08) {
      const dustPhase = (f % 24) / 24;
      const tipX = 18 - slide * 0.56;
      const tipY = 47 + slide * 0.83;
      const motes = [
        [-4, -2, 0.0], [-7, 2, 0.25], [2, 3, 0.45],
        [-2, 5, 0.65], [-6, -5, 0.8], [4, 0, 0.15]
      ];
      for (const [mx, my, ph] of motes) {
        const u = (dustPhase + ph) % 1;
        if (u > 0.72) continue;
        const dx = Math.round(tipX + mx * (0.4 + u * 0.9) - u * 2.5);
        const dy = Math.round(tipY + my * (0.4 + u * 0.7) + u * 3.5);
        const colD = u < 0.3 ? C.d0 : (u < 0.52 ? C.d1 : C.d2);
        px(dx, dy, colD);
        if (u < 0.25 && (Math.abs(mx) + Math.abs(my)) > 5) px(dx + 1, dy, C.d2);
      }
      // tiny soft matte dust puff smudge on notch edge
      px(21, 49, C.d1);
      px(23, 50, C.d0);
      px(17, 51, C.d2);
    }

    // Remove unused helper warning
    void K; void stickAt;
    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return charcoal_stick_box_16bit;
},
function(){
const library_step_chair_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#261722"),
    o0: col("#4d2914"), o1: col("#6e3d1d"), o2: col("#945628"),
    o3: col("#ba7538"), o4: col("#db9a54"), o5: col("#f2c27e"),
    b0: col("#634514"), b1: col("#9c721f"), b2: col("#d4a434"),
    b3: col("#f7d863"), b4: col("#fff8c4"),
    d0: col("#361c0f"),
    w: col("#fffefd")
  };
  const OAK = [C.o0, C.o1, C.o2, C.o3, C.o4, C.o5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? c(x, y) : c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = bx0 ? by0 - 1 : by0; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function oakGrain(base, vertical) {
    return (x, y) => {
      const g = vertical ? ((x * 3 + Math.floor(y / 5)) & 7) : ((y * 3 + Math.floor(x / 6)) & 7);
      if (g === 0) return OAK[Math.max(0, base - 1)];
      if (g === 7 && base < 5) return OAK[base + 1];
      return OAK[base];
    };
  }

  function rotPt(x, y, cx, cy, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const dx = x - cx, dy = y - cy;
    return [cx + dx * c - dy * s, cy + dx * s + dy * c];
  }

  function ease(t) {
    return t * t * (3 - 2 * t);
  }

  function drawBeam(x0, y0, x1, y1, w, base, vert) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len * w * 0.5, ny = dx / len * w * 0.5;
    poly([[x0 - nx, y0 - ny], [x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny]], oakGrain(base, vert));
  }

  function drawStepBoard(cx, cy, w, dx3d, dy3d, base) {
    // 3D beveled oak plank
    poly([
      [cx, cy],
      [cx + w, cy - 1.5],
      [cx + w + dx3d, cy - 1.5 + dy3d],
      [cx + dx3d, cy + dy3d]
    ], oakGrain(base + 1, false));
    poly([
      [cx, cy],
      [cx + w, cy - 1.5],
      [cx + w, cy + 2],
      [cx, cy + 3.5]
    ], oakGrain(base, false));
    line(cx + 1, cy, cx + w - 1, cy - 1.5, C.o5);
  }

  function render(f) {
    main.fill(0);
    // Gentle folding cycle: tilts forward smoothly to reveal 3 hidden oak steps
    let open = 0;
    if (f >= 4 && f < 20) open = ease((f - 4) / 16);
    else if (f >= 20 && f < 30) open = 1;
    else if (f >= 30 && f < 46) open = 1 - ease((f - 30) / 16);
    const tilt = open * 0.38; // ~22 deg forward tilt revealing step structure

    // Pivot hinge at seat midpoint front-edge corner
    const pivX = 33, pivY = 36;

    // 1. Back-right rear support leg (behind)
    part(() => {
      drawBeam(44, 34, 48, 56, 3.8, 1, true);
      // rear horizontal brace
      drawBeam(28, 48, 46, 48, 2.8, 1, false);
    });

    // 2. Three folding step treads peeking clearly inside when backrest tilts forward!
    part(() => {
      // Rear ladder side rail visible inside chair frame
      const stTop = rotPt(38, 18, pivX, pivY, tilt);
      const stBot = rotPt(45, 52, pivX, pivY, tilt);
      drawBeam(stTop[0], stTop[1], stBot[0], stBot[1], 3.0, 1, true);

      // Show 3 crisp oak steps smoothly emerging as backrest opens
      const peek = 0.25 + open * 0.75;
      const s3x = 29 + peek * 3.0, s3y = 24 + open * 1.0;
      const s2x = 27 + peek * 2.5, s2y = 33 + open * 1.0;
      const s1x = 25 + peek * 2.0, s1y = 43 + open * 0.5;
      drawStepBoard(s3x, s3y, 12, 7.5, -2.5, 2);
      drawStepBoard(s2x, s2y, 13, 8, -2.5, 2);
      drawStepBoard(s1x, s1y, 14, 8.5, -2.5, 2);
      px(s3x + 2, s3y + 2, C.d0);
      px(s2x + 2, s2y + 2, C.d0);
      px(s1x + 2, s1y + 2, C.d0);
    });

    // 3. Fixed front-left chair base & seat half (stays planted firmly)
    part(() => {
      // Far front leg
      drawBeam(21, 35, 19, 56, 3.8, 1, true);
      // Lower side stretcher
      drawBeam(19, 50, 32, 51, 2.6, 2, false);
      // Main seat plank (3/4 perspective bevel)
      poly([[15, 34], [33, 37], [46, 33], [29, 30]], oakGrain(4, false));
      poly([[15, 34], [33, 37], [33, 41], [15, 38]], oakGrain(3, false));
      poly([[33, 37], [46, 33], [46, 37], [33, 41]], oakGrain(1, false));
      line(16, 34, 33, 37, C.o5);
      line(33, 37, 45, 33, C.o4);
      // Near front-left leg
      drawBeam(17, 36, 15, 59, 4.0, 3, true);
      line(16, 37, 14, 58, C.o4);
      // Front-right corner leg under seat
      drawBeam(33, 39, 32, 60, 4.0, 2, true);
      line(32, 40, 31, 59, C.o4);
      // Front stretcher bar
      drawBeam(16, 51, 32, 52, 2.8, 2, false);
      px(17, 51, C.d0);
      px(31, 52, C.d0);
    });

    // 4. Hinged tall oak backrest tilting forward around the brass pivot!
    part(() => {
      const rp = (x, y) => rotPt(x, y, pivX, pivY, tilt);
      // Rear tall stile (far side)
      const b0 = rp(43, 12), b1 = rp(45, 34);
      drawBeam(b0[0], b0[1], b1[0], b1[1], 3.6, 2, true);
      // Three tidy vertical backrest slats inside frame
      for (const sx of [29, 34, 39]) {
        const sTop = rp(sx, 14), sBot = rp(sx + 0.5, 30);
        drawBeam(sTop[0], sTop[1], sBot[0], sBot[1], 2.4, 3, true);
      }
      // Graceful curved top crest rail
      poly([rp(21, 9), rp(45, 11), rp(45, 16), rp(20, 14)], oakGrain(4, false));
      const cA = rp(22, 9.5), cB = rp(44, 11.5);
      line(cA[0], cA[1], cB[0], cB[1], C.o5);
      // Lower backrest rail cleanly above seat hinge
      poly([rp(22, 28), rp(45, 30), rp(45, 33), rp(22, 31)], oakGrain(3, false));
      // Near front tall stile (left edge of tilting backrest)
      const f0 = rp(22, 10), f1 = rp(26, 35);
      drawBeam(f0[0], f0[1], f1[0], f1[1], 4.0, 3, true);
      const h0 = rp(21, 11), h1 = rp(25, 34);
      line(h0[0], h0[1], h1[0], h1[1], C.o5);
      // Mortise dowel pegs along top crest
      const p1 = rp(23, 12), p2 = rp(43, 14);
      px(p1[0], p1[1], C.d0);
      px(p2[0], p2[1], C.d0);
    });

    // 5. Gleaming central brass folding hinge & side rivets
    part(() => {
      poly([[pivX - 2, pivY - 3], [pivX + 3, pivY - 2], [pivX + 2, pivY + 3], [pivX - 3, pivY + 2]], C.b1);
      line(pivX - 2, pivY - 2, pivX + 2, pivY - 1, C.b2);
      px(pivX, pivY, C.b3);
      px(pivX - 1, pivY - 1, C.b4);
      px(pivX - 2, pivY + 1, C.b0);
      px(pivX + 1, pivY + 2, C.b0);
      // tiny secondary brass catch pin near seat corner
      px(45, 34, C.b2);
      px(45, 33, C.b3);
    });

    // 6. Twinkle sparkle when fully tilted open revealing the steps
    if (f >= 18 && f <= 26) {
      const r = [0, 1, 2, 3, 3, 2, 1, 0, 0][f - 18];
      if (r > 0) {
        const sx = 37, sy = 25;
        px(sx, sy, C.w);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.b3 : C.w;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return library_step_chair_16bit;
},
function(){
const film_splicer_cutter_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#231826"),
    s0: col("#2d3445"), s1: col("#475269"), s2: col("#6c7a94"),
    s3: col("#94a4bd"), s4: col("#becbe0"), s5: col("#e6eef8"),
    w: col("#ffffff"),
    b0: col("#785514"), b1: col("#b88622"), b2: col("#ebd062"),
    r0: col("#591220"), r1: col("#992131"), r2: col("#d43a44"), r3: col("#f77272"),
    f0: col("#2e150b"), f1: col("#592b16"), f2: col("#854524"), f3: col("#b56738"),
    fa: col("#d99a5b"), ft: col("#f2e4bd"),
    rb: col("#32293b")
  };
  const METAL = [C.s0, C.s1, C.s2, C.s3, C.s4, C.s5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        px(x + i, y + j, fn ? c(x + i, y + j) : c);
      }
    }
  }

  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? c(x, y) : c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ease(t) {
    return t * t * (3 - 2 * t);
  }

  function drawFilmHalf(xStart, xEnd) {
    if (xEnd <= xStart) return;
    const yTop = 36, yBot = 45;
    rect(xStart, yTop, xEnd - xStart, yBot - yTop, (x, y) => {
      if (y === yTop || y === yBot - 1) return C.f0;
      if (y === yTop + 1 || y === yBot - 2) {
        // sprocket holes every 4px
        return ((x - xStart) % 4 === 1) ? C.s2 : C.f1;
      }
      // amber celluloid film frames separated by dark bar lines
      const mod = (x - xStart) % 7;
      if (mod === 0) return C.f1;
      if (y === yTop + 3) return C.f3;
      return (y === yTop + 4 && mod >= 2 && mod <= 4) ? C.fa : C.f2;
    });
  }

  function drawClampArm(hingeX, dir, angle) {
    // dir = -1 (left arm extends right toward center), +1 (right arm extends left)
    // angle = 0 (closed flat), 1 (raised ~42 deg)
    const rad = angle * 0.72 * dir;
    const c = Math.cos(rad), s = Math.sin(rad);
    const pt = (lx, ly) => [hingeX + lx * c - ly * s, 32 + lx * s + ly * c];
    const len = 17 * (-dir); // reaches toward center x=34

    part(() => {
      // Hinge bracket post
      poly([pt(0, -2), pt(-3 * dir, -2), pt(-3 * dir, 5), pt(0, 5)], C.s1);
      // Tapered silver metal clamping arm plate
      poly([pt(-2 * dir, -3), pt(len, -1), pt(len, 4), pt(-2 * dir, 3)], (x, y) => {
        const sh = ((x + y) & 1) === 0 ? 3 : 2;
        if (y < 29) return METAL[4];
        return METAL[sh];
      });
      const h0 = pt(-1 * dir, -2), h1 = pt(len - 1 * (-dir), 0);
      line(h0[0], h0[1], h1[0], h1[1], C.s5);
      // Rounded red bakelite thumb knob near the inner end
      const kn = pt(len * 0.65, -4);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 7) {
            const cK = (dx < 0 && dy < 0) ? C.r3 : (dy < 1 ? C.r2 : (dy > 1 ? C.r0 : C.r1));
            px(kn[0] + dx, kn[1] + dy, cK);
          }
        }
      }
      // Brass pivot pin
      px(hingeX - dir, 33, C.b2);
      px(hingeX - dir, 34, C.b0);
    });
  }

  function render(f) {
    main.fill(0);
    // Timeline: 0..8 arms open + film halves separated
    // 8..18 film slides together
    // 18..26 arms snap down ("patan!")
    // 26..32 center blade drops down & cuts/joins
    // 32..38 gleaming splice shine across seam
    // 38..48 arms lift back smoothly
    let armOpen = 1, gap = 3, bladeY = 0;
    if (f < 8) {
      armOpen = 1; gap = 3;
    } else if (f < 17) {
      const t = ease((f - 8) / 9);
      gap = Math.round(3 * (1 - t));
      armOpen = 1;
    } else if (f < 25) {
      gap = 0;
      armOpen = 1 - ease((f - 17) / 8);
    } else if (f < 32) {
      gap = 0;
      armOpen = 0;
      bladeY = Math.sin((f - 25) / 7 * Math.PI) * 5;
    } else if (f < 39) {
      gap = 0;
      armOpen = 0;
    } else {
      const t = ease((f - 39) / 9);
      armOpen = t;
      gap = Math.round(3 * t);
    }

    // 1. Sturdy heavy cast-metal baseplate (3/4 perspective bevel)
    part(() => {
      // Dark rubber corner feet
      rect(11, 53, 6, 3, C.rb);
      rect(51, 53, 6, 3, C.rb);
      // Top beveled steel deck
      poly([[9, 32], [59, 32], [61, 47], [7, 47]], (x, y) => {
        if (y === 32 || y === 33) return C.s5;
        if (y >= 35 && y <= 44) return C.s2;
        return ((x + y * 2) & 3) === 0 ? C.s4 : C.s3;
      });
      // Vertical steel front apron wall
      poly([[7, 47], [61, 47], [60, 54], [8, 54]], (x, y) => {
        if (y === 47) return C.s4;
        if (y >= 52) return C.s0;
        return (x > 12 && x < 55 && y === 50) ? C.s2 : C.s1;
      });
      // Subtle engraved guide tick marks on front rim
      for (let tx = 14; tx <= 54; tx += 5) {
        px(tx, 49, C.s4);
        px(tx, 50, C.s0);
      }
      // Corner hex screws
      px(11, 34, C.s0); px(12, 34, C.s5);
      px(56, 34, C.s0); px(57, 34, C.s5);
      // Recessed film channel groove across middle
      rect(8, 35, 52, 11, C.s1);
      line(9, 35, 59, 35, C.s0);
      line(9, 45, 59, 45, C.s4);
    });

    // 2. Central cutter guide tower & small sliding guillotine blade
    part(() => {
      // Rear guide block housing
      rect(30, 17, 8, 17, (x, y) => {
        if (x === 30) return C.s4;
        if (x >= 36) return C.s0;
        return y < 22 ? C.s3 : C.s2;
      });
      line(31, 17, 36, 17, C.s5);
      // Center vertical guide slot
      rect(33, 21, 2, 12, C.s0);
      // Tiny spring coils at top of guide
      for (let sy = 14; sy < 18; sy += 2) {
        line(32, sy, 36, sy, C.s4);
        line(32, sy + 1, 36, sy + 1, C.s1);
      }
      // Small sharp metal blade descending smoothly!
      const by = Math.round(25 + bladeY);
      rect(31, by, 6, 8, (x, y) => (y === by + 7 ? C.w : (x < 34 ? C.s5 : C.s3)));
      px(34, by + 7, C.s5);
    });

    // 3. Sepia-brown movie film strips gliding together across the steel deck
    part(() => {
      drawFilmHalf(8, 34 - gap);
      drawFilmHalf(34 + gap, 60);
    }, C.f0);

    // 4. Brass registration alignment pins protruding cleanly through sprocket holes
    for (const ax of [15, 23, 45, 53]) {
      px(ax, 37, C.b2);
      px(ax, 38, C.b0);
      px(ax, 43, C.b2);
      px(ax, 44, C.b0);
    }

    // 5. Left and right hinged clamp arms snapping down over the film!
    drawClampArm(15, -1, armOpen);
    drawClampArm(53, 1, armOpen);

    // 6. Crisp splice join flash / tape sheen when film halves meet cleanly
    if (gap === 0 && f >= 25 && f <= 37) {
      line(34, 36, 34, 44, f % 2 === 0 ? C.ft : C.fa);
      if (f >= 31 && f <= 36) {
        const r = [1, 2, 3, 2, 1, 0][f - 31];
        const sx = 34, sy = 40;
        if (r > 0) {
          px(sx, sy, C.w);
          for (let k = 1; k <= r; k++) {
            const c = k === r ? C.b2 : C.w;
            px(sx - k, sy, c); px(sx + k, sy, c);
            px(sx, sy - k, c); px(sx, sy + k, c);
          }
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return film_splicer_cutter_16bit;
},
function(){
const venturi_tube_flow_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#1f2438"),
    g0: col("#4d758f"), g1: col("#7faec9"), g2: col("#b8e0f5"), g3: col("#e6f7ff"),
    w: col("#ffffff"),
    w0: col("#10417a"), w1: col("#1c6ab8"), w2: col("#349be3"),
    w3: col("#6bc8fa"), w4: col("#b8ecff"),
    m0: col("#30384a"), m1: col("#53607a"), m2: col("#8293b0"), m3: col("#bccae0"),
    b0: col("#6e4e18"), b1: col("#b08124"), b2: col("#e6be4c")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
    }
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Smooth horizontal Venturi half-height profile at column x (8..61)
  function tubeHalf(x) {
    const d = Math.abs(x - 35);
    if (d >= 16) return 8.0;
    const t = d / 16; // 0 at center throat, 1 at wide section
    const s = t * t * (3 - 2 * t);
    return 4.2 + 3.8 * s;
  }

  function render(f) {
    main.fill(0);
    const cy = 46;
    const ph = f / 48 * Math.PI * 2;
    const flowPulse = 0.65 + 0.35 * Math.sin(ph); // smooth flow speed variation

    // 1. Sturdy dark lab clamp stands holding left & right ends
    part(() => {
      for (const sx of [12, 58]) {
        rect(sx - 2, 52, 4, 7, (x) => (x < sx ? C.m2 : C.m1));
        rect(sx - 5, 58, 10, 3, (x, y) => (y === 58 ? C.m2 : C.m0));
        // clamp collar around tube lip
        rect(sx - 2, 37, 4, 18, C.b0);
        rect(sx - 1, 37, 2, 18, C.b1);
        px(sx, 38, C.b2);
      }
    });

    // 2. Three slender vertical manometer glass standpipes (left, center throat, right)
    const pipes = [
      { x: 18, lvl: 19 - Math.round(flowPulse * 2), top: 10 },
      { x: 35, lvl: 31 + Math.round(flowPulse * 4), top: 10 },
      { x: 52, lvl: 22 - Math.round(flowPulse * 1.5), top: 10 }
    ];

    part(() => {
      for (const p of pipes) {
        const yBot = Math.round(cy - tubeHalf(p.x)) + 1;
        // outer flared glass rim lip at top
        rect(p.x - 4, p.top, 8, 2, C.g2);
        px(p.x - 3, p.top, C.w);
        // transparent tube interior wall
        rect(p.x - 3, p.top + 2, 6, yBot - p.top - 1, (x) => {
          if (x === p.x - 3) return C.g2;
          if (x === p.x + 2) return C.g1;
          return C.g3;
        });
        // bobbing azure water column
        const bob = Math.round(Math.sin(ph * 2 + p.x * 0.25) * 0.9);
        const ly = p.lvl + bob;
        rect(p.x - 2, ly, 4, yBot - ly + 1, (x, y) => {
          if (y === ly) return C.w4;
          if (y === ly + 1) return C.w3;
          return x === p.x - 2 ? C.w2 : (x === p.x + 1 ? C.w0 : C.w1);
        });
        // curved bright glass specular stripe running down left inner side
        for (let y = p.top + 3; y < yBot; y++) {
          if (y % 4 !== 0) px(p.x - 2, y, C.w);
        }
        // tiny graduation etched ticks along right side
        for (let y = p.top + 5; y < yBot - 2; y += 4) {
          px(p.x + 2, y, C.g0);
        }
      }
    });

    // 3. Horizontal transparent glass Venturi tube & flowing azure water!
    part(() => {
      // Flanged glass end caps
      rect(6, cy - 10, 3, 20, C.g2);
      px(7, cy - 9, C.w);
      rect(61, cy - 10, 3, 20, C.g2);
      px(62, cy - 9, C.w);

      for (let x = 9; x <= 60; x++) {
        const hh = tubeHalf(x);
        const y0 = Math.round(cy - hh);
        const y1 = Math.round(cy + hh);
        // top & bottom glass walls
        px(x, y0, C.g2);
        px(x, y0 + 1, C.g3);
        px(x, y1 - 1, C.g1);
        px(x, y1, C.g0);

        // vibrant blue flowing water inside
        for (let y = y0 + 2; y <= y1 - 2; y++) {
          const u = (y - (y0 + 2)) / Math.max(1, (y1 - y0 - 4));
          let wc = C.w1;
          if (u < 0.22) wc = C.w3;
          else if (u < 0.55) wc = C.w2;
          else if (u > 0.85) wc = C.w0;
          // flowing directional current streaks faster in narrow throat!
          const stretch = Math.abs(x - 35) < 12 ? 0.4 : 0.9;
          const streak = Math.floor((x * stretch - f * 2.2) + y * 0.5) & 7;
          if (streak === 0 && u > 0.2 && u < 0.7) wc = C.w3;
          px(x, y, wc);
        }
        // top glass shine strip
        if (x % 5 !== 0) px(x, y0 + 1, C.w);
      }

      // Open pipe junction tops connecting manometers seamlessly into flow
      for (const p of pipes) {
        const yJ = Math.round(cy - tubeHalf(p.x));
        rect(p.x - 2, yJ - 1, 4, 3, C.w2);
        px(p.x - 2, yJ, C.w3);
      }
    });

    // 4. Crisp rushing air/water bubbles accelerating through the narrow throat!
    const bubbles = [
      { off: 0, row: -0.35, r: 1 },
      { off: 12, row: 0.25, r: 0 },
      { off: 24, row: -0.1, r: 1 },
      { off: 36, row: 0.3, r: 0 },
      { off: 44, row: -0.25, r: 1 },
      { off: 8, row: 0.05, r: 0 },
      { off: 30, row: -0.3, r: 0 }
    ];
    for (const b of bubbles) {
      // nonlinear warp: faster transit across narrow throat center x=35
      const raw = ((f * 1.4 + b.off) % 48) / 48; // 0..1
      const x = 10 + raw * 50;
      const hh = Math.max(2, tubeHalf(x) - 2.5);
      const y = cy + b.row * hh;
      const bx = Math.round(x), by = Math.round(y);
      px(bx, by, C.w);
      if (Math.abs(x - 35) < 10) {
        // elongated fast bubble inside narrow throat!
        px(bx - 1, by, C.w4);
        px(bx + 1, by, C.w4);
      } else if (b.r === 1) {
        px(bx + 1, by, C.w4);
        px(bx, by + 1, C.w3);
      }
    }

    // 5. Little rising bubble inside central manometer tube!
    const mb = (f * 0.6) % 14;
    if (mb < 10) {
      px(35 + (mb > 5 ? 1 : 0), Math.round(41 - mb), C.w4);
    }

    // 6. Subtle left inlet chevron ripple showing flow direction
    const inWave = f % 12;
    if (inWave < 6) {
      px(8, cy - 1, C.w4);
      px(8, cy, C.w);
      px(8, cy + 1, C.w4);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return venturi_tube_flow_16bit;
},
function(){
const public_book_drop_chute_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function col(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const C = {
    k: col("#1c1526"),
    b0: col("#0e1f3d"), b1: col("#183669"), b2: col("#245299"),
    b3: col("#3973bf"), b4: col("#619ee0"), b5: col("#9fd0fa"),
    r0: col("#591220"), r1: col("#8f1c2d"), r2: col("#c9303c"),
    r3: col("#eb5c58"), r4: col("#ff9e8c"),
    s0: col("#424b5c"), s1: col("#727f96"), s2: col("#a5b2c7"),
    s3: col("#dbe4f0"), w: col("#ffffff"),
    cav: col("#141221"),
    k0: col("#164085"), k1: col("#286bc7"), k2: col("#59a3eb"),
    pg: col("#f2e7cc"), pg0: col("#c9bc9d"),
    gd: col("#e6bd4e"), gd0: col("#a67b1f")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function rect(x, y, w, h, c) {
    const fn = typeof c === "function";
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, fn ? c(x + i, y + j) : c);
    }
  }

  function poly(pts, c) {
    let lo = 999, hi = -999;
    for (const q of pts) {
      if (q[1] < lo) lo = q[1];
      if (q[1] > hi) hi = q[1];
    }
    const fn = typeof c === "function";
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, fn ? c(x, y) : c);
        }
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function part(fn, edge = C.k) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ease(t) {
    return t * t * (3 - 2 * t);
  }

  function drawOpenBookIcon(cx, cy) {
    // Purely pictorial open-book emblem (NO text/letters!)
    rect(cx - 5, cy - 3, 11, 7, C.b0);
    poly([[cx - 4, cy - 2], [cx, cy - 1], [cx, cy + 3], [cx - 4, cy + 2]], C.pg);
    poly([[cx + 4, cy - 2], [cx, cy - 1], [cx, cy + 3], [cx + 4, cy + 2]], C.pg0);
    line(cx, cy - 1, cx, cy + 3, C.gd0);
    px(cx - 2, cy, C.b1);
    px(cx + 2, cy, C.b1);
  }

  function render(f) {
    main.fill(0);
    // Timeline: 0..6 book hovers in front of red chute
    // 6..18 silver flap lifts open as blue book slides smoothly inside
    // 18..28 book slips completely in, flap snaps back down & rebounds
    // 28..40 calm idle box with steel glint
    // 40..48 next book smoothly emerges ready at front-left edge
    let flap = 0, bookU = -1;
    if (f < 22) {
      bookU = f / 22; // 0 (hovering outside left) -> 1 (slipped deep inside)
      if (f >= 4 && f < 11) flap = ease((f - 4) / 7);
      else if (f >= 11 && f < 19) flap = 1;
      else if (f >= 19) flap = 1 - ease((f - 19) / 3);
    } else if (f < 27) {
      // slight rebound flutter after flap shuts
      flap = Math.sin((f - 22) / 5 * Math.PI) * 0.14;
    } else if (f >= 40) {
      bookU = -0.35 + (f - 40) / 8 * 0.35;
    }

    // 1. Sturdy deep-blue steel return cabinet body (3/4 view)
    part(() => {
      // Heavy steel base plinth flange
      poly([[15, 57], [46, 59], [56, 54], [25, 52]], C.s1);
      poly([[15, 57], [46, 59], [46, 61], [15, 59]], C.s0);
      poly([[46, 59], [56, 54], [56, 56], [46, 61]], C.k);
      px(19, 58, C.s2); px(42, 60, C.s2);

      // Right shaded side panel
      poly([[45, 22], [54, 18], [54, 54], [45, 58]], (x, y) => {
        if (x === 45) return C.b0;
        return (y < 28) ? C.b2 : (y > 49 ? C.b0 : C.b1);
      });
      // Front deep-blue main face
      poly([[17, 20], [45, 22], [45, 58], [17, 56]], (x, y) => {
        if (x <= 19) return C.b4;
        if (x <= 22 && y < 44) return C.b3;
        if (y >= 53) return C.b1;
        return C.b2;
      });
      // Curved rounded metal top dome
      poly([[17, 20], [20, 12], [28, 9], [45, 11], [54, 18], [45, 22]], (x, y) => {
        if (y <= 12) return C.b5;
        if (y <= 16) return C.b4;
        return x > 42 ? C.b1 : C.b3;
      });
      // Specular metallic sheen strip down curved shoulder
      line(19, 14, 29, 10, C.b5);
      line(20, 19, 44, 21, C.b4);
      // Recessed cabinet door panel seam
      rect(21, 37, 20, 16, C.b1);
      rect(22, 38, 18, 14, C.b2);
      line(22, 38, 39, 38, C.b3);
      // Door handle latch & small key circle
      rect(36, 44, 2, 4, C.s2);
      px(36, 44, C.s3);
      px(37, 46, C.s0);
      // Rivets along base & top seam
      for (const rx of [19, 25, 31, 37, 43]) {
        px(rx, 54, C.b4);
        px(rx, 55, C.b0);
      }
      // Small purely visual book icon badge (NO text!)
      drawOpenBookIcon(31, 45);
    });

    // 2. Angled vibrant red book-drop chute hood projecting front-left
    part(() => {
      // Shaded red hood right flange
      poly([[37, 24], [43, 21], [43, 35], [37, 36]], C.r1);
      // Slanted red hood roof
      poly([[12, 22], [22, 13], [43, 21], [37, 24]], (x, y) => (y < 16 ? C.r4 : C.r3));
      // Red front surround frame
      poly([[12, 22], [37, 24], [37, 36], [12, 34]], (x, y) => {
        if (y === 22) return C.r4;
        if (y >= 34) return C.r0;
        return x < 16 ? C.r3 : C.r2;
      });
      // Deep dark chute opening cavity
      poly([[15, 24], [34, 26], [34, 33], [15, 31]], C.cav);
      // Metallic inner lip ledge
      line(15, 31, 34, 33, C.s1);
      line(15, 32, 34, 34, C.r0);
    });

    // 3. Silver deposit flap swinging upward/inward when book enters!
    const fyBot = Math.round(31 - flap * 5.2);
    const fxOff = Math.round(flap * 2.5);
    part(() => {
      poly([
        [16, 25],
        [33, 26],
        [33 + fxOff, fyBot + 1],
        [16 + fxOff, fyBot]
      ], (x, y) => {
        if (y === 25 || y === 26) return C.s3;
        if (y === fyBot) return C.s0;
        return (x > 20 && x < 26) ? C.s3 : C.s2;
      });
      // subtle horizontal grip ridge bar on silver flap
      line(19 + Math.round(fxOff * 0.6), Math.max(26, fyBot - 1), 30 + Math.round(fxOff * 0.6), Math.max(27, fyBot), C.s1);
      // tiny top hinge pins
      px(17, 25, C.gd); px(32, 26, C.gd);
    }, C.k);

    // 4. Cerulean blue hardcover book smoothly sliding INTO the dark chute slot!
    if (bookU >= -0.35 && bookU <= 0.92) {
      // Clip right edge cleanly inside the chute mouth opening so it gets swallowed!
      const clipX = 29;
      const cx = 11 + bookU * 16;
      const cy = 33 - bookU * 5.8;
      const visRatio = Math.min(1, Math.max(0, (clipX - (cx - 5)) / 10));
      if (visRatio > 0.05) {
        part(() => {
          const bk = [
            [cx - 4, cy + 2],
            [cx + 6, cy - 3],
            [cx + 12, cy + 2],
            [cx + 2, cy + 7]
          ];
          poly(bk, (x, y) => {
            if (x > clipX - Math.round(Math.max(0, bookU - 0.35) * 6)) return 0;
            // cream page block along right/bottom edge
            if (y >= cy + 5 || (x > cx + 7 && y > cy)) return C.pg;
            return y < cy ? C.k2 : (x < cx ? C.k0 : C.k1);
          });
          // white spine ribbon hint on outer cover
          const sx = Math.round(cx + 1), sy = Math.round(cy + 1);
          if (sx < clipX - 2) {
            px(sx, sy, C.pg);
            px(sx + 1, sy - 1, C.gd);
          }
        }, C.k);
      }
    }

    // 5. Crisp metal sheen twinkle on the rounded blue hood after flap closes
    if (f >= 28 && f <= 35) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][f - 28];
      if (r > 0) {
        const sx = 24, sy = 14;
        px(sx, sy, C.w);
        for (let k = 1; k <= r; k++) {
          const c = k === r ? C.b5 : C.w;
          px(sx - k, sy, c); px(sx + k, sy, c);
          px(sx, sy - k, c); px(sx, sy + k, c);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return public_book_drop_chute_16bit;
}
]);
