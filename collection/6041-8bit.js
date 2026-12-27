window.pixelBatch("6041-8bit",[
function(){
const salt_flat_sunset_8bit = (() => {
  // 夕焼けの鏡面塩湖　12fps・48コマ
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
    const sky = ["#3a1a60", "#3a1a60", "#6a2478", "#6a2478", "#b23a6e", "#f06a55", "#ff9a52", "#ffd074"];
    const sea = ["#e07e48", "#c8554c", "#9e355a", "#9e355a", "#6c2562", "#431b58", "#431b58", "#24123f"];
    for (let i = 0; i < 8; i++) { R(2, 3 + i, 18, 1, sky[i]); R(2, 11 + i, 18, 1, sea[i]); }
    const d = (t >> 3) % 3 - 1;
    R(3 + d, 6, 5, 1, "#e8607a"); R(13 + d, 5, 5, 1, "#c8447c"); R(3 + d, 15, 5, 1, "#a83c60"); R(13 + d, 16, 5, 1, "#6c2562");
    R(9, 8, 4, 1, "#fff6c8"); R(8, 9, 6, 2, "#ffe490");
    R(2, 11, 18, 1, "#fff6e0");
    const w = t % 16 < 8 ? 0 : 1;
    R(8 + w, 12, 6 - w * 2, 1, "#ffd88a"); R(9 - w, 14, 4 + w * 2, 1, "#ffc070"); R(10, 16 + w, 2, 1, "#f4a860");
    D(3, 10, "#fbf2ff"); R(4, 9, 2, 2, "#fbf2ff"); D(6, 10, "#fbf2ff"); R(15, 10, 4, 1, "#fbf2ff"); R(17, 9, 1, 1, "#fbf2ff");
    R(4, 12, 2, 1, "#a878b0"); R(16, 12, 3, 1, "#a878b0");
    R(3 + ((t >> 2) % 6), 17, 2, 1, "#d890c8"); R(17 - ((t >> 2) % 6), 13, 2, 1, "#ffd8b0");
    R(3, 18, 4, 1, "#e8dcf0");
    D(4, 3, t % 24 < 12 ? "#ffffff" : "#8858a8"); D(17, 3, t % 24 < 12 ? "#8858a8" : "#ffffff");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return salt_flat_sunset_8bit;
},
function(){
const crumbling_sandstone_8bit = (() => {
  // 崩れ落ちる砂岩床　12fps・48コマ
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
    const t = frame % 48;
    const open = t >= 14 && t < 38 ? 1 : 0;
    const pal = { t: "#e0ae5c", h: "#f8d68a", f: "#8c5a28", s: "#bc843e", d: "#5c3818" };
    G([
      ".....htt..",
      "..htttttt.",
      "httttttttt",
      "fftttttdss",
      "ffffssdsss",
      "sfffssdsss",
      "ffffssdds.",
      "ff.fsssds.",
      "f...sds...",
      "....ss...."
    ], 2, 5, pal);
    G([
      ".htt....",
      "httttt..",
      "ttttttss",
      "dsssssss",
      "dsssss..",
      "dsss....",
      "dss....."
    ], 12 + open, 3 + open, pal);
    for (let i = 0; i < 4; i++) {
      const ph = (t + i * 12) % 48;
      if (ph >= 18) continue;
      const x = [15, 11, 8, 17][i] + (ph >> 3) * [1, 0, -1, 0][i];
      const y = Math.min(19, [12, 15, 15, 10][i] + ((ph * ph) >> 5));
      D(x, y, "#bc843e"); if (i % 2 === 0) D(x + 1, y, "#8c5a28");
    }
    D(13, 16 + (t % 24 >> 3), "#d8b878");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crumbling_sandstone_8bit;
},
function(){
const fisherman_sweater_8bit = (() => {
  // 縄編みアランセーター　12fps・32コマ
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
    const t = frame % 32;
    const sway = t % 32 < 16 ? 0 : 1;
    const rows = [
      "......rrrr......",
      "....wwrddrww....",
      "..wwwwwrrwwwww..",
      ".wwwwlwllwlwwww.",
      ".wwswlwwlwwlswww",
      "wwwswwlllwwlswww",
      "wws.wlwllwlw.sww",
      "wws.wwlwlwww.sww",
      "wws.wlwllwlw.sww",
      "wws.wwlllwww.sww",
      "wws.wlwllwlw.sww",
      "wws.wwlwlwww.sww",
      "rrr.wlwllwlw.rrr",
      "rsr.wwlllwww.rsr",
      "....rsrsrsrs....",
      "....rsrsrsrs...."
    ];
    const pal = { w: "#d6b880", l: "#fff0c8", s: "#9a7848", r: "#b48c58", d: "#5a3c24" };
    rows.forEach((row, j) => G([row], 3 + (j > 7 ? sway : 0), 3 + j, pal));
    for (let y = 8; y < 15; y++) D(3 + 6 + (y > 10 ? sway : 0), y, "#7a5830");
    D(19 - (t >> 2) % 3, 2, "#a8c8f0"); D(20 - (t >> 2) % 3, 2, "#a8c8f0");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fisherman_sweater_8bit;
},
function(){
const roasted_barley_latte_8bit = (() => {
  // 麦茶ラテのガラス杯　12fps・48コマ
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

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const sway = t % 48 < 24 ? 0 : 1;
    Q([5, 5, 17, 5, 15.4, 20, 6.6, 20], (x, y) => {
      if (x <= 6 || x >= 16 || y >= 19) return "#a8c4ec";
      if (y < 7) return "#dceaff";
      const edge = 13 + ((x + (t >> 3)) % 4 < 2 ? 0 : 1);
      if (y >= edge) return x > 12 ? "#e8d0ac" : "#fff8ea";
      return x > 12 ? "#96501a" : "#d0832c";
    });
    R(7, 7, 9, 1, "#f4b458");
    const bob = t % 24 < 12 ? 0 : 1;
    R(7, 8 + bob, 3, 3, "#ffd494"); D(7, 8 + bob, "#fff4dc");
    R(12, 10 - bob, 3, 2, "#ffd494"); D(12, 10 - bob, "#fff4dc");
    L(11, 13, 12, 6, 2, "#e85870"); L(12, 5, 13 + sway, 2, 2, "#ff6a80");
    R(5, 4, 12, 1, "#ffffff"); R(7, 11, 1, 6, "#ffffff");
    const g = (t >> 3) % 3;
    D([14, 8, 13][g], [15, 16, 9][g], "#ffffff");
    D(18, 9 + (t >> 3), "#a8d8ff");
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return roasted_barley_latte_8bit;
},
function(){
const pop_up_pirate_barrel_8bit = (() => {
  // 飛び出す黒ひげ樽　12fps・48コマ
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
    const t = frame % 48;
    const s = t >= 16 && t < 40 ? Math.sin(Math.PI * (t - 16) / 24) : 0;
    const off = t < 8 || t >= 46 ? 2 : t < 12 ? 1 : 0;
    R(6, 9, 10, 3, "#24100a");
    at(0, 2 - Math.round(8 * s), () => {
      G([
        "..tttt..",
        ".twttwt.",
        "tttttttt",
        ".ssssss.",
        ".sksskss",
        ".bbbbbb.",
        "..bbbb..",
        ".yyyyyy.",
        ".yywwyy."
      ], 7, 6, { t: "#1fa89a", w: "#ffffff", s: "#ffd0ac", k: "#251728", b: "#3a2a3c", y: "#e8a820" });
      if (s > 0.3) { R(5, 11, 1, 3, "#ffd0ac"); R(16, 11, 1, 3, "#ffd0ac"); D(6, 13, "#ffd0ac"); D(15, 13, "#ffd0ac"); }
    });
    G([
      "o..........o",
      "oooooooooooo",
      "iiiiiiiiiiii",
      "mmdoomdoomdm",
      "mmdookdooddd",
      "mmdoomdoomdd",
      "mmdkomdokmdd",
      "iiiiiiiiiiii",
      "ddmmmddmmddd"
    ], 5, 11, { o: "#e0a050", i: "#3c4058", m: "#b87430", d: "#7a421c", k: "#24100a" });
    const sw = (x, y, dir, c) => { D(x, y, "#dbe4f6"); D(x + dir, y - 1, "#ffd040"); D(x + dir, y, "#ffd040"); D(x + dir, y + 1, "#ffd040"); D(x + dir * 2, y, c); D(x + dir * 3, y, c); };
    sw(4, 15, -1, "#3b78e0"); sw(4, 18, -1, "#9050c0"); sw(17, 18, 1, "#4fae4a");
    sw(17 + Math.ceil(off / 2), 15 - off, 1, "#ff3a46");
    if (t >= 16 && t < 23) { D(3, 6, "#ffc020"); D(4, 7, "#ffc020"); D(18, 6, "#ffc020"); D(17, 7, "#ffc020"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pop_up_pirate_barrel_8bit;
},
function(){
const synchronized_diving_8bit = (() => {
  // 息の合う二人飛び込み　12fps・48コマ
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
    const t = frame % 48;
    const poses = {
      stand: [".cc..", ".hh..", ".sskk", ".ss..", ".ss..", ".kk..", ".kk.."],
      tuck: [".kkk.", "ssskk", "sssk.", "hhs..", "cc..."],
      side: [".......", "chsssk.", "chsssk.", "....kkk"],
      down: [".kk..", ".kk..", ".ss..", ".ss..", ".ss..", "khhk.", "kcck."]
    };
    let pose = "stand", y = 3;
    if (t >= 4 && t < 8) y = 4;
    else if (t >= 8 && t < 13) { pose = "tuck"; y = 2; }
    else if (t >= 13 && t < 18) { pose = "side"; y = 5; }
    else if (t >= 18 && t < 23) { pose = "tuck"; y = 7; }
    else if (t >= 23 && t < 30) { pose = "down"; y = 9; }
    else if (t >= 30 && t < 38) { pose = "down"; y = 10 + (t - 30); }
    else if (t >= 38 && t < 44) pose = null;
    R(2, 10, 18, 1, "#c4cee8"); R(2, 11, 18, 1, "#8893b6");
    if (pose) {
      const w = poses[pose][0].length;
      for (const [cx, c] of [[6, "#2c68e0"], [16, "#e0343c"]]) G(poses[pose], cx - (w >> 1), y, { h: "#f4bc94", s: c, k: "#d8905c", c: "#2a1a3c" });
    }
    R(2, 16, 18, 4, "#1f78bc"); R(2, 16, 18, 1, "#8fe0f4"); R(3, 20, 16, 1, "#1a5a9a");
    for (let i = 0; i < 4; i++) R(2 + (i * 5 + (t >> 2)) % 16, 17 + (i % 3), 2, 1, "#c8f4ff");
    if (t >= 33 && t < 45) {
      const k = (t - 33) >> 2;
      for (const cx of [6, 16]) {
        D(cx - 1 - k, 15 - (k < 2 ? k + 1 : 1), "#ffffff"); D(cx + 1 + k, 15 - (k < 2 ? k + 1 : 1), "#ffffff");
        R(cx - 1, 14 + k, 3, 2, "#e8fbff");
        if (k === 0) R(cx, 12, 1, 3, "#ffffff");
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return synchronized_diving_8bit;
},
function(){
const ceramic_wind_chime_8bit = (() => {
  // 陶器のしずく風鈴　12fps・36コマ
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
    const t = frame % 36;
    const sw = Math.round(Math.sin(t * Math.PI / 18));
    const late = Math.round(Math.sin(t * Math.PI / 18 - 1) * 2);
    D(11, 2, "#d8b878"); D(11, 3, "#a88858");
    G([
      "....bbbb....",
      "..bbllbbbb..",
      ".bllwbbbbbd.",
      ".blwbbbbbbd.",
      "bblbbbbbbbdd",
      "bbbbbbbbbbdd",
      "dddddddddddd"
    ], 5 + sw, 4, { b: "#3274c8", l: "#8ccaf2", w: "#ffffff", d: "#1d4690" });
    D(11 + sw, 11, "#e8d8b0"); R(10 + sw, 12, 2, 2, "#fff4d8");
    const p = ["#46a4e0", "#46a4e0", "#8ad0f8"];
    for (let j = 0; j < 6; j++) {
      const x = 9 + Math.round(sw + (late - sw) * j / 5);
      R(x, 14 + j, 4, 1, j % 3 === 1 ? "#e8f8ff" : p[j % 3]); D(x + 3, 14 + j, "#2a78b8");
    }
    const k = t % 18;
    if (k < 12) {
      const r = 8 + (k >> 2);
      D(11 - r, 7, "#5aa0e8"); D(11 - r, 8, "#5aa0e8"); D(11 - r + 1, 6, "#5aa0e8"); D(11 - r + 1, 9, "#5aa0e8");
      D(10 + r, 7, "#5aa0e8"); D(10 + r, 8, "#5aa0e8"); D(10 + r - 1, 6, "#5aa0e8"); D(10 + r - 1, 9, "#5aa0e8");
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_wind_chime_8bit;
},
function(){
const bamboo_xylophone_8bit = (() => {
  // 竹筒の打楽器トロントン　12fps・48コマ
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

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const idx = (t >> 3) % 6, k = t % 8;
    for (let i = 0; i < 6; i++) {
      const x = 2 + i * 3, h = 14 - i, y = 6 + (i >> 1) + (i === idx && k < 3 ? 1 : 0);
      R(x, y, 2, h, "#4a9a36"); R(x, y, 1, h, "#8cd04c"); R(x, y, 2, 1, "#e4f8a8"); D(x, y + (h >> 1) + 1, "#24561f"); D(x + 1, y + (h >> 1) + 1, "#24561f");
    }
    L(2, 9, 18, 11, 1, "#b86a34"); L(2, 17, 18, 15, 1, "#b86a34");
    const x = 2 + idx * 3, up = k < 3 ? 0 : k < 5 ? 2 : 3;
    const c = idx % 2 ? "#3b78e0" : "#e0404a";
    L(x + 1, 7 - up, x + 3, 3 - (up > 2 ? 1 : up), 1, "#e8b868");
    R(x, 7 - up, 2, 2, c); D(x, 7 - up, "#ffffff");
    const other = 2 + ((idx + 1) % 6) * 3;
    L(other + 1, 4, other - 1, 2, 1, "#c89848"); R(other, 4, 2, 2, idx % 2 ? "#e0404a" : "#3b78e0");
    D(x + (k >> 2), 19, "#ffd23c"); if (k < 5) { D(x - 1, 20 - (k >> 1), "#f0a020"); D(x + 2, 20 - (k >> 1), "#f0a020"); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bamboo_xylophone_8bit;
},
function(){
const mother_of_pearl_shell_8bit = (() => {
  // 真珠母貝の光沢片　12fps・48コマ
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

  return function(frame = 0) {
    out.fill(0);
    const t = frame % 48;
    const shell = [2.5, 12, 4, 6, 8, 3, 13, 2.5, 17.5, 5, 20, 10, 18.5, 15, 14, 18, 9, 20.5, 6, 19, 6, 16.5, 3, 15];
    const pearl = ["#ffc4e0", "#e8c8fa", "#bcd4ff", "#a8f0ee", "#d4fadc", "#fff0e4"];
    const deep = ["#c878a8", "#9a80c8", "#6c8cd0", "#58b0bc", "#80bc98", "#d0a890"];
    Q(shell, (x, y) => {
      const i = (Math.floor((x + y * 2) / 5) + 48 - (t >> 3)) % 6;
      const r = Math.hypot(x - 7, y - 19);
      if ((x - 11) * 0.5 + (y - 11) * 0.7 > 4.5) return deep[i];
      return Math.abs(r - 8) < 0.6 || Math.abs(r - 13) < 0.6 ? "#ffffff" : pearl[i];
    });
    L(4, 7, 8, 4, 1, "#fff8fc"); L(8, 4, 13, 3, 1, "#fff8fc"); R(7, 17, 2, 2, "#f6e4ee"); D(7, 17, "#ffffff");
    const g = (t >> 4) % 3, q = t % 16;
    if (q < 8) {
      const x = [8, 15, 12][g], y = [8, 9, 15][g];
      D(x, y, "#ffffff");
      if (q >= 2 && q < 6) { D(x - 1, y, "#ffffff"); D(x + 1, y, "#ffffff"); D(x, y - 1, "#ffffff"); D(x, y + 1, "#ffffff"); }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mother_of_pearl_shell_8bit;
},
function(){
const ceramic_garlic_keeper_8bit = (() => {
  // 穴あきニンニク保存壺　12fps・48コマ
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
    const t = frame % 48;
    const open = t < 10 ? 0 : t < 14 ? 1 : t < 38 ? 2 : t < 42 ? 1 : 0;
    R(6, 9, 10, 2, "#3a2418");
    if (open) {
      const bob = open === 2 && t % 8 < 4 ? 1 : 0;
      G([
        "...w...",
        "...w...",
        "..www..",
        ".wwlww.",
        "wwlwwlw",
        "wwlwwlw"
      ], 7, (open === 2 ? 4 : 6) - bob, { w: "#faf6fa", l: "#c8b8cc" });
    }
    G([
      "..hhhhhhhhhh..",
      ".cc........cc.",
      "cchhhhhhhhhhcc",
      "chcccccccccccs",
      "hccccccccccccs",
      "hcckccckcccccs"
    ], 4, 9, { c: "#f0dcb4", h: "#fffaf0", s: "#c4a87c", k: "#4a2e1c" });
    G([
      "hcccccccccccccs.",
      "ccccckccckccccss",
      "cccccccccccccsss",
      ".scccccccccccss.",
      "..ssssssssssss.."
    ], 3, 15, { c: "#f0dcb4", h: "#fffaf0", s: "#c4a87c", k: "#4a2e1c" });
    D(14, 14, "#4a2e1c");
    const lx = open === 2 ? 4 : open, ly = open === 2 ? -5 : -open * 2;
    G(["....kk....", "..oooooo..", "oooooooooo", "dddddddddd"], 6 + lx, 7 + ly, { k: "#9a5e2c", o: "#dca45c", d: "#8a5024" });
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_garlic_keeper_8bit;
}
]);
