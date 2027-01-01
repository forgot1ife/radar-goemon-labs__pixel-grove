window.pixelBatch("9181-mono",[
function(){
const tool_tent_pack_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N); // 0=clear 1=ink 2=paper
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) {
        setPx(t, x0 + k, y0, 2);
        setPx(t, x0, y0 + k, 2);
      }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) {
        for (let dx = -c; dx <= c; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
        }
      }
    }, 2);
  };

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph)) * -6);
    const squash = f % 24 < 3 ? 1 : 0;
    const cx0 = 78, cy0 = 86 + bounce;
    const sx = 1 + squash * 0.025, sy = 1 - squash * 0.035;
    const ang = -0.14, ca = Math.cos(ang), sa = Math.sin(ang);
    const toW = (x, y) => [cx0 + (x - 78) * sx, cy0 + (y - 86) * sy];
    const rollHalfLen = 39, rollRy = 33, capRx = 22;

    // 1. Rear metal tent stakes peeking behind rolled canvas
    layer((t) => {
      for (let s = -50; s <= 44; s += 0.6) {
        const bx = cx0 + s * ca + 40 * sa;
        const by = cy0 + s * sa - 40 * ca;
        for (let d = -3; d <= 3; d++) {
          const px = bx - d * sa, py = by + d * ca;
          setPx(t, px, py, d <= -1 ? 2 : d >= 2 ? 1 : ink(0.58, px, py));
        }
      }
      // Left pointed stake tip
      const lx = cx0 - 52 * ca + 40 * sa, ly = cy0 - 52 * sa - 40 * ca;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -8; dx <= 2; dx++) {
          if (Math.abs(dy) <= (dx + 8) * 0.55) setPx(t, lx + dx, ly + dy, dy < 0 ? 2 : 1);
        }
      }
      // Right brass stake cap
      const rx = cx0 + 46 * ca + 40 * sa, ry = cy0 + 46 * sa - 40 * ca;
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy <= 22) setPx(t, rx + dx, ry + dy, dy < 0 && dx < 2 ? 2 : 1);
        }
      }
    }, 2);

    // 2. Arched leather carry handle + padded top grip wrap
    layer((t) => {
      for (let i = 0; i <= 90; i++) {
        const a = Math.PI + (i / 90) * Math.PI;
        const hx = cx0 + Math.cos(a) * 32;
        const hy = cy0 - 28 + Math.sin(a) * 25;
        for (let dr = -4; dr <= 4; dr += 0.6) {
          const px = hx + Math.cos(a) * dr;
          const py = hy + Math.sin(a) * dr;
          const l = dr < -1 ? 0.85 : dr > 1.8 ? 0.08 : 0.34;
          setPx(t, px, py, ink(l, px, py));
        }
      }
      // Thick stitched leather grip wrap at peak
      for (let y = cy0 - 58; y <= cy0 - 44; y++) {
        for (let x = cx0 - 13; x <= cx0 + 13; x++) {
          if (Math.abs(x - cx0) === 13 && (y === cy0 - 58 || y === cy0 - 44)) continue;
          const v = (y - (cy0 - 58)) / 14;
          let l = 0.65 - v * 0.58 - Math.abs(x - cx0) * 0.015;
          if (y === cy0 - 56 || y === cy0 - 55) l = 0.96;
          if (Math.abs(x - cx0) === 10 && y > cy0 - 56 && y < cy0 - 46) l = 0.0;
          setPx(t, x, y, ink(l, x, y));
        }
      }
    }, 2);

    // 3. Main rolled green canvas tent cylinder (rich woven crosshatch 1-bit shading)
    layer((t) => {
      for (let y = cy0 - 52; y <= cy0 + 50; y++) {
        for (let x = 14; x <= 142; x++) {
          const dx = (x - cx0) / sx, dy = (y - cy0) / sy;
          const u = dx * ca + dy * sa;
          const v = -dx * sa + dy * ca;
          let inBody = u >= -rollHalfLen && u <= rollHalfLen && Math.abs(v) <= rollRy;
          const er = (u - rollHalfLen) / (capRx * 0.72), ev = v / rollRy;
          const el = (u + rollHalfLen) / capRx;
          if (er * er + ev * ev <= 1 || el * el + ev * ev <= 1) inBody = true;
          if (!inBody) continue;

          const nv = clamp(v / rollRy, -1, 1);
          const z = Math.sqrt(Math.max(0, 1 - nv * nv));
          let l = 0.34 - 0.54 * nv + 0.44 * z - (u / 100) * 0.14;
          l += Math.sin((u + 40) * 0.14) * 0.06;
          // Cinch fold valleys adjacent to both leather straps
          for (const su of [-19, 19]) {
            const ds = Math.abs(u - su);
            if (ds < 8.5) l -= 0.18;
            else if (ds < 13) l += 0.1;
          }
          // Woven cloth engraving lines
          const weaveX = Math.floor(u + 60) % 5 === 0;
          const weaveY = Math.floor(v + 60) % 6 === 0;
          let c = ink(clamp(l, 0.02, 0.98), x, y);
          // Fine crosshatch shadow on lower underside of canvas roll
          if (nv > 0.34) {
            const h1 = ((Math.round(u + v) % 4) + 4) % 4 === 0;
            const h2 = nv > 0.65 && ((Math.round(u - v) % 4) + 4) % 4 === 0;
            if (h1 || h2) c = 1;
          } else if (nv < -0.58 && (weaveX && hash(x, y) > 0.6)) {
            c = 1;
          } else if (nv > -0.1 && nv < 0.3 && (weaveY && (Math.floor(u) & 3) === 0)) {
            c = 1;
          }
          // Stitched seam lines across canvas roll
          if (Math.abs(v - 14.5) < 1.1 && u > -36 && u < 36) {
            c = ((Math.floor(u + 40) % 6) < 3) ? 2 : 1;
          }
          if (Math.abs(v + 21) < 1.0 && u > -36 && u < 36) {
            c = ((Math.floor(u + 40) % 6) < 3) ? 1 : 2;
          }
          // Right end cap reinforcement patch ring
          if (u > rollHalfLen && Math.abs(er * er + ev * ev - 0.56) < 0.1) c = 1;
          setPx(t, x, y, c);
        }
      }
    }, 3);

    // 4. Left spiral rolled-cloth face + center steel tent-pole tip
    layer((t) => {
      const fx = cx0 - rollHalfLen * ca * sx;
      const fy = cy0 - rollHalfLen * sa * sy;
      for (let y = cy0 - 44; y <= cy0 + 44; y++) {
        for (let x = 14; x <= 74; x++) {
          const dx = (x - fx) / sx, dy = (y - fy) / sy;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          const rr = Math.hypot(u / capRx, v / rollRy);
          if (rr > 1) continue;
          const a = Math.atan2(v / rollRy, u / capRx);
          const sp = (rr * 3.1 + (a + Math.PI) / (Math.PI * 2)) % 1;
          let c;
          if (rr < 0.2) {
            c = (u + v < 2) ? 2 : 1;
          } else if (rr > 0.87) {
            c = ink(0.45 - (v / rollRy) * 0.25, x, y);
          } else if (sp < 0.45) {
            // Bright cream inner cloth spiral
            c = ink(0.92 - rr * 0.16 - (v / rollRy) * 0.12, x, y);
          } else {
            // Darker crosshatched outer cloth spiral
            const diag = ((x + y) & 3) === 0 || ((x - y) & 7) === 0;
            c = diag ? 1 : ink(0.32 - (v / rollRy) * 0.14, x, y);
          }
          if (rr > 0.2 && rr < 0.87 && (sp < 0.08 || Math.abs(sp - 0.45) < 0.08)) c = 1;
          setPx(t, x, y, c);
        }
      }
    }, 2);

    // 5. Small front woven pocket flap with tiny brass snap button
    layer((t) => {
      for (let y = cy0 + 4; y <= cy0 + 30; y++) {
        for (let x = cx0 - 15; x <= cx0 + 15; x++) {
          const dx = (x - cx0) / sx, dy = (y - cy0) / sy;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          if (Math.abs(u) <= 9 && v >= 5 && v <= 23) {
            const c = Math.abs(u) > 7.5 || v > 21.5 ? 1 : ink(0.62 - v * 0.015, x, y);
            setPx(t, x, y, c);
          }
        }
      }
      const [bx, by] = toW(78, 97);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9) setPx(t, bx + dx, by + dy, dx + dy < 0 ? 2 : 1);
        }
      }
    }, 1);

    // 6. Two heavy brown leather straps wrapping vertically + stitched edges + buckles
    const sweep = f < 26 ? f * 2.2 - 14 : 99;
    [-19, 19].forEach((su, idx) => {
      layer((t) => {
        for (let y = cy0 - 52; y <= cy0 + 50; y++) {
          for (let x = cx0 - 44; x <= cx0 + 44; x++) {
            const dx = (x - cx0) / sx, dy = (y - cy0) / sy;
            const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
            if (Math.abs(u - su) > 5.8 || Math.abs(v) > rollRy + 1.5) continue;
            const nv = clamp(v / (rollRy + 1.5), -1, 1);
            const z = Math.sqrt(Math.max(0, 1 - nv * nv));
            let l = 0.22 - 0.36 * nv + 0.3 * z;
            if (Math.abs(u - su) > 4.2) l = 0.04;
            let c = ink(l, x, y);
            // Crisp white stitch ticks running down both strap edges
            if (Math.abs(Math.abs(u - su) - 3.3) < 0.85 && (((Math.floor(v + 60)) % 6) < 2)) c = 2;
            // Leather belt holes below buckle
            if (Math.abs(u - su) < 1.3 && v > 12 && v < 29 && ((Math.floor(v) % 6) < 2)) c = 1;
            setPx(t, x, y, c);
          }
        }
        // Small brass D-ring tab on top shoulder
        const tx = cx0 + su * ca * sx + 34 * sa * sx;
        const ty = cy0 + su * sa * sy - 34 * ca * sy;
        for (let dy = -5; dy <= 5; dy++) {
          for (let dx = -5; dx <= 5; dx++) {
            if (Math.abs(dx) >= 3.2 || Math.abs(dy) >= 3.2) {
              setPx(t, tx + dx, ty + dy, dy < 0 ? 2 : 1);
            }
          }
        }
      }, 2);

      // Gleaming brass buckle frame centered on each strap
      const bx = Math.round(cx0 + su * ca * sx - 2 * sa * sx);
      const by = Math.round(cy0 + su * sa * sy + 2 * ca * sy);
      layer((t) => {
        for (let dy = -9; dy <= 9; dy++) {
          for (let dx = -9; dx <= 9; dx++) {
            const outer = Math.abs(dx) <= 9 && Math.abs(dy) <= 9;
            const hole = Math.abs(dx) <= 4 && Math.abs(dy) <= 4.5;
            if (!outer || hole) continue;
            if (Math.abs(dx) === 9 && Math.abs(dy) === 9) continue;
            let l = 0.78 - dy * 0.05 - dx * 0.04;
            const dG = Math.abs((dx + dy) - (sweep * 0.45 - (idx ? 14 : 6)));
            if (dG < 3.0 && f < 28) l = 1.0;
            setPx(t, bx + dx, by + dy, ink(l, bx + dx, by + dy));
          }
        }
        for (let dy = -3; dy <= 3; dy++) {
          setPx(t, bx, by + dy, dy <= 0 ? 2 : 1);
          setPx(t, bx + 1, by + dy, 1);
        }
        setPx(t, bx - 6, by - 6, 2);
        setPx(t, bx - 5, by - 6, 2);
      }, 2);
    });

    // 7. Loose swaying leather strap tail beneath right buckle
    const sway = Math.sin(ph) * 4.2;
    layer((t) => {
      const tx = cx0 + 19 * ca * sx - 32 * sa * sx;
      const ty = cy0 + 19 * sa * sy + 32 * ca * sy;
      for (let i = 0; i <= 16; i++) {
        const k = i / 16;
        const px0 = tx + i * 0.25 + sway * k;
        const py0 = ty + i;
        for (let w = -3; w <= 3; w++) {
          setPx(t, px0 + w, py0, w <= -1 ? 2 : w >= 2 ? 1 : ink(0.24, px0 + w, py0));
        }
      }
    }, 2);

    // 8. Crisp diamond sparkles gleaming on brass buckles
    const s1 = (f - 6 + 48) % 48;
    if (s1 < 10) sparkle(50, 76 + bounce, [0, 2, 4, 6, 7, 6, 4, 2, 0, 0][s1]);
    const s2 = (f - 20 + 48) % 48;
    if (s2 < 10) sparkle(108, 66 + bounce, [0, 2, 4, 6, 5, 4, 2, 2, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_tent_pack_mono;
},
function(){
const tool_iron_shovel_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const bob = Math.round(Math.sin((f / 48) * Math.PI * 2) * 2.5);
    const inv = Math.SQRT1_2;
    const cx = 78, cy = 78 + bob;
    const toUV = (x, y) => [(x - cx - (y - cy)) * inv, (x - cx + (y - cy)) * inv];
    const shineBand = f < 24 ? -8 - f * 3.1 : -999;

    // 1. Forged iron spade blade with engraved ridge & sweeping white glint
    layer((t) => {
      for (let y = 50; y <= 146; y++) {
        for (let x = 12; x <= 106; x++) {
          const [u, v] = toUV(x, y);
          if (u < -72 || u > -8) continue;
          let hw = 0;
          if (u >= -24) {
            hw = 22 + ((-u - 8) / 16) * 4.5;
            if (u > -13 && Math.abs(v) > 8) hw = 26;
          } else {
            const tt = (u + 72) / 48;
            hw = 26.5 * Math.pow(Math.max(0, tt), 0.62);
          }
          if (Math.abs(v) > hw) continue;
          const edgeDist = hw - Math.abs(v);
          // Crisp faceted lighting: sunlit left plane vs hatched dark right plane
          let l = v < 0
            ? 0.84 - (Math.abs(v) / (hw || 1)) * 0.14
            : 0.32 - (Math.abs(v) / (hw || 1)) * 0.12;
          // Sharp beveled shoulder lip at blade base
          if (u > -14) l = v < 0 ? 0.92 : 0.16;
          // Bright cutting edge rim running all around the spade point
          if (edgeDist < 4.5 && u < -20) l = v < 0 ? 1.0 : 0.78;
          // Sweeping metallic white sheen gliding toward blade tip
          const dShine = Math.abs((u + v * 0.42) - shineBand);
          if (dShine < 6.0) l = dShine < 3.0 ? 1.0 : 0.88;

          let c = ink(clamp(l), x, y);
          // Crisp woodcut diagonal hatching on right shaded blade facet
          if (v > 2 && u < -15 && edgeDist >= 4.2 && dShine >= 5.5) {
            if (((Math.round(u * 0.8 + v * 1.1) % 4) + 4) % 4 === 0) c = 1;
          }
          // Hammered steel flecks on left sunlit blade face
          if (v < -3 && edgeDist >= 5 && u < -20 && ((x * 7 + y * 13) % 53) === 0) c = 1;
          // Crisp sharp center spine ridge separating both planes
          if (u > -56 && u < -14 && Math.abs(v - 0.8) < 1.3) c = 1;
          if (u > -56 && u < -14 && Math.abs(v + 1.4) < 1.3) c = 2;
          if (u < -64 && Math.abs(v) < 2.2) c = 2;
          setPx(t, x, y, c);
        }
      }
    }, 3);

    // 2. Turned wooden shaft handle with longitudinal wood-grain lines
    layer((t) => {
      for (let y = 26; y <= 116; y++) {
        for (let x = 44; x <= 126; x++) {
          const [u, v] = toUV(x, y);
          if (u < -4 || u > 44 || Math.abs(v) > 6.2) continue;
          const nv = v / 6.2;
          let l = 0.62 - nv * 0.46;
          if (nv < -0.5) l = 0.94;
          let c = ink(clamp(l), x, y);
          // Longitudinal wood grain ink fibers
          const grain1 = Math.sin(u * 0.25) * 0.8 - 1.6;
          const grain2 = Math.cos(u * 0.19) * 0.9 + 2.0;
          if (Math.abs(v - grain1) < 0.7 && ((Math.floor(u + 40) % 14) < 9)) c = 1;
          if (Math.abs(v - grain2) < 0.7 && ((Math.floor(u + 45) % 16) < 10)) c = 1;
          setPx(t, x, y, c);
        }
      }
    }, 3);

    // 3. Forged iron socket neck with two raised brass rivets
    layer((t) => {
      for (let y = 60; y <= 112; y++) {
        for (let x = 48; x <= 104; x++) {
          const [u, v] = toUV(x, y);
          if (u < -15 || u > 11) continue;
          const hw = u < -4 ? 8.2 + (-4 - u) * 0.36 : 7.6;
          if (Math.abs(v) > hw) continue;
          const nv = v / hw;
          let l = 0.56 - nv * 0.44;
          if (nv < -0.45) l = 0.94;
          if (u > 7.5 && u < 10) l -= 0.25;
          setPx(t, x, y, ink(clamp(l), x, y));
        }
      }
      for (const ru of [-4.5, 4.8]) {
        const rx = cx + ru * inv, ry = cy - ru * inv;
        for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9) setPx(t, rx + dx, ry + dy, dx + dy < -0.5 ? 2 : 1);
        }
      }
    }, 2);

    // 4. Brass ferrule collar & bold crimson-ink hollow D-grip handle
    layer((t) => {
      for (let y = 18; y <= 76; y++) {
        for (let x = 78; x <= 134; x++) {
          const [u, v] = toUV(x, y);
          if (u >= 37 && u <= 44 && Math.abs(v) <= 8.2) {
            const nv = v / 8.2;
            setPx(t, x, y, ink(clamp(0.76 - nv * 0.46), x, y));
          }
        }
      }
      for (let y = 12; y <= 66; y++) {
        for (let x = 86; x <= 144; x++) {
          const [u, v] = toUV(x, y);
          const inBase = u >= 42.5 && u <= 51 && Math.abs(v) <= 17.5;
          const armL = u >= 48 && u <= 67 && Math.abs(v + 14.2) <= 5.2;
          const armR = u >= 48 && u <= 67 && Math.abs(v - 14.2) <= 5.2;
          const topBar = u >= 60 && u <= 72 && Math.abs(v) <= 18.5;
          if (!inBase && !armL && !armR && !topBar) continue;
          if (u > 68 && Math.abs(v) > 14.5) continue;
          if (u < 45 && Math.abs(v) > 14) continue;
          // Crisp hollow thumb-hole
          if (u > 50.5 && u < 60 && Math.abs(v) < 9.5) continue;

          // Rich dark painted handle with crisp white highlight rim & grip ridges
          let l = 0.28 - (v / 19) * 0.22 + (u - 55) * 0.015;
          if (u > 63 && u < 69 && Math.abs(v) < 13) l = 0.92;
          if (u > 69 && v < 0) l = 0.96;
          if (armL && v < -15) l = 0.88;
          if (u > 61 && u < 70 && (Math.abs(v) < 1.2 || Math.abs(Math.abs(v) - 6.5) < 1.1)) l = 0.05;
          setPx(t, x, y, ink(clamp(l, 0.02, 0.98), x, y));
        }
      }
      // Small bright rivet dot at grip base
      const gx = cx + 47 * inv, gy = cy - 47 * inv;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) setPx(t, gx + dx, gy + dy, dx + dy < 0 ? 2 : 1);
      }
    }, 3);

    // 5. Crisp blade sparkles timed to metallic sheen
    const s1 = (f - 18 + 48) % 48;
    if (s1 < 10) sparkle(30, 126 + bob, [0, 2, 4, 7, 8, 6, 4, 2, 0, 0][s1]);
    const s2 = (f - 6 + 48) % 48;
    if (s2 < 8) sparkle(62, 88 + bob, [0, 2, 4, 5, 3, 2, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_iron_shovel_mono;
},
function(){
const tool_wood_bucket_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const cx = 78;
    const topY = 60, botY = 123;
    const rTop = 44, rBot = 33;
    const ryTop = 17, ryBot = 12.5;

    // 1. Arched iron bail handle + turned wood grip at top
    layer((t) => {
      for (let i = 0; i <= 150; i++) {
        const a = Math.PI + (i / 150) * Math.PI;
        const hx = cx + Math.cos(a) * 45;
        const hy = 58 + Math.sin(a) * 38;
        for (let dr = -2.2; dr <= 2.2; dr += 0.6) {
          const px = hx + Math.cos(a) * dr, py = hy + Math.sin(a) * dr;
          setPx(t, px, py, dr < -0.5 ? 2 : 1);
        }
      }
      // Turned wooden cylinder grip across peak
      for (let y = 14; y <= 26; y++) {
        for (let x = cx - 15; x <= cx + 15; x++) {
          if (Math.abs(x - cx) === 15 && (y === 14 || y === 26)) continue;
          const v = (y - 14) / 12;
          let l = 0.88 - v * 0.72;
          if (y === 17 || y === 18) l = 1.0;
          if (Math.abs(x - cx) === 10 && y > 16 && y < 24) l = 0.12;
          setPx(t, x, y, ink(clamp(l), x, y));
        }
      }
    }, 2);

    // 2. Dark wet interior back staves + rippling luminous water surface
    layer((t) => {
      // Back interior staves above water
      for (let y = topY - 16; y <= topY + 6; y++) {
        for (let x = cx - rTop + 5; x <= cx + rTop - 5; x++) {
          const dx = x - cx, dy = y - topY;
          if ((dx / (rTop - 5)) ** 2 + (dy / (ryTop - 3.5)) ** 2 > 1 || dy > 2) continue;
          const stave = Math.floor((dx + rTop) / 14);
          let c = ink(0.18 + (stave % 2) * 0.08, x, y);
          if (Math.abs((dx + rTop) % 14) < 1.5) c = 1;
          setPx(t, x, y, c);
        }
      }
      // Sloshing water surface with concentric ripples & bright meniscus
      for (let y = topY - 13; y <= topY + 15; y++) {
        for (let x = cx - rTop + 5; x <= cx + rTop - 5; x++) {
          const dx = x - cx, dy = y - topY;
          const rr = (dx / (rTop - 5.2)) ** 2 + (dy / (ryTop - 3.2)) ** 2;
          if (rr > 1 || dy < -9.5) continue;
          const w1 = Math.sin(dx * 0.16 - ph * 2);
          const w2 = Math.cos(dy * 0.35 + ph * 2);
          const ripR = Math.hypot(dx * 0.7, dy * 1.85);
          const rip = (ripR - (f / 48) * 26 + 52) % 14;
          let l = 0.62 + w1 * 0.18 + w2 * 0.1;
          if (rip < 2.2 && ripR < 26) l = 1.0;
          else if (rip >= 2.2 && rip < 3.6 && ripR < 26) l = 0.16;
          if (dy > 4.5 && rr > 0.72) l = 1.0;
          if (rr > 0.8 && dy < -2) l = 0.18;
          setPx(t, x, y, ink(clamp(l), x, y));
        }
      }
      // Crisp animated water sparkles & tiny leaping droplet
      const dropT = (f % 24) / 24;
      if (dropT > 0.1 && dropT < 0.9) {
        const dx = cx + (f < 24 ? -15 : 15) + (dropT - 0.5) * 6;
        const dy = topY - 6 - Math.sin(dropT * Math.PI) * 14;
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 5) setPx(t, dx + ox, dy + oy, oy < 1 ? 2 : 1);
        }
      }
    }, 1);

    // 3. Wooden stave bucket body, top rim lip, riveted iron hoops & side lugs
    layer((t) => {
      // Top circular wood rim thickness
      for (let y = topY - 18; y <= topY + 18; y++) {
        for (let x = cx - rTop - 2; x <= cx + rTop + 2; x++) {
          const dx = x - cx, dy = y - topY;
          const rOut = (dx / rTop) ** 2 + (dy / ryTop) ** 2;
          const rIn = (dx / (rTop - 5.8)) ** 2 + (dy / (ryTop - 4.0)) ** 2;
          if (rOut <= 1 && rIn >= 1) {
            const l = 0.84 - (dx / rTop) * 0.24 - (dy / ryTop) * 0.12;
            setPx(t, x, y, ink(clamp(l), x, y));
          }
        }
      }
      // Tapered vertical wood stave walls
      for (let y = topY; y <= botY + 14; y++) {
        const ty = clamp((y - topY) / (botY - topY));
        const r = rTop + (rBot - rTop) * ty;
        const ry = ryTop + (ryBot - ryTop) * ty;
        for (let x = cx - Math.ceil(r); x <= cx + Math.ceil(r); x++) {
          const dx = x - cx;
          if (Math.abs(dx) > r) continue;
          const curve = Math.sqrt(Math.max(0, 1 - (dx / r) ** 2)) * ry;
          if (y < topY + curve * 0.94 || y > botY + curve) continue;

          const ang = Math.asin(clamp(dx / r, -1, 1));
          const sp = (ang / (Math.PI / 2) + 1) * 3.5;
          const si = Math.floor(sp), frac = sp - si;
          let l = 0.68 - Math.sin(ang + 0.35) * 0.42 - ty * 0.12 + ((si * 5) % 3 - 1) * 0.05;
          if (y < topY + curve + 5) l -= 0.14;
          if (y > botY + curve - 5) l -= 0.18;
          let c = ink(clamp(l), x, y);
          // Crisp vertical wood-grain ink strokes following stave angle
          if (((Math.floor(dx + 80 + si * 3) % 7) === 0) && ((Math.floor(y + si * 9) % 15) < 10) && dx > -16) c = 1;
          // Deep horizontal hatch under rim & on right shadow flank
          if (dx > r * 0.45 && (y % 4 === 0)) c = 1;
          // Bold vertical seam between staves + thin white edge catch on left
          if (frac < 0.11 || (si === 6 && frac > 0.9)) c = 1;
          else if (frac < 0.19 && dx < 12) c = 2;
          setPx(t, x, y, c);
        }
      }
      // Two riveted forged iron hoops curving across front face
      for (const hTop of [78, 108]) {
        for (let y = hTop; y <= hTop + 26; y++) {
          const ty = clamp((y - topY) / (botY - topY));
          const r = rTop + (rBot - rTop) * ty + 1.8;
          const ry = ryTop + (ryBot - ryTop) * ty;
          for (let x = cx - Math.ceil(r); x <= cx + Math.ceil(r); x++) {
            const dx = x - cx;
            if (Math.abs(dx) > r) continue;
            const curve = Math.sqrt(Math.max(0, 1 - (dx / r) ** 2)) * ry;
            const rel = y - (hTop + curve * 0.85);
            if (rel < 0 || rel >= 9.5) continue;
            const ang = Math.asin(clamp(dx / r, -1, 1));
            let l = 0.28 - Math.sin(ang + 0.4) * 0.24;
            if (rel < 2.2) l = dx < 10 ? 0.96 : 0.62;
            else if (rel > 7.2) l = 0.04;
            setPx(t, x, y, ink(clamp(l), x, y));
          }
        }
        // Crisp domed iron rivets on each hoop
        for (const rxOff of [-22, -4, 18]) {
          const ty = (hTop + 4 - topY) / (botY - topY);
          const r = rTop + (rBot - rTop) * ty;
          const ry = ryTop + (ryBot - ryTop) * ty;
          const ryP = hTop + Math.sqrt(Math.max(0, 1 - (rxOff / r) ** 2)) * ry * 0.85 + 4.5;
          for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
            if (ox * ox + oy * oy <= 5) setPx(t, cx + rxOff + ox, ryP + oy, ox + oy < 0 ? 2 : 1);
          }
        }
      }
      // Side iron handle lug ears
      for (const side of [-1, 1]) {
        const ex = cx + side * 44;
        for (let dy = -7; dy <= 7; dy++) {
          for (let dx = -2; dx <= 4; dx++) {
            setPx(t, ex + side * dx, 59 + dy, dy < -3 ? 2 : dx > 1 ? 1 : ink(0.35, ex + dx, 59 + dy));
          }
        }
      }
    }, 3);

    // 4. Water surface sparkle flashes
    const s1 = (f - 4 + 48) % 48;
    if (s1 < 9) sparkle(62, 54, [0, 2, 4, 6, 5, 3, 2, 0, 0][s1]);
    const s2 = (f - 26 + 48) % 48;
    if (s2 < 9) sparkle(96, 52, [0, 2, 4, 6, 6, 4, 2, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_wood_bucket_mono;
},
function(){
const tool_oil_can_red_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2);
    const sq = f >= 6 && f <= 16 ? Math.sin(((f - 6) / 10) * Math.PI) : 0;
    const cx = 66, cy = 109 + bob;

    // 1. Curved brass loop handle on left
    layer((t) => {
      for (let i = 0; i <= 100; i++) {
        const a = Math.PI * 0.48 + (i / 100) * Math.PI * 1.12;
        const hx = 39 + Math.cos(a) * 18;
        const hy = 106 + bob + Math.sin(a) * 22;
        for (let r = -4.2; r <= 4.2; r += 0.6) {
          const rx = hx + Math.cos(a) * r, ry = hy + Math.sin(a) * r;
          setPx(t, rx, ry, ink(clamp(0.76 - r * 0.14 - (hy - 106) * 0.015), rx, ry));
        }
      }
    }, 3);

    // 2. Long tapering brass spout nozzle rising up-right with glint sweep
    const sx0 = 75, sy0 = 71 + bob, sx1 = 128, sy1 = 29 + bob;
    const sdx = sx1 - sx0, sdy = sy1 - sy0, sLen = sdx * sdx + sdy * sdy;
    layer((t) => {
      for (let y = 20; y <= 88; y++) {
        for (let x = 64; x <= 138; x++) {
          const tt = ((x - sx0) * sdx + (y - sy0) * sdy) / sLen;
          if (tt < -0.05 || tt > 1.0) continue;
          const px0 = sx0 + tt * sdx, py0 = sy0 + tt * sdy;
          const rad = 9.8 * (1 - tt) + 2.8 * tt;
          if (Math.hypot(x - px0, y - py0) > rad) continue;
          const nx = (x - px0) / rad, ny = (y - py0) / rad;
          let l = 0.68 - nx * 0.36 - ny * 0.34;
          if (f < 22 && Math.abs(tt - f / 22) < 0.1) l = 1.0;
          setPx(t, x, y, ink(clamp(l), x, y));
        }
      }
      // Tip brass ferrule dot
      setPx(t, sx1, sy1, 2); setPx(t, sx1 - 1, sy1, 2);
    }, 3);

    // 3. Glossy plump crimson-ink dome body with bold white enamel reflection
    layer((t) => {
      const rx = 41 + sq * 2.6, ry = 33 - sq * 2.0;
      const flatBot = 22;
      for (let y = 66; y <= 140; y++) {
        for (let x = 20; x <= 116; x++) {
          const dx = x - cx, dy = y - cy;
          if (dy > flatBot) continue;
          if (dy < 0 && (dx / rx) ** 2 + (dy / ry) ** 2 > 1) continue;
          if (dy >= 0 && Math.abs(dx) > rx + dy * 0.08) continue;

          const u = dx / rx, v = Math.min(1, dy / ry);
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v * 0.65)));
          // Dark painted enamel dome reading unmistakably rich & glossy in 1-bit
          let l = 0.08 - 0.16 * u - 0.18 * v + 0.34 * z;
          // Bold crisp curved pure-white specular reflection arc upper-left
          const arcDist = Math.abs(Math.hypot(u + 0.15, v + 0.15) - 0.67);
          const inRefl = u > -0.72 && u < -0.14 && v > -0.82 && v < -0.05 && arcDist < 0.14;
          const inDot = Math.hypot(u + 0.56, v - 0.16) < 0.11;
          if (inRefl || inDot) l = 1.0;
          else if (dy > 9 && dx > 8 && dx < 32) l += 0.14;
          // Rolled seam band above brass bottom plate
          if (dy > flatBot - 7 && dy <= flatBot - 4) l = 0.02;
          else if (dy > flatBot - 4) l = 0.72 - u * 0.25;
          let c = ink(clamp(l, 0, 1), x, y);
          // Fine contour shadow hatching along far right curve
          if (!inRefl && u > 0.55 && ((x - y) & 3) === 0) c = 1;
          setPx(t, x, y, c);
        }
      }
      // Crisp rolled brass base plate ring
      for (let x = cx - 44; x <= cx + 44; x++) {
        const u = (x - cx) / 44;
        setPx(t, x, cy + 23, ink(clamp(0.84 - u * 0.25), x, cy + 23));
        setPx(t, x, cy + 24, ink(clamp(0.74 - u * 0.25), x, cy + 24));
        setPx(t, x, cy + 25, 1);
      }
      // Side rivets
      for (const rxOff of [-26, 26]) {
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 4) setPx(t, cx + rxOff + ox, cy + 14 + oy, ox + oy < 0 ? 2 : 1);
        }
      }
    }, 3);

    // 4. Knurled threaded brass hex collar nut
    layer((t) => {
      const nx0 = cx - 12, ny0 = 64 + bob;
      for (let y = ny0; y <= ny0 + 14; y++) {
        for (let x = nx0; x <= nx0 + 26; x++) {
          const u = (x - (nx0 + 13)) / 13, v = (y - ny0) / 14;
          let l = 0.8 - u * 0.34 - v * 0.16;
          if ((x - nx0) % 6 === 0) l = 0.08;
          if (y <= ny0 + 2) l = 0.96;
          setPx(t, x, y, ink(clamp(l), x, y));
        }
      }
    }, 2);

    // 5. Swelling & dropping oil droplet at nozzle tip
    const dropScale = f < 34 ? 0.58 + Math.sin((f / 34) * Math.PI) * 0.58 : 0.5;
    const dropFall = f >= 32 && f < 46 ? (f - 32) * 1.45 : 0;
    layer((t) => {
      if (f < 44) {
        const dxC = 133, dyC = 33 + bob + dropFall;
        const drx = 6.2 * dropScale, dry = 8.4 * dropScale;
        for (let y = Math.floor(dyC - dry - 1); y <= Math.ceil(dyC + dry + 1); y++) {
          for (let x = Math.floor(dxC - drx - 1); x <= Math.ceil(dxC + drx + 1); x++) {
            const u = (x - dxC) / drx, v = (y - dyC) / dry;
            const pinch = v < 0 ? Math.max(0.24, 1 + v * 0.68) : 1;
            if ((u / pinch) ** 2 + v * v > 1) continue;
            const l = 0.78 - u * 0.38 - v * 0.25;
            const gl = Math.hypot(u + 0.35, v + 0.1) < 0.28;
            setPx(t, x, y, gl ? 2 : ink(clamp(l), x, y));
          }
        }
      }
      if (f >= 36) {
        for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
          if (ox * ox + oy * oy <= 4) setPx(t, 130 + ox, 31 + bob + oy, oy < 0 ? 2 : 1);
        }
      }
    }, 2);

    // 6. Sparkles on oil bead & dome highlight
    const s1 = (f - 14 + 48) % 48;
    if (s1 < 10) sparkle(133, 33 + bob, [0, 2, 4, 6, 7, 6, 4, 2, 0, 0][s1]);
    const s2 = (f - 28 + 48) % 48;
    if (s2 < 8) sparkle(46, 89 + bob, [0, 2, 4, 5, 3, 2, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_oil_can_red_mono;
},
function(){
const tool_magnifying_classic_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const bob = Math.round(Math.sin((f / 48) * Math.PI * 2) * 2.5);
    const lcx = 60.5, lcy = 60.5 + bob;
    const rOut = 43.5, rIn = 33;
    const inv = Math.SQRT1_2;

    // 1. Turned wooden handle extending down-right with wood-grain engraving & pommel
    layer((t) => {
      for (let y = 80; y <= 144; y++) {
        for (let x = 80; x <= 144; x++) {
          const dx = x - 91, dy = y - (91 + bob);
          const u = (dx + dy) * inv, v = (dx - dy) * inv;
          if (u < -1 || u > 56) continue;
          let hw = 7.4 + Math.sin(clamp(u / 52) * Math.PI * 0.9) * 3.5;
          if (u > 50) hw *= Math.sqrt(Math.max(0, 1 - ((u - 50) / 6.5) ** 2));
          if (Math.abs(v) > hw) continue;
          const nv = v / (hw || 1);
          if (u > 46.5) {
            // Bright brass pommel cap
            setPx(t, x, y, ink(clamp(0.84 - nv * 0.45), x, y));
          } else {
            let l = 0.56 - nv * 0.42;
            if (nv < -0.55) l = 0.92;
            let c = ink(clamp(l), x, y);
            // Wood grain rings curving along turned shaft
            if (Math.abs(nv + 0.25) < 0.14 && ((Math.floor(u) % 12) < 8)) c = 1;
            if (Math.abs(nv - 0.3) < 0.14 && ((Math.floor(u + 4) % 14) < 8)) c = 1;
            if (nv > 0.42 && ((Math.floor(u * 0.7) % 4) === 0)) c = 1;
            setPx(t, x, y, c);
          }
        }
      }
      // Decorative beveled brass ferrule collar
      for (let y = 76; y <= 112; y++) {
        for (let x = 76; x <= 112; x++) {
          const dx = x - 91, dy = y - (91 + bob);
          const u = (dx + dy) * inv, v = (dx - dy) * inv;
          if (u >= -4 && u <= 8.5 && Math.abs(v) <= 9.6) {
            const nv = v / 9.6;
            let l = 0.8 - nv * 0.44;
            if (u > 5.8) l -= 0.24;
            if (u < -1.5) l += 0.15;
            setPx(t, x, y, ink(clamp(l), x, y));
          }
        }
      }
    }, 3);

    // 2. Sculpted beveled circular brass lens bezel
    layer((t) => {
      for (let y = 12; y <= 114; y++) {
        for (let x = 12; x <= 114; x++) {
          const dx = x - lcx, dy = y - lcy;
          const dist = Math.hypot(dx, dy);
          if (dist > rOut || dist < rIn - 2) continue;
          const a = Math.atan2(dy, dx);
          const rt = (dist - rIn) / (rOut - rIn);
          let l = 0.56 + Math.cos(a + Math.PI * 0.75) * 0.3 + Math.sin(rt * Math.PI) * 0.22;
          if (rt < 0.2 || rt > 0.86) l -= 0.24;
          let c = ink(clamp(l), x, y);
          // Fine rim engraving line centered along brass frame
          if (Math.abs(rt - 0.5) < 0.08 && Math.cos(a + Math.PI * 0.75) < -0.1) c = 1;
          // Top-left golden specular crescent
          if (dist > rIn + 3 && dist < rOut - 3 && Math.cos(a + Math.PI * 0.75) > 0.78) c = 2;
          setPx(t, x, y, c);
        }
      }
      // Small brass screw rivet at ferrule lug
      for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) {
        if (ox * ox + oy * oy <= 4) setPx(t, 87 + ox, 87 + bob + oy, ox + oy < 0 ? 2 : 1);
      }
    }, 3);

    // 3. Large convex clear glass lens with animated sweeping diagonal light beam
    const beamPos = f < 28 ? -54 + f * 4.4 : 999;
    layer((t) => {
      for (let y = 22; y <= 102; y++) {
        for (let x = 22; x <= 102; x++) {
          const dx = x - lcx, dy = y - lcy;
          const dist = Math.hypot(dx, dy);
          if (dist > rIn - 1.5) continue;
          const u = dx / rIn, v = dy / rIn;
          // Mostly airy white glass with subtle cool edge hatching
          let c = 2;
          if (dist > rIn - 5.5 && u < 0.2 && v < 0.2) c = ink(0.45, x, y);
          if (dist > rIn - 10 && dist < rIn - 2.5 && u > 0.1 && v > 0.1) {
            if (((x - y) % 5 + 5) % 5 === 0) c = 1;
          }
          // Light stippled reflection sheen inside mid-lower right glass
          if (u + v > 0.15 && dist < rIn - 4) {
            c = ink(0.92 - (u + v) * 0.08, x, y);
          }
          // Upper-left permanent curved white specular arc
          const inSpec = dist > rIn - 11.5 && dist < rIn - 5.5 && u < -0.18 && v < -0.12;
          if (inSpec) c = 2;
          // Bold animated sweeping reflection ray crossing diagonally across glass
          const diag = dx + dy * 0.82;
          const b1 = Math.abs(diag - beamPos);
          const b2 = Math.abs(diag - (beamPos - 17));
          if (b1 < 7.0) {
            c = b1 < 4.5 ? 2 : 1; // crisp ink edge borders the gleaming white ray!
          } else if (b2 < 3.4) {
            c = b2 < 1.8 ? 2 : ink(0.75, x, y);
          }
          // Subtle inner curved bevel outline against brass rim
          if (dist > rIn - 3.2) c = 1;
          setPx(t, x, y, c);
        }
      }
      // Sharp outer contour along permanent upper-left highlight crescent so it gleams on white glass
      for (let i = 0; i <= 40; i++) {
        const a = Math.PI * 1.06 + (i / 40) * Math.PI * 0.38;
        setPx(t, lcx + Math.cos(a) * 20, lcy + Math.sin(a) * 20, 1);
      }
      for (let i = 0; i <= 40; i++) {
        const a = Math.PI * 1.1 + (i / 40) * Math.PI * 0.32;
        setPx(t, lcx + Math.cos(a) * 25.5, lcy + Math.sin(a) * 25.5, 1);
      }
    }, 1);

    // 4. Crisp sparkles popping as light beam traverses glass
    const s1 = (f - 10 + 48) % 48;
    if (s1 < 10) sparkle(44, 40 + bob, [0, 2, 4, 7, 8, 6, 4, 2, 0, 0][s1]);
    const s2 = (f - 22 + 48) % 48;
    if (s2 < 8) sparkle(80, 72 + bob, [0, 2, 4, 5, 3, 2, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_magnifying_classic_mono;
},
function(){
const tool_hourglass_gold_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  const bulbHW = (y) => {
    const dy = Math.abs(y - 78);
    if (dy > 43) return 0;
    const tt = dy / 43;
    if (tt < 0.22) return 5.4 + tt * 11;
    const u = (tt - 0.22) / 0.78;
    return 7.8 + Math.sin(u * Math.PI * 0.62) * 24.5;
  };

  function drawScene(f) {
    const cx = 78;
    const ph = (f / 48) * Math.PI * 2;

    // 1. Two turned ornate brass side pillars
    layer((t) => {
      for (const side of [-1, 1]) {
        const px0 = cx + side * 39;
        for (let y = 32; y <= 124; y++) {
          let hw = 4.6;
          if (Math.abs(y - 78) < 6.5) hw = 7.2 - Math.abs(y - 78) * 0.4;
          else if (Math.abs(y - 42) < 4 || Math.abs(y - 114) < 4) hw = 6.0;
          for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
            const nx = dx / hw;
            let l = 0.62 - nx * 0.46;
            if (nx < -0.45) l = 0.96;
            if (Math.abs(y - 78) < 3) l += 0.14;
            setPx(t, px0 + dx, y, ink(clamp(l), px0 + dx, y));
          }
        }
      }
    }, 3);

    // 2. Clear double-bulb glass chamber + stippled pouring sand
    layer((t) => {
      for (let y = 35; y <= 121; y++) {
        const hw = bulbHW(y);
        for (let x = cx - Math.ceil(hw); x <= cx + Math.ceil(hw); x++) {
          const dx = x - cx;
          if (Math.abs(dx) > hw) continue;
          const u = dx / (hw || 1);
          // Luminous clear glass base with fine dark right-edge contour hatch
          let c = 2;
          if (u > 0.68) c = ((y % 3) === 0 || u > 0.85) ? 1 : 2;
          else if (u < -0.78 && Math.abs(y - 78) > 8) c = ink(0.75, x, y);

          // Upper chamber stippled golden sand with dipping center funnel
          if (y >= 50 && y <= 78) {
            const top = 53 + Math.max(0, 7.2 - Math.abs(dx) * 0.56) + Math.sin(ph) * 1.1;
            if (y >= top && Math.abs(dx) <= hw - 2.6) {
              let l = 0.62 - u * 0.28 - (y - top) * 0.012;
              if (y < top + 3) l = 0.94;
              // Crisp grain texture
              if (((x * 11 + y * 7 + Math.floor(f / 3)) % 13) === 0 && y > top + 2) l = 0.12;
              if (((x * 7 + y * 13 + Math.floor(f / 4)) % 17) === 0 && y > top + 2) l = 0.98;
              c = ink(clamp(l), x, y);
              if (y < top + 1.5) c = 1;
            }
          }

          // Continuous falling sand stream down center axis
          if (y >= 78 && y <= 102 && Math.abs(dx) <= 1.8) {
            c = ((y - f * 2) & 3) === 0 ? 2 : 1;
          }
          // Hopping stray glittering sand grains flanking stream
          if (y >= 82 && y <= 100) {
            const d1 = 80 + ((f * 3.1) % 19);
            const d2 = 80 + (((f + 12) * 3.1) % 19);
            if (Math.abs(y - d1) < 1.3 && Math.abs(dx + 3.5) < 1.1) c = 1;
            if (Math.abs(y - d2) < 1.3 && Math.abs(dx - 3.5) < 1.1) c = 1;
          }

          // Lower chamber conical sand mound with shimmering highlight band
          if (y >= 94 && y <= 120) {
            const pH = Math.max(0, 24 - Math.abs(dx) * 0.66 - Math.sin(ph * 2) * 0.8);
            const pTop = 121 - pH;
            if (y >= pTop && Math.abs(dx) <= hw - 2.6) {
              let l = 0.56 - u * 0.28 - (y - pTop) * 0.014;
              if (y < pTop + 3.5) l = 0.96;
              if (Math.abs(((y - pTop) * 1.8 + Math.abs(dx)) - (f % 24) * 1.8) < 2.5) l = 0.98;
              if (((x * 13 + y * 5) % 15) === 0 && y > pTop + 3) l = 0.14;
              c = ink(clamp(l), x, y);
              if (y < pTop + 1.6) c = 1;
            }
          }

          // Crisp vertical pure-white glass specular highlight arc along left side
          if (u > -0.7 && u < -0.45 && Math.abs(y - 78) > 6 && y > 40 && y < 116) c = 2;
          if (Math.abs(u + 0.72) < 0.06 && Math.abs(y - 78) > 10 && y > 42 && y < 114) c = 1;
          setPx(t, x, y, c);
        }
      }
      // Small brass waist collar pinching center neck
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -9; dx <= 9; dx++) {
          setPx(t, cx + dx, 78 + dy, dy < 0 && dx < 3 ? 2 : 1);
        }
      }
    }, 3);

    // 3. Ornate stepped brass top cap & bottom base plate
    const drawPlate = (y0, isTop) => {
      layer((t) => {
        for (let dy = 0; dy < 16; dy++) {
          const y = y0 + dy;
          let hw = 48;
          if (isTop) {
            if (dy < 3) hw = 37;
            else if (dy < 6) hw = 44;
            else if (dy > 13) hw = 42;
          } else {
            if (dy < 2) hw = 42;
            else if (dy > 10 && dy < 13) hw = 45;
            else if (dy >= 13) hw = 48;
          }
          for (let dx = -hw; dx <= hw; dx++) {
            const u = dx / hw;
            let l = 0.68 - u * 0.34 - (dy / 16) * 0.24;
            if (dy >= 4 && dy <= 7) l = Math.min(1, l + 0.28);
            if (dy >= 10 && dy <= 12) l -= 0.22;
            if (Math.abs((dx + 48) - ((f * 3.5) % 96)) < 5 && dy >= 2 && dy <= 8) l = 1.0;
            setPx(t, cx + dx, y, ink(clamp(l), cx + dx, y));
          }
        }
        // Decorative corner finial balls above/below pillars
        for (const side of [-1, 1]) {
          const fx = cx + side * 39, fy = isTop ? y0 - 3 : y0 + 18;
          for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
            if (ox * ox + oy * oy <= 9) setPx(t, fx + ox, fy + oy, ox + oy < 0 ? 2 : 1);
          }
        }
      }, 3);
    };
    drawPlate(20, true);
    drawPlate(120, false);

    // 4. Twinkling sparkles near falling sand & top finial
    const s1 = (f - 6 + 48) % 48;
    if (s1 < 9) sparkle(78, 96, [0, 2, 4, 6, 5, 3, 2, 0, 0][s1]);
    const s2 = (f - 24 + 48) % 48;
    if (s2 < 9) sparkle(62, 58, [0, 2, 4, 6, 6, 4, 2, 0, 0][s2]);
    const s3 = (f - 36 + 48) % 48;
    if (s3 < 8) sparkle(112, 27, [0, 2, 4, 5, 3, 2, 0, 0][s3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_hourglass_gold_mono;
},
function(){
const tool_old_book_red_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2);
    const sx0 = 28, xSpineR = 50, xCoverR = 124, xPageR = 119;
    const yTop = 20 + bob, yBot = 112 + bob;
    const yPageTop = yBot + 2, yPageBot = yBot + 17;

    // 1. Back cover bottom lip
    layer((t) => {
      for (let y = yPageBot - 2; y <= yPageBot + 5; y++) {
        for (let x = sx0 + 6; x <= xCoverR; x++) {
          const xx = Math.round(x - (y - yTop) * 0.03);
          setPx(t, xx, y, y < yPageBot + 2 ? ink(0.28, xx, y) : 1);
        }
      }
      for (let y = yBot; y <= yPageBot + 5; y++) {
        for (let x = sx0; x <= xSpineR - 2; x++) {
          setPx(t, x, y, ink(0.18 + ((x - sx0) / 20) * 0.14, x, y));
        }
      }
    }, 3);

    // 2. Thick cream parchment page block with crisp horizontal leaf lines
    layer((t) => {
      for (let y = yPageTop; y <= yPageBot; y++) {
        for (let x = xSpineR - 6; x <= xPageR; x++) {
          let c = 2;
          if ((y - yPageTop) % 3 === 0) c = 1;
          if (x < xSpineR + 6 || x > xPageR - 4) c = ink(0.55, x, y);
          if (y === yPageTop || y === yPageTop + 1) c = 1;
          setPx(t, x, y, c);
        }
      }
    }, 2);

    // 3. Flowing silk swallowtail bookmark ribbon swaying in breeze
    layer((t) => {
      const rxBase = 86;
      for (let j = 0; j <= 24; j++) {
        const yy = yPageBot - 8 + j;
        const sway = Math.sin(ph + j * 0.24) * (j * 0.34);
        const rcx = rxBase + sway;
        const notch = j > 17 ? (j - 17) * 0.95 : 0;
        for (let dx = -7; dx <= 7; dx++) {
          if (notch > 0 && Math.abs(dx) < notch) continue;
          const l = 0.88 - Math.abs(dx) * 0.08 - (j / 26) * 0.18;
          setPx(t, rcx + dx, yy, ink(clamp(l), rcx + dx, yy));
        }
      }
    }, 2);

    // 4. Rounded dark leather spine with 4 raised ornate gold binding ribs
    layer((t) => {
      for (let y = yTop; y <= yBot + 10; y++) {
        for (let x = sx0; x <= xSpineR; x++) {
          const u = (x - sx0) / (xSpineR - sx0);
          const isBand = [yTop + 14, yTop + 37, yTop + 60, yTop + 83].some(by => Math.abs(y - by) <= 3);
          if (isBand) {
            const c = ink(0.65 + Math.sin(u * Math.PI) * 0.35, x, y);
            setPx(t, x, y, c);
          } else {
            let l = 0.16 + Math.sin(u * Math.PI) * 0.24 - ((y - yTop) / 100) * 0.1;
            let c = ink(clamp(l), x, y);
            if (((y + x) & 7) === 0 && u > 0.65) c = 1;
            setPx(t, x, y, c);
          }
        }
      }
    }, 3);

    // 5. Deep embossed leather front cover + bright gold border frame, corners & compass crest
    const shine = (f % 48) * 4.4 - 38;
    layer((t) => {
      for (let y = yTop; y <= yBot; y++) {
        for (let x = xSpineR; x <= xCoverR; x++) {
          const u = (x - xSpineR) / (xCoverR - xSpineR);
          const v = (y - yTop) / (yBot - yTop);
          // Rich dark leather tone so white/gold ornaments gleam boldly
          let l = 0.26 - u * 0.14 - v * 0.12;
          if (((x * 13 + y * 7) % 37) === 0) l -= 0.08;
          if (((x * 19 + y * 11) % 43) === 0) l += 0.12;
          if (u < 0.08) l = 0.02;
          else if (u < 0.14) l += 0.14;
          let c = ink(clamp(l), x, y);
          // Subtle diagonal leather grain hatch in shadow region
          if (u > 0.55 && v > 0.5 && ((x + y) % 5 === 0)) c = 1;

          // Bright blind-tooled gold frame border
          const onFrame = (
            (Math.abs(x - (xSpineR + 12)) <= 1.6 || Math.abs(x - (xCoverR - 10)) <= 1.6) && y >= yTop + 10 && y <= yBot - 10
          ) || (
            (Math.abs(y - (yTop + 10)) <= 1.6 || Math.abs(y - (yBot - 10)) <= 1.6) && x >= xSpineR + 12 && x <= xCoverR - 10
          );
          if (onFrame) {
            const dS = Math.abs((x + y) - (shine + 110));
            c = dS < 11 ? 2 : ink(0.84 - u * 0.18, x, y);
          }

          // Ornate gold right corner protectors with rivets
          const tr = (xCoverR - x) + (y - yTop);
          const br = (xCoverR - x) + (yBot - y);
          if (tr <= 18 || br <= 18) {
            const edgeC = tr >= 16.5 || br >= 16.5;
            const rivet = Math.hypot(x - (xCoverR - 5), y - (tr <= 18 ? yTop + 5 : yBot - 5)) < 2.2;
            const dS = Math.abs((x + y) - (shine + 120));
            c = edgeC ? 1 : rivet ? 2 : dS < 9 ? 2 : ink(0.82 - (tr <= 18 ? 0 : 0.15), x, y);
          }

          // Central ornate diamond compass emblem with inner dark faceted gem
          const ccx = (xSpineR + xCoverR) * 0.5 + 2, ccy = (yTop + yBot) * 0.5;
          const dx = Math.abs(x - ccx), dy = Math.abs(y - ccy);
          const md = dx + dy * 0.85;
          if (md <= 20 && md >= 11.5) {
            const dS = Math.abs((x + y) - (shine + 115));
            if (md > 18.2 || md < 13) c = 1;
            else c = dS < 10 ? 2 : ink(0.92 - (x - ccx) * 0.012, x, y);
          } else if (md < 11.5) {
            const gl = (x - ccx) < -1 && (y - ccy) < -1 && md < 6.5;
            c = gl ? 2 : ink(0.28 - (x - ccx) * 0.04, x, y);
            if (dx <= 2.2 && dy <= 2.2) c = 2;
          }
          setPx(t, x, y, c);
        }
      }
      // Left top/bottom small gold corner tips
      for (const cyC of [yTop, yBot]) {
        for (let dy = 0; dy <= 7; dy++) for (let dx = 0; dx <= 7 - dy; dx++) {
          setPx(t, sx0 + dx, cyC === yTop ? yTop + dy : yBot - dy, dy < 3 ? 2 : 1);
        }
      }
    }, 3);

    // 6. Sparkles twinkling on emblem & corner mount
    const s1 = (f - 10 + 48) % 48;
    if (s1 < 9) sparkle(89, 66 + bob, [0, 2, 4, 6, 7, 5, 3, 0, 0][s1]);
    const s2 = (f - 28 + 48) % 48;
    if (s2 < 8) sparkle(118, 28 + bob, [0, 2, 4, 5, 3, 2, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_old_book_red_mono;
},
function(){
const tool_iron_bell_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const drawArc = (arr, cx, cy, r, a0, a1, th, c) => {
    const n = Math.max(20, Math.ceil(Math.abs(a1 - a0) * r * 2));
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      const cap = Math.min(i, n - i);
      const eff = cap < 4 ? (cap / 4) * th : th;
      for (let dr = -eff; dr <= eff; dr += 0.5) {
        setPx(arr, cx + Math.cos(a) * (r + dr), cy + Math.sin(a) * (r + dr), c);
      }
    }
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const t = f % 24;
    const pressed = t >= 2 && t <= 5 ? 9 : (t === 1 || t === 6 ? 4.5 : 0);
    const shake = t >= 4 && t <= 11 ? [0, 2.5, -2.5, 2.2, -2.2, 0, 1.8, 0][t - 4] : 0;
    const cx = 78 + shake;

    // 1. Stepped heavy cast-iron base plate with crisp white bevel rim lines
    layer((tb) => {
      for (let y = 114; y <= 135; y++) {
        let hw = 49;
        if (y < 117) hw = 46;
        else if (y >= 122 && y <= 130) hw = 52;
        else if (y > 130 && y < 134) hw = 49;
        else if (y >= 134) hw = 45;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / hw;
          let l = 0.22 - u * 0.16;
          if (y === 117 || y === 124) l = u < 0.3 ? 0.96 : 0.45;
          if (y >= 132) l = 0.04;
          setPx(tb, 78 + dx, y, ink(clamp(l), 78 + dx, y));
        }
      }
      // Decorative bright trim groove line above base
      for (let dx = -43; dx <= 43; dx++) {
        setPx(tb, 78 + dx, 111, (Math.abs(dx) & 3) < 2 ? 2 : 1);
        setPx(tb, 78 + dx, 112, 1);
      }
    }, 3);

    // 2. Glossy brass bell dome with specular arc & bounce light
    const sqY = t >= 3 && t <= 5 ? 2.5 : 0;
    const domeBase = 110, rx = 45 + sqY * 1.6, ry = 47 - sqY * 2.4;
    layer((tb) => {
      for (let y = 58; y <= domeBase; y++) {
        const dy = y - domeBase, v = dy / ry;
        if (v < -1) continue;
        const hw = rx * Math.sqrt(Math.max(0, 1 - v * v));
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / rx;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v * 0.85)));
          let l = 0.3 - 0.36 * u - 0.34 * v + 0.62 * z;
          if (t >= 4 && t <= 7) l += 0.18;
          // Crisp pure-white curved specular highlight crescent on upper-left dome
          if (u > -0.64 && u < -0.18 && v > -0.8 && v < -0.22) l = 1.0;
          // Warm lower reflected horizon band
          if (v > -0.22 && v < -0.06 && u > -0.85 && u < 0.72) l = 0.88 - Math.abs(u) * 0.25;
          if (y >= domeBase - 3) l = 0.06;
          let c = ink(clamp(l), cx + dx, y);
          // Fine contour hatching in shaded lower-right flank
          if (u > 0.35 && v > -0.6 && ((Math.round(dx + y) % 5) === 0)) c = 1;
          setPx(tb, cx + dx, y, c);
        }
      }
      // Small crown screw flange collar
      for (let y = 62 + sqY; y <= 67 + sqY; y++) {
        for (let dx = -12; dx <= 12; dx++) {
          setPx(tb, cx + dx, y, dx < 2 && y < 65 + sqY ? 2 : 1);
        }
      }
    }, 3);

    // 3. Plunger stem + rounded mushroom push button
    layer((tb) => {
      const pyTop = 43 + pressed;
      for (let y = pyTop + 12; y <= 66 + sqY; y++) {
        for (let dx = -5; dx <= 5; dx++) {
          setPx(tb, cx + dx, y, dx >= -3 && dx <= -1 ? 2 : 1);
        }
      }
      for (let y = pyTop; y <= pyTop + 12; y++) {
        const dy = (y - (pyTop + 6)) / 6.4;
        const hw = Math.sqrt(Math.max(0, 1 - dy * dy)) * 15;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const u = dx / 15;
          let l = 0.72 - u * 0.36 - (y - pyTop) * 0.04;
          if (y >= pyTop + 2 && y <= pyTop + 4 && dx >= -8 && dx <= 0) l = 1.0;
          setPx(tb, cx + dx, y, ink(clamp(l), cx + dx, y));
        }
      }
    }, 3);

    // 4. Radiating crisp black-outlined white sound-wave arcs
    const w1 = t - 3;
    if (w1 >= 0 && w1 <= 15) {
      const r1 = 44 + w1 * 1.15;
      const th1 = w1 < 9 ? 3.2 : 1.9;
      layer((tb) => {
        drawArc(tb, 78, 76, r1, Math.PI * 1.13, Math.PI * 1.41, th1, 2);
        drawArc(tb, 78, 76, r1, -Math.PI * 0.41, -Math.PI * 0.13, th1, 2);
      }, 2);
    }
    const w2 = t - 8;
    if (w2 >= 0 && w2 <= 13) {
      const r2 = 42 + w2 * 1.1;
      layer((tb) => {
        drawArc(tb, 78, 76, r2, Math.PI * 1.17, Math.PI * 1.37, 2.2, 2);
        drawArc(tb, 78, 76, r2, -Math.PI * 0.37, -Math.PI * 0.17, 2.2, 2);
      }, 2);
    }
    // Chime pop star above button
    if (t >= 4 && t <= 12) {
      const sr = [2, 4, 6, 8, 6, 4, 3, 2, 0][t - 4];
      if (sr >= 2) sparkle(78, 25, sr);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tool_iron_bell_mono;
},
function(){
const ui_folder_new_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const roundBox = (x, y, x0, y0, x1, y1, r) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const openAmt = Math.sin(ph - 0.5) * 0.5 + 0.5;
    const openPx = Math.round(openAmt * 7);
    const popT = f % 24;
    const pop = popT < 8 ? Math.sin((popT / 8) * Math.PI) : 0;
    const bScale = 1 + pop * 0.13;
    const bLift = Math.round(pop * -5);

    // 1. Rear folder shell with top-left rounded index tab & dark cavity
    layer((t) => {
      for (let y = 26; y <= 125; y++) {
        for (let x = 20; x <= 122; x++) {
          const inTab = roundBox(x, y, 20, 28, 66, 56, 9);
          const inMain = roundBox(x, y, 20, 42, 122, 123, 9);
          if (!inTab && !inMain) continue;
          let l = 0.72 - ((y - 28) / 92) * 0.24 - ((x - 20) / 102) * 0.1;
          if (y <= 34 && x < 62) l = 0.96;
          if (y >= 44 && y <= 48 && x >= 62) l = 0.94;
          setPx(t, x, y, ink(clamp(l), x, y));
        }
      }
      // Deep recessed dark ink pocket interior
      for (let y = 48; y <= 74; y++) {
        for (let x = 27; x <= 115; x++) {
          setPx(t, x, y, ((x + y) % 5 === 0) ? 2 : 1);
        }
      }
    }, 3);

    // 2. Crisp white document sheet rising slightly as folder opens
    const sheetLift = Math.round(openAmt * 8);
    layer((t) => {
      for (let y = 42 - sheetLift; y <= 88; y++) {
        for (let x = 32; x <= 110; x++) {
          if (!roundBox(x, y, 32, 42 - sheetLift, 110, 90, 5)) continue;
          setPx(t, x, y, 2);
        }
      }
      // Neat decorative ink content lines (no text)
      for (let y = 50 - sheetLift; y <= 52 - sheetLift; y++) for (let x = 42; x <= 86; x++) setPx(t, x, y, 1);
      for (let y = 57 - sheetLift; y <= 59 - sheetLift; y++) for (let x = 42; x <= 98; x++) setPx(t, x, y, (x & 1) ? 1 : 2);
    }, 2);

    // 3. Sunny bright halftone front folder flap tilting forward gently
    const flapTop = 57 + openPx;
    const flapSkew = openPx * 0.85;
    layer((t) => {
      for (let y = flapTop; y <= 124; y++) {
        const ty = (y - flapTop) / (124 - flapTop || 1);
        const sp = Math.round((1 - ty) * flapSkew);
        const lx0 = 20 - sp, lx1 = 122 + sp;
        for (let x = lx0; x <= lx1; x++) {
          if (!roundBox(x, y, lx0, flapTop, lx1, 124, 9)) continue;
          const u = (x - lx0) / (lx1 - lx0 || 1);
          let l = 0.86 - u * 0.24 - ty * 0.26;
          if (y <= flapTop + 4) l = 1.0;
          else if (y <= flapTop + 7) l = 0.92 - u * 0.14;
          if (y >= 117) l -= 0.22;
          // Crisp diagonal light sheen sweep across front flap
          if (f < 26 && Math.abs((x + y * 0.7) - (f * 5.6 + 22)) < 7) l = 1.0;
          let c = ink(clamp(l), x, y);
          // Delicate horizontal engraving line near bottom edge
          if (y >= 110 && y <= 112 && x >= 32 && x <= 108) c = 1;
          else if (y >= 113 && y <= 115 && x >= 32 && x <= 108) c = 2;
          // Fine diagonal shading hatch in bottom-right corner
          if (u > 0.65 && ty > 0.62 && ((x + y) % 5 === 0)) c = 1;
          setPx(t, x, y, c);
        }
      }
    }, 3);

    // 4. Crisp dark-ink circular `+` badge popping proudly at lower-right
    const bcx = 113, bcy = 109 + bLift;
    const br = 24 * bScale;
    layer((t) => {
      for (let y = Math.floor(bcy - br - 1); y <= Math.ceil(bcy + br + 1); y++) {
        for (let x = Math.floor(bcx - br - 1); x <= Math.ceil(bcx + br + 1); x++) {
          const dx = x - bcx, dy = y - bcy;
          const d = Math.hypot(dx, dy);
          if (d > br) continue;
          const u = dx / br, v = dy / br;
          const z = Math.sqrt(Math.max(0, 1 - Math.min(0.99, u * u + v * v)));
          let l = 0.08 - 0.18 * u - 0.18 * v + 0.24 * z;
          if (pop > 0.45) l += 0.12;
          // Glossy curved white rim highlight arc on upper-left outer rim
          if (d > br - 6.8 && d < br - 3.2 && u < -0.2 && v < -0.2) l = 1.0;
          setPx(t, x, y, ink(clamp(l), x, y));
        }
      }
      // Thick crisp pure-white `+` mark centered inside badge
      const arm = Math.round(11.5 * bScale), th = 4.6;
      for (let dy = -arm; dy <= arm; dy++) for (let dx = -th; dx <= th; dx++) setPx(t, bcx + dx, bcy + dy, 2);
      for (let dx = -arm; dx <= arm; dx++) for (let dy = -th; dy <= th; dy++) setPx(t, bcx + dx, bcy + dy, 2);
    }, 3);

    // 5. Crisp celebration sparkles
    const s1 = (f - 3 + 48) % 48;
    if (s1 < 9) sparkle(131, 82, [0, 2, 4, 6, 5, 3, 2, 0, 0][s1]);
    const s2 = (f - 27 + 48) % 48;
    if (s2 < 9) sparkle(31, 21, [0, 2, 4, 5, 4, 2, 0, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_folder_new_mono;
},
function(){
const ui_file_pdf_doc_mono = (() => {
  const S = 156, N = S * S;
  const K = 0xff1a1010, W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);
  const tmp = new Uint8Array(N);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const ink = (lum, x, y) => (lum > bayer(x, y) ? 2 : 1);
  const setPx = (arr, x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) arr[iy * S + ix] = c;
  };
  const layer = (fn, edge = 2) => {
    tmp.fill(0);
    fn(tmp);
    if (edge > 0) {
      const r2 = edge * edge + 0.4;
      for (let y = 4; y <= S - 5; y++) {
        const row = y * S;
        for (let x = 4; x <= S - 5; x++) {
          const i = row + x;
          if (!tmp[i]) continue;
          if (tmp[i - 1] && tmp[i + 1] && tmp[i - S] && tmp[i + S]) continue;
          for (let dy = -edge; dy <= edge; dy++) {
            for (let dx = -edge; dx <= edge; dx++) {
              if (dx * dx + dy * dy <= r2) {
                const j = i + dy * S + dx;
                if (j >= 0 && j < N && !tmp[j]) buf[j] = 1;
              }
            }
          }
        }
      }
    }
    for (let i = 0; i < N; i++) if (tmp[i]) buf[i] = tmp[i];
  };
  const sparkle = (cx, cy, r) => {
    if (r < 2) return;
    const x0 = Math.round(cx), y0 = Math.round(cy);
    layer((t) => {
      for (let k = -r; k <= r; k++) { setPx(t, x0 + k, y0, 2); setPx(t, x0, y0 + k, 2); }
      const c = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -c; dy <= c; dy++) for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) + Math.abs(dy) <= c + 1) setPx(t, x0 + dx, y0 + dy, 2);
    }, 2);
  };

  function drawScene(f) {
    const bob = Math.round(Math.sin((f / 48) * Math.PI * 2) * 2.5);
    const x0 = 29, x1 = 124, y0 = 19 + bob, y1 = 133 + bob;
    const fold = 30;

    // 1. Crisp paper document sheet with cut top-right dog-ear corner
    layer((t) => {
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (x > x1 - fold && y < y0 + fold && (x - (x1 - fold)) > (y - y0)) continue;
          if (x < x0 + 7 && y < y0 + 7 && (x0 + 7 - x) ** 2 + (y0 + 7 - y) ** 2 > 50) continue;
          if (x < x0 + 7 && y > y1 - 7 && (x0 + 7 - x) ** 2 + (y - (y1 - 7)) ** 2 > 50) continue;
          if (x > x1 - 7 && y > y1 - 7 && (x - (x1 - 7)) ** 2 + (y - (y1 - 7)) ** 2 > 50) continue;

          let l = 1.0;
          // Crisp lower & right beveled shadow edge on paper
          if (y >= y1 - 7) l = 0.72 - ((y - (y1 - 7)) / 7) * 0.4;
          else if (x >= x1 - 5) l = 0.78;
          // Crisp cast shadow band directly underneath folded corner
          if (x >= x1 - fold - 2 && y >= y0 + fold && y <= y0 + fold + 9) {
            l = Math.min(l, 0.35 + ((y - (y0 + fold)) / 9) * 0.65);
          }
          setPx(t, x, y, ink(clamp(l), x, y));
        }
      }

      // Bold dark-ink rounded header band with animated white sheen sweep
      for (let y = y0 + 22; y <= y0 + 37; y++) {
        for (let x = x0 + 12; x <= x1 - 36; x++) {
          if ((x <= x0 + 13 || x >= x1 - 37) && (y === y0 + 22 || y === y0 + 37)) continue;
          const sw = f < 18 ? Math.abs(x - (x0 + 10 + f * 4.2)) : 99;
          let c = 1;
          if (sw < 5.5) c = 2;
          else if (y === y0 + 24 && x > x0 + 15 && x < x1 - 39) c = ink(0.45, x, y);
          setPx(t, x, y, c);
        }
      }

      // Neat horizontal layout lines lighting sequentially top-to-bottom
      const bars = [
        { y: y0 + 51, w: 69 },
        { y: y0 + 65, w: 60 },
        { y: y0 + 79, w: 69 },
        { y: y0 + 93, w: 43 }
      ];
      bars.forEach((bar, b) => {
        const phase = (f - b * 7 + 48) % 48;
        const lit = phase < 12;
        for (let dy = 0; dy < 7; dy++) {
          for (let x = x0 + 12; x <= x0 + 12 + bar.w; x++) {
            let c;
            if (lit) {
              const dist = Math.abs(x - (x0 + 12 + (phase / 12) * bar.w));
              c = dist < 9 ? 2 : 1;
              if (dy === 0 || dy === 6) c = 1;
            } else {
              c = dy === 0 || dy === 6 ? 1 : ink(0.42 + (dy === 2 ? 0.25 : 0), x, bar.y + dy);
            }
            setPx(t, x, bar.y + dy, c);
          }
        }
      });

      // Decorative rounded dark corner badge square beside shortest bottom line
      for (let dy = 0; dy < 11; dy++) {
        for (let dx = 0; dx < 11; dx++) {
          if ((dx === 0 || dx === 10) && (dy === 0 || dy === 10)) continue;
          setPx(t, x1 - 24 + dx, y0 + 91 + dy, dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4 ? 2 : 1);
        }
      }
    }, 3);

    // 2. Folded dog-ear triangular flap at top-right with crisp glint
    layer((t) => {
      const fx0 = x1 - fold, fy1 = y0 + fold;
      const glint = f >= 18 && f < 34 ? f - 18 : -20;
      for (let y = y0; y <= fy1; y++) {
        for (let x = fx0; x <= x1; x++) {
          if (x - fx0 > y - y0) continue;
          let l = 0.62 + ((x - fx0) / fold) * 0.25 + ((fy1 - y) / fold) * 0.14;
          if (Math.abs((x - fx0) - (y - y0)) <= 2.4) l = 1.0;
          if (y >= fy1 - 2) l = 0.22;
          if (glint >= 0 && Math.abs((x + y) - (fx0 + fy1 - 14 + glint * 2.2)) < 4.5) l = 1.0;
          let c = ink(clamp(l), x, y);
          if (l < 0.75 && ((x + y) % 4 === 0)) c = 1;
          setPx(t, x, y, c);
        }
      }
    }, 3);

    // 3. Sparkle popping on folded dog-ear corner
    const s1 = (f - 22 + 48) % 48;
    if (s1 < 9) sparkle(108, 33 + bob, [0, 2, 4, 6, 8, 6, 4, 2, 0][s1]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    drawScene(f);
    for (let i = 0; i < N; i++) out[i] = buf[i] === 2 ? W : buf[i] === 1 ? K : 0;
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_file_pdf_doc_mono;
}
]);
