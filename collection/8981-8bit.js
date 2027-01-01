window.pixelBatch("8981-8bit",[
function(){
const furn_round_stool_8bit = (() => {
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#ffebb0", t: "#f5cc78", T: "#d99342", R: "#ad652a",
    r: "#7a401e", d: "#592b17", B: "#ffea78", b: "#d1982a"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const backLegs = [
    "...dd.....dd...",
    "...dd.....dd...",
    "...dr.....dr...",
    "...dd.....dd..."
  ];
  const frontLegs = [
    "..RR.......RR..",
    "..Rr.......Rr..",
    ".RRr.......rRR.",
    ".RrR.......RrR.",
    "RRr.........rRR",
    "RRr.........rRR",
    "Rr...........rR",
    "dd...........dd"
  ];
  const seat = [
    "....LLLLLLtttt....",
    "..LLLLtttttTTTTT..",
    ".LLttttttTTTTTTTt.",
    "LLttttTTTTTTTttTTR",
    "rTTtTTTTTTTTTTTTTr",
    "RBTTRRRRRRRRRRRTBR",
    ".rRRRRRRRRRRRRRRr.",
    "..rrrRRRRRRRRrrr.."
  ];
  const seatTiltL = [
    "...LLLLLLtttt.....",
    ".LLLLtttttTTTTT...",
    "LLttttttTTTTTTTt..",
    "LLtttTTTTTTTttTTR.",
    "rTTtTTTTTTTTTTTTTr",
    "RBTTRRRRRRRRRRRTBR",
    ".rRRRRRRRRRRRRRRr.",
    "..rrrRRRRRRRRrrr.."
  ];
  const seatTiltR = [
    ".....LLLLLLtttt...",
    "...LLLLtttttTTTTT.",
    "..LLttttttTTTTTTTt",
    ".LLtttTTTTTTTttTTR",
    "rTTtTTTTTTTTTTTTTr",
    "RBTTRRRRRRRRRRRTBR",
    ".rRRRRRRRRRRRRRRr.",
    "..rrrRRRRRRRRrrr.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const bounce = [0, 0, -1, -1, 0, 0, -1, 0, 0, 0, 0, 0, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0][f];
    const tilt = (f >= 2 && f <= 3) ? -1 : (f >= 13 && f <= 14) ? 1 : 0;
    buf = new Array(S * S).fill("");

    layer(() => paint(backLegs, 4, 15));
    layer(() => {
      put(6, 15, P.R); put(7, 15, P.r); put(16, 15, P.R); put(17, 15, P.r);
      paint(["rrrrrrrrrrr", "TTTTTTTTTTT"], 6, 16);
      put(6, 16, P.d); put(17, 16, P.d);
      paint(frontLegs, 4, 13);
    });
    layer(() => {
      const s = tilt < 0 ? seatTiltL : tilt > 0 ? seatTiltR : seat;
      paint(s, 3, 4 + bounce);
      if (bounce < 0) put(19, 3, P.B);
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return furn_round_stool_8bit;
},
function(){
const furn_coat_rack_8bit = (() => {
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#f0be7a", w: "#cc8644", W: "#9c5628", d: "#693518",
    G: "#fff09c", g: "#e0ac34",
    h: "#ff9a85", H: "#e04642", M: "#9e1c2e",
    s: "#80c2ff", S: "#3a78cc", N: "#214482", C: "#eef6ff"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const baseLegs = [
    "....wW....",
    "...wWWw...",
    "..WW..WW..",
    ".wWd..dWw.",
    "WWd....dWW",
    "dd......dd"
  ];
  const hooks = [
    "G........g",
    "wW......Ww",
    ".wW....Ww.",
    "..wW..Ww.."
  ];
  const pole = [
    "wW", "wW", "wW", "Lw", "wW", "wW", "wW", "wW",
    "Lw", "wW", "wW", "wW", "wW", "wW", "WW"
  ];
  const hat = [
    "...hhhHH...",
    "..hhHHHMM..",
    ".hHHHHHMMM.",
    "MMHHHHHMMMm"
  ];
  const scarfTop = [
    ".ssCSSss.",
    "SSCCSSCNN",
    ".SSNNSNN."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const sway1 = Math.round(Math.sin(ph) * 1.15);
    const sway2 = Math.round(Math.sin(ph - 0.85) * 1.45);
    const hatBob = Math.sin(ph) > 0.72 ? 1 : 0;
    buf = new Array(S * S).fill("");

    layer(() => paint(baseLegs, 7, 16));
    layer(() => paint(hooks, 7, 5));
    layer(() => {
      paint(pole, 11, 4);
      put(11, 3, P.L); put(12, 3, P.w);
      put(10, 12, P.w); put(13, 12, P.W);
      put(10, 17, P.w); put(13, 17, P.W);
    });
    layer(() => {
      paint(hat, 3, 3 + hatBob);
      put(13, 6 + hatBob, P.M);
      if (f >= 18 && f <= 26) put(16, 4, P.G);
    });
    layer(() => {
      paint(scarfTop, 8, 8);
      for (let j = 0; j < 6; j++) {
        const dx = j < 2 ? 0 : j < 4 ? sway1 : sway2;
        const c1 = j % 2 === 1 ? P.C : P.s;
        const c2 = j % 2 === 1 ? P.C : P.S;
        put(13 + dx, 11 + j, c1);
        put(14 + dx, 11 + j, c2);
        if (j === 5) { put(13 + dx, 16, P.N); put(14 + dx, 16, P.S); }
      }
      for (let j = 0; j < 4; j++) {
        const dx = j < 2 ? 0 : sway1;
        put(10 + dx, 11 + j, j === 2 ? P.C : P.S);
        put(11 + dx, 11 + j, j === 2 ? P.s : P.N);
      }
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return furn_coat_rack_8bit;
},
function(){
const app_electric_steamer_8bit = (() => {
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", w: "#dde7f2", a: "#a8bacf", d: "#5a6c85",
    t: "#72e3d4", T: "#2fa397",
    G: "#e6f7ff", g: "#b5e1f5", b: "#7ebad9",
    v: "#69c45f", V: "#3e8f42", c: "#f79b45", C: "#c96624",
    m: "#fff0cc", M: "#e0be84", o: "#ff8c38", y: "#ffe078",
    s: "#eef8ff", S: "#c2dff5", e: "#99bddb"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const baseBody = [
    ".ttTTTTTTTTTTTt.",
    "WWwwwwwwwwwwwwwa",
    "Wwwwwaaddaawwwoa",
    "WwwwwadWWdawwwwa",
    "waaaaaddddaaaaad"
  ];
  const tierTop = [
    "GGggggggggggggbb",
    "GWgmmmmgcccggbGb",
    "GWgMMmmgcCCggbGb",
    "bbbbbbbbbbbbbbbb"
  ];
  const tierBot = [
    "GGggggggggggggbb",
    "GWgvvvgmmmmggbGb",
    "GWgVVVgMMmmggbGb",
    "bbbbbbbbbbbbbbbb"
  ];
  const lid = [
    "......WW......",
    "...GGWWggbb...",
    ".GGggwwwwggbb."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    buf = new Array(S * S).fill("");

    layer(() => {
      put(3, 11, P.w); put(20, 11, P.a);
      put(3, 15, P.w); put(20, 15, P.a);
      paint(baseBody, 4, 17);
      put(5, 21, P.d); put(18, 21, P.d);
      if (f % 24 < 12) put(18, 19, P.y);
      else put(18, 19, P.o);

      paint(tierBot, 4, 13);
      paint(tierTop, 4, 9);

      for (let i = 0; i < 2; i++) {
        const t = ((f / N) * 2 + i * 0.5) % 1;
        const wy = Math.round(15 - t * 5);
        const wx = Math.round(9 + i * 5 + Math.sin(ph * 2 + i * 3));
        put(wx, wy, P.W);
        put(wx + 1, wy, P.s);
      }
      paint(lid, 5, 6);
    });

    for (let i = 0; i < 3; i++) {
      const life = ((f / N) * 2 + i / 3) % 1;
      const sy = Math.round(6 - life * 3.5);
      const sx = Math.round(8 + i * 4 + Math.sin(ph * 2 + i * 2) * 0.9);
      if (sy >= 3) {
        put(sx, sy, P.W);
        put(sx + 1, sy, P.e);
        if (life < 0.72) put(sx, sy - 1, P.S);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return app_electric_steamer_8bit;
},
function(){
const app_panel_heater_8bit = (() => {
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", w: "#dce6f2", a: "#a8b9cf", s: "#75859c", d: "#4a566b",
    h: "#ffea8a", H: "#ffa929", O: "#e85d1a", D: "#69281e", e: "#b84316"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const body = [
    "WWWWWWWWWWWWWWs.",
    "Wwwwwwwwwwwwwaas",
    "WwDDDDDDDDDDwads",
    "Wwwwwwwwwwwwwaas",
    "WwDDDDDDDDDDwads",
    "Wwwwwwwwwwwwwaas",
    "WwDDDDDDDDDDwads",
    "WwwwwwwwwwwwwaOs",
    "waaaaaaaaaaaadds"
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const glow = Math.sin(ph * 2);
    buf = new Array(S * S).fill("");

    for (let i = 0; i < 3; i++) {
      const bx = 7 + i * 4;
      for (let k = 0; k < 5; k++) {
        const wy = 8 - k;
        const wx = bx + Math.round(Math.sin(k * 1.15 - ph * 2 + i * 1.8) * 0.9);
        const col = k < 2 ? P.O : k < 4 ? P.H : P.h;
        put(wx, wy, col);
        if (k < 3) put(wx + 1, wy, P.h);
      }
    }

    layer(() => {
      put(6, 19, P.a); put(5, 20, P.s); put(6, 20, P.d); put(7, 20, P.s);
      put(15, 19, P.a); put(14, 20, P.s); put(15, 20, P.d); put(16, 20, P.s);
      paint(body, 4, 10);
      const slitCol = glow > 0.35 ? P.h : glow > -0.35 ? P.H : P.O;
      for (let x = 6; x <= 14; x++) {
        put(x, 12, (x + Math.floor(f / 6)) % 3 === 0 ? slitCol : P.O);
        put(x, 14, (x + Math.floor(f / 6) + 1) % 3 === 0 ? slitCol : P.O);
        put(x, 16, (x + Math.floor(f / 6) + 2) % 3 === 0 ? slitCol : P.e);
      }
      put(17, 17, glow > 0 ? P.h : P.H);
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return app_panel_heater_8bit;
},
function(){
const app_fridge_two_door_8bit = (() => {
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", w: "#e2edf7", b: "#bfd3e6", a: "#91aac4", s: "#617894", d: "#36465c",
    r: "#eb4250", R: "#ffb0b0", y: "#f7c22a", Y: "#fff299",
    c: "#5ac4ff", C: "#2d7ac4"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const fridge = [
    ".WWWWWWWWWbb..",
    "WWwwwwwwwwbbs.",
    "WwRrwwwwwbbds.",
    "WwrwwwYwbbdds.",
    "Wwwwwwywbbaas.",
    "Wbbbbbbbbbaas.",
    "dddddddddddas.",
    "WWwwwwwwwwbbs.",
    "Wwwwwwwwwbbds.",
    "Wwwwwwwwwbbds.",
    "Wwwwwwwwwbbds.",
    "Wwwwwwwwwbbas.",
    "Wbbbbbbbbbaas.",
    "Wbbbbbbbbbabs.",
    "Waaaaaaaaaaas.",
    ".aaaaaaaaaas..",
    "..dd....dd.d.."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(fridge, 6, 4);
      const sw = f * 1.15 - 6;
      for (let y = 5; y <= 18; y++) {
        if (y === 10) continue;
        const sx = Math.round(7 + sw - (y - 5) * 0.65);
        if (sx >= 7 && sx <= 15) put(sx, y, P.W);
      }
      put(15, 7, P.d); put(15, 8, P.d);
      put(15, 13, P.d); put(15, 14, P.d); put(15, 15, P.d);
      put(8, 6, P.r); put(9, 6, P.r); put(8, 7, P.r); put(9, 7, P.R);
      put(12, 7, P.Y); put(12, 8, P.y); put(11, 7, P.y);
    });

    const sp = f % 18;
    if (sp < 12) {
      put(4, 7, P.W);
      if (sp >= 1 && sp <= 10) {
        put(3, 7, P.c); put(5, 7, P.c);
        put(4, 6, P.c); put(4, 8, P.c);
      }
      if (sp >= 4 && sp <= 7) {
        put(2, 7, P.C); put(4, 5, P.C); put(4, 9, P.C);
      }
    } else {
      put(4, 15, P.W);
      if (sp >= 13 && sp <= 17) {
        put(3, 15, P.c); put(5, 15, P.c);
        put(4, 14, P.c); put(4, 16, P.c);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return app_fridge_two_door_8bit;
},
function(){
const app_washing_machine_8bit = (() => {
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", w: "#dde7f2", a: "#a8bad0", s: "#6e8099", d: "#3f4c63",
    t: "#56d4c2", T: "#2b9487",
    u: "#1f5a94", U: "#3c94cf", b: "#8ad4fa",
    r: "#eb4c4c", y: "#fad13c", m: "#45c998"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const machine = [
    ".WWWWWWWWWWWws.",
    "WWaaaawwdwtTtws",
    "Wwwwwwwwdwwttws",
    "dddddddddddddds",
    "Wwwwwwwwwwaawds",
    "Wwwwwwwwwwaawds",
    "Wwwwwwwwwwaawds",
    "Wwwwwwwwwwaawds",
    "Wwwwwwwwwwaawds",
    "Wwwwwwwwwwaawds",
    "Wwwwwwwwwwaawds",
    "Wwwwwwwwwwaawds",
    "Wwwwwwwwwwaawds",
    "Waaaaaaaaaaaads",
    ".dd.......dd.d."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 4;
    const bounce = (f % 9 === 0) ? -1 : 0;
    const ox = 4, oy = 5 + bounce;
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(machine, ox, oy);
      put(ox + 10, oy + 1, (f % 12 < 6) ? P.W : P.t);
      put(ox + 11, oy + 1, (f % 12 < 6) ? P.T : P.y);

      const cx = ox + 6, cy = oy + 8;
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const r2 = dx * dx + dy * dy;
          if (r2 > 18) continue;
          if (r2 >= 12) {
            put(cx + dx, cy + dy, (dx + dy < 0) ? P.a : P.d);
          } else {
            put(cx + dx, cy + dy, dy > 0 ? P.u : P.U);
          }
        }
      }
      const blobs = [
        [0.0, P.r], [1.9, P.y], [3.6, P.m], [5.0, P.W]
      ];
      for (const [ang, col] of blobs) {
        const bx = Math.round(cx + Math.cos(ph + ang) * 2.0);
        const by = Math.round(cy + Math.sin(ph + ang) * 2.0);
        put(bx, by, col);
        put(bx + (Math.cos(ph + ang) > 0 ? -1 : 1), by, col === P.W ? P.b : col);
      }
      put(cx - 2, cy - 2, P.W);
      put(cx + 1, cy - 2, P.b);
    });

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return app_washing_machine_8bit;
},
function(){
const app_humidifier_mist_8bit = (() => {
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    W: "#ffffff", w: "#dce7f2", a: "#a8bacf", s: "#75879e", d: "#4a5a73",
    l: "#b8eeff", L: "#4cb8ff", B: "#1d66d4",
    m: "#eef8ff", M: "#b8dcf7", e: "#7caad1"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const body = [
    "....dd....",
    "...WWwa...",
    "..WWwwaa..",
    ".WWwwwwaa.",
    ".Wwwwwwwa.",
    "WWwwwwwwaa",
    "Wwwwwwwwwa",
    "BLllllllLB",
    "Wwwwwwwwwa",
    "waaaaaaaas",
    ".ssaaaass."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const pulse = Math.sin(ph * 2);
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(body, 7, 10);
      for (let x = 8; x <= 15; x++) {
        put(x, 17, pulse > 0.2 ? P.l : pulse > -0.4 ? P.L : P.B);
      }
      put(11, 17, P.W); put(12, 17, P.W);
    });

    for (let i = 0; i < 4; i++) {
      const t = ((f / N) + i / 4) % 1;
      const my = Math.round(9 - t * 6.5);
      const mx = Math.round(11 + (i % 2 === 0 ? -1 : 1) * t * 2.1 + Math.sin(t * 6 + i) * 0.9);
      if (my < 2) continue;
      put(mx, my, P.W);
      put(mx + 1, my, P.m);
      if (t > 0.12 && t < 0.8) {
        put(mx - 1, my, P.W);
        put(mx, my + 1, P.M);
        put(mx + 1, my + 1, P.e);
      } else {
        put(mx + 1, my, P.e);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return app_humidifier_mist_8bit;
},
function(){
const app_toaster_pop_8bit = (() => {
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    C: "#fff8e6", c: "#f2e1bc", t: "#d4b686", s: "#a3835a",
    m: "#eef5fc", a: "#a0b0c7", d: "#4e5c73",
    r: "#e0463d", R: "#9e2124",
    k: "#9c4d1f", K: "#c96d2b", b: "#f2b249", B: "#ffdc75", y: "#fff58c"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const toastBack = [
    ".KKKKKKK.",
    "KBBBBBBBK",
    "KBBbBBbbK",
    "kbbbbbbbK",
    "kbbbbbbbk"
  ];
  const toastFront = [
    ".KKKKKKK.",
    "KBBBBBBBK",
    "KBBbyyBBK",
    "KBbbBBbbK",
    "kbbbbbbbk"
  ];
  const toaster = [
    "..CCCCCCCCCC..",
    ".CCcccccccccT.",
    "CCccccccccccct",
    "Cccccmmcccccct",
    "Ccccmddmccccct",
    "Cccccaaaccccct",
    "ctttttttttttts",
    ".ddaaaaaaaaad."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    let lift = 0;
    if (f < 8) lift = -Math.round((f / 8) * 2);
    else if (f < 12) lift = -2;
    else if (f < 16) lift = Math.round(-2 + ((f - 12) / 4) * 5.5);
    else if (f < 21) lift = 2 + ((f % 2 === 0) ? 1 : 0);
    else if (f < 30) lift = 2;
    else lift = Math.round(2 * (1 - (f - 30) / 6));

    const squash = (f >= 8 && f < 12) ? 1 : 0;
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(toastBack, 9, 7 - lift);
    });
    layer(() => {
      paint(toastFront, 5, 8 - lift);
    });
    layer(() => {
      paint(toaster, 4, 12 + squash);
      put(18, 15 + squash, P.d); put(18, 16 + squash, P.d);
      const levY = 16 - Math.round(lift * 0.5) + squash;
      put(19, Math.max(13, Math.min(18, levY)), P.r);
      put(19, Math.max(13, Math.min(18, levY)) + 1, P.R);
      put(14, 18 + squash, P.a);
    });

    if (f >= 14 && f <= 20) {
      put(17, 4, P.y); put(16, 4, P.B); put(18, 4, P.B); put(17, 3, P.C);
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return app_toaster_pop_8bit;
},
function(){
const app_hair_dryer_8bit = (() => {
  const S = 24, N = 36, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#d4f2ff", b: "#89cef5", B: "#4b95cf", D: "#2b6196",
    g: "#788aa6", d: "#3f4c63",
    o: "#ff9b47", O: "#cc5422",
    r: "#e8484c",
    W: "#ffffff", c: "#78cbf5", e: "#3a89c4"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const dryer = [
    ".gLLLLbbbbB...",
    "dgLbdbbbbbBBoO",
    "dgBdbdbbbBBBoO",
    "dgBBBBBBBBBBoo",
    ".dDDDBBBBBDDd.",
    "....bBBBD.....",
    "....brBBD.....",
    "...bBBBD......",
    "...bBBBD......",
    "..bBBBD.......",
    "..bBBBD.......",
    "...dDd........",
    "...d.........."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 2;
    const hum = (f % 4 === 0) ? -1 : 0;
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(dryer, 3, 6 + hum);
      if (f % 6 < 3) put(15, 7 + hum, P.W);
      put(8, 12 + hum, P.r);
    });

    for (let i = 0; i < 3; i++) {
      const t = ((f / N) * 3 + i / 3) % 1;
      const x0 = Math.round(17 + t * 2.2);
      const y0 = 6 + i * 2.8;
      for (let k = 0; k < 4; k++) {
        const wy = Math.round(y0 + Math.sin(k * 1.4 - ph * 3 + i) * 0.65);
        const col = k === 0 ? P.W : (k < 3 ? P.c : P.e);
        put(x0 + k, wy, col);
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return app_hair_dryer_8bit;
},
function(){
const app_desk_fan_8bit = (() => {
  const S = 24, N = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const P = {
    L: "#c8f7e6", m: "#80dec4", M: "#42ad96", D: "#1d574c",
    b: "#b8f5e6", B: "#58c7b2",
    w: "#e6faf8", a: "#8bb8bd",
    r: "#eb4c44", y: "#f7ce42",
    W: "#ffffff", c: "#78d4e8", e: "#3c94ab"
  };
  let buf = new Array(S * S).fill("");

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) buf[y * S + x] = c;
  }
  function paint(rows, ox, oy) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch !== "." && P[ch]) put(ox + i, oy + j, P[ch]);
      }
    });
  }
  function layer(fn) {
    const tmp = new Array(S * S).fill("");
    const prev = buf;
    buf = tmp;
    fn();
    buf = prev;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = K;
      }
    }
  }

  const stand = [
    "...mMD...",
    "...mMD...",
    ".LLmMMDD.",
    "LmmryWMMD",
    "mMMMMMMMD",
    ".DDDDDDD."
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = (f / N) * Math.PI * 4;
    const cx = 10, cy = 9;
    buf = new Array(S * S).fill("");

    layer(() => {
      paint(stand, 6, 15);
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > 37) continue;
          if (d2 >= 26) {
            put(cx + dx, cy + dy, (dx + dy < 0) ? P.w : P.a);
          } else {
            put(cx + dx, cy + dy, P.D);
          }
        }
      }
      for (let b = 0; b < 3; b++) {
        const a0 = ph + (b * Math.PI * 2) / 3;
        for (let r = 1; r <= 4; r++) {
          for (let off = -0.35; off <= 0.35; off += 0.35) {
            const bx = cx + Math.cos(a0 + off * (r / 4)) * r;
            const by = cy + Math.sin(a0 + off * (r / 4)) * r;
            put(bx, by, r > 2.2 ? P.b : P.B);
          }
        }
      }
      put(cx, cy, P.L);
      put(cx + 1, cy, P.M);
      put(cx, cy + 1, P.D);
      put(cx - 3, cy, P.w); put(cx + 3, cy, P.w);
      put(cx, cy - 3, P.w); put(cx, cy + 3, P.w);
    });

    for (let i = 0; i < 3; i++) {
      const t = ((f / N) * 2 + i / 3) % 1;
      const x0 = Math.round(17 + t * 2.0);
      const y0 = 6 + i * 3;
      for (let k = 0; k < 3; k++) {
        const wy = Math.round(y0 + Math.sin(k * 1.5 - ph + i) * 0.65);
        put(x0 + k, wy, k === 0 ? P.W : (k === 1 ? P.c : P.e));
      }
    }

    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      if (!buf[i]) continue;
      ctx.fillStyle = buf[i];
      ctx.fillRect(i % S, (i / S) | 0, 1, 1);
    }
    return canvas;
  };
})();
return app_desk_fan_8bit;
}
]);
