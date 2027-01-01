window.pixelBatch("9581-16bit",[
function(){
const furn_stool_step_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#2b1815";
  let buf = new Array(S * S);
  const sparkles = [];
  const rgbCache = {};

  function setP(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function poly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) {
          const col = typeof fn === "function" ? fn(x, y) : fn;
          if (col) setP(x, y, col);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) setP(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function layer(fn, edge = K) {
    const prev = buf;
    const tmp = new Array(S * S);
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!tmp[i] && edge && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge;
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function woodGrain(x, y, base, dark, light, seed) {
    const w = Math.sin((x + seed) * 0.24 + Math.sin(y * 0.55) * 0.8) + Math.sin((y + seed * 0.4) * 1.15);
    if (w > 1.35) return light;
    if (w < -1.15) return dark;
    return base;
  }
  function star(x, y, r) {
    if (r < 0) return;
    sparkles.push([x, y, "#ffffff"]);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? "#ffe89e" : "#fff9e0";
      sparkles.push([x - k, y, col], [x + k, y, col], [x, y - k, col], [x, y + k, col]);
    }
  }
  function sheen(x, y, pos, width) {
    const d = Math.abs((x + y * 0.9) - pos);
    if (d < width * 0.38) return "#fff6d6";
    if (d < width) return "#f7d48c";
    return null;
  }

  function render(f) {
    const t = f / 48;
    const sweepTop = 26 + t * 92;
    const sweepLow = 18 + ((t + 0.14) % 1) * 96;

    // Back far leg hidden under upper step
    layer(() => {
      poly([[47, 24], [54, 24], [56, 48], [48, 49]], (x, y) => {
        if (y < 29) return "#4a2718";
        return x > 52 ? "#5e331e" : "#703e24";
      });
    });

    // Under-step rear cross brace
    layer(() => {
      poly([[22, 34], [50, 32], [50, 40], [22, 42]], (x, y) => (y < 36 ? "#472517" : "#5e331f"));
    });

    // Left interior leg behind lower step
    layer(() => {
      poly([[15, 36], [23, 36], [22, 57], [13, 57]], (x, y) => {
        if (y < 41) return "#4f2a1a";
        return x > 18 ? "#693820" : "#804728";
      });
    });

    // Right side contoured A-frame panel with cute arch cutout
    layer(() => {
      poly([[31, 20], [56, 17], [60, 50], [52, 51], [49, 41], [42, 41], [39, 53], [29, 54]], (x, y) => {
        const bevel = x > 55 ? "#a96734" : x < 34 ? "#7d4525" : null;
        if (bevel) return bevel;
        if (y < 24) return "#6b3920";
        if (y > 46 && x < 42) return "#824926";
        return woodGrain(x, y, "#9e5d2e", "#7f4723", "#bd793e", 7);
      });
      // Arched inner bevel shadow
      seg(42, 41, 49, 41, "#5c2f1a");
      seg(40, 43, 41, 49, "#6e3920");
      seg(50, 42, 52, 50, "#c28044");
      // Wooden dowel pegs
      for (const [dx, dy] of [[37, 26], [51, 24], [35, 45], [55, 43]]) {
        setP(dx, dy, "#522917");
        setP(dx + 1, dy, "#522917");
        setP(dx, dy + 1, "#d99d59");
      }
      // Foot wear trim
      seg(30, 52, 38, 51, "#66361d");
      seg(52, 49, 59, 48, "#66361d");
    });

    // Front-left side cheek supporting lower step
    layer(() => {
      poly([[11, 34], [34, 34], [38, 58], [29, 59], [26, 49], [19, 49], [16, 59], [8, 59]], (x, y) => {
        if (y < 38) return "#7a4224";
        if (x > 31) return "#c78646";
        if (x < 12) return "#8d502b";
        return woodGrain(x, y, "#b06d36", "#8c5128", "#cc8c4e", 19);
      });
      seg(19, 49, 26, 49, "#5c2f1a");
      seg(17, 51, 16, 58, "#784122");
      seg(27, 50, 29, 58, "#d99f5c");
      // Dowels
      for (const [dx, dy] of [[15, 42], [29, 42]]) {
        setP(dx, dy, "#522917");
        setP(dx + 1, dy, "#e3ab68");
      }
      seg(9, 57, 16, 57, "#66361d");
      seg(29, 57, 37, 56, "#66361d");
    });

    // Lower step riser panel (connecting under upper step to lower tread)
    layer(() => {
      poly([[14, 24], [34, 24], [34, 36], [14, 36]], (x, y) => {
        if (y < 28) return "#592d19";
        return woodGrain(x, y, "#874b26", "#6b381d", "#a66433", 12);
      });
      seg(14, 34, 34, 34, "#4a2515");
    });

    // Lower step front tread
    layer(() => {
      poly([[10, 32], [35, 31], [44, 41], [15, 43]], (x, y) => {
        const gl = sheen(x, y, sweepLow, 4.2);
        if (gl) return gl;
        if (y <= 34) return "#b37039";
        return woodGrain(x, y, "#d1904f", "#ad6a33", "#e8b46d", 3);
      });
      // Plank join line
      seg(12, 37, 40, 36, "#8c4f26");
      seg(12, 38, 40, 37, "#f0c884");
      // Front thick edge bevel
      poly([[15, 43], [44, 41], [44, 46], [15, 48]], (x, y) => {
        if (y === 43 || y === 42) return "#f2ca85";
        if (x > 39) return "#99572a";
        return y > 45 ? "#874b26" : "#b87539";
      });
      // End-grain side bevel
      poly([[10, 32], [15, 43], [15, 48], [10, 37]], (x, y) => (y < 38 ? "#9e5c2c" : "#7d4421"));
      // Cute corner bevel sheen
      seg(16, 43, 42, 41, "#ffe4a6");
      // Two tiny flush peg heads on tread
      setP(20, 35, "#784121"); setP(21, 35, "#f0c884");
      setP(32, 34, "#784121"); setP(33, 34, "#f0c884");
    });

    // Cast shadow from lower tread onto front legs
    seg(12, 48, 36, 47, "#63321b");

    // Upper step tread (hero focal surface)
    layer(() => {
      poly([[22, 11], [53, 9], [60, 19], [28, 22]], (x, y) => {
        const gl = sheen(x, y, sweepTop, 5.2);
        if (gl) return gl;
        if (y > 19) return "#ebb971";
        return woodGrain(x, y, "#d99a56", "#b87338", "#f0c882", 25);
      });
      // Central plank groove
      seg(25, 16, 56, 14, "#945428");
      seg(25, 17, 56, 15, "#f5d393");
      // Left top bevel highlight
      seg(23, 12, 52, 10, "#fae2ac");
      // Front edge apron face
      poly([[28, 22], [60, 19], [60, 25], [28, 28]], (x, y) => {
        if (y <= 22) return "#f7da9c";
        if (x > 54) return "#99582b";
        return y >= 25 ? "#8c4f26" : "#be7a3d";
      });
      // Left short edge face
      poly([[22, 11], [28, 22], [28, 28], [22, 17]], (x, y) => (y < 18 ? "#a66431" : "#804623"));
      // Edge pegs
      setP(32, 14, "#7d4321"); setP(33, 14, "#f5d496");
      setP(48, 13, "#7d4321"); setP(49, 13, "#f5d496");
      // Bright sun bevel lip
      seg(29, 22, 59, 19, "#fff0c4");
    });

    // Subtle warm sun glints synced to sheen passing
    if (f >= 11 && f <= 18) star(41, 13, [0, 1, 2, 3, 2, 1, 0, 0][f - 11]);
    if (f >= 28 && f <= 35) star(27, 36, [0, 1, 2, 2, 1, 0, 0, 0][f - 28]);
    if (f >= 4 && f <= 11) star(27, 17, [0, 1, 2, 1, 0, 0, 0, 0][f - 4]);
  }

  function flush() {
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const sp of sparkles) {
      const [sx, sy, col] = sp;
      if (sx >= 2 && sy >= 2 && sx < S - 2 && sy < S - 2) out[sy * S + sx] = col;
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let rgb = rgbCache[c];
      if (!rgb) { const n = parseInt(c.slice(1), 16); rgb = rgbCache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
      d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf = new Array(S * S);
    sparkles.length = 0;
    render(f);
    flush();
    return cv;
  };
})();
return furn_stool_step_16bit;
},
function(){
const furn_bedside_lamp_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let buf = new Array(S * S);
  const fx = [];
  const rgbCache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) put(x, y, c);
        }
      }
    }
  }
  function layer(fn, edge = K) {
    const prev = buf;
    const tmp = new Array(S * S);
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!tmp[i] && edge && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge;
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function bayer(x, y) {
    return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
  }
  function glowStar(x, y, r, outer) {
    if (r < 0) return;
    fx.push([x, y, "#ffffff"]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? outer : "#fff8d6";
      fx.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    const pulse = 0.5 + 0.5 * Math.sin((f / 48) * Math.PI * 2);
    const orbPal = pulse > 0.72
      ? ["#d6a97c", "#ecc799", "#fae0b6", "#fff2d1", "#fffbe8", "#ffffff"]
      : pulse > 0.35
      ? ["#c7956d", "#e3b584", "#f5d4a2", "#ffebc2", "#fff6db", "#fffef5"]
      : ["#b5805d", "#d4a272", "#ebbf8d", "#f7dab0", "#ffedd0", "#fff7e8"];

    const woodShadow = pulse > 0.6 ? "#6b3b20" : "#5e321b";
    const woodMid = pulse > 0.6 ? "#a86736" : "#995a2d";
    const woodRim = pulse > 0.6 ? "#f2be77" : "#dfa25d";

    // Tiny curled power cord tucked neatly on the right base edge
    layer(() => {
      const pts = [[46, 55], [49, 56], [52, 57], [54, 59], [53, 61], [50, 61]];
      for (const [cx, cy] of pts) {
        put(cx, cy, "#4a3e4d"); put(cx + 1, cy, "#635568"); put(cx, cy + 1, "#352c38");
      }
    });

    // Turned wooden pedestal base
    layer(() => {
      // Bottom rounded wooden skirt
      ellipse(34, 56, 17, 6.2, (x, y, u, v) => {
        if (y > 58) return "#4a2417";
        if (u > 0.45) return woodShadow;
        if (u < -0.35 && v < 0.2) return "#c78144";
        return woodMid;
      });
      // Pedestal cylinder body
      for (let y = 44; y <= 55; y++) {
        const w = 13.5 + (y - 44) * 0.32;
        for (let x = Math.round(34 - w); x <= Math.round(34 + w); x++) {
          const u = (x - 34) / w;
          let col = woodMid;
          if (y === 45 || y === 46) col = u > 0.5 ? "#874a24" : woodRim;
          else if (u < -0.55) col = "#c98547";
          else if (u < -0.25) col = "#d99a59";
          else if (u > 0.52) col = woodShadow;
          else if (u > 0.22) col = "#7d4423";
          if ((y === 50 || y === 53) && Math.abs(u) < 0.7) col = "#703c1f";
          put(x, y, col);
        }
      }
      // Curved upper wooden cradle lip receiving warm light from globe
      ellipse(34, 45, 14.5, 4.4, (x, y, u, v) => {
        if (v < -0.1) return "#4f2718";
        return Math.abs(u) < 0.55 ? "#ffe0a3" : woodRim;
      });
      // Cute warm brass toggle switch on front of wooden base
      ellipse(34, 52, 2.5, 2.2, (x, y, u, v) => (v < -0.2 ? "#fff0a6" : u > 0.3 ? "#8c5c19" : "#d9a234"));
    });

    // Subtle soft warm light-halo rim dots hugging the moon orb during high pulse
    if (pulse > 0.48) {
      const n = pulse > 0.8 ? 16 : 8;
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + f * 0.04;
        const dist = pulse > 0.82 ? 22.8 : 21.8;
        const hx = Math.round(34 + Math.cos(a) * dist);
        const hy = Math.round(28 + Math.sin(a) * dist);
        if (hy < 44 && (k % 2 === 0 || pulse > 0.78)) fx.push([hx, hy, "#ffebb8"]);
      }
    }

    // Hero moon frosted glass globe
    layer(() => {
      const cx = 34, cy = 28, rx = 19.6, ry = 19.2;
      ellipse(cx, cy, rx, ry, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        // Soft warm internal core + subtle upper-left highlight
        const core = 0.25 + 0.62 * z + 0.24 * Math.max(0, -0.45 * u - 0.55 * v);
        // Bottom bounce light from base lamp emitter
        const botGlow = v > 0.52 && Math.abs(u) < 0.62 ? 0.14 * (1 - Math.abs(u)) : 0;
        // Moon crater texture modulation
        let tex = 0;
        const c1 = (x - 41) * (x - 41) + (y - 25) * (y - 25);
        const c2 = (x - 28) * (x - 28) + (y - 35) * (y - 35);
        const c3 = (x - 39) * (x - 39) + (y - 36) * (y - 36);
        const c4 = (x - 24) * (x - 24) + (y - 21) * (y - 21);
        const c5 = (x - 33) * (x - 33) + (y - 16) * (y - 16);
        if (c1 < 22) tex -= 0.14;
        else if (c2 < 14) tex -= 0.12;
        else if (c3 < 9) tex -= 0.11;
        else if (c4 < 12) tex -= 0.08;
        else if (c5 < 7) tex -= 0.09;
        // Subtle crater bright lower rim
        if (c1 >= 18 && c1 < 26 && y > 26 && x < 42) tex += 0.08;
        if (c2 >= 11 && c2 < 17 && y > 36) tex += 0.07;

        const lum = Math.max(0, Math.min(0.99, core + botGlow + tex + bayer(x, y) * 0.18));
        const idx = Math.floor(lum * orbPal.length);
        return orbPal[Math.max(0, Math.min(orbPal.length - 1, idx))];
      });

      // Crisp glossy curved glass reflection on upper-left of glass sphere
      ellipse(24, 19, 3.8, 5.2, (x, y, u, v) => {
        if (u + v > 0.35 || u < -0.75) return null;
        return "#ffffff";
      });
      put(22, 26, "#ffffff");
      put(23, 27, "#fffef0");
    }, "#4a2c38");

    // Dark recessed shadow strip where globe nests into wooden base collar
    for (let x = 22; x <= 46; x++) {
      const curve = Math.round(Math.pow((x - 34) / 14, 2) * 2);
      put(x, 45 - curve, "#381c18");
    }

    // Subtle floating night-sparkle stars gently breathing near globe
    const s1 = [0, 1, 2, 2, 1, 0];
    if (f >= 4 && f <= 9) glowStar(12, 17, s1[f - 4], "#ffe896");
    if (f >= 20 && f <= 25) glowStar(56, 20, s1[f - 20], "#ffe896");
    if (f >= 36 && f <= 41) glowStar(53, 38, s1[f - 36], "#ffd980");
    if (f >= 12 && f <= 16) glowStar(13, 37, [0, 1, 1, 0, 0][f - 12], "#ffe896");
  }

  function flush() {
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [sx, sy, col] of fx) {
      if (sx >= 2 && sy >= 2 && sx < S - 2 && sy < S - 2) out[sy * S + sx] = col;
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let rgb = rgbCache[c];
      if (!rgb) { const n = parseInt(c.slice(1), 16); rgb = rgbCache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
      d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf = new Array(S * S);
    fx.length = 0;
    render(f);
    flush();
    return cv;
  };
})();
return furn_bedside_lamp_16bit;
},
function(){
const app_dishwasher_mini_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let buf = new Array(S * S);
  const rgbCache = {};

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function box(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
        if (c) dot(x + i, y + j, c);
      }
    }
  }
  function rrect(x, y, w, h, r, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i : i >= w - r ? i - (w - r - 1) : 0;
        const dy = j < r ? r - j : j >= h - r ? j - (h - r - 1) : 0;
        if (dx * dx + dy * dy <= r * r + 0.5) {
          const c = typeof fn === "function" ? fn(x + i, y + j, i, j) : fn;
          if (c) dot(x + i, y + j, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) dot(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    const prev = buf;
    const tmp = new Array(S * S);
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!tmp[i] && edge && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge;
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }

  function render(f) {
    const phase = (f / 48) * Math.PI * 2;
    // Slight lively body hum bounce every half cycle
    const hum = (f % 12 === 0 || f % 12 === 6) ? 0 : 0;

    // Tiny rubber feet
    part(() => {
      box(14, 57, 6, 3, (x, y, i) => (i > 3 ? "#1f1d28" : "#403c52"));
      box(41, 57, 6, 3, (x, y, i) => (i > 3 ? "#1f1d28" : "#403c52"));
      box(51, 54, 5, 3, "#2a2736");
    });

    // 3/4 side panel (right depth face)
    part(() => {
      for (let y = 12; y <= 55; y++) {
        const t = (y - 12) / 43;
        const x0 = 49, x1 = Math.round(58 - t * 2);
        const yOff = y - Math.round(t * 2);
        for (let x = x0; x <= x1; x++) {
          let c = x > 54 ? "#8a9eb5" : "#a8bdd4";
          if (y < 16) c = "#d4e2ef";
          else if (y > 49) c = "#70859c";
          dot(x, yOff, c);
        }
      }
      // Subtle side ventilation slits
      for (let k = 0; k < 4; k++) {
        seg(52, 34 + k * 3, 55, 33 + k * 3, "#5a6d85");
      }
    });

    // Top angled white lid surface
    part(() => {
      for (let j = 0; j < 7; j++) {
        const x0 = 11 + j;
        const x1 = 50 + j;
        for (let x = x0; x <= x1; x++) {
          dot(x, 15 - j, j > 4 ? "#ffffff" : j > 1 ? "#eef5fa" : "#d9e6f2");
        }
      }
      // Subtle water fill cap on top
      oval(42, 12, 3.5, 1.5, (x, y, u, v) => (v < 0 ? "#85b8d9" : "#bddaf0"));
    });

    // Front main white chassis
    part(() => {
      rrect(9, 15 + hum, 42, 43, 4, (x, y, i, j) => {
        if (i < 3) return "#ffffff";
        if (j < 2) return "#f7fbff";
        if (i > 38) return "#99afc7";
        if (j > 39) return "#8ea4bd";
        return "#dce8f2";
      });
      // Door outer seam line
      seg(10, 49, 49, 49, "#7d93ad");
      seg(10, 50, 49, 50, "#f2f8fc");
    });

    // Lower sleek control panel bar (NO TEXT, just minimalist LED dots & tactile buttons)
    part(() => {
      box(12, 51, 36, 5, (x, y, i, j) => (j === 0 ? "#2f3d52" : j === 4 ? "#1d2736" : "#3a4b63"));
      // Indicator LED dots (pulsing cyan glow!)
      const ledOn = Math.sin(phase * 2) > 0;
      dot(16, 53, ledOn ? "#6ef7ff" : "#2f9eb0");
      dot(17, 53, ledOn ? "#d4feff" : "#56c9db");
      dot(21, 53, "#7ce8a6");
      // Tiny tactile blank rounded buttons
      for (const bx of [28, 34, 40]) {
        box(bx, 52, 4, 3, (x, y, i, j) => (j === 0 ? "#b8cce0" : "#6c829c"));
      }
    }, "#1f2a38");

    // Recessed door handle bar across top of the glass door
    part(() => {
      box(15, 18, 30, 3, (x, y, i, j) => (j === 0 ? "#687e99" : j === 2 ? "#ffffff" : "#9db3cc"));
    }, "#42546b");

    // Large rounded transparent dark-blue wash glass
    const wx = 13, wy = 23, ww = 34, wh = 24;
    part(() => {
      rrect(wx, wy, ww, wh, 3, (x, y, i, j) => {
        if (i === 0 || j === 0) return "#1a2b42";
        if (i === ww - 1 || j === wh - 1) return "#53789e";
        return j < 7 ? "#1d3a5c" : j < 15 ? "#264e78" : "#1e3d61";
      });

      // Lower spinning blue spray arm inside chamber
      const armShift = Math.round(Math.sin(f * Math.PI / 6) * 8);
      const armL = 30 - Math.abs(armShift) - 4;
      const armR = 30 + Math.abs(armShift) + 4;
      seg(armL, 43, armR, 43, "#54b8e6");
      seg(armL, 44, armR, 44, "#2c73a6");
      box(29, 42, 3, 3, "#8ce0ff");

      // Dish rack wire bar
      seg(15, 41, 45, 41, "#7b9bb8");
      for (const rx of [18, 26, 34, 41]) seg(rx, 37, rx, 41, "#6282a1");

      // Two gleaming tilted white ceramic plates with sky-blue rims
      const drawPlate = (cx, cy, tilt) => {
        oval(cx, cy, 6.2, 8.2, (x, y, u, v) => {
          const inner = (u + tilt * 0.15) * (u + tilt * 0.15) + v * v;
          if (u > 0.72) return "#8faec9";
          if (inner < 0.35) return "#e2effa";
          if (inner > 0.72 && u < 0.25) return "#ffffff";
          return u < 0 ? "#f5fbff" : "#bad2e6";
        });
        // Crisp rim accent
        oval(cx - 1, cy, 5.2, 7.2, (x, y, u, v) => {
          const d = u * u + v * v;
          return d > 0.72 && d < 0.94 && u < 0.4 ? "#73bbe6" : null;
        });
      };
      drawPlate(23, 34, 1);
      drawPlate(35, 34, 1);

      // Dynamic water spray arcs shooting upward from spray arm!
      const sprayTick = f % 12;
      for (let k = 0; k < 5; k++) {
        const sx = 18 + k * 6;
        const h = 5 + ((sprayTick + k * 3) % 7) * 1.8;
        const bend = Math.sin(phase * 2 + k * 1.2) * 2;
        for (let t = 0; t <= h; t += 1) {
          if ((Math.floor(t) + sprayTick + k) % 3 === 0) continue;
          const px = sx + bend * (t / 12);
          const py = 42 - t;
          if (px > wx + 1 && px < wx + ww - 2 && py > wy + 1 && py < wy + wh - 2) {
            dot(px, py, t > h - 2 ? "#ffffff" : "#8cecff");
          }
        }
      }

      // Lively bouncing foam bubbles & water splashes behind the glass
      const bubbles = [
        [18, 28, 2.0, 0], [27, 26, 2.6, 8], [39, 28, 2.3, 16],
        [43, 34, 1.8, 24], [16, 36, 1.6, 32], [31, 32, 2.2, 40],
        [22, 39, 1.4, 12], [40, 39, 1.7, 28]
      ];
      for (const [bx, by, br, off] of bubbles) {
        const lt = (f + off) % 24;
        if (lt > 19) continue;
        const popR = lt < 4 ? br * (lt / 4) : lt > 16 ? br * 1.15 : br;
        const dy = Math.sin((lt / 20) * Math.PI) * -3.5;
        const dx = Math.sin((lt / 10) * Math.PI + off) * 1.5;
        const cx = bx + dx, cy = by + dy;
        if (lt > 16) {
          // Burst pop sparkle!
          dot(cx - 2, cy, "#ffffff"); dot(cx + 2, cy, "#ffffff");
          dot(cx, cy - 2, "#b8f7ff"); dot(cx, cy + 2, "#b8f7ff");
        } else {
          oval(cx, cy, popR, popR, (x, y, u, v) => {
            if (x <= wx || x >= wx + ww - 1 || y <= wy || y >= wy + wh - 1) return null;
            const d = u * u + v * v;
            if (u < -0.15 && v < -0.15 && d < 0.45) return "#ffffff";
            return d > 0.65 ? "#c9f7ff" : "#67d7f7";
          });
        }
      }

      // Scattered crisp splashing water specks
      for (let i = 0; i < 8; i++) {
        const sx = wx + 4 + ((i * 11 + f * 5) % (ww - 8));
        const sy = wy + 4 + ((i * 7 + f * 4) % (wh - 9));
        dot(sx, sy, (i + f) % 2 === 0 ? "#ffffff" : "#99f0ff");
      }

      // Subtle diagonal glass glare streaks
      for (let j = 0; j < wh - 4; j++) {
        const gx = wx + 5 + Math.floor(j * 0.45);
        if (j < 11) {
          dot(gx, wy + 2 + j, "#e8f8ff");
          dot(gx + 1, wy + 2 + j, "#b0e4fa");
        }
        if (j > 4 && j < 13) dot(wx + 24 + Math.floor(j * 0.4), wy + j, "#9fdbf5");
      }
    }, "#26364d");

    // Tiny glossy drop gleam at glass frame corner
    dot(15, 25, "#ffffff"); dot(16, 25, "#ffffff");
  }

  function flush() {
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let rgb = rgbCache[c];
      if (!rgb) { const n = parseInt(c.slice(1), 16); rgb = rgbCache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
      d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf = new Array(S * S);
    render(f);
    flush();
    return cv;
  };
})();
return app_dishwasher_mini_16bit;
},
function(){
const app_electric_griddle_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let buf = new Array(S * S);
  const steamPts = [];
  const sparkles = [];
  const rgbCache = {};

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function poly(pts, fn) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        let hit = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const xi = pts[i][0], yi = pts[i][1] - 0.01;
          const xj = pts[j][0], yj = pts[j][1] - 0.01;
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    const prev = buf;
    const tmp = new Array(S * S);
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!tmp[i] && edge && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge;
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function curl(bx, by, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 4 + 48) % 12 >= 7) continue;
      const sx = Math.round(bx + Math.sin(k * 0.48 - f * Math.PI / 12 + seed) * 1.9);
      const sy = Math.round(by - k);
      steamPts.push([sx, sy]);
      if (k < h - 3) steamPts.push([sx + 1, sy]);
    }
  }
  function glint(x, y, r, col) {
    if (r < 0) return;
    sparkles.push([x, y, "#ffffff"]);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : "#fff5cc";
      sparkles.push([x - k, y, c], [x + k, y, c], [x, y - k, c], [x, y + k, c]);
    }
  }

  function render(f) {
    // Little dark rubber feet
    part(() => {
      oval(15, 57, 3.5, 2, "#2e2838");
      oval(53, 57, 3.5, 2, "#2e2838");
    });

    // Side retro handles (chrome/silver ears)
    part(() => {
      poly([[5, 34], [11, 32], [11, 41], [5, 41]], (x, y) => (y < 36 ? "#edf4fa" : y > 39 ? "#6b7d94" : "#a8bcd1"));
      poly([[57, 32], [63, 34], [63, 41], [57, 41]], (x, y) => (y < 36 ? "#dce8f2" : y > 39 ? "#56687f" : "#91a6bd"));
    });

    // Red retro rounded enamel body skirt
    part(() => {
      poly([[7, 39], [61, 39], [59, 55], [56, 57], [12, 57], [9, 55]], (x, y) => {
        if (y < 42) return "#f05c56";
        if (x < 13 && y < 52) return "#ff8b7d";
        if (x > 52) return "#7a1423";
        if (y > 53) return "#851728";
        return "#cc2b39";
      });
      // Glossy horizontal enamel reflection strip
      seg(11, 44, 29, 44, "#ffa89c");
      seg(13, 45, 22, 45, "#ffd9d1");
      // Metallic trim belt
      seg(8, 49, 60, 49, "#9cb0c7");
      seg(8, 50, 60, 50, "#e6eff7");
      // Retro temperature slider bezel on front-right
      poly([[40, 51], [54, 51], [54, 55], [40, 55]], (x, y) => (y === 51 ? "#2b2029" : "#4a3b47"));
      seg(42, 53, 52, 53, "#1f151d");
      // Warm glowing indicator dot + chrome slider knob
      px(36, 53, "#ff9933"); px(37, 53, "#ffe47a");
      poly([[45, 51], [49, 51], [49, 55], [45, 55]], (x, y) => (y < 53 ? "#fff4eb" : "#bccbd9"));
    });

    // Upper red outer lip rim framing the cast-iron plate
    part(() => {
      poly([[11, 22], [57, 22], [62, 39], [6, 39]], (x, y) => {
        if (y < 25) return "#ff8f80";
        if (x < 14) return "#ed5a52";
        if (x > 54) return "#8f192a";
        return "#cf2c3a";
      });
    });

    // Recessed dark cast-iron takoyaki plate with 6 generous circular wells
    part(() => {
      poly([[13, 24], [55, 24], [58, 38], [10, 38]], (x, y) => {
        if (y < 26) return "#24202c";
        if (y > 35) return "#4a4559";
        return "#322e3d";
      });

      const shineX = ((f % 24) / 24) * 58 + 5;
      // 3 cols x 2 rows of plump glossy takoyaki!
      const balls = [
        [21, 27, 5.4, 4.4], [34, 27, 5.6, 4.4], [47, 27, 5.4, 4.4],
        [19, 34, 6.0, 4.8], [34, 34, 6.2, 4.8], [49, 34, 6.0, 4.8]
      ];
      for (const [cx, cy, rx, ry] of balls) {
        // Dark cooking well shadow ring
        oval(cx, cy + 1, rx + 0.9, ry + 0.7, "#1a1622");
        // Crispy golden-brown round ball
        oval(cx, cy - 0.5, rx, ry, (x, y, u, v) => {
          // Glossy sweeping glaze highlight
          const gloss = Math.abs((x - shineX) + (y - cy) * 0.5) < 1.7 && v < 0.1;
          if (gloss && v < -0.1) return "#fff6cf";
          // Sauce cap covering top dome
          const inSauce = v < 0.12 + Math.sin(u * 5.2) * 0.12;
          if (inSauce) {
            if (u < -0.25 && v < -0.35) return gloss ? "#ffffff" : "#8c4a32";
            return u > 0.3 ? "#3b1710" : "#592618";
          }
          // Crispy golden batter underside
          if (u < -0.2) return "#f2a94b";
          if (u > 0.35 || v > 0.45) return "#8f3f16";
          return "#d17326";
        });
        // Wavy cream mayonnaise drizzle across each takoyaki
        px(cx - 2, cy - 2, "#fff5d6"); px(cx - 1, cy - 1, "#fff5d6");
        px(cx, cy - 2, "#fff5d6"); px(cx + 1, cy - 1, "#fff5d6"); px(cx + 2, cy - 2, "#fff5d6");
        // Aonori green seaweed specks + bonito flake dab
        px(cx - 1, cy - 2, "#45b04f");
        px(cx + 1, cy - 2, "#6ee062");
        px(cx, cy - 3, "#e8a864");
        // Tiny golden oil highlight at bottom well edge
        if ((f + Math.round(cx)) % 10 < 5) px(cx - 3, cy + 2, "#ffd578");
      }
    }, "#1f1520");

    // Rising cozy steam curls drifting above the hot plate
    curl(21, 22, 13, f, 0);
    curl(34, 21, 16, f, 1);
    curl(47, 22, 13, f, 2);

    // Sparkling glaze glints popping in rhythm across the takoyaki!
    if (f >= 6 && f <= 12) glint(20, 26, [0, 1, 2, 2, 1, 0, 0][f - 6], "#ffe896");
    if (f >= 18 && f <= 24) glint(35, 32, [0, 1, 2, 3, 2, 1, 0][f - 18], "#ffe896");
    if (f >= 32 && f <= 38) glint(48, 26, [0, 1, 2, 2, 1, 0, 0][f - 32], "#ffe896");
    if (f >= 40 && f <= 46) glint(20, 33, [0, 1, 2, 1, 0, 0, 0][f - 40], "#ffd980");
  }

  function flush() {
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x < S - 2 && y < S - 2;
    for (const [mx, my] of steamPts) {
      for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = mx + ax, ny = my + ay;
        if (inner(nx, ny) && !out[ny * S + nx]) out[ny * S + nx] = "#9e91ad";
      }
    }
    for (const [mx, my] of steamPts) if (inner(mx, my)) out[my * S + mx] = "#f8f9ff";
    for (const [sx, sy, col] of sparkles) if (inner(sx, sy)) out[sy * S + sx] = col;

    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let rgb = rgbCache[c];
      if (!rgb) { const n = parseInt(c.slice(1), 16); rgb = rgbCache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
      d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf = new Array(S * S);
    steamPts.length = 0;
    sparkles.length = 0;
    render(f);
    flush();
    return cv;
  };
})();
return app_electric_griddle_16bit;
},
function(){
const app_hand_blender_16bit = (() => {
  const S = 68;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  let buf = new Array(S * S);
  const fx = [];
  const rgbCache = {};

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) buf[y * S + x] = c;
  }
  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const px = x0 + t * dx, py = y0 + t * dy;
        const ex = x - px, ey = y - py;
        const w = r0 + (r1 - r0) * t;
        const d = ex * ex + ey * ey;
        if (d <= w * w) {
          // Cross-section normal along tube axis
          const len = Math.sqrt(L);
          const nx = -dy / len, ny = dx / len;
          const u = (ex * nx + ey * ny) / (w || 1);
          const c = typeof fn === "function" ? fn(x, y, t, u) : fn;
          if (c) dot(x, y, c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) {
          const c = typeof fn === "function" ? fn(x, y, u, v) : fn;
          if (c) dot(x, y, c);
        }
      }
    }
  }
  function part(fn, edge = K) {
    const prev = buf;
    const tmp = new Array(S * S);
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!tmp[i] && edge && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge;
      }
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }

  function render(f) {
    const buzz = (f % 4 === 1) ? 1 : 0;
    const angle = (f / 12) * Math.PI * 2;
    const sx = 24 + buzz * 0.4;
    const sy = 50;

    // Power cord gracefully curling behind upper handle
    part(() => {
      for (let k = 0; k <= 26; k++) {
        const t = k / 26;
        const cx = 48 + Math.sin(t * Math.PI * 1.4) * 6 + t * 4;
        const cy = 11 + t * 14 + Math.cos(t * Math.PI * 2.2) * 3;
        dot(cx, cy, "#4a4357");
        dot(cx + 1, cy, "#69617a");
        dot(cx, cy + 1, "#2f2938");
      }
    });

    // Subtle swirling frothy foam pool beneath blade guard (gives crisp context & motion)
    part(() => {
      oval(sx, sy + 5, 13.5, 4.8, (x, y, u, v) => {
        const wave = Math.sin(Math.atan2(v, u) * 3 + angle) * 0.14;
        if (u * u + v * v > 0.92 + wave) return null;
        if (v < -0.15) return "#ffffff";
        return u > 0.35 ? "#95d6ed" : "#c7effa";
      });
    }, "#427b96");

    // Flared silver blade guard bell housing (angled dynamically from bottom-left to top-right)
    part(() => {
      // Dark open underside of bell revealing spinning blades
      oval(sx - 0.5, sy + 2.5, 9.2, 4.6, "#1f2836");
      // Spinning metallic blades inside guard!
      const bladeA = angle * 1.5;
      for (let b = 0; b < 3; b++) {
        const a = bladeA + (b * Math.PI * 2) / 3;
        const bx = sx + Math.cos(a) * 6.8;
        const by = sy + 2.3 + Math.sin(a) * 2.6;
        cap(sx, sy + 2.3, bx, by, 1.3, 0.9, (x, y, t) => (b === 0 || t > 0.5 ? "#ffffff" : "#9cb2c9"));
      }
      // Central rivet nut
      oval(sx, sy + 2.3, 1.8, 1.2, "#dce8f5");

      // Brushed stainless-steel flared skirt
      cap(sx + 5, sy - 6, sx, sy + 0.5, 3.6, 9.2, (x, y, t, u) => {
        if (t > 0.72 && (Math.abs(u + 0.35) < 0.17 || Math.abs(u - 0.35) < 0.17)) return "#263142";
        const sheen = u + 0.25 * Math.sin(f * Math.PI / 6);
        if (sheen < -0.45) return "#ffffff";
        if (sheen < -0.15) return "#d8e6f2";
        if (sheen < 0.25) return "#99adc4";
        if (sheen < 0.65) return "#64778f";
        return "#43536b";
      });
      // Outer crisp metallic rim arc
      oval(sx, sy + 0.8, 9.2, 3.4, (x, y, u, v) => {
        if (v < -0.25 || u * u + v * v < 0.6) return null;
        return u < 0 ? "#ffffff" : "#9eb2c7";
      });
    }, "#263042");

    // Long slim brushed stainless-steel shaft
    part(() => {
      cap(40, 29, sx + 5, sy - 6, 3.1, 2.7, (x, y, t, u) => {
        if (u < -0.45) return "#ffffff";
        if (u < -0.05) return "#d2e1f0";
        if (u < 0.4) return "#8ea3ba";
        return "#526378";
      });
    }, "#283245");

    // Chrome locking collar ring joining shaft & white body
    part(() => {
      cap(41.5, 27, 38.5, 31, 4.4, 3.9, (x, y, t, u) => (u < -0.2 ? "#f2f8fc" : u > 0.35 ? "#57687d" : "#9bb0c7"));
    });

    // Sleek ergonomic white handle body angled up-right
    part(() => {
      cap(52, 13, 41.5, 27, 5.2, 4.7, (x, y, t, u) => {
        // Tapered ergonomic waist + glossy plastic shading
        if (u < -0.48) return "#ffffff";
        if (u < -0.05) return "#eef5fa";
        if (u < 0.42) return "#c2d3e3";
        return "#8ba1b8";
      });
      // Rounded cord-boot cap at top
      oval(53, 12, 4.5, 4.0, (x, y, u, v) => (u < -0.2 && v < -0.1 ? "#ffffff" : v > 0.3 ? "#8ea3ba" : "#d9e5f0"));
      // Cute gray non-slip trim strip along back grip
      cap(50, 15, 43, 24, 1.8, 1.6, (x, y, t, u) => (u > 0.1 ? "#63758c" : "#899db3"));
      // Two sleek mint-teal oval control buttons on front face
      oval(47.2, 18.2, 1.9, 2.3, (x, y, u, v) => (v < -0.2 ? "#8bf2eb" : "#2fa1a8"));
      oval(44.2, 22.0, 1.6, 1.9, (x, y, u, v) => (v < -0.2 ? "#a8f7f2" : "#3eb5bd"));
    });

    // Lively spinning foam bubbles & splash droplets flying around the bell guard!
    const drops = [
      [11, 47, 2.2, 0, -1], [37, 45, 2.0, 6, 1], [15, 58, 1.9, 12, -1],
      [34, 58, 2.1, 18, 1], [8, 53, 1.5, 24, -1], [41, 52, 1.6, 30, 1],
      [18, 43, 1.5, 9, -1], [31, 42, 1.4, 21, 1]
    ];
    for (const [dx, dy, r, off, dir] of drops) {
      const lt = (f + off) % 24;
      const prog = lt / 24;
      if (prog > 0.85) continue;
      const x = Math.round(dx + dir * prog * 4);
      const y = Math.round(dy - Math.sin(prog * Math.PI) * 5.5);
      const cr = Math.max(0.8, r * (1 - prog * 0.45));
      if (cr > 1.3) {
        oval(x, y, cr, cr, (px, py, u, v) => (u < -0.1 && v < -0.1 ? "#ffffff" : "#96e2f7"));
        fx.push([x - 2, y, "#4f8fa8"], [x + 2, y, "#4f8fa8"]);
      } else {
        fx.push([x, y, "#ffffff"], [x + 1, y, "#87def7"], [x, y + 1, "#5ca8c4"]);
      }
    }

    // Crisp metallic speed-flash sparkle on spinning guard lip
    const sp = f % 12;
    if (sp < 4) {
      const gx = 18 + sp * 4;
      fx.push([gx, 49, "#ffffff"], [gx - 1, 49, "#c4f3ff"], [gx + 1, 49, "#c4f3ff"], [gx, 48, "#ffffff"], [gx, 50, "#c4f3ff"]);
    }
  }

  function flush() {
    const out = buf.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = K;
      }
    }
    for (const [x, y, col] of fx) {
      if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) out[y * S + x] = col;
    }
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let rgb = rgbCache[c];
      if (!rgb) { const n = parseInt(c.slice(1), 16); rgb = rgbCache[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
      d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf = new Array(S * S);
    fx.length = 0;
    render(f);
    flush();
    return cv;
  };
})();
return app_hand_blender_16bit;
},
function(){
const app_desk_heater_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const BODY = ["#8a8fb0", "#b4bad4", "#d6dbec", "#eef0f8", "#ffffff"];
  const SIDE = ["#6d6f94", "#8b90b2", "#a8aeca", "#c4c9de"];
  const HOT = ["#5a1c24", "#9a2a18", "#e0481a", "#ff7a24", "#ffae3a", "#ffe27a"];
  const KNOB = ["#a8440c", "#e8741a", "#ff9c32", "#ffd36a"];

  function art(t) {
    const glow = 0.5 + 0.5 * wave(t, 16);
    part(() => { rr(11, 54, 9, 6, 2, "#55435f"); rr(32, 54, 10, 6, 2, "#55435f"); });
    part(() => rr(7, 14, 22, 43, 10, cyl(6, 32, SIDE)));
    for (let y = 25; y <= 45; y += 4) line(9, y, 12, y + 1, "#55527a");
    part(() => rr(14, 11, 29, 47, 12, cyl(10, 46, BODY)));
    line(22, 13, 31, 13, W);
    path([[17, 20], [18, 17], [21, 15]], W);
    // 吹き出し口
    part(() => rr(17, 23, 23, 26, 7, "#c4c9de"), "#6d6f94");
    rr(19, 25, 19, 22, 5, (x, y) => {
      const d = Math.hypot((x - 28) / 11, (y - 36) / 12);
      return pick(HOT, (1 - d) * 0.95 + 0.12 + 0.2 * glow, x, y, 0.8);
    });
    for (let y = 29; y <= 43; y += 5) {
      line(19, y, 37, y, "#eef0f8");
      line(19, y + 1, 37, y + 1, "#7a6a8c");
    }
    line(28, 25, 28, 46, "#c4c9de");
    part(() => oval(34, 18, 3, 2.6, ball(34, 18, 3.5, 3, KNOB)), "#6b3210");
    px(34, 16, W);
    rect(22, 17, 3, 2, t % 16 < 11 ? "#ff5a2a" : "#b8401c");
    px(22, 17, t % 16 < 11 ? "#ffd36a" : "#d8603a");
    line(18, 52, 39, 52, "#ff9c32");
    line(19, 53, 38, 53, "#c4621a");
  }

  function fx(t) {
    [[24, 0], [35, 5], [46, 9]].forEach(([y0, ph]) => {
      part(() => {
        for (let x = 46; x <= 62; x++) {
          const s = ((x - t + ph) % 16 + 16) % 16;
          if (s > 11) continue;
          const y = y0 + Math.sin((x - t) * Math.PI / 8 + ph) * 2.2 + (x - 46) * (y0 - 35) * 0.014;
          px(x, y, s > 8 ? "#fff0a8" : "#ffae3a");
          if (s > 1) px(x, y + 1, s > 9 ? "#ffc94a" : "#ff7a24");
        }
      }, "#b4411a");
    });
    star(53, 14, 2.6 * pulse(t, 4, 9, 13, 18), "#ffb83a", "#b4411a");
    star(58, 56, 2.6 * pulse(t, 26, 31, 35, 40), "#ffb83a", "#b4411a");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_desk_heater_16bit;
},
function(){
const app_electric_fan_stand_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WHITE = ["#8a8fb0", "#b4bad4", "#d6dbec", "#eef0f8", "#ffffff"];
  const BLUE = ["#173a8c", "#2358c4", "#2f82e8", "#55b4ff", "#a8e2ff"];
  const CX = 29, CY = 24, SEG = Math.PI * 2 / 5;

  function art(t) {
    // 台座
    part(() => oval(CX, 57, 16, 3.5, "#8a8fb0"));
    part(() => oval(CX, 54.5, 15, 3.5, ball(CX, 53, 18, 7, WHITE)));
    part(() => rect(CX - 2, 41, 5, 13, cyl(CX - 2, CX + 3, WHITE)));
    part(() => rr(CX - 4, 45, 9, 5, 2, cyl(CX - 4, CX + 5, WHITE)));
    rect(19, 57, 3, 2, "#2f82e8"); px(19, 57, "#a8e2ff");
    rect(28, 58, 3, 2, "#3ac46a"); px(28, 58, "#b0f4c0");
    rect(37, 57, 3, 2, "#ff6a5a"); px(37, 57, "#ffc4b8");
    // ガードの枠と奥の網
    part(() => oval(CX, CY, 19, 19, ball(CX, CY, 24, 24, WHITE)));
    oval(CX, CY, 16.4, 16.4, "#8a8fb0");
    oval(CX, CY, 15.6, 15.6, (x, y) => (Math.round(Math.hypot(x - CX, y - CY)) % 4 === 0 ? "#b4c2e4" : "#d4defa"));
    // 五枚羽根（1コマで18度回転）
    const rot = t * Math.PI / 10;
    oval(CX, CY, 15, 15, (x, y) => {
      const r = Math.hypot(x - CX, y - CY);
      const a = Math.atan2(y - CY, x - CX) - rot - r * 0.075;
      const m = ((a % SEG) + SEG) % SEG;
      const width = 0.86;
      if (m < width) {
        const u = m / width;
        if (r > 15 - 4.5 * Math.pow(Math.abs(u * 2 - 1), 3)) return null;
        if (u < 0.1 || u > 0.9) return BLUE[0];
        if (u < 0.3) return BLUE[1];
        if (u < 0.55) return BLUE[2];
        if (u < 0.78) return r > 9 ? BLUE[4] : BLUE[3];
        return BLUE[3];
      }
      return m < width + 0.17 && r < 13 && r > 5 ? "#9cc0f2" : null;
    });
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + Math.PI / 8;
      line(CX + Math.cos(a) * 9, CY + Math.sin(a) * 9, CX + Math.cos(a) * 16, CY + Math.sin(a) * 16, "#eef0f8");
    }
    path([[14, 17], [17, 12], [22, 8]], W);
    part(() => oval(CX, CY, 4.2, 4.2, ball(CX, CY, 5, 5, WHITE)), "#4a4a78");
    oval(CX, CY, 1.5, 1.5, "#2f82e8");
    px(CX - 1, CY - 1, "#a8e2ff");
  }

  function fx(t) {
    [[12, 2], [24, 7], [36, 11]].forEach(([y0, ph], k) => {
      part(() => {
        for (let x = 52; x <= 62; x++) {
          const s = ((x - t + ph) % 12 + 12) % 12;
          if (s > 7) continue;
          const y = y0 + Math.sin((x - t) * Math.PI / 6 + k * 2) * 1.6 + (k - 1) * (x - 52) * 0.2;
          px(x, y, s > 4 ? W : "#8cd8ff");
          if (s > 2 && s < 7) px(x, y + 1, "#55b4ff");
        }
      }, "#2a6cb4");
    });
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_electric_fan_stand_16bit;
},
function(){
const app_futon_dryer_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WHITE = ["#8a8fb0", "#b4bad4", "#d6dbec", "#eef0f8", "#ffffff"];
  const TUBE = ["#7c80a6", "#a2a8c6", "#c4c9de", "#e2e6f4", "#ffffff"];
  const KNOB = ["#a8440c", "#e8741a", "#ff9c32", "#ffd36a"];
  const HOSE = bez([20, 36], [12, 5], [47, 2], [49, 26], 90);

  function hose() {
    for (const p of HOSE) oval(p[0], p[1], 3.8, 3.8, "#a2a8c6");
    let s = 0;
    for (let i = 1; i < HOSE.length; i++) {
      const a = HOSE[i - 1], b = HOSE[i];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      s += len;
      let nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
      if (nx * -0.6 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }
      const groove = s % 3.6 < 1.2;
      for (let k = -3.5; k <= 3.5; k += 0.5) {
        const l = 0.5 + k / 8;
        px(b[0] + nx * k, b[1] + ny * k, groove ? (k > 1 ? "#8e93b5" : "#646890") : pick(TUBE, l + 0.14, 0, 0, 0));
      }
    }
  }

  function art(t) {
    part(() => { rr(10, 55, 7, 6, 2, "#55435f"); rr(29, 55, 7, 6, 2, "#55435f"); });
    part(() => rr(7, 33, 33, 26, 10, grad(36, 62, 10, 34, WHITE, 0.6)));
    line(10, 41, 36, 41, "#a2a8c6");
    line(11, 42, 36, 42, W);
    part(() => rr(14, 32, 13, 6, 2, cyl(14, 27, TUBE)), "#4a4a78");
    part(hose);
    // 吹き出しヘッド
    part(() => poly([[44, 23], [54, 23], [58, 32], [58, 35], [40, 35], [40, 32]], cyl(38, 60, WHITE)));
    line(41, 32, 57, 32, "#a2a8c6");
    for (let x = 43; x <= 55; x += 3) rect(x, 34, 2, 1, t % 12 < 6 ? "#ff7a24" : "#e0581a");
    // 操作ダイヤル
    part(() => oval(17, 50, 5, 5, "#c4c9de"), "#4a4a78");
    oval(17, 50, 3.4, 3.4, ball(17, 50, 4, 4, KNOB));
    line(17, 50, 19, 48, W);
    px(12, 46, "#2f82e8"); px(22, 46, "#ff5a2a");
    for (let y = 46; y <= 52; y += 3) { line(28, y, 35, y, "#6d6f94"); line(28, y + 1, 35, y + 1, W); }
    rect(12, 36, 2, 2, t % 16 < 11 ? "#ff7a24" : "#b4541c");
    line(12, 56, 34, 56, "#ff9c32");
  }

  function fx(t) {
    [[44, -0.14, 0], [50, 0.03, 4], [55, 0.2, 8]].forEach(([x0, spread, ph]) => {
      part(() => {
        for (let y = 39; y <= 61; y++) {
          const s = ((y - t + ph) % 16 + 16) % 16;
          if (s > 11) continue;
          const x = x0 + Math.sin((y - t) * Math.PI / 8 + ph) * 1.8 + (y - 39) * spread;
          px(x, y, s > 8 ? "#fff0a8" : "#ffae3a");
          if (s > 1) px(x + 1, y, s > 9 ? "#ffc94a" : "#ff7a24");
        }
      }, "#b4411a");
    });
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_futon_dryer_16bit;
},
function(){
const app_mini_radio_clock_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const CREAM = ["#a87a4a", "#cca470", "#e8c690", "#f8e0b0", "#fff4d6"];
  const WOOD = ["#4a2418", "#7a4024", "#a86434", "#d8945a"];
  const SILVER = ["#6a7294", "#a6b0cc", "#d0d8ea", "#ffffff"];

  function art(t) {
    const beat = t % 12 < 3;
    part(() => { rr(13, 54, 9, 7, 2, WOOD[1]); rr(46, 54, 9, 7, 2, WOOD[1]); });
    move(0, beat ? -1 : 0, () => {
      // アンテナ
      part(() => line(48, 26, 59, 9, "#d0d8ea", 2), "#3a3458");
      part(() => oval(60, 9, 2.5, 2.5, ball(60, 9, 3, 3, ["#c42a2a", "#ef5a44", "#ff9a80"])));
      part(() => { rr(27, 21, 8, 5, 2, WOOD[2]); rr(37, 21, 8, 5, 2, "#e8741a"); });
      line(29, 22, 32, 22, WOOD[3]); line(39, 22, 42, 22, "#ffb860");
      part(() => rr(7, 24, 54, 33, 10, grad(52, 62, 16, 24, CREAM, 0.7)));
      line(16, 26, 46, 26, "#fffdf0");
      path([[9, 36], [10, 30], [14, 27]], "#fffdf0");
      line(12, 53, 56, 53, "#b4824a");
      // スピーカー
      part(() => oval(23, 40, 12, 12, ball(23, 40, 15, 15, WOOD)), "#3a1c18");
      oval(23, 40, 9.5, 9.5, "#3c2436");
      for (let y = 32; y <= 48; y += 3) {
        for (let x = 15; x <= 31; x += 3) {
          const sx = x + ((y / 3) & 1);
          if (Math.hypot(sx - 23, y - 40) < 9) { px(sx, y, "#c89466"); px(sx, y + 1, "#1e1020"); }
        }
      }
      const r = beat ? 4.6 : 3.8;
      part(() => oval(23, 40, r, r, ball(23, 40, r + 1, r + 1, ["#2e1c34", "#5a4668", "#8a749c", "#c4b0d4"])), "#1e1020");
      // 青い表示窓（棒グラフ）
      part(() => rr(38, 29, 18, 13, 3, "#c4c9de"), "#5a3a28");
      rr(39, 30, 16, 11, 2, grad(39, 41, 55, 30, ["#123a8c", "#1c58b8", "#2a78d8"], 1));
      for (let k = 0; k < 5; k++) {
        const h = 2 + Math.round(3 + 3 * Math.sin(t * Math.PI / 6 * (k % 2 ? 1 : 2) + k * 1.7));
        rect(41 + k * 3, 40 - h, 2, h, (x, y) => (y === 40 - h ? W : "#7ae8ff"));
      }
      line(40, 31, 45, 31, "#8ac8ff");
      part(() => oval(42, 49, 3.6, 3.6, ball(42, 49, 4.5, 4.5, WOOD)), "#3a1c18");
      part(() => oval(52, 49, 3.6, 3.6, ball(52, 49, 4.5, 4.5, SILVER)), "#3a3458");
      line(42, 49, 40, 47, "#ffe0b0");
      line(52, 49, 54, 47, "#3a3458");
    });
  }

  function fx(t) {
    for (const d of [0, 6]) {
      const p = (t + d) % 12;
      const r = 5 + p * 0.6;
      part(() => {
        for (let a = 3.5; a <= 4.6; a += 0.08) {
          px(16 + Math.cos(a) * r, 24 + Math.sin(a) * r, p < 6 ? "#ffd84a" : "#ffac3a");
        }
      }, "#a8501c");
    }
    for (const [x0, d, c] of [[24, 0, "#ffd84a"], [34, 12, "#7ae8ff"], [42, 6, "#ff9ab0"]]) {
      const p = (t + d) % 24;
      if (p > 17) continue;
      const x = x0 + Math.sin(p * 0.5) * 2, y = 17 - p * 0.65;
      part(() => { rect(x, y, 2, 2, c); px(x, y, W); }, "#7a4a6a");
    }
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_mini_radio_clock_16bit;
},
function(){
const app_water_flosser_16bit = (() => {
  const N = 68;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(N, N);
  const screen = new Uint32Array(image.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cache = {};
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cur = main, ox = 0, oy = 0;

  function col(h) {
    let v = cache[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = cache[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const sx = x + ox, sy = y + oy;
    if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (v) cur[sy * N + sx] = col(v);
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function rr(x, y, w, h, r, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) {
      const e = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
      const cut = e > 0 ? Math.round(r - Math.sqrt(Math.max(0, r * r - e * e))) : 0;
      for (let i = cut; i < w - cut; i++) px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(x, y, 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function path(p, c, w = 1) {
    for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w);
  }
  function bez(a, b, c, d, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return out;
  }
  // 明暗は左上からの光。ramp は暗い順
  function pick(ramp, l, x, y, d) {
    const n = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * ramp.length + n * d);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function ball(cx, cy, rx, ry, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return pick(ramp, 0.1 + 0.9 * Math.max(0, -0.48 * u - 0.6 * v + 0.64 * z), x, y, d);
    };
  }
  function cyl(x0, x1, ramp, d = 0.5) {
    return (x, y) => {
      const u = (x - x0) / (x1 - x0) * 2 - 1;
      return pick(ramp, Math.max(0, Math.cos((u + 0.38) * 1.18)), x, y, d);
    };
  }
  function grad(x0, y0, x1, y1, ramp, d = 0.8) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    return (x, y) => pick(ramp, ((x - x0) * dx + (y - y0) * dy) / len, x, y, d);
  }
  function move(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  // 部品ごとに別の層へ描き、輪郭を付けてから重ねる
  function part(draw, edge = K) {
    temp.fill(0);
    cur = temp; draw(); cur = main;
    const e = edge ? col(edge) : 0;
    for (let i = N; i < N * N - N; i++) {
      if (temp[i]) main[i] = temp[i];
      else if (e && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function rim() {
    temp.set(main);
    const e = col(K);
    for (let i = N; i < N * N - N; i++) {
      if (!temp[i] && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = e;
    }
  }
  function star(x, y, r, tip = "#ffe45c", edge = K) {
    r = Math.round(r);
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) {
        const c = Math.abs(i) === r ? tip : W;
        px(x + i, y, c); px(x, y + i, c);
      }
      if (r > 2) rect(x - 1, y - 1, 3, 3, W);
    }, edge);
  }
  function pulse(t, a, b, c, d) { return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c))); }
  function wave(t, p, ph = 0) { return Math.sin(t / p * Math.PI * 2 + ph); }

  const WHITE = ["#8a8fb0", "#b4bad4", "#d6dbec", "#eef0f8", "#ffffff"];
  const BLUE = ["#1c4a9c", "#2a6cc8", "#3a92ec", "#6cc0ff"];
  const WATER = ["#2a78c4", "#3a9ce0", "#5cbcf0", "#8cdcfc"];

  function art(t) {
    part(() => rr(8, 45, 45, 15, 6, grad(48, 66, 14, 45, WHITE, 0.6)));
    line(12, 47, 48, 47, W);
    line(10, 56, 50, 56, "#3a92ec");
    line(11, 57, 49, 57, "#1c4a9c");
    // 透明タンク
    part(() => rr(12, 17, 22, 30, 4, (x, y) => {
      const surface = 26 + Math.round(Math.sin(t * Math.PI / 12 + x * 0.38));
      if (y < surface) return x < 16 ? "#f4fdff" : "#d8f0fc";
      if (y === surface) return "#e4fbff";
      return pick(WATER, 0.95 - (y - surface) / 24 - (x - 12) / 80, x, y, 0.9);
    }), "#23406e");
    for (let i = 0; i < 4; i++) {
      const rise = (t * 0.75 + i * 4.5) % 18;
      const x = 18 + i * 4 + Math.round(Math.sin(rise * 0.6 + i)), y = 45 - rise;
      if (y > 29) { px(x, y, "#e4fbff"); if (i % 2) { px(x + 1, y, "#b4ecff"); px(x, y + 1, "#b4ecff"); } }
    }
    line(15, 20, 15, 40, W);
    line(16, 21, 16, 32, "#f4fdff");
    line(31, 29, 31, 42, "#1e68b4");
    for (let y = 30; y <= 42; y += 4) line(27, y, 29, y, "#e4fbff");
    part(() => rr(10, 11, 26, 8, 3, cyl(10, 36, WHITE)));
    line(13, 16, 32, 16, "#a2a8c6");
    // ハンドルと受け台
    part(() => bez([33, 40], [42, 34], [34, 55], [44, 46], 30).forEach(p => rect(p[0], p[1], 2, 2, "#8e93b5")), "#3a3458");
    part(() => rr(42, 28, 9, 22, 4, cyl(42, 51, WHITE)));
    part(() => rr(43, 35, 7, 10, 2, cyl(42, 51, BLUE)), "#1c3a78");
    line(44, 38, 48, 38, "#8cd4ff"); line(44, 41, 48, 41, "#8cd4ff");
    oval(46, 31.5, 1.6, 1.6, "#ff7a90"); px(45, 31, "#ffd0da");
    part(() => rr(40, 45, 13, 6, 2, cyl(40, 53, WHITE)), "#4a4a78");
    part(() => path([[46, 26], [46, 22], [49, 18]], "#d0d8ea", 2), "#3a3458");
    // 操作部
    part(() => oval(17, 52, 3.4, 3.4, ball(17, 52, 4, 4, BLUE)), "#1c3a78");
    line(17, 52, 19, 50, W);
    part(() => rr(24, 50, 7, 4, 2, "#c4c9de"), "#4a4a78");
    line(25, 51, 29, 51, "#eef0f8");
    const on = Math.floor(t / 8) % 3;
    for (let i = 0; i < 3; i++) rect(35 + i * 4, 51, 2, 2, i === on ? "#4ae8a0" : "#8e93b5");
  }

  function fx(t) {
    part(() => {
      for (let i = 0; i <= 13; i++) {
        const x = 50 + i * 0.6, y = 16 - i * 0.8;
        const s = (((i - t) % 4) + 4) % 4;
        px(x, y, s === 0 ? W : "#7ad8ff");
        px(x + 1, y, s === 1 ? "#e4fbff" : "#3aacf4");
      }
    }, "#1a5ca8");
    for (let i = 0; i < 6; i++) {
      const p = (t + i * 2) % 12;
      if (p < 1) continue;
      const a = [-2.9, -0.1, -2.2, 0.55, -1.35, 0.1][i];
      const x = 58 + Math.cos(a) * p * 0.62, y = 7 + Math.sin(a) * p * 0.42 + p * p * 0.07;
      part(() => {
        px(x, y, "#e4fbff"); px(x, y + 1, "#5cc4fc");
        if (p < 7) px(x + 1, y + 1, "#5cc4fc");
      }, "#2272b8");
    }
    star(55, 24, 3 * pulse(t, 6, 11, 15, 20), "#9ce8ff", "#2272b8");
    star(40, 14, 3 * pulse(t, 28, 33, 37, 42), "#9ce8ff", "#2272b8");
  }
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    cur = main; ox = 0; oy = 0;
    art(t);
    rim();
    fx(t);
    screen.set(main);
    ctx.putImageData(image, 0, 0);
    return canvas;
  };
})();
return app_water_flosser_16bit;
}
]);
