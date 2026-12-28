window.pixelBatch("6531-hi",[
function(){
const tin_drummer_bear_hi = (() => {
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
  const pal = {K:[4280555554,4281347646,4281341476,4280816157,4280224788],B0:[4280564590,4281356682,4281347675,4280820808,4280227115],B1:[4281752223,4282544315,4282270590,4281480035,4280622394],B2:[4283466447,4284258539,4283588257,4282533758,4281280328],B3:[4286230507,4287022591,4285758901,4284178062,4282266193],R0:[4280557196,4281349288,4281342577,4280816984,4280225332],R1:[4281544652,4282336744,4282132127,4281409148,4280554055],R2:[4283588594,4284380671,4283713466,4282594962,4281343571],U0:[4285218078,4286010170,4284952354,4283573531,4281931027],U1:[4288897585,4289689677,4287842607,4285806373,4283244313],U2:[4292252251,4293044343,4290472270,4287778621,4284427045],G0:[4280252584,4281044676,4281096325,4280631912,4280099900],G1:[4282630640,4283422719,4282943929,4282017680,4280956498],G2:[4288475391,4289265663,4287539652,4283716459,4282265410],W:[4293982202,4294770687,4291800768,4286010729,4283772993],S:[4291411123,4292203215,4289824397,4287325294,4284101952],D:[4286935654,4287727746,4286338133,4284628803,4282524457]};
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
    const t = f % 16;
      const hitL = t < 8 ? (t < 2 ? 1 : t < 4 ? 0 : 0.4) : 0;
      const hitR = t >= 8 ? (t < 10 ? 1 : t < 12 ? 0 : 0.4) : 0;
      const bob = (t === 1 || t === 9) ? 1 : 0;
      // Wind-up brass key protruding from left side
      rect("G0", 14, 37 + bob, 6, 2);
      oval("G1", 13, 34 + bob, 3, 3.5);
      oval("G1", 13, 41 + bob, 3, 3.5);
      dot("G2", 12, 33 + bob); dot("G2", 12, 40 + bob);
      // Tin legs & shiny metal shoes
      rect("U0", 27, 50, 7, 9); rect("U1", 28, 50, 4, 8);
      rect("U0", 38, 50, 7, 9); rect("U1", 39, 50, 4, 8);
      oval("R0", 29, 60, 5, 3); oval("R1", 29, 59, 4, 2); dot("W", 27, 58);
      oval("R0", 43, 60, 5, 3); oval("R1", 43, 59, 4, 2); dot("W", 41, 58);
      // Torso with red tin vest & brass buttons
      oval("R0", 36, 40 + bob, 13, 12);
      oval("R1", 35, 39 + bob, 11, 11);
      oval("R2", 31, 35 + bob, 5, 5);
      dot("G1", 36, 35 + bob); dot("G1", 36, 39 + bob);
      // Round bear ears
      disc("B0", 24, 15 + bob, 5); disc("B2", 24, 15 + bob, 3.5); disc("B3", 24, 16 + bob, 2);
      disc("B0", 48, 15 + bob, 5); disc("B2", 48, 15 + bob, 3.5); disc("B3", 48, 16 + bob, 2);
      // Retro bear head
      oval("B0", 36, 23 + bob, 13, 11);
      oval("B1", 36, 22 + bob, 12, 10);
      oval("B2", 34, 20 + bob, 9, 7);
      // Snout, nose, rosy tin cheeks, eyes
      oval("B3", 36, 26 + bob, 6, 4.5);
      oval("K", 36, 24 + bob, 2.5, 1.5); dot("W", 35, 24 + bob);
      line("K", 36, 26 + bob, 36, 28 + bob);
      line("K", 34, 28 + bob, 38, 28 + bob);
      disc("K", 30, 21 + bob, 1.5); dot("W", 29, 20 + bob);
      disc("K", 42, 21 + bob, 1.5); dot("W", 41, 20 + bob);
      oval("R2", 26, 24 + bob, 2, 1.3); oval("R2", 46, 24 + bob, 2, 1.3);
      // Rivet detail on tin forehead
      dot("V", 36, 15 + bob); dot("W", 35, 15 + bob);
      // Chest red & white striped parade drum
      for (let y = 40; y <= 51; y++) {
        for (let x = 25; x <= 47; x++) {
          const d = (x - 25) % 6;
          let c = d < 3 ? (x > 40 ? "R0" : "R1") : (x > 40 ? "V" : "W");
          if (y === 40 || y === 51) c = "G1";
          if (y === 41 || y === 50) c = "G0";
          // Zigzag cords
          if ((x - 25 + y) % 8 === 0) c = "G2";
          dot(c, x, y);
        }
      }
      oval("G1", 36, 40, 11.5, 3.5);
      oval("W", 36, 39.5, 9.5, 2.5);
      oval("V", 36, 39.5, 7, 1.6);
      // Left arm & drumstick
      const ly = Math.round(31 + hitL * 8);
      line("R1", 24, 34 + bob, 19, ly, 4);
      line("B2", 19, ly, 21, ly);
      line("G0", 19, ly, 31, Math.round(32 + hitL * 7), 2);
      disc("W", 31, Math.round(32 + hitL * 7), 2);
      // Right arm & drumstick
      const ry = Math.round(31 + hitR * 8);
      line("R0", 48, 34 + bob, 53, ry, 4);
      line("B1", 53, ry, 51, ry);
      line("G0", 53, ry, 41, Math.round(32 + hitR * 7), 2);
      disc("W", 41, Math.round(32 + hitR * 7), 2);
      // Crisp beat impact sparkles
      if (t === 1 || t === 2) {
        dot("G2", 31, 35); dot("W", 29, 34); dot("G1", 33, 33);
      }
      if (t === 9 || t === 10) {
        dot("G2", 41, 35); dot("W", 43, 34); dot("G1", 39, 33);
      }
    paintHi();
    return canvas;
  };
})();
return tin_drummer_bear_hi;
},
function(){
const bouldering_crash_pad_hi = (() => {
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
  const pal = {K:[4281344029,4282136121,4281932833,4281275930,4280487443],B0:[4286201624,4286993716,4285739293,4284163607,4282258961],B1:[4291258408,4292050500,4289678633,4287183392,4284096534],B2:[4293956685,4294748777,4291783491,4288827445,4285016865],B3:[4294953369,4294959029,4292579194,4289424224,4285413432],O0:[4279516574,4280308666,4280561534,4280165730,4279833913],O1:[4280181472,4280973564,4281026989,4280563591,4280098637],O2:[4282224639,4283016703,4282673092,4281814681,4280822359],O3:[4287285247,4288077311,4286614980,4284836505,4282660951],S:[4283580472,4284372564,4283707956,4282590761,4281341467],s:[4287263336,4288055428,4286600279,4284825412,4282655529],G:[4292925135,4293717227,4291008673,4288180606,4284693576],W:[4294967295,4294967295,4292588484,4286404715,4284035394],C:[4294307304,4294967295,4292061107,4286141026,4283903549]};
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
      const bounce = t < 8 ? Math.sin(t * Math.PI / 8) * 3.5 : Math.sin((t - 8) * Math.PI / 16) * 0.8;
      const dip = Math.round(bounce);
      // Soft contact shadow underneath crash pad
      poly("V", [[12,48],[35,58],[58,47],[55,50],[35,60],[15,51]]);
      // Left blue half front vertical slab thickness
      for (let x = 11; x <= 34; x++) {
        const u = (x - 11) / 23;
        const top = Math.round(34 + u * 11 + dip * u);
        const bot = Math.round(45 + u * 11);
        for (let y = top; y <= bot; y++) {
          dot(y === top ? "B2" : y < bot - 2 ? "B1" : "B0", x, y);
        }
      }
      // Right orange half front vertical slab thickness
      for (let x = 35; x <= 58; x++) {
        const u = (x - 35) / 23;
        const top = Math.round(45 - u * 11 + dip * (1 - u));
        const bot = Math.round(56 - u * 11);
        for (let y = top; y <= bot; y++) {
          dot(y === top ? "O2" : y < bot - 2 ? "O1" : "O0", x, y);
        }
      }
      // Top cushioned surface (split left blue / right orange with press dip at center fold)
      for (let x = 11; x <= 58; x++) {
        for (let y = 17; y <= 48; y++) {
          // Diamond skewed crash pad top
          const p = (x - 34.5) / 24;
          const q = (y - 31.5) / 13.5;
          if (Math.abs(p) + Math.abs(q) > 1.02) continue;
          const midDist = Math.abs(x - 34.5);
          const py = Math.round(y + dip * Math.max(0, 1 - midDist / 14));
          if (x < 34) {
            let c = "B2";
            if (p + q < -0.5) c = "B3";
            else if (midDist < 4) c = "B1";
            if (Math.hypot(x - 24, y - 30) < 4) c = bayer[y & 3][x & 3] < 6 ? "B3" : "B2";
            dot(c, x, py);
          } else if (x > 35) {
            let c = "O2";
            if (p - q < -0.2 && y < 29) c = "O3";
            else if (midDist < 4) c = "O1";
            if (Math.hypot(x - 45, y - 32) < 4) c = bayer[y & 3][x & 3] < 6 ? "O3" : "O2";
            dot(c, x, py);
          } else {
            dot("V", x, py);
          }
        }
      }
      // Center seam crease & black closure buckle straps on front
      line("V", 34, 45 + dip, 34, 56);
      line("s", 35, 45 + dip, 35, 56);
      for (const sx of [24, 45]) {
        const sy = sx < 35 ? Math.round(41 + dip * 0.5) : Math.round(42 + dip * 0.5);
        rect("V", sx - 2, sy, 5, 9);
        rect("G", sx - 1, sy + 3, 3, 2);
        dot("W", sx - 1, sy + 3);
      }
      // Carry handle strap on left front edge
      rect("V", 14, 40, 2, 5);
      rect("V", 19, 43, 2, 5);
      line("s", 14, 44, 20, 47);
      // White chalk puff clouds bursting softly when pressed
      const chalks = [[29,26,-0.7,-1],[35,24,0,-1.3],[41,27,0.8,-0.9],[33,29,-0.3,-0.8],[38,25,0.4,-1.1]];
      if (t >= 1 && t <= 16) {
        const a = (t - 1) / 15;
        chalks.forEach(([cx, cy, vx, vy], i) => {
          const px = cx + vx * a * 11;
          const py = cy + vy * a * 11 + a * a * 4;
          if (a < 0.5) disc("W", px, py, i === 1 ? 2 : 1.4);
          else if (a < 0.85) dot("C", px, py);
        });
      }
      // Small white chalk dusting smudge left on landing center
      for (let i = -3; i <= 3; i++) {
        if (bayer[3][i + 4] < 8) dot("C", 34 + i, 31 + dip);
      }
    paintHi();
    return canvas;
  };
})();
return bouldering_crash_pad_hi;
},
function(){
const woven_straw_star_hi = (() => {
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
  const pal = {K:[4279837496,4280629588,4280819252,4280358953,4279963419],S0:[4280642716,4281434808,4281421692,4280826977,4280230201],S1:[4281899727,4282691819,4282412961,4281619326,4280692040],S2:[4284336368,4285128447,4284321465,4283067024,4281546834],S3:[4288277503,4289069055,4287342276,4283584875,4282199618],W:[4292934655,4293722111,4291015108,4285552235,4283511106],R0:[4280557455,4281349547,4281342835,4280817242,4280225333],R1:[4281480662,4282272754,4282067622,4281344386,4280554314],R2:[4284247551,4285039615,4284240068,4282989977,4281540951]};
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
    const t = f % 32;
      const ang = Math.sin(t * Math.PI / 16) * 0.22;
      const cx = 34.5, cy = 35;
      function rot(x, y) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        return [cx + x * ca - y * sa, cy + x * sa + y * ca];
      }
      // Eight-point woven Nordic straw star rays (4 main + 4 diagonal)
      const rays = [
        [0, -25, 1], [25, 0, 1], [0, 25, 1], [-25, 0, 1],
        [19, -19, 0], [19, 19, 0], [-19, 19, 0], [-19, -19, 0]
      ];
      // Back hanging red thread loop
      const [lx, ly] = rot(0, -29);
      line("R1", cx, cy - 22, lx, ly);
      oval("R0", lx, ly + 2, 2.5, 3);
      // Draw diagonal rays behind main rays
      for (const [rx, ry, main] of rays) {
        if (main) continue;
        const len = Math.hypot(rx, ry);
        const nx = -ry / len, ny = rx / len;
        const p0 = rot(nx * 3.5, ny * 3.5);
        const p1 = rot(rx, ry);
        const p2 = rot(-nx * 3.5, -ny * 3.5);
        poly("S1", [p0, p1, p2]);
        poly("S0", [rot(0,0), p1, p2]);
        line("S2", ...rot(0, 0), ...rot(rx * 0.85, ry * 0.85));
        // Red thread tie near tip
        const ta = rot(rx * 0.68 + nx * 2, ry * 0.68 + ny * 2);
        const tb = rot(rx * 0.68 - nx * 2, ry * 0.68 - ny * 2);
        line("R1", ta[0], ta[1], tb[0], tb[1], 2);
      }
      // Woven outer diamond ring of golden straw strips
      for (let i = 0; i < 4; i++) {
        const a0 = i * Math.PI / 2, a1 = (i + 1) * Math.PI / 2;
        const p0 = rot(Math.cos(a0) * 14, Math.sin(a0) * 14);
        const p1 = rot(Math.cos(a1) * 14, Math.sin(a1) * 14);
        line("S0", p0[0], p0[1], p1[0], p1[1], 4);
        line("S2", p0[0], p0[1], p1[0], p1[1], 2);
      }
      // Main 4 tall straw rays on top
      for (const [rx, ry, main] of rays) {
        if (!main) continue;
        const len = Math.hypot(rx, ry);
        const nx = -ry / len, ny = rx / len;
        const p0 = rot(nx * 4.5, ny * 4.5);
        const p1 = rot(rx, ry);
        const p2 = rot(-nx * 4.5, -ny * 4.5);
        poly("S2", [p0, p1, p2]);
        poly("S1", [rot(0,0), p1, p2]);
        line("S3", ...rot(0, 0), ...rot(rx * 0.9, ry * 0.9));
        if (rx < 0 || ry < 0) dot("W", ...rot(rx * 0.55, ry * 0.55));
        // Red thread wrapping bands
        const t1a = rot(rx * 0.62 + nx * 2.5, ry * 0.62 + ny * 2.5);
        const t1b = rot(rx * 0.62 - nx * 2.5, ry * 0.62 - ny * 2.5);
        line("R1", t1a[0], t1a[1], t1b[0], t1b[1], 2);
        dot("R2", t1a[0], t1a[1]);
      }
      // Woven red-tied center rosette
      oval("S0", cx, cy, 8, 8);
      oval("S2", cx, cy, 7, 7);
      oval("S3", cx - 1, cy - 1, 4, 4);
      line("R0", ...rot(-5, -5), ...rot(5, 5), 2);
      line("R1", ...rot(5, -5), ...rot(-5, 5), 2);
      disc("R1", cx, cy, 2.5);
      dot("R2", cx - 1, cy - 1);
      // Warm rotating highlight twinkle on straw tips
      const spIdx = Math.floor(t / 4) % 8;
      const [sx, sy] = rot(rays[spIdx][0] * 0.85, rays[spIdx][1] * 0.85);
      dot("W", sx, sy); dot("S3", sx - 1, sy); dot("S3", sx + 1, sy);
    paintHi();
    return canvas;
  };
})();
return woven_straw_star_hi;
},
function(){
const ceramic_udu_shaker_hi = (() => {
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
  const pal = {K:[4279703595,4280495687,4280686123,4280291874,4279897111],C0:[4280100958,4280893050,4281016656,4280490559,4280029222],C1:[4280959377,4281751469,4281676404,4281018203,4280358454],C2:[4282146493,4282938585,4282599060,4281742708,4280819267],C3:[4284384991,4285177083,4284309933,4283058567,4281608269],C4:[4288068338,4288860415,4287202490,4285293458,4282922323],P:[4291092978,4291885055,4289568698,4284763750,4282985535],p:[4287410379,4288202471,4286676638,4284898940,4282659399],H:[4279440164,4280232256,4280488742,4280094750,4279831317],O1:[4281243135,4282035199,4281887684,4281225625,4280494935],O2:[4283287551,4284079615,4283469252,4282411673,4281219159],W:[4291950335,4292739071,4290227652,4285158763,4283248706]};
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
      const rock = Math.sin(t * Math.PI / 10) * 0.22;
      const cx = 33.5, cy = 38;
      function rt(x, y) {
        const ca = Math.cos(rock), sa = Math.sin(rock);
        return [cx + x * ca - y * sa, cy + x * sa + y * ca];
      }
      // Round terracotta udu body
      for (let y = -19; y <= 18; y++) {
        for (let x = -19; x <= 19; x++) {
          const r = Math.hypot(x / 18, y / 17);
          if (r > 1) continue;
          const [px, py] = rt(x, y);
          let c;
          const light = -x * 0.04 - y * 0.04;
          if (light > 0.55) c = "C4";
          else if (light > 0.15) c = "C3";
          else if (light > -0.25) c = "C2";
          else if (light > -0.65) c = "C1";
          else c = "C0";
          // Painted white cream geometric band & chevron motifs around belly
          if (y >= 1 && y <= 8 && Math.abs(x) < 17) {
            if (y === 1 || y === 8) c = light > -0.2 ? "P" : "p";
            else if (Math.abs((x + 24) % 8 - 4) === Math.abs(y - 4.5) || Math.abs((x + 24) % 8 - 4) === 0 && y === 4) {
              c = light > -0.2 ? "P" : "p";
            }
          }
          // Dotted lower ring
          if (y === 11 && Math.abs(x) % 4 === 0 && Math.abs(x) < 14) c = "p";
          dot(c, px, py);
        }
      }
      // Flared ceramic top neck & opening
      for (let y = -25; y <= -16; y++) {
        const w = y < -22 ? 8 : 6;
        for (let x = -w; x <= w; x++) {
          const [px, py] = rt(x, y);
          dot(x < -2 ? "C3" : x < 3 ? "C2" : "C0", px, py);
        }
      }
      const [mx, my] = rt(0, -25);
      oval("C0", mx, my, 8, 2.6);
      oval("H", mx, my, 5.5, 1.4);
      // Side round finger port hole on right face
      const [hx, hy] = rt(9, -6);
      oval("C0", hx, hy, 4.5, 5);
      oval("H", hx + 0.5, hy, 3.2, 3.6);
      // Gloss highlight near shoulder
      const [gx, gy] = rt(-9, -9);
      oval("C4", gx, gy, 3, 2); dot("W", gx - 1, gy - 1);
      // Playful orange sound beads/notes popping gently left and right on shake beats
      const phaseL = (t + 4) % 20;
      const phaseR = (t + 14) % 20;
      if (phaseL < 9) {
        const a = phaseL / 8;
        disc("O1", 13 - a * 5, 29 - a * 9, a < 0.4 ? 2 : 1.3);
        dot("W", 12 - a * 5, 28 - a * 9);
        dot("O2", 16 - a * 4, 38 - a * 6);
      }
      if (phaseR < 9) {
        const a = phaseR / 8;
        disc("O1", 52 + a * 5, 28 - a * 8, a < 0.4 ? 2 : 1.3);
        dot("W", 51 + a * 5, 27 - a * 8);
        dot("O2", 49 + a * 4, 37 - a * 6);
      }
    paintHi();
    return canvas;
  };
})();
return ceramic_udu_shaker_hi;
},
function(){
const bundled_cinnamon_bark_hi = (() => {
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
  const pal = {K:[4279506217,4280298309,4280554538,4280160545,4279831318],B0:[4279639884,4280431976,4280621891,4280227381,4279897633],B1:[4280103802,4280895894,4281018724,4280492110,4280029999],B2:[4280699816,4281491908,4281481605,4280888424,4280293692],B3:[4282019537,4282811629,4282470818,4281679231,4280754761],B4:[4285046248,4285838335,4284838323,4283454860,4281806160],T0:[4281490042,4282282134,4282073956,4281348942,4280556847],T1:[4283207608,4283999700,4283393936,4282404465,4281150017],T2:[4286103520,4286895612,4285696173,4284114567,4282201677],A1:[4283748351,4284540415,4283864004,4282674841,4281350743],A2:[4288278783,4289069055,4287343044,4283585387,4282199874],W:[4294967295,4294967295,4292588484,4286404715,4284035394]};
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
  function barkStick(x0, y0, x1, y1, r) {
        const dx = x1 - x0, dy = y1 - y0;
        const len = Math.hypot(dx, dy);
        const nx = -dy / len, ny = dx / len;
        for (let s = 0; s <= len; s++) {
          const p = s / len;
          const sx = x0 + dx * p, sy = y0 + dy * p;
          for (let w = -r; w <= r; w++) {
            const c = w < -r * 0.35 ? "B3" : w < r * 0.2 ? "B2" : w < r * 0.65 ? "B1" : "B0";
            dot(c, sx + nx * w, sy + ny * w);
          }
          // Subtle lengthwise bark grain line
          if (s % 5 < 3) dot("B1", sx + nx * 0.5, sy + ny * 0.5);
          if (s % 7 === 0) dot("B4", sx - nx * (r * 0.5), sy - ny * (r * 0.5));
        }
        // Curled cinnamon roll spiral end visible at lower-left tip
        oval("B3", x0, y0, r, r + 0.5);
        oval("B0", x0 + 0.5, y0, r * 0.65, r * 0.65);
        dot("B2", x0, y0); dot("B4", x0 - 1, y0 - 1);
      }
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 30;
      const ph = t * Math.PI / 15;
      // Bundle of 4 diagonally stacked curled cinnamon bark sticks
      barkStick(14, 42, 46, 17, 4);
      barkStick(20, 50, 53, 25, 4);
      barkStick(17, 47, 50, 22, 4.2);
      barkStick(23, 39, 49, 19, 3.6);
      // Twine hemp cord wrapped tightly twice across middle
      for (let k = -1; k <= 1; k += 2) {
        const tx = 34 + k * 2, ty = 32 + k * 1;
        line("T0", tx - 7, ty - 9, tx + 8, ty + 8, 2);
        line("T1", tx - 7, ty - 9, tx + 7, ty + 7, 1);
        dot("T2", tx - 4, ty - 6);
      }
      // Tied twine bow & trailing tails swaying subtly
      const sway = Math.sin(ph) * 1.6;
      oval("T0", 30, 39, 4, 3); oval("T2", 29, 38, 2.5, 1.5);
      oval("T0", 40, 33, 4, 3); oval("T2", 39, 32, 2.5, 1.5);
      disc("T1", 35, 36, 2); dot("T2", 34, 35);
      line("T1", 35, 38, 30 + sway, 49, 1);
      line("T1", 36, 38, 41 + sway * 1.2, 48, 1);
      // Rising pale-golden aromatic scent sparkles
      for (let i = 0; i < 4; i++) {
        const p = ((t + i * 7.5) % 30) / 30;
        const ax = 21 + i * 9 + Math.sin(ph + i * 1.8) * 3;
        const ay = 34 - p * 22;
        if (ay < 8) continue;
        if (p > 0.25 && p < 0.72) {
          dot("A1", ax - 1, ay); dot("A1", ax + 1, ay);
          dot("A1", ax, ay - 1); dot("A1", ax, ay + 1);
          dot("W", ax, ay);
        } else dot("A2", ax, ay);
      }
    paintHi();
    return canvas;
  };
})();
return bundled_cinnamon_bark_hi;
},
function(){
const enamel_soap_bucket_hi = (() => {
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
  const pal = {K:[4281738269,4282530361,4282261025,4281473050,4280618771],E0:[4291408030,4292200122,4289822334,4287323746,4284101177],E1:[4293647310,4294439402,4291533728,4285877336,4283706167],E2:[4294636782,4294967295,4292324535,4286272612,4283969342],W:[4294967295,4294967295,4292588484,4286404715,4284035394],R0:[4287580187,4288372279,4286854943,4285016601,4282718226],R1:[4291588651,4292380743,4289942571,4287381282,4284162839],R2:[4294091610,4294883702,4291917133,4288895036,4285083429],M0:[4285553230,4286345322,4285219652,4283773750,4281998625],M1:[4289894536,4290686628,4288638318,4286403158,4283575347],M2:[4293449933,4294242025,4291402144,4288508541,4284890184],H0:[4280962429,4281754521,4281678438,4281019728,4280359216],H1:[4282940858,4283732950,4283194258,4282205554,4281083202],H2:[4286165219,4286957311,4285693615,4284178057,4282266190],B0:[4292580406,4293372498,4290734899,4287975464,4284558106],B1:[4294953074,4294958734,4292578910,4289423946,4285413420],B2:[4294963138,4294967262,4292585880,4286403156,4284034869]};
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
      // Arched steel handle wire rising above bucket with wooden grip
      for (let a = Math.PI; a <= Math.PI * 2; a += 0.05) {
        const hx = 34.5 + Math.cos(a) * 19;
        const hy = 29 + Math.sin(a) * 18;
        dot(hy < 16 ? "M2" : "M1", hx, hy);
        dot("M0", hx, hy + 1);
      }
      // Wooden center grip
      rect("H0", 29, 10, 12, 4);
      rect("H1", 29, 10, 12, 3);
      rect("H2", 30, 10, 9, 1);
      // Tapered white enamel bucket exterior
      for (let y = 29; y <= 59; y++) {
        const q = (y - 29) / 30;
        const half = Math.round(18 - q * 4.5);
        for (let x = 34.5 - half; x <= 34.5 + half; x++) {
          const u = (x - 34.5) / half;
          let c = u < -0.45 ? "W" : u < 0.25 ? "E2" : u < 0.72 ? "E1" : "E0";
          if (y === 57 || y === 58) c = u < 0 ? "R1" : "R0";
          if (y === 59) c = "R0";
          // Embossed slight horizontal ridge line near middle
          if (y === 41) c = u < 0 ? "E1" : "E0";
          if (y === 42) c = u < 0.3 ? "W" : "E2";
          dot(c, x, y);
        }
      }
      // Bottom rounded shadow arc
      oval("R0", 34.5, 59, 13.5, 2.5);
      // Side handle pivot ears
      disc("M0", 16, 29, 2.5); dot("M2", 16, 28);
      disc("M0", 53, 29, 2.5); dot("M2", 53, 28);
      // Top opening water surface & blue enamel rim
      oval("R0", 34.5, 29, 19.5, 7);
      oval("R1", 34.5, 28.5, 19, 6.2);
      oval("B0", 34.5, 29, 16.5, 4.8);
      // Rippling clear soapy water inside
      for (let y = 25; y <= 33; y++) {
        for (let x = 19; x <= 50; x++) {
          const u = (x - 34.5) / 16.2, v = (y - 29) / 4.6;
          if (u * u + v * v > 1) continue;
          const rip = Math.sin(Math.hypot(u * 6, v * 3) - ph * 1.5);
          dot(rip > 0.45 ? "B2" : rip > -0.2 ? "B1" : "B0", x, y);
        }
      }
      // Front crisp blue rolled rim lip
      for (let a = 0; a <= Math.PI; a += 0.04) {
        const rx = 34.5 + Math.cos(a) * 19;
        const ry = 29 + Math.sin(a) * 6.5;
        dot(Math.cos(a) < 0 ? "R2" : "R1", rx, ry);
        dot("R0", rx, ry + 1);
      }
      // Soap bubbles floating and bobbing above water
      const bubbles = [[26,24,3.5,0],[35,23,4.2,1.6],[42,25,3,3.1],[30,27,2.4,4.2]];
      bubbles.forEach(([bx, by, r, off]) => {
        const dy = Math.sin(ph + off) * 1.8;
        disc("B1", bx, by + dy, r);
        disc("B2", bx - 0.5, by + dy - 0.5, r * 0.72);
        dot("W", bx - r * 0.4, by + dy - r * 0.4);
      });
      // Sparkle glint on bubble & clean rim
      if (t % 12 < 5) {
        const sx = 38, sy = 19 + (t % 5);
        dot("W", sx, sy); dot("B2", sx - 1, sy); dot("B2", sx + 1, sy);
        dot("B2", sx, sy - 1); dot("B2", sx, sy + 1);
      }
      // Bucket front specular glint
      line("W", 21, 37, 23, 52);
    paintHi();
    return canvas;
  };
})();
return enamel_soap_bucket_hi;
},
function(){
const moon_crescent_wave_hi = (() => {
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
  const pal = {K:[4282852115,4283644207,4283112986,4282193941,4281077520],C0:[4288563225,4289355317,4287575838,4285606424,4283111442],C1:[4292771877,4293563969,4290862375,4288103967,4284622357],C2:[4294952284,4294957944,4292578382,4289423678,4285413158],C3:[4294962088,4294967236,4292585093,4286402890,4284034607],W:[4294967295,4294967295,4292588484,4286404715,4284035394]};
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
    const t = f % 18;
      const ph = t * Math.PI / 9;
      const shift = Math.round(Math.sin(ph) * 2.5);
      // Outer sharp glowing cyan crescent slash moving right
      for (let y = 10; y <= 61; y++) {
        for (let x = 14; x <= 61; x++) {
          const dOut = Math.hypot(x - (25 + shift), y - 35.5);
          const dIn = Math.hypot(x - (16 + shift), y - 35.5);
          const inCres = dOut <= 28 && dIn >= 21 && x >= 24 + shift;
          if (!inCres) continue;
          const thick = dOut > 25.5 ? 3 : dIn < 23 ? 0 : dOut > 22 ? 2 : 1;
          const c = thick === 3 ? "W" : thick === 2 ? "C3" : thick === 1 ? "C2" : "C1";
          dot(c, x, y);
        }
      }
      // Secondary sharp core arc layered slightly left
      for (let a = -1.1; a <= 1.1; a += 0.03) {
        const cx = 25 + shift + Math.cos(a) * 26.5;
        const cy = 35.5 + Math.sin(a) * 26.5;
        dot("W", cx, cy);
        dot("C3", cx - 2, cy);
        dot("C1", cx - 5, cy);
      }
      // Dynamic trailing speed arcs sweeping behind crescent
      for (let i = 0; i < 4; i++) {
        const sy = 21 + i * 9;
        const lx = 10 + ((t * 2 + i * 5) % 12);
        const len = 10 + (i % 2) * 5;
        line(i % 2 ? "C2" : "C3", lx, sy, lx + len, sy + (sy < 35 ? 2 : -2));
        dot("W", lx + len, sy + (sy < 35 ? 2 : -2));
      }
      // Sparkling blue light particles shedding from trailing edge
      for (let i = 0; i < 7; i++) {
        const p = ((t + i * 2.6) % 18) / 18;
        const px = 38 + shift - p * 27 - (i % 2) * 2;
        const py = 16 + i * 6.5 + Math.sin(ph + i) * 2;
        if (px < 8) continue;
        if (p < 0.35) {
          dot("C3", px - 1, py); dot("C3", px + 1, py);
          dot("C3", px, py - 1); dot("C3", px, py + 1);
          dot("W", px, py);
        } else if (p < 0.7) disc("C2", px, py, 1);
        else dot("C1", px, py);
      }
    paintHi();
    return canvas;
  };
})();
return moon_crescent_wave_hi;
},
function(){
const mountain_cable_basket_hi = (() => {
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
  const pal = {K:[4281211935,4282004027,4281866530,4281209883,4280487187],S0:[4285092683,4285884775,4284890690,4283510836,4281867041],S1:[4288578938,4289371030,4287586404,4285614414,4283115311],S2:[4292592824,4293384916,4290743184,4287981681,4284561217],Y0:[4279662264,4280454356,4280637072,4280238449,4279903297],Y1:[4280594667,4281386751,4281368245,4280835726,4280234577],Y2:[4284407039,4285199103,4284325060,4283069593,4281613655],Y3:[4289262591,4290052095,4288129988,4284044395,4282462018],W0:[4280696934,4281489026,4281479765,4280886851,4280292905],W1:[4282345886,4283137978,4282731902,4281875298,4280885305],W2:[4284650703,4285442795,4284509089,4283256958,4281674568],C:[4294963416,4294967284,4292585896,4286403420,4284034874]};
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
      const sway = Math.sin(ph) * 0.10;
      const slide = Math.round(Math.sin(ph) * 1.5);
      // Heavy diagonal mountain steel cable running top-left to upper-right
      line("S0", 8, 22, 63, 12, 3);
      line("S2", 8, 21, 63, 11, 1);
      // Pulley carriage wheel riding on steel cable
      const px = 35 + slide, py = 17;
      disc("S0", px, py, 4.5); disc("S2", px, py, 2.5); dot("K", px, py);
      disc("S0", px - 6, py + 1, 2.5); disc("S1", px - 6, py + 1, 1.2);
      disc("S0", px + 6, py - 1, 2.5); disc("S1", px + 6, py - 1, 1.2);
      // Swinging pivot transform centered on pulley
      function rt(x, y) {
        const ca = Math.cos(sway), sa = Math.sin(sway);
        return [px + x * ca - y * sa, py + x * sa + y * ca];
      }
      // Curved hanger arm descending to open basket
      line("S0", ...rt(0, 3), ...rt(0, 14), 3);
      line("S2", ...rt(-1, 3), ...rt(-1, 14), 1);
      line("S0", ...rt(-11, 16), ...rt(11, 16), 2);
      line("S0", ...rt(-11, 16), ...rt(-11, 22), 2);
      line("S0", ...rt(11, 16), ...rt(11, 22), 2);
      // Back side of yellow iron basket cage (bars)
      line("Y0", ...rt(-13, 21), ...rt(13, 21), 2);
      for (const bx of [-10, -5, 0, 5, 10]) {
        line("Y0", ...rt(bx, 21), ...rt(bx, 34), 1);
      }
      // Wooden slatted bench seat inside open basket
      poly("W1", [rt(-13, 30), rt(13, 30), rt(14, 34), rt(-14, 34)]);
      line("W2", ...rt(-12, 31), ...rt(12, 31));
      // Solid yellow painted lower basket tub
      poly("Y1", [rt(-14, 33), rt(14, 33), rt(12, 43), rt(-12, 43)]);
      poly("Y0", [rt(4, 33), rt(14, 33), rt(12, 43), rt(4, 43)]);
      poly("Y2", [rt(-14, 33), rt(-2, 33), rt(-3, 42), rt(-12, 42)]);
      // Front protective safety bar & side posts
      line("Y2", ...rt(-14, 24), ...rt(14, 24), 2);
      line("Y1", ...rt(-14, 24), ...rt(-14, 34), 2);
      line("Y0", ...rt(14, 24), ...rt(14, 34), 2);
      line("Y3", ...rt(-13, 23), ...rt(8, 23));
      // Bottom bumper rail & painted badge stripe
      line("Y0", ...rt(-11, 43), ...rt(11, 43), 2);
      line("S0", ...rt(-13, 37), ...rt(13, 37));
      dot("Y3", ...rt(-9, 35)); dot("Y3", ...rt(-8, 35));
      // Subtle alpine breeze lines drifting past
      for (let i = 0; i < 3; i++) {
        const wx = 58 - ((t * 3 + i * 11) % 44);
        const wy = 28 + i * 10;
        if (wx > 10 && wx < 58 && Math.abs(wx - px) > 15) line("C", wx, wy, wx + 4, wy);
      }
    paintHi();
    return canvas;
  };
})();
return mountain_cable_basket_hi;
},
function(){
const poison_vial_warning_hi = (() => {
  const canvas = document.createElement("canvas");
  const H = 164;
  const V = 66;
  const SC = 2.484848;
  const OFF = 0;
  canvas.width = canvas.height = H;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(H, H);
  const px = new Uint32Array(img.data.buffer);
  const raw = new Array(V * V);
  const buf = new Array(H * H);
  const pal = {K:[4280881951,4281674043,4281602850,4281012251,4280355603],F0:[4284558154,4285350246,4284490561,4283178035,4281667872],F1:[4288040312,4288832404,4287183458,4285279565,4282915118],F2:[4291593648,4292385740,4289945739,4287383917,4284163903],F3:[4294100192,4294892284,4291922861,4288899207,4285085517],P0:[4283699515,4284491607,4283830838,4282650411,4281338396],P1:[4288421741,4289213833,4287503194,4285535815,4283043371],P2:[4292885414,4293677506,4290981508,4288160871,4284683580],P3:[4294933977,4294939637,4292565928,4289414532,4285408587],W:[4294963967,4294967295,4292586436,4286403435,4284034882],G1:[4284016793,4284808885,4284064890,4282874464,4281483320],G2:[4288610271,4289396731,4287607725,4283717727,4282265915],D:[4281536804,4282328896,4282126886,4281405214,4280551957]};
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
      // Round status-badge frame emblem
      disc("F0", 32.5, 32.5, 25.5);
      disc("F1", 32.5, 32.5, 23.5);
      // Inner rim bevel glow
      for (let a = 0; a <= Math.PI * 2; a += 0.04) {
        const rx = 32.5 + Math.cos(a) * 23;
        const ry = 32.5 + Math.sin(a) * 23;
        dot(Math.sin(a) + Math.cos(a) < -0.2 ? "F3" : "F0", rx, ry);
      }
      disc("D", 32.5, 32.5, 19.5);
      // Subtle radial toxic glow rings in dark center
      for (let y = 14; y <= 51; y++) {
        for (let x = 14; x <= 51; x++) {
          const d = Math.hypot(x - 32.5, y - 34);
          if (d < 18 && bayer[y & 3][x & 3] < 4) dot("P0", x, y);
        }
      }
      // Large bold purple poison drop pulsing subtly
      const pul = Math.sin(ph) * 0.8;
      for (let y = 15; y <= 49; y++) {
        for (let x = 18; x <= 47; x++) {
          const q = (y - 16) / 33;
          if (q < 0 || q > 1) continue;
          const r = (q < 0.62 ? Math.pow(q / 0.62, 1.35) * 12.5 : Math.sqrt(Math.max(0, 1 - Math.pow((q - 0.62) / 0.38, 2))) * 12.5) + pul;
          const dx = Math.abs(x - 32.5);
          if (dx > r) continue;
          let c = dx > r - 1.5 ? "P0" : (x < 30 && y > 26 && y < 41) ? "P3" : (x > 36 || y > 43) ? "P1" : "P2";
          dot(c, x, y);
        }
      }
      // Crisp white specular teardrop shine
      oval("W", 27, 36, 2.2, 3.8);
      dot("W", 26, 32);
      // Tiny toxic bubbling spheres popping up smoothly around drop
      const bubs = [
        [24, 44, 0, 3.2], [41, 41, 8, 3.6], [34, 24, 16, 2.8]
      ];
      bubs.forEach(([bx, baseY, lag, maxR]) => {
        const p = ((t + lag) % 24) / 24;
        const by = baseY - p * 18;
        if (p < 0.72) {
          const r = maxR * (0.5 + p * 0.7);
          disc("P2", bx, by, r);
          disc("G1", bx, by, Math.max(1, r - 1.1));
          dot("W", bx - r * 0.35, by - r * 0.35);
        } else if (p < 0.88) {
          // Burst ring!
          dot("G2", bx - 3, by); dot("G2", bx + 3, by);
          dot("G2", bx, by - 3); dot("G2", bx, by + 3);
        }
      });
    paintHi();
    return canvas;
  };
})();
return poison_vial_warning_hi;
},
function(){
const wooden_ferry_pier_hut_hi = (() => {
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
  const pal = {K:[4281540893,4282332985,4282129441,4281407258,4280552979],W0:[4288575544,4289367636,4287584308,4285612585,4283114523],W1:[4291405148,4292197240,4289820238,4287322430,4284100390],W2:[4293644431,4294436523,4291531635,4288638554,4284955189],W3:[4294634693,4294967265,4292322970,4286272085,4283969077],R0:[4284034075,4284826167,4284032031,4282850329,4281471250],R1:[4287383851,4288175943,4286658603,4284885794,4282652695],R2:[4290277189,4291069281,4288958782,4286594609,4283703839],R3:[4292910451,4293702543,4290998623,4288173386,4284689709],P0:[4280432729,4281224821,4281281612,4280689212,4280161317],P1:[4281884047,4282676139,4282402163,4281611610,4280687925],P2:[4283860669,4284652761,4283916692,4282796404,4281411651],D:[4282854694,4283646786,4283114791,4282195231,4281078037],F0:[4280951974,4281744066,4281671300,4281014375,4280356668],F1:[4282271464,4283063551,4282660531,4281805196,4280817744],F2:[4286088447,4286880511,4285685956,4284106905,4282197847],Y:[4284274943,4285067007,4284258756,4283003545,4281547863],Wh:[4294769143,4294967295,4292456382,4286338664,4284035136],S:[4291606958,4292399050,4289954953,4287390571,4284167230]};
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
      // Wooden pier deck base pilings
      for (const px of [15, 35, 55]) {
        rect("P0", px - 2, 54, 4, 8);
        rect("P1", px - 2, 54, 2, 8);
      }
      rect("P0", 11, 51, 50, 4);
      rect("P1", 11, 51, 50, 3);
      rect("P2", 12, 51, 48, 1);
      // Light blue clapboard wooden hut body
      rect("W0", 17, 29, 38, 22);
      rect("W1", 17, 29, 32, 22);
      for (let y = 30; y <= 50; y++) {
        if (y % 4 === 0) line("W0", 17, y, 54, y);
        else if (y % 4 === 1) line("W2", 17, y, 48, y);
      }
      // Corner white wood trims
      rect("Wh", 16, 29, 3, 22);
      rect("Wh", 52, 29, 3, 22);
      // Ticket booth opening & warm interior light
      rect("D", 23, 35, 16, 10);
      rect("Y", 25, 37, 12, 6);
      // Tiny booth awning stripes & ticket shelf
      for (let x = 22; x <= 39; x++) dot((x % 4 < 2) ? "F1" : "Wh", x, 34);
      rect("P1", 21, 45, 20, 2); rect("P2", 21, 45, 20, 1);
      // Side doorway right
      rect("P0", 43, 35, 7, 16);
      rect("P1", 44, 36, 5, 15);
      dot("Y", 48, 43);
      // Small round red/white lifebuoy hanging under eaves swaying softly
      const lsw = Math.round(Math.sin(ph) * 1.2);
      const bx = 46 + lsw, by = 32;
      oval("Wh", bx, by, 4, 4);
      oval("F1", bx - 2.5, by, 1.5, 1.5); oval("F1", bx + 2.5, by, 1.5, 1.5);
      oval("F1", bx, by - 2.5, 1.5, 1.5); oval("F1", bx, by + 2.5, 1.5, 1.5);
      oval("W0", bx, by, 1.5, 1.5);
      // Dark blue shingled pitched roof
      poly("R0", [[11,30],[36,16],[60,30]]);
      poly("R1", [[12,29],[36,17],[56,29]]);
      for (let y = 19; y <= 29; y += 3) {
        const w = (y - 16) * 1.75;
        line("R2", 36 - w, y, 36 + w * 0.5, y);
      }
      line("R3", 14, 28, 36, 17);
      // Flagpole on roof ridge with fluttering red pennant flag
      line("V", 36, 7, 36, 17, 2);
      dot("Y", 36, 7);
      for (let s = 0; s < 14; s++) {
        const fw = Math.round((1 - s / 16) * 4);
        const wy = Math.round(Math.sin(ph * 2 - s * 0.5) * 1.4);
        for (let dy = -fw; dy <= fw; dy++) {
          dot(dy < 0 ? "F2" : dy === 0 ? "F1" : "F0", 37 + s, 10 + wy + dy);
        }
      }
    paintHi();
    return canvas;
  };
})();
return wooden_ferry_pier_hut_hi;
}
]);
