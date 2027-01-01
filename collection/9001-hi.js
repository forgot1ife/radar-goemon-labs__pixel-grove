window.pixelBatch("9001-hi",[
function(){
const cloth_white_tshirt_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const WHITE = ["#5e6c88", "#73829e", "#8fa0bd", "#aebcd4", "#c8d3e4", "#dce4f0", "#ebf0f8", "#f4f7fc", "#fbfdff", "#ffffff"].map(hex);
  const INNER = ["#1f263a", "#2e3852", "#404d6c", "#566688", "#7282a3"].map(hex);
  const RIB = ["#6a7a96", "#8798b5", "#a8b7d0", "#c8d4e6", "#e4ebf5", "#f6f9fe"].map(hex);
  const EMB = ["#173178", "#234eb0", "#3472e0", "#5ca1fa", "#a8d2ff", "#eef7ff"].map(hex);
  const STITCH = hex("#8a9ab8");
  const STITCH_HI = hex("#dce5f2");
  const INK_D = hex("#1d2438");
  const INK_M = hex("#384461");
  const INK_L = hex("#61708e");

  function pick(ramp, v, x, y, d = 0.55) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function jersey(x, y) {
    const knit = ((x & 1) === (y & 1) ? 0.018 : -0.014) + ((y % 3 === 0) ? -0.012 : 0.008);
    const fine = (hash(x, y) - 0.5) * 0.025;
    return knit + fine;
  }

  // Geometry masks for shirt body, sleeves, collar, and neck hole at resting pose.
  function torsoBounds(y) {
    if (y < 29 || y > 138) return null;
    if (y < 41) {
      const t = (y - 29) / 12;
      return [Math.round(52 - t * 14), Math.round(112 + t * 14)];
    }
    const t = (y - 41) / 97;
    const flare = smooth(0.55, 1.0, t) * 4;
    const pinch = Math.sin(t * Math.PI) * -2;
    return [Math.round(45 - flare + pinch), Math.round(119 + flare - pinch)];
  }

  function hemY(x) {
    const u = (x - 82) / 41;
    return 134 + Math.cos(u * 1.45) * 3.8 + Math.sin(u * 3.8 + 0.6) * 1.4;
  }

  function inLeftSleeve(x, y) {
    if (y < 32 || y > 88 || x < 14 || x > 56) return 0;
    const topY = 33 + smooth(44, 15, x) * 28;
    const botY = 66 + smooth(46, 29, x) * 18;
    const openX = 16 + (y - 60) * 0.56;
    if (y >= topY && y <= botY && x >= openX) return 1;
    return 0;
  }

  function inRightSleeve(x, y) {
    if (y < 32 || y > 88 || x < 108 || x > 150) return 0;
    const topY = 33 + smooth(120, 149, x) * 28;
    const botY = 66 + smooth(118, 135, x) * 18;
    const openX = 148 - (y - 60) * 0.56;
    if (y >= topY && y <= botY && x <= openX) return 1;
    return 0;
  }

  function inLeftSleeveHole(x, y) {
    const dx = (x - 24.5) / 8.5, dy = (y - 74.5) / 11;
    const rot = dx * 0.78 + dy * 0.62;
    const per = -dx * 0.62 + dy * 0.78;
    return (rot * rot * 1.3 + per * per * 0.9) <= 1.0 && x < 34 && y > 63;
  }

  function inRightSleeveHole(x, y) {
    const dx = (x - 139.5) / 8.5, dy = (y - 74.5) / 11;
    const rot = -dx * 0.78 + dy * 0.62;
    const per = dx * 0.62 + dy * 0.78;
    return (rot * rot * 1.3 + per * per * 0.9) <= 1.0 && x > 130 && y > 63;
  }

  function collarSDF(x, y) {
    const u = (x - 82) / 26;
    const v = (y - 31) / 17.5;
    if (y < 29) {
      const vb = (y - 31) / 5.5;
      return Math.hypot(u, vb) - 1;
    }
    return Math.hypot(u, v) - 1;
  }

  const base = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=torso, 2=lsleeve, 3=rsleeve, 4=collar, 5=inner, 6=hole, 7=emb
  const foldMap = new Float32Array(N * N);

  for (let y = 18; y < 146; y++) {
    for (let x = 12; x < 152; x++) {
      const i = y * N + x;
      const tb = torsoBounds(y);
      const hy = hemY(x);
      let inT = tb && x >= tb[0] && x <= tb[1] && y <= hy;
      const inLS = inLeftSleeve(x, y);
      const inRS = inRightSleeve(x, y);

      if (y < 46 && x >= 44 && x <= 120) {
        const shTop = 27.5 + Math.pow(Math.abs(x - 82) / 38, 1.35) * 8.5;
        if (y >= shTop && y <= 46) inT = true;
      }

      if (inLS && inLeftSleeveHole(x, y)) {
        tag[i] = 6;
        base[i] = INNER[clamp(Math.floor((y - 66) / 18 * 2.5 + (x - 16) / 18 * 1.2), 0, 2)];
        continue;
      }
      if (inRS && inRightSleeveHole(x, y)) {
        tag[i] = 6;
        base[i] = INNER[clamp(Math.floor((y - 66) / 18 * 2.5 + (148 - x) / 18 * 1.2), 0, 2)];
        continue;
      }

      const cs = collarSDF(x, y);
      if (inT && cs < -0.17) {
        tag[i] = 5;
        const backDepth = smooth(28, 43, y);
        const shade = 0.85 - backDepth * 0.68 - Math.abs(x - 82) / 56;
        base[i] = pick(INNER, shade + (y < 32 ? 0.16 : 0), x, y, 0.35);
        // Back neck collar seam tape
        if (y >= 31 && y <= 33 && Math.abs(x - 82) < 18) base[i] = INNER[3];
        continue;
      }

      if (inT && cs >= -0.17 && cs <= 0.14) {
        tag[i] = 4;
        const ribAng = Math.atan2(y - 30, x - 82);
        const rib = Math.sin(ribAng * 26) * 0.10;
        const edge = Math.abs(cs + 0.015) / 0.155;
        let l = 0.80 - (y - 26) * 0.008 - (x - 82) * 0.004 + rib - edge * edge * 0.24;
        if (y > 41 && cs > 0.05) l -= 0.14;
        base[i] = pick(RIB, l + jersey(x, y) * 0.6, x, y, 0.4);
        continue;
      }

      if (inLS && !inT) {
        tag[i] = 2;
        const u = (x - 16) / 34;
        const v = (y - 33) / 50;
        const dome = 1 - Math.abs(u - 0.55) * 0.55 - v * 0.68;
        const crease = Math.sin((x * 0.21 + y * 0.16) * 1.45) * 0.11 * smooth(0.15, 0.75, v);
        let l = 0.48 + dome * 0.50 + crease + jersey(x, y);
        // Armhole fold shadow
        if (x > 40) l -= smooth(40, 49, x) * 0.14;
        // Double-stitch cuff hem
        const distOpen = (x - (16 + (y - 60) * 0.56)) * 0.82;
        if (distOpen >= 4 && distOpen < 6) l -= 0.12;
        if (distOpen >= 6 && distOpen < 7.3 && ((x + y) % 4 < 2)) { base[i] = STITCH; continue; }
        base[i] = pick(WHITE, l, x, y, 0.5);
        continue;
      }

      if (inRS && !inT) {
        tag[i] = 3;
        const u = (148 - x) / 34;
        const v = (y - 33) / 50;
        const dome = 1 - Math.abs(u - 0.45) * 0.65 - v * 0.76;
        const crease = Math.sin((-x * 0.20 + y * 0.18) * 1.45) * 0.10 * smooth(0.15, 0.75, v);
        let l = 0.36 + dome * 0.44 + crease + jersey(x, y);
        if (x < 124) l -= smooth(124, 114, x) * 0.16;
        const distOpen = ((148 - (y - 60) * 0.56) - x) * 0.82;
        if (distOpen >= 4 && distOpen < 6) l -= 0.14;
        if (distOpen >= 6 && distOpen < 7.3 && ((x + y) % 4 < 2)) { base[i] = STITCH; continue; }
        base[i] = pick(WHITE, l, x, y, 0.5);
        continue;
      }

      if (inT) {
        tag[i] = 1;
        const nx = (x - 82) / 42;
        const ny = (y - 28) / 110;
        // Soft convex cylinder torso lighting from upper-left
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.72));
        const topLight = (1 - ny) * 0.20 - nx * 0.16;
        // Diagonal drapery folds curving across chest and stomach
        const f1 = Math.sin(nx * 5.2 + ny * 3.1 + 0.3) * (0.055 + ny * 0.08);
        const f2 = Math.sin(nx * 9.5 - ny * 4.4 + 1.2) * (0.028 + ny * 0.055);
        const pitL = -Math.exp(-((x - 47) * (x - 47) / 90 + (y - 68) * (y - 68) / 260)) * 0.24;
        const pitR = -Math.exp(-((x - 117) * (x - 117) / 95 + (y - 68) * (y - 68) / 260)) * 0.28;
        const collarSh = (cs > 0.14 && cs < 0.34 && y > 40) ? -(1 - (cs - 0.14) / 0.20) * 0.18 : 0;
        let l = 0.40 + cyl * 0.38 + topLight + f1 + f2 + pitL + pitR + collarSh + jersey(x, y);
        // Subtle seam shadow along shoulder-sleeve joins
        if (Math.abs(x - 47) < 3 && y >= 34 && y < 70) l -= 0.10;
        if (Math.abs(x - 117) < 3 && y >= 34 && y < 70) l -= 0.12;
        // Bottom hem double-stitch (crisp subtle cotton thread dashes)
        const dh = hy - y;
        if (dh < 5 && dh > 1.2) l -= 0.055;
        if ((dh >= 5.2 && dh <= 6.0 || dh >= 7.8 && dh <= 8.6) && (x % 4 < 2)) {
          base[i] = l > 0.65 ? WHITE[3] : STITCH_HI;
          continue;
        }
        foldMap[i] = f1 + f2;
        base[i] = pick(WHITE, l, x, y, 0.52);
      }
    }
  }

  // Embroidered diamond / four-petal cobalt emblem on chest (viewer right)
  const ecx = 100, ecy = 67;
  for (let y = ecy - 10; y <= ecy + 10; y++) {
    for (let x = ecx - 10; x <= ecx + 10; x++) {
      const dx = x - ecx, dy = y - ecy;
      const d = Math.abs(dx) + Math.abs(dy);
      const i = y * N + x;
      if (d <= 8.2 && d >= 1.8) {
        // Subtle satin-stitch ridges inside diamond
        const ang = Math.atan2(dy, dx);
        const ridge = Math.sin(dx * 1.4 - dy * 1.4) * 0.08;
        const lit = 0.62 - (dx * 0.06 + dy * 0.07) + ridge;
        // Corner notch for four-petal motif
        if (Math.abs(dx) < 1 && Math.abs(dy) > 4.5) continue;
        if (Math.abs(dy) < 1 && Math.abs(dx) > 4.5) continue;
        base[i] = pick(EMB, d > 7.1 ? lit - 0.35 : lit, x, y, 0.2);
        tag[i] = 7;
        void ang;
      } else if (d < 1.8) {
        base[i] = EMB[5];
        tag[i] = 7;
      } else if (d < 9.5 && tag[i] === 1 && dy >= 0) {
        // Soft drop shadow cast beneath emblem
        base[i] = WHITE[clamp(WHITE.indexOf(base[i]) - 2, 0, WHITE.length - 1)];
      }
    }
  }

  // Compose static base sprite with selective tinted outline so frame() stays fast.
  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { spr[i] = base[i]; continue; }
      const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
      if (n1 || n2 || n3 || n4) {
        const bottom = n3 && !n4;
        const right = n1 && !n2;
        spr[i] = (bottom || right) ? INK_D : (y < 42 && x < 105) ? INK_L : INK_M;
      }
    }
  }
  // Crisp extra 1px weight under hem & lower sleeve shadows
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!spr[i] && tag[i - N] && y > 120) spr[i] = INK_D;
    }
  }

  // Precompute soft animated sheen ramp shift table
  const whiteIdx = new Map();
  WHITE.forEach((c, idx) => whiteIdx.set(c, idx));

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.4);

    for (let y = 16; y < 148; y++) {
      const relY = clamp((y - 34) / 104, 0, 1);
      const waveA = Math.sin(ph - relY * 2.2) * (relY * relY * 4.2 + relY * 1.1);
      const waveB = Math.sin(ph * 2 - relY * 3.1 + 0.8) * (relY * relY * 1.2);
      const dx = Math.round(waveA + waveB);
      const dyBase = y + bob;

      for (let x = 10; x < 154; x++) {
        const si = y * N + x;
        const col = spr[si];
        if (!col) continue;
        // Hem undulates slightly as breeze ripples past
        const tipLift = relY > 0.55 ? Math.round(Math.sin(ph + x * 0.085) * (relY - 0.55) * 3.6) : 0;
        const ty = dyBase - tipLift;
        const tx = x + (relY > 0.12 ? dx : Math.round(dx * 0.3));
        if (tx < 3 || tx > N - 4 || ty < 3 || ty > N - 4) continue;

        let finalCol = col;
        if (tag[si] === 1) {
          const idx = whiteIdx.get(col);
          if (idx !== undefined) {
            const crest = Math.sin(ph - x * 0.095 - relY * 2.8);
            const delta = crest > 0.62 ? 1 : crest < -0.68 ? -1 : 0;
            finalCol = WHITE[clamp(idx + delta, 0, WHITE.length - 1)];
          }
        }
        out[ty * N + tx] = finalCol;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_white_tshirt_hi;
},
function(){
const cloth_blue_jeans_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const DENIM = ["#0f1830", "#17274d", "#1e366b", "#284989", "#345fa6", "#4576c0", "#5b8fd4", "#77a9e3", "#98c3f0", "#bfd9f8"].map(hex);
  const INNER = ["#0d1428", "#162242", "#22335c", "#32497a"].map(hex);
  const CUFF = ["#3d5278", "#587099", "#7b93ba", "#a4b8d6", "#ccd8ea"].map(hex);
  const ST_D = hex("#a45218");
  const ST_M = hex("#db8225");
  const ST_H = hex("#ffb858");
  const BRASS = ["#613a10", "#9e621c", "#d69432", "#f6ca63", "#fff0a8"].map(hex);
  const INK_D = hex("#10172b");
  const INK_M = hex("#1d2b4f");

  function pick(ramp, v, x, y, d = 0.52) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  // Authentic diagonal 2/1 denim twill weave
  function twill(x, y) {
    const diag = (x + y) % 3 === 0 ? -0.055 : 0.025;
    const warp = (x % 2 === 0 ? 0.015 : -0.012);
    const slub = (noise(x * 0.45, y * 0.14) - 0.5) * 0.08 + (noise(x * 0.15, y * 0.55) - 0.5) * 0.06;
    return diag + warp + slub;
  }

  function jeansSpan(y) {
    if (y < 14 || y > 148) return null;
    if (y < 29) {
      const w = 42 + smooth(14, 29, y) * 3;
      return [[Math.round(82 - w), Math.round(82 + w)]];
    }
    if (y < 59) {
      const t = (y - 29) / 30;
      const w = 45 + Math.sin(t * Math.PI * 0.85) * 4.5 - smooth(0.65, 1.0, t) * 1.5;
      return [[Math.round(82 - w), Math.round(82 + w)]];
    }
    // Smoothly continue outer hip edge into straight-tapered legs with zero shelf step!
    const lt = (y - 59) / 89;
    const outer = 47.5 - lt * 1.5 + Math.sin(lt * Math.PI) * 1.0;
    const gap = Math.round(smooth(0, 0.14, lt) * 3.5 + lt * 11.5);
    const lx0 = Math.round(82 - outer), lx1 = Math.round(82 - gap);
    const rx0 = Math.round(82 + gap), rx1 = Math.round(82 + outer);
    return [[lx0, lx1], [rx0, rx1]];
  }

  const base = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=denim, 2=cuff, 3=waist, 4=inner, 5=hardware
  const denimIdx = new Map();
  DENIM.forEach((c, i) => denimIdx.set(c, i));

  // Back rim / inside waistband peek
  for (let y = 13; y <= 24; y++) {
    const hw = 43 - Math.pow(Math.max(0, y - 13) / 11, 2) * 2;
    const arch = Math.cos(((82 - 82) / 43) * 1.4);
    void arch;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      const top = 13 + (1 - u * u) * 3.8;
      if (y >= top && y <= 23) {
        const i = y * N + x;
        base[i] = pick(INNER, 0.25 + (1 - Math.abs(u)) * 0.35 + (y - top) * 0.04, x, y, 0.3);
        tag[i] = 4;
      }
    }
  }

  // Main denim front body
  for (let y = 18; y <= 148; y++) {
    const spans = jeansSpan(y);
    if (!spans) continue;
    for (let si = 0; si < spans.length; si++) {
      const [x0, x1] = spans[si];
      const w = Math.max(1, x1 - x0);
      for (let x = x0; x <= x1; x++) {
        const u = (x - x0) / w; // 0..1 within span
        const cx = (x - 82) / 48;
        const isCuff = y >= 137;
        const isWaist = y >= 18 && y <= 29;
        const i = y * N + x;

        if (isWaist) {
          const drop = Math.cos(cx * 1.25) * 2.2;
          if (y < 19 + drop) continue;
          const cyl = Math.sqrt(Math.max(0, 1 - cx * cx * 0.78));
          const l = 0.28 + cyl * 0.44 - cx * 0.14 + twill(x, y) * 0.8 + (y < 22 + drop ? 0.12 : 0);
          base[i] = pick(DENIM, l, x, y, 0.45);
          tag[i] = 3;
          continue;
        }

        if (isCuff) {
          const cu = u * 2 - 1;
          const cyl = Math.sqrt(Math.max(0, 1 - cu * cu * 0.72));
          const edgeSh = y <= 139 ? -0.18 : 0;
          const l = 0.28 + cyl * 0.50 - cu * 0.14 + twill(x, y) * 0.7 + edgeSh;
          base[i] = pick(CUFF, l, x, y, 0.4);
          tag[i] = 2;
          continue;
        }

        // Cylindrical thigh / knee lighting + vintage fade sanding
        let l;
        if (spans.length === 1) {
          const cyl = Math.sqrt(Math.max(0, 1 - cx * cx * 0.72));
          l = 0.24 + cyl * 0.46 - cx * 0.15;
          // Whisker creases fanning outward from fly
          const wy = (y - 45) / 14;
          const wh = Math.sin(wy * 5.2 + Math.abs(cx) * 6.5) * Math.exp(-(wy * wy * 1.6)) * (Math.abs(cx) > 0.12 ? 0.11 : 0);
          l += wh;
          // Waistband drop shadow
          if (y < 34) l -= (34 - y) * 0.032;
        } else {
          const lu = u * 2 - 1; // -1..1 across each leg
          const cyl = Math.sqrt(Math.max(0, 1 - lu * lu * 0.75));
          const legBias = si === 0 ? 0.08 : -0.05;
          const lt = (y - 60) / 77;
          // Faded vertical thigh & knee sanding highlight
          const thighFade = Math.exp(-(lu * lu * 2.4 + (lt - 0.30) * (lt - 0.30) * 6.5)) * 0.26;
          const kneeFold = Math.sin(lt * 16 + lu * 1.3) * Math.exp(-((lt - 0.52) * (lt - 0.52) * 18)) * 0.09;
          // Crotch shadow
          const inseamSh = (si === 0 ? smooth(0.65, 1.0, u) : smooth(0.35, 0.0, u)) * (1 - lt * 0.55) * 0.22;
          // Roping puckers right above cuff
          const cuffRop = y > 130 ? Math.sin(x * 0.9) * 0.05 - (y - 130) * 0.02 : 0;
          l = 0.24 + cyl * 0.46 - lu * 0.11 + legBias + thighFade + kneeFold - inseamSh + cuffRop;
        }

        // Front pocket shadow recesses
        if (y >= 30 && y <= 55) {
          const pl = (x - 35) * 0.75 + (50 - y) * 0.65;
          if (x < 60 && Math.abs(Math.hypot(x - 35, y - 30) - 21) < 1.2 && y > 30) { l -= 0.26; void pl; }
          if (x > 104 && Math.abs(Math.hypot(x - 129, y - 30) - 21) < 1.2 && y > 30) l -= 0.26;
        }
        // Subtle fold shading near outer side seam
        if (u < 0.08 || u > 0.92) l -= 0.07;

        base[i] = pick(DENIM, l + twill(x, y), x, y, 0.5);
        tag[i] = 1;
      }
    }
  }

  function stitchPx(x, y, hi) {
    if (x < 0 || y < 0 || x >= N || y >= N) return;
    const i = y * N + x;
    if (!tag[i]) return;
    base[i] = hi ? ST_H : (bayer(x, y) > 0.42 ? ST_M : ST_D);
  }
  function stitchDash(x, y, period, on, hi) {
    if ((Math.round(x + y) % period) < on) stitchPx(x, y, hi);
  }

  // Waistband golden-orange stitching
  for (let x = 38; x <= 126; x++) {
    const cx = (x - 82) / 48;
    const top = Math.round(20 + Math.cos(cx * 1.25) * 2.2);
    stitchDash(x, top, 4, 3, x < 86);
    stitchDash(x, 28, 4, 3, x < 86);
  }
  // Curved front scoop pockets & double stitch + coin pocket
  for (let a = 0; a <= 90; a++) {
    const t = a / 90 * (Math.PI * 0.49);
    const lx = Math.round(35 + Math.cos(t) * 22), ly = Math.round(30 + Math.sin(t) * 22);
    const rx = Math.round(129 - Math.cos(t) * 22), ry = Math.round(30 + Math.sin(t) * 22);
    if (a % 3 !== 0) {
      stitchPx(lx, ly, true); stitchPx(lx - 2, ly - 1, false);
      stitchPx(rx, ry, false); stitchPx(rx + 2, ry - 1, false);
    }
  }
  // Coin pocket on wearer's right (viewer left)
  for (let x = 41; x <= 53; x++) stitchDash(x, 35, 3, 2, true);
  for (let y = 35; y <= 43; y++) { stitchDash(41, y, 3, 2, true); stitchDash(53, y, 3, 2, false); }
  for (let x = 41; x <= 53; x++) stitchDash(x, 43, 3, 2, false);

  // Center fly J-stitch
  for (let y = 29; y <= 55; y++) stitchDash(81, y, 4, 3, true);
  for (let y = 29; y <= 50; y++) stitchDash(83, y, 4, 3, false);
  for (let a = 0; a <= 24; a++) {
    const t = a / 24 * (Math.PI * 0.5);
    const fx = Math.round(83 - (1 - Math.cos(t)) * 5);
    const fy = Math.round(50 + Math.sin(t) * 8);
    if (a % 3 !== 0) stitchPx(fx, fy, false);
  }
  // Outseam & cuffed hem stitching
  for (let y = 31; y <= 136; y++) {
    const spans = jeansSpan(y);
    if (!spans) continue;
    const lx = spans[0][0] + 2, rx = spans[spans.length - 1][1] - 2;
    if (y % 4 !== 0) { stitchPx(lx, y, true); stitchPx(rx, y, false); }
    if (spans.length === 2) {
      if (y % 4 !== 0) { stitchPx(spans[0][1] - 2, y, false); stitchPx(spans[1][0] + 2, y, true); }
    }
  }
  for (const [x0, x1] of jeansSpan(140)) {
    for (let x = x0 + 2; x <= x1 - 2; x++) {
      stitchDash(x, 138, 4, 3, x < 82);
      stitchDash(x, 146, 4, 3, x < 82);
    }
  }

  // Five belt loops
  for (const bx of [41, 61, 82, 103, 123]) {
    for (let y = 18; y <= 31; y++) {
      for (let x = bx - 2; x <= bx + 2; x++) {
        const i = y * N + x;
        if (x === bx - 2 || x === bx + 2) base[i] = DENIM[1];
        else base[i] = pick(DENIM, 0.52 - (x - bx) * 0.08 + (y === 20 ? 0.14 : 0), x, y, 0.25);
        tag[i] = 3;
      }
    }
    stitchPx(bx - 1, 20, true); stitchPx(bx, 20, true); stitchPx(bx + 1, 20, false);
    stitchPx(bx - 1, 29, true); stitchPx(bx, 29, true); stitchPx(bx + 1, 29, false);
  }

  // Brass waist button & copper rivets
  function metalDot(cx, cy, r) {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const dx = (x - cx) / r, dy = (y - cy) / r, d = dx * dx + dy * dy;
        if (d > 1) continue;
        const nz = Math.sqrt(1 - d);
        const l = clamp(0.45 - 0.45 * dx - 0.45 * dy + 0.5 * nz, 0, 1);
        base[y * N + x] = pick(BRASS, l, x, y, 0.2);
        tag[y * N + x] = 5;
      }
    }
    base[(cy - Math.max(0, r - 2)) * N + (cx - Math.max(0, r - 2))] = BRASS[4];
  }
  metalDot(82, 24, 3);
  metalDot(40, 34, 1); metalDot(53, 36, 1); metalDot(56, 32, 1);
  metalDot(124, 34, 1); metalDot(108, 32, 1);

  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { spr[i] = base[i]; continue; }
      const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
      if (n1 || n2 || n3 || n4) {
        spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!spr[i] && tag[i - N] && y > 140) spr[i] = INK_D;
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.1);

    for (let y = 10; y < 152; y++) {
      const legT = clamp((y - 60) / 88, 0, 1);
      const swayL = Math.round(Math.sin(ph) * legT * legT * 4.5);
      const swayR = Math.round(Math.sin(ph - 0.55) * legT * legT * 4.2);
      const waistSway = Math.round(Math.sin(ph) * 0.7);
      const dy = y + bob;
      if (dy < 3 || dy > N - 4) continue;

      for (let x = 20; x < 144; x++) {
        const si = y * N + x;
        const col = spr[si];
        if (!col) continue;
        const dx = y < 60 ? waistSway : (x < 82 ? swayL : swayR);
        const tx = x + dx;
        if (tx < 3 || tx > N - 4) continue;

        let fc = col;
        if (tag[si] === 1 && y > 55) {
          const idx = denimIdx.get(col);
          if (idx !== undefined) {
            const band = (x * 0.45 + y * 0.55) - (f / P) * 180;
            const mod = Math.sin(band * 0.085);
            if (mod > 0.92 && idx < DENIM.length - 1) fc = DENIM[idx + 1];
          }
        }
        out[dy * N + tx] = fc;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_blue_jeans_hi;
},
function(){
const cloth_hoodie_gray_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const FLEECE = ["#3b4152", "#4e5568", "#636b80", "#7a8398", "#929bb0", "#aab2c6", "#c2c9d9", "#d6dce8", "#e8ecf4", "#f6f8fc"].map(hex);
  const RIB = ["#363b4c", "#484f63", "#5e667b", "#778096", "#939cb2", "#b1b9cb", "#ced4e2"].map(hex);
  const INNER = ["#181c28", "#232838", "#32384c", "#454c64", "#5c647e"].map(hex);
  const CORD = ["#6c758a", "#9aa3b6", "#c8cfdc", "#eaeef5", "#ffffff"].map(hex);
  const INK_D = hex("#181c2a");
  const INK_M = hex("#2e3447");
  const INK_L = hex("#525a70");

  function pick(ramp, v, x, y, d = 0.52) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function heather(x, y) {
    return (hash(x, y) - 0.5) * 0.075 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.055;
  }

  const base = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=torso, 2=sleeve, 3=hood, 4=inner, 5=rib, 6=pocket

  function sleeveMask(x, y, side) {
    const mx = side < 0 ? x : (N - x);
    if (y < 42 || y > 136 || mx < 16 || mx > 54) return 0;
    const t = (y - 42) / 94;
    const outer = 48 - Math.pow(smooth(0, 0.38, t), 0.72) * 28 + smooth(0.55, 1.0, t) * 5;
    const inner = 54 - smooth(0.05, 0.85, t) * 18 + (t > 0.84 ? (t - 0.84) * 12 : 0);
    if (mx >= outer && mx <= inner) return t > 0.84 ? 2 : 1;
    return 0;
  }

  // Sleeves behind torso seam slightly
  for (let y = 40; y < 140; y++) {
    for (let x = 14; x < 150; x++) {
      const sL = sleeveMask(x, y, -1);
      const sR = sleeveMask(x, y, 1);
      const s = sL || sR;
      if (!s) continue;
      const side = sL ? -1 : 1;
      const mx = side < 0 ? x : (N - x);
      const t = (y - 42) / 94;
      const center = 35 + (1 - t) * 12;
      const u = clamp((mx - center) / 14, -1, 1);
      const cyl = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
      const bias = side < 0 ? 0.14 : -0.10;
      const fold = Math.sin(t * 21 + u * 2.2) * 0.075 * smooth(0.2, 0.8, t);
      const i = y * N + x;
      if (s === 2) {
        // Vertical ribbed sleeve cuff
        const rib = Math.sin((mx - center) * 1.45) * 0.11;
        const l = 0.24 + cyl * 0.42 + bias + rib - (y < 123 ? 0.15 : 0);
        base[i] = pick(RIB, l + heather(x, y) * 0.5, x, y, 0.35);
        tag[i] = 5;
      } else {
        const l = 0.28 + cyl * 0.46 + bias + fold - t * 0.10 + heather(x, y);
        base[i] = pick(FLEECE, l, x, y, 0.52);
        tag[i] = 2;
      }
    }
  }

  // Torso & ribbed waistband
  for (let y = 40; y <= 146; y++) {
    const t = (y - 40) / 106;
    const hw = y < 56 ? (26 + smooth(40, 56, y) * 15) : (41 - smooth(0.75, 1.0, t) * 3);
    const botCurve = Math.cos((0) * 1.2);
    void botCurve;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const nx = (x - 82) / Math.max(1, hw);
      if (y > 144 + Math.cos(nx * 1.2) * 2) continue;
      const i = y * N + x;
      const isBand = y >= 132;
      const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.72));
      if (isBand) {
        const rib = Math.sin((x - 82) * 0.95) * 0.11;
        const l = 0.22 + cyl * 0.44 - nx * 0.14 + rib - (y === 132 ? 0.18 : 0);
        base[i] = pick(RIB, l + heather(x, y) * 0.5, x, y, 0.35);
        tag[i] = 5;
        continue;
      }
      const sh = (y < 52 && Math.abs(nx) < 0.7) ? -0.10 : 0;
      const folds = Math.sin(nx * 6.4 + t * 3.8) * 0.045 + Math.sin(nx * 10 - t * 6.2) * 0.025;
      const sideSeam = Math.abs(nx) > 0.89 ? -0.14 : 0;
      const l = 0.32 + cyl * 0.46 - nx * 0.15 + (1 - t) * 0.10 + folds + sh + sideSeam + heather(x, y);
      base[i] = pick(FLEECE, l, x, y, 0.5);
      tag[i] = 1;
    }
  }

  // Kangaroo front pocket
  for (let y = 96; y <= 132; y++) {
    const t = (y - 96) / 36;
    const hw = y < 116 ? (19 + smooth(96, 116, y) * 11) : 30;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const i = y * N + x;
      const nx = (x - 82) / 30;
      const edgeX = Math.abs(x - 82);
      const isEntry = y < 116 && edgeX >= hw - 3.5;
      const isTopEdge = y === 96;
      if (isEntry) {
        base[i] = INNER[edgeX > hw - 1.5 ? 0 : 2];
        tag[i] = 6;
      } else {
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.65));
        let l = 0.30 + cyl * 0.44 - nx * 0.14 + (1 - t) * 0.06 + heather(x, y);
        if (isTopEdge) l += 0.14;
        if (y === 98 || y === 131) {
          if (x % 3 !== 0) l -= 0.18;
        }
        base[i] = pick(FLEECE, l, x, y, 0.48);
        tag[i] = 6;
      }
    }
    // Pocket drop shadow below bottom seam
    if (y === 132) {
      for (let x = 52; x <= 112; x++) base[y * N + x] = FLEECE[1];
    }
  }

  // Hood outer dome & deep curved interior opening
  for (let y = 13; y <= 62; y++) {
    for (let x = 50; x <= 114; x++) {
      const hx = (x - 82) / 29, hy = (y - 36) / 23;
      const d = Math.hypot(hx * 0.96, hy * (y < 36 ? 0.98 : 1.15));
      if (d > 1.0) continue;
      // Soft collar taper below hood
      if (y > 46 && Math.abs(x - 82) > 27 - (y - 46) * 0.45) continue;
      const i = y * N + x;

      // Dark hood interior opening oval
      const ix = (x - 82) / 17.5, iy = (y - 39) / 17;
      const id = Math.hypot(ix, iy);
      if (id < 1.0 && y > 23) {
        const depth = 1 - id;
        const innerL = 0.08 + (1 - (y - 23) / 36) * 0.30 - depth * 0.14 + (x < 82 ? 0.08 : -0.04);
        base[i] = pick(INNER, innerL + heather(x, y) * 0.4, x, y, 0.35);
        tag[i] = 4;
        // Overlapping front neck gusset
        if (y > 47 && Math.abs(x - 82) < 16) {
          const cross = Math.abs(x - 82) / 16;
          base[i] = pick(FLEECE, 0.42 + (y - 47) * 0.025 - cross * 0.12, x, y, 0.4);
          tag[i] = 3;
        }
        continue;
      }

      // Outer thick rounded hood rim & layered fleece folds
      const rim = Math.abs(id - 1.08);
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      const fold = Math.sin(hx * 6 + hy * 4) * 0.06;
      const seam = Math.abs(x - 82) <= 1 && y < 24 ? -0.18 : 0;
      let l = 0.30 + nz * 0.44 - hx * 0.18 - hy * 0.16 + fold + seam + heather(x, y);
      if (rim < 0.16 && y > 23) l += 0.10;
      if (d > 0.88 && y > 48) l -= 0.16;
      base[i] = pick(FLEECE, l, x, y, 0.5);
      tag[i] = 3;
    }
  }

  // Soft shadow cast by hood rim onto shoulders/chest
  for (let y = 52; y <= 65; y++) {
    for (let x = 58; x <= 106; x++) {
      const i = y * N + x;
      if (tag[i] === 1 && Math.hypot((x - 82) / 23, (y - 48) / 14) < 1.05) {
        const idx = FLEECE.indexOf(base[i]);
        if (idx > 0) base[i] = FLEECE[idx - 1];
      }
    }
  }

  // Eyelet grommets for drawstrings
  for (const gx of [72, 92]) {
    const gy = 54;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 5) continue;
        base[(gy + dy) * N + (gx + dx)] = d <= 1 ? INK_D : (dx < 0 && dy < 0 ? CORD[4] : CORD[1]);
      }
    }
  }

  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { spr[i] = base[i]; continue; }
      const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
      if (n1 || n2 || n3 || n4) {
        spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : y < 40 && x < 92 ? INK_L : INK_M;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!spr[i] && tag[i - N] && y > 136) spr[i] = INK_D;
    }
  }

  function drawCord(ox, oy, swing, len) {
    // Soft cast shadow first
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const cx = Math.round(ox + swing * t * t + 2);
      const cy = Math.round(oy + s + 1);
      if (cy >= 0 && cy < N && cx >= 0 && cx < N && out[cy * N + cx]) {
        const c = out[cy * N + cx];
        const idx = FLEECE.indexOf(c);
        if (idx > 1) out[cy * N + cx] = FLEECE[idx - 2];
      }
    }
    // Cord body with outline and braided cream shading
    for (let s = 0; s <= len; s++) {
      const t = s / len;
      const cx = Math.round(ox + swing * t * t);
      const cy = Math.round(oy + s);
      const isAglet = s >= len - 6;
      const w = isAglet ? 1 : 1;
      for (let dx = -w - 1; dx <= w + 1; dx++) {
        const px = cx + dx;
        if (px < 2 || px >= N - 2 || cy < 2 || cy >= N - 2) continue;
        if (Math.abs(dx) === w + 1) {
          out[cy * N + px] = INK_M;
        } else if (isAglet) {
          out[cy * N + px] = s === len - 6 ? INK_D : (dx < 0 ? CORD[4] : dx === 0 ? CORD[3] : CORD[1]);
        } else {
          const braid = ((s + dx) & 2) === 0 ? 1 : 0;
          out[cy * N + px] = dx < 0 ? CORD[3 + braid] : dx === 0 ? CORD[2 + braid] : CORD[0];
        }
      }
    }
    // Bottom tip cap on aglet
    const tx = Math.round(ox + swing), ty = Math.round(oy + len + 1);
    out[ty * N + tx - 1] = INK_D; out[ty * N + tx] = INK_D; out[ty * N + tx + 1] = INK_D;
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.1);

    for (let y = 10; y < 150; y++) {
      const dy = y + bob;
      if (dy < 3 || dy > N - 4) continue;
      const sway = y > 110 ? Math.round(Math.sin(ph - (y - 110) * 0.08) * ((y - 110) / 36) * 2.1) : 0;
      for (let x = 12; x < 152; x++) {
        const c = spr[y * N + x];
        if (c) out[dy * N + x + sway] = c;
      }
    }
    // Independently swinging hood drawstrings
    drawCord(72, 55 + bob, Math.sin(ph) * 6.5 - 1.5, 31);
    drawCord(92, 55 + bob, Math.sin(ph - 0.75) * 7.2 + 2.0, 29);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_hoodie_gray_hi;
},
function(){
const cloth_knit_beanie_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const RED = ["#3d0b18", "#5b1024", "#7b172e", "#9e2036", "#bf2b3e", "#d83e49", "#e9585c", "#f57a74", "#fba296", "#ffc9be"].map(hex);
  const POM = ["#7c8eb0", "#9eb0cf", "#c1cee4", "#dce4f2", "#eef2fa", "#f8faff", "#ffffff"].map(hex);
  const INK_R = hex("#2e0914");
  const INK_RL = hex("#5b1728");
  const INK_P = hex("#586888");
  const INK_PL = hex("#8e9eba");

  function pick(ramp, v, x, y, d = 0.5) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Knit dome + upturned ribbed cuff baked cleanly
  const hatBase = new Uint32Array(N * N);
  const hatTag = new Uint8Array(N * N); // 1=dome, 2=cuff

  // Dome
  for (let y = 44; y <= 114; y++) {
    const t = (y - 44) / 68;
    const hw = 54 * Math.pow(Math.sin(Math.min(1, t) * Math.PI * 0.53), 0.72) + 4;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / Math.max(1, hw);
      if (Math.abs(u) > 1.0) continue;
      // Slightly flat crown tucked under pom-pom
      const nz = Math.sqrt(Math.max(0, 1 - u * u));
      // 11 sculpted vertical curved knit rib wales converging sharply toward crown apex
      const angle = Math.asin(clamp(u, -0.99, 0.99));
      const ribPhase = angle * 11.2;
      const ribWave = Math.cos(ribPhase);
      const ribRidge = Math.pow(0.5 + 0.5 * ribWave, 0.75);
      // Individual vertical V-knit yarn loops inside each raised wale
      const waleFrac = ((ribPhase / Math.PI) % 2 + 2) % 2 - 1;
      const vChevron = Math.abs(waleFrac) * 2.1;
      const stitch = Math.sin((y * 0.92 + vChevron) * Math.PI) * (0.045 + 0.04 * ribRidge);
      const fuzzy = (hash(x, y) - 0.5) * 0.045;
      const cuffSh = y > 96 ? -((y - 96) / 14) * 0.25 : 0;
      const topSh = y < 56 ? -(56 - y) / 16 * 0.22 : 0;
      const light = 0.08 + nz * 0.44 - u * 0.20 + (1 - t) * 0.15 + ribRidge * 0.36 - (1 - ribRidge) * 0.26 + stitch + cuffSh + topSh + fuzzy;
      const i = y * N + x;
      hatBase[i] = pick(RED, light, x, y, 0.36);
      hatTag[i] = 1;
    }
  }

  // Wide folded double-ribbed cuff overlapping dome
  for (let y = 98; y <= 148; y++) {
    const t = (y - 98) / 48;
    const bulge = Math.sin(t * Math.PI) * 3.5;
    const hw = 58 + bulge - (t > 0.7 ? (t - 0.7) * 14 : 0);
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      const arch = Math.cos(u * 1.38) * 4.8;
      const topY = 104 - arch;
      const botY = 145 + Math.cos(u * 1.35) * 4.2;
      if (y < topY || y > botY) continue;
      // Subtle wavy knit ribbing scalloping along top & bottom edge
      const angle = Math.asin(clamp(u, -0.99, 0.99));
      const ribPhase = angle * 12.6;
      const ribWave = Math.cos(ribPhase);
      if ((y - topY < 1.2 || botY - y < 1.3) && ribWave < -0.45) continue;

      const ribRidge = Math.pow(0.5 + 0.5 * ribWave, 0.72);
      const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.85));
      const ny = (y - topY) / Math.max(1, botY - topY);
      const curveShade = Math.sin(ny * Math.PI) * 0.16;
      const waleFrac = ((ribPhase / Math.PI) % 2 + 2) % 2 - 1;
      const stitch = Math.sin((y * 0.95 + Math.abs(waleFrac) * 2.0) * Math.PI) * (0.045 + 0.045 * ribRidge);
      const fuzzy = (hash(x, y) - 0.5) * 0.045;
      const light = 0.06 + nz * 0.42 - u * 0.20 + curveShade + ribRidge * 0.38 - (1 - ribRidge) * 0.28 + stitch + fuzzy - ny * 0.12;
      const i = y * N + x;
      hatBase[i] = pick(RED, light, x, y, 0.36);
      hatTag[i] = 2;
    }
  }

  // Selective outline for hat
  const hatSpr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (hatBase[i]) { hatSpr[i] = hatBase[i]; continue; }
      const n1 = hatTag[i - 1], n2 = hatTag[i + 1], n3 = hatTag[i - N], n4 = hatTag[i + N];
      if (n1 || n2 || n3 || n4) {
        hatSpr[i] = (n3 && !n4) || (n1 && !n2) ? INK_R : (y < 90 && x < 85 ? INK_RL : INK_R);
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!hatSpr[i] && hatTag[i - N] && y > 136) hatSpr[i] = INK_R;
    }
  }

  // Pre-bake fluffy layered pom-pom centered at (24, 24) inside 48x48 patch
  const PS = 52;
  const pBuf = new Uint32Array(PS * PS);
  const pTag = new Uint8Array(PS * PS);
  const pcx = 26, pcy = 26;
  const lobes = [];
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2 + 0.15;
    const rad = k % 2 === 0 ? 11.5 : 9.8;
    lobes.push([pcx + Math.cos(a) * rad, pcy + Math.sin(a) * rad, 6.2 + (k % 3) * 0.8]);
  }
  for (let y = 2; y < PS - 2; y++) {
    for (let x = 2; x < PS - 2; x++) {
      const dx = x - pcx, dy = y - pcy;
      const cd = Math.hypot(dx, dy);
      let inside = cd < 14.5;
      let maxL = 0;
      if (!inside) {
        for (let k = 0; k < lobes.length; k++) {
          const [lx, ly, lr] = lobes[k];
          const ld = Math.hypot(x - lx, y - ly);
          if (ld <= lr) { inside = true; maxL = Math.max(maxL, 1 - ld / lr); }
        }
      } else {
        for (let k = 0; k < lobes.length; k++) {
          const [lx, ly, lr] = lobes[k];
          const ld = Math.hypot(x - lx, y - ly);
          if (ld <= lr) maxL = Math.max(maxL, 1 - ld / lr);
        }
      }
      if (!inside) continue;
      const ang = Math.atan2(dy, dx);
      // Radiating yarn strands from center
      const tuft = Math.sin(ang * 13 + cd * 0.35) * 0.08 + (hash(x, y) - 0.5) * 0.10;
      const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, cd / 18) ** 2));
      const l = 0.25 + nz * 0.52 - dx * 0.022 - dy * 0.028 + maxL * 0.16 + tuft;
      pBuf[y * PS + x] = pick(POM, l, x, y, 0.45);
      pTag[y * PS + x] = 1;
    }
  }
  const pSpr = new Uint32Array(PS * PS);
  for (let y = 1; y < PS - 1; y++) {
    for (let x = 1; x < PS - 1; x++) {
      const i = y * PS + x;
      if (pBuf[i]) { pSpr[i] = pBuf[i]; continue; }
      const n1 = pTag[i - 1], n2 = pTag[i + 1], n3 = pTag[i - PS], n4 = pTag[i + PS];
      if (n1 || n2 || n3 || n4) {
        pSpr[i] = (n3 && !n4) || (n1 && !n2) ? INK_P : (y < 24 && x < 28 ? INK_PL : INK_P);
      }
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    const lean = Math.sin(ph) * 4.0;

    // Draw hat with subtle elastic sway strongest at the crown
    for (let y = 40; y < 152; y++) {
      const crownT = clamp((135 - y) / 90, 0, 1);
      const dx = Math.round(lean * crownT * crownT);
      const dy = y + bob;
      if (dy < 3 || dy > N - 4) continue;
      for (let x = 16; x < 148; x++) {
        const c = hatSpr[y * N + x];
        if (c) out[dy * N + x + dx] = c;
      }
    }

    // Draw fluffy pom-pom anchored cleanly on crown, swaying further & lightly bouncing
    const pomX = Math.round(82 + lean * 1.48 - pcx);
    const pomY = Math.round(31 + bob - Math.abs(Math.sin(ph)) * 2.2 - pcy);
    for (let y = 0; y < PS; y++) {
      const ty = pomY + y;
      if (ty < 3 || ty > N - 4) continue;
      for (let x = 0; x < PS; x++) {
        const c = pSpr[y * PS + x];
        if (c) {
          const tx = pomX + x;
          if (tx >= 3 && tx <= N - 4) out[ty * N + tx] = c;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_knit_beanie_hi;
},
function(){
const cloth_striped_scarf_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const RED = ["#3e0c18", "#5f1323", "#841c2c", "#aa2835", "#cd3841", "#e45254", "#f37671", "#fba098"].map(hex);
  const CREAM = ["#8b7462", "#ab927b", "#c8b096", "#dfccb3", "#eee0ca", "#f8efe0", "#fffaf0"].map(hex);
  const BACK = ["#260711", "#3b0c19", "#541323", "#6e1c2f"].map(hex);
  const FRINGE = ["#9b8672", "#bfab93", "#dfd0ba", "#f5ebd8", "#fffcf2"].map(hex);
  const INK_D = hex("#2b0d17");
  const INK_M = hex("#4c1b29");

  function pick(ramp, v, x, y, d = 0.5) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function knit(u, v, x, y) {
    const rib = Math.sin(u * 2.1) * 0.08;
    const cross = Math.sin((v + Math.abs(Math.sin(u * 1.05)) * 1.2) * 1.8) * 0.06;
    const fuzz = (hash(x, y) - 0.5) * 0.065;
    return rib + cross + fuzz;
  }

  // Helper to paint an outlined buffer layer
  function outline(buf, tag, dst, inkD, inkM) {
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (buf[i]) { dst[i] = buf[i]; continue; }
        const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
        if (n1 || n2 || n3 || n4) {
          dst[i] = (n3 && !n4) || (n1 && !n2) ? inkD : inkM;
        }
      }
    }
  }

  // 1. Back neck hollow + front wrapped collar loop
  const neckBuf = new Uint32Array(N * N);
  const neckTag = new Uint8Array(N * N);
  for (let y = 14; y <= 76; y++) {
    for (let x = 22; x <= 142; x++) {
      const dx = (x - 82) / 53;
      const dy = (y - 43) / 26;
      const d = Math.hypot(dx, dy);
      if (d > 1.05) continue;
      const i = y * N + x;
      // Inner neck hole dark shadow
      const ih = Math.hypot((x - 82) / 34, (y - 31) / 11.5);
      if (ih < 1.0 && y < 44) {
        const l = 0.25 + (1 - (y - 19) / 24) * 0.35 + (hash(x, y) - 0.5) * 0.08;
        neckBuf[i] = pick(BACK, l, x, y, 0.35);
        neckTag[i] = 2;
        continue;
      }
      // Front wrap donut ring with bold curved stripes
      const ang = Math.atan2(dy * 1.15, dx * 0.9);
      const wrapS = (ang / Math.PI) * 5.2 + dy * 1.4;
      const stripe = Math.floor(wrapS + 20) & 1;
      // Sculpted rounded tube cross-section
      const tube = 1 - Math.abs(Math.hypot(dx, (y - 46) / 24) - 0.72) / 0.38;
      if (tube < 0 && y > 35) continue;
      const nz = Math.sqrt(Math.max(0, 1 - Math.pow(clamp(1 - tube, 0, 1), 2) * 0.85));
      const fold = Math.sin(dx * 5.5 + dy * 3.0) * 0.06;
      const rimSh = (Math.abs(dx) > 0.78 || y > 62) ? -0.14 : 0;
      const tex = knit(ang * 14, d * 24, x, y);
      const light = 0.20 + nz * 0.44 - dx * 0.16 - dy * 0.16 + fold + rimSh + tex;
      neckBuf[i] = pick(stripe ? CREAM : RED, light, x, y, 0.45);
      neckTag[i] = 1;
    }
  }
  const neckSpr = new Uint32Array(N * N);
  outline(neckBuf, neckTag, neckSpr, INK_D, INK_M);

  // 2. Two hanging scarf tails (right = behind, left = slightly in front) with fringe
  function makeTail(cxTop, cxBot, wTop, wBot, yTop, yBot, phaseOff, darkBias) {
    const buf = new Uint32Array(N * N);
    const tag = new Uint8Array(N * N);
    for (let y = yTop; y <= yBot; y++) {
      const t = (y - yTop) / (yBot - yTop);
      const cx = cxTop + (cxBot - cxTop) * t + Math.sin(t * 2.5 + phaseOff) * 2.4;
      const hw = (wTop + (wBot - wTop) * t) * 0.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const stripe = Math.floor((y - yTop + phaseOff * 4) / 14.5) & 1;
        const cyl = Math.sqrt(Math.max(0, 1 - u * u * 0.72));
        const fold = Math.sin(u * 4.5 + t * 5.5 + phaseOff) * 0.075;
        const knotSh = y < yTop + 13 ? -(yTop + 13 - y) / 13 * 0.28 : 0;
        const tex = knit(u * 10, (y - yTop) * 0.85, x, y);
        const l = 0.22 + cyl * 0.42 - u * 0.16 + darkBias + fold + knotSh + tex;
        const i = y * N + x;
        buf[i] = pick(stripe ? CREAM : RED, l, x, y, 0.45);
        tag[i] = 1;
      }
    }
    // Twisted cream fringe tassels hanging from yBot
    const tasselCount = 8;
    for (let k = 0; k < tasselCount; k++) {
      const kt = (k + 0.5) / tasselCount - 0.5;
      const baseX = cxBot + Math.sin(2.5 + phaseOff) * 2.4 + kt * (wBot - 4);
      const len = 18 + (k % 3) * 2;
      for (let s = 0; s < len; s++) {
        const st = s / len;
        const tx = Math.round(baseX + Math.sin(st * 2.2 + k) * 1.4 + kt * st * 4.2);
        const ty = yBot + 1 + s;
        if (ty >= N - 4) break;
        const twist = Math.sin(s * 1.15 + k) * 0.14;
        for (let dx = 0; dx <= 1; dx++) {
          const i = ty * N + tx + dx;
          buf[i] = pick(FRINGE, 0.56 - dx * 0.20 + twist - st * 0.10 + darkBias * 0.5, tx + dx, ty, 0.25);
          tag[i] = 2;
        }
      }
    }
    const spr = new Uint32Array(N * N);
    outline(buf, tag, spr, INK_D, INK_M);
    return { spr, yTop, yBot: yBot + 22 };
  }

  const tailR = makeTail(100, 108, 30, 34, 58, 124, 1.1, -0.09);
  const tailL = makeTail(65, 56, 32, 36, 56, 126, 0.0, 0.02);

  function blitTail(tail, ph, phaseOff, amp) {
    for (let y = tail.yTop; y <= tail.yBot; y++) {
      const t = clamp((y - tail.yTop) / 86, 0, 1);
      const dx = Math.round(Math.sin(ph - t * 2.4 + phaseOff) * (t * t * amp + t * 1.2));
      const row = y * N;
      for (let x = 10; x < 154; x++) {
        const c = tail.spr[row + x];
        if (!c) continue;
        const tx = x + dx;
        if (tx >= 3 && tx <= N - 4 && y >= 3 && y <= N - 4) out[row + tx] = c;
      }
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.0);

    // Draw back hanging tail, then front hanging tail, then overlapping wrapped collar loop
    blitTail(tailR, ph, 0.9, 6.2);
    blitTail(tailL, ph, 0.0, 7.6);
    for (let y = 12; y <= 78; y++) {
      const dy = y + bob;
      if (dy < 3 || dy > N - 4) continue;
      for (let x = 18; x < 146; x++) {
        const c = neckSpr[y * N + x];
        if (c) out[dy * N + x] = c;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_striped_scarf_hi;
},
function(){
const cloth_sneakers_red_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const RED = ["#3d0c19", "#601122", "#88192b", "#b22335", "#d33541", "#e95152", "#f6746e", "#fba098"].map(hex);
  const SOLE = ["#7c7484", "#a49dae", "#c9c4d2", "#e4e0ea", "#f4f2f8", "#ffffff"].map(hex);
  const GUM = ["#342632", "#4d3847", "#694f60"].map(hex);
  const LINING = ["#1e101c", "#33182a", "#4e233b", "#6e344e"].map(hex);
  const LACE = ["#a2a9bd", "#cbd1e0", "#e6eaf3", "#f6f8fc", "#ffffff"].map(hex);
  const METAL = ["#4a5266", "#838da6", "#c2cbe0", "#ffffff"].map(hex);
  const INK_D = hex("#280a16");
  const INK_M = hex("#4c1829");

  function pick(ramp, v, x, y, d = 0.45) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  // Fine duck-canvas cross weave
  function canvasWeave(x, y) {
    return (((x & 1) ^ (y & 1)) ? 0.022 : -0.022) + (hash(x, y) - 0.5) * 0.04;
  }

  // Build one crisp 3/4 sneaker pointing right-down on a 108x78 patch
  const SW = 108, SH = 78;
  function buildSneaker(darkShift) {
    const buf = new Uint32Array(SW * SH);
    const tag = new Uint8Array(SW * SH); // 1=upper, 2=sole, 3=toe, 4=lining, 5=lace

    function soleBottom(x) {
      if (x < 9 || x > 98) return -1;
      const t = (x - 9) / 89;
      return 61 + Math.sin(t * Math.PI * 0.95) * 3.5 - (x > 84 ? (x - 84) * 0.35 : 0);
    }
    function soleTop(x) {
      return soleBottom(x) - 10.5 - (x > 80 ? (x - 80) * 0.08 : 0);
    }

    for (let y = 8; y < SH - 4; y++) {
      for (let x = 6; x < SW - 6; x++) {
        const i = y * SW + x;
        const sb = soleBottom(x);
        if (sb < 0) continue;
        const st = soleTop(x);

        // 1. Outsole rubber foxing & dark bottom tread
        if (y >= st && y <= sb) {
          const sy = (y - st) / (sb - st);
          if (sy > 0.80) {
            const tread = (x % 5 < 2) ? 0 : 1;
            buf[i] = GUM[tread + (darkShift < 0 ? 0 : 1) > 2 ? 2 : tread];
            tag[i] = 2;
            continue;
          }
          let l = 0.72 - sy * 0.34 - (x > 74 ? (x - 74) * 0.012 : 0) + darkShift;
          // Crisp crimson racing pinstripe wrapped around foxing
          if (sy > 0.16 && sy < 0.28) {
            buf[i] = pick(RED, 0.56 - (x > 70 ? 0.16 : 0) + darkShift, x, y, 0.2);
            tag[i] = 2;
            continue;
          }
          // Vertical molded rubber texture on front toe bumper
          if (x > 74 && sy > 0.34) {
            l += ((x % 3 === 0) ? -0.10 : 0.06);
          }
          if (sy < 0.10) l += 0.18;
          buf[i] = pick(SOLE, l, x, y, 0.4);
          tag[i] = 2;
          continue;
        }

        // 2. Smooth low-profile white rubber toe cap (right end x=71..96)
        const tx = (x - 79) / 17.5, ty = (y - st + 0.5) / 12.2;
        if (x >= 70 && y <= st && y >= st - 12.5) {
          const td = Math.hypot(tx * 1.0, ty * 1.04);
          if (td <= 1.0 && x >= 70 + Math.max(0, (st - y - 7) * 0.45)) {
            const nz = Math.sqrt(Math.max(0, 1 - td * td));
            let l = 0.40 + nz * 0.46 - tx * 0.16 + ty * 0.10 + darkShift;
            if (tx < -0.10 && ty > -0.78 && ty < -0.32) l += 0.22;
            if (td > 0.88) l -= 0.16;
            buf[i] = pick(SOLE, l, x, y, 0.40);
            tag[i] = 3;
            continue;
          }
        }

        // 3. Red canvas upper profile
        if (y > st || x < 10 || x > 92) continue;
        let topProfile;
        if (x < 33) {
          const u = (x - 10) / 23;
          topProfile = 24 + Math.sin(u * Math.PI * 0.72) * 8 - Math.cos(u * Math.PI) * 1;
        } else if (x < 52) {
          const u = (x - 33) / 19;
          topProfile = 26 - Math.sin(u * Math.PI) * 9.5;
        } else if (x < 81) {
          const u = (x - 52) / 29;
          topProfile = 23 + Math.pow(u, 0.92) * 23.5;
        } else {
          continue;
        }
        if (y < topProfile) continue;
        // Rounded heel back contour
        if (x < 16 && y < 34 + (16 - x) * 1.2) continue;
        if (x < 10 + Math.max(0, (st - y) * 0.08)) continue;

        const ny = (y - topProfile) / Math.max(1, st - topProfile);
        // Dark inside ankle lining hollow
        const lx = (x - 30) / 14, ly = (y - 25) / 8.5;
        if (Math.hypot(lx, ly) < 1.0 && x >= 17 && x <= 44 && y >= 19) {
          const depth = 1 - Math.hypot(lx, ly);
          buf[i] = pick(LINING, 0.25 + (1 - depth) * 0.35 + (x < 30 ? 0.14 : -0.05) + darkShift, x, y, 0.35);
          tag[i] = 4;
          continue;
        }

        // Canvas upper lighting: sculpted rounded quarter panel & vamp
        const bulge = Math.sin(clamp((x - 10) / 72, 0, 1) * Math.PI);
        const shadeY = 1 - ny * 0.44;
        const seam = Math.abs((y - st + 16) - (x - 24) * 0.36);
        const quarterLine = (x > 25 && x < 64 && seam < 1.2 && ny > 0.35) ? -0.15 : 0;
        const stitchLine = (x > 25 && x < 64 && Math.abs(seam - 2.6) < 0.7 && ny > 0.32 && (x % 3 !== 0));
        const heelSeam = (x < 24 && Math.abs(y - (26 + (x - 10) * 1.35)) < 1.0) ? -0.12 : 0;
        const toeSh = (x > 63 && x < 72 && y > st - 16) ? -0.14 : 0;
        let l = 0.26 + shadeY * 0.46 + bulge * 0.16 + quarterLine + heelSeam + toeSh + canvasWeave(x, y) + darkShift;
        if (y - topProfile < 2.2) l += 0.16; // rim highlight on padded collar
        if (stitchLine) {
          buf[i] = LACE[2];
          tag[i] = 1;
          continue;
        }
        buf[i] = pick(RED, l, x, y, 0.48);
        tag[i] = 1;
      }
    }

    // Crisp white padded tongue border edge
    for (let x = 39; x <= 53; x++) {
      const ty = Math.round(25 - Math.sin(((x - 33) / 19) * Math.PI) * 10);
      if (ty > 0 && ty < SH) {
        buf[ty * SW + x] = LACE[3];
        buf[(ty + 1) * SW + x] = RED[5];
      }
    }

    // Metallic grommet eyelets & criss-crossed flat cotton laces
    function drawSeg(x0, y0, x1, y1, w, ramp, dShift) {
      const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t;
        for (let oy = -w; oy <= w; oy++) {
          for (let ox = -w; ox <= w; ox++) {
            const ix = Math.round(px + ox), iy = Math.round(py + oy);
            if (ix < 2 || iy < 2 || ix >= SW - 2 || iy >= SH - 2) continue;
            if (Math.hypot(ox, oy) <= w + 0.2) {
              const l = 0.72 - (oy / (w + 1)) * 0.34 - t * 0.08 + dShift;
              buf[iy * SW + ix] = pick(ramp, l, ix, iy, 0.25);
              tag[iy * SW + ix] = 5;
            }
          }
        }
      }
    }

    // Draw eyelets along the lower eyestay
    const eyelets = [[51, 26], [56, 30], [61, 35], [66, 39]];
    for (let k = 0; k < eyelets.length; k++) {
      const [ex, ey] = eyelets[k];
      // Crossing white lace bar
      drawSeg(ex - 4, ey - 3, ex + 4, ey + 2, 1.35, LACE, darkShift);
      if (k < eyelets.length - 1) {
        drawSeg(ex, ey, ex + 5, ey + 4, 1.25, LACE, darkShift - 0.06);
      }
    }
    for (const [ex, ey] of eyelets) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const d = dx * dx + dy * dy;
          if (d <= 4) buf[(ey + dy) * SW + (ex + dx)] = d <= 1 ? INK_D : (dx < 0 && dy < 0 ? METAL[3] : METAL[1]);
        }
      }
    }
    // Cute fluttering lace bow loops at top eyelet
    drawSeg(48, 22, 41, 16, 1.1, LACE, darkShift);
    drawSeg(48, 22, 55, 16, 1.1, LACE, darkShift);

    // Side ventilation rivets above midsole
    for (const rx of [42, 50]) {
      const ry = Math.round(soleTop(rx) - 4);
      buf[ry * SW + rx] = INK_D;
      buf[ry * SW + rx - 1] = METAL[2];
      buf[(ry - 1) * SW + rx] = METAL[3];
    }

    // Selective outline
    const spr = new Uint32Array(SW * SH);
    for (let y = 1; y < SH - 1; y++) {
      for (let x = 1; x < SW - 1; x++) {
        const i = y * SW + x;
        if (buf[i]) { spr[i] = buf[i]; continue; }
        const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - SW], n4 = tag[i + SW];
        if (n1 || n2 || n3 || n4) spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
      }
    }
    for (let y = 2; y < SH - 2; y++) {
      for (let x = 2; x < SW - 2; x++) {
        const i = y * SW + x;
        if (!spr[i] && tag[i - SW] && y > 55) spr[i] = INK_D;
      }
    }
    return spr;
  }

  const backShoe = buildSneaker(-0.08);
  const frontShoe = buildSneaker(0.03);

  function blit(spr, ox, oy) {
    for (let y = 0; y < SH; y++) {
      const ty = oy + y;
      if (ty < 3 || ty > N - 4) continue;
      for (let x = 0; x < SW; x++) {
        const c = spr[y * SW + x];
        if (!c) continue;
        const tx = ox + x;
        if (tx >= 3 && tx <= N - 4) out[ty * N + tx] = c;
      }
    }
  }

  const P = 36;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const stepA = Math.round(Math.max(0, Math.sin(ph)) * -7);
    const stepB = Math.round(Math.max(0, Math.sin(ph + Math.PI)) * -7);
    const shiftA = Math.round(Math.sin(ph) * 2.0);
    const shiftB = Math.round(Math.sin(ph + Math.PI) * 2.0);

    // Pair arranged in dynamic staggered 3/4 view filling canvas comfortably
    blit(backShoe, 48 + shiftA, 28 + stepA);
    blit(frontShoe, 12 + shiftB, 68 + stepB);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_sneakers_red_hi;
},
function(){
const cloth_baseball_cap_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const NAVY = ["#10182f", "#182548", "#233666", "#304985", "#4160a3", "#5678bd", "#7294d4", "#94b2e6", "#bad0f4"].map(hex);
  const UNDER = ["#0a0f1f", "#121b36", "#1b284d", "#263866"].map(hex);
  const STAR = ["#8e9cb8", "#b9c5dc", "#dce3f0", "#f0f4fa", "#ffffff"].map(hex);
  const INK_D = hex("#0d1326");
  const INK_M = hex("#1f2e56");

  function pick(ramp, v, x, y, d = 0.48) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function twill(x, y) {
    return ((x + y) % 3 === 0 ? -0.04 : 0.02) + (hash(x, y) - 0.5) * 0.04;
  }

  function inStar(px, py, cx, cy, R, r) {
    let inside = false;
    const pts = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + k * Math.PI / 5 - 0.14;
      const rad = k % 2 === 0 ? R : r;
      pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    for (let i = 0, j = 9; i < 10; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  const base = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=crown, 2=brim, 3=under, 4=star, 5=button
  const navyIdx = new Map();
  NAVY.forEach((c, i) => navyIdx.set(c, i));

  // Curved visor brim extending lower-left in 3/4 view matching ref16
  for (let y = 84; y <= 140; y++) {
    for (let x = 14; x <= 106; x++) {
      // Elliptical tilted brim top + dark curled underbrim
      const dx = (x - 61) / 45;
      const dy = (y - 108) / 21;
      const rx = dx * 0.90 + dy * 0.44;
      const ry = -dx * 0.44 + dy * 0.90;
      const d = Math.hypot(rx * 1.0, ry * 1.15);
      if (d > 1.0) continue;
      // Underbrim thickness arc on lower edge
      const i = y * N + x;
      const isUnder = ry > 0.36 && rx < 0.72;
      if (isUnder) {
        const depth = clamp((ry - 0.36) / 0.55, 0, 1);
        base[i] = pick(UNDER, 0.25 + (1 - depth) * 0.45 - rx * 0.14 + twill(x, y) * 0.5, x, y, 0.35);
        tag[i] = 3;
      } else {
        // Concentric topstitch rows running along the visor arc
        const stitchR = Math.abs((d * 18) % 3.2 - 1.6);
        const isStitch = d > 0.35 && d < 0.94 && stitchR < 0.22 && ((Math.round(rx * 20) + Math.round(ry * 20)) & 1);
        let l = 0.24 + (1 - d * 0.65) * 0.48 - rx * 0.22 - ry * 0.24 + twill(x, y);
        if (Math.abs(ry - 0.32) < 0.08) l += 0.16; // crisp front lip highlight
        if (isStitch) l -= 0.18;
        // Shadow cast by the front crown onto the back of the brim
        if (rx > 0.12 && ry < 0.1) l -= 0.22;
        base[i] = pick(NAVY, l, x, y, 0.45);
        tag[i] = 2;
      }
    }
  }

  // Sculpted 6-panel rounded crown
  const ccx = 92, ccy = 82;
  for (let y = 32; y <= 116; y++) {
    for (let x = 36; x <= 148; x++) {
      const dx = (x - ccx) / 53;
      const dy = (y - ccy) / 44;
      // Slightly domed upper crown curving back to flat base contour
      const lowerClip = y > 96 ? 1 + (y - 96) / 26 * 0.18 : 1;
      const d = Math.hypot(dx, dy * lowerClip);
      if (d > 1.0) continue;
      // Curved bottom band cutoff wrapping toward back-right
      const bandBottom = 99 + Math.sin((x - 92) * 0.042 + 0.5) * 10 - Math.max(0, 66 - x) * 0.35;
      if (y > bandBottom && x > 62) continue;
      if (y > 97 && x <= 62 && Math.hypot((x - 62) / 26, (y - 80) / 18) > 1.05) continue;

      const i = y * N + x;
      const nz = Math.sqrt(Math.max(0, 1 - d * d));
      // 3 visible stitched panel gore seams converging at top button (86, 40)
      const ang = Math.atan2(y - 40, x - 86);
      const seamA = Math.abs(ang - 1.98);
      const seamB = Math.abs(ang - 1.38);
      const seamC = Math.abs(ang - 0.72);
      const onSeam = (seamA < 0.032 || seamB < 0.032 || seamC < 0.032) && y > 44;
      const stitchNext = (Math.abs(seamA - 0.055) < 0.018 || Math.abs(seamB - 0.055) < 0.018 || Math.abs(seamC - 0.055) < 0.018) && y > 44 && (y % 4 < 2);
      // Soft pillowing puffs between each stitched panel
      const panelBump = (Math.sin((ang - 1.0) * 5.2) * 0.06) * nz;
      let l = 0.20 + nz * 0.52 - dx * 0.24 - dy * 0.24 + panelBump + twill(x, y);
      if (onSeam) l -= 0.22;
      if (stitchNext) l += 0.14;
      // Crisp lower hem shadow
      if (y > bandBottom - 4 && x > 64) l -= 0.16;

      base[i] = pick(NAVY, l, x, y, 0.48);
      tag[i] = 1;
    }
  }

  // Embroidered ventilation eyelets on side panels
  for (const [ex, ey] of [[104, 52], [122, 57], [60, 58]]) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 5) continue;
        const i = (ey + dy) * N + (ex + dx);
        base[i] = d <= 1 ? INK_D : (dx < 0 ? NAVY[6] : NAVY[2]);
      }
    }
  }

  // Squatchee button at apex
  const bx = 86, by = 38;
  for (let dy = -4; dy <= 3; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      const d = (dx / 5.5) ** 2 + (dy / 3.4) ** 2;
      if (d > 1.0) continue;
      const nz = Math.sqrt(1 - d);
      const i = (by + dy) * N + (bx + dx);
      base[i] = pick(NAVY, 0.25 + nz * 0.58 - dx * 0.06 - dy * 0.08, bx + dx, by + dy, 0.3);
      tag[i] = 5;
    }
  }

  // Plump 3D satin-stitch embroidered white star patch on front crown
  const scx = 76, scy = 74;
  for (let y = scy - 20; y <= scy + 20; y++) {
    for (let x = scx - 20; x <= scx + 20; x++) {
      const i = y * N + x;
      if (inStar(x, y, scx, scy, 17.5, 7.6)) {
        const dx = (x - scx) / 17.5, dy = (y - scy) / 17.5;
        const sat = Math.sin((x + y) * 1.1) * 0.05;
        const edgeSh = (!inStar(x - 1, y, scx, scy, 17.5, 7.6) || !inStar(x, y - 1, scx, scy, 17.5, 7.6) || !inStar(x + 1, y, scx, scy, 17.5, 7.6) || !inStar(x, y + 1, scx, scy, 17.5, 7.6)) ? -0.22 : 0;
        base[i] = pick(STAR, 0.72 - dx * 0.26 - dy * 0.24 + sat + edgeSh, x, y, 0.35);
        tag[i] = 4;
      } else if (inStar(x - 2, y - 2, scx, scy, 17.5, 7.6) && tag[i] === 1) {
        base[i] = NAVY[0];
      }
    }
  }

  // Selective outline
  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { spr[i] = base[i]; continue; }
      const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
      if (n1 || n2 || n3 || n4) {
        spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!spr[i] && tag[i - N] && y > 105) spr[i] = INK_D;
    }
  }

  function sparkle(cx, cy, r) {
    if (r < 1) return;
    const w = hex("#ffffff"), c = hex("#cce4ff");
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) > r * 0.55 ? c : w;
      if (cx + k > 2 && cx + k < N - 3) out[cy * N + cx + k] = col;
      if (cy + k > 2 && cy + k < N - 3) out[(cy + k) * N + cx] = col;
    }
    if (r >= 3) {
      out[(cy - 1) * N + cx - 1] = w; out[(cy - 1) * N + cx + 1] = w;
      out[(cy + 1) * N + cx - 1] = w; out[(cy + 1) * N + cx + 1] = w;
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.055;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);
    const cosA = Math.cos(tilt), sinA = Math.sin(tilt);
    const sheenPos = (f / P) * 200 - 30;

    // Integer-snapped nearest rotation around cap center
    for (let y = 18; y < 148; y++) {
      for (let x = 10; x < 154; x++) {
        const dx = x - 82, dy = y - 86 - bob;
        const sx = Math.round(82 + dx * cosA + dy * sinA);
        const sy = Math.round(86 - dx * sinA + dy * cosA);
        if (sx < 1 || sx >= N - 1 || sy < 1 || sy >= N - 1) continue;
        const si = sy * N + sx;
        let col = spr[si];
        if (!col) continue;
        if (tag[si] === 1 || tag[si] === 2) {
          const d = Math.abs((sx + sy * 0.55) - sheenPos);
          if (d < 8) {
            const idx = navyIdx.get(col);
            if (idx !== undefined) col = NAVY[clamp(idx + (d < 3.5 ? 2 : 1), 0, NAVY.length - 1)];
          }
        }
        out[y * N + x] = col;
      }
    }

    // Brief twinkle on star tip
    const st = (f + 40) % P;
    if (st < 10) sparkle(76, 58 + bob, [1, 2, 4, 5, 5, 4, 3, 2, 1, 0][st]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_baseball_cap_hi;
},
function(){
const cloth_rain_boots_yellow_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const YEL = ["#7d4309", "#a6600e", "#cb7e10", "#e69f14", "#f7bd1e", "#ffd538", "#ffe76b", "#fff5a8", "#ffffff"].map(hex);
  const NAVY = ["#0c1326", "#162242", "#223564", "#324c85", "#4c6ca6", "#7496c9"].map(hex);
  const DROP = ["#3078c8", "#58a8f0", "#9cd4ff", "#e8f6ff", "#ffffff"].map(hex);
  const INK_D = hex("#1d1624");
  const INK_M = hex("#453220");

  function pick(ramp, v, x, y, d = 0.42) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }

  // Build one glossy rubber rain boot on a 76x118 patch (facing left if dir=-1, right if dir=1)
  const BW = 76, BH = 118;
  function buildBoot(dir, darkBias) {
    const buf = new Uint32Array(BW * BH);
    const tag = new Uint8Array(BW * BH); // 1=yellow, 2=trim, 3=sole, 4=buckle

    for (let y = 6; y < BH - 4; y++) {
      for (let x = 4; x < BW - 4; x++) {
        // Flip local coordinate so u always measures heel->toe
        const lx = dir > 0 ? x : (BW - 1 - x);
        const i = y * BW + x;

        // 1. Thick lugged navy sole at bottom (y=98..111)
        const toeEnd = 68 - Math.pow(clamp((y - 98) / 14, 0, 1), 2) * 3;
        if (y >= 98 && y <= 111 && lx >= 10 && lx <= toeEnd) {
          // Slight heel arch gap in middle
          if (y > 107 && lx > 30 && lx < 42) continue;
          const isLug = y > 107 && ((lx % 6) < 2);
          if (isLug && y === 111) continue;
          const ny = (y - 98) / 13;
          let l = 0.58 - ny * 0.40 - Math.abs((lx - 38) / 36) * 0.14 + darkBias;
          if (y === 98 || y === 99) l += 0.16; // crisp sole welt highlight
          buf[i] = pick(NAVY, l, x, y, 0.35);
          tag[i] = 3;
          continue;
        }

        // 2. Sculpted glossy upper leg shaft + plump rounded toe dome
        let x0, x1;
        if (y < 99) {
          const t = (y - 12) / 86;
          x0 = 12 + smooth(0.0, 0.72, t) * 4 - smooth(0.75, 1.0, t) * 4;
          const anklePinch = Math.sin(clamp((t - 0.15) / 0.65, 0, 1) * Math.PI) * -2.2;
          const toeFlare = t > 0.65 ? Math.pow((t - 0.65) / 0.35, 1.25) * 28 : 0;
          x1 = 44 + anklePinch + toeFlare;
          if (y < 14) continue;
          // Curved rounded toe cap
          if (y > 72 && lx > 44) {
            const td = Math.hypot((lx - 45) / 22.5, (y - 96) / 22.5);
            if (td > 1.0) continue;
          }
          // Back rounded heel
          if (y > 88 && lx < 13) continue;
        } else continue;

        if (lx < x0 || lx > x1) continue;

        // Top navy rubber collar band + inside rim
        if (y < 23 + Math.cos(((lx - 28) / 18) * 1.4) * 2.5) {
          const rimCurve = (lx - 28) / 18;
          const insideMouth = y < 17 && Math.abs(rimCurve) < 0.72;
          if (insideMouth) {
            buf[i] = NAVY[0];
            tag[i] = 2;
            continue;
          }
          const nz = Math.sqrt(Math.max(0, 1 - rimCurve * rimCurve * 0.8));
          const l = 0.25 + nz * 0.56 - rimCurve * 0.18 + (y < 19 ? 0.12 : -0.06) + darkBias;
          buf[i] = pick(NAVY, l, x, y, 0.35);
          tag[i] = 2;
          continue;
        }

        // Yellow shaft cylindrical rubber lighting + sharp wet specular ribbon!
        const cx = (x0 + x1) * 0.5;
        const u = (lx - cx) / Math.max(1, (x1 - x0) * 0.5);
        const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.84));
        let l = 0.22 + nz * 0.46 - u * 0.16 * dir + darkBias;

        // Soft cast shadow directly beneath navy collar trim
        if (y < 28) l -= (28 - y) * 0.036;
        // Ankle bend crease highlight
        if (y > 68 && y < 78 && Math.abs(u) < 0.55) {
          l += Math.sin(((y - 68) / 10) * Math.PI) * 0.09;
        }
        // Signature crisp dual glossy wet rubber reflection bands
        if (lx > x0 + 6 && lx < x0 + 13 && y > 29 && y < 90) {
          const spec = Math.exp(-Math.pow((lx - (x0 + 8.8)) / 2.2, 2));
          l += spec * 0.40;
          if (Math.abs(lx - (x0 + 8.5)) < 0.9 && y > 32 && y < 84) l = 0.99;
        }
        // Bright curved wet specular on rounded toe dome
        if (y > 76 && lx > 44) {
          const td = Math.hypot((lx - 53) / 7.5, (y - 84) / 4.2);
          if (td < 1.0) l += (1 - td) * 0.36;
          if (td < 0.42) l = 0.99;
        }
        // Soft bottom edge occlusion near sole
        if (y > 94) l -= 0.12;

        buf[i] = pick(YEL, l, x, y, 0.42);
        tag[i] = 1;
      }
    }

    // Small navy side strap & tiny gold buckle near top cuff
    for (let y = 26; y <= 31; y++) {
      for (let lx = 33; lx <= 44; lx++) {
        const x = dir > 0 ? lx : (BW - 1 - lx);
        if (!tag[y * BW + x]) continue;
        buf[y * BW + x] = (lx >= 34 && lx <= 38 && y >= 27 && y <= 30) ? (lx === 36 && y === 28 ? YEL[1] : YEL[6]) : NAVY[y === 27 ? 3 : 1];
        tag[y * BW + x] = 4;
      }
    }

    const spr = new Uint32Array(BW * BH);
    for (let y = 1; y < BH - 1; y++) {
      for (let x = 1; x < BW - 1; x++) {
        const i = y * BW + x;
        if (buf[i]) { spr[i] = buf[i]; continue; }
        const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - BW], n4 = tag[i + BW];
        if (n1 || n2 || n3 || n4) {
          spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
        }
      }
    }
    for (let y = 2; y < BH - 2; y++) {
      for (let x = 2; x < BW - 2; x++) {
        const i = y * BW + x;
        if (!spr[i] && tag[i - BW] && y > 100) spr[i] = INK_D;
      }
    }
    return spr;
  }

  const bootLeft = buildBoot(-1, 0.03);
  const bootRight = buildBoot(1, -0.05);

  function blit(spr, ox, oy) {
    for (let y = 0; y < BH; y++) {
      const ty = oy + y;
      if (ty < 3 || ty > N - 4) continue;
      for (let x = 0; x < BW; x++) {
        const c = spr[y * BW + x];
        if (!c) continue;
        const tx = ox + x;
        if (tx >= 3 && tx <= N - 4) out[ty * N + tx] = c;
      }
    }
  }

  function drawDrop(cx, cy, r) {
    if (r < 1.5) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -Math.ceil(r * 1.4); dy <= Math.ceil(r); dy++) {
      const width = dy < 0 ? r * (1 + dy / (r * 1.45)) : Math.sqrt(Math.max(0, r * r - dy * dy));
      for (let dx = -Math.ceil(width); dx <= Math.ceil(width); dx++) {
        const px = x0 + dx, py = y0 + dy;
        if (px < 4 || py < 4 || px > N - 5 || py > N - 5) continue;
        if (Math.abs(dx) >= width - 0.8 || dy === Math.ceil(r) || dy === -Math.ceil(r * 1.4)) {
          out[py * N + px] = DROP[0];
        } else {
          out[py * N + px] = (dx < 0 && dy < 0) ? DROP[4] : (dy < 0 ? DROP[2] : DROP[1]);
        }
      }
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bobL = Math.round(Math.max(0, Math.sin(ph)) * -3.0);
    const bobR = Math.round(Math.max(0, Math.sin(ph + Math.PI)) * -3.0);

    // Pair arranged side-by-side outward like ref16
    blit(bootRight, 72, 24 + bobR);
    blit(bootLeft, 18, 34 + bobL);

    // Animated glistening water droplets popping off the boots
    const drops = [
      { ox: 82, oy: 56, vx: 12, vy: -14, delay: 0 },
      { ox: 26, oy: 122, vx: -10, vy: -18, delay: 16 },
      { ox: 138, oy: 118, vx: 11, vy: -16, delay: 30 },
      { ox: 94, oy: 26, vx: 7, vy: -10, delay: 22 }
    ];
    for (const d of drops) {
      const t = ((f - d.delay + P) % P) / P;
      if (t > 0.42) continue;
      const u = t / 0.42;
      const dx = d.ox + d.vx * u;
      const dy = d.oy + d.vy * u + 28 * u * u;
      const r = 4.2 * Math.sin(u * Math.PI);
      drawDrop(dx, dy, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_rain_boots_yellow_hi;
},
function(){
const cloth_mittens_winter_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const RED = ["#3d0c18", "#5f1224", "#84192e", "#aa2438", "#cb3444", "#e34f56", "#f27370", "#faa096"].map(hex);
  const SNOW = ["#8d9cb8", "#b9c6dc", "#dce3f0", "#f1f4fa", "#ffffff"].map(hex);
  const CORD = ["#755c4a", "#a2856d", "#c7ab90", "#e5d1ba", "#f8eedf"].map(hex);
  const INK_D = hex("#2b0b15");
  const INK_M = hex("#521b2b");
  const INK_C = hex("#586888");

  function pick(ramp, v, x, y, d = 0.45) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  function knitTex(x, y) {
    const v = Math.abs((x % 4) - 1.5);
    return Math.sin((y * 0.9 + v * 1.1) * Math.PI) * 0.065 + (hash(x, y) - 0.5) * 0.065;
  }

  // Crisp knitted 8-point Fair Isle snowflake mask centered at (0,0)
  function isSnowflake(dx, dy) {
    const ax = Math.abs(dx), ay = Math.abs(dy);
    const ad = Math.max(ax, ay);
    if (ad > 12) return false;
    // Vertical & horizontal arms + small V chevrons
    if (ax <= 1.2 && ay <= 11) return true;
    if (ay <= 1.2 && ax <= 11) return true;
    if (Math.abs(ax - ay) <= 1.1 && ax <= 8) return true;
    // Branch ticks near outer tips
    if (ay >= 6 && ay <= 8.5 && Math.abs(ax - (ay - 5)) <= 1.0) return true;
    if (ax >= 6 && ax <= 8.5 && Math.abs(ay - (ax - 5)) <= 1.0) return true;
    if (ax <= 2.3 && ay <= 2.3 && ax + ay > 2.2) return true;
    return false;
  }

  // Build one plush red knit mitten pointing down-inward on 74x94 patch
  const MW = 74, MH = 94;
  function buildMitten(side) {
    const buf = new Uint32Array(MW * MH);
    const tag = new Uint8Array(MW * MH); // 1=wool, 2=cuff, 3=flake
    // Cuff lobes for fluffy shearling bouclé trim
    const tufts = [];
    for (let k = 0; k < 10; k++) {
      tufts.push([14 + k * 5.0, 18 + (k % 2 ? 2 : -1), 6.2]);
      tufts.push([14 + k * 5.0, 25 + (k % 2 ? -1 : 2), 6.0]);
    }

    for (let y = 6; y < MH - 4; y++) {
      for (let x = 4; x < MW - 4; x++) {
        // Flip so thumb always lives on inner (+x) side when side > 0
        const lx = side > 0 ? x : (MW - 1 - x);
        const i = y * MH > -1 ? y * MW + x : 0;

        // 1. Fluffy white shearling cuff at top (y=12..31)
        let inCuff = false;
        let maxL = 0;
        for (let k = 0; k < tufts.length; k++) {
          const [tx, ty, tr] = tufts[k];
          const d = Math.hypot(lx - tx, y - ty);
          if (d <= tr) { inCuff = true; maxL = Math.max(maxL, 1 - d / tr); }
        }
        if (inCuff) {
          const u = (lx - 36) / 26;
          const nz = Math.sqrt(Math.max(0, 1 - clamp(u * u, 0, 0.95)));
          const l = 0.24 + nz * 0.50 - u * 0.16 * side + maxL * 0.18 + (hash(x, y) - 0.5) * 0.09;
          buf[i] = pick(SNOW, l, x, y, 0.45);
          tag[i] = 2;
          continue;
        }

        // 2. Plump rounded mitten palm + inner thumb gusset
        const px = (lx - 35) / 21.5;
        const py = (y - 58) / 29.5;
        const palmD = Math.hypot(px, py * (y < 58 ? 0.85 : 1.0));
        // Rounded thumb sticking inward
        const tx = lx - 54, ty = y - 54;
        const rtx = tx * 0.72 - ty * 0.69;
        const rty = tx * 0.69 + ty * 0.72;
        const thumbD = Math.hypot(rtx / 9.5, rty / 14.5);

        if (palmD > 1.0 && thumbD > 1.0) continue;

        const isThumbOnly = thumbD <= 1.0 && palmD > 0.88;
        const nz = isThumbOnly
          ? Math.sqrt(Math.max(0, 1 - thumbD * thumbD))
          : Math.sqrt(Math.max(0, 1 - clamp(palmD * palmD, 0, 0.98)));
        const cuffSh = y < 35 ? -(35 - y) / 10 * 0.26 : 0;
        const thumbCrease = (thumbD <= 1.05 && palmD <= 0.98 && palmD >= 0.84) ? -0.22 : 0;
        let l = 0.16 + nz * 0.52 - px * 0.20 * side - py * 0.14 + cuffSh + thumbCrease + knitTex(x, y);

        // Knitted Nordic snowflake on mitten back
        if (!isThumbOnly && isSnowflake(lx - 33, y - 58)) {
          buf[i] = pick(SNOW, l + 0.28, x, y, 0.3);
          tag[i] = 3;
          continue;
        }
        // Subtle dotted knit Fair Isle border band above cuff seam
        if (!isThumbOnly && y >= 33 && y <= 37 && ((Math.round(lx / 2) + y) & 1)) {
          buf[i] = pick(SNOW, l + 0.22, x, y, 0.3);
          tag[i] = 3;
          continue;
        }

        buf[i] = pick(RED, l, x, y, 0.48);
        tag[i] = 1;
      }
    }

    const spr = new Uint32Array(MW * MH);
    for (let y = 1; y < MH - 1; y++) {
      for (let x = 1; x < MW - 1; x++) {
        const i = y * MW + x;
        if (buf[i]) { spr[i] = buf[i]; continue; }
        const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - MW], n4 = tag[i + MW];
        if (n1 || n2 || n3 || n4) {
          const isCuff = n1 === 2 || n2 === 2 || n3 === 2 || n4 === 2;
          spr[i] = isCuff ? INK_C : ((n3 && !n4) || (n1 && !n2) ? INK_D : INK_M);
        }
      }
    }
    return spr;
  }

  const mitL = buildMitten(1);
  const mitR = buildMitten(-1);

  function blitRot(spr, cx, cy, angle) {
    const cosA = Math.cos(angle), sinA = Math.sin(angle);
    const hw = MW / 2, hh = 16; // pivot near top cuff cord anchor
    for (let ty = Math.max(3, Math.floor(cy - 22)); ty <= Math.min(N - 4, Math.ceil(cy + 88)); ty++) {
      for (let tx = Math.max(3, Math.floor(cx - 56)); tx <= Math.min(N - 4, Math.ceil(cx + 56)); tx++) {
        const dx = tx - cx, dy = ty - cy;
        const sx = Math.round(hw + dx * cosA + dy * sinA);
        const sy = Math.round(hh - dx * sinA + dy * cosA);
        if (sx >= 0 && sx < MW && sy >= 0 && sy < MH) {
          const c = spr[sy * MW + sx];
          if (c) out[ty * N + tx] = c;
        }
      }
    }
  }

  // Draw arching twisted cream wool cord connecting both mittens
  function drawCord(x0, y0, x1, y1, archY) {
    const steps = 110;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const omt = 1 - t;
      const cx = omt * omt * x0 + 2 * omt * t * 82 + t * t * x1;
      const cy = omt * omt * y0 + 2 * omt * t * archY + t * t * y1;
      const r = 3.2;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d > r + 1.0) continue;
          const px = Math.round(cx + dx), py = Math.round(cy + dy);
          if (px < 3 || py < 3 || px > N - 4 || py > N - 4) continue;
          if (d > r) {
            if (!out[py * N + px]) out[py * N + px] = INK_C;
          } else {
            const twist = Math.sin(s * 0.65 + dx * 0.8 + dy * 0.6) * 0.14;
            out[py * N + px] = pick(CORD, 0.56 - dy * 0.14 - dx * 0.06 + twist, px, py, 0.25);
          }
        }
      }
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const swing = Math.sin(ph) * 0.11;
    const bob = Math.round(Math.sin(ph * 2) * 1.4);

    // Twisted hanging cord behind the mittens
    drawCord(48 + swing * 24, 58 + bob, 116 + swing * 24, 58 + bob, -10 + bob * 1.5);

    // Draw both swinging mittens tilted softly inward toward each other
    blitRot(mitL, 50 + swing * 18, 60 + bob, 0.15 + swing);
    blitRot(mitR, 114 + swing * 18, 60 + bob, -0.15 - swing * 0.85);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_mittens_winter_hi;
},
function(){
const cloth_knit_cardigan_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(a, b, x) {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const WOOL = ["#533726", "#714d36", "#8f6548", "#ad7f5c", "#c69973", "#d8b18a", "#e7c7a3", "#f3dcc0", "#fcedd9"].map(hex);
  const INNER = ["#22140d", "#331e14", "#472b1c", "#5e3b27"].map(hex);
  const BTN = ["#2c150c", "#4c2514", "#703a20", "#9c5732", "#c87f4f", "#f0ba86"].map(hex);
  const INK_D = hex("#2a160e");
  const INK_M = hex("#4e2f1e");

  function pick(ramp, v, x, y, d = 0.48) {
    const idx = Math.floor(clamp(v, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(idx, 0, ramp.length - 1)];
  }
  // Cable-knit braided relief heightfield
  function cableTex(x, y) {
    const col = ((x - 82) % 16 + 16) % 16;
    const isBraid = col < 10;
    let h = 0;
    if (isBraid) {
      const u = col / 10; // 0..1 inside braid column
      const phase = y * 0.24;
      const strandA = Math.sin(phase) * 0.28 + 0.5;
      const strandB = Math.sin(phase + Math.PI) * 0.28 + 0.5;
      const overA = Math.cos(phase) > 0;
      const dA = Math.abs(u - strandA);
      const dB = Math.abs(u - strandB);
      const rA = dA < 0.26 ? Math.sqrt(1 - (dA / 0.26) ** 2) * 0.22 : -0.10;
      const rB = dB < 0.26 ? Math.sqrt(1 - (dB / 0.26) ** 2) * 0.22 : -0.10;
      h = overA ? Math.max(rA, rB - 0.08) : Math.max(rB, rA - 0.08);
    } else {
      // Ribbed valley / moss stitch divider
      const v = (col - 10) / 6;
      h = -0.12 + Math.sin(v * Math.PI) * 0.08 + Math.sin(y * 1.1 + col * 1.5) * 0.05;
    }
    const yarn = Math.sin(y * 1.25 + (x & 1) * 1.4) * 0.035 + (hash(x, y) - 0.5) * 0.055;
    return h + yarn;
  }

  const base = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N); // 1=body, 2=sleeve, 3=placket, 4=inner, 5=rib, 6=btn

  // Sleeves hugging cardigan sides
  for (let y = 30; y <= 136; y++) {
    const t = (y - 30) / 106;
    for (const side of [-1, 1]) {
      const mx0 = 42 - smooth(0, 0.36, t) * 26 + smooth(0.55, 1.0, t) * 6;
      const mx1 = 53 - smooth(0.1, 0.85, t) * 17;
      for (let mx = Math.floor(mx0); mx <= Math.ceil(mx1); mx++) {
        const x = side < 0 ? mx : (N - 1 - mx);
        const u = (mx - (mx0 + mx1) * 0.5) / Math.max(1, (mx1 - mx0) * 0.5);
        const cyl = Math.sqrt(Math.max(0, 1 - u * u * 0.8));
        const isCuff = y >= 122;
        const i = y * N + x;
        if (isCuff) {
          const rib = Math.sin(mx * 1.45) * 0.14;
          const l = 0.24 + cyl * 0.42 + (side < 0 ? 0.12 : -0.10) + rib - (y === 122 ? 0.18 : 0);
          base[i] = pick(WOOL, l, x, y, 0.38);
          tag[i] = 5;
        } else {
          const fold = Math.sin(t * 20 + u * 2.0) * 0.06;
          const l = 0.24 + cyl * 0.44 + (side < 0 ? 0.12 : -0.10) + fold + cableTex(x + 4, y) * 0.72 - t * 0.10;
          base[i] = pick(WOOL, l, x, y, 0.48);
          tag[i] = 2;
        }
      }
    }
  }

  // Main cardigan body panels
  for (let y = 24; y <= 142; y++) {
    const t = (y - 24) / 118;
    const hw = y < 44 ? (27 + smooth(24, 44, y) * 15) : (42 + smooth(0.65, 1.0, t) * 3);
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const nx = (x - 82) / hw;
      const i = y * N + x;
      const vHalf = y < 74 ? (24 * (1 - (y - 24) / 50)) : 0;

      // Dark inside neck hollow behind V-neck opening
      if (y >= 24 && y < 74 && Math.abs(x - 82) < vHalf - 6) {
        const depth = (y - 24) / 50;
        base[i] = pick(INNER, 0.28 + (1 - depth) * 0.36 - Math.abs(x - 82) * 0.01 + (hash(x, y) - 0.5) * 0.06, x, y, 0.3);
        tag[i] = 4;
        continue;
      }

      // Ribbed V-neck collar band + central button placket
      const distV = y < 74 ? Math.abs(x - 82) - (vHalf - 6) : Math.abs(x - 82);
      if (distV >= 0 && (y < 74 ? distV < 7.5 : Math.abs(x - 82) < 6.5)) {
        const rib = y < 74 ? Math.sin((distV * 0.9 + y * 0.7) * 1.4) * 0.11 : Math.sin(y * 1.25) * 0.09;
        const overlapLine = (y >= 74 && x === 82) ? -0.22 : 0;
        const cyl = 0.85 - Math.abs(nx) * 0.22;
        base[i] = pick(WOOL, 0.30 + cyl * 0.38 - nx * 0.12 + rib + overlapLine, x, y, 0.38);
        tag[i] = 3;
        continue;
      }

      // Ribbed bottom hem band
      if (y >= 131) {
        const rib = Math.sin((x - 82) * 1.15) * 0.14;
        const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.72));
        const l = 0.22 + cyl * 0.44 - nx * 0.14 + rib - (y === 131 ? 0.18 : 0);
        base[i] = pick(WOOL, l, x, y, 0.38);
        tag[i] = 5;
        continue;
      }

      // Front knitted panels with lush braided cables
      const cyl = Math.sqrt(Math.max(0, 1 - nx * nx * 0.72));
      const sideSeam = Math.abs(nx) > 0.89 ? -0.14 : 0;
      const placketSh = (y >= 74 && Math.abs(x - 82) < 9.5) ? -0.12 : 0;
      const l = 0.24 + cyl * 0.46 - nx * 0.15 + (1 - t) * 0.08 + cableTex(x, y) + sideSeam + placketSh;
      base[i] = pick(WOOL, l, x, y, 0.5);
      tag[i] = 1;
    }
  }

  // Four round glossy walnut/tortoiseshell buttons down the placket
  for (const by of [82, 97, 112, 127]) {
    const bx = 82;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d = dx * dx + dy * dy;
        if (d > 10) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d / 11));
        const i = (by + dy) * N + (bx + dx);
        base[i] = pick(BTN, 0.30 + nz * 0.52 - dx * 0.12 - dy * 0.12, bx + dx, by + dy, 0.25);
        tag[i] = 6;
      }
    }
    base[(by - 1) * N + bx - 1] = BTN[5];
    base[by * N + bx] = WOOL[7]; // thread dot
  }

  const spr = new Uint32Array(N * N);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      if (base[i]) { spr[i] = base[i]; continue; }
      const n1 = tag[i - 1], n2 = tag[i + 1], n3 = tag[i - N], n4 = tag[i + N];
      if (n1 || n2 || n3 || n4) {
        spr[i] = (n3 && !n4) || (n1 && !n2) ? INK_D : INK_M;
      }
    }
  }
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (!spr[i] && tag[i - N] && y > 136) spr[i] = INK_D;
    }
  }

  const P = 48;
  return function(frame = 0) {
    out.fill(0);
    const f = ((Math.floor(frame) % P) + P) % P;
    const ph = (f / P) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 1.1);

    for (let y = 18; y <= 148; y++) {
      const t = clamp((y - 34) / 110, 0, 1);
      const wave = Math.sin(ph - t * 2.1) * (t * t * 3.8 + t * 0.8);
      const dy = y + bob;
      if (dy < 3 || dy > N - 4) continue;
      for (let x = 12; x < 152; x++) {
        const c = spr[y * N + x];
        if (!c) continue;
        // Subtle open breeze flutter separating front hems slightly
        const hemFl = t > 0.55 ? (x < 82 ? -1 : 1) * Math.round((t - 0.55) * 3.8 * (0.5 + 0.5 * Math.sin(ph))) : 0;
        const tx = x + Math.round(wave) + hemFl;
        if (tx >= 3 && tx <= N - 4) out[dy * N + tx] = c;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cloth_knit_cardigan_hi;
}
]);
