// Pho IR, pho MS, hinh ve trong de, chuan do KMnO4, nhan dung cu. Khong can thu vien.
// Moi ham gan*(el) dung vao mot the div va tra ve ham huy. Pho la mo phong, vi tri peak lay theo so lieu thuc nghiem lam tron.
import { veDong } from './congThuc.js';
import { veBurette } from './hinhMinhHoa.js';
import { MO_PHONG, so, docSo } from './moPhong11.js';

const nut = (k, v, chu, chon, them = '') => `<button type="button" class="mp-nut${chon ? ' mp-chon' : ''}" data-k="${k}" data-v="${v}" aria-pressed="${!!chon}" ${them}>${chu}</button>`;
const kq = (dung, chu) => `<div class="mp-kq ${dung ? 'mp-dung' : 'mp-sai'}" role="status"><b>${dung ? 'Đúng.' : 'Chưa đúng.'}</b> ${chu}</div>`;
const nghe = (el, ham) => { const f = e => { const b = e.target.closest('[data-k]'); if (b && el.contains(b) && !b.disabled) ham(b.dataset.k, b.dataset.v); }, p = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('g[data-k]')) { e.preventDefault(); f(e); } }; el.addEventListener('click', f); el.addEventListener('keydown', p); return () => { el.removeEventListener('click', f); el.removeEventListener('keydown', p); el.innerHTML = ''; }; };
const tron = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- 1. Du lieu ---------- */
// ir: [so song, do sau, do rong, kieu (0 nhon, 1 rong), co ghi so]. ms: [m/z, cuong do]
const CHS = [2960, 48, 30, 0, 1], VT = [[1455, 24, 22, 0], [1375, 22, 20, 0], [880, 16, 24, 0]];
export const CHAT = {
  ethanol: { ten: 'ethanol', ct: 'CH₃–CH₂–OH', pt: 'C₂H₆O', M: 46, loai: 'alcohol', ir: [[3340, 70, 165, 1, 1], [2975, 46, 30, 0, 1], [1055, 58, 26, 0, 1], ...VT], ms: [[27, 22], [29, 30], [31, 100], [43, 11], [45, 52], [46, 22]] },
  propan1ol: { ten: 'propan-1-ol', ct: 'CH₃–CH₂–CH₂–OH', pt: 'C₃H₈O', M: 60, loai: 'alcohol', ir: [[3330, 70, 165, 1, 1], CHS, [1055, 54, 26, 0, 1], ...VT], ms: [[27, 16], [29, 15], [31, 100], [42, 10], [59, 11], [60, 7]] },
  phenol: { ten: 'phenol', ct: 'C₆H₅–OH', pt: 'C₆H₆O', M: 94, loai: 'phenol', ir: [[3350, 66, 165, 1, 1], [3045, 20, 20, 0], [1595, 55, 20, 0, 1], [1498, 50, 16, 0], [1230, 62, 30, 0, 1], [752, 55, 18, 0], [690, 48, 16, 0]], ms: [[39, 20], [40, 10], [65, 20], [66, 25], [94, 100]] },
  benzylalcohol: { ten: 'benzyl alcohol', ct: 'C₆H₅–CH₂–OH', pt: 'C₇H₈O', M: 108, loai: 'alcohol', ir: [[3330, 70, 160, 1, 1], [3030, 24, 18, 0, 1], [2875, 28, 26, 0], [1497, 30, 14, 0], [1455, 40, 16, 0], [1020, 62, 24, 0, 1], [735, 58, 16, 0], [697, 60, 14, 0]], ms: [[51, 20], [77, 55], [79, 100], [91, 15], [107, 65], [108, 85]] },
  acetic: { ten: 'acetic acid', ct: 'CH₃–COOH', pt: 'C₂H₄O₂', M: 60, loai: 'acid', ir: [[3000, 60, 330, 1, 1], [2650, 14, 90, 1], [1715, 84, 24, 0, 1], [1415, 40, 24, 0], [1290, 56, 28, 0, 1], [935, 36, 40, 0]], ms: [[15, 17], [29, 11], [43, 100], [45, 88], [60, 73]] },
  propanoic: { ten: 'propanoic acid', ct: 'CH₃–CH₂–COOH', pt: 'C₃H₆O₂', M: 74, loai: 'acid', ir: [[2990, 60, 330, 1, 1], [2650, 14, 90, 1], [1715, 84, 24, 0, 1], [1465, 34, 22, 0], [1240, 52, 28, 0, 1], [930, 34, 40, 0]], ms: [[27, 60], [28, 100], [29, 85], [45, 57], [57, 30], [73, 48], [74, 79]] },
  benzoic: { ten: 'benzoic acid', ct: 'C₆H₅–COOH', pt: 'C₇H₆O₂', M: 122, loai: 'acid', ir: [[2950, 52, 330, 1, 1], [2670, 14, 90, 1], [1690, 84, 24, 0, 1], [1600, 26, 14, 0], [1290, 58, 28, 0, 1], [705, 62, 18, 0]], ms: [[50, 12], [51, 30], [77, 70], [105, 100], [122, 85]] },
  propanal: { ten: 'propanal', ct: 'CH₃–CH₂–CHO', pt: 'C₃H₆O', M: 58, loai: 'aldehyde', ir: [[2980, 46, 28, 0, 1], [2820, 40, 15, 0, 1], [2720, 40, 15, 0, 1], [1730, 86, 22, 0, 1], [1460, 24, 20, 0], [1390, 28, 18, 0]], ms: [[27, 55], [28, 70], [29, 100], [57, 25], [58, 80]] },
  benzaldehyde: { ten: 'benzaldehyde', ct: 'C₆H₅–CHO', pt: 'C₇H₆O', M: 106, loai: 'aldehyde', ir: [[3065, 20, 18, 0], [2820, 36, 15, 0, 1], [2735, 38, 15, 0, 1], [1703, 86, 22, 0, 1], [1597, 44, 14, 0, 1], [1205, 48, 20, 0], [745, 58, 16, 0], [688, 50, 14, 0]], ms: [[50, 20], [51, 40], [77, 100], [105, 95], [106, 97]] },
  acetone: { ten: 'acetone', ct: 'CH₃–CO–CH₃', pt: 'C₃H₆O', M: 58, loai: 'ketone', ir: [[2965, 28, 28, 0, 1], [1715, 87, 22, 0, 1], [1420, 32, 20, 0], [1362, 48, 18, 0]], ms: [[15, 23], [42, 7], [43, 100], [58, 28]] },
  butanone: { ten: 'butanone', ct: 'CH₃–CO–CH₂–CH₃', pt: 'C₄H₈O', M: 72, loai: 'ketone', ir: [[2975, 56, 28, 0, 1], [1718, 87, 22, 0, 1], [1460, 32, 20, 0], [1365, 46, 18, 0]], ms: [[27, 10], [29, 25], [43, 100], [57, 6], [72, 17]] },
  ethylacetate: { ten: 'ethyl acetate', ct: 'CH₃–COO–CH₂–CH₃', pt: 'C₄H₈O₂', M: 88, loai: 'ester', ir: [[2980, 42, 28, 0, 1], [1742, 87, 22, 0, 1], [1375, 44, 18, 0], [1240, 84, 30, 0, 1], [1048, 56, 22, 0]], ms: [[29, 13], [43, 100], [45, 14], [61, 15], [70, 11], [88, 6]] },
  methylacetate: { ten: 'methyl acetate', ct: 'CH₃–COO–CH₃', pt: 'C₃H₆O₂', M: 74, loai: 'ester', ir: [[2955, 34, 28, 0, 1], [1745, 87, 22, 0, 1], [1370, 44, 18, 0], [1245, 84, 30, 0, 1], [1048, 50, 22, 0]], ms: [[15, 20], [29, 10], [42, 10], [43, 100], [59, 8], [74, 20]] },
  methylformate: { ten: 'methyl formate', ct: 'HCOO–CH₃', pt: 'C₂H₄O₂', M: 60, loai: 'ester', ir: [[2955, 38, 28, 0, 1], [1725, 87, 22, 0, 1], [1210, 84, 30, 0, 1], [1160, 60, 22, 0]], ms: [[15, 12], [29, 62], [31, 100], [32, 34], [60, 32]] },
  ethylamine: { ten: 'ethylamine', ct: 'CH₃–CH₂–NH₂', pt: 'C₂H₇N', M: 45, loai: 'amine', ir: [[3370, 32, 20, 0, 1], [3290, 30, 20, 0, 1], [2965, 56, 30, 0, 1], [1610, 36, 26, 0], [1455, 24, 20, 0], [800, 38, 50, 0]], ms: [[27, 13], [28, 25], [30, 100], [44, 19], [45, 20]] },
  hexane: { ten: 'hexane', ct: 'CH₃–[CH₂]₄–CH₃', pt: 'C₆H₁₄', M: 86, loai: 'alkane', ir: [[2960, 76, 26, 0, 1], [2925, 78, 24, 0], [2865, 60, 22, 0, 1], [1465, 44, 18, 0, 1], [1380, 30, 16, 0], [725, 16, 16, 0]], ms: [[27, 30], [29, 50], [41, 65], [43, 75], [57, 100], [86, 15]] },
  ethane: { pt: 'C₂H₆', M: 30, ms: [[26, 23], [27, 33], [28, 100], [29, 22], [30, 26]] },
  propene: { pt: 'C₃H₆', M: 42, ms: [[27, 38], [39, 70], [40, 28], [41, 100], [42, 69]] },
  benzene: { pt: 'C₆H₆', M: 78, ms: [[39, 13], [50, 15], [51, 19], [52, 19], [77, 22], [78, 100]] },
  toluene: { pt: 'C₇H₈', M: 92, ms: [[39, 10], [51, 8], [65, 12], [91, 100], [92, 75]] },
};
export const LOAI_IR = { alcohol: 'Alcohol', phenol: 'Phenol', acid: 'Carboxylic acid', aldehyde: 'Aldehyde', ketone: 'Ketone', ester: 'Ester', amine: 'Amine', alkane: 'Alkane' };
export const VUNG = {
  oh: [3650, 3200, 'O–H (alcohol, phenol)', '#C2410C'], cooh: [3300, 2500, 'O–H (carboxylic acid)', '#C2410C'], nh: [3500, 3250, 'N–H (amine)', '#0F766E'],
  ch: [3000, 2850, 'C–H', '#475569'], cho: [2830, 2695, 'C–H của –CHO', '#A16207'], co: [1780, 1650, 'C=O', '#1D4ED8'], coc: [1300, 1000, 'C–O', '#15703A'],
};

/* ---------- 2. Ve pho ---------- */
export function doTruyen(ir, x) { // do truyen qua (%) tai so song x
  let t = 95 - Math.sin(x * 0.017) * 0.5; for (const [w, d, r, k] of ir) { const u = (x - w) / r; t -= k ? d * Math.exp(-(Math.abs(u) ** 2.3) * 0.9) : d * (0.5 / (1 + u * u * 1.6) + 0.5 * Math.exp(-u * u * 1.8)); }
  if (x < 1500) t -= Math.min(1, (1500 - x) / 260) * (Math.abs(Math.sin(x * 0.043)) ** 3 * 7 + Math.abs(Math.cos(x * 0.071)) ** 4 * 5); return Math.max(4, Math.min(97, t));
}
const X = w => 50 + (4000 - w) / 3500 * 650, Y = t => 34 + (100 - t) * 2.1;
export function veIR(ir, tuy = {}) { // tuy: so (ghi so song), chu (ghi A, B, C), vung [khoa], con (so song dang soi)
  let d = ''; for (let w = 4000; w >= 500; w -= 5) d += (d ? 'L' : 'M') + X(w).toFixed(1) + ' ' + Y(doTruyen(ir, w)).toFixed(1);
  const P = ir.filter(p => p[4]).sort((a, b) => b[0] - a[0]); let cu = -99, cy = 0; // peak sau qua thi ghi so ben canh, hai so gan nhau thi xuong dong
  const nhan = tuy.so || tuy.chu ? P.map((p, i) => { const x = X(p[0]), y0 = Y(doTruyen(ir, p[0])) + 18, sau = y0 > 214, trai = p[0] > 1500; let y = sau ? 238 : y0; if (!sau && tuy.so && x - cu < 50 && Math.abs(y - cy) < 19) y = cy + 19; cu = x; cy = y; return `<text x="${sau ? x + (trai ? -7 : 7) : x}" y="${y}" text-anchor="${sau ? trai ? 'end' : 'start' : 'middle'}" class="ir-so">${tuy.chu ? 'ABCDEF'[i] : p[0]}</text>`; }).join('') : '';
  const vung = (tuy.vung || []).map(k => { const v = VUNG[k], a = X(v[0]), b = X(v[1]); return `<rect x="${a}" y="34" width="${b - a}" height="210" fill="${v[3]}" opacity=".13"/><text x="${Math.max(120, (a + b) / 2)}" y="26" text-anchor="middle" class="ir-vung" fill="${v[3]}">${v[2]}</text>`; }).join('');
  const con = tuy.con ? `<line x1="${X(tuy.con)}" x2="${X(tuy.con)}" y1="34" y2="244" stroke="#C2410C" stroke-width="1.5"/><circle cx="${X(tuy.con)}" cy="${Y(doTruyen(ir, tuy.con))}" r="5" fill="#C2410C" stroke="#fff" stroke-width="2"/>` : '';
  return `<svg class="ir-svg" viewBox="-18 0 746 296" role="img" aria-label="Phổ hồng ngoại">${vung}${[4000, 3500, 3000, 2500, 2000, 1500, 1000, 500].map(w => `<line x1="${X(w)}" x2="${X(w)}" y1="34" y2="244" stroke="#e2e8f0"/><text x="${X(w)}" y="262" text-anchor="middle" class="ir-truc">${w}</text>`).join('')}${[100, 50, 0].map(t => `<line x1="50" x2="700" y1="${Y(t)}" y2="${Y(t)}" stroke="#e2e8f0"/><text x="44" y="${Y(t) + 5}" text-anchor="end" class="ir-truc">${t}</text>`).join('')}<rect x="50" y="34" width="650" height="210" fill="none" stroke="#94a3b8"/><path d="${d}" fill="none" stroke="#1b263b" stroke-width="2" stroke-linejoin="round"/>${nhan}${con}<text x="375" y="286" text-anchor="middle" class="ir-truc">Số sóng (cm⁻¹)</text><text x="-3" y="139" text-anchor="middle" class="ir-truc" transform="rotate(-90 -3 139)">Độ truyền qua (%)</text></svg>`;
}
export function veMS(ms, tuy = {}) { // tuy: bam (bam duoc vao peak), dung (m/z peak dung), sai
  const m1 = Math.ceil((ms[ms.length - 1][0] + 8) / 10) * 10, m0 = Math.max(0, Math.floor((ms[0][0] - 6) / 10) * 10), x = m => 50 + (m - m0) / (m1 - m0) * 640, y = i => 244 - i * 1.95, b = m1 - m0 > 70 ? 20 : 10;
  const tr = []; for (let m = Math.ceil(m0 / b) * b; m <= m1; m += b) tr.push(m);
  const canh = j => { const g = k => ms[k] && Math.abs(x(ms[k][0]) - x(ms[j][0])) < 20 && ms[k][1] > ms[j][1] - 8; return g(j + 1) ? ['end', 4] : g(j - 1) ? ['start', -4] : ['middle', 0]; };
  return `<svg class="ir-svg" viewBox="-18 -14 746 304" role="img" aria-label="Phổ khối lượng">${[0, 50, 100].map(i => `<line x1="50" x2="700" y1="${y(i)}" y2="${y(i)}" stroke="#e2e8f0"/><text x="44" y="${y(i) + 5}" text-anchor="end" class="ir-truc">${i}</text>`).join('')}${tr.map(m => `<text x="${x(m)}" y="262" text-anchor="middle" class="ir-truc">${m}</text>`).join('')}<path d="M50 34V244H700" fill="none" stroke="#94a3b8"/>${ms.map(([m, i], j) => { const mau = tuy.dung === m ? '#15703A' : tuy.sai === m ? '#DC2626' : '#1b263b', than = `<line x1="${x(m)}" x2="${x(m)}" y1="244" y2="${y(i)}" stroke="${mau}" stroke-width="5"/><text x="${x(m) + canh(j)[1]}" y="${y(i) - 6}" text-anchor="${canh(j)[0]}" class="ir-so" style="fill:${mau}">${m}</text>`; return tuy.bam ? `<g data-k="peak" data-v="${m}" role="button" tabindex="0" class="ir-bam" aria-label="Peak ${m}"><rect x="${x(m) - Math.min(22, j ? (x(m) - x(ms[j - 1][0])) / 2 : 22)}" y="0" width="${Math.min(22, j ? (x(m) - x(ms[j - 1][0])) / 2 : 22) + Math.min(22, ms[j + 1] ? (x(ms[j + 1][0]) - x(m)) / 2 : 22)}" height="246" fill="transparent"/>${than}</g>` : than; }).join('')}<text x="375" y="284" text-anchor="middle" class="ir-truc">m/z</text><text x="-3" y="139" text-anchor="middle" class="ir-truc" transform="rotate(-90 -3 139)">Cường độ tương đối (%)</text></svg>`;
}

/* ---------- 3. Dung cu thi nghiem ---------- */
const N = 'fill="#dbeafe" stroke="none"', S = 'fill="none" stroke="#334155" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"';
export const DUNG_CU = {
  pheuchiet: ['Phễu chiết', `<path d="M33 62L50 100V112H54V100L72 62Z" ${N}/><path d="M46 14H58V26C74 34 78 52 70 68L55 100V146M49 146V100L34 68C26 52 30 34 46 26V14M46 8H58V14H46Z" ${S}/><path d="M42 116H64M64 110V122" ${S}/>`],
  binhcau: ['Bình cầu', `<path d="M20 100A32 32 0 0 0 84 100Z" ${N}/><path d="M44 12V64A34 34 0 1 0 60 64V12M41 12H63" ${S}/>`],
  binhtamgiac: ['Bình tam giác', `<path d="M27 112L18 136Q17 142 24 142H80Q87 142 86 136L77 112Z" ${N}/><path d="M43 30V66L17 134Q15 142 24 142H80Q89 142 87 134L61 66V30M39 30H65" ${S}/>`],
  burette: ['Burette', `<path d="M46 40H58V112H46Z" ${N}/><path d="M46 6V114L50 122V148M58 6V114L54 122V148M42 128H66M66 122V134" ${S}/>${[20, 32, 44, 56, 68, 80, 92, 104].map(y => `<path d="M46 ${y}H52" ${S}/>`).join('')}`],
  pipette: ['Pipette', `<path d="M50 74H54V120L52 148L50 120Z" ${N}/><path d="M50 6V54Q40 62 40 74T50 94V122L52 150L54 122V94Q64 86 64 74T54 54V6M46 24H58" ${S}/>`],
  binhdinhmuc: ['Bình định mức', `<path d="M24 108A30 30 0 0 0 80 108Z" ${N}/><path d="M46 10V72Q20 80 20 108Q20 142 34 142H70Q84 142 84 108Q84 80 58 72V10M43 10H61M46 42H58" ${S}/>`],
  ongdong: ['Ống đong', `<path d="M38 70H66V134H38Z" ${N}/><path d="M38 14V136H66V20L72 14H38M28 146H76L70 136H34Z" ${S}/>${[34, 50, 66, 82, 98, 114].map(y => `<path d="M38 ${y}H48" ${S}/>`).join('')}`],
  sinhhan: ['Ống sinh hàn', `<path d="M40 34H64V122H40Z" ${N}/><path d="M48 6V150M56 6V150M40 30H64V126H40ZM40 112H26M64 44H78" ${S}/>`],
};
const LA = ['I', 'II', 'III', 'IV'];
export const veDungCu = ds => `<div class="ir-dc">${ds.map((k, i) => `<figure><svg viewBox="0 0 104 156" aria-label="Dụng cụ ${LA[i] || ''}">${DUNG_CU[k][1]}</svg>${LA[i] && ds.length > 1 ? `<figcaption>(${LA[i]})</figcaption>` : ''}</figure>`).join('')}</div>`;

/* ---------- 4. Do thi hieu suat NH3 (so lieu gan dung) ---------- */
export const HS_NH3 = { p: [100, 200, 300, 400], duong: [['400 °C', [25, 38, 47, 55], '#1D4ED8'], ['450 °C', [16, 27, 36, 43], '#C2410C'], ['500 °C', [11, 19, 26, 32], '#15703A']] };
export function veDoThi() {
  const x = p => 60 + (p - 100) / 300 * 470, y = h => 244 - h * 3.4;
  return `<svg class="ir-svg" viewBox="0 0 640 296" role="img" aria-label="Hiệu suất tổng hợp ammonia theo áp suất và nhiệt độ">${[0, 10, 20, 30, 40, 50, 60].map(h => `<line x1="60" x2="530" y1="${y(h)}" y2="${y(h)}" stroke="#e2e8f0"/><text x="52" y="${y(h) + 5}" text-anchor="end" class="ir-truc">${h}</text>`).join('')}${HS_NH3.p.map(p => `<line x1="${x(p)}" x2="${x(p)}" y1="40" y2="244" stroke="#e2e8f0"/><text x="${x(p)}" y="262" text-anchor="middle" class="ir-truc">${p}</text>`).join('')}${HS_NH3.duong.map(([t, h, m]) => `<path d="${h.map((v, i) => (i ? 'L' : 'M') + x(HS_NH3.p[i]) + ' ' + y(v)).join('')}" fill="none" stroke="${m}" stroke-width="2.500"/>${h.map((v, i) => `<circle cx="${x(HS_NH3.p[i])}" cy="${y(v)}" r="4" fill="${m}"/>`).join('')}<text x="540" y="${y(h[3]) + 5}" class="ir-so" style="fill:${m}">${t}</text>`).join('')}<text x="295" y="286" text-anchor="middle" class="ir-truc">Áp suất (bar)</text><text x="16" y="142" text-anchor="middle" class="ir-truc" transform="rotate(-90 16 142)">Hiệu suất (%)</text></svg>`;
}
/* Hinh va phat bieu cua mot cau: q.hinh = [loai, khoa, kieu ghi], q.pb = cac phat bieu danh so */
// Công thức khung phân tử. k: { a: [[nguyên tố, x, y]], b: [[i, j, bậc]] }, toạ độ tính theo độ dài liên kết. H tự tính.
export function veKhung(k) {
  const U = 44, VAL = { C: 4, N: 3, O: 2 }, MAU = { O: '#DC2626', N: '#2563EB' }, A = k.a.map(([e, x, y]) => ({ e, x: x * U, y: y * U }));
  const ke = A.map((_, i) => k.b.filter(b => b[0] === i || b[1] === i).map(([p, q, o]) => [p === i ? q : p, o])), f = n => n.toFixed(1);
  const net = k.b.map(([i, j, o]) => {
    const p = A[i], q = A[j], L = Math.hypot(q.x - p.x, q.y - p.y), ux = (q.x - p.x) / L, uy = (q.y - p.y) / L, cp = p.e === 'C' ? 0 : 12, cq = q.e === 'C' ? 0 : 12;
    const ben = [...ke[i], ...ke[j]].reduce((s, [n]) => s + Math.sign(Math.round((A[n].x - p.x) * -uy + (A[n].y - p.y) * ux)), 0), cuoi = ke[i].length === 1 || ke[j].length === 1;
    const ve = (d, c) => `<path d="M${f(p.x - uy * d + ux * Math.max(c, cp))} ${f(p.y + ux * d + uy * Math.max(c, cp))}L${f(q.x - uy * d - ux * Math.max(c, cq))} ${f(q.y + ux * d - uy * Math.max(c, cq))}"/>`;
    return o === 1 ? ve(0, 0) : o === 3 ? ve(0, 0) + ve(5, 0) + ve(-5, 0) : cuoi ? ve(3, 0) + ve(-3, 0) : ve(0, 0) + ve(ben >= 0 ? 6 : -6, 6);
  }).join('');
  const chu = A.map((a, i) => {
    if (a.e === 'C') return '';
    const h = VAL[a.e] - ke[i].reduce((s, x) => s + x[1], 0), H = h ? 'H' + (h > 1 ? '₀₁₂₃'[h] : '') : '', trai = H && ke[i].length === 1 && A[ke[i][0][0]].x > a.x + 2;
    const phai = ke[i].some(([n]) => A[n].x > a.x + 2), dy = ke[i].reduce((t, [n]) => t + A[n].y - a.y, 0), dat = (t, neo, dx, d) => `<text x="${f(a.x)}" y="${f(a.y)}" dx="${dx}em" dy="${d}em" text-anchor="${neo}" fill="${MAU[a.e]}">${t}</text>`;
    // NH nằm giữa mạch: H viết trên hoặc dưới N để không đè lên liên kết
    if (H && !trai && phai && ke[i].length > 1) return dat(a.e, 'middle', 0, .35) + dat(H, 'middle', 0, dy > 0 ? -.6 : 1.3);
    return trai ? dat(H + a.e, 'end', .36, .35) : H ? dat(a.e + H, 'start', -.38, .35) : dat(a.e, 'middle', 0, .35);
  }).join('');
  const X = A.map(a => a.x), Y = A.map(a => a.y), le = Math.max(...X) - Math.min(...X) > 340 ? 50 : 34, x0 = Math.min(...X) - le, y0 = Math.min(...Y) - 20, w = Math.max(...X) + le - x0, h = Math.max(...Y) + 20 - y0;
  return `<svg class="kh-svg${w > 400 ? ' kh-rong' : ''}" viewBox="${f(x0)} ${f(y0)} ${f(w)} ${f(h)}" style="max-width:${Math.round(w * 1.25)}px" role="img" aria-label="Công thức khung phân tử"><g fill="none" stroke="#1B263B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${net}</g>${chu}</svg>`;
}
export function veHinh(h) { if (!h) return ''; const [l, k, t] = h; return `<div class="ir-hinh">${l === 'ir' ? veIR(typeof k === 'string' ? CHAT[k].ir : k, { [t || 'so']: true }) : l === 'ms' ? veMS(CHAT[k].ms) : l === 'dc' ? veDungCu(k) : l === 'khung' ? veKhung(k) : veDoThi()}</div>`; }
export const veDe = q => `<p>${veDong(q.de)}</p>${q.pb ? `<ol class="ir-pb">${q.pb.map((x, i) => `<li><b>(${i + 1})</b> ${veDong(x)}</li>`).join('')}</ol>` : ''}${(q.hinh ? Array.isArray(q.hinh[0]) ? q.hinh : [q.hinh] : []).map(veHinh).join('')}`;
// Chuyen cau pho cu (id ir_11_..., truong peaks: wn, depth, width) sang cau hoi moi. Khong hien ten, nhan peak truoc khi nop.
export const chuyenPhoCu = c => ({ id: c.id, bai: c.lesson || (c.grade === 12 ? '' : 'k11_b12'), chuong: c.chapterId, muc: 2, kieu: 'tn', de: `Chất X có peak ion phân tử [M⁺] ở m/z = ${c.ms} và có phổ IR như hình. X là chất nào?`, hinh: ['ir', c.peaks.map(p => [p.wn, p.depth, p.width, p.width > 100 ? 1 : 0, 1]), 'so'], ds: c.options, dap: c.options.indexOf(c.name), giai: c.coreExplanation, bay: '' });

/* ---------- 5. Mo phong Doc pho IR ---------- */
const HOI = [
  ['Vùng trên 2500 cm⁻¹ có gì?', [['oh', 'Dải rộng 3650 – 3200 (lưỡi O–H)'], ['cooh', 'Dải rất rộng 3300 – 2500 (O–H của acid)'], ['nh', 'Một hoặc hai răng nhọn 3500 – 3250 (N–H)'], ['khong', 'Chỉ có C–H gần 2950']]],
  ['Vùng 1780 – 1650 cm⁻¹ có thanh kiếm C=O không?', [['co', 'Có C=O'], ['khong', 'Không có C=O']]],
  ['Có C=O mà không có O–H. Dấu hiệu nào giúp chọn tiếp?', [['cho', 'Hai răng thỏ 2830 – 2695 (–CHO)'], ['coc', 'Thêm kiếm C–O rất mạnh 1300 – 1000'], ['khong', 'Không có cả hai']]],
];
export function dapIR(loai) { return { alcohol: ['oh', 'khong'], phenol: ['oh', 'khong'], acid: ['cooh', 'co'], amine: ['nh', 'khong'], alkane: ['khong', 'khong'], aldehyde: ['khong', 'co', 'cho'], ester: ['khong', 'co', 'coc'], ketone: ['khong', 'co', 'khong'] }[loai]; }
const VI_IR = {
  alcohol: 'Có lưỡi O–H, không có C=O.', phenol: 'Có lưỡi O–H, không có C=O, thêm tín hiệu vòng benzene gần 1600 và 1500 cm⁻¹.', acid: 'Lưỡi O–H rất rộng trùm cả C–H, kèm C=O.', amine: 'Hai răng N–H nhọn là nhóm –NH₂. Không có C=O.', alkane: 'Chỉ có C–H, không có nhóm chức.',
  aldehyde: 'C=O kèm hai răng thỏ của C–H trong –CHO.', ester: 'Hai kiếm C=O và C–O đều rất mạnh, không có O–H.', ketone: 'Chỉ một kiếm C=O. Tín hiệu 2965 – 2975 là C–H, không phải O–H.',
};
export function ganDocIR(el) {
  const DS = tron(Object.keys(CHAT).filter(k => CHAT[k].ir)); let i = 0, b = 0, sai = null, con = 2950, loai = null;
  const moi = j => { i = (j + DS.length) % DS.length; b = 0; sai = null; loai = null; };
  const ve = () => {
    const c = CHAT[DS[i]], d = dapIR(c.loai), xong = b >= d.length, vung = d.slice(0, b).map((k, j) => j === 1 ? k === 'co' ? 'co' : '' : k === 'khong' ? '' : k).filter(Boolean), LO = ['alcohol', 'acid', 'aldehyde', 'ketone', 'ester', 'amine', 'alkane', 'phenol'], het = loai !== null;
    el.innerHTML = `<div class="mp"><div class="mp-o"><div class="mp-tt">Phổ ${i + 1}/${DS.length} <span>${het ? c.ten + ', ' + c.ct : 'Chưa biết chất'}</span></div>${veIR(c.ir, { vung, con, so: het })}<label class="mp-truot"><span>Kéo để đọc số sóng: <b data-doc>${con} cm⁻¹</b></span><input type="range" min="500" max="4000" step="5" value="${4500 - con}" data-keo aria-label="Số sóng"></label></div>
<div class="mp-o">${d.slice(0, b).map((k, j) => `<p class="mp-nho">${HOI[j][0]} <b>${HOI[j][1].find(x => x[0] === k)[1]}</b></p>`).join('')}${!xong ? `<p><b>Bước ${b + 1}.</b> ${HOI[b][0]}</p><div class="mp-hang">${HOI[b][1].map(([k, t]) => nut('tl', k, t)).join('')}</div>` : `<p><b>Bước ${b + 1}.</b> Chất này thuộc loại nào?</p><div class="mp-hang">${LO.map(k => `<button type="button" class="mp-nut${het && k === c.loai ? ' mp-dung' : loai === k ? ' mp-sai' : ''}" data-k="loai" data-v="${k}" ${het ? 'disabled' : ''}>${LOAI_IR[k]}</button>`).join('')}</div>`}${sai ? kq(false, sai) : ''}${het ? kq(loai === c.loai, VI_IR[c.loai]) : ''}<div class="mp-hang">${xong ? '' : nut('xem', '', 'Xem bước này')}${nut('sang', '', 'Phổ khác')}</div></div></div>`;
  };
  const keo = e => { if (!e.target.matches('[data-keo]')) return; con = 4500 - +e.target.value; const s = el.querySelector('.ir-svg'), l = s.querySelector('line[stroke="#C2410C"]'), o = s.querySelector('circle'), x = X(con); l.setAttribute('x1', x); l.setAttribute('x2', x); o.setAttribute('cx', x); o.setAttribute('cy', Y(doTruyen(CHAT[DS[i]].ir, con))); el.querySelector('[data-doc]').textContent = con + ' cm⁻¹'; };
  el.addEventListener('input', keo);
  const bo = nghe(el, (k, v) => {
    const d = dapIR(CHAT[DS[i]].loai); sai = null;
    if (k === 'tl') { if (v === d[b]) b++; else sai = b === 0 ? v === 'cooh' ? 'Dải O–H của acid phải kéo tới gần 2500 và trùm lên C–H.' : v === 'oh' ? 'Kéo thước tới 3200 – 3650 xem có dải lõm rộng không.' : v === 'nh' ? 'Răng N–H phải nhọn và hẹp, nằm trên 3250.' : 'Bên trái 3000 cm⁻¹ còn tín hiệu.' : b === 1 ? 'Kéo thước tới khoảng 1700 rồi xem lại.' : 'So lại vùng 2830 – 2695 và vùng 1300 – 1000.'; }
    if (k === 'xem') b++; if (k === 'loai') loai = v; if (k === 'sang') moi(i + 1); ve();
  }); ve(); return () => { el.removeEventListener('input', keo); bo(); };
}

/* ---------- 6. Mo phong Doc pho MS ---------- */
export function luaChonMS(k) { const c = CHAT[k]; return [c.pt, ...tron([...new Set(Object.values(CHAT).filter(x => x.M !== c.M).sort((a, b) => Math.abs(a.M - c.M) - Math.abs(b.M - c.M)).map(x => x.pt))].slice(0, 5)).slice(0, 3)]; }
export function ganDocMS(el) {
  const DS = tron(Object.keys(CHAT).filter(k => CHAT[k].ms)); let i = 0, p = null, ct = null, lua;
  const moi = j => { i = (j + DS.length) % DS.length; p = null; ct = null; lua = tron(luaChonMS(DS[i])); };
  const ve = () => {
    const c = CHAT[DS[i]], cao = c.ms.reduce((a, b) => b[1] > a[1] ? b : a)[0], dung = p === c.M;
    el.innerHTML = `<div class="mp"><div class="mp-hoi">Phổ ${i + 1}/${DS.length}. ${dung ? `M = ${c.M}. Công thức phân tử nào phù hợp?` : 'Bấm vào peak ion phân tử [M⁺].'}</div><div class="mp-o">${veMS(c.ms, { bam: !dung, dung: dung ? c.M : null, sai: dung ? null : p })}</div>
${p === null ? '' : dung ? kq(true, `Peak có m/z lớn nhất là ${c.M}, nên phân tử khối bằng ${c.M}.${cao !== c.M ? ` Peak cao nhất (${cao}) chỉ là mảnh vỡ bền.` : ''}`) : kq(false, p === cao ? 'Đây là peak cao nhất, tức mảnh ion xuất hiện nhiều nhất. Hãy tìm peak có m/z lớn nhất.' : 'Đây là mảnh ion nhỏ hơn phân tử. Hãy tìm peak có m/z lớn nhất.')}
${dung ? `<div class="mp-hang">${lua.map(x => `<button type="button" class="mp-nut${ct && x === c.pt ? ' mp-dung' : ct === x ? ' mp-sai' : ''}" data-k="ct" data-v="${x}" ${ct ? 'disabled' : ''}>${x}</button>`).join('')}</div>${ct ? kq(ct === c.pt, `${c.pt} có M = ${c.M}. Phổ MS một mình không phân biệt được các đồng phân.`) : ''}` : ''}<div class="mp-hang">${nut('sang', '', 'Phổ khác')}</div></div>`;
  };
  moi(0); const bo = nghe(el, (k, v) => { if (k === 'peak') p = +v; if (k === 'ct') ct = v; if (k === 'sang') moi(i + 1); ve(); }); ve(); return bo;
}

/* ---------- 7. Mo phong Tim chat tu %, MS, IR ---------- */
export const BAI_TIM = [
  ['ethanol', [['CH₃–CH₂–OH', 'alcohol'], ['CH₃–O–CH₃', 'ether']]], ['acetone', [['CH₃–CO–CH₃', 'ketone'], ['CH₃–CH₂–CHO', 'aldehyde'], ['CH₂=CH–CH₂–OH', 'alcohol']]], ['propanal', [['CH₃–CO–CH₃', 'ketone'], ['CH₃–CH₂–CHO', 'aldehyde'], ['CH₂=CH–CH₂–OH', 'alcohol']]],
  ['acetic', [['CH₃–COOH', 'acid'], ['HCOO–CH₃', 'ester'], ['HO–CH₂–CHO', 'alcohol có –CHO']]], ['methylformate', [['CH₃–COOH', 'acid'], ['HCOO–CH₃', 'ester'], ['HO–CH₂–CHO', 'alcohol có –CHO']]],
  ['methylacetate', [['CH₃–CH₂–COOH', 'acid'], ['CH₃–COO–CH₃', 'ester'], ['CH₃–CO–CH₂–OH', 'ketone có –OH']]], ['propanoic', [['CH₃–CH₂–COOH', 'acid'], ['CH₃–COO–CH₃', 'ester'], ['CH₃–CO–CH₂–OH', 'ketone có –OH']]],
  ['ethylacetate', [['CH₃–COO–CH₂–CH₃', 'ester'], ['CH₃–CH₂–CH₂–COOH', 'acid'], ['CH₃–CO–CH₂–CH₂–OH', 'ketone có –OH']]], ['butanone', [['CH₃–CO–CH₂–CH₃', 'ketone'], ['CH₃–CH₂–CH₂–CHO', 'aldehyde'], ['CH₂=CH–CH₂–CH₂–OH', 'alcohol']]],
  ['benzylalcohol', [['C₆H₅–CH₂–OH', 'alcohol'], ['C₆H₅–O–CH₃', 'ether'], ['HO–C₆H₄–CH₃', 'phenol']]],
];
export const dem = pt => { const s = '₀₁₂₃₄₅₆₇₈₉', o = { C: 0, H: 0, O: 0 }; for (const m of pt.matchAll(/([CHO])([₀-₉]*)/g)) o[m[1]] += m[2] ? +[...m[2]].map(x => s.indexOf(x)).join('') : 1; return o; };
export function ganTimChat(el) {
  let i = 0, b = 0, bao = null, v = {}, chon = null, ds;
  const moi = j => { i = (j + BAI_TIM.length) % BAI_TIM.length; b = 0; bao = null; v = {}; chon = null; ds = tron(BAI_TIM[i][1]); };
  const o = (k, t) => `<input class="mp-in" data-in="${k}" inputmode="decimal" autocomplete="off" aria-label="${t}" value="${v[k] ?? ''}">`;
  const ve = () => {
    const c = CHAT[BAI_TIM[i][0]], n = dem(c.pt), pc = 1200 * n.C / c.M, ph = 100 * n.H / c.M;
    el.innerHTML = `<div class="mp"><div class="mp-hoi">Bài ${i + 1}/${BAI_TIM.length}. Chất X có ${so(pc, 2)}% C, ${so(ph, 2)}% H, còn lại là O. Tìm X từ hai phổ dưới đây.</div><div class="mp-cot2"><div class="mp-o"><div class="mp-tt">Phổ MS</div>${veMS(c.ms, { dung: b > 0 ? c.M : null })}</div><div class="mp-o"><div class="mp-tt">Phổ IR</div>${veIR(c.ir, { so: true, vung: chon ? { alcohol: ['oh'], acid: ['cooh', 'co'], aldehyde: ['cho', 'co'], ketone: ['co'], ester: ['co', 'coc'] }[c.loai] : [] })}</div></div>
<div class="mp-o"><div class="mp-buoc"><b>Bước 1.</b> Đọc phân tử khối trên phổ MS.<div class="mp-ct">M = ${b > 0 ? c.M : o('M', 'Phân tử khối') + nut('k1', '', 'Kiểm tra')}</div></div>
${b > 0 ? `<div class="mp-buoc"><b>Bước 2.</b> Tính số nguyên tử: lấy M × % : nguyên tử khối.<div class="mp-ct">${b > 1 ? c.pt : `C ${o('C', 'Số C')} H ${o('H', 'Số H')} O ${o('O', 'Số O')} ${nut('k2', '', 'Kiểm tra')}`}</div></div>` : ''}
${b > 1 ? `<div class="mp-buoc"><b>Bước 3.</b> Dùng phổ IR chọn công thức cấu tạo.<div class="mp-ct">${ds.map(x => `<button type="button" class="mp-nut${chon && x[0] === c.ct ? ' mp-dung' : chon === x[0] ? ' mp-sai' : ''}" data-k="ct" data-v="${x[0]}" ${chon ? 'disabled' : ''}>${x[0]}</button>`).join('')}</div></div>` : ''}${bao ? kq(...bao) : ''}<div class="mp-hang">${b < 2 ? nut('xem', '', 'Xem cách tính') : ''}${nut('sang', '', 'Bài khác')}</div></div></div>`;
  };
  moi(0); const bo = nghe(el, (k, x) => {
    const c = CHAT[BAI_TIM[i][0]], n = dem(c.pt); el.querySelectorAll('[data-in]').forEach(e => { v[e.dataset.in] = e.value.replace(/[^\d.,]/g, ''); });
    if (k === 'k1') { const d = docSo(v.M) === c.M; bao = [d, d ? `[M⁺] ở m/z = ${c.M}.` : 'Tìm peak có m/z lớn nhất.']; if (d) b = 1; }
    if (k === 'k2') { const d = ['C', 'H', 'O'].every(e => docSo(v[e]) === n[e]); bao = [d, d ? `${c.pt}, M = ${c.M}.` : 'Kiểm lại: số C = M × %C : 1200, số H = M × %H : 100, phần còn lại chia 16.']; if (d) b = 2; }
    if (k === 'xem') { bao = [true, b === 0 ? `Peak có m/z lớn nhất là ${c.M}.` : `C: ${c.M} × ${so(1200 * n.C / c.M, 2)} : 1200 = ${n.C}; H: ${c.M} × ${so(100 * n.H / c.M, 2)} : 100 = ${n.H}; O: (${c.M} − ${12 * n.C} − ${n.H}) : 16 = ${n.O}.`]; b++; }
    if (k === 'ct') { chon = x; bao = [x === c.ct, VI_IR[c.loai]]; } if (k === 'sang') moi(i + 1); ve();
  }); const phim = e => { if (e.key === 'Enter' && e.target.matches('[data-in]')) el.querySelector(b === 0 ? '[data-k="k1"]' : '[data-k="k2"]').click(); }; el.addEventListener('keydown', phim); ve(); return () => { el.removeEventListener('keydown', phim); bo(); };
}

/* ---------- 8. Chuan do bang KMnO4 ---------- */
export const CHAT_KHU = { fe: { ten: 'FeSO₄', he: 5, pt: '5Fe²⁺ + MnO₄⁻ + 8H⁺ → 5Fe³⁺ + Mn²⁺ + 4H₂O', ti: 'n_{Fe²⁺} = 5 × n_{KMnO₄}' }, h2o2: { ten: 'H₂O₂', he: 2.5, pt: '5H₂O₂ + 2MnO₄⁻ + 6H⁺ → 5O₂ + 2Mn²⁺ + 8H₂O', ti: 'n_{H₂O₂} = 2,5 × n_{KMnO₄}' } };
export function ganChuanDoMn(el) {
  let c = 'fe', C, V, b, sai, nhap, xong; const Cm = 0.02, V0 = 10;
  const moi = k => { c = k; const v = Math.round((9 + Math.random() * 6) * 10) / 10; C = CHAT_KHU[c].he * Cm * v / V0; V = 0; b = 0; sai = null; nhap = ''; xong = null; };
  const tuong = () => V0 * C / (CHAT_KHU[c].he * Cm);
  const ve = () => {
    const K = CHAT_KHU[c], v0 = tuong(), hong = V > v0 - 1e-9, dam = V > v0 + 0.35, muc = 40 + V * 7.2;
    const binh = veBurette(V, dam ? '#d8b4fe' : hong ? '#fbcfe8' : '#eef4fa', `Chuẩn độ, đã nhỏ ${so(V)} mL`, '#7E22CE');
    el.innerHTML = `<div class="mp"><div class="mp-hang">${Object.keys(CHAT_KHU).map(k => nut('c', k, 'Chuẩn độ ' + CHAT_KHU[k].ten, k === c)).join('')}</div><div class="mp-cot2"><div class="mp-o"><div class="mp-tt">Bình tam giác: 10 mL ${K.ten} <span>Đã nhỏ ${so(V)} mL</span></div>${binh}</div><div class="mp-o">
${b === 0 ? `<p><b>Bước 1.</b> Cho dung dịch nào vào burette?</p><div class="mp-hang">${nut('bu', 'k', 'KMnO₄ 0,02 M')}${nut('bu', 'x', K.ten + ' cần tìm nồng độ')}</div>` : b === 1 ? `<p><b>Bước 2.</b> Thêm acid nào vào bình tam giác?</p><div class="mp-hang">${nut('ac', 's', 'H₂SO₄ loãng')}${nut('ac', 'h', 'HCl')}${nut('ac', 'o', 'Không cần acid')}</div>` : `<p><b>Bước 3.</b> Nhỏ KMnO₄, lắc đều, tới khi có màu hồng nhạt bền khoảng 20 giây.</p><div class="mp-hang">${[1, 0.1].map(x => nut('v', x, '+' + so(x) + ' mL', false, dam ? 'disabled' : '')).join('')}</div>${hong && !dam ? `<p><b>Bước 4.</b> Tính nồng độ ${K.ten}.</p><div class="mp-hang"><input class="mp-in" data-in inputmode="decimal" autocomplete="off" aria-label="Nồng độ" value="${nhap}"> mol/L ${nut('kt', '', 'Kiểm tra')}${nut('giai', '', 'Xem cách tính')}</div>` : ''}${dam ? kq(false, 'Màu tím đậm: đã nhỏ quá điểm dừng. Làm lại lần chuẩn độ này.') : ''}`}
${sai ? kq(false, sai) : ''}${xong !== null ? kq(xong, `${veDong(K.pt)}<br>Số mol ${K.ten} bằng ${so(K.he, 1)} lần số mol KMnO₄.<br>C = ${so(K.he, 1)} × 0,02 × ${so(V)} : 10 = ${so(K.he * Cm * V / V0, 4)} M.`) : ''}<div class="mp-hang">${nut('lai', '', 'Làm lại')}</div></div></div></div>`;
  };
  moi('fe'); const bo = nghe(el, (k, v) => {
    const i = el.querySelector('[data-in]'); if (i) nhap = i.value.replace(/[^\d.,]/g, ''); sai = null;
    if (k === 'c' || k === 'lai') moi(k === 'c' ? v : c);
    if (k === 'bu') { if (v === 'k') b = 1; else sai = 'Dung dịch chuẩn KMnO₄ để trong burette. Chất cần tìm nồng độ lấy bằng pipette vào bình tam giác.'; }
    if (k === 'ac') { if (v === 's') b = 2; else sai = v === 'h' ? 'KMnO₄ oxi hoá được HCl thành Cl₂ nên tốn thêm KMnO₄, kết quả sai.' : 'Thiếu acid thì MnO₄⁻ chỉ xuống MnO₂ kết tủa nâu đen, khó thấy điểm dừng.'; }
    if (k === 'v') { V = Math.round((V + +v) * 100) / 100; xong = null; } if (k === 'kt') { const x = CHAT_KHU[c].he * Cm * V / V0; xong = Math.abs(docSo(nhap) - x) <= 0.015 * x; } if (k === 'giai') xong = true; ve();
  }); const phim = e => { if (e.key === 'Enter' && e.target.matches('[data-in]')) el.querySelector('[data-k="kt"]').click(); }; el.addEventListener('keydown', phim); ve(); return () => { el.removeEventListener('keydown', phim); bo(); };
}

/* ---------- 9. Nhan dung cu ---------- */
const DUNG_DE = { pheuchiet: 'tách hai chất lỏng không tan vào nhau', binhcau: 'đun chất lỏng khi chưng cất', binhtamgiac: 'đựng dung dịch cần chuẩn độ, dễ lắc', burette: 'nhỏ dung dịch chuẩn và đọc thể tích đã dùng', pipette: 'lấy chính xác một thể tích, ví dụ 10,00 mL', binhdinhmuc: 'pha dung dịch có thể tích chính xác', ongdong: 'đong thể tích gần đúng', sinhhan: 'làm lạnh hơi thành chất lỏng khi chưng cất' };
export function ganDungCu(el) {
  const KH = Object.keys(DUNG_CU); let ds, i = 0, c, lua, kieu = 0; const moi = j => { if (j === 0 || !ds) ds = tron(KH); i = j % KH.length; c = null; lua = tron([ds[i], ...tron(KH.filter(k => k !== ds[i])).slice(0, 3)]); };
  const ve = () => { el.innerHTML = `<div class="mp"><div class="mp-hang">${nut('kieu', 0, 'Nhìn hình, gọi tên', kieu === 0)}${nut('kieu', 1, 'Đọc công dụng, chọn hình', kieu === 1)}</div><div class="mp-o mp-giua">${kieu === 0 ? `<div class="mp-tt">Dụng cụ ${i + 1}/${KH.length}</div>${veDungCu([ds[i]])}<div class="mp-hang">${lua.map(k => `<button type="button" class="mp-nut${c && k === ds[i] ? ' mp-dung' : c === k ? ' mp-sai' : ''}" data-k="tl" data-v="${k}" ${c ? 'disabled' : ''}>${DUNG_CU[k][0]}</button>`).join('')}</div>` : `<p>Dụng cụ nào dùng để <b>${DUNG_DE[ds[i]]}</b>?</p><div class="ir-chon">${lua.map(k => `<button type="button" class="mp-the${c && k === ds[i] ? ' mp-dung' : c === k ? ' mp-sai' : ''}" data-k="tl" data-v="${k}" aria-label="Hình ${lua.indexOf(k) + 1}" ${c ? 'disabled' : ''}>${veDungCu([k])}${c ? DUNG_CU[k][0] : ''}</button>`).join('')}</div>`}</div>${c ? kq(c === ds[i], `${DUNG_CU[ds[i]][0]} dùng để ${DUNG_DE[ds[i]]}.`) : ''}<div class="mp-hang">${nut('sang', '', 'Dụng cụ khác')}</div></div>`; };
  moi(0); const bo = nghe(el, (k, v) => { if (k === 'tl') c = v; if (k === 'sang') moi((i + 1) % KH.length); if (k === 'kieu') { kieu = +v; moi(0); } ve(); }); ve(); return bo;
}

/* Danh sach day du: dung thay cho MO_PHONG */
export const MO_PHONG_11 = { ...MO_PHONG, ir: [['Tự đọc phổ IR', ganDocIR], ['Đọc phổ MS', ganDocMS], ['Tìm chất từ hai phổ', ganTimChat]], ph_chuan_do: [...MO_PHONG.ph_chuan_do, ['Chuẩn độ KMnO₄', ganChuanDoMn]], ctpt_tach: [...MO_PHONG.ctpt_tach, ['Nhận dụng cụ', ganDungCu]] };