window.pixelBatch("6551-hi",[
function(){
const mini_popcorn_popper_hi = (() => {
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
  const pal = {K:[4280424484,4281216576,4281275942,4280685086,4280159253],R0:[4280688527,4281480619,4281473907,4280882778,4280290869],R1:[4281480662,4282272754,4282067622,4281344386,4280554314],R2:[4284247551,4285039615,4284240068,4282989977,4281540951],R3:[4287932159,4288724223,4287068100,4285225369,4282855511],G0:[4289565562,4290357654,4288375396,4286206030,4283444015],G1:[4293644984,4294437076,4291532176,4288638833,4284955457],G2:[4294964195,4294967295,4292586415,4286403680,4284034876],W:[4294967295,4294967295,4292588484,4286404715,4284035394],P0:[4286758105,4287550197,4286154408,4284507268,4282463563],P1:[4290242039,4291034111,4288914110,4284436328,4282723648],P2:[4293982975,4294770687,4291801284,4286010987,4283772994],Y:[4284275199,4285067263,4284259012,4283003801,4281547863],S:[4284895817,4285687909,4284759617,4283379507,4281801504],s:[4289434247,4290226339,4288244077,4286140246,4283444019]};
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
      // Clear dome cover behind popping kernels
      for (let y = 13; y <= 38; y++) {
        for (let x = 18; x <= 51; x++) {
          const rx = (x - 34.5) / 16.5, ry = (y - 38) / 24;
          if (rx * rx + ry * ry <= 1) dot(rx < -0.3 ? "G2" : rx > 0.45 ? "G0" : "G1", x, y);
        }
      }
      // Bouncing white popcorn kernels inside dome
      const seeds = [[25,35,0],[31,32,5],[37,34,10],[43,35,14],[29,36,2],[39,36,7],[34,31,17]];
      seeds.forEach(([bx, by, lag], i) => {
        const p = ((t + lag) % 12) / 12;
        const hop = Math.sin(p * Math.PI) * (i % 2 ? 12 : 16);
        const py = by - hop;
        disc("P0", bx, py + 0.5, 2.8);
        disc("P1", bx - 0.5, py, 2.3);
        dot("P2", bx - 1, py - 1);
        dot("Y", bx + 0.5, py + 0.5);
      });
      // Translucent glass curved front specular sheen
      for (let a = Math.PI * 1.1; a <= Math.PI * 1.5; a += 0.08) {
        dot("W", 34.5 + Math.cos(a) * 13.5, 38 + Math.sin(a) * 20);
        dot("G2", 34.5 + Math.cos(a) * 12, 38 + Math.sin(a) * 18.5);
      }
      // Red top cap lid knob
      oval("R0", 34.5, 14, 7, 3);
      oval("R1", 34.5, 13.5, 6, 2.5);
      oval("R2", 33, 12.5, 3, 1.2);
      // Yellow front dispenser chute
      poly("R0", [[40,26],[53,31],[52,41],[40,38]]);
      poly("Y", [[41,28],[51,32],[51,39],[41,37]]);
      line("W", 42, 30, 49, 33);
      // Retro red rounded motor base body
      for (let y = 37; y <= 57; y++) {
        const q = (y - 37) / 20;
        const half = Math.round(16 + Math.sin(q * Math.PI * 0.65) * 3.5);
        for (let x = 34.5 - half; x <= 34.5 + half; x++) {
          const u = (x - 34.5) / half;
          let c = u < -0.4 ? "R2" : u < 0.35 ? "R1" : "R0";
          if (y < 40) c = u < 0.3 ? "R3" : "R1";
          if (y > 54) c = "R0";
          dot(c, x, y);
        }
      }
      // Chrome waist rim & dark rubber feet
      rect("s", 17, 37, 35, 2); rect("W", 18, 37, 15, 1);
      oval("V", 23, 58, 4, 2); oval("V", 46, 58, 4, 2);
      // Power switch plate & glowing indicator
      rect("V", 30, 45, 9, 6);
      rect(t % 10 < 5 ? "Y" : "R2", 32, 47, 5, 2);
    paintHi();
    return canvas;
  };
})();
return mini_popcorn_popper_hi;
},
function(){
const wooden_clack_acrobat_hi = (() => {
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
  const pal = {K:[4281211935,4282004027,4281866530,4281209883,4280487187],B0:[4286595614,4287387706,4286067490,4284426011,4282390291],B1:[4291062576,4291854668,4289548079,4287118373,4284031256],B2:[4293960035,4294752127,4291785555,4288829249,4285017640],B3:[4294955688,4294961348,4292580741,4289425256,4285414204],R0:[4280557455,4281349547,4281342835,4280817242,4280225333],R1:[4281613273,4282405365,4282199720,4281410692,4280620363],R2:[4284708351,4285500415,4284569284,4283253145,4281738071],F1:[4288726770,4289518847,4287729082,4285688210,4283185235],F2:[4291092991,4291885055,4289568708,4284763755,4282985538],W:[4292278271,4293066751,4290490052,4285289835,4283314242],G:[4284273919,4285065983,4284257988,4283003033,4281547607]};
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
      const ph = (t / 24);
      // Two tall blue wooden ladder rails angled slightly in perspective
      rect("B0", 20, 10, 4, 50); rect("B1", 20, 10, 3, 50); rect("B2", 20, 10, 1, 50);
      rect("B0", 45, 10, 4, 50); rect("B1", 45, 10, 3, 50); rect("B2", 45, 10, 1, 50);
      // Five bright wooden rungs & bottom feet bar
      const rungs = [17, 26, 35, 44, 53];
      for (const ry of rungs) {
        rect("B0", 23, ry, 23, 3);
        rect("B2", 23, ry, 23, 2);
        rect("B3", 24, ry, 14, 1);
      }
      // Small yellow finial caps atop ladder rails
      disc("G", 22, 9, 2.2); disc("G", 47, 9, 2.2);
      // Red wooden tumbling acrobat figure flipping smoothly down rungs
      const seg = ph * 4;
      const stepIdx = Math.floor(seg);
      const u = seg - stepIdx;
      const ay = 16 + seg * 9 + Math.sin(u * Math.PI) * -4;
      const ax = 34.5 + (stepIdx % 2 === 0 ? Math.sin(u * Math.PI) * 3 : -Math.sin(u * Math.PI) * 3);
      const ang = u * Math.PI * 2;
      function rt(x, y) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        return [ax + x * ca - y * sa, ay + x * sa + y * ca];
      }
      // Acrobat limbs swinging out
      line("R0", ...rt(-5, 0), ...rt(-10, -5), 3);
      line("R2", ...rt(-5, 0), ...rt(-10, -5), 1);
      line("R0", ...rt(5, 0), ...rt(10, -5), 3);
      line("R2", ...rt(5, 0), ...rt(10, -5), 1);
      line("B0", ...rt(-3, 5), ...rt(-5, 11), 3);
      line("B0", ...rt(3, 5), ...rt(5, 11), 3);
      // Wooden red painted torso block
      poly("R1", [rt(-5,-4), rt(5,-4), rt(4,6), rt(-4,6)]);
      poly("R2", [rt(-5,-4), rt(1,-4), rt(0,5), rt(-4,5)]);
      dot("G", ...rt(0, 1));
      // Round smiling painted wooden head
      const [hx, hy] = rt(0, -8);
      disc("F1", hx, hy, 4.2); disc("F2", hx - 1, hy - 1, 2.4);
      dot("K", ...rt(-1.5, -8.5)); dot("K", ...rt(1.5, -8.5));
      dot("R0", ...rt(0, -6.5));
      // Crisp clack sparkle when passing each rung
      if (u < 0.25) {
        dot("W", 26, rungs[stepIdx] - 2);
        dot("G", 43, rungs[stepIdx] - 2);
      }
    paintHi();
    return canvas;
  };
})();
return wooden_clack_acrobat_hi;
},
function(){
const leather_pen_loop_clip_hi = (() => {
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
  const pal = {K:[4279638054,4280430146,4280620583,4280226335,4279897109],L0:[4280036175,4280828267,4280951621,4280491062,4280029474],L1:[4281026173,4281818265,4281742950,4281084240,4280358960],L2:[4282411181,4283203273,4282797449,4281875051,4280885310],L3:[4284650454,4285442546,4284508838,4283256962,4281674570],B0:[4280046970,4280839062,4280959076,4280496462,4280032047],B1:[4281044674,4281836766,4281755544,4281093495,4280363588],B2:[4283746800,4284538879,4283862969,4282674064,4281350226],B3:[4289130751,4289921023,4287998404,4283978603,4282396482],S0:[4285092938,4285885030,4284890945,4283510835,4281867040],S1:[4289566345,4290358437,4288375919,4286206295,4283444275],S2:[4293449420,4294241512,4291401887,4288508284,4284890183],W:[4294967295,4294967295,4292588484,4286404715,4284035394]};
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
      const sway = Math.sin(ph) * 0.08;
      // Top brass notebook clip clamp plate & hinged spring edge
      poly("B0", [[15,17],[46,17],[49,25],[13,25]]);
      poly("B1", [[16,18],[45,18],[48,24],[14,24]]);
      rect("B2", 16, 18, 28, 3);
      rect("B3", 17, 18, 15, 1);
      // Side clip rivets
      disc("B0", 20, 21, 1.5); dot("W", 19.5, 20.5);
      disc("B0", 42, 21, 1.5); dot("W", 41.5, 20.5);
      // Stitched brown leather backing patch hanging below clip
      rect("L0", 17, 25, 27, 22);
      rect("L1", 18, 25, 25, 20);
      rect("L2", 18, 25, 14, 18);
      // Saddle stitching dashes along leather perimeter
      for (let x = 20; x <= 40; x += 4) { dot("L3", x, 27); dot("L3", x, 43); }
      for (let y = 29; y <= 41; y += 4) { dot("L3", 20, y); dot("L3", 40, y); }
      // Slender silver ballpoint pen slipped inside leather loop swaying lightly
      const px = 46, py = 35;
      function rt(x, y) {
        const ca = Math.cos(sway), sa = Math.sin(sway);
        return [px + x * ca - y * sa, py + x * sa + y * ca];
      }
      // Back loop wrap behind pen
      oval("L0", 45, 35, 7, 6);
      // Silver pen barrel extending vertically above & below loop
      for (let s = -25; s <= 21; s++) {
        const hw = s > 15 ? 3 * (1 - (s - 15) / 7) : 3.2;
        if (hw < 0.5) continue;
        for (let w = -hw; w <= hw; w++) {
          let c = w < -1 ? "S2" : w < 1 ? "S1" : "S0";
          if (s > 16) c = "B1";
          if (s === -25 || s === -24) c = "B2";
          if (w < -1.5 && s % 3 !== 0 && s < 14) c = "W";
          dot(c, ...rt(w, s));
        }
      }
      // Pen pocket clip strip on side
      line("B2", ...rt(3.5, -22), ...rt(3.5, -7), 2);
      // Front brown leather strap loop hugging pen firmly
      for (let y = 30; y <= 40; y++) {
        for (let x = 39; x <= 51; x++) {
          dot(y < 33 ? "L3" : y < 38 ? "L2" : "L0", x, y);
        }
      }
      // Brass shine travelling across clip bar
      const gx = 17 + (t / 24) * 29;
      line("W", gx, 18, gx + 2, 23);
    paintHi();
    return canvas;
  };
})();
return leather_pen_loop_clip_hi;
},
function(){
const wooden_shoe_rack_bench_hi = (() => {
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
  const pal = {K:[4279507499,4280299591,4280555563,4280161058,4279831831],W0:[4280104025,4280896117,4281018700,4280492092,4280029989],W1:[4281357450,4282149542,4281941871,4281282647,4280490803],W2:[4283072189,4283864281,4283325588,4282271092,4281148995],W3:[4285574112,4286366204,4285233837,4283784327,4282003789],W4:[4289255927,4290047999,4288125630,4284042088,4282460992],S:[4280034618,4280826710,4280950582,4280490282,4280028955]};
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
    const t = f % 28;
      // Soft ground contact shadow
      poly("V", [[12,53],[58,53],[55,56],[15,56]]);
      // Back two wooden vertical legs
      rect("W0", 16, 28, 4, 24);
      rect("W0", 50, 28, 4, 24);
      // Upper slatted wooden shoe shelf (middle tier)
      for (let i = 0; i < 3; i++) {
        const y = 35 + i * 2;
        poly("W1", [[14 + i * 2, y], [54 - i * 2, y], [53 - i * 2, y + 2], [15 + i * 2, y + 2]]);
        line("W2", 15 + i * 2, y, 53 - i * 2, y);
      }
      // Lower slatted wooden shoe shelf (bottom tier)
      for (let i = 0; i < 3; i++) {
        const y = 45 + i * 2;
        poly("W1", [[14 + i * 2, y], [54 - i * 2, y], [53 - i * 2, y + 2], [15 + i * 2, y + 2]]);
        line("W3", 15 + i * 2, y, 53 - i * 2, y);
      }
      // Front thick wooden legs flanking shelves
      rect("W0", 12, 27, 5, 27); rect("W1", 12, 27, 3, 27); rect("W2", 12, 27, 1, 26);
      rect("W0", 53, 27, 5, 27); rect("W1", 53, 27, 3, 27); rect("W2", 53, 27, 1, 26);
      // Warm solid oak top bench seat slab (angled slightly for depth)
      poly("W3", [[9,22],[60,22],[58,29],[11,29]]);
      poly("W2", [[11,25],[58,25],[58,29],[11,29]]);
      // Top face with natural wood grain rings
      poly("W4", [[13,17],[56,17],[60,23],[9,23]]);
      for (let y = 18; y <= 22; y++) {
        const q = (y - 18) / 4;
        line("W3", 13 - q * 3, y, 56 + q * 3, y);
        if (y === 20) line("W2", 19, y, 42, y);
        if (y === 19) line("W2", 31, y, 51, y);
      }
      // Front thick bench edge bevel
      line("W0", 11, 29, 58, 29);
      line("W4", 10, 23, 59, 23);
      // Subtle gentle polish gleam sliding horizontally across oak bench top
      const gx = 12 + (t / 28) * 44;
      for (let y = 18; y <= 28; y++) {
        const tx = Math.round(gx + (y - 23) * 0.4);
        if (tx >= 11 && tx <= 57 && raw[y * V + tx]) dot("W4", tx, y);
      }
    paintHi();
    return canvas;
  };
})();
return wooden_shoe_rack_bench_hi;
},
function(){
const electromagnet_nail_lift_hi = (() => {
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
  const pal = {K:[4281344029,4282136121,4281932833,4281275930,4280487443],I0:[4283712314,4284504406,4283839542,4282656810,4281341723],I1:[4287394662,4288186754,4286665813,4284891203,4282655529],I2:[4291079326,4291871418,4289559422,4287126626,4284035385],C0:[4287580442,4288372534,4286855199,4285016857,4282718226],C1:[4292113708,4292905800,4290336300,4287709475,4284359447],C2:[4294946916,4294952576,4292574804,4289420866,4285411880],C3:[4294959288,4294964948,4292583056,4289427057,4285414977],R:[4281877472,4282669564,4282397869,4281608327,4280686413],Bk:[4283054904,4283846996,4283313716,4282262569,4281144603],S0:[4286408796,4287200888,4285943118,4284299838,4282327078],S1:[4291080097,4291872189,4289559936,4287127140,4284035642],S2:[4294306273,4294967293,4292060334,4286140768,4283903548],W:[4294967295,4294967295,4292588484,4286404715,4284035394],Y:[4284276991,4285069055,4284260036,4281945707,4281084994]};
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
  function nail(x, y, ang) {
        const ca = Math.cos(ang), sa = Math.sin(ang);
        function tr(px, py) { return [x + px * ca - py * sa, y + px * sa + py * ca]; }
        line("S0", ...tr(0, 0), ...tr(0, 10), 2);
        line("S2", ...tr(-0.5, 0), ...tr(-0.5, 9), 1);
        line("S1", ...tr(-2.5, 0), ...tr(2.5, 0), 2);
        dot("W", ...tr(-1, 0));
      }
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const on = t < 16;
      const lift = t < 4 ? t * 2.5 : t < 14 ? 10 : t < 18 ? (18 - t) * 2.5 : 0;
      // Red & black power wires extending from top of coil
      line("R", 29, 13, 18, 9, 2);
      line("Bk", 39, 13, 50, 9, 2);
      // Heavy iron core rod descending straight through electromagnet
      rect("I0", 29, 11, 11, 31);
      rect("I1", 30, 11, 6, 31);
      rect("I2", 31, 11, 2, 30);
      // Wound blue copper-enamel coil spool around core
      rect("I0", 20, 14, 29, 4); rect("I2", 21, 14, 15, 2);
      rect("I0", 20, 34, 29, 4); rect("I2", 21, 34, 15, 2);
      for (let y = 18; y <= 33; y += 3) {
        rect("C0", 21, y, 27, 3);
        rect("C1", 21, y, 24, 2);
        rect("C2", 22, y, 14, 1);
        if (on && (y + t) % 6 < 3) dot("C3", 25, y);
      }
      // Subtle cyan magnetic field arcs pulsing when energized
      if (on) {
        const pulse = (t % 8) < 4 ? 1 : 0;
        for (let a = 0.2; a <= Math.PI - 0.2; a += 0.25) {
          dot(pulse ? "C3" : "C2", 34.5 + Math.cos(a) * 14, 42 + Math.sin(a) * 6);
          if (pulse) dot("Y", 34.5 + Math.cos(a) * 19, 43 + Math.sin(a) * 8);
        }
      }
      // Three small silver nails snapping up to bottom iron pole & dropping back clearly
      const nLift = t < 5 ? 0 : t < 15 ? 9 : t < 19 ? (19 - t) * 2.2 : 0;
      const base = 51 - Math.round(nLift);
      nail(24, base + (nLift > 4 ? 1 : 2), nLift > 4 ? -0.35 : -0.5);
      nail(34.5, base, 0);
      nail(45, base + (nLift > 4 ? 1 : 2), nLift > 4 ? 0.35 : 0.5);
      // Impact spark ticks right as nails snap to magnet
      if (t >= 5 && t <= 9) {
        dot("W", 27, 42); dot("Y", 34, 43); dot("W", 42, 42);
      }
    paintHi();
    return canvas;
  };
})();
return electromagnet_nail_lift_hi;
},
function(){
const pocket_voice_changer_hi = (() => {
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
  const pal = {K:[4281737501,4282529593,4282260513,4281472794,4280618515],C0:[4287587865,4288379957,4286860062,4285020440,4282720274],C1:[4292453164,4293245256,4290606380,4287911971,4284493591],C2:[4294628460,4294961800,4292318810,4289228870,4285283114],C3:[4294963906,4294967262,4292586392,4286403412,4284034869],R0:[4280688286,4281480378,4281473662,4280882530,4280290873],R1:[4282792422,4283584511,4283116978,4282131339,4281013327],R2:[4287268351,4288060415,4286603460,4284828057,4282656599],S0:[4285092938,4285885030,4284890945,4283510835,4281867040],S1:[4289763209,4290555301,4288507247,4286337623,4283509811],S2:[4293449420,4294241512,4291401887,4288508284,4284890183],W:[4294967295,4294967295,4292588484,4286404715,4284035394],Y:[4284276991,4285069055,4284260036,4281945707,4281084994]};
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
      const activeBtn = Math.floor(t / 8) % 3;
      // Glowing sound waveform arcs radiating upward from microphone grille
      for (let w = 0; w < 2; w++) {
        const rad = 11 + ((t + w * 12) % 24) * 0.55;
        if (rad > 22) continue;
        for (let a = -0.9; a <= 0.9; a += 0.14) {
          const sx = 34 + Math.sin(a) * rad;
          const sy = 20 - Math.cos(a) * rad * 0.6;
          dot(w === 0 ? "Y" : "C3", sx, sy);
        }
      }
      // Pocket handheld cyan microphone body
      poly("C0", [[23,28],[45,28],[42,57],[26,57]]);
      poly("C1", [[23,28],[43,28],[40,56],[26,56]]);
      poly("C2", [[24,29],[32,29],[31,55],[26,55]]);
      // Rounded bottom speaker tail cap
      oval("C0", 34, 57, 8, 3);
      oval("C1", 33, 56, 7, 2.5);
      // Silver rounded microphone mesh grille head
      oval("S0", 34, 21, 11.5, 9.5);
      oval("S1", 33.5, 20.5, 10.5, 8.5);
      oval("S2", 31, 18, 6.5, 5);
      // Grille cross-mesh texture dots
      for (let y = 14; y <= 26; y += 3) {
        for (let x = 25; x <= 42; x += 3) {
          if (Math.hypot((x - 34) / 9, (y - 21) / 7) < 0.92) dot("S0", x, y);
        }
      }
      // Chrome collar ring
      rect("S2", 22, 27, 24, 3); rect("W", 23, 27, 10, 1);
      // Three round red voice-effect buttons lighting sequentially
      const bys = [35, 43, 51];
      bys.forEach((by, i) => {
        const lit = i === activeBtn;
        disc("R0", 34, by, 3.6);
        disc(lit ? "R2" : "R1", 34, by - 0.3, 2.8);
        if (lit) {
          dot("W", 33, by - 1);
          dot("Y", 28, by); dot("Y", 40, by);
        } else dot("R2", 33, by - 1);
      });
    paintHi();
    return canvas;
  };
})();
return pocket_voice_changer_hi;
},
function(){
const park_birdhouse_post_hi = (() => {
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
  const pal = {K:[4280359716,4281151808,4281210918,4280685598,4280159509],P0:[4280235092,4281027184,4281084232,4280623161,4280095523],P1:[4281620359,4282412451,4282204525,4281414230,4280622131],P2:[4283597501,4284389593,4283719316,4282599284,4281345859],H0:[4284713899,4285505991,4284573063,4283255914,4281739581],H1:[4288267231,4289059323,4287335341,4285425799,4282988365],H2:[4291094263,4291886335,4289569470,4284764264,4282985792],R0:[4290619546,4291411638,4289165435,4286798432,4283838520],R1:[4293779412,4294571504,4291665573,4285943131,4283706425],R2:[4294966263,4294967295,4292587966,4286404200,4284035392],W:[4294967295,4294967295,4292588484,4286404715,4284035394],Y0:[4279799753,4280591845,4280772509,4280307323,4279970374],Y1:[4282110207,4282902271,4282553284,4281691801,4280760919],Y2:[4287623423,4288413695,4286884292,4283323243,4282003266],O:[4280908799,4281700863,4281621188,4281025689,4280362327],G:[4282419022,4283211114,4282802756,4281879094,4280887329],g:[4283940216,4284732308,4283991906,4282803533,4281414958]};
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
    const t = f % 28;
      // Bird pops out cleanly from circular hole, looks around, retreats
      const peek = t < 6 ? t / 5 : t < 18 ? 1 : t < 24 ? (23 - t) / 5 : 0;
      // Wooden park post with base grass tuft
      rect("P0", 33, 38, 6, 24);
      rect("P1", 33, 38, 4, 24);
      rect("P2", 33, 38, 2, 23);
      oval("G", 36, 61, 10, 3);
      line("g", 28, 60, 26, 56); line("g", 44, 60, 46, 57);
      // Cream wooden birdhouse body
      rect("H0", 23, 22, 26, 17);
      rect("H1", 23, 22, 21, 17);
      rect("H2", 24, 23, 10, 15);
      // Horizontal siding lines
      for (let y = 26; y <= 37; y += 4) line("H0", 23, y, 48, y);
      // Small wooden base trim platform under box
      rect("P0", 21, 38, 30, 3); rect("P2", 22, 38, 28, 1);
      // Round doorway hole
      disc("K", 36, 30, 5.2);
      // Tiny yellow songbird peeking out of hole
      if (peek > 0.12) {
        const by = Math.round(32 - peek * 4.5);
        const turn = (t >= 10 && t < 14) ? 1 : -1;
        disc("Y0", 36, by + 1, 3.8);
        disc("Y1", 35.5, by, 3.5);
        dot("Y2", 34.5, by - 1.5);
        // Cute tiny eye & orange beak
        dot("K", 36 + turn * 1.5, by - 0.5);
        dot("O", 36 + turn * 3.8, by + 0.5);
      }
      // Small wooden perch peg below hole
      rect("P1", 34, 35, 4, 2);
      // Cute rounded white shingled dome roof
      oval("R0", 36, 22, 16, 12);
      oval("R1", 35.5, 21, 15, 11);
      oval("R2", 31, 17, 9, 5);
      rect("R0", 20, 21, 32, 3);
      rect("R2", 21, 21, 24, 1);
      dot("W", 28, 14);
      // Top finial knob on white roof
      disc("R0", 36, 9, 2.5); dot("W", 35.5, 8.5);
      // Musical chirp note drifting up when bird peeks happily
      if (t >= 9 && t <= 17) {
        const dy = t - 9;
        dot("O", 44 + Math.sin(dy) * 1.5, 22 - dy * 1.4);
        dot("Y1", 45 + Math.sin(dy) * 1.5, 21 - dy * 1.4);
      }
    paintHi();
    return canvas;
  };
})();
return park_birdhouse_post_hi;
},
function(){
const sunset_pier_lanterns_hi = (() => {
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
  const pal = {K:[4281014052,4281806144,4281734694,4281078302,4280355861],S0:[4283378017,4284170109,4283572818,4282456896,4281208871],S1:[4283579046,4284371138,4283706756,4282590055,4281341244],S2:[4282543072,4283335164,4282863533,4282006663,4280951117],S3:[4282560255,4283352319,4282875076,4282015129,4280955479],S4:[4286964991,4287757055,4286357956,4283060075,4281806146],W:[4292278783,4293066751,4290490308,4285290091,4283314242],O0:[4282392108,4283184200,4282784300,4281865507,4280880663],O1:[4283577694,4284369786,4283705936,4282589503,4281340710],O2:[4282342328,4283134420,4282729616,4281873521,4280884545],O3:[4283283711,4284075775,4283466692,4282409625,4281218135],P0:[4280096294,4280888386,4281013543,4280488223,4280028181],P1:[4281019210,4281811302,4281738049,4281080883,4280357152],P2:[4281943669,4282735761,4282398304,4281608524,4280752173],L0:[4281049087,4281841151,4281758404,4281095833,4280364631],L1:[4285917439,4286709503,4285506756,4282601579,4281544002],F:[4281539891,4282331983,4282128945,4281406759,4280552729]};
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
  function inCard(x, y) {
        const dx = Math.max(0, Math.abs(x - 35.5) - 21);
        const dy = Math.max(0, Math.abs(y - 35.5) - 21);
        return dx * dx + dy * dy <= 49;
      }
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 30;
      const ph = t * Math.PI / 15;
      // Sunset sky gradient in rounded card
      for (let y = 7; y <= 38; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!inCard(x, y)) continue;
          const v = (y - 7) / 31;
          let c = v < 0.25 ? "S0" : v < 0.5 ? "S1" : v < 0.78 ? "S2" : "S3";
          if (bayer[y & 3][x & 3] < 4 && Math.abs(v - 0.5) < 0.08) c = "S2";
          dot(c, x, y);
        }
      }
      // Setting warm sun resting on horizon
      disc("S4", 36, 36, 8); disc("W", 36, 36, 5);
      // Shimmering sunset sea below horizon
      for (let y = 39; y <= 64; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!inCard(x, y)) continue;
          const v = (y - 39) / 25;
          let c = v < 0.35 ? "O2" : v < 0.7 ? "O1" : "O0";
          // Golden rippling sun path reflecting across water
          const half = 6 + v * 12;
          const wave = Math.sin(y * 0.8 + ph * 2) * 2.5;
          if (Math.abs(x - 36 + wave) < half * 0.65 && (y + Math.floor(t / 3)) % 3 === 0) c = v < 0.45 ? "L1" : "O3";
          dot(c, x, y);
        }
      }
      // Wooden pier planks receding toward sunset horizon
      poly("P0", [[14,64],[31,38],[41,38],[58,64]]);
      poly("P1", [[17,64],[32,39],[40,39],[55,64]]);
      for (let y = 41; y <= 62; y += 3) {
        const w = 4 + (y - 38) * 0.62;
        line("P2", 36 - w, y, 36 + w, y);
      }
      // Pier lantern posts & glowing warm lanterns on both sides
      const posts = [[21,54,4],[30,43,2.5],[51,54,4],[42,43,2.5]];
      posts.forEach(([px, py, r], i) => {
        const flicker = Math.sin(ph * 2 + i * 1.4) > -0.2;
        rect("P0", px - 1, py - 9, 2, 12);
        // Warm glow halo
        disc("L0", px, py - 10, r + (flicker ? 1.5 : 0.4));
        disc(flicker ? "W" : "L1", px, py - 10, Math.max(1, r - 1.5));
        // Lantern frame cap
        dot("P0", px, py - 13);
      });
      // Outer crisp inner rim
      for (let y = 7; y <= 64; y++) {
        for (let x = 7; x <= 64; x++) {
          if (inCard(x, y) && (!inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1))) {
            dot(y < 38 ? "S0" : "F", x, y);
          }
        }
      }
    paintHi();
    return canvas;
  };
})();
return sunset_pier_lanterns_hi;
},
function(){
const stepped_basalt_ledge_hi = (() => {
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
  const pal = {K:[4280556056,4281348148,4281341981,4280816407,4280225041],B0:[4282067751,4282859843,4282524456,4281670688,4280750358],B1:[4284040510,4284832602,4284036409,4282853677,4281472797],B2:[4286408027,4287200119,4285942606,4284299581,4282326821],B3:[4289433731,4290225823,4288243818,4286139987,4283443761],B4:[4292131758,4292923850,4290348425,4287718507,4284364094],M0:[4292592238,4293384330,4290742875,4287981384,4284561195],M1:[4294633640,4294966980,4292322437,4289231464,4285284412],M2:[4294965731,4294967295,4292587439,4286404192,4284035132]};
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
  function hexCol(cx, topY, botY, hw, shade) {
        const hh = Math.round(hw * 0.45);
        // Front 3 hexagonal prism vertical faces
        poly("B0", [[cx - hw, topY + hh], [cx - hw * 0.45, topY + hh * 2], [cx - hw * 0.45, botY], [cx - hw, botY - hh * 0.5]]);
        poly(shade ? "B1" : "B2", [[cx - hw * 0.45, topY + hh * 2], [cx + hw * 0.45, topY + hh * 2], [cx + hw * 0.45, botY], [cx - hw * 0.45, botY]]);
        poly("B0", [[cx + hw * 0.45, topY + hh * 2], [cx + hw, topY + hh], [cx + hw, botY - hh * 0.5], [cx + hw * 0.45, botY]]);
        // Sharp top hexagonal facet
        poly("B3", [
          [cx - hw, topY + hh], [cx - hw * 0.45, topY], [cx + hw * 0.45, topY],
          [cx + hw, topY + hh], [cx + hw * 0.45, topY + hh * 2], [cx - hw * 0.45, topY + hh * 2]
        ]);
        line("B4", cx - hw * 0.45, topY, cx + hw * 0.45, topY);
        line("B4", cx - hw, topY + hh, cx - hw * 0.45, topY);
        line("B2", cx - hw * 0.45, topY + hh * 2, cx - hw * 0.45, botY);
        line("B0", cx + hw * 0.45, topY + hh * 2, cx + hw * 0.45, botY);
      }
  return function(frame = 0) {
    raw.fill("");
    buf.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 28;
      const ph = t * Math.PI / 14;
      // Back tall hexagonal basalt columns stepping upward left -> right
      hexCol(23, 21, 51, 8, false);
      hexCol(36, 15, 53, 9, true);
      hexCol(49, 25, 51, 8, false);
      // Drifting pale cyan mist layer threading between columns
      for (let x = 9; x <= 60; x++) {
        const my = Math.round(44 + Math.sin(x * 0.25 - ph * 1.5) * 2.2);
        if ((x + t) % 5 < 3) { dot("M0", x, my); dot("M1", x, my - 1); }
      }
      // Front stepped hexagonal basalt ledges
      hexCol(17, 36, 56, 7.5, true);
      hexCol(30, 30, 58, 8.5, false);
      hexCol(43, 34, 57, 8, true);
      hexCol(53, 41, 55, 6.5, false);
      // Foreground mist wisps drifting gently right
      for (let i = 0; i < 3; i++) {
        const mx = 10 + ((t * 2 + i * 18) % 48);
        const my = 49 + (i % 2) * 3;
        line("M1", mx, my, mx + 6, my);
        line("M2", mx + 2, my - 1, mx + 4, my - 1);
      }
    paintHi();
    return canvas;
  };
})();
return stepped_basalt_ledge_hi;
},
function(){
const embroidered_velvet_vest_hi = (() => {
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
  const pal = {K:[4281014293,4281806385,4281734683,4281078294,4280355856],N0:[4282852122,4283644214,4283112991,4282193945,4281077522],N1:[4285413672,4286205764,4285148457,4283704096,4281996310],N2:[4288435775,4289227867,4287512633,4285542701,4283046941],N3:[4291592806,4292384898,4289945173,4287383363,4284163881],G0:[4280249241,4281041333,4281094010,4280630368,4280099128],G1:[4282101984,4282894076,4282547885,4281687687,4280758861],G2:[4287294207,4288086015,4286621124,4283191659,4281937474],W:[4292934655,4293722111,4291015108,4285552235,4283511106],L:[4286924081,4287716173,4286330159,4284623141,4282521369]};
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
      const sway = Math.sin(t * Math.PI / 12) * 1.2;
      // Rich deep-navy velvet vest body with pointed bottom hem
      const hem = Math.round(sway);
      poly("N0", [[21,13],[29,13],[35,28],[41,13],[49,13],[53,27],[48,36],[48 + hem,53],[35 + hem,60],[22 + hem,53],[22,36],[17,27]]);
      poly("N1", [[22,14],[28,14],[35,29],[42,14],[47,14],[51,27],[46,35],[46 + hem,52],[35 + hem,58],[24 + hem,52],[24,35],[19,27]]);
      // Soft velvet sheen along left torso
      poly("N2", [[22,14],[28,14],[34,30],[33,55],[24 + hem,51],[24,35],[19,27]]);
      // Center button seam & collar trim
      line("N0", 35, 29, 35 + hem, 59, 1);
      line("G1", 28, 13, 35, 29, 2);
      line("G1", 42, 13, 35, 29, 2);
      // Golden arabesque scroll embroidery on both front panels
      for (const side of [-1, 1]) {
        const bx = 35 + side * 8;
        dot("G1", bx, 35); dot("G2", bx + side, 34);
        line("G1", bx, 36, bx + side * 3, 40);
        line("G1", bx + side * 3, 40, bx, 45);
        dot("G2", bx + side * 4, 42);
        line("G1", bx + side * 2, 48 + hem * 0.5, bx - side * 2, 51 + hem * 0.5);
        // Side hem gold trim border
        line("G0", 35 + hem, 58, 35 + side * 12 + hem, 52);
      }
      // Four small gleaming gold buttons down front
      const btns = [33, 39, 45, 51];
      const glint = Math.floor(t / 6) % 4;
      btns.forEach((by, i) => {
        const bx = 35 + Math.round(hem * (i / 4));
        disc("G0", bx, by, 2);
        disc(i === glint ? "W" : "G2", bx - 0.3, by - 0.3, 1.2);
      });
      // Soft moving shoulder highlight
      line("N3", 23, 15, 27, 15);
    paintHi();
    return canvas;
  };
})();
return embroidered_velvet_vest_hi;
}
]);
