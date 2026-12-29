window.pixelBatch("7081-16bit",[
function(){
const tea_harvest_basket_girl_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#211924", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.5 * ex - 0.85 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = ["#d49a79", "#f0bea0", "#ffd9bd"];
  const HAIR = ["#1d1824", "#2f273b", "#4b3e5c"];
  const KASURI = ["#1a274a", "#263c6e", "#385796"];
  const RED = ["#8f1b2e", "#c92c3e", "#f0545e"];
  const KERCHIEF = ["#cbd6e6", "#e8eff7", "#ffffff"];
  const BAMBOO = ["#694722", "#966936", "#c2914d", "#e3ba76"];
  const TEA = ["#2f6626", "#4f9436", "#7cc24a", "#b0e673"];

  function scene(f) {
    const ph = f * Math.PI / 24;
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    const leftPick = Math.sin(ph * 2);
    const rightPick = Math.sin(ph * 2 + Math.PI);
    const blink = (f >= 20 && f <= 22);

    // Woven bamboo tea basket worn at hip / back-right
    part(() => {
      ell(47, 45 + bob * 0.5, 9.5, 8.8, BAMBOO);
      // Horizontal woven bamboo strips
      for (let y = 39; y <= 51; y += 3) {
        seg(39, y + bob * 0.5, 55, y + bob * 0.5, "#6b4722");
      }
      for (let x = 40; x <= 54; x += 3) {
        seg(x, 38 + bob * 0.5, x, 52 + bob * 0.5, "#7d5529");
      }
      // Fresh heap of picked young green tea leaves inside basket rim
      ell(47, 37 + bob * 0.5, 7.6, 3.6, TEA);
      ell(47, 38 + bob * 0.5, 8.4, 2.0, ["#7a5226", "#b88442"]);
    }, K);

    // Legs & white tabi-style boots
    part(() => {
      cap(26, 52, 25, 59, 3.0, 2.8, "#1e2e54");
      cap(36, 52, 37, 59, 3.0, 2.8, "#1e2e54");
      ell(24, 60, 3.6, 2.1, ["#d6dde8", W]);
      ell(38, 60, 3.6, 2.1, ["#d6dde8", W]);
    }, K);

    // Indigo kasuri kimono body with tiny white cross-ikat speckles
    ox = 0; oy = bob;
    part(() => {
      poly([[21, 31], [41, 31], [44, 54], [18, 54]], KASURI);
      // Crisp white kasuri cross-dash woven pattern
      for (let y = 35; y <= 51; y += 5) {
        for (let x = 22 + ((y / 5) % 2) * 3; x <= 40; x += 6) {
          px(x, y, "#d9e8fa"); px(x - 1, y, "#9cb9e3"); px(x + 1, y, "#9cb9e3");
          px(x, y - 1, "#9cb9e3"); px(x, y + 1, "#9cb9e3");
        }
      }
      // White under-collar V neck
      seg(26, 30, 31, 36, W);
      seg(36, 30, 31, 36, W);
      // Bright crimson sash obi + crossed tasuki sleeve cords
      seg(23, 31, 39, 44, RED[1]); seg(24, 31, 40, 44, RED[2]);
      seg(39, 31, 23, 44, RED[1]); seg(38, 31, 22, 44, RED[2]);
      // Wide waist obi belt
      poly([[20, 44], [42, 44], [42, 48], [20, 48]], RED);
      // Cute red-trimmed white work apron peeking at front
      poly([[25, 48], [37, 48], [38, 55], [24, 55]], ["#ced8e6", "#eef4fa"]);
    }, K);

    // Cheerful face & white headscarf (ane-san-kaburi)
    part(() => {
      // Back dark hair bob
      ell(31, 23, 11.2, 10.2, HAIR);
      // Round cheerful face
      ell(31, 24, 9.2, 8.6, SKIN);
      // Side bangs
      poly([[21, 18], [41, 18], [41, 23], [36, 20], [31, 23], [26, 20], [21, 23]], HAIR);
      // Rosy cheeks
      px(24, 26, "#f5969d"); px(25, 26, "#f5969d");
      px(37, 26, "#f5969d"); px(38, 26, "#f5969d");
      // Eyes + joyful tiny smile
      if (blink) {
        seg(26, 24, 28, 24, K); seg(34, 24, 36, 24, K);
      } else {
        px(27, 23, K); px(27, 24, K); px(27, 23, "#4d3852");
        px(35, 23, K); px(35, 24, K);
        px(26, 24, K); px(34, 24, K);
        px(27, 23, W); px(35, 23, W);
      }
      px(30, 27, "#a3574b"); px(31, 28, "#a3574b"); px(32, 27, "#a3574b");
    }, K);

    // Crisp folded white ane-san-kaburi headscarf tied neatly on crown
    part(() => {
      area(19, 8, 43, 21, (x, y) => {
        const dx = (x - 31) / 11.5, dy = (y - 17) / 8.5;
        if (dx * dx + dy * dy > 1) return null;
        if (y > 19) return null;
        const l = -0.35 * dx - 0.55 * dy;
        if (y > 17 && Math.abs(dx) < 0.92) return "#b8c7db";
        return tone(KERCHIEF, Math.floor((l + 0.55) / 1.2 * KERCHIEF.length));
      });
      // Cute tied bow knot ears perched on top-left corner of headscarf
      ell(21, 13, 3.0, 2.2, KERCHIEF, -0.5);
      ell(25, 10, 2.8, 2.0, KERCHIEF, 0.4);
      // Soft indigo stitched trim stripe along headscarf front edge
      seg(22, 18, 40, 18, "#4c6a9c");
    }, K);

    // Rhythmic picking arms moving back and forth above fresh tea bush
    const lx = 17 + leftPick * 2.2, ly = 39 + Math.abs(leftPick) * 2.8;
    const rx = 40 - rightPick * 1.5, ry = 38 + Math.abs(rightPick) * 2.2;
    part(() => {
      // Left sleeve + hand
      cap(22, 34, lx + 2, ly, 3.3, 2.4, KASURI);
      ell(lx, ly, 2.5, 2.3, SKIN);
      // Right sleeve + hand
      cap(39, 34, rx - 1, ry, 3.3, 2.4, KASURI);
      ell(rx, ry, 2.5, 2.3, SKIN);
    }, K);
    ox = 0; oy = 0;

    // Foreground vibrant green tea bush sprouts being harvested
    part(() => {
      ell(16, 52, 8.5, 6.2, ["#254f1d", "#3d7a2c", "#5ea33b"]);
      ell(14, 48, 5.2, 4.0, TEA);
      ell(20, 50, 4.2, 3.2, TEA);
      // Bright tender top tea buds swaying lightly
      const b1 = Math.round(leftPick * 1.2);
      ell(14, 43 + b1 * 0.4, 2.2, 3.1, "#b0e673");
      ell(19, 45 - b1 * 0.3, 2.0, 2.8, "#94d957");
      px(14, 41 + b1 * 0.4, "#d7f59d");
    }, "#1c3816");

    // Tiny plucked fresh tea sprout arcing cheerily into the basket!
    const p = (f % 24) / 24;
    if (p > 0.15 && p < 0.85) {
      const t = (p - 0.15) / 0.7;
      const fx = 16 + t * 31;
      const fy = 40 - Math.sin(t * Math.PI) * 14 + t * -2;
      px(fx, fy, "#b0e673"); px(fx + 1, fy, "#7cc24a");
      px(fx, fy - 1, "#d9f79c");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return tea_harvest_basket_girl_16bit;
},
function(){
const magnetic_dressup_bear_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1f1d30", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function rrect(x0, y0, x1, y1, rad, pal) {
    area(x0, y0, x1, y1, (x, y) => {
      const cx = x < x0 + rad ? x0 + rad : x > x1 - rad ? x1 - rad : x;
      const cy = y < y0 + rad ? y0 + rad : y > y1 - rad ? y1 - rad : y;
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy > rad * rad + 0.3) return null;
      if (typeof pal === "string") return pal;
      const t = (x - x0) / (x1 - x0) * 0.35 + (y - y0) / (y1 - y0) * 0.65;
      return tone(pal, Math.floor((1 - t) * pal.length));
    });
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const BOARD = ["#2b67b5", "#3d82d1", "#5ba1eb", "#85c0f7"];
  const BEAR = ["#693b1f", "#8f552e", "#b87544", "#d69865"];
  const RED = ["#8c182a", "#bf263a", "#e6434e", "#ff7878"];
  const CREAM = ["#d9c2a3", "#f0dec2", "#fff5e3"];

  function scene(f) {
    // Magnetic playboard card (royal blue with white rim & dashed stitch border)
    part(() => {
      // Board bottom edge thickness
      rrect(8, 13, 60, 59, 6, "#1f4987");
      // Glossy front blue magnetic surface
      rrect(8, 10, 60, 56, 6, BOARD);
      // Inner pale dotted stitch frame
      for (let x = 13; x <= 55; x += 4) {
        px(x, 14, "#c9e6ff"); px(x + 1, 14, "#c9e6ff");
        px(x, 52, "#c9e6ff"); px(x + 1, 52, "#c9e6ff");
      }
      for (let y = 16; y <= 50; y += 4) {
        px(12, y, "#c9e6ff"); px(12, y + 1, "#c9e6ff");
        px(56, y, "#c9e6ff"); px(56, y + 1, "#c9e6ff");
      }
      // Subtle board sheen diagonal stripe
      for (let i = 0; i < 18; i++) {
        px(15 + i, 12 + Math.floor(i * 0.4), "#9fd0fa");
      }
      // Four decorative brass rivet dots on corners
      for (const [cx, cy] of [[12, 14], [56, 14], [12, 52], [56, 52]]) {
        px(cx, cy, "#ffdf78");
      }
    }, K);

    // 48-frame cycle: red bow hops off side & snaps magnetically onto bear's chest!
    let bowX, bowY, snap = false, bearHop = 0;
    if (f < 14) {
      const t = f / 14;
      const e = 1 - (1 - t) * (1 - t);
      bowX = 48 - e * 14;
      bowY = 42 - Math.sin(t * Math.PI) * 7 - e * 7;
    } else if (f < 30) {
      bowX = 34; bowY = 35;
      if (f <= 18) snap = true;
      if (f >= 14 && f <= 17) bearHop = -1;
    } else if (f < 42) {
      const t = (f - 30) / 12;
      bowX = 34 + t * 14;
      bowY = 35 - Math.sin(t * Math.PI) * 5 + t * 7;
    } else {
      bowX = 48; bowY = 42 + Math.sin((f - 42) * 0.5) * 0.8;
    }

    // Left dress-up magnet piece: cute red pleated dress (white magnet edge)
    part(() => {
      poly([[15, 29], [23, 29], [24, 38], [14, 38]], W);
      poly([[16, 30], [22, 30], [23, 37], [15, 37]], RED);
      // Tiny white strap & pocket dot
      px(17, 30, W); px(21, 30, W);
      px(19, 34, "#ffccd1");
    }, K);

    // Right top dress-up magnet piece: small red knit cap with pompom
    part(() => {
      ell(49, 24, 5.2, 4.0, W);
      ell(49, 24, 4.2, 3.2, RED);
      ell(49, 20, 1.8, 1.8, W);
      px(46, 26, "#ffccd1"); px(48, 26, "#ffccd1"); px(50, 26, "#ffccd1"); px(52, 26, "#ffccd1");
    }, K);

    // Left bottom tiny red magnet boot pair
    part(() => {
      ell(17, 45, 2.8, 2.2, W);
      ell(17, 45, 2.0, 1.5, RED);
      ell(22, 46, 2.8, 2.2, W);
      ell(22, 46, 2.0, 1.5, RED);
    }, K);

    // Center cardboard bear doll (with crisp thin white die-cut magnet border)
    ox = 0; oy = bearHop;
    part(() => {
      // Soft blue drop shadow directly underneath bear on board
      ell(35, 36, 9.5, 16.5, "#1f4987");
      // Die-cut white outer rim
      ell(28, 19, 4.6, 4.6, W);
      ell(40, 19, 4.6, 4.6, W);
      ell(34, 26, 9.8, 8.6, W);
      ell(34, 40, 8.4, 9.6, W);
      ell(26, 37, 3.6, 4.6, W);
      ell(42, 37, 3.6, 4.6, W);
      ell(30, 48, 4.0, 3.8, W);
      ell(38, 48, 4.0, 3.8, W);

      // Brown bear ears, limbs, body, head
      ell(28, 19, 3.6, 3.6, BEAR);
      ell(40, 19, 3.6, 3.6, BEAR);
      ell(28, 19, 1.8, 1.8, CREAM);
      ell(40, 19, 1.8, 1.8, CREAM);
      ell(26, 37, 2.7, 3.6, BEAR, 0.3);
      ell(42, 37, 2.7, 3.6, BEAR, -0.3);
      ell(30, 48, 3.0, 2.9, BEAR);
      ell(38, 48, 3.0, 2.9, BEAR);
      ell(34, 40, 7.2, 8.4, BEAR);
      ell(34, 41, 4.5, 5.2, CREAM);
      ell(34, 26, 8.8, 7.6, BEAR);

      // Cream muzzle, dark nose, joyful button eyes & rosy cheeks
      ell(34, 28, 4.0, 2.8, CREAM);
      px(33, 27, K); px(34, 27, K); px(35, 27, K); px(34, 28, K);
      px(33, 29, "#5c331c"); px(35, 29, "#5c331c");
      // Button eyes
      px(30, 24, K); px(30, 25, K); px(30, 24, "#4a4361");
      px(38, 24, K); px(38, 25, K);
      px(30, 24, W); px(38, 24, W);
      // Rosy blush
      px(27, 27, "#f08d99"); px(28, 27, "#f08d99");
      px(40, 27, "#f08d99"); px(41, 27, "#f08d99");
    }, K);
    ox = 0; oy = 0;

    // Animated snapping red bow tie magnet (with crisp white rim)
    const bx = Math.round(bowX), by = Math.round(bowY);
    part(() => {
      ell(bx - 3, by, 3.3, 2.7, W);
      ell(bx + 3, by, 3.3, 2.7, W);
      ell(bx - 3, by, 2.4, 1.9, RED);
      ell(bx + 3, by, 2.4, 1.9, RED);
      ell(bx, by, 1.7, 1.8, ["#bf263a", "#ff8a8a"]);
    }, K);

    // Subtle magnetic snap sparkle burst right when bow clicks onto chest
    if (snap) {
      const r = f === 15 ? 3 : 2;
      glint(34, 32, W);
      glint(34 - r - 3, 35, "#fff2a6");
      glint(34 + r + 3, 35, "#fff2a6");
      glint(34 - 4, 31 - (r - 1), W);
      glint(34 + 4, 31 - (r - 1), W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return magnetic_dressup_bear_16bit;
},
function(){
const collapsible_silicone_funnel_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#14273b", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const SIL = ["#1e6ca3", "#2b91d4", "#54b8f0", "#8fd7fc", "#c9efff"];
  const CREASE = ["#124973", "#195f91", "#2278b3"];
  const INSIDE = ["#144d78", "#1d6ba3", "#328ec9", "#69bef0"];

  function scene(f) {
    // Smooth 48-frame accordion extension cycle:
    // 0-12: pop open down into tall cone
    // 12-26: hold expanded
    // 26-38: squish flat neatly
    // 38-48: hold flat
    let ext;
    if (f < 12) {
      const t = f / 12;
      // Playful silicone pop overshoot
      ext = t < 0.8 ? (t / 0.8) * 1.08 : 1.08 - ((t - 0.8) / 0.2) * 0.08;
    } else if (f < 26) {
      ext = 1.0;
    } else if (f < 38) {
      const t = (f - 26) / 12;
      ext = 1 - t * t * (3 - 2 * t);
    } else {
      ext = 0.0;
    }
    ext = Math.max(0, Math.min(1.08, ext));

    // Rim sits comfortably around y=19..24 so total height is balanced across fold states
    const rimY = 23 - Math.round(ext * 4);
    const step = 2.0 + ext * 5.2;

    // Small protruding silicone hanging tab with oval cutout on upper-left rim
    part(() => {
      ell(13, rimY - 1, 5.2, 4.0, SIL);
      ell(12, rimY - 1, 1.9, 1.5, K); // hollow loop hole marker
      // Clear inner hole to transparent in post pass by setting null directly
      px(12, rimY - 1, "#214b6e");
    }, K);

    // Bottom tapered narrow pouring spout nozzle
    const spoutY = rimY + step * 4.5 + 3.5;
    part(() => {
      area(28, spoutY - 3, 41, spoutY + 9, (x, y) => {
        const t = (y - (spoutY - 3)) / 11;
        if (t < 0 || t > 1) return null;
        const hw = 6.2 - t * 2.1;
        const dx = (x - 34.5) / hw;
        if (Math.abs(dx) > 1) return null;
        if (y > spoutY + 6.5 + Math.sqrt(Math.max(0, 1 - dx * dx)) * 1.8) return null;
        const l = -0.55 * dx + 0.3 * (1 - t);
        return tone(SIL, Math.floor((l + 0.55) / 1.3 * SIL.length));
      });
      // Gloss dot down left edge of spout
      px(31, spoutY + 1, "#d9f4ff");
      px(31, spoutY + 3, "#a8e3ff");
      // Dark underside nozzle hole
      ell(34.5, spoutY + 7.5, 3.6, 1.3, "#0d3554");
    }, K);

    // Stacked collapsible accordion rings (bottom to top so upper tiers overlap cleanly)
    const tiers = [
      { rx: 9.8, ry: 4.1, idx: 3 },
      { rx: 13.8, ry: 5.4, idx: 2 },
      { rx: 17.8, ry: 6.8, idx: 1 },
      { rx: 21.8, ry: 8.2, idx: 0 }
    ];
    for (const tr of tiers) {
      const ty = rimY + step * (tr.idx + 1);
      // Dark recessed accordion fold crease underside
      part(() => {
        ell(34.5, ty + 1.8, tr.rx * 0.9, tr.ry * 0.95, CREASE);
      }, K);
      // Plump bright silicone pleated ring face
      part(() => {
        ell(34.5, ty, tr.rx, tr.ry, SIL);
        // Glossy silicone specular arc along left-front shoulder of every pleat
        const hx = Math.round(34.5 - tr.rx * 0.52);
        const hy = Math.round(ty + tr.ry * 0.35);
        px(hx, hy, "#e6f8ff");
        px(hx + 2, hy + 1, "#b8e8ff");
      }, K);
    }

    // Thick rigid top pouring collar rim + deep shaded inner funnel throat
    part(() => {
      // Outer rim band thickness
      ell(34.5, rimY + 1.4, 24.5, 10.6, ["#196296", "#2b91d4", "#66c2f5"]);
      // Crisp top silicone lip surface
      ell(34.5, rimY - 0.5, 24.5, 10.0, ["#2b91d4", "#6ec7f7", "#b8e9ff", "#e8f8ff"]);
      // Deep concave funnel interior bowl showing tiered inner ridges
      ell(34.5, rimY + 0.3, 20.6, 7.6, INSIDE);
      ell(34.5, rimY + 1.2, 15.8, 5.5, ["#124973", "#1e6ba3", "#40a0de"]);
      ell(34.5, rimY + 2.0, 10.8, 3.6, ["#0e3b5c", "#175a8a", "#2b86c4"]);
      ell(34.5, rimY + 2.5, 5.2, 1.8, "#08243b");
      // Glossy rim specular dash on front-left edge
      px(17, rimY + 4, W); px(18, rimY + 5, W); px(19, rimY + 5, "#d6f3ff");
      px(21, rimY - 8, W); px(22, rimY - 8, "#d6f3ff"); px(23, rimY - 8, "#a6e1ff");
    }, K);

    // Subtle crisp silicone sheen twinkle when fully popped open or closed
    if (f >= 13 && f <= 19) {
      glint(17, rimY + 4, W);
      if (f >= 15 && f <= 17) {
        glint(16, rimY + 4, "#b8e8ff"); glint(18, rimY + 4, "#b8e8ff");
        glint(17, rimY + 3, "#b8e8ff"); glint(17, rimY + 5, "#b8e8ff");
      }
    }
    if (f >= 39 && f <= 45) {
      glint(48, rimY - 2, W);
      if (f >= 41 && f <= 43) {
        glint(47, rimY - 2, "#b8e8ff"); glint(49, rimY - 2, "#b8e8ff");
        glint(48, rimY - 3, "#b8e8ff"); glint(48, rimY - 1, "#b8e8ff");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return collapsible_silicone_funnel_16bit;
},
function(){
const clover_crown_braid_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#1c2b1e", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.8 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const STEM = ["#245427", "#3a7d39", "#60ad4c", "#90d46a"];
  const LEAF = ["#295e2c", "#428f3d", "#6ec255", "#a4e37b"];
  const PETAL = ["#c9d6cc", "#e6eee6", "#f7faf7", "#ffffff"];

  function drawCloverLeaf(cx, cy, ang) {
    part(() => {
      for (let i = 0; i < 3; i++) {
        const a = ang + (i - 1) * 1.15;
        ell(cx + Math.cos(a) * 3.1, cy + Math.sin(a) * 2.5, 2.7, 2.2, LEAF, a);
      }
      px(cx, cy, "#d1f0a5");
    }, "#1c3b1e");
  }

  function drawWhiteClover(cx, cy, rad) {
    // Round fluffy white clover blossom head made of tiny scalloped florets
    part(() => {
      // Soft green calyx base cup underneath flower
      ell(cx, cy + rad * 0.48, rad * 0.65, rad * 0.42, "#2f6b2e");
      // Fluffy spherical flower base
      ell(cx, cy, rad, rad * 0.88, PETAL);
      // Individual delicate petal bumps & cream-pink shadows
      for (let i = 0; i < 7; i++) {
        const a = i * 0.92;
        const fx = cx + Math.cos(a) * rad * 0.48;
        const fy = cy + Math.sin(a) * rad * 0.36;
        px(fx, fy, i < 3 ? W : "#dce6dc");
      }
      px(cx - 1.2, cy - 1.2, W);
      px(cx + 0.5, cy - 1.4, "#fffdf2");
      px(cx + 0.8, cy + 1.0, "#c2d1c4");
    }, "#526955");
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const floatY = Math.round(Math.sin(ph) * 1.0);
    ox = 0; oy = floatY;

    // Back half of braided clover stem wreath
    part(() => {
      area(8, 17, 60, 56, (x, y) => {
        const u = (x - 34) / 21.8, v = (y - 36) / 14.0;
        const d = Math.sqrt(u * u + v * v);
        if (d < 0.72 || d > 1.08) return null;
        const ang = Math.atan2(v, u);
        // Diagonal woven braid twist pattern along circle
        const twist = Math.sin(ang * 14 + d * 12);
        let idx = twist > 0.35 ? 3 : twist > -0.2 ? 2 : 1;
        if (v < 0 && d > 0.9) idx -= 1;
        if (v > 0.4) idx -= 0;
        return tone(STEM, idx);
      });
    }, K);

    // Three-leaf clover foliage clusters tucked around braided ring
    drawCloverLeaf(16, 30, -2.5);
    drawCloverLeaf(25, 22, -1.8);
    drawCloverLeaf(43, 22, -1.2);
    drawCloverLeaf(52, 31, -0.5);
    drawCloverLeaf(14, 42, 2.4);
    drawCloverLeaf(28, 50, 1.8);
    drawCloverLeaf(44, 49, 1.2);
    drawCloverLeaf(54, 42, 0.5);

    // Crisp woven front stem loop ribbon crossing neatly at lower center
    part(() => {
      cap(31, 49, 25, 53, 1.5, 1.2, STEM);
      cap(37, 49, 43, 53, 1.5, 1.2, STEM);
    }, K);

    // Fluffy white clover blossoms braided evenly around crown
    drawWhiteClover(19, 27, 4.3);
    drawWhiteClover(30, 22, 4.5);
    drawWhiteClover(48, 28, 4.2);
    drawWhiteClover(13, 37, 4.2);
    drawWhiteClover(23, 47, 4.4);
    drawWhiteClover(35, 50, 4.6);
    drawWhiteClover(52, 39, 4.2);
    drawWhiteClover(43, 46, 4.1);

    // New clover blossom gently drifting down & tucking into upper-right weave knot!
    let nx, ny, glintOn = false;
    if (f < 18) {
      const t = f / 18;
      const e = 1 - (1 - t) * (1 - t);
      nx = 46 - e * 6;
      ny = 12 + e * 10 - Math.sin(t * Math.PI) * 3;
    } else if (f < 32) {
      nx = 40; ny = 22;
      if (f <= 24) glintOn = true;
    } else {
      const t = (f - 32) / 16;
      nx = 40 + t * 6;
      ny = 22 - t * 10 - Math.sin(t * Math.PI) * 2;
    }
    part(() => {
      cap(nx, ny + 3, nx + 3, ny + 8, 1.2, 1.0, STEM);
    }, K);
    drawWhiteClover(nx, ny, 4.8);

    // Soft spring breeze sparkle when the new clover settles in
    if (glintOn) {
      glint(nx - 3, ny - 3, W);
      glint(nx - 5, ny - 3, "#e8ffc7"); glint(nx - 1, ny - 3, "#e8ffc7");
      glint(nx - 3, ny - 5, "#e8ffc7"); glint(nx - 3, ny - 1, "#e8ffc7");
    }
    const tw = (f + 22) % 48;
    if (tw >= 8 && tw < 13) {
      glint(22, 46, W);
      if (tw >= 9 && tw < 12) {
        glint(21, 46, "#dff5e0"); glint(23, 46, "#dff5e0");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return clover_crown_braid_16bit;
},
function(){
const archery_release_tab_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#241510", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const LEATHER = ["#4f2612", "#753c1b", "#9e5528", "#c4743b", "#e39c62"];
  const BACK_L = ["#381a0d", "#542a16"];
  const SILVER = ["#5c6978", "#8897a8", "#bac9d9", "#e3eef7", "#ffffff"];
  const STRAP = ["#1c1b24", "#32303d", "#4f4c5e"];

  function scene(f) {
    // 48-frame cycle mimicking a graceful slight draw-back pull tilt
    const ph = f * Math.PI / 24;
    const draw = Math.sin(ph) * 0.5 + 0.5;
    const pullX = Math.round(draw * 2);
    const pullY = Math.round(-draw * 1.2);
    const sheenX = ((f % 36) / 36) * 44;

    ox = pullX; oy = pullY;

    // Elastic black finger retaining loop emerging behind top palm plate
    part(() => {
      area(39, 13, 56, 30, (x, y) => {
        const dx = (x - 46) / 7.8, dy = (y - 21) / 6.5;
        const d = dx * dx + dy * dy;
        if (d > 1 || d < 0.48) return null;
        return STRAP[dx < 0 ? 2 : 1];
      });
      // Small brass locking buckle bead
      ell(53, 18, 2.3, 2.0, ["#94631c", "#deab45", "#ffe494"]);
    }, K);

    // Lower split-finger leather back lining layer (creates crisp thick hide edge)
    part(() => {
      poly([
        [15, 29], [28, 12], [44, 15], [50, 29],
        [43, 47], [34, 59], [27, 57], [28, 42],
        [25, 42], [20, 56], [12, 52]
      ], BACK_L);
    }, K);

    // Main thick saddle-brown leather archery release tab
    part(() => {
      poly([
        [14, 27], [27, 10], [43, 13], [48, 27],
        [41, 45], [32, 57], [26, 55], [27, 38],
        [23, 38], [18, 54], [11, 50]
      ], LEATHER);

      // Clean split notch bevel separating index & middle finger leather flaps
      seg(23, 38, 18, 54, "#3b1b0d");
      seg(27, 38, 26, 55, "#3b1b0d");

      // Subtle pebbled full-grain hide stipple + traveling warm leather polish sheen
      for (let y = 12; y <= 55; y++) {
        for (let x = 12; x <= 47; x++) {
          if (!g[y * S + x]) continue;
          const diag = (x - 12) + (y - 12) * 0.55;
          if (Math.abs(diag - sheenX) < 2.2) {
            if (g[y * S + x] === LEATHER[3] || g[y * S + x] === LEATHER[2]) px(x, y, "#f0b881");
            else if (g[y * S + x] === LEATHER[1]) px(x, y, LEATHER[3]);
          } else if ((x * 13 + y * 29) % 41 === 0) {
            px(x, y, "#633116");
          }
        }
      }

      // Fine ivory saddle stitching tracing outer curve of leather tab
      for (let i = 0; i < 6; i++) {
        px(16 + i * 2, 26 - i * 2, "#f0d7b4");
        px(14 + i * 1.1, 32 + i * 3, "#d9b689");
        px(36 + i * 1.1, 44 - i * 2, "#b58559");
      }
      // Circular finger-cord punched eyelet near upper right leather flank
      ell(41, 20, 2.6, 2.5, "#3d1e10");
      px(41, 20, "#1c0e08");
      // Gloss edge highlight along upper-left cut leather
      seg(15, 27, 27, 11, "#f2bf8a");
    }, K);

    // Sleek sculpted silver metal divider plate & finger spacer
    part(() => {
      // Main curved silver divider chassis bridging top leather & finger split
      poly([[22, 24], [38, 17], [43, 27], [30, 35], [24, 34]], SILVER);
      // Center raised rounded finger-spacer ridge
      ell(27, 36, 4.6, 6.2, SILVER, 0.25);
      // Brushed metal horizontal highlight bands
      seg(25, 25, 38, 19, W);
      seg(26, 28, 39, 22, "#dbe8f5");
      // Two dark hex socket bolts anchoring the plate
      ell(35, 22, 1.5, 1.5, "#384352"); px(35, 22, "#bac9d9");
      ell(28, 29, 1.5, 1.5, "#384352"); px(28, 29, "#bac9d9");
    }, K);

    // Tiny metallic glint on the silver spacer right at full subtle draw
    if (draw > 0.72) {
      glint(30, 22, W);
      if (draw > 0.88) {
        glint(29, 22, "#cbe6ff"); glint(31, 22, "#cbe6ff");
        glint(30, 21, "#cbe6ff"); glint(30, 23, "#cbe6ff");
      }
    }
    if (f >= 18 && f <= 24) {
      glint(20, 22, "#fff2cf");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return archery_release_tab_16bit;
},
function(){
const sea_kelp_air_bladders_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#142117", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const KELP_DARK = ["#1d361d", "#2c4f24", "#45702c", "#6a963a"];
  const KELP_MAIN = ["#2b4a1f", "#416b28", "#628f34", "#8db846", "#b8d968"];
  const BLADDER = ["#7a4f10", "#b87a1c", "#e0a92d", "#fad45c", "#fff09e"];
  const ROCK = ["#2e333d", "#454c59", "#60697a"];

  function drawBlade(baseX, side, len, ph, seed) {
    // Graceful undulating ruffled kelp frond rising beside main stipe
    part(() => {
      for (let k = 0; k < len; k++) {
        const t = k / len;
        const sway = Math.sin(ph + seed - t * 3.1) * (1.5 + t * 5.2);
        const cx = baseX + side * (5 + t * 9.5) + sway;
        const cy = 54 - k;
        const hw = Math.sin(Math.pow(t, 0.72) * Math.PI) * (5.8 + Math.sin(k * 0.45 + seed) * 1.1);
        if (hw < 0.7 || cy < 7 || cy > 59) continue;
        for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx++) {
          const nx = dx / (hw || 1);
          const edgeWave = Math.abs(nx) > 0.78;
          let idx = Math.floor((0.5 - nx * 0.45 + Math.sin(k * 0.25) * 0.15) * KELP_MAIN.length);
          if (edgeWave) idx = Math.max(0, Math.min(4, idx + 1)); // Translucent olive edge
          if (Math.abs(nx) < 0.16) idx = Math.max(0, idx - 1); // Central midrib shadow
          px(cx + dx, cy, tone(side < 0 ? KELP_DARK : KELP_MAIN, idx));
        }
      }
    }, K);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;

    // Small dark seafloor anchor pebble holding the kelp holdfast
    part(() => {
      ell(34, 58, 12.5, 4.2, ROCK);
      px(27, 56, "#7b8699"); px(28, 56, "#7b8699");
      // Tangled holdfast rootlets gripping stone
      for (const rx of [-6, -3, 0, 3, 6]) {
        px(34 + rx, 56, "#3a5226");
        px(34 + rx * 0.7, 54, "#4f7031");
      }
    }, K);

    // Back waving olive kelp blade left
    drawBlade(33, -1, 44, ph, 0.9);
    // Right trailing golden-olive frond
    drawBlade(34, 1, 39, ph, 2.3);
    // Tall graceful top-center crowning frond
    drawBlade(33, -0.15, 47, ph, 0.0);

    // Undulating central kelp stipe + glowing golden round air bladders (pneumatocysts)
    part(() => {
      for (let k = 0; k < 44; k++) {
        const t = k / 44;
        const x = 34 + Math.sin(ph - t * 2.8) * (1.2 + t * 5.0);
        const y = 55 - k;
        px(x - 1, y, "#2e4d20");
        px(x, y, "#658f36");
        px(x + 1, y, "#8cb54a");
      }
    }, K);

    // Plump amber-gold floating air bladders attached rhythmically along stipe
    const bladderPos = [
      { k: 7, side: -1, r: 3.1 },
      { k: 14, side: 1, r: 3.4 },
      { k: 22, side: -1, r: 3.6 },
      { k: 29, side: 1, r: 3.5 },
      { k: 37, side: -1, r: 3.2 },
      { k: 42, side: 1, r: 2.8 }
    ];
    for (const bp of bladderPos) {
      const t = bp.k / 44;
      const sx = 34 + Math.sin(ph - t * 2.8) * (1.2 + t * 5.0);
      const sy = 55 - bp.k;
      const bx = sx + bp.side * (bp.r + 1.8);
      const by = sy - 0.8;
      part(() => {
        px(sx + bp.side * 1.5, sy, "#59802e");
        ell(bx, by, bp.r, bp.r * 0.96, BLADDER);
        // Glossy floating sheen dot on upper-left of each golden bladder
        px(bx - 1, by - 1, W);
        if (bp.r >= 3.3) px(bx, by - 1, "#fff5ba");
      }, "#4a2f08");
    }

    // Tiny ocean bubbles rising peacefully past the swaying kelp
    const b1 = ((f + 4) % 48) / 48;
    const bx1 = 17 + Math.sin(b1 * Math.PI * 3) * 1.6;
    const by1 = 50 - b1 * 40;
    if (by1 >= 7) {
      glint(bx1, by1, "#b8ecff"); glint(bx1 + 1, by1, "#79c7eb");
      glint(bx1, by1 - 1, W);
    }
    const b2 = ((f + 26) % 48) / 48;
    const bx2 = 50 + Math.sin(b2 * Math.PI * 2) * 1.4;
    const by2 = 46 - b2 * 36;
    if (by2 >= 8) {
      glint(bx2, by2, "#dff7ff"); glint(bx2, by2 - 1, W);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return sea_kelp_air_bladders_16bit;
},
function(){
const celestite_geode_cluster_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#19202e", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function twinkle(f, at, x, y, maxR) {
    const t = (f - at + 48) % 48;
    if (t < 9) {
      const r = [0, 1, 2, maxR, maxR, 2, 1, 0, 0][t];
      glint(x, y, W);
      for (let k = 1; k <= r; k++) {
        const col = k === r ? "#a6e6ff" : W;
        glint(x - k, y, col); glint(x + k, y, col);
        glint(x, y - k, col); glint(x, y + k, col);
      }
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const ROCK = ["#2d313d", "#414757", "#596073", "#737c91"];
  const RIND = ["#8e99ad", "#b5c1d1", "#dce5ed"];
  const CRYS = ["#4b82bd", "#72b0e6", "#a3d6f7", "#d9f2ff", "#ffffff"];

  function crystal(bx, by, tx, ty, halfW) {
    // Crisp prismatic orthorhombic celestite crystal with lit facet, mid facet & deep blue shadow
    const dx = tx - bx, dy = ty - by;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const mx = bx + dx * 0.72, my = by + dy * 0.72;
    const lx = mx + nx * halfW, ly = my + ny * halfW;
    const rx = mx - nx * halfW, ry = my - ny * halfW;
    const blx = bx + nx * (halfW * 0.9), bly = by + ny * (halfW * 0.9);
    const brx = bx - nx * (halfW * 0.9), bry = by - ny * (halfW * 0.9);
    part(() => {
      // Shaded right facet
      poly([[bx, by], [tx, ty], [rx, ry], [brx, bry]], CRYS[0]);
      // Crisp bright left facet catching sky light
      poly([[bx, by], [blx, bly], [lx, ly], [tx, ty]], CRYS[2]);
      // Bright diamond termination tip
      poly([[lx, ly], [tx, ty], [rx, ry], [mx, my]], CRYS[3]);
      // Razor-sharp white ridge edge line
      seg(bx, by, mx, my, "#edf8ff");
      seg(mx, my, tx, ty, W);
      seg(lx, ly, tx, ty, W);
      px(tx, ty, W);
    }, "#203b61");
  }

  function scene(f) {
    // Rugged outer gray host rock geode shell
    part(() => {
      poly([
        [9, 44], [7, 30], [15, 16], [29, 10], [45, 11],
        [56, 20], [60, 35], [56, 49], [43, 57], [22, 57], [12, 52]
      ], ROCK);
      // Craggy basalt texture pockets around outer rind
      for (let i = 0; i < 48; i++) {
        const rx = 10 + (i * 13) % 48;
        const ry = 12 + (i * 17) % 44;
        if (g[ry * S + rx]) {
          px(rx, ry, i % 3 === 0 ? "#242833" : "#677087");
        }
      }
      // Pale banded agate matrix border lining the geode opening
      ell(34, 34, 21.8, 17.8, RIND);
      // Deep shadowed inner stone cavity holding the crystal cluster
      ell(34, 35, 19.0, 15.0, ["#1c2436", "#283752", "#3b5278"]);
    }, K);

    // Back row of tall icy sky-blue prismatic celestite crystals fanning outward
    crystal(22, 34, 17, 21, 3.8);
    crystal(28, 30, 27, 15, 4.2);
    crystal(35, 30, 39, 15, 4.3);
    crystal(42, 33, 50, 21, 3.9);
    crystal(46, 39, 53, 33, 3.5);
    crystal(19, 39, 14, 32, 3.4);

    // Mid tier rich dense sky-blue crystal spikes filling cavity
    crystal(26, 41, 20, 28, 4.0);
    crystal(32, 42, 31, 23, 4.8);
    crystal(39, 41, 44, 25, 4.6);
    crystal(45, 44, 49, 35, 3.8);

    // Prominent front foreground gleaming celestite cluster tips
    crystal(24, 46, 25, 34, 4.2);
    crystal(34, 48, 36, 32, 5.2);
    crystal(42, 47, 41, 36, 3.9);
    crystal(30, 49, 28, 40, 3.6);

    // Alternating star-like crisp white sparkles across crystal tips
    twinkle(f, 0, 27, 15, 3);
    twinkle(f, 10, 39, 15, 3);
    twinkle(f, 20, 31, 23, 4);
    twinkle(f, 30, 50, 21, 3);
    twinkle(f, 38, 36, 32, 3);
    twinkle(f, 44, 17, 21, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return celestite_geode_cluster_16bit;
},
function(){
const drafting_lead_pointer_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#141c2e", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const l = -0.45 * u - 0.55 * v + 0.72 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.8 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i] && (t[i - 1] || t[i + 1] || t[i - S] || t[i + S])) prev[i] = o;
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) out[i] = K;
    }
    const inner = (x, y) => x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const NAVY = ["#142447", "#1e3a6e", "#2d579c", "#487bc4", "#7aa9e8"];
  const SILVER = ["#525c6b", "#7c8899", "#b0bcc9", "#dfe8f0", "#ffffff"];
  const RUBBER = ["#171b24", "#272d3b", "#3c4559"];
  const GRAPH = ["#131317", "#26262e", "#444452", "#757587"];

  function scene(f) {
    const rot = (f / 48) * Math.PI * 2;
    const knobOff = Math.sin(rot) * 1.4;

    // Non-slip dark rubber base ring
    part(() => {
      ell(34, 57, 17.5, 5.2, RUBBER);
      area(17, 53, 51, 58, (x, y) => {
        const dx = (x - 34) / 17.2;
        if (Math.abs(dx) > 1) return null;
        if (y > 57 + Math.sqrt(1 - dx * dx) * 4.5) return null;
        return dx < -0.2 ? RUBBER[2] : dx < 0.35 ? RUBBER[1] : RUBBER[0];
      });
    }, K);

    // Classic deep-blue cylindrical drafting lead pointer body
    part(() => {
      area(17, 26, 51, 57, (x, y) => {
        const t = (y - 26) / 30;
        const hw = 16.5 - t * 0.6;
        const dx = (x - 34) / hw;
        if (Math.abs(dx) > 1) return null;
        const bot = 53 + Math.sqrt(1 - dx * dx) * 3.8;
        if (y > bot) return null;
        // Cylindrical shaded metallic blue lacquer
        const l = -0.62 * dx + 0.35 * Math.sqrt(1 - dx * dx) + (y < 32 ? 0.1 : -0.05);
        let idx = Math.floor((l + 0.5) / 1.25 * NAVY.length);
        // Subtle horizontal drafting gauge ticks along left side
        if (dx > -0.65 && dx < -0.3 && (y === 37 || y === 43 || y === 49)) return "#a6ccfa";
        if (dx > -0.65 && dx < -0.45 && (y === 40 || y === 46)) return "#7aa9e8";
        // Graphite dust shimmer ring visible inside slight transparent shoulder band
        if (y >= 46 && y <= 52 && Math.abs(dx) < 0.92 && (x * 7 + y * 13) % 5 === 0) return "#1c222e";
        return tone(NAVY, idx);
      });
      // Gloss specular highlight vertical streak down left curvature
      for (let y = 30; y <= 52; y++) {
        px(23, y, y < 38 ? "#b8d9ff" : "#7aa9e8");
        if (y < 42) px(24, y, "#5a8fd4");
      }
      // Side recessed felt tip-cleaner pad icon (classic red dot on lead pointers)
      ell(41, 44, 3.2, 2.8, ["#141b29", "#2a354d"]);
      ell(41, 44, 1.8, 1.6, ["#8c1c2a", "#d93644"]);
    }, K);

    // Rotary knurled silver top turret cap smoothly rotating
    part(() => {
      // Skirt with crisp rotating knurled ridges
      area(16, 20, 52, 31, (x, y) => {
        const dx = (x - 34) / 17.6;
        if (Math.abs(dx) > 1) return null;
        const bot = 26 + Math.sqrt(1 - dx * dx) * 4.6;
        const top = 21 + Math.sqrt(1 - dx * dx) * 2.5;
        if (y > bot || y < top - 3.5) return null;
        // Angle mapped around cylinder rim to animate rotary grooves
        const theta = Math.asin(dx) + rot;
        const ridge = Math.sin(theta * 14) > 0.15;
        let idx = dx < -0.25 ? 3 : dx < 0.35 ? 2 : 0;
        if (ridge && y >= 24) idx = Math.min(4, idx + 1);
        else if (!ridge && y >= 24) idx = Math.max(0, idx - 1);
        return tone(SILVER, idx);
      });
      // Flat machined silver rotary lid face
      ell(34, 22.5, 17.2, 6.2, ["#8794a6", "#bdcad6", "#e6eef5", W]);
      // Subtle shiny black graphite dust smudge glistening near entry slot
      ell(34, 22.5, 9.2, 3.2, GRAPH);
      // Rotating guide index marker dot circling lid edge
      const mx = 34 + Math.cos(rot) * 12.8;
      const my = 22.5 + Math.sin(rot) * 4.0;
      px(mx, my, "#2d579c"); px(mx + 1, my, "#487bc4");
      // Slanted center hole collar where drafting lead feeds in
      ell(34 + knobOff * 0.4, 22.0, 3.2, 1.8, "#10121a");
    }, K);

    // Tall slender drafting lead clutch sticking out of rotating lid
    const tiltX = Math.cos(rot) * 5.2;
    const tx = 34 + tiltX;
    const ty = 7 + Math.sin(rot) * 1.4;
    part(() => {
      // Exposed dark sharpened graphite lead entering collar
      cap(34 + knobOff * 0.4, 21, 34 + tiltX * 0.35, 16, 1.2, 1.4, GRAPH);
      // Sleek silver collet chuck gripping lead
      cap(34 + tiltX * 0.35, 16, 34 + tiltX * 0.72, 11, 2.5, 2.2, SILVER);
      // Navy blue rear lead-holder shaft tip
      cap(34 + tiltX * 0.72, 11, tx, ty, 2.3, 2.3, NAVY);
      // Tiny silver push cap on top
      ell(tx, ty, 2.3, 1.3, "#dfe8f0");
    }, K);

    // Subtle metallic sheen & shimmering black graphite powder specks
    const tw = f % 24;
    if (tw >= 4 && tw < 10) {
      glint(33, 22, W);
      if (tw >= 6 && tw < 8) {
        glint(32, 22, "#d8e3f2"); glint(34, 22, "#d8e3f2");
        glint(33, 21, "#d8e3f2");
      }
    }
    const tw2 = (f + 12) % 24;
    if (tw2 >= 6 && tw2 < 12) {
      glint(24, 34, W);
      if (tw2 >= 8 && tw2 < 10) {
        glint(23, 34, "#a6ccfa"); glint(25, 34, "#a6ccfa");
        glint(24, 33, "#a6ccfa"); glint(24, 35, "#a6ccfa");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return drafting_lead_pointer_16bit;
},
function(){
const peacock_feather_crest_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#161229", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx;
      const v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function star(x, y, r, c) {
    if (r < 0) return;
    glint(x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c || "#90f8ff" : W;
      glint(x - k, y, col); glint(x + k, y, col);
      glint(x, y - k, col); glint(x, y + k, col);
    }
  }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const SHAFT = ["#1a356e", "#2b5cb3", "#4c8ce0", "#82c0ff"];
  const TIP_BLUE = ["#122d68", "#1d52a8", "#2d84d8", "#4ab8f2", "#8de6ff"];
  const TIP_TEAL = ["#0d474f", "#147575", "#24a89e", "#52dcc2", "#a8ffea"];
  const TUFT = ["#10204a", "#1c3b7a", "#2b62b0", "#458ee0", "#7ac0ff"];
  const GOLD = ["#8a5812", "#c88d24", "#f0c84b", "#fff2a3"];

  const PLUMES = [
    { ang: -0.76, len: 27, bend: -1.8, rx: 3.1, ry: 4.0, ph: 0.0, sp: 4 },
    { ang: -0.50, len: 31, bend: -1.2, rx: 3.4, ry: 4.4, ph: 0.6, sp: 12 },
    { ang: -0.25, len: 35, bend: -0.6, rx: 3.7, ry: 4.7, ph: 1.2, sp: 20 },
    { ang: 0.0,   len: 37, bend: 0.0,  rx: 3.9, ry: 4.9, ph: 1.8, sp: 28 },
    { ang: 0.25,  len: 35, bend: 0.6,  rx: 3.7, ry: 4.7, ph: 2.4, sp: 36 },
    { ang: 0.50,  len: 31, bend: 1.2,  rx: 3.4, ry: 4.4, ph: 3.0, sp: 42 },
    { ang: 0.76,  len: 27, bend: 1.8,  rx: 3.1, ry: 4.0, ph: 3.6, sp: 16 }
  ];

  function drawPlume(p, ph, f, idx) {
    const breathe = Math.sin(ph) * 1.1;
    const sway = Math.sin(ph - p.ph * 0.55) * 0.038;
    const a = p.ang + sway;
    const bx = 34 + Math.sin(p.ang) * 3.2;
    const by = 52 + Math.abs(Math.sin(p.ang)) * 1.1;
    const L = p.len + breathe * 0.4;
    const mx = bx + Math.sin(a) * L * 0.52 + p.bend * 0.3;
    const my = by - Math.cos(a) * L * 0.52;
    const tx = bx + Math.sin(a) * L + Math.sin(ph - p.ph * 0.55) * 0.7;
    const ty = by - Math.cos(a) * L + breathe * 0.25;

    // Slender cobalt shaft with curved midpoint
    part(() => {
      cap(bx, by, mx, my, 1.35, 0.95, SHAFT);
      cap(mx, my, tx, ty, 0.95, 0.8, SHAFT);
      seg(bx + 0.2, by, mx, my, "#5ea0f0");
      seg(mx, my, tx, ty, "#8ad0ff");
    }, "#131838");

    // Fan-shaped iridescent crest barb tip
    part(() => {
      const tipA = a + sway * 0.5;
      ell(tx, ty, p.rx, p.ry, TIP_BLUE, tipA);
      // Inner teal-emerald sheen
      const ox1 = Math.sin(tipA) * 0.6, oy1 = -Math.cos(tipA) * 0.6;
      ell(tx + ox1, ty + oy1, p.rx * 0.66, p.ry * 0.68, TIP_TEAL, tipA);
      // Subtle sapphire eye core & gold crescent rim
      ell(tx, ty + 0.3, p.rx * 0.34, p.ry * 0.36, "#16265e", tipA);
      px(tx - Math.cos(tipA) * 1.2, ty - 1.1, "#ffe580");
      px(tx + Math.cos(tipA) * 1.2, ty - 1.1, "#ffe580");
      px(tx - 0.8, ty - 1.6, "#c2fff4");
      px(tx, ty - 0.3, "#36d9d0");
    }, "#101c40");

    // Tiny golden-aqua feather bead glint on tip
    const t = (f - p.sp + 48) % 48;
    if (t < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][t];
      star(tx + (idx < 3 ? -1 : idx > 3 ? 1 : 0), ty - 1, r, idx % 2 === 0 ? "#fff09c" : "#96fbff");
    } else if (t === 24) {
      glint(tx, ty - 1, W);
    }
  }

  function scene(f, ph) {
    const bobY = Math.round(Math.sin(ph) * 0.8);
    // Subtle shimmering halo specks in the feather arc (attached to tips, stays compact)
    const backIdx = [0, 6, 1, 5, 2, 4, 3];
    for (const i of backIdx) {
      drawPlume(PLUMES[i], ph, f, i);
    }

    // Feathered forehead tuft base
    part(() => {
      // Soft side fluff feathers
      ell(25, 56 + bobY * 0.4, 5.2, 3.0, TUFT, -0.35);
      ell(43, 56 + bobY * 0.4, 5.2, 3.0, TUFT, 0.35);
      // Mid overlapping scalloped crest base
      ell(29, 55 + bobY * 0.4, 5.5, 4.0, TUFT, -0.18);
      ell(39, 55 + bobY * 0.4, 5.5, 4.0, TUFT, 0.18);
      ell(34, 56 + bobY * 0.4, 7.6, 4.6, TUFT, 0);
      // Teal-cyan iridescence highlights along feather barbs
      ell(34, 54 + bobY * 0.4, 4.8, 2.2, "#24a89e", 0);
      px(31, 53 + bobY * 0.4, "#8de6ff");
      px(34, 53 + bobY * 0.4, "#c8fffa");
      px(37, 53 + bobY * 0.4, "#8de6ff");
      // Scalloped dark-navy feather texture notches
      for (const sx of [27, 31, 34, 37, 41]) {
        px(sx, 57 + bobY * 0.4, "#10204a");
        px(sx, 58 + bobY * 0.4, "#1c3b7a");
      }
    }, "#121028");

    // Delicate gold-beaded collar clasp accent at the crest base
    part(() => {
      cap(28, 59 + bobY * 0.4, 40, 59 + bobY * 0.4, 1.8, 1.8, GOLD);
      ell(34, 59 + bobY * 0.4, 2.4, 2.2, "#22d4c8");
      px(33, 58 + bobY * 0.4, W);
    }, "#3b230c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return peacock_feather_crest_16bit;
},
function(){
const polar_hydro_catamaran_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#162038", W = "#ffffff";
  const base = new Array(S * S);
  let g = base, ox = 0, oy = 0;
  const post = [], rgb = {};

  function px(x, y, c) {
    x = Math.round(x) + ox; y = Math.round(y) + oy;
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function tone(r, k) {
    return typeof r === "string" ? r : r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, r, a) {
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry) + 1;
    area(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx;
      const v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return null;
      if (typeof r === "string") return r;
      const nx = u * ca - v * sa, ny = u * sa + v * ca;
      const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      return tone(r, Math.floor((l + 0.45) / 1.45 * r.length));
    });
  }
  function poly(p, r) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    area(a, b, c, d, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1] - 0.01, xj = p[j][0], yj = p[j][1] - 0.01;
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return null;
      if (typeof r === "string") return r;
      const t = (x - a) / (c - a || 1) * 0.4 + (y - b) / (d - b || 1) * 0.6;
      return tone(r, Math.floor((1 - t) * r.length));
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, r) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
      const ex = x - x0 - t * dx, ey = y - y0 - t * dy, w = r0 + (r1 - r0) * t;
      if (ex * ex + ey * ey > w * w) return null;
      if (typeof r === "string") return r;
      const l = (-0.55 * ex - 0.83 * ey) / (w || 1);
      return tone(r, Math.floor((l + 1) / 2 * r.length));
    });
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, line) {
    const prev = g, t = new Array(S * S), o = line === undefined ? K : line;
    g = t; fn(); g = prev;
    for (let i = 0; i < S * S; i++) {
      if (!t[i] && o && prev[i]) {
        const x = i % S;
        if ((x > 0 && t[i - 1]) || (x < S - 1 && t[i + 1]) || (i >= S && t[i - S]) || (i < S * (S - 1) && t[i + S])) prev[i] = o;
      }
    }
    for (let i = 0; i < S * S; i++) if (t[i]) prev[i] = t[i];
  }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy); fn(); ox = a; oy = b;
  }
  function glint(x, y, c) { post.push([Math.round(x) + ox, Math.round(y) + oy, c]); }
  function flush() {
    const out = base.slice();
    for (let i = 0; i < S * S; i++) {
      if (!base[i]) {
        const x = i % S;
        if ((x > 0 && base[i - 1]) || (x < S - 1 && base[i + 1]) || (i >= S && base[i - S]) || (i < S * (S - 1) && base[i + S])) out[i] = K;
      }
    }
    const inner = (x, y) => x > 1 && y > 1 && x < S - 2 && y < S - 2;
    for (const q of post) if (inner(q[0], q[1])) out[q[1] * S + q[0]] = q[2];
    const d = img.data;
    for (let i = 0; i < S * S; i++) {
      const c = out[i], o = i * 4;
      if (!c) { d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0; continue; }
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16 & 255, n >> 8 & 255, n & 255]; }
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  const AZURE = ["#114b7a", "#1c78b8", "#35a9e3", "#70d6ff"];
  const WHITE = ["#9ab2cc", "#c9daed", "#ebf4fc", "#ffffff"];
  const ORANGE = ["#993414", "#d9571e", "#f78834"];
  const GLASS = ["#122645", "#1f4775", "#3d7fb0", "#8de6ff"];
  const ICE = ["#78a8cc", "#a8d2ec", "#daf2ff", "#ffffff"];
  const WAKE = ["#429bd4", "#8cd8f7", "#d9f5ff", "#ffffff"];
  const STEEL = ["#465770", "#768ba6", "#b2c6de"];

  function drawIceFloe(cx, cy, rx, ry, drift) {
    const x = cx + drift;
    part(() => {
      poly([
        [x - rx, cy], [x - rx * 0.5, cy - ry], [x + rx * 0.6, cy - ry * 0.8],
        [x + rx, cy + 0.5], [x + rx * 0.4, cy + ry], [x - rx * 0.6, cy + ry * 0.7]
      ], ICE);
      seg(x - rx * 0.5, cy - ry + 1, x + rx * 0.5, cy - ry * 0.6, W);
      seg(x - rx * 0.6, cy + ry * 0.5, x + rx * 0.5, cy + ry * 0.6, "#6a99bd");
    }, "#254969");
  }

  function scene(f, ph) {
    const bob = Math.sin(ph) * 1.1;
    const floeShift = Math.sin(ph * 0.5) * 1.2;

    // Gentle arctic water ripples & distant ice floes around the hulls
    drawIceFloe(15, 36, 7.5, 3.2, -floeShift * 0.8);
    drawIceFloe(52, 52, 6.5, 2.8, floeShift * 0.6);

    // Subtle stern wake ribbons streaming behind hulls
    const wShift = (f % 16) / 16;
    part(() => {
      poly([[7, 45], [22, 40], [28, 45], [13, 50]], WAKE);
      ell(11 + wShift * 4, 48, 4.5, 2.0, "#d9f5ff");
      ell(19 - wShift * 3, 44, 5.2, 2.2, "#ffffff");
    }, "#2a71a3");

    off(0, bob, () => {
      // Far (port/back) hull
      part(() => {
        poly([[17, 36], [42, 26], [53, 27], [46, 36], [20, 42]], AZURE);
        seg(20, 39, 46, 32, ORANGE[1]);
        seg(20, 36, 42, 27, "#9ce6ff");
        poly([[41, 26], [53, 27], [47, 32], [38, 30]], WHITE);
      }, K);

      // Connecting cross-deck platform
      part(() => {
        poly([[14, 37], [38, 28], [50, 34], [27, 44]], WHITE);
        // Deck side thickness & blue accent stripe
        poly([[14, 37], [27, 44], [27, 47], [14, 40]], AZURE);
        poly([[27, 44], [50, 34], [50, 37], [27, 47]], "#186299");
        // Orange research marking strip along deck edge
        seg(28, 44, 49, 35, ORANGE[2]);
        // Safety rail posts along front edge
        for (const t of [0.15, 0.45, 0.75]) {
          const rx = 28 + 21 * t, ry = 43 - 9 * t;
          seg(rx, ry, rx, ry - 4, STEEL[2]);
        }
        seg(31, 38, 45, 32, "#e0effc");
      }, K);

      // Rear crane / sensor mast behind cabin
      part(() => {
        cap(19, 36, 19, 25, 1.3, 1.0, STEEL);
        cap(19, 25, 25, 22, 1.0, 0.8, ORANGE);
        px(25, 21, "#ffe66d");
      }, K);

      // Cabin bridge superstructure (crisp polar white + vibrant blue trim)
      part(() => {
        poly([[21, 35], [25, 23], [39, 21], [44, 29], [31, 39], [21, 35]], WHITE);
        // Shaded starboard side wall
        poly([[31, 39], [44, 29], [44, 34], [31, 41]], "#b8cde3");
        // Lower blue body fascia
        poly([[21, 35], [31, 39], [31, 41], [21, 37]], AZURE);
        // Roof cap overhang
        poly([[23, 23], [39, 20], [45, 24], [30, 28]], WHITE);
        seg(24, 24, 39, 21, "#e8f6ff");
        seg(30, 28, 44, 24, AZURE[2]);
      }, K);

      // Bridge panoramic dark windows with icy sky glint
      part(() => {
        poly([[25, 28], [30, 30], [30, 34], [24, 32]], GLASS);
        poly([[33, 29], [42, 25], [42, 29], [33, 33]], GLASS);
        seg(26, 29, 28, 31, "#9be8ff");
        seg(35, 29, 38, 27, "#9be8ff");
      }, "#10203a");

      // Navigation side lights
      px(21, 32, f % 24 < 12 ? "#ff6b6b" : "#802028");
      px(43, 30, f % 24 < 12 ? "#42f59b" : "#186b42");

      // Radome pedestal & spinning white radar dome!
      part(() => {
        cap(34, 23, 34, 18, 1.8, 1.2, STEEL);
        ell(34, 14, 5.4, 4.6, WHITE);
        // Subtle seam ring
        seg(29, 15, 39, 15, "#a6bcd4");
      }, K);

      // Rotating radar stripe / sweeping bar across the dome face
      const sweep = (f / 24) * Math.PI * 2;
      const sx = Math.sin(sweep) * 4.4;
      const front = Math.cos(sweep) >= -0.2;
      if (front) {
        part(() => {
          cap(34 + sx * 0.7, 13, 34 + sx, 13, 1.1, 1.1, AZURE[2]);
          px(34 + sx * 0.85, 13, "#fff49e");
        }, "#153d6b");
      }
      // Rotating roof whip radar vane right behind dome
      const vaneX = Math.cos(sweep) * 4.5;
      seg(34 - vaneX, 8, 34 + vaneX, 8, STEEL[1]);
      px(34 + vaneX, 8, "#35a9e3");
      seg(34, 8, 34, 10, STEEL[0]);
      // Flashing arctic beacon atop radar mast
      if ((f % 16) < 6) {
        glint(34, 7, "#ff8b6b");
        glint(34, 6, "#ffe8b0");
      }

      // Near (starboard/front) buoyant cyan-blue hull
      part(() => {
        poly([[21, 47], [46, 36], [59, 34], [52, 43], [27, 52]], AZURE);
        // Sharp bright bow deck
        poly([[46, 36], [59, 34], [52, 39], [44, 39]], WHITE);
        // Vibrant orange waterline stripe
        seg(25, 48, 53, 38, ORANGE[1]);
        seg(26, 49, 51, 40, ORANGE[2]);
        // Waterline shadow strip
        seg(27, 51, 51, 42, "#0d3960");
        // Cabin-to-hull blue strut
        poly([[31, 41], [38, 38], [39, 41], [32, 44]], "#2285c4");
      }, K);

      // Cute bow registration stripe & sunlit edge
      seg(47, 36, 56, 35, "#fff8e8");
      px(42, 40, W); px(43, 40, W);
    });

    // Animated white frothy bow waves curling away from the near hull bow
    const splash = (f % 12) / 12;
    part(() => {
      ell(53 + splash * 1.5, 44, 6.0, 2.5, WAKE);
      ell(38, 50 + Math.sin(ph) * 0.5, 11.5, 3.0, "#75cdf0");
      ell(35, 51, 8.0, 2.0, "#d9f5ff");
      // Individual kicking foam droplets
      const d1 = (f % 24) / 24;
      ell(56 - d1 * 6, 42 - Math.sin(d1 * Math.PI) * 3.5, 1.8, 1.4, W);
      ell(46 - ((d1 + 0.5) % 1) * 5, 47 - Math.sin(((d1 + 0.5) % 1) * Math.PI) * 2.5, 1.5, 1.2, "#eefaff");
    }, "#266c9e");

    // Bright sea-spray glints
    glint(55, 41 - (f % 12 === 0 ? 1 : 0), W);
    glint(48, 46, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    base.fill(null); post.length = 0; g = base; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return polar_hydro_catamaran_16bit;
}
]);
