window.pixelBatch("6591-hi",[
function(){
const embroidered_slipper_pair_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 64;
  const SC = 2.562500;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4281014295,4281806387,4281734685,4281078295,4280355857],N0:[4283376666,4284168758,4283571743,4282456089,4281208594],N1:[4286397995,4287190087,4285935659,4284294434,4282324503],N2:[4290078285,4290870377,4288760643,4286527797,4283637793],N3:[4292910724,4293702816,4290998635,4288173396,4284689970],S:[4281090652,4281882744,4281742158,4281083710,4280424230],R:[4282795755,4283587839,4283119285,4282132878,4281014353],Y:[4283423231,4284215295,4283603652,4282479513,4281220183],G:[4284138614,4284930706,4284124001,4282935372,4281481005],W:[4292933631,4293722111,4291014340,4285551979,4283510850]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC + OFF), my = Math.round(y * SC + OFF);
    const rad = Math.ceil(SC * 0.50);
    for (let j = my - rad + 1; j <= my + rad - 1; j++)
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++)
        if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC + OFF), my0 = Math.round(y * SC + OFF);
    const mx1 = Math.round((x + w) * SC + OFF), my1 = Math.round((y + h) * SC + OFF);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC + OFF, mcy = cy * SC + OFF, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < H - 4 && y >= 4 && y < H - 4) {
          buf[y * H + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.54, th * 0.50);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC + OFF, p[1] * SC + OFF]);
    let mMinY = H, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < H - 4 && y >= 4 && y < H - 4) buf[y * H + x] = c || "";
        }
      }
    }
  }
  // Precompute subtle static organic micro-texture table for ultra-fast frames (<1ms)
  const tex = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    tex[y * H + x] = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.65 + (h2(x, y) - 0.5) * 0.25;
  }
  function paintHi() {
    px.fill(0);
    for (let y = 0; y < H; y++) {
      const row = y * H;
      for (let x = 0; x < H; x++) {
        const i = row + x;
        const g = buf[i];
        if (g) {
          const r = pal[g];
          if (!r) continue;
          const b = bayer[y & 3][x & 3] * 0.0625;
          // Painterly lighting: top-left receives warm highlight rim, bottom-right receives cool AO shadow
          let l = 0.0;
          if (y > 2 && x > 2 && (!buf[i - H] || !buf[i - 1])) l += 0.58;
          if (y < H - 3 && x < H - 3 && (!buf[i + H] || !buf[i + 1])) l -= 0.55;
          if (y > 3 && x > 3 && (!buf[i - H * 2] && !buf[i - 2])) l += 0.22;
          l += tex[i] * 0.65;
          // Soft Bayer dither transition across warm highlight / base / cool shadow
          if (l > 0.36 + (b - 0.5) * 0.45) px[i] = r[1];
          else if (l < -0.32 + (b - 0.5) * 0.45) px[i] = r[2];
          else px[i] = r[0];
        } else if (x > 1 && x < H - 2 && y > 1 && y < H - 2) {
          // Selective 2px colored pixel-art outline (brighter hue above, deep rich plum-dark below)
          const nU = buf[i - H], nD = buf[i + H], nL = buf[i - 1], nR = buf[i + 1];
          const src = nD || nR || nL || nU;
          if (src && pal[src]) {
            const rr = pal[src];
            const isShadow = (nU || nL) && !nD;
            px[i] = isShadow ? rr[4] : rr[3];
          } else {
            const f2 = buf[i - H * 2] || buf[i + H * 2] || buf[i - 2] || buf[i + 2];
            if (f2 && pal[f2]) {
              const rr = pal[f2];
              px[i] = (buf[i - H * 2] || buf[i - 2]) ? rr[4] : rr[3];
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function slipper(cx, cy, tilt, bounce) {
        const y = cy + bounce;
        // Soft padded dark sole beneath felt slipper
        oval("V", cx, y + 7, 13, 6);
        // Navy felt cozy rounded upper
        oval("N0", cx, y, 13, 10);
        oval("N1", cx, y - 0.5, 12, 9);
        oval("N2", cx - tilt, y - 3, 8, 5);
        // Embroidered red & yellow tiny flower motif atop vamp
        const fx = cx - tilt * 0.5, fy = y - 2.5;
        dot("R", fx - 2, fy); dot("R", fx + 2, fy);
        dot("R", fx, fy - 2); dot("R", fx, fy + 2);
        dot("Y", fx, fy);
        dot("G", fx + 3.5, fy + 2); dot("G", fx - 3.5, fy + 2);
        // Plush light opening collar cuff
        oval("N3", cx + tilt * 3.5, y + 3.5, 7.5, 4.2);
        oval("K", cx + tilt * 3.5, y + 4, 5.2, 2.6);
      }
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const b1 = Math.round(Math.sin(t * Math.PI / 12) * 1.4);
      const b2 = Math.round(Math.sin(t * Math.PI / 12 + Math.PI) * 1.4);
      slipper(22, 24, -1, b1);
      slipper(42, 39, 1, b2);
    paintHi();
    return canvas;
  };
})();
return embroidered_slipper_pair_hi;
},
function(){
const chilled_barley_tea_jug_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 70;
  const SC = 2.342857;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4279638052,4280430144,4280620582,4280226334,4279897109],G0:[4288580726,4289372818,4287587681,4285615180,4283115821],G1:[4293120440,4293912532,4291138704,4288311153,4284758593],G2:[4294964195,4294967295,4292586415,4286403680,4284034876],W:[4294967295,4294967295,4292588484,4286404715,4284035394],T0:[4279247690,4280039782,4280294977,4280031283,4279766816],T1:[4279779458,4280571550,4280758890,4280297043,4279965233],T2:[4280444349,4281236441,4281289620,4280695156,4280164163],T3:[4282554086,4283346175,4282870962,4282012043,4280953935],L0:[4292924618,4293716710,4291008157,4288180347,4284693319],L1:[4294768885,4294967295,4292456380,4286338407,4284035136],I:[4294965215,4294967291,4292587181,4286403935,4284035131]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC + OFF), my = Math.round(y * SC + OFF);
    const rad = Math.ceil(SC * 0.50);
    for (let j = my - rad + 1; j <= my + rad - 1; j++)
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++)
        if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC + OFF), my0 = Math.round(y * SC + OFF);
    const mx1 = Math.round((x + w) * SC + OFF), my1 = Math.round((y + h) * SC + OFF);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC + OFF, mcy = cy * SC + OFF, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < H - 4 && y >= 4 && y < H - 4) {
          buf[y * H + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.54, th * 0.50);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC + OFF, p[1] * SC + OFF]);
    let mMinY = H, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < H - 4 && y >= 4 && y < H - 4) buf[y * H + x] = c || "";
        }
      }
    }
  }
  // Precompute subtle static organic micro-texture table for ultra-fast frames (<1ms)
  const tex = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    tex[y * H + x] = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.65 + (h2(x, y) - 0.5) * 0.25;
  }
  function paintHi() {
    px.fill(0);
    for (let y = 0; y < H; y++) {
      const row = y * H;
      for (let x = 0; x < H; x++) {
        const i = row + x;
        const g = buf[i];
        if (g) {
          const r = pal[g];
          if (!r) continue;
          const b = bayer[y & 3][x & 3] * 0.0625;
          // Painterly lighting: top-left receives warm highlight rim, bottom-right receives cool AO shadow
          let l = 0.0;
          if (y > 2 && x > 2 && (!buf[i - H] || !buf[i - 1])) l += 0.58;
          if (y < H - 3 && x < H - 3 && (!buf[i + H] || !buf[i + 1])) l -= 0.55;
          if (y > 3 && x > 3 && (!buf[i - H * 2] && !buf[i - 2])) l += 0.22;
          l += tex[i] * 0.65;
          // Soft Bayer dither transition across warm highlight / base / cool shadow
          if (l > 0.36 + (b - 0.5) * 0.45) px[i] = r[1];
          else if (l < -0.32 + (b - 0.5) * 0.45) px[i] = r[2];
          else px[i] = r[0];
        } else if (x > 1 && x < H - 2 && y > 1 && y < H - 2) {
          // Selective 2px colored pixel-art outline (brighter hue above, deep rich plum-dark below)
          const nU = buf[i - H], nD = buf[i + H], nL = buf[i - 1], nR = buf[i + 1];
          const src = nD || nR || nL || nU;
          if (src && pal[src]) {
            const rr = pal[src];
            const isShadow = (nU || nL) && !nD;
            px[i] = isShadow ? rr[4] : rr[3];
          } else {
            const f2 = buf[i - H * 2] || buf[i + H * 2] || buf[i - 2] || buf[i + 2];
            if (f2 && pal[f2]) {
              const rr = pal[f2];
              px[i] = (buf[i - H * 2] || buf[i - 2]) ? rr[4] : rr[3];
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const ph = t * Math.PI / 12;
      // Glass side handle right
      for (let a = -1.2; a <= 1.2; a += 0.14) {
        oval("G1", 49 + Math.cos(a) * 6, 39 + Math.sin(a) * 11, 2.2, 2.2);
      }
      oval("", 49, 39, 3.5, 7);
      // Rounded glass pitcher body filled with deep amber chilled barley tea
      oval("G0", 33, 44, 17, 15.5);
      oval("G1", 32.5, 43.5, 16, 14.5);
      rect("G1", 23, 18, 19, 16);
      poly("G1", [[23,18],[15,17],[23,25]]);
      for (let y = 27; y <= 57; y++) {
        const hw = y < 32 ? 9 : Math.sqrt(Math.max(0, 1 - Math.pow((y - 43.5) / 14.2, 2))) * 14.5;
        for (let x = 32.5 - hw; x <= 32.5 + hw; x++) {
          const u = (x - 32.5) / hw;
          dot(u < -0.45 ? "T3" : u < 0.25 ? "T2" : u < 0.72 ? "T1" : "T0", x, y);
        }
      }
      // Floating translucent ice blocks clinking softly inside tea
      const bob = Math.sin(ph) * 1.4;
      rect("I", 24, 30 + bob, 6, 6); dot("W", 25, 31 + bob);
      rect("I", 34, 31 - bob, 6, 6); dot("W", 35, 32 - bob);
      // White snug lid cap
      rect("L0", 21, 14, 23, 5);
      rect("L1", 22, 14, 18, 3);
      oval("L1", 32.5, 13, 5, 2.5);
      // Condensation water droplet sliding gently down outer glass
      const p = t / 24;
      const dy = 34 + p * 20;
      dot("W", 20, dy); dot("G2", 20, dy - 1);
      line("W", 22, 34, 21, 49);
    paintHi();
    return canvas;
  };
})();
return chilled_barley_tea_jug_hi;
},
function(){
const tin_climbing_monkey_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 72;
  const SC = 2.277778;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4280358948,4281151040,4281210406,4280685086,4280159253],B0:[4280037724,4280829816,4280952654,4280491838,4280029734],B1:[4281422737,4282214829,4282007156,4281282651,4280556342],B2:[4283466185,4284258277,4283588253,4282533755,4281280070],F:[4288726514,4289518591,4287728826,4285688210,4283184979],R0:[4280557455,4281349547,4281342835,4280817242,4280225333],R1:[4281613273,4282405365,4282199720,4281410692,4280620363],R2:[4284708351,4285500415,4284569284,4283253145,4281738071],C0:[4282869629,4283661721,4283124838,4282202704,4281081904],C1:[4286361033,4287153125,4285889693,4284243323,4282331462],W:[4294967295,4294967295,4292588484,4286404715,4284035394],G:[4284273919,4285065983,4284257988,4283003033,4281547607]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC + OFF), my = Math.round(y * SC + OFF);
    const rad = Math.ceil(SC * 0.50);
    for (let j = my - rad + 1; j <= my + rad - 1; j++)
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++)
        if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC + OFF), my0 = Math.round(y * SC + OFF);
    const mx1 = Math.round((x + w) * SC + OFF), my1 = Math.round((y + h) * SC + OFF);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC + OFF, mcy = cy * SC + OFF, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < H - 4 && y >= 4 && y < H - 4) {
          buf[y * H + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.54, th * 0.50);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC + OFF, p[1] * SC + OFF]);
    let mMinY = H, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < H - 4 && y >= 4 && y < H - 4) buf[y * H + x] = c || "";
        }
      }
    }
  }
  // Precompute subtle static organic micro-texture table for ultra-fast frames (<1ms)
  const tex = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    tex[y * H + x] = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.65 + (h2(x, y) - 0.5) * 0.25;
  }
  function paintHi() {
    px.fill(0);
    for (let y = 0; y < H; y++) {
      const row = y * H;
      for (let x = 0; x < H; x++) {
        const i = row + x;
        const g = buf[i];
        if (g) {
          const r = pal[g];
          if (!r) continue;
          const b = bayer[y & 3][x & 3] * 0.0625;
          // Painterly lighting: top-left receives warm highlight rim, bottom-right receives cool AO shadow
          let l = 0.0;
          if (y > 2 && x > 2 && (!buf[i - H] || !buf[i - 1])) l += 0.58;
          if (y < H - 3 && x < H - 3 && (!buf[i + H] || !buf[i + 1])) l -= 0.55;
          if (y > 3 && x > 3 && (!buf[i - H * 2] && !buf[i - 2])) l += 0.22;
          l += tex[i] * 0.65;
          // Soft Bayer dither transition across warm highlight / base / cool shadow
          if (l > 0.36 + (b - 0.5) * 0.45) px[i] = r[1];
          else if (l < -0.32 + (b - 0.5) * 0.45) px[i] = r[2];
          else px[i] = r[0];
        } else if (x > 1 && x < H - 2 && y > 1 && y < H - 2) {
          // Selective 2px colored pixel-art outline (brighter hue above, deep rich plum-dark below)
          const nU = buf[i - H], nD = buf[i + H], nL = buf[i - 1], nR = buf[i + 1];
          const src = nD || nR || nL || nU;
          if (src && pal[src]) {
            const rr = pal[src];
            const isShadow = (nU || nL) && !nD;
            px[i] = isShadow ? rr[4] : rr[3];
          } else {
            const f2 = buf[i - H * 2] || buf[i + H * 2] || buf[i - 2] || buf[i + 2];
            if (f2 && pal[f2]) {
              const rr = pal[f2];
              px[i] = (buf[i - H * 2] || buf[i - 2]) ? rr[4] : rr[3];
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      // Toy climbs up rope smoothly then slides merrily back down
      const climb = t < 14 ? (t / 13) : (23 - t) / 9;
      const y = Math.round(47 - climb * 21);
      const kick = Math.round(Math.sin(t * Math.PI / 4) * 2.5);
      // Vertical braided climbing rope running full height
      line("C0", 35.5, 9, 35.5, 62, 3);
      for (let ry = 10; ry <= 61; ry += 4) dot("C1", 35, ry);
      // Curled monkey tail sticking right
      line("B0", 42, y + 7, 50, y + 4, 2);
      disc("B1", 50, y + 2, 2);
      // Climbing monkey arms & red shorts legs gripping rope alternately
      line("B1", 28, y + 1, 34, y - 5 + kick, 3);
      line("B1", 43, y + 1, 37, y - 5 - kick, 3);
      line("R1", 30, y + 9, 34, y + 14 - kick, 3);
      line("R1", 41, y + 9, 37, y + 14 + kick, 3);
      // Red tin monkey trousers & torso
      oval("R0", 35.5, y + 5, 7.5, 7);
      oval("R1", 35, y + 4, 6.5, 6);
      dot("G", 35.5, y + 4);
      // Retro monkey round head & big side ears
      disc("B0", 25, y - 3, 4); disc("F", 25, y - 3, 2);
      disc("B0", 46, y - 3, 4); disc("F", 46, y - 3, 2);
      oval("B0", 35.5, y - 3, 8.5, 7.5);
      oval("B1", 35, y - 4, 7.5, 6.5);
      oval("F", 35.5, y - 1, 6, 4.5);
      disc("K", 32.5, y - 4, 1.3); dot("W", 32, y - 4.5);
      disc("K", 38.5, y - 4, 1.3); dot("W", 38, y - 4.5);
      dot("B0", 35.5, y);
    paintHi();
    return canvas;
  };
})();
return tin_climbing_monkey_hi;
},
function(){
const ice_skate_blade_guard_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 62;
  const SC = 2.645161;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4281540893,4282332985,4282129441,4281407258,4280552979],W0:[4290619546,4291411638,4289165435,4286798432,4283838520],W1:[4293450961,4294243053,4291402914,4285746265,4283640632],W2:[4294636782,4294967295,4292324535,4286272612,4283969342],Wh:[4294967295,4294967295,4292588484,4286404715,4284035394],S0:[4285553744,4286345836,4285220166,4283774007,4281998626],S1:[4290618261,4291410353,4289164663,4286797917,4283838263],S2:[4294305500,4294966520,4292059818,4286140510,4283903290],R0:[4280557455,4281349547,4281342835,4280817242,4280225333],R1:[4281873888,4282665980,4282395309,4281606535,4280685389],R2:[4286086655,4286878719,4285684676,4284106137,4282197335],H:[4281487482,4282279574,4282072164,4281347662,4280556079]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC + OFF), my = Math.round(y * SC + OFF);
    const rad = Math.ceil(SC * 0.50);
    for (let j = my - rad + 1; j <= my + rad - 1; j++)
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++)
        if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC + OFF), my0 = Math.round(y * SC + OFF);
    const mx1 = Math.round((x + w) * SC + OFF), my1 = Math.round((y + h) * SC + OFF);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC + OFF, mcy = cy * SC + OFF, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < H - 4 && y >= 4 && y < H - 4) {
          buf[y * H + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.54, th * 0.50);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC + OFF, p[1] * SC + OFF]);
    let mMinY = H, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < H - 4 && y >= 4 && y < H - 4) buf[y * H + x] = c || "";
        }
      }
    }
  }
  // Precompute subtle static organic micro-texture table for ultra-fast frames (<1ms)
  const tex = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    tex[y * H + x] = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.65 + (h2(x, y) - 0.5) * 0.25;
  }
  function paintHi() {
    px.fill(0);
    for (let y = 0; y < H; y++) {
      const row = y * H;
      for (let x = 0; x < H; x++) {
        const i = row + x;
        const g = buf[i];
        if (g) {
          const r = pal[g];
          if (!r) continue;
          const b = bayer[y & 3][x & 3] * 0.0625;
          // Painterly lighting: top-left receives warm highlight rim, bottom-right receives cool AO shadow
          let l = 0.0;
          if (y > 2 && x > 2 && (!buf[i - H] || !buf[i - 1])) l += 0.58;
          if (y < H - 3 && x < H - 3 && (!buf[i + H] || !buf[i + 1])) l -= 0.55;
          if (y > 3 && x > 3 && (!buf[i - H * 2] && !buf[i - 2])) l += 0.22;
          l += tex[i] * 0.65;
          // Soft Bayer dither transition across warm highlight / base / cool shadow
          if (l > 0.36 + (b - 0.5) * 0.45) px[i] = r[1];
          else if (l < -0.32 + (b - 0.5) * 0.45) px[i] = r[2];
          else px[i] = r[0];
        } else if (x > 1 && x < H - 2 && y > 1 && y < H - 2) {
          // Selective 2px colored pixel-art outline (brighter hue above, deep rich plum-dark below)
          const nU = buf[i - H], nD = buf[i + H], nL = buf[i - 1], nR = buf[i + 1];
          const src = nD || nR || nL || nU;
          if (src && pal[src]) {
            const rr = pal[src];
            const isShadow = (nU || nL) && !nD;
            px[i] = isShadow ? rr[4] : rr[3];
          } else {
            const f2 = buf[i - H * 2] || buf[i + H * 2] || buf[i - 2] || buf[i + 2];
            if (f2 && pal[f2]) {
              const rr = pal[f2];
              px[i] = (buf[i - H * 2] || buf[i - 2]) ? rr[4] : rr[3];
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const sway = Math.round(Math.sin(t * Math.PI / 12) * 1.2);
      // White figure-skating boot angled facing right
      poly("W0", [[15,10 + sway],[29,10 + sway],[30,31 + sway],[50,36 + sway],[51,44 + sway],[14,44 + sway]]);
      poly("W1", [[16,11 + sway],[28,11 + sway],[29,31 + sway],[48,37 + sway],[49,43 + sway],[15,43 + sway]]);
      poly("W2", [[17,12 + sway],[23,12 + sway],[24,32 + sway],[43,38 + sway],[16,42 + sway]]);
      // Crisp boot laces
      for (let y = 15; y <= 29; y += 4) line("W0", 25, y + sway, 30, y + 1 + sway);
      // Stacked brown heel & sole base
      rect("H", 14, 43 + sway, 13, 4);
      rect("H", 27, 43 + sway, 22, 2);
      // Silver steel skating blade peeking beneath heel & toe
      rect("S1", 19, 47 + sway, 3, 4);
      rect("S1", 41, 45 + sway, 3, 6);
      line("S2", 9, 51 + sway, 53, 51 + sway, 2);
      dot("Wh", 53, 50 + sway);
      // Bright red rubber blade edge guard wrapping silver blade snugly
      rect("R0", 9, 49 + sway, 44, 5);
      rect("R1", 10, 49 + sway, 41, 3);
      rect("R2", 11, 49 + sway, 20, 1);
      // Gleaming sparkle traveling across silver heel/blade edge
      const gx = 12 + (t / 24) * 40;
      if (t % 12 < 6) {
        dot("Wh", gx, 48 + sway);
        dot("S2", gx - 1, 48 + sway); dot("S2", gx + 1, 48 + sway);
      }
    paintHi();
    return canvas;
  };
})();
return ice_skate_blade_guard_hi;
},
function(){
const glass_dolphin_figurine_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 70;
  const SC = 2.342857;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4282854168,4283646260,4283114269,4282194967,4281078033],C0:[4289554467,4290346559,4288367909,4286200350,4283441173],C1:[4293765196,4294557288,4291655747,4288698933,4284952609],C2:[4294958233,4294963893,4292582522,4289426528,4285414712],C3:[4294964438,4294967282,4292586662,4286403675,4284034873],W:[4294967295,4294967295,4292588484,4286404715,4284035394],B0:[4288248922,4289041014,4287322701,4285416508,4282983717],B1:[4292921249,4293713341,4291005824,4288178788,4284692538]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC + OFF), my = Math.round(y * SC + OFF);
    const rad = Math.ceil(SC * 0.50);
    for (let j = my - rad + 1; j <= my + rad - 1; j++)
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++)
        if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC + OFF), my0 = Math.round(y * SC + OFF);
    const mx1 = Math.round((x + w) * SC + OFF), my1 = Math.round((y + h) * SC + OFF);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC + OFF, mcy = cy * SC + OFF, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < H - 4 && y >= 4 && y < H - 4) {
          buf[y * H + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.54, th * 0.50);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC + OFF, p[1] * SC + OFF]);
    let mMinY = H, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < H - 4 && y >= 4 && y < H - 4) buf[y * H + x] = c || "";
        }
      }
    }
  }
  // Precompute subtle static organic micro-texture table for ultra-fast frames (<1ms)
  const tex = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    tex[y * H + x] = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.65 + (h2(x, y) - 0.5) * 0.25;
  }
  function paintHi() {
    px.fill(0);
    for (let y = 0; y < H; y++) {
      const row = y * H;
      for (let x = 0; x < H; x++) {
        const i = row + x;
        const g = buf[i];
        if (g) {
          const r = pal[g];
          if (!r) continue;
          const b = bayer[y & 3][x & 3] * 0.0625;
          // Painterly lighting: top-left receives warm highlight rim, bottom-right receives cool AO shadow
          let l = 0.0;
          if (y > 2 && x > 2 && (!buf[i - H] || !buf[i - 1])) l += 0.58;
          if (y < H - 3 && x < H - 3 && (!buf[i + H] || !buf[i + 1])) l -= 0.55;
          if (y > 3 && x > 3 && (!buf[i - H * 2] && !buf[i - 2])) l += 0.22;
          l += tex[i] * 0.65;
          // Soft Bayer dither transition across warm highlight / base / cool shadow
          if (l > 0.36 + (b - 0.5) * 0.45) px[i] = r[1];
          else if (l < -0.32 + (b - 0.5) * 0.45) px[i] = r[2];
          else px[i] = r[0];
        } else if (x > 1 && x < H - 2 && y > 1 && y < H - 2) {
          // Selective 2px colored pixel-art outline (brighter hue above, deep rich plum-dark below)
          const nU = buf[i - H], nD = buf[i + H], nL = buf[i - 1], nR = buf[i + 1];
          const src = nD || nR || nL || nU;
          if (src && pal[src]) {
            const rr = pal[src];
            const isShadow = (nU || nL) && !nD;
            px[i] = isShadow ? rr[4] : rr[3];
          } else {
            const f2 = buf[i - H * 2] || buf[i + H * 2] || buf[i - 2] || buf[i + 2];
            if (f2 && pal[f2]) {
              const rr = pal[f2];
              px[i] = (buf[i - H * 2] || buf[i - 2]) ? rr[4] : rr[3];
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const gleam = 16 + (t / 24) * 38;
      // Clear glass oval display stand base
      oval("B0", 34.5, 56, 15, 4);
      oval("B1", 34.5, 55, 14, 3);
      line("W", 24, 54, 35, 54);
      // Arched leaping translucent cyan blown-glass dolphin body
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const a = Math.PI * 1.15 - u * Math.PI * 0.95;
        const dx = 35 + Math.cos(a) * 19;
        const dy = 41 - Math.sin(a) * 21;
        const r = u < 0.25 ? 2.5 + u * 20 : 7.5 * (1 - (u - 0.25) / 0.85);
        disc("C0", dx, dy, r + 0.5);
        disc("C1", dx - 0.5, dy - 0.5, r);
        if (Math.abs(dx - gleam) < 5) disc("W", dx - 1, dy - 1, r * 0.55);
        else if (r > 2.5) disc("C2", dx - 1, dy - 1.2, r * 0.58);
      }
      // Graceful dorsal fin & tail fluke
      poly("C1", [[34,19],[41,11],[43,22]]);
      line("C3", 36, 17, 40, 13);
      poly("C1", [[48,37],[57,41],[55,47]]);
      poly("C2", [[48,37],[55,34],[56,39]]);
      // Slender dolphin snout pointing down-left toward base
      line("C2", 18, 36, 12, 41, 2);
      dot("W", 12, 40);
      // Support glass stem joining dolphin belly to base
      rect("B1", 33, 45, 3, 10);
    paintHi();
    return canvas;
  };
})();
return glass_dolphin_figurine_hi;
},
function(){
const wooden_agogos_pair_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 68;
  const SC = 2.411765;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4279507499,4280299591,4280555563,4280161058,4279831831],W0:[4280037460,4280829552,4280952648,4280491577,4280029731],W1:[4281356938,4282149030,4281941615,4281282391,4280490803],W2:[4282809533,4283601625,4283128468,4282139764,4281017667],W3:[4285574630,4286366719,4285234354,4283784587,4282003791],S:[4289566860,4290358952,4288376177,4286206552,4283444276],G1:[4283754651,4284546743,4283868284,4282677857,4281352249],G2:[4290314211,4291100671,4288983983,4284438624,4282790204],W:[4294967295,4294967295,4292588484,4286404715,4284035394]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC + OFF), my = Math.round(y * SC + OFF);
    const rad = Math.ceil(SC * 0.50);
    for (let j = my - rad + 1; j <= my + rad - 1; j++)
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++)
        if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC + OFF), my0 = Math.round(y * SC + OFF);
    const mx1 = Math.round((x + w) * SC + OFF), my1 = Math.round((y + h) * SC + OFF);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC + OFF, mcy = cy * SC + OFF, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < H - 4 && y >= 4 && y < H - 4) {
          buf[y * H + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.54, th * 0.50);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC + OFF, p[1] * SC + OFF]);
    let mMinY = H, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < H - 4 && y >= 4 && y < H - 4) buf[y * H + x] = c || "";
        }
      }
    }
  }
  // Precompute subtle static organic micro-texture table for ultra-fast frames (<1ms)
  const tex = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    tex[y * H + x] = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.65 + (h2(x, y) - 0.5) * 0.25;
  }
  function paintHi() {
    px.fill(0);
    for (let y = 0; y < H; y++) {
      const row = y * H;
      for (let x = 0; x < H; x++) {
        const i = row + x;
        const g = buf[i];
        if (g) {
          const r = pal[g];
          if (!r) continue;
          const b = bayer[y & 3][x & 3] * 0.0625;
          // Painterly lighting: top-left receives warm highlight rim, bottom-right receives cool AO shadow
          let l = 0.0;
          if (y > 2 && x > 2 && (!buf[i - H] || !buf[i - 1])) l += 0.58;
          if (y < H - 3 && x < H - 3 && (!buf[i + H] || !buf[i + 1])) l -= 0.55;
          if (y > 3 && x > 3 && (!buf[i - H * 2] && !buf[i - 2])) l += 0.22;
          l += tex[i] * 0.65;
          // Soft Bayer dither transition across warm highlight / base / cool shadow
          if (l > 0.36 + (b - 0.5) * 0.45) px[i] = r[1];
          else if (l < -0.32 + (b - 0.5) * 0.45) px[i] = r[2];
          else px[i] = r[0];
        } else if (x > 1 && x < H - 2 && y > 1 && y < H - 2) {
          // Selective 2px colored pixel-art outline (brighter hue above, deep rich plum-dark below)
          const nU = buf[i - H], nD = buf[i + H], nL = buf[i - 1], nR = buf[i + 1];
          const src = nD || nR || nL || nU;
          if (src && pal[src]) {
            const rr = pal[src];
            const isShadow = (nU || nL) && !nD;
            px[i] = isShadow ? rr[4] : rr[3];
          } else {
            const f2 = buf[i - H * 2] || buf[i + H * 2] || buf[i - 2] || buf[i + 2];
            if (f2 && pal[f2]) {
              const rr = pal[f2];
              px[i] = (buf[i - H * 2] || buf[i - 2]) ? rr[4] : rr[3];
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 20;
      const hit = t < 10 ? 0 : 1;
      const struck = (t % 10 < 3);
      // Metal curved V-bow connecting two carved wooden tubes
      for (let a = Math.PI * 0.7; a <= Math.PI * 1.4; a += 0.1) {
        dot("V", 18 + Math.cos(a) * 6, 35 + Math.sin(a) * 14);
        dot("V", 19 + Math.cos(a) * 6, 35 + Math.sin(a) * 14);
      }
      // Smaller upper wooden tube angled up-right
      line("W0", 17, 29, 44, 16, 8);
      line("W1", 17, 28, 44, 15, 6);
      line("W2", 18, 27, 43, 14, 3);
      oval("K", 44, 15, 3, 4.5);
      // Larger lower wooden tube angled slightly down-right
      line("W0", 17, 40, 50, 38, 10);
      line("W1", 17, 39, 50, 37, 8);
      line("W2", 18, 37, 49, 35, 3);
      oval("K", 50, 37, 3.5, 5.5);
      // Wooden striker mallet tapping upper/lower alternating tubes
      const my = hit === 0 ? (struck ? 23 : 20) : (struck ? 45 : 49);
      line("W2", 34, 57, 41, my, 2);
      disc("W3", 41, my, 3);
      // Bright yellow-green sound rings bursting on beats
      if (struck) {
        const sy = hit === 0 ? 15 : 37;
        const sx = hit === 0 ? 45 : 51;
        for (let a = -0.8; a <= 0.8; a += 0.4) {
          dot("G1", sx + Math.cos(a) * 6, sy + Math.sin(a) * 6);
          dot("G2", sx + Math.cos(a) * 9, sy + Math.sin(a) * 9);
        }
      }
    paintHi();
    return canvas;
  };
})();
return wooden_agogos_pair_hi;
},
function(){
const raw_citrine_cluster_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 70;
  const SC = 2.342857;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4279508267,4280300359,4280556075,4280161570,4279831831],M0:[4287397756,4288189848,4286667877,4284892751,4282656303],M1:[4291082421,4291874513,4289561486,4287128175,4284036160],M2:[4294109670,4294901759,4291929266,4286075233,4283838013],C0:[4278864537,4279656629,4280039546,4279774048,4279638328],C1:[4279663577,4280455669,4280638120,4280239236,4279903563],C2:[4280723711,4281515775,4281497796,4280900249,4280299607],C3:[4284931327,4285723391,4284783812,4282207339,4281281346],C4:[4290639871,4291428351,4289179332,4284568939,4282855490],W:[4294967295,4294967295,4292588484,4286404715,4284035394]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC + OFF), my = Math.round(y * SC + OFF);
    const rad = Math.ceil(SC * 0.50);
    for (let j = my - rad + 1; j <= my + rad - 1; j++)
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++)
        if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC + OFF), my0 = Math.round(y * SC + OFF);
    const mx1 = Math.round((x + w) * SC + OFF), my1 = Math.round((y + h) * SC + OFF);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC + OFF, mcy = cy * SC + OFF, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < H - 4 && y >= 4 && y < H - 4) {
          buf[y * H + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.54, th * 0.50);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC + OFF, p[1] * SC + OFF]);
    let mMinY = H, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < H - 4 && y >= 4 && y < H - 4) buf[y * H + x] = c || "";
        }
      }
    }
  }
  // Precompute subtle static organic micro-texture table for ultra-fast frames (<1ms)
  const tex = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    tex[y * H + x] = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.65 + (h2(x, y) - 0.5) * 0.25;
  }
  function paintHi() {
    px.fill(0);
    for (let y = 0; y < H; y++) {
      const row = y * H;
      for (let x = 0; x < H; x++) {
        const i = row + x;
        const g = buf[i];
        if (g) {
          const r = pal[g];
          if (!r) continue;
          const b = bayer[y & 3][x & 3] * 0.0625;
          // Painterly lighting: top-left receives warm highlight rim, bottom-right receives cool AO shadow
          let l = 0.0;
          if (y > 2 && x > 2 && (!buf[i - H] || !buf[i - 1])) l += 0.58;
          if (y < H - 3 && x < H - 3 && (!buf[i + H] || !buf[i + 1])) l -= 0.55;
          if (y > 3 && x > 3 && (!buf[i - H * 2] && !buf[i - 2])) l += 0.22;
          l += tex[i] * 0.65;
          // Soft Bayer dither transition across warm highlight / base / cool shadow
          if (l > 0.36 + (b - 0.5) * 0.45) px[i] = r[1];
          else if (l < -0.32 + (b - 0.5) * 0.45) px[i] = r[2];
          else px[i] = r[0];
        } else if (x > 1 && x < H - 2 && y > 1 && y < H - 2) {
          // Selective 2px colored pixel-art outline (brighter hue above, deep rich plum-dark below)
          const nU = buf[i - H], nD = buf[i + H], nL = buf[i - 1], nR = buf[i + 1];
          const src = nD || nR || nL || nU;
          if (src && pal[src]) {
            const rr = pal[src];
            const isShadow = (nU || nL) && !nD;
            px[i] = isShadow ? rr[4] : rr[3];
          } else {
            const f2 = buf[i - H * 2] || buf[i + H * 2] || buf[i - 2] || buf[i + 2];
            if (f2 && pal[f2]) {
              const rr = pal[f2];
              px[i] = (buf[i - H * 2] || buf[i - 2]) ? rr[4] : rr[3];
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function crystal(bx, by, tx, ty, w, glow) {
        const dx = tx - bx, dy = ty - by, len = Math.hypot(dx, dy);
        const nx = -dy / len * w, ny = dx / len * w;
        const mx = tx - dx * 0.22, my = ty - dy * 0.22;
        poly(glow ? "C3" : "C1", [[bx - nx, by - ny], [mx - nx, my - ny], [tx, ty], [mx + nx, my + ny], [bx + nx, by + ny]]);
        poly(glow ? "C4" : "C2", [[bx - nx, by - ny], [mx - nx, my - ny], [tx, ty], [bx, by]]);
        line(glow ? "W" : "C4", bx - nx * 0.5, by - ny * 0.5, tx, ty);
      }
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 28;
      const gIdx = Math.floor(t / 4) % 7;
      // Radiating warm honey-amber hexagonal citrine crystal spikes
      crystal(28, 43, 14, 24, 4.5, gIdx === 0);
      crystal(33, 42, 22, 14, 5.2, gIdx === 1);
      crystal(35, 42, 35, 11, 5.8, gIdx === 2);
      crystal(39, 43, 48, 16, 5.0, gIdx === 3);
      crystal(43, 44, 57, 29, 4.2, gIdx === 4);
      crystal(27, 45, 29, 25, 4.5, gIdx === 5);
      crystal(41, 45, 42, 28, 4.5, gIdx === 6);
      // White quartz matrix rock base cradling crystals
      poly("M0", [[15,49],[25,40],[45,40],[55,48],[51,57],[19,57]]);
      poly("M1", [[17,48],[26,41],[44,41],[53,48],[49,55],[21,55]]);
      poly("M2", [[20,46],[27,42],[40,42],[37,49],[23,51]]);
      // Crisp twinkling diamond sparkles on lit tip
      const tips = [[14,24],[22,14],[35,11],[48,16],[57,29],[29,25],[42,28]];
      const [sx, sy] = tips[gIdx];
      line("W", sx - 3, sy, sx + 3, sy);
      line("W", sx, sy - 3, sx, sy + 3);
    paintHi();
    return canvas;
  };
})();
return raw_citrine_cluster_hi;
},
function(){
const wooden_shoe_tree_pair_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 68;
  const SC = 2.411765;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4279507499,4280299591,4280555563,4280161058,4279831831],W0:[4280436090,4281228182,4281283940,4280691022,4280162095],W1:[4282085048,4282877140,4282536336,4281679217,4280754753],W2:[4284324318,4285116410,4284313260,4283061126,4281543757],W3:[4287941623,4288733695,4287074494,4285230228,4282857812],S0:[4285092938,4285885030,4284890945,4283510835,4281867040],S1:[4290288782,4291080874,4288966770,4286600282,4283706677],S2:[4294305500,4294966520,4292059818,4286140510,4283903290],Wh:[4294967295,4294967295,4292588484,4286404715,4284035394]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC + OFF), my = Math.round(y * SC + OFF);
    const rad = Math.ceil(SC * 0.50);
    for (let j = my - rad + 1; j <= my + rad - 1; j++)
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++)
        if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC + OFF), my0 = Math.round(y * SC + OFF);
    const mx1 = Math.round((x + w) * SC + OFF), my1 = Math.round((y + h) * SC + OFF);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC + OFF, mcy = cy * SC + OFF, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < H - 4 && y >= 4 && y < H - 4) {
          buf[y * H + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.54, th * 0.50);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC + OFF, p[1] * SC + OFF]);
    let mMinY = H, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < H - 4 && y >= 4 && y < H - 4) buf[y * H + x] = c || "";
        }
      }
    }
  }
  // Precompute subtle static organic micro-texture table for ultra-fast frames (<1ms)
  const tex = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    tex[y * H + x] = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.65 + (h2(x, y) - 0.5) * 0.25;
  }
  function paintHi() {
    px.fill(0);
    for (let y = 0; y < H; y++) {
      const row = y * H;
      for (let x = 0; x < H; x++) {
        const i = row + x;
        const g = buf[i];
        if (g) {
          const r = pal[g];
          if (!r) continue;
          const b = bayer[y & 3][x & 3] * 0.0625;
          // Painterly lighting: top-left receives warm highlight rim, bottom-right receives cool AO shadow
          let l = 0.0;
          if (y > 2 && x > 2 && (!buf[i - H] || !buf[i - 1])) l += 0.58;
          if (y < H - 3 && x < H - 3 && (!buf[i + H] || !buf[i + 1])) l -= 0.55;
          if (y > 3 && x > 3 && (!buf[i - H * 2] && !buf[i - 2])) l += 0.22;
          l += tex[i] * 0.65;
          // Soft Bayer dither transition across warm highlight / base / cool shadow
          if (l > 0.36 + (b - 0.5) * 0.45) px[i] = r[1];
          else if (l < -0.32 + (b - 0.5) * 0.45) px[i] = r[2];
          else px[i] = r[0];
        } else if (x > 1 && x < H - 2 && y > 1 && y < H - 2) {
          // Selective 2px colored pixel-art outline (brighter hue above, deep rich plum-dark below)
          const nU = buf[i - H], nD = buf[i + H], nL = buf[i - 1], nR = buf[i + 1];
          const src = nD || nR || nL || nU;
          if (src && pal[src]) {
            const rr = pal[src];
            const isShadow = (nU || nL) && !nD;
            px[i] = isShadow ? rr[4] : rr[3];
          } else {
            const f2 = buf[i - H * 2] || buf[i + H * 2] || buf[i - 2] || buf[i + 2];
            if (f2 && pal[f2]) {
              const rr = pal[f2];
              px[i] = (buf[i - H * 2] || buf[i - 2]) ? rr[4] : rr[3];
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function tree(ox, oy, flex) {
        // Rounded bright cedar toe block
        oval("W0", ox + 10, oy + 12, 11, 7.5);
        oval("W1", ox + 10, oy + 11, 10, 6.5);
        oval("W2", ox + 7, oy + 9, 6.5, 3.8);
        dot("W3", ox + 5, oy + 8);
        // Connecting spiral silver metal spring
        for (let s = 0; s <= 10; s++) {
          const x = ox + 19 + s * (1.8 + flex * 0.15);
          const y = oy + 9 + Math.sin(s * 1.4) * 3;
          disc("S1", x, y, 1.5);
          dot("Wh", x - 0.3, y - 0.5);
        }
        // Small turned cedar heel ball
        disc("W0", ox + 39 + flex, oy + 9, 5);
        disc("W2", ox + 38.5 + flex, oy + 8, 3.5);
        dot("W3", ox + 37.5 + flex, oy + 7);
      }
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const flex = Math.sin(t * Math.PI / 12) * 1.8;
      tree(11, 17, flex);
      tree(12, 36, -flex);
    paintHi();
    return canvas;
  };
})();
return wooden_shoe_tree_pair_hi;
},
function(){
const wind_leaf_vortex_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 70;
  const SC = 2.342857;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4280363288,4281155380,4281213469,4280687383,4280160273],G0:[4281228319,4282020411,4281877794,4281218075,4280491283],G1:[4282226235,4283018327,4282674230,4281815339,4280822812],G2:[4283617140,4284409232,4283732832,4282609227,4281350701],G3:[4287492802,4288282590,4286753688,4284972919,4282729284],W0:[4293118089,4293910181,4291137135,4288309847,4284758067],W1:[4294963408,4294967276,4292585890,4286403417,4284034872],W:[4294967295,4294967295,4292588484,4286404715,4284035394]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC + OFF), my = Math.round(y * SC + OFF);
    const rad = Math.ceil(SC * 0.50);
    for (let j = my - rad + 1; j <= my + rad - 1; j++)
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++)
        if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC + OFF), my0 = Math.round(y * SC + OFF);
    const mx1 = Math.round((x + w) * SC + OFF), my1 = Math.round((y + h) * SC + OFF);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC + OFF, mcy = cy * SC + OFF, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < H - 4 && y >= 4 && y < H - 4) {
          buf[y * H + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.54, th * 0.50);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC + OFF, p[1] * SC + OFF]);
    let mMinY = H, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < H - 4 && y >= 4 && y < H - 4) buf[y * H + x] = c || "";
        }
      }
    }
  }
  // Precompute subtle static organic micro-texture table for ultra-fast frames (<1ms)
  const tex = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    tex[y * H + x] = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.65 + (h2(x, y) - 0.5) * 0.25;
  }
  function paintHi() {
    px.fill(0);
    for (let y = 0; y < H; y++) {
      const row = y * H;
      for (let x = 0; x < H; x++) {
        const i = row + x;
        const g = buf[i];
        if (g) {
          const r = pal[g];
          if (!r) continue;
          const b = bayer[y & 3][x & 3] * 0.0625;
          // Painterly lighting: top-left receives warm highlight rim, bottom-right receives cool AO shadow
          let l = 0.0;
          if (y > 2 && x > 2 && (!buf[i - H] || !buf[i - 1])) l += 0.58;
          if (y < H - 3 && x < H - 3 && (!buf[i + H] || !buf[i + 1])) l -= 0.55;
          if (y > 3 && x > 3 && (!buf[i - H * 2] && !buf[i - 2])) l += 0.22;
          l += tex[i] * 0.65;
          // Soft Bayer dither transition across warm highlight / base / cool shadow
          if (l > 0.36 + (b - 0.5) * 0.45) px[i] = r[1];
          else if (l < -0.32 + (b - 0.5) * 0.45) px[i] = r[2];
          else px[i] = r[0];
        } else if (x > 1 && x < H - 2 && y > 1 && y < H - 2) {
          // Selective 2px colored pixel-art outline (brighter hue above, deep rich plum-dark below)
          const nU = buf[i - H], nD = buf[i + H], nL = buf[i - 1], nR = buf[i + 1];
          const src = nD || nR || nL || nU;
          if (src && pal[src]) {
            const rr = pal[src];
            const isShadow = (nU || nL) && !nD;
            px[i] = isShadow ? rr[4] : rr[3];
          } else {
            const f2 = buf[i - H * 2] || buf[i + H * 2] || buf[i - 2] || buf[i + 2];
            if (f2 && pal[f2]) {
              const rr = pal[f2];
              px[i] = (buf[i - H * 2] || buf[i - 2]) ? rr[4] : rr[3];
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 20;
      const ph = t * Math.PI / 10;
      // Smooth swirling translucent wind funnel ribbons (broader top tapering to pointed base)
      for (let r = 0; r < 5; r++) {
        const p = ((t / 20) + r / 5) % 1;
        const y = 58 - p * 43;
        const rx = 4 + p * 18;
        for (let a = 0; a <= Math.PI * 1.4; a += 0.08) {
          const ang = a + ph + r * 1.1;
          const x = 34.5 + Math.cos(ang) * rx;
          const wy = y + Math.sin(ang) * 3.5;
          disc(p > 0.55 ? "W" : "W1", x, wy, p > 0.4 ? 1.3 : 0.9);
          dot("W0", x, wy + 1.2);
        }
      }
      // Fresh bright green leaves spiraling cleanly around wind funnel
      for (let i = 0; i < 6; i++) {
        const p = ((t / 20) + i / 6) % 1;
        const y = 55 - p * 40;
        const rx = 6 + p * 17;
        const a = ph * 2 + i * 2.1;
        const lx = 34.5 + Math.cos(a) * rx;
        const ly = y + Math.sin(a) * 3.5;
        oval("G0", lx, ly, 4, 2.5);
        oval(Math.sin(a) >= 0 ? "G2" : "G1", lx - 0.3, ly - 0.3, 3.2, 1.8);
        dot("G3", lx - 1, ly - 0.6);
      }
      // Crisp wind sparkle particles
      for (let i = 0; i < 4; i++) {
        const p = ((t + i * 5) % 20) / 20;
        dot(p < 0.5 ? "W" : "G3", 17 + i * 11, 52 - p * 36);
      }
    paintHi();
    return canvas;
  };
})();
return wind_leaf_vortex_hi;
},
function(){
const river_bamboo_raft_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 72;
  const SC = 2.277778;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4280165405,4280957497,4281015841,4280555546,4280094483],G0:[4280966195,4281758287,4281681201,4281021479,4280360217],G1:[4282226270,4283018362,4282674256,4281815359,4280822822],G2:[4284272534,4285064626,4284257144,4283002462,4281547319],G3:[4288410322,4289200110,4287474595,4283650906,4282199864],C0:[4281622141,4282414233,4282205798,4281414992,4280622640],C1:[4284326089,4285118181,4284314525,4283061883,4281544262],C2:[4287943920,4288735999,4287076025,4285231248,4282858322],B0:[4288570399,4289362491,4287580706,4285610011,4283113235],B1:[4293632581,4294424673,4291523646,4288632625,4284952351],B2:[4294959260,4294964920,4292583036,4289427041,4285414969],W:[4294967295,4294967295,4292588484,4286404715,4284035394]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC + OFF), my = Math.round(y * SC + OFF);
    const rad = Math.ceil(SC * 0.50);
    for (let j = my - rad + 1; j <= my + rad - 1; j++)
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++)
        if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC + OFF), my0 = Math.round(y * SC + OFF);
    const mx1 = Math.round((x + w) * SC + OFF), my1 = Math.round((y + h) * SC + OFF);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < H - 4 && j >= 4 && j < H - 4) buf[j * H + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC + OFF, mcy = cy * SC + OFF, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < H - 4 && y >= 4 && y < H - 4) {
          buf[y * H + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.54, th * 0.50);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC + OFF, p[1] * SC + OFF]);
    let mMinY = H, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < H - 4 && y >= 4 && y < H - 4) buf[y * H + x] = c || "";
        }
      }
    }
  }
  // Precompute subtle static organic micro-texture table for ultra-fast frames (<1ms)
  const tex = new Float32Array(H * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < H; x++) {
    tex[y * H + x] = (snoise(x * 0.14, y * 0.14) - 0.5) * 0.65 + (h2(x, y) - 0.5) * 0.25;
  }
  function paintHi() {
    px.fill(0);
    for (let y = 0; y < H; y++) {
      const row = y * H;
      for (let x = 0; x < H; x++) {
        const i = row + x;
        const g = buf[i];
        if (g) {
          const r = pal[g];
          if (!r) continue;
          const b = bayer[y & 3][x & 3] * 0.0625;
          // Painterly lighting: top-left receives warm highlight rim, bottom-right receives cool AO shadow
          let l = 0.0;
          if (y > 2 && x > 2 && (!buf[i - H] || !buf[i - 1])) l += 0.58;
          if (y < H - 3 && x < H - 3 && (!buf[i + H] || !buf[i + 1])) l -= 0.55;
          if (y > 3 && x > 3 && (!buf[i - H * 2] && !buf[i - 2])) l += 0.22;
          l += tex[i] * 0.65;
          // Soft Bayer dither transition across warm highlight / base / cool shadow
          if (l > 0.36 + (b - 0.5) * 0.45) px[i] = r[1];
          else if (l < -0.32 + (b - 0.5) * 0.45) px[i] = r[2];
          else px[i] = r[0];
        } else if (x > 1 && x < H - 2 && y > 1 && y < H - 2) {
          // Selective 2px colored pixel-art outline (brighter hue above, deep rich plum-dark below)
          const nU = buf[i - H], nD = buf[i + H], nL = buf[i - 1], nR = buf[i + 1];
          const src = nD || nR || nL || nU;
          if (src && pal[src]) {
            const rr = pal[src];
            const isShadow = (nU || nL) && !nD;
            px[i] = isShadow ? rr[4] : rr[3];
          } else {
            const f2 = buf[i - H * 2] || buf[i + H * 2] || buf[i - 2] || buf[i + 2];
            if (f2 && pal[f2]) {
              const rr = pal[f2];
              px[i] = (buf[i - H * 2] || buf[i - 2]) ? rr[4] : rr[3];
            }
          }
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const bob = Math.round(Math.sin(t * Math.PI / 12) * 1.2);
      // Richer blue river ripples framing bamboo raft
      for (let x = 9; x <= 62; x++) {
        const edge = Math.abs(x - 35.5) / 27;
        const wave = Math.sin((x - 9) * 0.35 - t * Math.PI / 6) * 1.8;
        const top = Math.round(45 + wave);
        const bot = Math.round(52 - edge * edge * 4);
        for (let y = top; y <= bot; y++) {
          dot(y === top ? ((x + t) % 5 < 2 ? "W" : "B2") : y < top + 3 ? "B1" : "B0", x, y);
        }
      }
      // Diagonal lashed green bamboo poles forming rustic river raft
      for (let i = 0; i < 6; i++) {
        const oy = 37 + i * 2 + bob;
        line("G0", 14 + i, oy, 54 - i * 0.5, oy - 3, 2);
        line(i % 2 ? "G1" : "G2", 14 + i, oy - 1, 54 - i * 0.5, oy - 4, 1);
      }
      // Twine rope lashings crossing poles
      for (const lx of [22, 36, 48]) {
        line("C0", lx, 34 + bob, lx + 2, 46 + bob, 2);
        dot("C1", lx, 36 + bob);
      }
      // Conical woven bamboo hat resting on raft center
      poly("C1", [[25,36 + bob],[36,24 + bob],[47,36 + bob]]);
      poly("C2", [[26,35 + bob],[36,25 + bob],[37,35 + bob]]);
      line("C0", 25, 36 + bob, 47, 36 + bob);
      // Long bamboo punting pole angled right paddling water
      line("G0", 40, 35 + bob, 57, 13 + bob, 2);
      line("G3", 40, 34 + bob, 57, 12 + bob, 1);
    paintHi();
    return canvas;
  };
})();
return river_bamboo_raft_hi;
}
]);
