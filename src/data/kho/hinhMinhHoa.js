// Hinh minh hoa dung chung cho lop 11, 12. Moi ham tra ve chuoi SVG. Khong import React.
let dem = 0;
const chu = (x, y, s, kieu = '', neo = 'middle', mau = '') => `<text x="${x}" y="${y}" text-anchor="${neo}" class="hm-chu ${kieu}"${mau ? ` style="fill:${mau}"` : ''}>${s}</text>`;
const VIEN = '#526277', KINH = 'rgba(226,236,246,.42)';
const doc = (id, ds, ngang) => `<linearGradient id="${id}" x1="0" y1="0" x2="${ngang ? 1 : 0}" y2="${ngang ? 0 : 1}">${ds.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const kimLoai = id => doc(id, [[0, '#8492a6'], [0.35, '#e8edf3'], [1, '#6b7a90']], true);
const khung = (w, h, nhan, defs, than, lop = '') => `<svg viewBox="0 0 ${w} ${h}" class="hm-svg ${lop}" role="img" aria-label="${nhan}"><defs>${defs}</defs>${than}</svg>`;

/* ================= 1. BON THE LUOI, KIEM, RANG ================= */
// peak: [so song, do sau, do rong, 1 = dai rong]
const PHO = {
  ethanol: [[3340, 70, 165, 1], [2975, 46, 30], [2885, 32, 26], [1455, 22, 22], [1380, 26, 20], [1055, 58, 26]],
  acetic: [[2960, 62, 250, 1], [2640, 16, 80, 1], [1715, 84, 24], [1415, 40, 24], [1290, 56, 28]],
  acetone: [[3005, 14, 18], [2965, 16, 22], [2925, 12, 20], [1715, 84, 20], [1420, 34, 20], [1363, 56, 16], [1222, 50, 18]],
  propylamine: [[3375, 40, 24], [3295, 36, 24], [2960, 62, 32], [2875, 48, 28], [1605, 34, 24]],
  diethylamine: [[3290, 34, 26], [2965, 68, 32], [2870, 42, 26], [2810, 44, 24]],
  propanal: [[2980, 42, 26], [2895, 22, 20], [2820, 38, 17], [2720, 40, 17], [1730, 84, 20]],
  ester: [[2985, 30, 26], [1742, 84, 20], [1448, 18, 18], [1374, 44, 16], [1240, 86, 26], [1048, 58, 20]],
};
export function doCao(ds, w) { // do truyen qua (%)
  let t = 95; for (const [p, d, r, k] of ds) { const u = (w - p) / r; t -= k ? d * Math.exp(-(Math.abs(u) ** 2.2) * 0.9) : d * (0.5 / (1 + u * u * 1.6) + 0.5 * Math.exp(-u * u * 1.8)); }
  return Math.max(5, t);
}
// vung: [tu, den, mau, nhan]; ghi: [so song, chu] la tin hieu phu, viet mau xam
function motKhung({ ten, chat, tu, den, vach, vung = [], ghi = [], rong = 260 }) {
  const id = 'hm' + ++dem, T = 34, D = 142, X = w => 10 + (tu - w) / (tu - den) * (rong - 20), Y = t => T + 6 + (96 - t) * (D - T - 12) / 92, ds = PHO[chat];
  const duong = (a, b) => { let d = ''; const n = Math.ceil((a - b) / 3); for (let i = 0; i <= n; i++) { const w = a - (a - b) * i / n; d += (d ? 'L' : 'M') + X(w).toFixed(1) + ' ' + Y(doCao(ds, w)).toFixed(1); } return d; };
  const dinh = (a, b) => { let m = a, v = 999; for (let w = a; w >= b; w -= 2) { const t = doCao(ds, w); if (t < v) { v = t; m = w; } } return m; };
  const defs = vung.map((v, i) => doc(id + 'v' + i, [[0, v[2], 0.08], [1, v[2], 0.42]])).join('');
  let s = chu(10, 20, ten, 'hm-dam', 'start');
  s += `<rect x="10" y="${T}" width="${rong - 20}" height="${D - T}" fill="#fbfcfe"/>` + vach.map(w => `<path d="M${X(w)} ${T}V${D}" stroke="#e8edf3"/><path d="M${X(w)} ${D}v4" stroke="#94a3b8"/>${chu(X(w), D + 18, w, 'hm-nho', X(w) < 26 ? 'start' : X(w) > rong - 26 ? 'end' : 'middle')}`).join('');
  s += `<path d="M10 ${Y(95)}H${rong - 10}" stroke="#cbd5e1" stroke-dasharray="3 4"/>`;
  s += vung.map((v, i) => { const [a, b] = v; return `<path d="${duong(a, b)}L${X(b).toFixed(1)} ${Y(95)}L${X(a).toFixed(1)} ${Y(95)}Z" fill="url(#${id}v${i})"/>`; }).join('');
  s += `<path d="${duong(tu, den)}" fill="none" stroke="#334155" stroke-width="1.8" stroke-linejoin="round"/>` + vung.map(v => `<path d="${duong(v[0], v[1])}" fill="none" stroke="${v[2]}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  s += `<path d="M10 ${D}H${rong - 10}" stroke="#94a3b8"/>`;
  s += vung.map(v => { const o = v[4] || [0, 0], p = dinh(v[0], v[1]); return v[3] ? chu(X(p) + o[0], o[1] || Y(doCao(ds, p)) - 8, v[3], 'hm-dam', o[2] || 'middle', v[2]) : ''; }).join('');
  s += ghi.map(([w, c, dx = 0, dy = 14]) => chu(X(w) + dx, Y(doCao(ds, w)) + dy, c, 'hm-nho')).join('');
  return khung(rong, 164, `${ten}, phổ hồng ngoại đoạn ${tu} đến ${den} cm⁻¹`, defs, s, 'hm-pho');
}
const CAM = '#C2410C', LAM = '#1D4ED8', NGOC = '#0F766E', VANG = '#A16207', LUC = '#15703A';
const THE = {
  tongue: [
    { ten: 'Alcohol', chat: 'ethanol', tu: 3900, den: 2500, vach: [3650, 3200, 2800], vung: [[3650, 3080, CAM, 'O–H', [0, 72]]], ghi: [[2975, 'C–H', 14]] },
    { ten: 'Carboxylic acid', chat: 'acetic', tu: 3900, den: 2200, vach: [3300, 2900, 2500], vung: [[3400, 2430, CAM, 'O–H', [0, 72]]] },
  ],
  sword1: [
    { ten: 'Có C=O', chat: 'acetone', tu: 2000, den: 1500, vach: [1780, 1650], vung: [[1790, 1640, LAM, 'C=O', [14, 96, 'start']]] },
    { ten: 'Không có C=O', chat: 'ethanol', tu: 2000, den: 1500, vach: [1780, 1650], vung: [] },
  ],
  teeth: [
    { ten: '–NH₂', chat: 'propylamine', tu: 3600, den: 2800, vach: [3500, 3250, 3000], vung: [[3460, 3215, NGOC, 'hai răng', [0, 104]]], ghi: [[2960, 'C–H', 4, 14]], rong: 190 },
    { ten: '–NH–', chat: 'diethylamine', tu: 3600, den: 2730, vach: [3500, 3250, 3000], vung: [[3380, 3200, NGOC, 'một răng', [0, 104]]], ghi: [[2965, 'C–H', 0, 13]], rong: 190 },
    { ten: '–CHO', chat: 'propanal', tu: 3100, den: 2600, vach: [3000, 2830, 2695], vung: [[2860, 2670, VANG, 'hai răng thỏ', [-14, 110]]], ghi: [[2980, 'C–H', 0]], rong: 190 },
  ],
  sword2: [
    { ten: 'Ester', chat: 'ester', tu: 1900, den: 950, vach: [1740, 1300, 1000], vung: [[1790, 1690, LAM, 'C=O', [10, 100, 'start']], [1310, 1170, LUC, 'C–O', [-14, 100, 'end']]] },
    { ten: 'Ketone', chat: 'acetone', tu: 1900, den: 950, vach: [1740, 1300, 1000], vung: [[1770, 1660, LAM, 'C=O', [10, 100, 'start']]] },
  ],
};
export const veTheIR = loai => `<div class="hm-day hm-day-${THE[loai].length}" data-testid="ir-mini-svg-${loai}">${THE[loai].map(motKhung).join('')}</div>`;

/* ================= 2. DUNG CU THI NGHIEM ================= */
const denCon = (x, y) => `<g><path d="M${x - 17} ${y}h34l5 24q1 6 -6 6h-32q-7 0 -6 -6z" fill="${KINH}" stroke="${VIEN}" stroke-width="1.6"/><path d="M${x - 20} ${y + 13}h40l2 11q1 6 -6 6h-32q-7 0 -6 -6z" fill="#dbeafe" opacity=".9"/><rect x="${x - 8}" y="${y - 8}" width="16" height="9" rx="2" fill="#94a3b8" stroke="${VIEN}"/><g class="hm-lua"><path d="M${x} ${y - 42}C${x + 5} ${y - 30} ${x + 11} ${y - 25} ${x + 9} ${y - 15}Q${x + 6} ${y - 7} ${x} ${y - 7}Q${x - 6} ${y - 7} ${x - 9} ${y - 15}C${x - 11} ${y - 25} ${x - 4} ${y - 30} ${x} ${y - 42}Z" fill="#fb923c"/><path d="M${x} ${y - 28}C${x + 3} ${y - 21} ${x + 5} ${y - 18} ${x + 4} ${y - 13}Q${x + 2} ${y - 8} ${x} ${y - 8}Q${x - 2} ${y - 8} ${x - 4} ${y - 13}C${x - 5} ${y - 18} ${x - 2} ${y - 21} ${x} ${y - 28}Z" fill="#fde68a"/></g></g>`;
const kieng = (x, y, r, day) => `<path d="M${x - r} ${y}H${x + r}" stroke="#64748b" stroke-width="4" stroke-linecap="round"/><path d="M${x - r + 6} ${y}L${x - r - 4} ${day}M${x + r - 6} ${y}L${x + r + 4} ${day}" stroke="#64748b" stroke-width="3" stroke-linecap="round"/>`;
const ban = (w, y) => `<path d="M12 ${y}H${w - 12}" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>`;
// Coc: x trai, y mieng, w rong, h cao, muc = y mat thoang, id gradient mau
function coc(x, y, w, h, muc, mau, trong = '') {
  const d = y + h, c = x + w / 2, r = w / 2;
  return `<path d="M${x + 1.5} ${muc}V${d - 9}Q${x + 1.5} ${d - 1.5} ${x + 10} ${d - 1.5}H${x + w - 10}Q${x + w - 1.5} ${d - 1.5} ${x + w - 1.5} ${d - 9}V${muc}Z" fill="${mau}"/>${trong}<ellipse cx="${c}" cy="${muc}" rx="${r - 1.5}" ry="${Math.max(3, r * 0.09)}" fill="#fff" opacity=".5"/><ellipse cx="${c}" cy="${muc}" rx="${r - 1.5}" ry="${Math.max(3, r * 0.09)}" fill="none" stroke="${VIEN}" stroke-opacity=".45"/>
<path d="M${x} ${y}V${d - 10}Q${x} ${d} ${x + 10} ${d}H${x + w - 10}Q${x + w} ${d} ${x + w} ${d - 10}V${y}" fill="${KINH}" stroke="${VIEN}" stroke-width="2"/><path d="M${x - 5} ${y - 3}Q${x} ${y - 1} ${x} ${y + 5}M${x + w + 3} ${y}Q${x + w} ${y} ${x + w} ${y + 5}" fill="none" stroke="${VIEN}" stroke-width="2" stroke-linecap="round"/><ellipse cx="${c}" cy="${y}" rx="${r}" ry="${Math.max(3, r * 0.09)}" fill="none" stroke="${VIEN}" stroke-width="1.6"/><path d="M${x + 8} ${y + 14}V${d - 18}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`;
}
// Binh tam giac: x tam, y mieng, h cao, r nua day, muc
function binhTG(x, y, h, r, muc, mau, dem2 = '') {
  const d = y + h, co = y + h * 0.3, n = 11, ng = t => n + (r - n) * (t - co) / (d - co), m = ng(muc), b = `M${x - n} ${y}V${co}L${x - r + 2} ${d - 8}Q${x - r - 2} ${d} ${x - r + 8} ${d}H${x + r - 8}Q${x + r + 2} ${d} ${x + r - 2} ${d - 8}L${x + n} ${co}V${y}`;
  return `<path d="M${x - m + 1} ${muc}L${x - r + 3} ${d - 8}Q${x - r} ${d - 1.5} ${x - r + 8} ${d - 1.5}H${x + r - 8}Q${x + r} ${d - 1.5} ${x + r - 3} ${d - 8}L${x + m - 1} ${muc}Z" fill="${mau}"/>${dem2}<ellipse cx="${x}" cy="${muc}" rx="${m - 1}" ry="${Math.max(2.5, m * 0.1)}" fill="#fff" opacity=".5"/><path d="${b}" fill="${KINH}" stroke="${VIEN}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y}" rx="${n + 2}" ry="3" fill="#fff" stroke="${VIEN}" stroke-width="1.6"/><path d="M${x - r * 0.62} ${d - 14}L${x - n + 1} ${co + 10}" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".75"/>`;
}
const giot = (x, y, mau = '#60a5fa') => `<path d="M${x} ${y}q5 7 0 10q-5 -3 0 -10z" fill="${mau}" class="hm-giot"/>`;
const bot = (x, y, n, rong, mau, vien, cao = 90) => Array.from({ length: n }, (_, i) => `<circle cx="${(x - rong / 2 + (i * 37 % 100) / 100 * rong).toFixed(1)}" cy="${y}" r="${(1.8 + i % 3 * 0.9).toFixed(1)}" fill="${mau}" stroke="${vien}" stroke-width=".8" class="hm-bot" style="--cao:-${cao}px;animation-delay:${(i * 0.21).toFixed(2)}s"/>`).join('');

/* ---- 2a. Tach chat: p = cc, hn, ch, kt, sk; x, y la hai nhan ---- */
export function veTach(p, [x, y]) {
  const g = 'hm' + ++dem;
  if (p === 'cc' || p === 'hn') {
    const la = p === 'hn', nuoc = doc(g + 'n', [[0, la ? '#dcfce7' : '#dbeafe'], [1, la ? '#a7d8b4' : '#93c5fd']]), ong = doc(g + 'k', [[0, '#e0f2fe'], [1, '#7dd3fc']]);
    const cx = 120, cy = 168, r = 42;
    const s = ban(la ? 450 : 420, 292) + kieng(cx, 214, 46, 290) + denCon(cx, 260)
      + `<path d="M${cx - 40} ${cy + 12}A${r} ${r} 0 0 0 ${cx + 40} ${cy + 12}Z" fill="url(#${g}n)"/>${la ? [[-22, 24, -20], [-4, 30, 14], [14, 22, -34], [4, 16, 40]].map(([a, b, q]) => `<path d="M${cx + a} ${cy + b}q9 -7 19 0q-10 6 -19 0z" fill="#3f8f55" stroke="#2c6b3e" stroke-width=".8" transform="rotate(${q} ${cx + a + 9} ${cy + b})"/>`).join('') : ''}${bot(cx, cy + 32, 6, 44, '#fff', '#7aa7d8', 22)}<ellipse cx="${cx}" cy="${cy + 12}" rx="40" ry="5" fill="#fff" opacity=".5"/>`
      + `<path d="M${cx - 11} ${cy - 41}V62h22V84L${cx + 22} 88L${cx + 16} 101L${cx + 11} 99V${cy - 41}A${r} ${r} 0 1 1 ${cx - 11} ${cy - 41}Z" fill="${KINH}" stroke="${VIEN}" stroke-width="2" stroke-linejoin="round"/><path d="M${cx - 30} ${cy - 8}Q${cx - 26} ${cy - 24} ${cx - 14} ${cy - 30}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`
      + `<rect x="${cx - 9}" y="52" width="18" height="16" rx="2" fill="#b58a63" stroke="#7c5a3c"/><rect x="${cx - 3}" y="16" width="6" height="78" rx="3" fill="#fff" stroke="${VIEN}"/><path d="M${cx} 44V88" stroke="#dc2626" stroke-width="2"/><circle cx="${cx}" cy="89" r="3" fill="#dc2626"/>`
      + `<g transform="translate(${cx + 14} 92) rotate(24)"><rect x="0" y="-6" width="232" height="12" fill="#f0f9ff" stroke="${VIEN}" stroke-width="1.6"/><rect x="46" y="-14" width="138" height="28" rx="9" fill="url(#${g}k)" fill-opacity=".62" stroke="${VIEN}" stroke-width="1.6"/><path d="M46 -5H184M46 5H184" stroke="${VIEN}" stroke-opacity=".5"/><path d="M58 -9H172" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><path d="M62 -14V-30h9V-14M160 14V30h9V14" fill="#e0f2fe" stroke="${VIEN}" stroke-width="1.5"/>${[70, 104, 138, 172, 206].map((v, i) => `<circle cx="${v}" cy="2.500" r="2.400" fill="#38bdf8" class="hm-troi" style="animation-delay:${i * 0.3}s"/>`).join('')}</g>`
      + [0, 1, 2].map(i => `<path d="M${cx - 5 + i * 5} 134q4 -7 0 -13t0 -13" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" class="hm-hoi" style="animation-delay:${i * 0.45}s"/>`).join('')
      + `<path d="M346 186L352 199L344 203" fill="none" stroke="${VIEN}" stroke-width="2"/>` + giot(349, 206)
      + binhTG(349, 212, 78, 36, 262, la ? '#bfdbfe' : '#93c5fd', la ? '<path d="M328 253H370L373 262H325Z" fill="#facc15"/>' : '')
      + chu(196, 74, 'nước ra', 'hm-nho', 'start') + chu(258, 208, 'nước lạnh vào', 'hm-nho', 'middle')
      + chu(cx, 312, x) + chu(349, 312, y) + (la ? chu(384, 258, 'tinh dầu', 'hm-nho', 'start') + chu(390, 278, 'nước', 'hm-nho', 'start') : '');
    return khung(la ? 450 : 420, 322, 'Bộ dụng cụ chưng cất', nuoc + ong, s);
  }
  if (p === 'ch') {
    const tim = x.includes('iodine'), c = 170;
    const defs = doc(g + 't', tim ? [[0, '#c084fc'], [1, '#9333ea']] : [[0, '#fef08a'], [1, '#facc15']]) + doc(g + 'd', [[0, '#dbeafe'], [1, '#93c5fd']]) + kimLoai(g + 'k');
    const s = ban(360, 310) + `<rect x="60" y="300" width="100" height="9" rx="4" fill="url(#${g}k)" stroke="${VIEN}"/><rect x="76" y="18" width="7" height="283" rx="3" fill="url(#${g}k)" stroke="${VIEN}" stroke-width=".8"/><path d="M80 88H${c - 42}" stroke="#64748b" stroke-width="6" stroke-linecap="round"/><rect x="72" y="80" width="16" height="16" rx="3" fill="#475569"/>`
      + `<path d="M${c - 47} 96Q${c - 46} 118 ${c - 37} 134H${c + 37}Q${c + 46} 118 ${c + 47} 96Z" fill="url(#${g}t)"/><path d="M${c - 37} 134Q${c - 24} 158 ${c - 5} 178V206H${c + 5}V178Q${c + 24} 158 ${c + 37} 134Z" fill="url(#${g}d)"/><ellipse cx="${c}" cy="96" rx="47" ry="5" fill="#fff" opacity=".45"/><ellipse cx="${c}" cy="134" rx="37" ry="3.500" fill="#fff" opacity=".55"/>`
      + `<path d="M${c - 10} 40V54Q${c - 48} 62 ${c - 48} 94Q${c - 46} 134 ${c - 6} 180V196M${c + 10} 40V54Q${c + 48} 62 ${c + 48} 94Q${c + 46} 134 ${c + 6} 180V196" fill="none" stroke="${VIEN}" stroke-width="2"/><path d="M${c - 6} 206V236L${c + 6} 230V206" fill="${KINH}" stroke="${VIEN}" stroke-width="2"/><path d="M${c - 33} 78Q${c - 37} 96 ${c - 28} 118" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`
      + `<path d="M${c - 11} 26h22l-3 16h-16z" fill="#e2e8f0" stroke="${VIEN}" stroke-width="1.6"/><path d="M${c - 45} 84Q${c} 93 ${c + 45} 84" fill="none" stroke="#64748b" stroke-width="4"/><rect x="${c - 10}" y="194" width="20" height="13" rx="3" fill="#e2e8f0" stroke="${VIEN}" stroke-width="1.6"/><path d="M${c + 10} 200h14" stroke="#c2410c" stroke-width="6" stroke-linecap="round"/>`
      + giot(c, 238) + coc(c - 32, 250, 64, 58, 288, '#bfdbfe') + `<path d="M${c + 48} 112H238M${c + 28} 156H238" stroke="#94a3b8"/>` + chu(244, 116, x, '', 'start') + chu(244, 160, y, '', 'start');
    return khung(380, 322, 'Phễu chiết có hai lớp chất lỏng', defs, s);
  }
  if (p === 'kt') {
    const defs = doc(g + 'n', [[0, '#fef3c7'], [1, '#fcd34d']]) + doc(g + 'l', [[0, '#e0f2fe'], [1, '#bae6fd']]);
    const tinhThe = (a, b, c, q) => `<g transform="translate(${a} ${b}) rotate(${q}) scale(${c})"><path d="M-7 0L-3 -12L4 -13L8 -2L3 3H-4Z" fill="#f8fafc" stroke="#64748b" stroke-width="1.2"/><path d="M-3 -12L-1 -1L-7 0M-1 -1L8 -2M-1 -1L-4 3" fill="none" stroke="#94a3b8" stroke-width=".9"/></g>`;
    const s = ban(440, 262) + kieng(100, 184, 52, 260) + denCon(100, 230) + coc(56, 88, 88, 94, 118, `url(#${g}n)`, bot(100, 176, 7, 60, '#fff', '#c79a2b', 50)) + [0, 1, 2].map(i => `<path d="M${84 + i * 16} 78q5 -8 0 -15t0 -15" fill="none" stroke="#cbd5e1" stroke-width="2.500" stroke-linecap="round" class="hm-hoi" style="animation-delay:${i * 0.4}s"/>`).join('')
      + `<path d="M186 160H236M226 152L237 160L226 168" fill="none" stroke="#475569" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/>` + chu(211, 148, 'để nguội', 'hm-nho')
      + `<path d="M256 178V248Q256 260 268 260H400Q412 260 412 248V178" fill="#eff6ff" stroke="${VIEN}" stroke-width="2"/><path d="M258 200H410V247Q410 258 400 258H268Q258 258 258 247Z" fill="#dbeafe"/>${[[268, 206, 12], [274, 230, -10], [386, 208, 20], [380, 234, -14]].map(([a, b, q]) => `<rect x="${a}" y="${b}" width="18" height="16" rx="3" fill="#f8fbff" stroke="#93c5fd" transform="rotate(${q} ${a + 9} ${b + 8})"/>`).join('')}`
      + coc(296, 146, 76, 94, 176, `url(#${g}l)`, [[312, 234, 1, 0], [326, 235, 1.2, 14], [342, 234, 1.05, -12], [356, 235, 1, 8], [334, 222, 0.9, 40], [319, 222, 0.8, -30]].map(a => tinhThe(...a)).join(''))
      + chu(100, 284, x) + chu(334, 284, y) + chu(334, 134, 'chậu nước đá', 'hm-nho');
    return khung(440, 296, 'Kết tinh: dung dịch nóng để nguội cho tinh thể', defs, s);
  }
  const defs = doc(g + 's', [[0, '#eef2f7'], [0.5, '#ffffff'], [1, '#dde5ee']], true) + kimLoai(g + 'k');
  const vach = (yy, c, d) => `<g class="hm-vach" style="--d:${d}px;transform:translateY(${d}px)"><path d="M146 ${yy}Q170 ${yy + 5} 194 ${yy}V${yy + 13}Q170 ${yy + 18} 146 ${yy + 13}Z" fill="${c}" opacity=".88"/></g>`;
  const s = ban(400, 330) + `<rect x="50" y="320" width="90" height="9" rx="4" fill="url(#${g}k)" stroke="${VIEN}"/><rect x="66" y="16" width="7" height="305" rx="3" fill="url(#${g}k)" stroke="${VIEN}" stroke-width=".8"/><path d="M70 96H142" stroke="#64748b" stroke-width="6" stroke-linecap="round"/><rect x="62" y="88" width="16" height="16" rx="3" fill="#475569"/>`
    + `<rect x="146" y="44" width="48" height="24" fill="#dbeafe"/><path d="M146 68H194V210Q194 216 188 218L174 226H166L152 218Q146 216 146 210Z" fill="url(#${g}s)"/>${Array.from({ length: 70 }, (_, i) => `<circle cx="${149 + (i * 29) % 43}" cy="${74 + (i * 53) % 138}" r="1" fill="#b6c2d1"/>`).join('')}${vach(74, '#7c3aed', 14)}${vach(74, '#ea580c', 60)}${vach(74, '#eab308', 108)}<path d="M154 214h32l-10 8h-12z" fill="#cbd5e1"/>`
    + `<path d="M144 24V212L164 226V246M196 24V212L176 226V246" fill="none" stroke="${VIEN}" stroke-width="2"/><ellipse cx="170" cy="24" rx="26" ry="4" fill="#fff" stroke="${VIEN}" stroke-width="1.6"/><path d="M151 34V204" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><rect x="160" y="230" width="20" height="11" rx="3" fill="#e2e8f0" stroke="${VIEN}"/><path d="M180 235h12" stroke="#c2410c" stroke-width="5" stroke-linecap="round"/>` + giot(170, 248, '#eab308') + binhTG(170, 262, 66, 30, 306, '#fef9c3')
    + `<path d="M196 56H222M196 95H222M196 189H222" stroke="#94a3b8"/>` + chu(228, 60, 'dung môi', '', 'start') + chu(228, 99, x, '', 'start') + chu(228, 193, y, '', 'start') + chu(228, 146, 'silica gel', 'hm-nho', 'start');
  return khung(400, 342, 'Cột sắc kí', defs, s);
}

/* ---- 2b. Kim loai trong coc acid ---- */
const MAU_KL = { Mg: ['#dbe2ea', '#8d9aab'], Al: ['#e5e9ee', '#9aa5b3'], Zn: ['#c3ccd8', '#748399'], Fe: ['#9aa3ae', '#545d69'], Cu: ['#e39a72', '#a34f22'], Ag: ['#f3f5f8', '#a9b2be'], Au: ['#fbd75b', '#b98a08'], Ni: ['#d7dad2', '#8b9184'], Pb: ['#aab3bf', '#5d6673'], Sn: ['#dde1e6', '#949ca7'] };
// tan: dang phan ung; mau: mau dung dich; khi: 'H₂', 'SO₂', 'NO', 'NO₂' hoac null
export function veCocKimLoai(m, { tan, mau, khi }) {
  const g = 'hm' + ++dem, [a, b] = MAU_KL[m], nau = khi === 'NO₂' ? 0.62 : khi === 'NO' ? 0.3 : 0;
  const defs = doc(g + 'k', [[0, a], [0.45, a], [1, b]], true) + doc(g + 'd', [[0, mau, 0.62], [1, mau, 1]]) + `<radialGradient id="${g}n"><stop offset="0" stop-color="#b45309" stop-opacity="${nau}"/><stop offset="1" stop-color="#b45309" stop-opacity="0"/></radialGradient>`;
  const thanh = tan ? `<path d="M118 206L122 190Q134 184 146 189L156 192L160 206Q140 213 118 206Z" fill="url(#${g}k)" stroke="${b}" stroke-width="1.2"/>` : `<path d="M106 176L160 170L170 178V204L116 211L106 202Z" fill="url(#${g}k)" stroke="${b}" stroke-width="1.2"/><path d="M106 176L116 184V211M116 184L170 178" fill="none" stroke="${b}" stroke-width="1"/>`;
  return khung(280, 246, `Cốc acid có mẩu ${m}`, defs, ban(280, 224) + coc(72, 58, 136, 164, 104, `url(#${g}d)`, thanh + (tan ? bot(139, 190, 18, 74, khi === 'NO₂' ? '#d08a4a' : '#ffffff', khi === 'NO₂' ? '#92400e' : '#7b8ba0', 86) : '')) + `${[130, 156, 182].map((v, i) => `<path d="M190 ${v}h14" stroke="${VIEN}" stroke-opacity=".6"/>`).join('')}` + (nau ? `<g class="hm-khoi"><ellipse cx="140" cy="${khi === 'NO' ? 40 : 72}" rx="${khi === 'NO' ? 78 : 88}" ry="${khi === 'NO' ? 26 : 44}" fill="url(#${g}n)"/><ellipse cx="116" cy="38" rx="50" ry="26" fill="url(#${g}n)"/><ellipse cx="166" cy="34" rx="54" ry="26" fill="url(#${g}n)"/></g>` : '') + chu(140, 242, m, 'hm-dam'));
}

/* ---- 2c. Ong nghiem: [_, mau dung dich, mau ket tua, co bot khi] (bang THUOC_THU). bac = lop bac ---- */
export function veOngNghiem(h, bac) {
  const g = 'hm' + ++dem, [, dd, tua, khi] = h;
  const defs = doc(g + 'd', [[0, dd, 0.7], [1, dd, 1]]) + doc(g + 'b', [[0, '#8a97a8'], [0.25, '#f8fafc'], [0.5, '#a9b5c4'], [0.75, '#f1f5f9'], [1, '#748295']], true);
  const day = y => `M20.500 ${y}V92A15.500 15.500 0 0 0 51.500 92V${y}Z`;
  return khung(72, 120, 'Ống nghiệm', defs, `<path d="${day(48)}" fill="url(#${g}d)"/>${tua && !bac ? `<path d="M20.500 86Q28 80 36 84T51.500 85V92A15.500 15.500 0 0 1 20.500 92Z" fill="${tua}" stroke="#64748b" stroke-opacity=".5"/>${[[26, 78], [34, 74], [43, 79], [38, 68], [30, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.800" fill="${tua}" stroke="#64748b" stroke-opacity=".5" stroke-width=".6"/>`).join('')}` : ''}${bac ? `<path d="${day(44)}" fill="url(#${g}b)"/>` : `<ellipse cx="36" cy="48" rx="15.500" ry="3" fill="#fff" opacity=".6"/>`}${khi ? bot(36, 98, 9, 22, '#fff', '#6b8fb5', 46) : ''}<path d="M19 12V92A17 17 0 0 0 53 92V12" fill="${KINH}" stroke="${VIEN}" stroke-width="2"/><ellipse cx="36" cy="11" rx="20" ry="4" fill="#fff" stroke="${VIEN}" stroke-width="2"/><path d="M25 22V84" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`, 'hm-ong');
}

/* ---- 2d. Burette va binh tam giac. vb = so mL da nho, mau = mau dung dich ---- */
export function veBurette(vb, mau, nhan, mauNap = '#bfdbfe') {
  const g = 'hm' + ++dem, Y = v => 30 + v / 25 * 164, x = 150;
  const s = `<rect x="196" y="16" width="8" height="330" rx="3" fill="url(#${g}k)" stroke="${VIEN}" stroke-width=".8"/><rect x="92" y="344" width="136" height="10" rx="4" fill="url(#${g}k)" stroke="${VIEN}"/><path d="M200 70H140" stroke="#64748b" stroke-width="6" stroke-linecap="round"/><rect x="192" y="62" width="16" height="16" rx="3" fill="#475569"/>`
    + `<rect x="${x - 9}" y="${Y(vb)}" width="18" height="${206 - Y(vb)}" fill="${mauNap}"/><path d="M${x - 9} ${Y(vb)}Q${x} ${Y(vb) + 5} ${x + 9} ${Y(vb)}" fill="#fff" stroke="${VIEN}" stroke-opacity=".6"/><path d="M${x - 10} 16V204L${x - 4} 212M${x + 10} 16V204L${x + 4} 212" fill="none" stroke="${VIEN}" stroke-width="1.8"/><ellipse cx="${x}" cy="16" rx="12" ry="3" fill="#fff" stroke="${VIEN}" stroke-width="1.6"/><path d="M${x - 5} 24V200" stroke="#fff" stroke-width="2.500" opacity=".8"/>`
    + Array.from({ length: 26 }, (_, v) => `<path d="M${x + 10} ${Y(v)}h-${v % 5 ? 5 : 11}" stroke="#334155" stroke-width="${v % 5 ? 0.8 : 1.3}"/>${v % 5 ? '' : chu(x - 16, Y(v) + 4, v, 'hm-nho', 'end')}`).join('')
    + `<rect x="${x - 9}" y="211" width="18" height="12" rx="3" fill="#e2e8f0" stroke="${VIEN}" stroke-width="1.500"/><path d="M${x + 9} 217h13" stroke="#c2410c" stroke-width="6" stroke-linecap="round"/><path d="M${x - 3.500} 223L${x - 1.500} 246H${x + 1.500}L${x + 3.500} 223" fill="#eff6ff" stroke="${VIEN}" stroke-width="1.400"/>${vb > 0 && vb < 25 ? giot(x, 247, mauNap === '#bfdbfe' ? '#60a5fa' : mauNap) : ''}`
    + binhTG(x, 256, 86, 46, 306 - vb * 0.5, mau);
  return khung(300, 362, nhan, kimLoai(g + 'k'), s, 'hm-cao');
}

/* ================= 3. PIN GALVANI ================= */
const MAU_ION = { 'Cu²⁺': '#7cc0f5', 'Fe²⁺': '#d3ecc0', 'Fe³⁺': '#f7dc8c', 'Ni²⁺': '#a5dfb4' };
// a, b = { metal, ion }; von = chu tren von ke; e = 'Zn → Cu' (chieu hoc sinh da chon) hoac rong
export function veGalvani(a, b, von = '? V', e = '') {
  const g = 'hm' + ++dem, W = 520, xa = 130, xb = 390;
  const defs = [a, b].map((k, i) => doc(g + 'k' + i, [[0, (MAU_KL[k.metal] || MAU_KL.Fe)[0]], [1, (MAU_KL[k.metal] || MAU_KL.Fe)[1]]], true) + doc(g + 'd' + i, [[0, MAU_ION[k.ion] || '#e3f0fa', 0.7], [1, MAU_ION[k.ion] || '#d3e6f5', 1]])).join('') + `<marker id="${g}m" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c2410c"/></marker>`;
  const la = (x, k, i) => `<rect x="${x - 15}" y="96" width="30" height="128" rx="2" fill="url(#${g}k${i})" stroke="#475569" stroke-width="1.200"/><path d="M${x - 9} 100V220" stroke="#fff" stroke-width="2.500" opacity=".5"/>`;
  const kep = x => `<rect x="${x - 7}" y="86" width="14" height="16" rx="3" fill="#475569"/>`;
  const thuan = e && e.startsWith(a.metal), day = `<path d="M${xa} 88V40H206M314 40H${xb}V88" fill="none" stroke="#1b263b" stroke-width="3" stroke-linejoin="round"/>`;
  const cau = d => `<path d="M${xa + 58} 198V146Q${xa + 58} 124 ${xa + 80} 124H${xb - 80}Q${xb - 58} 124 ${xb - 58} 146V198" fill="none" stroke="${d[0]}" stroke-width="${d[1]}"/>`;
  const s = ban(W, 252) + day + coc(xa - 80, 118, 160, 132, 158, `url(#${g}d0)`, la(xa, a, 0)) + coc(xb - 80, 118, 160, 132, 158, `url(#${g}d1)`, la(xb, b, 1))
    + cau([VIEN, 21]) + cau(['#f4f1e6', 17]) + `<rect x="${xa + 48}" y="190" width="20" height="10" rx="2" fill="#cbd5e1" stroke="${VIEN}"/><rect x="${xb - 68}" y="190" width="20" height="10" rx="2" fill="#cbd5e1" stroke="${VIEN}"/>` + kep(xa) + kep(xb)
    + `<rect x="206" y="14" width="108" height="52" rx="10" fill="#1b263b"/><rect x="215" y="22" width="90" height="36" rx="5" fill="#eaf3e6"/>` + chu(260, 47, von, 'hm-dam hm-von')
    + (e ? `<path d="${thuan ? `M${xa + 14} 28H196` : `M196 28H${xa + 14}`}" stroke="#c2410c" stroke-width="2.500" marker-end="url(#${g}m)"/><path d="${thuan ? `M324 28H${xb - 14}` : `M${xb - 14} 28H324`}" stroke="#c2410c" stroke-width="2.500" marker-end="url(#${g}m)"/>${chu(xa + 34, 20, 'e⁻', 'hm-dam', 'middle', '#c2410c')}${chu(xb - 34, 20, 'e⁻', 'hm-dam', 'middle', '#c2410c')}` : '')
    + chu(260, 104, 'cầu muối') + chu(xa - 24, 146, a.metal, 'hm-dam', 'end') + chu(xb + 24, 146, b.metal, 'hm-dam', 'start') + chu(xa, 274, `dung dịch ${a.ion}`) + chu(xb, 274, `dung dịch ${b.ion}`);
  return khung(W, 284, `Pin điện hoá ${a.metal} và ${b.metal}`, defs, s, 'hm-pin');
}