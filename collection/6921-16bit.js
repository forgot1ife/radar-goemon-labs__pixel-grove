window.pixelBatch("6921-16bit",[
function(){
const wooden_spoke_shave_16bit = (() => {
  // 曲面を削る両手持ちの南京かんな 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb("#251728");
  const RED = ["#591422", "#8f1e30", "#cc3342", "#ee5c58", "#ff9b87"].map(rgb);
  const IRON = ["#252e40", "#3a4861", "#546885", "#7e95b3", "#b8cce0"].map(rgb);
  const STEEL = ["#4f5f78", "#7d92ad", "#b4c7de", "#e4effa", "#fffefd"].map(rgb);
  const BRASS = ["#6b3c0e", "#a86918", "#e0a232", "#ffd466", "#fff4b8"].map(rgb);
  const CURL = ["#a37c52", "#cfb082", "#ebd5ad", "#fff7e3"].map(rgb);
  const OAK = ["#4d2b18", "#734226", "#9c5f38", "#c4844f", "#e3ad76"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 1), y0 = Math.max(3, by0 - 1);
    const x1 = Math.min(N - 4, bx1 + 1), y1 = Math.min(N - 4, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d));
        const l = 0.25 + 0.75 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
        px(x, y, typeof ramp === "number" ? ramp : pick(ramp, l));
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }

  function drawWing(side, ox, oy) {
    part(() => {
      for (let t = 0; t <= 1; t += 0.025) {
        const x = ox + side * (9 + t * 14.5);
        const y = oy + 0.5 - Math.sin(t * Math.PI * 0.85) * 3.8 + t * t * 3.2;
        const ry = 2.8 + Math.sin(t * Math.PI * 0.9) * 1.5 + (t > 0.7 ? (t - 0.7) * 2.0 : 0);
        const rx = 3.0 + t * 0.6;
        for (let j = -Math.ceil(ry); j <= Math.ceil(ry); j++) {
          for (let i = -Math.ceil(rx); i <= Math.ceil(rx); i++) {
            const u = i / rx, v = j / ry;
            if (u * u + v * v > 1) continue;
            const nz = Math.sqrt(Math.max(0, 1 - u * u - v * v));
            let l = 0.22 + 0.8 * Math.max(0, -0.3 * u - 0.68 * v + 0.66 * nz);
            if (side > 0) l -= 0.08;
            if (Math.abs((j + Math.round(t * 2)) % 3) === 0 && v > -0.3 && v < 0.7) l -= 0.14;
            px(x + i, y + j, pick(RED, l));
          }
        }
      }
      for (let i = 0; i < 10; i++) {
        const t = 0.15 + i * 0.065;
        const x = ox + side * (9 + t * 14.5);
        const y = oy - 2.0 - Math.sin(t * Math.PI * 0.85) * 3.6 + t * t * 3.0;
        px(x, y, RED[4]);
      }
    });
  }

  function drawShavingRibbon(ox, oy, f) {
    // Crisp open-loop curling wood shaving ribbon spiraling gracefully out of the blade mouth!
    part(() => {
      const sway = Math.sin(f / 48 * Math.PI * 2) * 2.2;
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps; // 0 mouth -> 1 curled airy tip
        const ang = -Math.PI * 0.45 + u * Math.PI * 2.65;
        const rad = 2.0 + u * 6.5;
        const cx = ox + 1 + sway * u * 0.8 + Math.cos(ang) * rad * 1.15;
        const cy = oy - 13 - u * 7.5 + Math.sin(ang) * rad * 0.58;
        const w = 1.6 - u * 0.55;
        const c = Math.sin(ang) < 0 ? CURL[3] : Math.sin(ang) < 0.45 ? CURL[2] : CURL[1];
        for (let dy = -Math.ceil(w); dy <= Math.ceil(w); dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx * dx + dy * dy <= w * w + 0.15) {
              px(cx + dx, cy + dy, dy > 0 ? CURL[0] : c);
            }
          }
        }
      }
    }, rgb("#573e28"));
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    main.fill(0);

    // Compact curved oak workpiece plank beneath the spokeshave (fits inside occ 82%!)
    part(() => {
      for (let x = 11; x <= 56; x++) {
        const u = (x - 34) / 23;
        const top = 47 + u * u * 4.5;
        const bot = top + 6.5;
        for (let y = Math.floor(top); y <= Math.ceil(bot); y++) {
          const v = (y - top) / (bot - top);
          let l = 0.92 - v * 0.68 - Math.abs(u) * 0.14;
          if ((y + Math.round(Math.sin(x * 0.2) * 1.2)) % 3 === 0) l -= 0.12;
          if (v < 0.18) l += 0.18;
          px(x, y, pick(OAK, l));
        }
      }
    });

    const pull = Math.sin(t);
    const ox = Math.round(34 + pull * 2.5);
    const oy = Math.round(39 + (pull * pull) * 1.0);

    for (let x = ox - 10; x <= ox + 10; x++) px(x, oy + 6, rgb("#2e1810"));

    drawWing(-1, ox, oy);
    drawWing(1, ox, oy);

    // Central cast-iron body
    part(() => {
      poly([
        [ox - 10, oy - 3], [ox - 7, oy - 7], [ox + 7, oy - 7], [ox + 10, oy - 3],
        [ox + 9, oy + 5], [ox - 9, oy + 5]
      ], (x, y) => {
        const u = (x - ox) / 10, v = (y - (oy - 7)) / 12;
        return pick(IRON, 0.85 - v * 0.55 - u * 0.18);
      });
      for (let x = ox - 5; x <= ox + 5; x++) px(x, oy + 4, IRON[0]);
      for (let x = ox - 6; x <= ox + 6; x++) px(x, oy - 6, IRON[4]);
    });

    // Angled steel blade & brass cap screw
    part(() => {
      poly([
        [ox - 6, oy - 12], [ox + 6, oy - 12], [ox + 5, oy + 3], [ox - 5, oy + 3]
      ], (x, y) => {
        const u = (x - ox) / 6, v = (y - (oy - 12)) / 15;
        const sheen = Math.abs(u + v * 0.5 - 0.15) < 0.28 ? 0.28 : 0;
        return pick(STEEL, 0.72 - v * 0.35 - u * 0.2 + sheen);
      });
      for (let x = ox - 5; x <= ox + 5; x++) px(x, oy - 11, STEEL[4]);
      ell(ox, oy - 4, 2.5, 2.2, BRASS);
      px(ox - 1, oy - 5, BRASS[4]);
      px(ox - 1, oy - 4, BRASS[0]); px(ox, oy - 4, BRASS[0]); px(ox + 1, oy - 4, BRASS[0]);
    });

    for (const s of [-1, 1]) {
      part(() => {
        const sx = ox + s * 7, sy = oy - 9;
        for (let y = sy - 2; y <= sy + 2; y++) {
          for (let x = sx - 2; x <= sx + 2; x++) {
            px(x, y, pick(BRASS, 0.8 - (y - sy) * 0.16 - (x - sx) * 0.12));
          }
        }
        px(sx - 1, sy - 2, BRASS[4]);
      });
    }

    drawShavingRibbon(ox, oy, f);

    // Floating tiny ivory wood flake chips rising upward
    const p1 = (f / 24) % 1;
    const fx = ox - 10 - Math.sin(p1 * Math.PI) * 3;
    const fy = oy - 14 - p1 * 10;
    if (p1 < 0.85) {
      part(() => { px(fx, fy, CURL[3]); px(fx + 1, fy, CURL[2]); }, rgb("#573e28"));
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_spoke_shave_16bit;
},
function(){
const street_umbrella_share_box_16bit = (() => {
  // 街角の貸し傘シェアボックス 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb("#251728");
  const BLUE = ["#152e5c", "#1f4c94", "#3276cf", "#5da6f2", "#a8d8ff"].map(rgb);
  const SLATE = ["#1c273b", "#2a3b54", "#3d5475", "#5a769c"].map(rgb);
  const GREEN = ["#0e4a29", "#1a8c4a", "#40d473", "#a8ffc2", "#fffefd"].map(rgb);
  const WOOD = ["#4f2b16", "#7d4524", "#ad6738", "#dc9458"].map(rgb);
  const METAL = ["#4a586e", "#788ba3", "#b0c3d9", "#e6f0fa"].map(rgb);
  const UMB = [
    ["#6e1628", "#b3243e", "#e84a5f", "#ff8e99"].map(rgb),
    ["#6b2e80", "#9c47b8", "#c973e6", "#f0b8ff"].map(rgb),
    ["#8c520d", "#d48a15", "#f5c438", "#fff099"].map(rgb),
    ["#0e574e", "#198f7e", "#3cc4ad", "#99f0de"].map(rgb),
    ["#8a320f", "#cf541b", "#f5853b", "#ffc48f"].map(rgb)
  ];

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
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }
  function drawUmbrella(cx, botY, ramp, lift, bright) {
    const topY = botY - 29 - lift;
    part(() => {
      for (let y = topY + 7; y <= botY; y++) {
        const v = (y - (topY + 7)) / 22;
        const hw = Math.max(1.5, 2.3 + (1 - Math.abs(v - 0.55) * 1.1) * 1.15);
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          let l = 0.78 - u * 0.35 - v * 0.14 + (bright ? 0.14 : 0);
          if (Math.abs(u) < 0.18) l -= 0.18;
          px(x, y, pick(ramp, l));
        }
      }
      for (let x = cx - 3; x <= cx + 3; x++) px(x, botY - 12, METAL[2]);
      px(cx + 2, botY - 12, METAL[0]);
      rect(cx - 1, topY + 4, 2, 4, (x) => x === cx - 1 ? METAL[3] : METAL[1]);
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.25) {
        const hx = cx + 2 + Math.cos(a) * 2.4;
        const hy = topY + 3 + Math.sin(a) * 2.4;
        px(hx, hy, WOOD[a < Math.PI * 1.55 ? 3 : 1]);
        px(hx, hy + 1, WOOD[1]);
      }
      rect(cx + 4, topY + 3, 2, 2, WOOD[0]);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    const pop = Math.max(0, Math.sin(t));
    const ease = pop * pop * (3 - 2 * pop);
    const lift = Math.round(ease * 8);
    const ledOn = ease > 0.2;
    const shineX = 11 + (f % 48);
    main.fill(0);

    rect(12, 60, 44, 2, SLATE[0]);

    part(() => {
      rect(14, 15, 40, 45, (x, y) => {
        const v = (y - 15) / 45;
        return pick(SLATE, 0.25 + (1 - v) * 0.45 + (x < 24 ? 0.12 : 0));
      });
    });

    part(() => {
      rect(11, 7, 46, 11, (x, y) => {
        const v = (y - 7) / 11;
        const gl = Math.abs(x - shineX) < 3 ? 0.2 : 0;
        return pick(BLUE, 0.88 - v * 0.48 - (x > 46 ? 0.16 : 0) + gl);
      });
      rect(12, 8, 44, 2, BLUE[4]);
      rect(54, 9, 2, 8, BLUE[0]);

      rect(16, 10, 26, 6, SLATE[0]);
      px(21, 11, GREEN[4]); px(20, 12, BLUE[4]); px(21, 12, BLUE[4]); px(22, 12, BLUE[4]);
      px(21, 13, BLUE[3]); px(21, 14, BLUE[3]); px(22, 14, BLUE[3]);
      // Animated status meter bar sweeping inside header screen
      const barW = 4 + Math.round((0.5 + 0.5 * Math.sin(t * 2)) * 8);
      rect(26, 12, 5, 1, BLUE[3]);
      rect(26, 14, 12, 1, SLATE[3]);
      rect(26, 14, barW, 1, ledOn ? GREEN[2] : BLUE[4]);
      rect(33, 12, 5, 1, ledOn ? GREEN[2] : BLUE[2]);

      const lx = 48, ly = 12;
      rect(lx - 2, ly - 1, 5, 4, SLATE[0]);
      if (ledOn) {
        rect(lx - 1, ly, 3, 2, GREEN[2]);
        px(lx, ly, GREEN[4]);
        px(lx - 1, ly, GREEN[3]);
      } else {
        rect(lx - 1, ly, 3, 2, GREEN[0]);
        px(lx, ly, GREEN[1]);
      }
    });

    if (ledOn) {
      const gx = 48, gy = 12;
      const rayLen = ease > 0.7 ? 2 : 1;
      for (let r = 1; r <= rayLen; r++) {
        px(gx + 2 + r, gy, GREEN[3]);
        px(gx, gy - 2 - r, GREEN[3]);
      }
      px(gx + 3, gy - 2, GREEN[4]);
    }

    part(() => {
      rect(12, 18, 4, 41, (x, y) => pick(BLUE, 0.85 - (x - 12) * 0.14 - (y - 18) * 0.008));
      rect(52, 18, 4, 41, (x, y) => pick(BLUE, 0.58 - (x - 52) * 0.14 - (y - 18) * 0.008));
      rect(13, 19, 1, 38, BLUE[4]);
    });

    rect(16, 40, 36, 3, BLUE[1]);
    rect(16, 40, 36, 1, BLUE[3]);

    const xs = [20, 27, 34, 41, 48];
    for (let i = 0; i < 5; i++) {
      if (i === 2) continue;
      drawUmbrella(xs[i], 54, UMB[i], 0, false);
    }
    drawUmbrella(xs[2], 54, UMB[2], lift, ledOn);

    part(() => {
      rect(11, 51, 46, 10, (x, y) => {
        const v = (y - 51) / 10;
        const gl = Math.abs(x - (57 - shineX)) < 3 ? 0.18 : 0;
        return pick(BLUE, 0.82 - v * 0.52 - (x > 46 ? 0.14 : 0) + gl);
      });
      rect(12, 52, 44, 1, BLUE[4]);
      for (const x of [23, 30, 37, 44]) rect(x, 53, 2, 5, BLUE[0]);
      if (ledOn) rect(31, 52, 6, 1, GREEN[3]);
      rect(12, 59, 44, 1, BLUE[0]);
      px(14, 55, METAL[3]); px(53, 55, METAL[2]);
    });

    if (ease > 0.5) {
      const sx = 39, sy = 21 - Math.round(ease * 3);
      const r = ease > 0.82 ? 2 : 1;
      part(() => {
        px(sx, sy, GREEN[4]);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, k === r ? UMB[2][3] : GREEN[4]);
          px(sx + k, sy, k === r ? UMB[2][3] : GREEN[4]);
          px(sx, sy - k, k === r ? UMB[2][3] : GREEN[4]);
          px(sx, sy + k, k === r ? UMB[2][3] : GREEN[4]);
        }
      }, CK);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return street_umbrella_share_box_16bit;
},
function(){
const terracotta_roof_clay_16bit = (() => {
  // 素焼き赤土のカーブ瓦パーツ 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb("#251728");
  const CLAY = ["#4d1c16", "#7a2c20", "#aa4328", "#cf6236", "#eb8a52", "#f9bd7e", "#ffe5b5"].map(rgb);
  const EDGE = ["#5e221a", "#8f3825", "#c25632", "#e8814a", "#ffb87d"].map(rgb);
  const UNDER = ["#2f1415", "#4a1e1c", "#692a22", "#8a3827"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 1), y0 = Math.max(3, by0 - 1);
    const x1 = Math.min(N - 4, bx1 + 1), y1 = Math.min(N - 4, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }
  function grain(x, y) {
    const h = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
    return h - Math.floor(h);
  }

  function drawCurvedTile(ox, oy, width, archH, len, sheenPos, shadowOverlap) {
    part(() => {
      // Smoothly recessed underside cavity right inside front mouth (no hanging spike!)
      const mouthCx = ox - 0.5 * len * 1.1;
      const mouthCy = oy + 0.5 * len * 0.68;
      for (let si = -20; si <= 20; si++) {
        const s = si / 20;
        const lx = mouthCx + s * width * 0.44;
        const arch = Math.sqrt(Math.max(0, 1 - s * s)) * archH * 0.85;
        const lyBot = mouthCy + s * width * 0.16;
        const lyTop = lyBot - arch;
        for (let y = Math.floor(lyTop); y <= Math.ceil(lyBot - 0.5); y++) {
          const v = (y - lyTop) / Math.max(1, lyBot - lyTop);
          px(lx, y, pick(UNDER, 0.22 + v * 0.62 - (s > 0.2 ? 0.12 : 0)));
        }
      }

      const stepsT = Math.ceil(len * 1.6);
      for (let ti = 0; ti <= stepsT; ti++) {
        const t = ti / stepsT;
        const cx = ox + (0.5 - t) * len * 1.1;
        const cy = oy - (0.5 - t) * len * 0.68;
        const flare = 0.94 + t * 0.08;
        const w = width * flare;
        const h = archH * flare;
        const isFront = t > 0.9;

        for (let si = -24; si <= 24; si++) {
          const s = si / 24;
          const x = cx + s * w * 0.46;
          const arch = Math.sqrt(Math.max(0, 1 - s * s)) * h;
          const yBase = cy + s * w * 0.18;
          const y = yBase - arch;

          const litBase = 0.3 + 0.55 * (-0.52 * s + 0.78 * Math.sqrt(Math.max(0, 1 - s * s)));
          const alongFall = 0.14 * (1 - t);
          const diag = t * 1.1 + s * 0.22;
          const band = Math.exp(-Math.pow((diag - sheenPos) * 4.5, 2));
          const cast = shadowOverlap && t < 0.28 ? (0.28 - t) * 1.45 : 0;
          const gr = (grain(Math.round(x), Math.round(y)) - 0.5) * 0.1;
          const ridge = (Math.floor(t * 12) % 2 === 0 && t > 0.05 && t < 0.92) ? 0.02 : -0.02;

          let l = litBase + alongFall + band * 0.38 - cast + gr + ridge;
          if (band > 0.75 && s < 0.15) l += 0.12;
          const col = pick(CLAY, l);
          px(x, y, col);
          px(x, y + 1, col);
          if (isFront) {
            px(x, y + 2, pick(EDGE, 0.58 - s * 0.18 + band * 0.25));
            px(x, y + 3, pick(EDGE, 0.36 - s * 0.18));
          }
        }
        const rx = cx + w * 0.46;
        const ry = cy + w * 0.18;
        px(rx, ry, EDGE[1]);
        px(rx, ry + 1, EDGE[0]);
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sheenPos = -0.3 + (f / 48) * 1.85;
    main.fill(0);

    // Compact overlapping pair: fits cleanly at ~82% occupancy!
    drawCurvedTile(39, 27, 28, 12.5, 20, sheenPos, false);
    drawCurvedTile(30, 39, 30, 13.5, 21, sheenPos - 0.16, true);

    const tCrest = Math.max(0, Math.min(1, (sheenPos - 0.16) / 1.1));
    if (tCrest > 0.15 && tCrest < 0.85) {
      const sx = Math.round(30 + (0.5 - tCrest) * 21 * 1.1 - 3);
      const sy = Math.round(39 - (0.5 - tCrest) * 21 * 0.68 - 13);
      const r = (tCrest > 0.35 && tCrest < 0.65) ? 2 : 1;
      part(() => {
        px(sx, sy, CLAY[6]);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, CLAY[5]); px(sx + k, sy, CLAY[5]);
          px(sx, sy - k, CLAY[5]); px(sx, sy + k, CLAY[5]);
        }
      }, CK);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return terracotta_roof_clay_16bit;
},
function(){
const oyster_drying_shack_16bit = (() => {
  // 貝殻が吊るされた海辺の牡蠣小屋 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb("#251728");
  const WALL = ["#24384f", "#3a5b7c", "#5b82a6", "#88b0ce", "#c2dceb"].map(rgb);
  const ROOF = ["#1d2a38", "#2f465c", "#486985", "#6e96b5", "#a9cde3"].map(rgb);
  const WOOD = ["#4a2a19", "#754426", "#a6673b", "#d69458"].map(rgb);
  const STONE = ["#40475c", "#667087", "#949fb5", "#c4cde0"].map(rgb);
  const SHELL = ["#7a879e", "#b0bdd1", "#dce5f2", "#fffefd"].map(rgb);
  const GLOW = ["#a64c12", "#e38c24", "#ffd252", "#fff4b0"].map(rgb);
  const SMOKE_OUT = rgb("#7e7b9e");
  const SMOKE_IN = rgb("#f7f9ff");
  const SMOKE_SH = rgb("#d4ddf0");
  const BRICK = ["#5e2920", "#913e2c", "#c45c3c"].map(rgb);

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
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    main.fill(0);

    // Chimney savory white smoke puffs drifting smoothly upward (drawn cleanly in background with crisp outline)
    part(() => {
      for (let i = 0; i < 4; i++) {
        const p = ((f / 48) + i * 0.25) % 1;
        const sy = 19 - p * 14;
        const sx = 20 + Math.sin(p * Math.PI * 2 + i * 1.1) * 2.5 + p * 4.5;
        const r = Math.sin(p * Math.PI) * 3.8 + 0.8;
        if (r < 1.2) continue;
        ell(sx, sy, r * 1.05, r * 0.85, (x, y, u, v) => v > 0.35 ? SMOKE_SH : SMOKE_IN);
      }
    }, SMOKE_OUT);

    // Brick chimney behind roof slope
    part(() => {
      rect(17, 15, 7, 12, (x, y) => {
        const mortar = y % 3 === 0 || (x + (Math.floor(y / 3) % 2) * 2) % 4 === 0;
        return mortar ? BRICK[0] : (x < 20 ? BRICK[2] : BRICK[1]);
      });
      rect(16, 14, 9, 2, BRICK[2]);
      rect(17, 15, 7, 1, BRICK[1]);
    });

    // Stone coastal foundation plinth
    part(() => {
      rect(11, 55, 46, 6, (x, y) => {
        const brick = y % 3 === 0 || (x + Math.floor(y / 3) * 3) % 6 === 0;
        if (brick) return STONE[0];
        return pick(STONE, 0.72 - (y - 55) * 0.08 - (x > 46 ? 0.16 : 0));
      });
    });

    // Weathered blue-plank cottage walls
    part(() => {
      poly([[13, 33], [55, 33], [55, 56], [13, 56]], (x, y) => {
        const plank = x % 4 === 0;
        const v = (y - 33) / 23;
        const u = (x - 13) / 42;
        if (plank) return WALL[0];
        let l = 0.76 - v * 0.25 - u * 0.22;
        if (y < 36) l -= 0.28; // eave shadow
        if ((x * 7 + y * 13) % 19 === 0) l += 0.12;
        return pick(WALL, l);
      });
      // Corner timber trims
      rect(13, 33, 3, 23, (x) => x === 13 ? WOOD[3] : WOOD[1]);
      rect(52, 33, 3, 23, (x) => x === 52 ? WOOD[1] : WOOD[0]);
    });

    // Wooden plank door on right side with iron hinge & warm latch
    part(() => {
      rect(39, 41, 10, 15, (x, y) => {
        if (x % 3 === 0) return WOOD[0];
        return pick(WOOD, 0.76 - (y - 41) * 0.03 - (x > 45 ? 0.2 : 0));
      });
      rect(38, 40, 12, 2, WOOD[3]);
      px(41, 49, GLOW[2]); // brass knob
      px(46, 44, STONE[0]); px(47, 44, STONE[0]); // hinge
    });

    // Cozy warm glowing casement opening on left
    part(() => {
      rect(19, 41, 13, 10, (x, y) => {
        const border = x === 19 || x === 31 || y === 41 || y === 50;
        const cross = x === 25 || y === 46;
        if (border || cross) return WOOD[2];
        const flicker = Math.sin(t * 2) * 0.06;
        return pick(GLOW, 0.85 - (y - 42) * 0.07 + flicker);
      });
      rect(18, 50, 15, 2, WOOD[3]); // sill
    });

    // Steep pitched slate-blue shingle roof
    part(() => {
      poly([[9, 34], [22, 20], [46, 20], [59, 34]], (x, y) => {
        const v = (y - 20) / 14;
        const u = (x - 9) / 50;
        const shRow = Math.floor(y / 3);
        const shingle = (y % 3 === 0) || ((x + (shRow % 2) * 3) % 6 === 0);
        let l = 0.86 - v * 0.35 - u * 0.2;
        if (shingle) l -= 0.24;
        return pick(ROOF, l);
      });
      // Bright roof ridge beam
      rect(21, 19, 26, 2, ROOF[4]);
      rect(21, 21, 26, 1, ROOF[0]);
      // Thick bottom fascia timber eaves
      rect(9, 33, 50, 2, WOOD[2]);
      rect(10, 35, 48, 1, WOOD[0]);
    });

    // Hanging garland cord of scalloped white oyster shells swaying under eaves!
    const sway = Math.sin(t) * 1.4;
    const shellXs = [14, 21, 28, 35, 42, 49, 54];
    // Horizontal hemp cord line
    for (let x = 13; x <= 55; x++) {
      const sag = Math.sin((x - 13) / 42 * Math.PI) * 1.6;
      px(x, Math.round(35 + sag), WOOD[0]);
    }
    shellXs.forEach((sx, idx) => {
      const phase = idx * 0.55;
      const dx = Math.round(Math.sin(t + phase) * 1.2 + sway * 0.4);
      const len = (idx % 2 === 0 ? 5 : 4);
      const topY = 35 + Math.round(Math.sin((sx - 13) / 42 * Math.PI) * 1.5);
      // Hanging twine
      for (let k = 1; k <= 2; k++) px(sx + Math.round(dx * k * 0.5), topY + k, WOOD[1]);
      // Shell cluster pair
      part(() => {
        const cx = sx + dx, cy = topY + len;
        ell(cx, cy, 2.2, 2.7, (x, y, u, v) => {
          const rib = Math.abs(u) > 0.45 && v > -0.2 ? -0.22 : 0;
          return pick(SHELL, 0.88 - v * 0.38 - u * 0.14 + rib);
        });
        px(cx - 1, cy - 1, SHELL[3]);
      });
    });

    // Small stacked oyster basket beside right corner for storytelling charm
    part(() => {
      rect(49, 52, 7, 4, (x, y) => (x + y) % 2 === 0 ? WOOD[2] : WOOD[1]);
      ell(51, 51, 2, 1.5, SHELL[3]);
      ell(54, 51, 2, 1.5, SHELL[2]);
    });

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oyster_drying_shack_16bit;
},
function(){
const amber_pollen_swirl_fx_16bit = (() => {
  // 黄金の花粉が舞う森の癒やし風 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WIND_OUT = rgb("#215238"); // soft forest outline so breeze feels airy yet super sharp on #eef2f8
  const GOLD_OUT = rgb("#693b08");
  const LIME = ["#25703e", "#3aa854", "#70d660", "#bff27c", "#f5ffc9"].map(rgb);
  const GOLD = ["#b8630a", "#ed9b12", "#ffca2b", "#ffed78", "#fffce3"].map(rgb);
  const MINT = ["#217860", "#3eb890", "#82e8b3", "#dbffe6"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - 1), y0 = Math.max(4, by0 - 1);
    const x1 = Math.min(N - 5, bx1 + 1), y1 = Math.min(N - 5, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function disc(cx, cy, r, c) {
    const rr = r * r;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= rr + 0.2) px(cx + dx, cy + dy, typeof c === "function" ? c(dx, dy) : c);
      }
    }
  }
  function drawBreezeRibbon(phase, ramp, radiusAmp, freq, t, frontPass) {
    part(() => {
      const steps = 68;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const taper = Math.sin(u * Math.PI);
        if (taper < 0.14) continue;
        const ang = u * Math.PI * freq + phase - t;
        const isFront = Math.sin(ang) >= 0;
        if (isFront !== frontPass) continue;
        const env = 0.48 + 0.52 * Math.sin(u * Math.PI);
        const rad = radiusAmp * env;
        const x = 34 + Math.cos(ang) * rad;
        const y = 55 - u * 42 + Math.sin(ang) * 2.5;
        const w = 0.5 + taper * (frontPass ? 1.55 : 1.05);
        const baseIdx = frontPass ? 2 : 1;
        disc(x, y, w, (dx, dy) => {
          if (dy < -0.3 && frontPass) return ramp[Math.min(ramp.length - 1, baseIdx + 2)];
          if (dy > 0.6) return ramp[Math.max(0, baseIdx - 1)];
          return ramp[baseIdx];
        });
      }
    }, WIND_OUT);
  }
  function drawPollenHelix(t, frontPass) {
    // 18 glowing golden-amber & fresh lime pollen motes in a luminous upward double helix!
    const count = 18;
    for (let k = 0; k < count; k++) {
      const isGold = (k % 3 !== 2); // ~2/3 golden amber pollen so golden healing glow shines!
      const strand = k % 2;
      const u = ((k / count) + (t / (Math.PI * 2))) % 1;
      const ang = u * Math.PI * 3.8 + strand * Math.PI - t;
      const isFront = Math.sin(ang) >= 0;
      if (isFront !== frontPass) continue;
      const env = 0.4 + 0.65 * Math.sin(u * Math.PI);
      const rad = 18.5 * env;
      const x = 34 + Math.cos(ang) * rad;
      const y = 56 - u * 44 + Math.sin(ang) * 2.4;
      const pulse = 0.5 + 0.5 * Math.sin(u * Math.PI * 4 + k * 1.9 + t * 2);
      const isStar = (k % 3 === 0) && pulse > 0.4;
      const r = isFront ? (1.4 + pulse * 1.25) : (1.0 + pulse * 0.7);
      const ramp = isGold ? GOLD : LIME;
      const edge = isGold ? GOLD_OUT : WIND_OUT;

      part(() => {
        if (isStar) {
          const sr = Math.round(r + 1.0);
          px(x, y, ramp[4]);
          for (let d = 1; d <= sr; d++) {
            const c = d === sr ? ramp[2] : ramp[4];
            px(x - d, y, c); px(x + d, y, c);
            px(x, y - d, c); px(x, y + d, c);
          }
          px(x - 1, y - 1, ramp[3]); px(x + 1, y - 1, ramp[3]);
          px(x - 1, y + 1, ramp[3]); px(x + 1, y + 1, ramp[3]);
        } else {
          disc(x, y, r, (dx, dy) => {
            if (dx <= 0 && dy <= 0) return ramp[4];
            if (dx > 0.6 || dy > 0.6) return ramp[1];
            return ramp[3];
          });
        }
      }, edge);
    }
  }
  function drawLeafMote(x, y, ang) {
    part(() => {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      for (let i = -3; i <= 3; i++) {
        const hw = Math.max(0, 1.7 - Math.abs(i) * 0.48);
        for (let j = -Math.ceil(hw); j <= Math.ceil(hw); j++) {
          const lx = x + i * ca - j * sa;
          const ly = y + i * sa + j * ca;
          px(lx, ly, j < 0 ? LIME[4] : i > 0 ? LIME[2] : LIME[1]);
        }
      }
      px(x, y, MINT[3]);
    }, WIND_OUT);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    main.fill(0);

    // Back graceful breeze ribbons + rear golden/lime helix
    drawBreezeRibbon(0.2, MINT, 18.5, 2.3, t, false);
    drawBreezeRibbon(3.3, LIME, 15.0, 2.5, t, false);
    drawPollenHelix(t, false);

    // Subtle rising golden sparkle column core
    for (let i = 0; i < 6; i++) {
      const u = ((i / 6) + (f / 48)) % 1;
      const sy = 53 - u * 38;
      const sx = 34 + Math.sin(u * Math.PI * 2 + t) * 4;
      if (u > 0.08 && u < 0.92) {
        part(() => {
          px(sx, sy, GOLD[4]);
          px(sx, sy + 1, GOLD[2]);
        }, GOLD_OUT);
      }
    }

    // Front wind ribbons
    drawBreezeRibbon(0.2, MINT, 18.5, 2.3, t, true);
    drawBreezeRibbon(3.3, LIME, 15.0, 2.5, t, true);

    // Tiny orbiting forest leaves
    const la1 = t + 0.6;
    drawLeafMote(34 + Math.cos(la1) * 16.5, 24 + Math.sin(la1) * 4.5, la1 * 0.5);
    const la2 = -t + 3.8;
    drawLeafMote(34 + Math.cos(la2) * 15.5, 44 + Math.sin(la2) * 4.5, -0.5 + Math.sin(t) * 0.4);

    // Front radiant golden & lime pollen double-helix
    drawPollenHelix(t, true);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_pollen_swirl_fx_16bit;
},
function(){
const picture_frame_aspect_ui_16bit = (() => {
  // 縦横比を切り替える比率枠UI 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb("#182236");
  const BLUE = ["#122b61", "#1d4ca1", "#317be0", "#69b0fa", "#b8e0ff"].map(rgb);
  const SCREEN = ["#131c2e", "#1d2a45", "#293b5e", "#38507d"].map(rgb);
  const CYAN = rgb("#6ee4ff");
  const WHITE = rgb("#fffefd");
  const GOLD = rgb("#ffe26a");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function roundRect(cx, cy, hw, hh, r, fn) {
    const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
    const y0 = Math.round(cy - hh), y1 = Math.round(cy + hh);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = Math.max(0, Math.abs(x - cx) - (hw - r));
        const dy = Math.max(0, Math.abs(y - cy) - (hh - r));
        if (dx * dx + dy * dy <= r * r + 0.1) px(x, y, fn(x, y, x0, y0, x1, y1));
      }
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }
  function smoothStep(x) {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    // Smooth snappy morph: hold landscape (0..11), morph -> portrait (12..23), hold portrait (24..35), morph -> landscape (36..47)
    let m = 0;
    if (f >= 12 && f < 24) m = smoothStep((f - 12) / 11);
    else if (f >= 24 && f < 36) m = 1;
    else if (f >= 36) m = 1 - smoothStep((f - 36) / 11);

    const flash = (f === 24 || f === 25 || f === 13 || f === 14);
    main.fill(0);

    // Outer solid beveled blue frame (stays crisp & iconic, shifts gently opposite or frames landscape!)
    // At m=0: wide blue landscape frame (hw=27, hh=18) with white dashed portrait box inside!
    // At m=1: outer blue frame shifts tall portrait (hw=19, hh=26) OR switches ratio crisply!
    const ohw = 27 + (19 - 27) * m;
    const ohh = 19 + (27 - 19) * m;
    // Inner dashed aspect guide frame swaps complementary ratio!
    const ihw = 11 + (21 - 11) * m;
    const ihh = 15 + (13 - 15) * m;

    // Subtle 3D bottom drop bevel
    part(() => {
      roundRect(34, 34 + 2, ohw, ohh, 5, () => BLUE[0]);
      // Main blue rounded frame bezel
      roundRect(34, 34, ohw, ohh, 5, (x, y, x0, y0, x1, y1) => {
        const v = (y - y0) / (y1 - y0);
        const u = (x - x0) / (x1 - x0);
        let l = 0.88 - v * 0.48 - u * 0.16;
        if (y <= y0 + 2) l = 0.98; // top glossy bevel
        if (y >= y1 - 2) l = 0.18;
        return pick(BLUE, l);
      });
      // Recessed dark slate viewport inside the blue frame
      roundRect(34, 34, ohw - 4.5, ohh - 4.5, 2.5, (x, y, x0, y0, x1, y1) => {
        const v = (y - y0) / (y1 - y0);
        const u = (x - x0) / (x1 - x0);
        // Crisp diagonal subtle sheen grid
        const diag = ((x + y - f * 0.5) % 14 + 14) % 14;
        let l = 0.35 + (1 - v) * 0.3 + (1 - u) * 0.12;
        if (diag < 2) l += 0.18;
        return pick(SCREEN, l);
      });
    }, CK);

    // Subtle center crosshair dot for UI layout polish
    px(34, 34, BLUE[3]);
    px(32, 34, SCREEN[3]); px(36, 34, SCREEN[3]);
    px(34, 32, SCREEN[3]); px(34, 36, SCREEN[3]);

    // Animated white dashed inner aspect-ratio box!
    const ix0 = Math.round(34 - ihw), ix1 = Math.round(34 + ihw);
    const iy0 = Math.round(34 - ihh), iy1 = Math.round(34 + ihh);
    const dashShift = Math.floor(f / 2);
    const dCol = flash ? GOLD : WHITE;
    const perimeter = [];
    for (let x = ix0; x <= ix1; x++) perimeter.push([x, iy0]);
    for (let y = iy0 + 1; y <= iy1; y++) perimeter.push([ix1, y]);
    for (let x = ix1 - 1; x >= ix0; x--) perimeter.push([x, iy1]);
    for (let y = iy1 - 1; y > iy0; y--) perimeter.push([ix0, y]);

    for (let i = 0; i < perimeter.length; i++) {
      const on = ((i + dashShift) % 6) < 3;
      const [x, y] = perimeter[i];
      // Keep corners always bright for super crisp UI legibility!
      const nearCorner = (Math.abs(x - ix0) <= 1 || Math.abs(x - ix1) <= 1) && (Math.abs(y - iy0) <= 1 || Math.abs(y - iy1) <= 1);
      if (on || nearCorner) {
        px(x, y, dCol);
        // Subtle 1px thick inner emphasis near top-left/bottom-right corners
        if (nearCorner) {
          const sx = x === ix0 ? 1 : -1;
          const sy = y === iy0 ? 1 : -1;
          if (Math.abs(x - ix0) === 0 || Math.abs(x - ix1) === 0) px(x + sx, y, flash ? GOLD : CYAN);
          if (Math.abs(y - iy0) === 0 || Math.abs(y - iy1) === 0) px(x, y + sy, flash ? GOLD : CYAN);
        }
      }
    }

    // Bold blue-outlined L-bracket corner handles on outer bezel!
    const ox0 = Math.round(34 - ohw), ox1 = Math.round(34 + ohw);
    const oy0 = Math.round(34 - ohh), oy1 = Math.round(34 + ohh);
    const brCol = flash ? GOLD : WHITE;
    for (const [cx, cy, dx, dy] of [
      [ox0 + 2, oy0 + 2, 1, 1],
      [ox1 - 2, oy0 + 2, -1, 1],
      [ox0 + 2, oy1 - 2, 1, -1],
      [ox1 - 2, oy1 - 2, -1, -1]
    ]) {
      for (let k = 0; k <= 4; k++) {
        px(cx + k * dx, cy, brCol);
        px(cx, cy + k * dy, brCol);
      }
    }

    // Small directional resize arrow pips hugging inside corners showing morph direction
    const pulse = Math.round(Math.sin(f / 48 * Math.PI * 4) * 0.8);
    if (m < 0.5) {
      // Arrows hinting portrait squeeze inward / expand vertically
      px(34, iy0 - 2 - pulse, CYAN);
      px(33, iy0 - 1 - pulse, CYAN); px(35, iy0 - 1 - pulse, CYAN);
      px(34, iy1 + 2 + pulse, CYAN);
      px(33, iy1 + 1 + pulse, CYAN); px(35, iy1 + 1 + pulse, CYAN);
    } else {
      // Arrows hinting landscape expand horizontally
      px(ix0 - 2 - pulse, 34, CYAN);
      px(ix0 - 1 - pulse, 33, CYAN); px(ix0 - 1 - pulse, 35, CYAN);
      px(ix1 + 2 + pulse, 34, CYAN);
      px(ix1 + 1 + pulse, 33, CYAN); px(ix1 + 1 + pulse, 35, CYAN);
    }

    // Tiny glossy highlight dots along outer upper bezel
    px(ox0 + 6, oy0 + 1, WHITE); px(ox0 + 7, oy0 + 1, WHITE); px(ox0 + 8, oy0 + 1, WHITE);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return picture_frame_aspect_ui_16bit;
},
function(){
const calligraphy_seal_carver_16bit = (() => {
  // 赤い印石を彫る篆刻職人 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb("#251728");
  const HAIR = ["#1f1826", "#33283d", "#4f3f5c", "#78628a"].map(rgb);
  const SKIN = ["#a66152", "#d98d73", "#f7bfa2", "#ffe5cf"].map(rgb);
  const APRON = ["#173245", "#244e69", "#387294", "#5c9ec2"].map(rgb);
  const SHIRT = ["#9e9688", "#cfc7b6", "#ede7d8", "#fffcf5"].map(rgb);
  const WOOD = ["#4a2716", "#754122", "#a86434", "#d69458"].map(rgb);
  const SEAL = ["#66121d", "#9e1c28", "#d43339", "#ff685c", "#ffb2a1"].map(rgb);
  const STEEL = ["#4f5f78", "#889cb5", "#c8d9eb", "#fffefd"].map(rgb);
  const BRASS = ["#7a4812", "#c47d1c", "#f5be45", "#fff0a8"].map(rgb);
  const GLASS_RIM = rgb("#3a324a");
  const GLASS_TINT = rgb("#d8eeff");
  const WHITE = rgb("#fffefd");
  const DUST_OUT = rgb("#9e8480");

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
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (typeof ramp === "number") { px(x, y, ramp); continue; }
        const nz = Math.sqrt(1 - d);
        const l = 0.25 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * nz);
        px(x, y, ramp[Math.floor(Math.min(0.999, l) * ramp.length)]);
      }
    }
  }
  function seg(x0, y0, x1, y1, w, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(t * 2) * 0.7);
    const chip = Math.sin(f / 48 * Math.PI * 8);
    const blink = (f === 22 || f === 23);
    main.fill(0);

    // Body & teal-indigo craftsman apron
    part(() => {
      ell(21, 42 + bob, 5.5, 6.2, SHIRT);
      ell(47, 42 + bob, 5.5, 6.2, SHIRT);
      rect(22, 35 + bob, 24, 18, (x, y) => {
        const l = (x < 30 ? 3 : x > 40 ? 0 : y < 41 + bob ? 2 : 1);
        return APRON[l];
      });
      px(32, 36 + bob, SHIRT[3]); px(33, 36 + bob, SHIRT[2]);
      px(34, 36 + bob, SHIRT[2]); px(35, 36 + bob, SHIRT[3]);
      px(33, 37 + bob, SHIRT[2]); px(34, 37 + bob, SHIRT[1]);
      rect(26, 36 + bob, 2, 13, APRON[3]);
      rect(40, 36 + bob, 2, 13, APRON[1]);
    });

    // Head with clean visible warm forehead & cheeks!
    part(() => {
      ell(19, 25 + bob, 3, 3.5, SKIN);
      ell(49, 25 + bob, 3, 3.5, SKIN);
      ell(34, 24 + bob, 14.0, 11.8, SKIN);
      // Warm gentle cheek flush
      rect(23, 28 + bob, 3, 2, rgb("#f29d91"));
      rect(42, 28 + bob, 3, 2, rgb("#f29d91"));
    });

    // Neat calm dark plum hair sitting cleanly ABOVE brow line (exposes eyes clearly!)
    part(() => {
      ell(34, 13 + bob, 14.5, 7.0, HAIR);
      // Left & right side locks framing ears cleanly outside eyes
      rect(19, 15 + bob, 3, 10, HAIR[1]);
      rect(46, 15 + bob, 3, 10, HAIR[0]);
      // Gentle parted short fringe stopping at y = 18!
      rect(22, 16 + bob, 8, 2, HAIR[1]);
      rect(25, 18 + bob, 4, 1, HAIR[0]);
      rect(35, 16 + bob, 10, 2, HAIR[1]);
      rect(37, 18 + bob, 5, 1, HAIR[0]);
      // Top glossy hair arc sheen
      rect(26, 8 + bob, 9, 2, HAIR[3]);
      px(37, 9 + bob, HAIR[3]);
    });

    // Calm focused artisan eyes & eyebrows clearly visible inside bright eyeglasses!
    const ey = 25 + bob;
    // Soft eyebrows tucked above lenses
    rect(25, ey - 5, 5, 1, HAIR[1]);
    rect(38, ey - 5, 5, 1, HAIR[1]);

    // Delicate round wire-rim eyeglasses with clean thin slate rim & soft translucent tint
    const drawFrame = (cx) => {
      // Soft faint glass highlight inside upper lens edge
      const glintShift = (f >= 32 && f <= 40) ? Math.floor((f - 32) / 3) : 0;
      if (glintShift < 2) {
        px(cx - 2 + glintShift, ey - 2, GLASS_TINT);
        px(cx - 1 + glintShift, ey - 1, WHITE);
      }
      // Crisp thin 1px outer frame ring
      rect(cx - 3, ey - 3, 7, 1, GLASS_RIM);
      rect(cx - 3, ey + 3, 7, 1, GLASS_RIM);
      rect(cx - 4, ey - 2, 1, 5, GLASS_RIM);
      rect(cx + 4, ey - 2, 1, 5, GLASS_RIM);
      px(cx - 3, ey - 2, GLASS_RIM); px(cx + 3, ey - 2, GLASS_RIM);
      px(cx - 3, ey + 2, GLASS_RIM); px(cx + 3, ey + 2, GLASS_RIM);
    };
    drawFrame(28);
    drawFrame(40);
    rect(33, ey - 1, 2, 1, GLASS_RIM); // nose bridge
    // Temples to ears
    rect(22, ey - 1, 2, 1, GLASS_RIM);
    rect(44, ey - 1, 2, 1, GLASS_RIM);

    // Expressive eyes INSIDE the lenses!
    if (blink) {
      rect(26, ey + 1, 4, 1, CK);
      rect(38, ey + 1, 4, 1, CK);
    } else {
      rect(27, ey - 1, 2, 3, CK); px(27, ey - 1, WHITE);
      rect(39, ey - 1, 2, 3, CK); px(39, ey - 1, WHITE);
    }
    // Gentle tiny concentrated smile & nose dot
    px(34, 28 + bob, SKIN[0]);
    px(33, 31 + bob, rgb("#8c4444")); px(34, 31 + bob, rgb("#8c4444")); px(35, 31 + bob, rgb("#8c4444"));

    // Wooden workbench / carving block
    part(() => {
      rect(10, 50, 48, 10, (x, y) => {
        if (y === 50 || y === 51) return WOOD[3];
        if (y === 55 || y === 58) return WOOD[0];
        return (x > 46 ? WOOD[1] : WOOD[2]);
      });
      rect(10, 59, 48, 1, WOOD[0]);
    });

    // Bright cinnabar-red stone chop seal standing cleanly on workbench
    part(() => {
      rect(27, 40, 10, 12, (x, y) => {
        if (x < 30) return SEAL[3];
        if (x < 34) return SEAL[2];
        if (y < 43) return SEAL[4];
        return SEAL[1];
      });
      rect(28, 39, 8, 2, SEAL[4]);
      rect(29, 49, 6, 1, SEAL[0]);
      px(30, 44, SEAL[4]); px(32, 44, SEAL[4]); px(31, 46, SEAL[4]);
    });

    // Left hand steadying seal
    part(() => {
      ell(25, 46, 3.8, 3.4, SKIN);
      px(24, 44, SKIN[3]);
      px(27, 46, SKIN[0]);
    });

    // Right hand wielding slim brass-ferruled engraving knife
    const kx = Math.round(42 + chip * 1.5);
    const ky = Math.round(41 - Math.abs(chip) * 1.8);
    part(() => {
      seg(kx + 8, ky - 6, kx - 1, ky + 3, 2.2, WOOD[2]);
      seg(kx + 7, ky - 7, kx + 1, ky - 1, 1, WOOD[3]);
      seg(kx - 1, ky + 3, kx - 3, ky + 5, 2.0, BRASS[2]);
      px(kx - 2, ky + 3, BRASS[3]);
      seg(kx - 3, ky + 5, kx - 7, ky + 8, 1.4, STEEL[2]);
      px(kx - 6, ky + 7, STEEL[3]);
      px(kx - 7, ky + 8, WHITE);
    });
    part(() => {
      ell(kx + 2, ky + 1, 3.8, 3.4, SKIN);
      px(kx + 1, ky - 1, SKIN[3]);
    });

    // Tiny white stone powder flecks popping rhythmically
    for (let i = 0; i < 6; i++) {
      const p = ((f / 12) + i * 0.23) % 1;
      const dx = (i % 2 === 0 ? -1 : 1) * (1.8 + p * (4 + i * 1.1));
      const dy = -p * (8 - p * 9) - 1;
      const sx = Math.round(35 + dx);
      const sy = Math.round(41 + dy);
      if (p < 0.85) {
        part(() => {
          px(sx, sy, WHITE);
          if (i % 3 === 0 && p < 0.45) px(sx + 1, sy, SEAL[4]);
        }, DUST_OUT);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calligraphy_seal_carver_16bit;
},
function(){
const foxglove_bell_spire_16bit = (() => {
  // 紫の釣鐘花が連なるジギタリス 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb("#251728");
  const STEM = ["#1c4228", "#2d6e3e", "#4ea352", "#88cf76"].map(rgb);
  const LEAF = ["#1a3d24", "#286137", "#438f48", "#75ba66", "#ade092"].map(rgb);
  const BELL = ["#4a1442", "#7c2368", "#b53f93", "#e06db8", "#f7a8db"].map(rgb);
  const THROAT = ["#cfc2d4", "#f0e6f2", "#fffafd"].map(rgb);
  const SPOT = rgb("#47103b");
  const BUD = ["#3d5c38", "#6d526e", "#a84488"].map(rgb);

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }
  function drawLeaf(bx, by, dir, len, wid, sway) {
    part(() => {
      for (let s = 0; s <= len; s += 0.5) {
        const u = s / len;
        const cx = bx + dir * s * 0.92 + sway * u * 0.4;
        const cy = by - Math.sin(u * Math.PI * 0.85) * 4.5 + u * u * 5.0;
        const hw = Math.sin(u * Math.PI) * wid;
        for (let k = -Math.ceil(hw); k <= Math.ceil(hw); k++) {
          const v = hw > 0 ? k / hw : 0;
          let l = 0.72 - v * 0.36 - u * 0.14;
          if (Math.abs(k) < 0.7) l = 0.92;
          else if ((Math.floor(s) % 3 === 0) && Math.abs(v) > 0.3) l -= 0.14;
          px(cx, cy + k, pick(LEAF, l));
        }
      }
    });
  }
  function drawHangingBell(bx, by, dir, scale, tilt) {
    // Plump clearly drooping rounded bell flower with unmistakable speckled cream throat!
    part(() => {
      const pedX = bx + dir * (4.5 * scale);
      const pedY = by + 1.5;
      // Arched green flower stalk arching cleanly out from spire
      for (let i = 0; i <= 6; i++) {
        const u = i / 6;
        px(bx + (pedX - bx) * u, by - Math.sin(u * Math.PI) * 1.8 + u * 1.5, i < 3 ? STEM[2] : STEM[3]);
      }

      // Rounded hanging tubular bell body tilting outward slightly
      const h = 9.0 * scale;
      const dxTilt = dir * Math.sin(tilt + 0.18);
      for (let s = 0; s <= h; s += 0.5) {
        const u = s / h; // 0 rounded crown, 1 flaring open lip
        const rad = (2.1 + Math.sin(Math.min(1, u * 0.9) * Math.PI * 0.5) * 2.5 + Math.pow(u, 2.2) * 1.6) * scale;
        const cx = pedX + dxTilt * s;
        const cy = pedY + s;
        for (let k = -Math.ceil(rad); k <= Math.ceil(rad); k++) {
          const w = k / rad;
          const l = 0.85 - Math.abs(w) * 0.4 - (k > 0 ? 0.12 : 0) - u * 0.08;
          px(cx + k, cy, pick(BELL, l));
        }
      }
      // Open creamy-white oval bell throat at bottom with dark violet foxglove speckles!
      const mx = pedX + dxTilt * h;
      const my = pedY + h;
      const rx = 4.2 * scale, ry = 2.0 * scale;
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
          if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1) {
            const isSpot = (Math.abs(dy) < 0.7 && (Math.abs(dx) === 1 || Math.abs(dx) === 2)) && ((dx + dy) % 2 === 0);
            px(mx + dx, my + dy, isSpot ? SPOT : (dy > 0 ? THROAT[1] : THROAT[2]));
          }
        }
      }
      // Specular rim dot on bell shoulder
      px(pedX - 1.5, pedY + 2.5, BELL[4]);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    main.fill(0);

    const stemX = (y) => {
      const h = Math.max(0, (60 - y) / 51);
      const wave = Math.sin(t - (1 - h) * 2.2) * (h * h * 3.0);
      return 34 + wave;
    };

    const baseSway = Math.sin(t - 2.0) * 1.2;
    drawLeaf(32, 55, -1, 16, 4.3, baseSway);
    drawLeaf(36, 56, 1, 15, 4.1, baseSway);
    drawLeaf(33, 50, -1, 11, 3.2, baseSway * 1.2);
    drawLeaf(35, 51, 1, 10, 3.0, baseSway * 1.2);

    part(() => {
      for (let y = 10; y <= 60; y++) {
        const cx = stemX(y);
        const w = y < 18 ? 1.1 : y < 38 ? 1.6 : 2.1;
        for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
          const u = (x - cx) / w;
          px(x, y, pick(STEM, 0.72 - u * 0.4));
        }
      }
    });

    for (let i = 0; i < 3; i++) {
      const by = 9 + i * 3.8;
      const bx = stemX(by) + (i % 2 === 0 ? -2.4 : 2.4);
      part(() => {
        px(bx, by, BUD[i === 0 ? 0 : 2]);
        px(bx, by + 1, BUD[i === 0 ? 0 : 1]);
        px(bx + (i % 2 === 0 ? -1 : 1), by + 1, BUD[2]);
      });
    }

    // Well-spaced plump hanging bell flowers rippling gracefully top-to-bottom!
    const blooms = [
      { y: 17, dir: -1, sc: 0.72 },
      { y: 18, dir: 1,  sc: 0.74 },
      { y: 26, dir: -1, sc: 0.88 },
      { y: 27, dir: 1,  sc: 0.86 },
      { y: 36, dir: -1, sc: 1.00 },
      { y: 37, dir: 1,  sc: 1.02 },
      { y: 45, dir: -1, sc: 1.06 },
      { y: 46, dir: 1,  sc: 1.04 }
    ];

    for (const b of blooms) {
      const wavePhase = (b.y - 14) / 34 * 2.5;
      const tilt = Math.sin(t - wavePhase) * 0.14;
      drawHangingBell(stemX(b.y), b.y, b.dir, b.sc, tilt);
    }

    if (f >= 16 && f < 26) {
      const r = [0, 1, 2, 2, 1, 0][Math.min(5, Math.floor((f - 16) / 1.7))];
      const sx = 20, sy = 36;
      part(() => {
        px(sx, sy, THROAT[2]);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, BELL[4]); px(sx + k, sy, BELL[4]);
          px(sx, sy - k, BELL[4]); px(sx, sy + k, BELL[4]);
        }
      }, CK);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foxglove_bell_spire_16bit;
},
function(){
const callus_palm_lifeline_16bit = (() => {
  // 手相が刻まれた手のひら 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb("#251728");
  const SKIN = ["#8f4940", "#bd6c57", "#e09577", "#f7bd9e", "#ffe2cc"].map(rgb);
  const CREASE = rgb("#8f4342");
  const GOLD = ["#b87110", "#f0b224", "#ffe466", "#fffce0"].map(rgb);
  const CALLUS = rgb("#ffe8d6");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp) {
    const R = Math.max(r0, r1) + 2;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const s = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - s * dx, ey = y - y0 - s * dy;
        const r = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey > r * r) continue;
        const nx = ex / (r || 1), ny = ey / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const l = 0.25 + 0.78 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.7 * nz);
        px(x, y, ramp[Math.floor(Math.min(0.999, l) * ramp.length)]);
      }
    }
  }
  function ell(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1) continue;
        const nz = Math.sqrt(1 - d);
        const l = 0.26 + 0.76 * Math.max(0, -0.42 * u - 0.5 * v + 0.76 * nz);
        px(x, y, ramp[Math.floor(Math.min(0.999, l) * ramp.length)]);
      }
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 1), y0 = Math.max(3, by0 - 1);
    const x1 = Math.min(N - 4, bx1 + 1), y1 = Math.min(N - 4, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function traceGoldenLine(pts, sweepPos) {
    // Rich unmistakable golden glowing palm lines with crisp dark-amber bed
    const total = pts.length - 1;
    for (let i = 0; i < total; i++) {
      const u = i / total;
      const dist = Math.abs(u - sweepPos);
      const glow = Math.max(0, 1 - dist * 2.8);
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let k = 0; k <= n; k++) {
        const x = Math.round(x0 + (x1 - x0) * k / n);
        const y = Math.round(y0 + (y1 - y0) * k / n);
        px(x, y + 1, GOLD[0]); // soft recessed amber depth edge
        if (glow > 0.6) {
          px(x, y, GOLD[3]);
          px(x + 1, y, GOLD[2]);
        } else if (glow > 0.2) {
          px(x, y, GOLD[2]);
        } else {
          px(x, y, GOLD[1]);
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    const thumbSway = Math.sin(t) * 2.0;
    const sweep = (f / 48) * 1.15;
    main.fill(0);

    part(() => {
      // Compact well-proportioned wrist & open palm (~82% occupancy!)
      cap(35, 51, 35, 58, 7.6, 7.0, SKIN);

      ell(35, 42, 12.6, 12.2, SKIN);
      ell(27.5, 46.5, 7.2, 6.8, SKIN);
      ell(41.5, 45.5, 5.8, 7.0, SKIN);
      ell(36, 32, 11.4, 4.8, SKIN);

      // Four softly spread tapered fingers (~11px..58px height -> 48-55px total = 78-82% occ!)
      cap(27.5, 31, 25, 14, 3.6, 2.8, SKIN); // index
      cap(34.5, 29, 34.5, 11, 3.7, 2.9, SKIN); // middle
      cap(41, 30, 43, 14, 3.5, 2.7, SKIN); // ring
      cap(46.5, 35, 51, 22, 3.0, 2.4, SKIN); // pinky

      // Expressive swaying thumb
      cap(23.5, 46.5, 14.5 + thumbSway * 0.4, 35 - thumbSway * 0.9, 4.4, 3.1, SKIN);
      ell(14.5 + thumbSway * 0.4, 34.5 - thumbSway * 0.9, 3.1, 3.3, SKIN);

      // Soft finger joint creases
      for (const [fx, fy] of [[26, 22], [34.5, 20], [42, 22], [49, 28]]) {
        px(fx - 1, fy, CREASE); px(fx, fy, CREASE); px(fx + 1, fy, CREASE);
      }

      // Subtle tactile calluses at finger bases
      for (const [cx, cy] of [[28, 31.5], [34.5, 30.5], [41, 31.5]]) {
        px(cx, cy, CALLUS); px(cx + 1, cy, CALLUS);
      }

      // Shimmering golden mystic palm lines!
      traceGoldenLine([[25, 36.5], [28.5, 38.5], [31, 42], [31.5, 47], [30, 52]], sweep);
      traceGoldenLine([[25, 36.5], [30, 37], [35, 38.5], [40, 40.5], [44.5, 42.5]], (sweep + 0.3) % 1.15);
      traceGoldenLine([[45, 35.5], [40, 34], [35.5, 34], [31, 33.5], [27.5, 33]], (sweep + 0.6) % 1.15);
      traceGoldenLine([[35, 52], [35, 46], [34.5, 40.5], [34.5, 35.5]], (sweep + 0.15) % 1.15);
    });

    // Crisp floating sparkle tracking along lifeline curve!
    const lPts = [[25, 36.5], [28.5, 38.5], [31, 42], [31.5, 47], [30, 52]];
    const idx = Math.floor(Math.max(0, Math.min(0.999, sweep / 1.15)) * lPts.length);
    const [sx, sy] = lPts[idx];
    const r = (f % 16 < 10) ? 2 : 1;
    part(() => {
      px(sx, sy, GOLD[3]);
      for (let k = 1; k <= r; k++) {
        px(sx - k, sy, k === r ? GOLD[2] : GOLD[3]);
        px(sx + k, sy, k === r ? GOLD[2] : GOLD[3]);
        px(sx, sy - k, k === r ? GOLD[2] : GOLD[3]);
        px(sx, sy + k, k === r ? GOLD[2] : GOLD[3]);
      }
    }, CK);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return callus_palm_lifeline_16bit;
},
function(){
const bamboo_leaf_zongzi_16bit = (() => {
  // 笹の葉で包んだ三角の中華ちまき 12fps・48コマ
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CK = rgb("#251728");
  const LEAF_TOP = ["#1b4729", "#2a6938", "#439448", "#6ec260", "#a6e088"].map(rgb);
  const LEAF_SH = ["#112e1d", "#1c472b", "#2d693a", "#478a4a"].map(rgb);
  const RICE = ["#c9bfa6", "#e8dfc8", "#fffbf0"].map(rgb);
  const RED = ["#66101e", "#9e1c2c", "#d63b45", "#ff7c75", "#ffc4ba"].map(rgb);
  const STEAM_OUT = rgb("#7e7b9e");
  const STEAM_IN = rgb("#f7f9ff");
  const STEAM_SH = rgb("#d4ddf0");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.6));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.2) px(x + dx, y + dy, typeof c === "function" ? c(dx, dy, u) : c);
        }
      }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, typeof c === "function" ? c(x, y, u, v) : c);
      }
    }
  }
  function part(draw, edge = CK) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(1, bx0 - 1), y0 = Math.max(1, by0 - 1);
    const x1 = Math.min(N - 2, bx1 + 1), y1 = Math.min(N - 2, by1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) {
          main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pick(r, l) {
    return r[Math.floor(Math.max(0, Math.min(0.999, l)) * r.length)];
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = f / 48 * Math.PI * 2;
    main.fill(0);

    // Delicate curling white steam wisps rising steadily from warm zongzi!
    part(() => {
      for (let s = 0; s < 3; s++) {
        const bx = 23 + s * 11;
        for (let k = 0; k < 15; k++) {
          const p = ((k / 15) + (f / 24) + s * 0.31) % 1;
          if (p > 0.85) continue;
          const sy = 26 - p * 17;
          const sx = bx + Math.sin(p * Math.PI * 2.4 + t + s * 1.4) * 2.2;
          const r = 1.6 - p * 0.7;
          ell(sx, sy, r, r * 0.9, (x, y, u, v) => v > 0.3 ? STEAM_SH : STEAM_IN);
        }
      }
    }, STEAM_OUT);

    // Ground contact shadow ellipse underneath triangular leaf base
    ell(34, 57, 20, 3.2, rgb("#251728"));

    // 3D Tetrahedral Bamboo Leaf Zongzi!
    // Back/right shaded folded leaf flap
    part(() => {
      poly([[35, 22], [57, 46], [42, 57], [28, 43]], (x, y) => {
        // Bamboo parallel leaf veins angled parallel to right ridge
        const v = (x * 0.65 - y * 0.75);
        const vein = (Math.floor(v) % 3 === 0);
        const grad = 0.68 - (x - 35) * 0.015 - (y - 22) * 0.012;
        return pick(LEAF_SH, grad + (vein ? -0.18 : 0.06));
      });
      // Folded bottom leaf tail tucking slightly under right edge
      poly([[50, 48], [59, 49], [52, 56], [46, 54]], (x, y) => pick(LEAF_SH, 0.45 + (56 - y) * 0.05));
    });

    // Main sunlit front-left triangular face
    part(() => {
      poly([[35, 21], [10, 52], [43, 58], [39, 41]], (x, y) => {
        const u = (x - 10) / 34, v = (y - 21) / 37;
        // Parallel diagonal bamboo leaf veins sweeping down-left
        const diag = (x * 0.7 + y * 0.72);
        const vein = (Math.floor(diag) % 4 === 0);
        let l = 0.88 - v * 0.36 - u * 0.14;
        if (vein) l -= 0.18;
        if (y < 29 && x > 28 && x < 36) l += 0.14;
        return pick(LEAF_TOP, l);
      });

      // Tiny overlapping outer bamboo leaf collar crease across center
      poly([[35, 21], [18, 43], [27, 47], [40, 32]], (x, y) => {
        const diag = (x * 0.62 - y * 0.78);
        const vein = (Math.floor(diag) % 3 === 0);
        return pick(LEAF_TOP, 0.92 - (y - 21) * 0.016 - (vein ? 0.16 : 0));
      });

      // Small peek of warm sticky rice visible inside a natural leaf overlap seam!
      px(26, 48, RICE[2]); px(27, 48, RICE[2]); px(27, 49, RICE[1]);
      px(28, 49, RICE[2]); px(28, 50, RICE[0]);
      // Crisp leaf fold specular ridge along main tetrahedral edge
      seg(34, 23, 14, 49, 0.6, LEAF_TOP[4]);
    });

    // Subtle right overlap fold highlight connecting front ridge to apex
    part(() => {
      poly([[35, 21], [41, 31], [43, 58], [36, 44]], (x, y) => {
        const diag = (x * 0.8 - y * 0.45);
        return pick(LEAF_TOP, 0.68 - (y - 21) * 0.015 - (Math.floor(diag) % 4 === 0 ? 0.16 : 0));
      });
    });

    // Bold crimson-red twine cord wrapping tightly around the triangular pyramid!
    part(() => {
      // Main diagonal strap wrapping across front-left to bottom-right
      seg(22, 37, 45, 52, 1.5, (dx, dy) => dy < 0 ? RED[3] : dy > 0 ? RED[0] : RED[2]);
      // Crossing upper strap wrapping down across top face
      seg(38, 28, 21, 55, 1.4, (dx, dy) => dx < 0 ? RED[3] : dx > 0 ? RED[0] : RED[2]);
      // Horizontal waist cord cinching near center
      seg(15, 46, 51, 46, 1.1, (dx, dy) => dy < 0 ? RED[3] : RED[1]);
    });

    // Cute knotted bow resting cleanly on the front face in its own crisp outlined layer!
    part(() => {
      const sway = Math.sin(t) * 1.6;
      const kx = 33, ky = 43;
      ell(kx - 4.8, ky - 1.6, 3.8, 2.4, (x, y, u, v) => v < -0.2 ? RED[4] : v > 0.35 ? RED[0] : RED[2]);
      px(kx - 4, ky - 1, CK);
      ell(kx + 4.8, ky - 1.6, 3.8, 2.4, (x, y, u, v) => v < -0.2 ? RED[4] : v > 0.35 ? RED[0] : RED[2]);
      px(kx + 4, ky - 1, CK);
      seg(kx - 1, ky + 1, kx - 5 + sway, ky + 9, 1.3, (dx, dy) => dy < 0 ? RED[3] : RED[1]);
      seg(kx + 1, ky + 1, kx + 6 + sway * 1.15, ky + 10, 1.3, (dx, dy) => dy < 0 ? RED[3] : RED[1]);
      ell(kx, ky, 2.4, 2.2, (x, y, u, v) => v < -0.3 ? RED[4] : u > 0.3 ? RED[0] : RED[2]);
    });

    // Subtle sheen sparkle gliding on glossy bamboo leaf apex
    if (f >= 10 && f < 22) {
      const r = [0, 1, 2, 1, 0][Math.min(4, Math.floor((f - 10) / 2.4))];
      const sx = 28, sy = 32;
      part(() => {
        px(sx, sy, STEAM_IN);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, LEAF_TOP[4]); px(sx + k, sy, LEAF_TOP[4]);
          px(sx, sy - k, LEAF_TOP[4]); px(sx, sy + k, LEAF_TOP[4]);
        }
      }, CK);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_leaf_zongzi_16bit;
}
]);
