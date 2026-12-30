// Hoạt hình ngắn minh họa quá trình, chạy lặp lại như một đoạn phim. Không dùng thư viện.
// ganChuyenDong(el, ma) dựng khung phim trong el và trả về hàm gỡ.
const D2R = Math.PI / 180;
const kep = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const em = (t, a, b) => { const x = kep((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const tron = (a, b, x) => a + (b - a) * x;
const so = x => Math.round(x * 100) / 100;
const DO = '#C5281C', XANH = '#1D4ED8', MUC = '#1B263B', XAM = '#475569', LUC = '#047857';
const chu = (x, y, s, o = {}) => `<text x="${so(x)}" y="${so(y)}" text-anchor="${o.neo || 'middle'}" font-size="${o.co || 17}" font-weight="${o.dam || 600}" fill="${o.mau || MUC}" opacity="${so(o.mo ?? 1)}">${s}</text>`;
const nhanCuc = (x, y, am, mo = 1) => mo < 0.02 ? '' : `<g opacity="${so(mo)}"><rect x="${so(x - 19)}" y="${so(y - 14)}" width="38" height="28" rx="14" fill="${am ? DO : XANH}"/>${chu(x, y + 6, am ? 'δ−' : 'δ+', { mau: '#fff', dam: 700 })}</g>`;
const net = (x1, y1, x2, y2, mau, day, mo = 1) => mo < 0.02 ? '' : `<line x1="${so(x1)}" y1="${so(y1)}" x2="${so(x2)}" y2="${so(y2)}" stroke="${mau}" stroke-width="${day}" stroke-dasharray="${day * 2.2} ${day * 1.6}" opacity="${so(mo)}"/>`;
const muiTen = (x1, y1, x2, y2, mau, mo = 1, day = 3) => { if (mo < 0.02) return ''; const g = Math.atan2(y2 - y1, x2 - x1), d = 11, p = a => `${so(x2 - d * Math.cos(g + a))},${so(y2 - d * Math.sin(g + a))}`; return `<g opacity="${so(mo)}"><line x1="${so(x1)}" y1="${so(y1)}" x2="${so(x2 - 6 * Math.cos(g))}" y2="${so(y2 - 6 * Math.sin(g))}" stroke="${mau}" stroke-width="${day}"/><polygon points="${so(x2)},${so(y2)} ${p(0.45)} ${p(-0.45)}" fill="${mau}"/></g>`; };
// quả cầu có độ bóng. Màu: [sáng, đậm, chữ]
const CAU = { H: ['#FFFFFF', '#A9B6C8', MUC], O: ['#FF9A90', '#B3201A', '#fff'], Cl: ['#8FE0A3', '#1C6B31', '#fff'], Zn: ['#C3CDD8', '#4A5D6B', '#fff'], Cu: ['#F0B48C', '#A0501F', '#fff'], 'Zn²⁺': ['#C3CDD8', '#4A5D6B', '#fff'], 'Cu²⁺': ['#8FB8F5', '#1D55B8', '#fff'], 'Na⁺': ['#C4B2FF', '#5B35C9', '#fff'], 'Cl⁻': ['#8FE0A3', '#1C6B31', '#fff'], 'CH₄': ['#AEB9C7', '#475569', '#fff'] };
const boDinh = id => '<defs>' + Object.keys(CAU).map((k, i) => `<radialGradient id="${id}c${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${CAU[k][0]}"/><stop offset="1" stop-color="${CAU[k][1]}"/></radialGradient>`).join('') + '</defs>';
const cau = (id, kh, x, y, r, mo = 1) => `<g opacity="${so(mo)}"><circle cx="${so(x)}" cy="${so(y)}" r="${r}" fill="url(#${id}c${Object.keys(CAU).indexOf(kh)})" stroke="#334155" stroke-opacity=".35"/>${chu(x, y + r * 0.32, kh, { co: Math.max(13, r * (kh.length > 2 ? 0.72 : 0.9)), mau: CAU[kh][2], dam: 700 })}</g>`;
const que = (x1, y1, x2, y2) => `<line x1="${so(x1)}" y1="${so(y1)}" x2="${so(x2)}" y2="${so(y2)}" stroke="#7C8A9C" stroke-width="7"/><line x1="${so(x1)}" y1="${so(y1)}" x2="${so(x2)}" y2="${so(y2)}" stroke="#D5DCE5" stroke-width="2.5"/>`;

// đám mây electron: n electron chuyển động, lech từ 0 đến 1 là mức dồn sang phải
function mayElectron(id, x, y, R, n, mau, lech, T, kh, re = 5) {
  let s = `<defs><linearGradient id="${id}"><stop offset="0" stop-color="${XANH}" stop-opacity="${so(0.38 * lech)}"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="${DO}" stop-opacity="${so(0.38 * lech)}"/></linearGradient></defs><circle cx="${so(x)}" cy="${y}" r="${R}" fill="#EEF3F9"/><circle cx="${so(x)}" cy="${y}" r="${R}" fill="url(#${id})" stroke="#94A3B8" stroke-width="2"/>`;
  const hn = n < 3 ? 13 : Math.min(19, R * 0.24);
  for (let i = 0; i < n; i++) {
    const r0 = n < 3 ? 0.62 : Math.sqrt(tron(0.13, 0.84, (i + 0.5) / n)), g = i * (n < 3 ? Math.PI : 2.39996) + T * (0.55 + 0.35 * (i % 3)) * (n > 2 && i % 2 ? -1 : 1);
    let px = r0 * Math.cos(g), py = r0 * Math.sin(g);
    const d2 = px * px + py * py; px += lech * 0.55 * (0.83 - d2);
    const d = Math.hypot(px, py), m = (hn + re + 1) / R; if (d < m) { px = px / (d || 1) * m; py = py / (d || 1) * m; }
    s += `<circle cx="${so(x + px * R)}" cy="${so(y + py * R)}" r="${re}" fill="${mau}" stroke="#fff" stroke-width="1"/>`;
  }
  return s + `<circle cx="${so(x)}" cy="${y}" r="${so(hn)}" fill="${MUC}"/>${chu(x, y + hn * 0.33, kh, { co: Math.max(13, hn * 0.95), mau: '#fff', dam: 700 })}`;
}

function vdw(id, t, T) {
  const a = em(t, 0.22, 0.36), b = em(t, 0.42, 0.56), h = em(t, 0.66, 0.86), het = 1, x1 = tron(140, 176, h), x2 = tron(460, 424, h), y = 135, R = 88;
  return mayElectron(id + 'a', x1, y, R, 18, '#0E7490', a * het, T, 'Ar') + mayElectron(id + 'b', x2, y, R, 18, '#0E7490', b * het, T + 7, 'Ar')
    + net(x1 + R + 4, y, x2 - R - 4, y, XANH, 3, em(t, 0.6, 0.68)) + nhanCuc(x1 - 56, 254, false, a) + nhanCuc(x1 + 56, 254, true, a) + nhanCuc(x2 - 56, 254, false, b) + nhanCuc(x2 + 56, 254, true, b)
    + muiTen(x1 - 30, 28, x1 + 34, 28, DO, em(t, 0.64, 0.7)) + muiTen(x2 + 30, 28, x2 - 34, 28, DO, em(t, 0.64, 0.7));
}
function heXe(id, t, T) {
  const a = em(t, 0.3, 0.46), h = em(t, 0.6, 0.82);
  const cap = (k, x0, R, n, mau, kh, l, g, day, re) => { const xa = x0 - R - g, xb = x0 + R + g; return mayElectron(id + k + 'a', xa, 118, R, n, mau, l, T, kh, re) + mayElectron(id + k + 'b', xb, 118, R, n, mau, l, T + 5, kh, re) + net(xa + R + 2, 118, xb - R - 2, 118, XANH, day, em(t, 0.5, 0.6)); };
  return cap('h', 120, 34, 2, '#0284C7', 'He', a * 0.18, tron(15, 13, h), 1.6, 4.5) + cap('x', 418, 74, 54, '#1D4ED8', 'Xe', a, tron(24, 11, h), 4, 3.6)
    + `<line x1="238" y1="30" x2="238" y2="288" stroke="#E2E8F0" stroke-width="2"/>`
    + chu(120, 226, 'He: 2 electron') + chu(120, 250, 'sôi ở −269 °C', { mau: XAM, dam: 500 }) + chu(418, 226, 'Xe: 54 electron') + chu(418, 250, 'sôi ở −108 °C', { mau: XAM, dam: 500 })
    + chu(120, 280, 'lệch rất ít, hút rất yếu', { co: 15, mau: XANH, mo: em(t, 0.6, 0.7) }) + chu(418, 280, 'lệch nhiều, hút mạnh hơn', { co: 15, mau: XANH, mo: em(t, 0.6, 0.7) });
}
function hcl(id, t, T) {
  const q = em(t, 0.2, 0.48), h = em(t, 0.6, 0.82), lac = (1 - q) * 1;
  const pt = (x, y, g0, pha) => { const g = tron(g0, 0, q) * D2R + lac * 0.35 * Math.sin(T * 1.7 + pha) + (1 - lac) * 0.03 * Math.sin(T * 3 + pha), c = Math.cos(g), s = Math.sin(g), n = em(t, 0.02, 0.1), H = [x - 46 * c, y - 46 * s], C = [x + 26 * c, y + 26 * s]; return { H, C, ve: que(...H, ...C) + cau(id, 'Cl', C[0], C[1], 42) + cau(id, 'H', H[0], H[1], 24) + nhanCuc(H[0] - 46 * s, H[1] + 46 * c, false, n) + nhanCuc(C[0] - 64 * s, C[1] + 64 * c, true, n) }; };
  const y = 122, d = tron(156, 122, h), A = pt(300 - d, y, -130, 0), B = pt(300 + d, y, 150, 2);
  return boDinh(id) + net(A.C[0] + 44, A.C[1], B.H[0] - 26, B.H[1], XANH, 3.5, em(t, 0.5, 0.6)) + A.ve + B.ve
    + muiTen(300 - d - 30, 34, 300 - d + 34, 34, DO, em(t, 0.6, 0.66)) + muiTen(300 + d + 30, 34, 300 + d - 34, 34, DO, em(t, 0.6, 0.66));
}
// phân tử nước: g là hướng của liên kết O–H thứ nhất, liên kết kia lệch 104,5 độ
const nuoc = (id, x, y, g, o = {}) => {
  const k = o.k || 1, L = 50 * k, ds = [g, g + (o.chieu || 1) * 104.5].map(a => [x + L * Math.cos(a * D2R), y + L * Math.sin(a * D2R)]);
  const giua = g + (o.chieu || 1) * 52.25 + 180, cap = o.cap ? [-40, 40].map(z => { const a = (giua + z) * D2R, cx = x + 38 * k * Math.cos(a), cy = y + 38 * k * Math.sin(a); return `<g transform="rotate(${so(giua + z)} ${so(cx)} ${so(cy)})" opacity="${so(o.cap)}"><ellipse cx="${so(cx)}" cy="${so(cy)}" rx="${17 * k}" ry="${11 * k}" fill="#FDE9A9" stroke="#D9A31A"/><circle cx="${so(cx + 3)}" cy="${so(cy - 4.5)}" r="3" fill="${DO}"/><circle cx="${so(cx + 3)}" cy="${so(cy + 4.5)}" r="3" fill="${DO}"/></g>`; }).join('') : '';
  return { h: ds, ve: cap + ds.map(p => que(x, y, ...p)).join('') + cau(id, 'O', x, y, 27 * k) + ds.map(p => cau(id, 'H', p[0], p[1], 17 * k)).join('') };
};
function hbond(id, t, T) {
  const q = em(t, 0.22, 0.5), h = em(t, 0.55, 0.78), l = 1 - q, d = tron(330, 278, h), xa = 300 - d / 2 - 8, xb = xa + d;
  const ga = tron(-70, 0, q) + l * 12 * Math.sin(T * 1.5) + 1.5 * Math.sin(T * 3), gb = tron(83, -12.25, q) + l * 12 * Math.sin(T * 1.3 + 2) + 1.5 * Math.sin(T * 2.7);
  const A = nuoc(id, xa, 130, ga, { cap: 1 }), B = nuoc(id, xb, 130, gb, { cap: 1 }), na = (ga - 62) * D2R, nb = (gb + 147) * D2R;
  const n = em(t, 0.04, 0.12);
  return boDinh(id) + net(A.h[0][0] + 20, A.h[0][1], xb - 58, 130, DO, 5, em(t, 0.52, 0.62)) + A.ve + B.ve + nhanCuc(A.h[0][0] + 38 * Math.cos(na), A.h[0][1] + 38 * Math.sin(na), false, n) + nhanCuc(xb + 62 * Math.cos(nb), 130 + 62 * Math.sin(nb), true, n)
    + chu((A.h[0][0] + xb - 38) / 2 + 6, 226, 'liên kết hydrogen', { co: 16, mau: DO, mo: em(t, 0.62, 0.7) });
}
function soi(id, t, T) {
  const nong = em(t, 0.2, 0.85), v = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], tach = [0.62, 0.52, 0.58, 0.8, 0.72, 0.76];
  const o = v.map(([c, r], i) => { const b = em(t, tach[i] - 0.1, tach[i] + 0.02), len = kep((t - tach[i]) / 0.3), rung = 1.5 + 6 * nong; return { b, len, x: 105 + c * 122 + r * 0 + rung * Math.sin(T * (7 + i) + i) * 0.5 + ((c - 1) * 34 + r * 62) * len, y: 140 + r * 84 + rung * Math.cos(T * (8 + i) + i * 2) * 0.4 - len * 88, g: (r ? 0 : 8) + len * 70 * Math.sin(T * 1.2 + i) }; });
  const pt = o.map((p, i) => nuoc(id, p.x, p.y, p.g, { k: 0.72 }));
  const noi = [[0, 1], [1, 2], [3, 4], [4, 5]].map(([a, b]) => net(pt[a].h[0][0] + 12, pt[a].h[0][1], o[b].x - 20, o[b].y, DO, 4, 1 - Math.max(o[a].b, o[b].b))).join('') + [[0, 3], [1, 4], [2, 5]].map(([a, b]) => net(pt[a].h[1][0], pt[a].h[1][1] + 12, o[b].x, o[b].y - 20, DO, 4, 1 - Math.max(o[a].b, o[b].b))).join('');
  const doC = Math.round(tron(25, 100, kep(nong * 1.25)));
  return boDinh(id) + noi + pt.map(p => p.ve).join('') + nhietKe(doC, kep(nong * 1.25));
}
const nhietKe = (nhiet, muc) => { const cot = tron(22, 128, muc); return `<rect x="505" y="58" width="24" height="170" rx="12" fill="#fff" stroke="#64748B" stroke-width="2"/><rect x="512" y="${so(212 - cot)}" width="10" height="${so(cot + 20)}" fill="${DO}"/><circle cx="517" cy="240" r="20" fill="${DO}" stroke="#64748B" stroke-width="2"/>${chu(517, 44, nhiet + ' °C', { co: 18 })}`; };
function soiCH4(id, t, T) {
  const nong = em(t, 0.15, 0.55), o = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const i = r * 4 + c, m = 0.45 + r * 0.11 + ((c * 7) % 4) * 0.015, l = kep((t - m) / 0.28), g = 2 + 5 * nong; o.push({ r, c, b: em(t, m - 0.08, m + 0.02), x: 80 + c * 82 + (r % 2) * 41 + g * 0.6 * Math.sin(T * (6 + i % 4) + i) + l * (c - 1) * 20, y: 118 + r * 66 + g * 0.6 * Math.cos(T * (7 + i % 3) + i * 2) - l * 75 }); }
  let s = boDinh(id);
  o.forEach((a, i) => o.forEach((b, j) => { const cung = a.r === b.r && b.c === a.c + 1, duoi = b.r === a.r + 1 && Math.abs((b.c - a.c) * 82 + ((b.r % 2) - (a.r % 2)) * 41) < 42; if (j > i && (cung || duoi)) s += net(a.x, a.y, b.x, b.y, XANH, 2.6, 1 - Math.max(a.b, b.b)); }));
  return s + o.map(a => cau(id, 'CH₄', a.x, a.y, 24)).join('') + nhietKe(String(Math.round(tron(-175, -162, nong))).replace('-', '−'), nong * 0.8);
}
// lưới ion Na⁺, Cl⁻ xen kẽ
const ION = [['Na⁺', 17], ['Cl⁻', 25]];
function ncNaCl(id, t, T) {
  const nong = em(t, 0.12, 0.6); let s = boDinh(id), ds = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const i = r * 7 + c, l = em(t, 0.5 + (3 - r) * 0.02 + (c % 3) * 0.02, 0.95), g = 1 + 5 * nong; ds.push({ r, c, l, x: 78 + c * 56 + g * 0.7 * Math.sin(T * (6 + i % 5) + i) + l * (16 * Math.sin(i * 2.4 + T * 0.9)), y: 72 + r * 56 + g * 0.7 * Math.cos(T * (7 + i % 4) + i) + l * (13 * Math.cos(i * 1.7 + T * 0.8)) }); }
  ds.forEach((a, i) => { if (a.c < 6) { const b = ds[i + 1]; s += `<line x1="${so(a.x)}" y1="${so(a.y)}" x2="${so(b.x)}" y2="${so(b.y)}" stroke="#94A3B8" stroke-width="2.5" opacity="${so(1 - em(t, 0.42, 0.62))}"/>`; } if (a.r < 3) { const b = ds[i + 7]; s += `<line x1="${so(a.x)}" y1="${so(a.y)}" x2="${so(b.x)}" y2="${so(b.y)}" stroke="#94A3B8" stroke-width="2.5" opacity="${so(1 - em(t, 0.42, 0.62))}"/>`; } });
  return s + ds.map(a => { const k = ION[(a.r + a.c) % 2]; return cau(id, k[0], a.x, a.y, k[1]); }).join('') + nhietKe(Math.round(tron(25, 801, nong)), nong * 0.8);
}
function gion(id, t, T) {
  const d = 58, truot = em(t, 0.22, 0.48) * d, tach = em(t, 0.6, 0.85), day = em(t, 0.48, 0.54); let s = boDinh(id);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) { const k = ION[(r + c) % 2], tr = r < 2; s += cau(id, k[0], 96 + c * d + (tr ? truot + tach * 16 : 0), 72 + r * d + (tr ? -tach * 26 : tach * 18) + (day > 0 && t < 0.62 ? 1.5 * Math.sin(T * 40) * day : 0), k[1] - 1); }
  return s + muiTen(20, 72 + d / 2 - tach * 26, 66, 72 + d / 2 - tach * 26, DO, em(t, 0.14, 0.2) * (1 - em(t, 0.5, 0.56)), 5) + (day > 0 ? [0, 2, 4].map(c => { const x = 96 + (c + 1.5) * d; return muiTen(x, 159, x, 138 - tach * 10, DO, day * (1 - tach * 0.2)) + muiTen(x, 159, x, 180 + tach * 6, DO, day * (1 - tach * 0.2)); }).join('') : '');
}
function znCu(id, t, T) {
  const V = [0, 1, 2], nhip = V.map(i => kep((t - 0.12 - i * 0.27) / 0.27)), yy = [128, 178, 228];
  let s = boDinh(id) + `<path d="M150 60V262Q150 278 166 278H514Q530 278 530 262V60" fill="none" stroke="#64748B" stroke-width="3"/><path d="M152 92H528V262Q528 276 514 276H166Q152 276 152 262Z" fill="#5B9BF0" fill-opacity="${so(0.38 - 0.24 * em(t, 0.2, 0.95))}"/><rect x="196" y="34" width="66" height="232" rx="4" fill="#8E9CAA" stroke="#4A5D6B" stroke-width="2"/>${chu(229, 24, 'thanh Zn', { co: 15 })}${chu(424, 70, 'dung dịch CuSO₄', { co: 15, mau: XAM })}`;
  V.forEach(i => { // Cu²⁺ tới gần, nhận 2e thành Cu bám vào thanh; Zn thành Zn²⁺ đi ra
    const p = nhip[i], y = yy[i], toi = em(p, 0, 0.3), nhan = em(p, 0.32, 0.58), ra = em(p, 0.6, 1), nhp = 4 * Math.sin(T * 1.6 + i * 2);
    const cx = tron(440, 296, toi) - 13 * em(p, 0.58, 0.7), cy = y - 13 + nhp * (1 - toi), zx = tron(238, 372 + i * 34, ra), zy = y + 14 + (nhp) * ra;
    s += (p < 0.58 ? cau(id, 'Cu²⁺', cx, cy, 22) : cau(id, 'Cu', cx, cy, 19)) + (p < 0.58 ? cau(id, 'Zn', zx, zy, 19) : cau(id, 'Zn²⁺', zx, zy, 21));
    if (p > 0.3 && p < 0.6) [0, 1].forEach(k => { const z = em(nhan, k * 0.2, 0.8 + k * 0.2), ex = tron(238, 296, z), ey = tron(y + 14, y - 13, z) - 26 * Math.sin(Math.PI * z) - k * 3; s += `<circle cx="${so(ex)}" cy="${so(ey)}" r="8.5" fill="#4A5D6B" stroke="#fff" stroke-width="1.5"/>${chu(ex, ey + 4.5, 'e', { co: 13, mau: '#fff', dam: 700 })}`; });
  });
  return s + chu(340, 306, 'Zn → Zn²⁺ + 2e', { neo: 'end', co: 17, mau: '#33485A' }) + chu(372, 306, 'Cu²⁺ + 2e → Cu', { neo: 'start', co: 17, mau: '#A0501F' });
}
// xen phủ orbital
const XP = { ss: ['s', 's', 'liên kết σ', 84], sp: ['s', 'p', 'liên kết σ', 84], pp: ['p', 'p', 'liên kết σ', 84], pi: ['P', 'P', 'liên kết π', 74] };
const xenPhu = loai => (id, t) => {
  const [a, b, ten] = XP[loai], h = em(t, 0.02, 0.62), y = 130;
  const tam = { ss: [150, 47], sp: [165, 66], pp: [172, 84], pi: [150, 22] }[loai], d = tron(tam[0], tam[1], h), x1 = 300 - d, x2 = 300 + d;
  const thuy = (x, g, k = 1) => `<path transform="translate(${so(x)} ${y}) rotate(${g})" d="M0 0C${16 * k} ${-34 * k} ${84 * k} ${-46 * k} ${96 * k} 0C${84 * k} ${46 * k} ${16 * k} ${34 * k} 0 0Z"/>`;
  const hinh = (k, x, trai) => k === 's' ? `<circle cx="${so(x)}" cy="${y}" r="60"/>` : k === 'p' ? thuy(x, trai ? 0 : 180) + thuy(x, trai ? 180 : 0, 0.62) : thuy(x, -90) + thuy(x, 90);
  const A = hinh(a, x1, true), B = hinh(b, x2, false);
  return `<defs><clipPath id="${id}k">${A}</clipPath></defs><line x1="60" y1="${y}" x2="540" y2="${y}" stroke="#64748B" stroke-width="1.6" stroke-dasharray="6 5"/><g fill="#5B8DEF" fill-opacity=".62" stroke="#1D4ED8" stroke-width="1.6">${A}</g><g fill="#F2A07B" fill-opacity=".62" stroke="#C2542B" stroke-width="1.6">${B}</g><g clip-path="url(#${id}k)" fill="#15966B" fill-opacity="${so(0.95 * em(t, 0.3, 0.7))}">${B}</g>`
    + [x1, x2].map(x => `<circle cx="${so(x)}" cy="${y}" r="5" fill="${MUC}"/>`).join('') + chu(300, 268, ten, { co: 19, mau: LUC, mo: em(t, 0.62, 0.74) });
};
function cl2(id, t, T) {
  // bình cầu, hai bình rửa khí, bình thu; hạt khí chạy theo ống dẫn
  const mo = i => { const m = [[0, 0.27], [0.27, 0.52], [0.52, 0.77], [0.77, 1.01]][i]; return t >= m[0] && t < m[1]; };
  const binh = (x, mau, i) => `<path d="M${x - 40} 138H${x + 40}V262Q${x + 40} 272 ${x + 30} 272H${x - 30}Q${x - 40} 272 ${x - 40} 262Z" fill="#fff" fill-opacity=".6" stroke="${mo(i) ? '#C93C1B' : '#64748B'}" stroke-width="${mo(i) ? 3.5 : 2.2}"/><path d="M${x - 38} 196H${x + 38}V262Q${x + 38} 270 ${x + 30} 270H${x - 30}Q${x - 38} 270 ${x - 38} 262Z" fill="${mau}"/><rect x="${x - 30}" y="126" width="60" height="16" rx="4" fill="#B0713D"/>`;
  const ong = 'M108 118V74H222V240 M264 160V74H362V240 M404 160V74H502V252';
  let s = `<circle cx="108" cy="204" r="54" fill="#fff" stroke="${mo(0) ? '#C93C1B' : '#64748B'}" stroke-width="${mo(0) ? 3.5 : 2.2}"/><path d="M56 214A54 54 0 0 0 160 214Z" fill="#D8E27A"/><circle cx="96" cy="250" r="5" fill="#3F3A36"/><circle cx="112" cy="252" r="6" fill="#3F3A36"/><circle cx="126" cy="248" r="4.5" fill="#3F3A36"/><path d="M96 152V116H120V152" fill="#fff" stroke="#64748B" stroke-width="2.2"/><rect x="92" y="108" width="32" height="14" rx="4" fill="#B0713D"/><path d="M108 ${so(268 - 3 * Math.sin(T * 9))}Q121 284 108 294Q95 284 108 ${so(268 - 3 * Math.sin(T * 9))}Z" fill="#F59E0B"/>`
    + binh(243, '#CFE3F7', 1) + binh(383, '#E9E3F4', 2) + `<path d="M462 150V262Q462 272 472 272H532Q542 272 542 262V150" fill="#E3EE8E" fill-opacity="${so(0.75 * em(t, 0.6, 1))}" stroke="${mo(3) ? '#C93C1B' : '#64748B'}" stroke-width="${mo(3) ? 3.5 : 2.2}"/><rect x="466" y="138" width="72" height="16" rx="7" fill="#F1F5F9" stroke="#94A3B8"/>`
    + `<path d="${ong}" fill="none" stroke="#64748B" stroke-width="9"/><path d="${ong}" fill="none" stroke="#F8FAFC" stroke-width="5.5"/>`;
  // hạt khí: Cl₂ đi hết đường, HCl dừng ở bình 2, H₂O dừng ở bình 3
  const D = [[108, 190], [108, 74], [222, 74], [222, 240], [250, 210], [264, 160], [264, 74], [362, 74], [362, 240], [390, 210], [404, 160], [404, 74], [502, 74], [502, 250]], dai = [0]; for (let i = 1; i < D.length; i++) dai.push(dai[i - 1] + Math.hypot(D[i][0] - D[i - 1][0], D[i][1] - D[i - 1][1]));
  const cho = u => { let i = 1; while (i < D.length - 1 && dai[i] < u) i++; const k = kep((u - dai[i - 1]) / (dai[i] - dai[i - 1])); return [tron(D[i - 1][0], D[i][0], k), tron(D[i - 1][1], D[i][1], k)]; };
  const het = [dai[13], dai[3] + 22, dai[8] + 22], mau = ['#A3B818', '#D9483B', '#2F7DE1'];
  for (let i = 0; i < 30; i++) { const l = i % 5 === 1 ? 1 : i % 5 === 3 ? 2 : 0, u = ((T * 70 + i * 46) % (dai[13] + 90)), truoc = t * 1.15 * dai[13]; if (u > het[l] || u > truoc) continue; const p = cho(u); s += `<circle cx="${so(p[0])}" cy="${so(p[1])}" r="5" fill="${mau[l]}" stroke="#fff" stroke-width="1"/>`; }
  ['1', '2', '3', '4'].forEach((n, i) => { const x = [108, 243, 383, 502][i]; s += `<circle cx="${x}" cy="318" r="14" fill="${mo(i) ? '#C93C1B' : MUC}"/>${chu(x, 324, n, { mau: '#fff', dam: 700 })}`; });
  return s + [['Cl₂', 0], ['HCl', 1], ['H₂O', 2]].map(([n, i]) => `<circle cx="${212 + i * 74}" cy="28" r="6" fill="${mau[i]}"/>${chu(224 + i * 74, 34, n, { neo: 'start', co: 16 })}`).join('');
}

// ma: tên phim, thời lượng (giây), khung hình, mốc lời thoại, hàm vẽ
export const PHIM = {
  vdw: { ten: 'Lực van der Waals sinh ra thế nào', dai: 13, khung: [600, 280], ve: vdw, loi: [[0, 'Electron phân bố đều', 'Electron chuyển động liên tục quanh hạt nhân. Hai nguyên tử chưa hút nhau.'], [0.22, 'Một nguyên tử bị lệch', 'Có lúc electron dồn về một phía. Phía nhiều electron mang δ−, phía kia mang δ+.'], [0.42, 'Nguyên tử bên cạnh lệch theo', 'Đầu δ− đẩy electron của nguyên tử bên cạnh ra xa, nên nguyên tử đó cũng lệch.'], [0.62, 'Hai nguyên tử hút nhau', 'Đầu δ− hút đầu δ+. Lực này yếu vì electron lại chuyển động và phân bố khác ngay sau đó.']] },
  hcl: { ten: 'Hai phân tử HCl hút nhau', dai: 10, khung: [600, 270], ve: hcl, loi: [[0, 'Phân tử có sẵn hai đầu', 'Cl hút electron mạnh hơn H, nên Cl luôn mang δ−, H luôn mang δ+.'], [0.2, 'Phân tử xoay lại', 'Đầu δ− của phân tử này quay về đầu δ+ của phân tử kia.'], [0.55, 'Hai phân tử hút nhau', 'HCl phân cực sẵn nên ngoài phần do electron lệch tạm thời còn có thêm lực hút này.']] },
  hexe: { ten: 'Nhiều electron hơn thì hút mạnh hơn', dai: 10, khung: [600, 300], ve: heXe, loi: [[0, 'Cùng là khí hiếm', 'He có 2 electron, Xe có 54 electron.'], [0.3, 'Đám electron bị lệch', 'Xe to, nhiều electron nên dễ lệch. He nhỏ, ít electron nên gần như không lệch.'], [0.55, 'Xe hút nhau mạnh hơn', 'Lực hút mạnh hơn nên cần nhiệt độ cao hơn mới sôi.']] },
  hbond: { ten: 'Liên kết hydrogen giữa hai phân tử nước', dai: 10, khung: [600, 250], ve: hbond, loi: [[0, 'Hai phân tử nước', 'O hút electron mạnh nên O mang δ−, H mang δ+. O còn hai cặp electron riêng.'], [0.22, 'H quay về phía O', 'H của phân tử này hướng vào cặp electron riêng của O ở phân tử kia.'], [0.52, 'Liên kết hydrogen hình thành', 'Nét đứt đỏ là liên kết hydrogen. Nó mạnh hơn lực van der Waals, yếu hơn liên kết O–H.']] },
  soi: { ten: 'Nước sôi thì đứt liên kết nào', dai: 12, khung: [600, 290], ve: soi, loi: [[0, 'Nước lỏng', 'Các phân tử giữ nhau bằng liên kết hydrogen, là các nét đứt đỏ.'], [0.2, 'Đun nóng', 'Phân tử dao động mạnh dần, liên kết hydrogen bắt đầu đứt.'], [0.55, 'Nước sôi', 'Phân tử tách ra và bay lên. Liên kết O–H trong mỗi phân tử vẫn còn nguyên.']] },
  soich4: { ten: 'CH₄ sôi thì đứt lực nào', dai: 11, khung: [600, 290], ve: soiCH4, loi: [[0, 'CH₄ lỏng', 'Các phân tử chỉ giữ nhau bằng lực van der Waals, là các nét đứt xanh.'], [0.15, 'Nhiệt độ tăng nhẹ', 'Lực van der Waals yếu nên chỉ cần ít nhiệt là đứt.'], [0.5, 'CH₄ sôi ở −162 °C', 'Phân tử tách ra và bay lên. Liên kết C–H trong mỗi phân tử vẫn còn nguyên.']] },
  ncnacl: { ten: 'NaCl nóng chảy thì đứt liên kết nào', dai: 12, khung: [600, 290], ve: ncNaCl, loi: [[0, 'Tinh thể NaCl', 'Ion Na⁺ và Cl⁻ xếp xen kẽ, hút nhau rất chặt.'], [0.12, 'Đun nóng', 'Ion dao động mạnh dần. Cần nhiệt độ rất cao mới thắng được lực hút giữa các ion.'], [0.55, 'NaCl nóng chảy ở 801 °C', 'Mạng tinh thể vỡ, ion chuyển động được nên NaCl nóng chảy dẫn điện.']] },
  gion: { ten: 'Vì sao tinh thể ion giòn', dai: 10, khung: [600, 300], ve: gion, loi: [[0, 'Tinh thể NaCl', 'Mỗi ion nằm cạnh các ion trái dấu nên hút nhau chặt.'], [0.14, 'Có lực đẩy từ bên cạnh', 'Hai lớp ion phía trên trượt đi một nấc.'], [0.48, 'Ion cùng dấu nằm cạnh nhau', 'Ion cùng dấu đẩy nhau.'], [0.62, 'Tinh thể vỡ', 'Hai phần tách rời, nên tinh thể ion cứng nhưng giòn.']] },
  zncu: { ten: 'Zn tác dụng với dung dịch CuSO₄', dai: 14, khung: [600, 320], ve: znCu, loi: [[0, 'Nhúng thanh Zn vào dung dịch CuSO₄', 'Dung dịch có ion Cu²⁺ màu xanh.'], [0.12, 'Zn nhường 2 electron cho Cu²⁺', 'Zn thành ion Zn²⁺ đi vào dung dịch. Cu²⁺ nhận electron thành Cu bám lên thanh Zn.'], [0.9, 'Màu xanh nhạt dần', 'Zn là chất khử (bị oxi hóa), Cu²⁺ là chất oxi hóa (bị khử).']] },
  ss: { ten: 'Xen phủ s–s', dai: 7, khung: [600, 285], ve: xenPhu('ss'), loi: [[0, 'Hai AO s lại gần nhau', 'Ví dụ hai nguyên tử H trong H₂.'], [0.45, 'Hai AO xen phủ', 'Phần xanh lá là vùng hai AO chồng lên nhau, nằm trên đường nối hai hạt nhân.']] },
  sp: { ten: 'Xen phủ s–p', dai: 7, khung: [600, 285], ve: xenPhu('sp'), loi: [[0, 'AO s và AO p lại gần nhau', 'Ví dụ H và Cl trong HCl.'], [0.45, 'Hai AO xen phủ', 'Vùng xen phủ nằm trên đường nối hai hạt nhân, tạo liên kết σ.']] },
  pp: { ten: 'Xen phủ trục p–p', dai: 7, khung: [600, 285], ve: xenPhu('pp'), loi: [[0, 'Hai AO p hướng đầu vào nhau', 'Ví dụ hai nguyên tử Cl trong Cl₂.'], [0.45, 'Xen phủ trục', 'Vùng xen phủ nằm trên đường nối hai hạt nhân, tạo liên kết σ.']] },
  pi: { ten: 'Xen phủ bên p–p', dai: 7, khung: [600, 285], ve: xenPhu('pi'), loi: [[0, 'Hai AO p song song với nhau', 'Có trong liên kết đôi, liên kết ba, ví dụ O₂, N₂.'], [0.45, 'Xen phủ bên', 'Hai vùng xen phủ nằm ở hai phía của đường nối hai hạt nhân, tạo liên kết π. Liên kết π kém bền hơn σ.']] },
  cl2: { ten: 'Điều chế khí Cl₂ khô', dai: 16, khung: [600, 340], ve: cl2, loi: [[0, 'Bình 1: đun MnO₂ với HCl đặc', 'Khí thoát ra gồm Cl₂, lẫn HCl và hơi nước.'], [0.27, 'Bình 2: dung dịch NaCl bão hòa', 'Giữ lại khí HCl.'], [0.52, 'Bình 3: H₂SO₄ đặc', 'Giữ lại hơi nước, khí Cl₂ đi ra đã khô.'], [0.77, 'Bình 4: thu khí Cl₂', 'Cl₂ nặng hơn không khí nên thu bằng cách đẩy không khí. Bông tẩm dung dịch NaOH giữ Cl₂ không bay ra ngoài.']] },
};

let dem = 0;
export function ganChuyenDong(el, ma) {
  const P = PHIM[ma]; if (!P) return () => {};
  const id = `cd${++dem}`, dangTat = () => !!document.querySelector('.giam-chuyen-dong'), NGHI = 1.8; // nghỉ ở cảnh cuối trước khi chạy lại
  let tinh = dangTat(), t = tinh ? P.dai : 0, T = 0, chay = !tinh, thay = true, cham = false, khung = 0, truoc = 0, veLuc = 0, doan = -1;
  el.innerHTML = `<div class="cd"><svg viewBox="0 0 ${P.khung.join(' ')}" role="img" aria-label="${P.ten}"></svg><div class="cd-loi" aria-live="off"><b></b><span></span></div><div class="cd-nut"><button type="button" class="cd-chay"></button><button type="button" class="cd-cham" aria-pressed="false">Chậm</button><input type="range" min="0" max="1000" step="1" aria-label="Tua hình"><div class="cd-moc">${P.loi.map((l, i) => `<button type="button" data-moc="${i}" aria-label="Cảnh ${i + 1}: ${l[1]}">${i + 1}</button>`).join('')}</div></div></div>`;
  const $ = s => el.querySelector(s), svg = $('svg'), tua = $('input'), nut = $('.cd-chay');
  const ve = () => {
    const p = kep(t / P.dai); svg.innerHTML = P.ve(id, p, T); tua.value = Math.round(p * 1000);
    let i = 0; P.loi.forEach((l, k) => { if (p >= l[0] - 1e-6) i = k; });
    if (i !== doan) { doan = i; $('.cd-loi b').textContent = P.loi[i][1]; $('.cd-loi span').textContent = P.loi[i][2]; el.querySelectorAll('[data-moc]').forEach((b, k) => b.classList.toggle('dang', k === i)); }
  };
  const chuNut = () => { nut.textContent = chay ? 'Tạm dừng' : t >= P.dai ? 'Xem lại' : 'Chạy'; };
  const buoc = g => { khung = requestAnimationFrame(buoc); const dt = Math.min(0.1, (g - truoc) / 1000); truoc = g; if (tinh !== dangTat()) { tinh = !tinh; chay = !tinh; chuNut(); } if (!chay || !thay) return; const buocT = cham ? dt * 0.45 : dt; t += buocT; T += buocT; if (t > P.dai + NGHI) t = 0; if (g - veLuc > 30) { veLuc = g; ve(); } };
  nut.onclick = () => { if (!chay && t >= P.dai) t = 0; chay = !chay; chuNut(); };
  $('.cd-cham').onclick = e => { cham = !cham; e.currentTarget.setAttribute('aria-pressed', String(cham)); };
  tua.oninput = () => { chay = false; t = tua.value / 1000 * P.dai; ve(); chuNut(); };
  el.querySelectorAll('[data-moc]').forEach(b => { b.onclick = () => { t = P.loi[+b.dataset.moc][0] * P.dai + 0.01; ve(); if (!tinh) chay = true; chuNut(); }; });
  const nhin = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(x => { thay = x[x.length - 1].isIntersecting; }); if (nhin) nhin.observe(el);
  ve(); chuNut(); khung = requestAnimationFrame(g => { truoc = g; buoc(g); });
  return () => { cancelAnimationFrame(khung); if (nhin) nhin.disconnect(); el.innerHTML = ''; };
}