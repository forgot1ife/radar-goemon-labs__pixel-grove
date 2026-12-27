window.pixelBatch("6031-8bit",[
function(){
const taiyaki_custard_8bit = (() => {
  // 焼きたての鯛焼き　12fps・32コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function G(rows, x, y, pal) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== ".") D(x + i, y + j, pal[ch]);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 32;
    const drip = t % 32 < 16 ? 0 : 1;
    for (let k = 0; k < 2; k++) {
      const ph = (t + k * 16) % 32;
      if (ph < 24) { const x = 6 + k * 6 + ((ph >> 3) % 2), y = 6 - (ph >> 3) * 2; D(x, y, "#ffffff"); D(x + 1, y + 1, "#c3cfe8"); }
    }
    G([
      ".....ddddd........",
      "...ddyyyyydd....dd",
      "..dyyOOOOOOOd..dOd",
      ".dOOOOOoOOoOOddOOd",
      ".dOwkOoOOoOOOOOod.",
      "dOOkkOOoOOoOOOOod.",
      "dddOOOOOOOOOOddOOd",
      ".dOOOOOOOOOOd..dOd",
      "..ddoooddooodd..dd",
      "....ddd..ddd......"
    ], 2, 7, { d: "#7a3d12", O: "#f5b640", y: "#ffdc7a", o: "#c87a1c", w: "#fff6c0", k: "#251728" });
    D(8, 15, "#ffd23a"); R(9, 16, 2, 1, "#ffd23a"); D(9, 15, "#fff3a0"); D(10, 17, "#ffd23a");
    if (drip) { D(10, 18, "#ffd23a"); D(9, 18, "#e8a820"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return taiyaki_custard_8bit;
},
function(){
const earlobe_sparkle_8bit = (() => {
  // 耳たぶのほてり　12fps・36コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function G(rows, x, y, pal) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== ".") D(x + i, y + j, pal[ch]);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 36;
    const heat = t < 5 || (t >= 9 && t < 14) ? 2 : t < 9 || (t >= 14 && t < 18) ? 1 : 0;
    const lobe = ["#f2b394", "#f08a7a", "#e8444a"][heat];
    G([
      "...hhhhhhh.....",
      ".hhhsssssss....",
      "hhsslllllsss...",
      "hhslsSSSSslss..",
      "h.slSsssssSls..",
      "h.ssSsDDDDsSs..",
      "..sSsDssSDsSs..",
      "..ssSDssSSsss..",
      "..sssSDDsSDs...",
      "..ssDDsssDs....",
      "...sSssssss....",
      "...sssssss.....",
      "....sLLLLs.....",
      "....LLLLLs.....",
      ".....LLLL......",
      "......LL......."
    ], 4, 3, { h: "#5a3628", s: "#f2b394", S: "#d48a70", D: "#a8604c", l: "#ffd3b4", L: lobe });
    D(10, 16, heat === 2 ? "#ffa096" : "#ffd3b4");
    if (heat === 2) { D(5, 17, "#ff5258"); D(4, 18, "#ff5258"); D(15, 17, "#ff5258"); D(16, 18, "#ff5258"); D(16, 15, "#ff5258"); }
    if (heat === 1) { D(6, 17, "#ff8a7c"); D(14, 17, "#ff8a7c"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return earlobe_sparkle_8bit;
},
function(){
const bone_saw_medical_8bit = (() => {
  // 医療用骨のこぎり　12fps・24コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function G(rows, x, y, pal) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== ".") D(x + i, y + j, pal[ch]);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 24;
    const o = [0, 1, 0, -1][(t >> 1) % 4];
    for (let i = 0; i < 11; i++) {
      const x = 8 + i + o, y = 12 - i - o;
      D(x, y, "#ffffff"); D(x + 1, y, "#c4cee8"); D(x + 1, y + 1, "#8a96b8");
      if (i % 2 === 0) D(x + 2, y + 1, "#4a5270");
    }
    if ((t % 12) < 6) { const i = (t % 6) + 3; D(8 + i + o, 12 - i - o, "#8fd0ff"); }
    G([
      "...kmm..",
      "..kmlmm.",
      ".kmlmmmk",
      "kml..mmk",
      "kmm..mk.",
      "kmmmmmk.",
      ".kmmmk..",
      "..kkk..."
    ], 2, 11, { k: "#4a5270", m: "#9aa4c4", l: "#e4ecff" });
    if (t % 12 < 3) { D(18, 8, "#8fd0ff"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bone_saw_medical_8bit;
},
function(){
const electric_can_opener_8bit = (() => {
  // 卓上の電動缶切り　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const spin = t < 30 ? (t >> 1) % 4 : 0;
    const up = t < 30 ? 0 : t < 33 ? 2 : t < 44 ? 4 : 0;
    R(12, 3, 6, 15, "#e8edfb"); R(13, 3, 3, 15, "#ffffff"); R(17, 4, 1, 13, "#9aa3c0");
    R(8, 18, 12, 2, "#9aa3c0"); R(8, 18, 12, 1, "#cfd6ea");
    R(14, 8, 3, 4, "#d8404a"); D(14, t < 30 && t % 4 < 2 ? 9 : 8, "#ff9a9a");
    R(13, 15, 4, 1, "#8893b6");
    R(8, 3, 4, 1, "#9aa3c0"); R(3, 3, 7, 2, "#d8404a"); R(4, 3, 4, 1, "#ff8a8a");
    R(3, 11, 8, 7, "#c4cee8"); R(3, 11, 1, 7, "#8a96b8"); R(10, 11, 1, 7, "#8a96b8");
    for (let x = 3; x < 11; x++) R(x, 13, 1, 4, (x + spin) % 4 < 2 ? "#e8503c" : "#fff0c0");
    R(3, 10, 8, 1, up ? "#4a5270" : "#dbe4f6");
    R(3, 9 - up, 8, 1, "#ffffff"); R(4, 9 - up, 6, 1, up ? "#dbe4f6" : "#ffffff"); D(6, 9 - up, "#8a96b8"); D(7, 9 - up, "#8a96b8");
    R(10, 8, 3, 2, "#737e9e"); D(11, 10, t < 30 && t % 2 ? "#ffffff" : "#4a5270");
    if (t >= 33 && t < 39) { D(2, 7, "#ffb020"); D(11, 6, "#ffb020"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_can_opener_8bit;
},
function(){
const chinese_checkers_8bit = (() => {
  // 星形の六角盤ゲーム　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    Q([11, 1.5, 19, 15.2, 3, 15.2], "#d49850");
    Q([3, 6, 19.2, 6, 11, 20], "#d49850");
    Q([11, 6, 15, 8, 15, 13, 11, 16, 7, 13, 7, 8], "#e8b468");
    for (let y = 7; y < 15; y += 3) for (let x = 8; x < 15; x += 3) D(x, y, "#8a5424");
    const m = (x, y, c, l) => { R(x, y, 2, 2, c); D(x, y, l); };
    m(10, 3, "#ffc820", "#fff6a0"); m(15, 6, "#3a9a3a", "#b6ec7a"); m(15, 13, "#d8d4ec", "#ffffff");
    m(5, 13, "#3468e0", "#a8d0ff"); m(5, 6, "#8848c0", "#e0b0ff"); m(10, 17, "#e0404a", "#ffa0a0");
    m(9, 11, "#3468e0", "#a8d0ff"); m(9, 8, "#3a9a3a", "#b6ec7a");
    let x = 10, y = 14;
    const hop = (a, b, c, d, u, h) => { x = Math.round(a + (c - a) * u); y = Math.round(b + (d - b) * u - Math.sin(Math.PI * u) * h); };
    if (t >= 6 && t < 16) hop(10, 14, 7, 9, (t - 6) / 10, 4);
    else if (t >= 16 && t < 20) { x = 7; y = 9; }
    else if (t >= 20 && t < 30) hop(7, 9, 10, 5, (t - 20) / 10, 4);
    else if (t >= 30 && t < 36) { x = 10; y = 5; }
    else if (t >= 36 && t < 46) hop(10, 5, 10, 14, (t - 36) / 10, 3);
    R(x - 1, y, 4, 2, "#8c2028"); R(x, y - 1, 2, 4, "#8c2028"); R(x, y, 2, 2, "#ff4a54"); D(x, y, "#ffd0d0");
    if (t < 6 && t % 2 === 0) { D(x - 2, y - 2, "#ffffff"); D(x + 3, y - 2, "#ffffff"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return chinese_checkers_8bit;
},
function(){
const brass_ruler_8bit = (() => {
  // 真鍮の三角定規セット　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function at(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx); oy += Math.round(dy);
    fn();
    ox = a; oy = b;
  }
  function Q(p, c) {
    let lo = 1e9, hi = -1e9;
    for (let i = 1; i < p.length; i += 2) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); }
    for (let y = Math.ceil(lo); y <= Math.floor(hi); y++) {
      const xs = [];
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
        const ax = p[j], ay = p[j + 1], bx = p[i], by = p[i + 1];
        if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) D(x, y, c);
      }
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function inP(p, x, y) {
    let ins = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      if ((p[i + 1] > y) !== (p[j + 1] > y) && x < (p[j] - p[i]) * (y - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) ins = !ins;
    }
    return ins;
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const slide = t % 48 < 12 ? 0 : t % 48 < 18 ? 1 : t % 48 < 30 ? 1 : t % 48 < 36 ? 0 : t % 48 < 42 ? -1 : -1;
    const s = 6 + (t % 24) * 1.5;
    const h1 = [4, 9, 4, 16, 11.5, 16];
    Q([2, 3, 16, 19, 2, 19], (x, y) => {
      if (inP(h1, x, y)) return null;
      const d = x + y - s * 1.2;
      return d >= 0 && d < 2 ? "#ffffff" : (x < 4 ? "#ffdc74" : "#e5b545");
    });
    for (let x = 4; x < 14; x += 2) D(x, 18, "#8a5a18");
    for (let y = 7; y < 17; y += 3) D(2, y, "#8a5a18");
    at(slide, 0, () => {
      const h2 = [13.5, 17, 16.5, 17, 16.5, 12];
      Q([19, 5, 19, 20, 9, 20], (x, y) => {
        if (inP(h2, x, y)) return null;
        const d = x + y - s * 1.2 - 6;
        return d >= 0 && d < 2 ? "#ffffff" : (x > 17 ? "#a87824" : "#c89630");
      });
      for (let x = 11; x < 19; x += 2) D(x, 19, "#6a4010");
      L(18, 8, 11, 18, 1, "#fff2b0");
    });
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_ruler_8bit;
},
function(){
const shoe_bench_8bit = (() => {
  // 靴収納ベンチ　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function RR(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r)), dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + r * 0.8) D(x + i, y + j, c);
      }
    }
  }
  function G(rows, x, y, pal) {
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i];
        if (ch !== ".") D(x + i, y + j, pal[ch]);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const sink = t >= 14 && t < 30 ? 1 : 0;
    R(5, 10, 12, 9, "#4a2818");
    R(2, 9, 3, 11, "#b8733a"); R(17, 9, 3, 11, "#8a4c24");
    R(2, 8, 18, 2, "#dc9c54");
    R(5, 13, 12, 1, "#dc9c54"); R(5, 18, 12, 1, "#dc9c54");
    const shoe = (x, y, c, l) => G(["cl...", "ccll.", "cccccc", "wwwwww"], x, y - 1, { c, l, w: "#fff4e4" });
    shoe(5, 10, "#d0303c", "#ff8a7c"); shoe(11, 10, "#d0303c", "#ff8a7c");
    shoe(5, 15, "#2a58d0", "#8ab4ff"); shoe(11, 15, "#2a58d0", "#8ab4ff");
    RR(2, 3 + sink, 18, 5 - sink, 2, "#4fc0a8");
    R(4, 3 + sink, 14, 1, "#9ae8d0"); R(3, 7, 16, 1, "#2e8c82");
    D(7, 5, "#1e5a58"); D(11, 5, "#1e5a58"); D(15, 5, "#1e5a58");
    if (sink && t < 22) { D(2, 1, "#8893b6"); D(19, 1, "#8893b6"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return shoe_bench_8bit;
},
function(){
const wilson_cloud_chamber_8bit = (() => {
  // 卓上の霧箱観察盤　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      const v = (y - cy) / ry, w = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - w - 0.2); x <= Math.floor(cx + w + 0.2); x++) D(x, y, c);
    }
  }
  function L(ax, ay, bx, by, w, c) {
    const dx = bx - ax, dy = by - ay;
    if (w <= 1) {
      const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
      for (let i = 0; i <= n; i++) D(ax + dx * i / n, ay + dy * i / n, c);
      return;
    }
    const r = w / 2, l = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.ceil(Math.max(ay, by) + r); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.ceil(Math.max(ax, bx) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l));
        const ex = x - ax - dx * t, ey = y - ay - dy * t;
        if (ex * ex + ey * ey <= r * r) D(x, y, c);
      }
    }
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function arc(cx, cy, rx, ry, a0, a1, w, c) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) / 3));
    let px = cx + Math.cos(a0) * rx, py = cy + Math.sin(a0) * ry;
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      L(px, py, x, y, w, c);
      px = x; py = y;
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    E(11, 15, 9.4, 4.5, "#4e5678");
    R(2, 12, 19, 3, "#7a84a8"); R(2, 12, 3, 3, "#b0bad8"); R(17, 12, 4, 3, "#4e5678");
    E(11, 12, 9.4, 4.5, "#b0bad8");
    E(11, 12, 7.6, 3.3, "#141424");
    const k = (t >> 3) % 3;
    for (const [x, y] of [[6, 11], [9, 13], [13, 10], [15, 13], [11, 12]]) {
      const xx = x + [0, 1, 0][(k + x) % 3];
      D(xx, y, "#8a8eae"); D(xx + 1, y, "#565a7a");
    }
    const track = (a, b, c, d, from, to) => { if (t >= from && t < to) L(a, b, t < from + 3 ? (a + c) >> 1 : c, t < from + 3 ? (b + d) >> 1 : d, 1, t < to - 3 ? "#ffffff" : "#a8b0d0"); };
    track(5, 11, 13, 14, 2, 16);
    track(17, 10, 9, 13, 14, 28);
    track(6, 14, 15, 10, 26, 40);
    track(12, 15, 10, 10, 38, 48);
    arc(11, 7, 8, 3.5, Math.PI, Math.PI * 2, 1, "#bcd8f8");
    D(3, 8, "#bcd8f8"); D(3, 9, "#bcd8f8"); D(19, 8, "#bcd8f8"); D(19, 9, "#bcd8f8"); D(7, 4, "#ffffff"); D(8, 4, "#ffffff");
    R(10, 17, 2, 2, t % 12 < 6 ? "#5cff8a" : "#1f7a48");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wilson_cloud_chamber_8bit;
},
function(){
const oscilloscope_mini_8bit = (() => {
  // 携帯ミニオシロスコープ　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }
  function RR(x, y, w, h, r, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = Math.max(r - i, 0, i - (w - 1 - r)), dy = Math.max(r - j, 0, j - (h - 1 - r));
        if (dx * dx + dy * dy <= r * r + r * 0.8) D(x + i, y + j, c);
      }
    }
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    R(7, 2, 8, 1, "#6e769a"); D(6, 3, "#6e769a"); D(15, 3, "#6e769a");
    RR(2, 4, 18, 15, 2, "#4a5170");
    R(4, 19, 3, 1, "#31364a"); R(15, 19, 3, 1, "#31364a");
    R(3, 5, 12, 11, "#10121c");
    R(4, 6, 10, 9, "#0b2a1c");
    for (let x = 5; x < 14; x += 3) for (let y = 8; y < 14; y += 3) D(x, y, "#1e5a3a");
    const m = t >= 20 && t < 44 ? 1 : 0;
    let prev = null;
    for (let x = 4; x < 14; x++) {
      const y = Math.round(10 + 3.2 * Math.sin((x - 4) * Math.PI * 2 / (m ? 4.5 : 9) - t * Math.PI / 6));
      if (prev !== null && Math.abs(y - prev) > 1) for (let q = Math.min(y, prev) + 1; q < Math.max(y, prev); q++) D(x, q, "#2fbf6a");
      D(x, y, "#62ff94");
      prev = y;
    }
    R(16, 6, 3, 3, "#dbe4f6"); D(m ? 18 : 16, 6, "#e0503c"); D(17, 7, "#e0503c");
    R(16, 11, 3, 3, "#aab5d0"); D(17, 11, "#e0503c"); D(17, 12, "#e0503c");
    D(4, 17, "#ff6a5a"); D(7, 17, "#ffd23c"); R(10, 17, 4, 1, "#10121c"); D(17, 17, t % 8 < 4 ? "#62ff94" : "#1e5a3a");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return oscilloscope_mini_8bit;
},
function(){
const parcel_locker_8bit = (() => {
  // 街角の宅配ロッカー　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const seen = {};
  let tgt = out, ox = 0, oy = 0, bx0 = S, by0 = S, bx1 = 0, by1 = 0;
  function col(h) {
    let v = seen[h];
    if (v === undefined) {
      const n = parseInt(h.slice(1), 16);
      v = seen[h] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    }
    return v;
  }
  function D(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    const X = x + ox, Y = y + oy;
    if (X < 1 || Y < 1 || X > S - 2 || Y > S - 2) return;
    if (typeof c === "function") c = c(x, y);
    if (!c) return;
    tgt[Y * S + X] = col(c);
    if (X < bx0) bx0 = X;
    if (X > bx1) bx1 = X;
    if (Y < by0) by0 = Y;
    if (Y > by1) by1 = Y;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D(x + i, y + j, c);
  }

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const open = t < 10 ? 0 : t < 14 ? 1 : t < 40 ? 2 : t < 44 ? 1 : 0;
    R(2, 2, 18, 3, "#b4e6fa"); R(2, 4, 18, 1, "#3c86b8");
    R(3, 5, 16, 14, "#2a4a70");
    R(4, 19, 14, 1, "#4a5270");
    const door = (x, y, w, h, c) => { R(x, y, w, h, c); D(x + w - 2, y + (h >> 1), "#4a5270"); };
    door(4, 6, 4, 6, "#72c0e4"); door(4, 13, 4, 5, "#eaf0fc");
    door(9, 6, 4, 3, "#eaf0fc"); door(9, 15, 4, 3, "#72c0e4");
    door(14, 6, 4, 3, "#72c0e4"); door(14, 10, 4, 8, "#eaf0fc");
    if (!open) door(9, 10, 4, 4, "#eaf0fc");
    else {
      R(9, 10, 4, 4, "#10121c");
      R(10, 11, 3, 3, "#b87a3c"); D(11, 11, "#f0d490"); D(11, 12, "#f0d490"); D(10, 11, "#dca45c");
      if (open === 1) R(9, 10, 2, 4, "#eaf0fc");
      else { R(7, 9, 2, 6, "#eaf0fc"); R(8, 9, 1, 6, "#a8b4d0"); }
    }
    D(10, 3, "#ffd23c"); D(11, 3, open ? "#22a85a" : (t % 8 < 4 ? "#e8a820" : "#8a6a1c"));
    if (t >= 10 && t < 16) { D(13, 9, "#fff6a0"); D(13, 14, "#fff6a0"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return parcel_locker_8bit;
}
]);
