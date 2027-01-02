// Mo phong lop 12, phan vo co va dien hoa. Khong can thu vien.
import { veCongThuc, veDong } from './congThuc.js';
import { so, docSo } from './moPhong11.js';
import { veGalvani, veOngNghiem } from './hinhMinhHoa.js';
import { ganChuanDoMn } from './phoIRMS.js';
import { ganProtein, ganXepProtein } from './moPhong12c.js';
import { ganBinhNaCl, ganLapPhuc, ganSolvayKho } from './moPhong12d.js';
import { nut, kq, it, tron, nghe, chu, svg, cauHoi, ganLo, ganXepNhom, ganEster, ganThuyPhan, ganChatBeo, ganXaPhong, ganMoVong, ganLoCarb, ganNoiMach, ganDienDi, ganPeptide, ganLoN, ganNoiMono, ganLuuHoa, ganXepPolymer } from './moPhong12.js';

const VIEN = '#526277', KINH = 'rgba(226,236,246,.42)', DO = '#DC2626', TIM = '#7C3AED', CAM = '#C2410C';
const pt = s => `<div class="mp-pt">${veCongThuc(s, true)}</div>`;
let dem = 0;
const doc = (id, ds, ngang) => `<linearGradient id="${id}" x1="0" y1="0" x2="${ngang ? 1 : 0}" y2="${ngang ? 0 : 1}">${ds.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
export const coc = (x, y, w, h, muc, mau, trong = '') => { const d = y + h, c = x + w / 2, r = w / 2, e = Math.max(3, r * 0.09); return `<path d="M${x + 1.5} ${muc}V${d - 9}Q${x + 1.5} ${d - 1.5} ${x + 10} ${d - 1.5}H${x + w - 10}Q${x + w - 1.5} ${d - 1.5} ${x + w - 1.5} ${d - 9}V${muc}Z" fill="${mau}"/>${trong}<ellipse cx="${c}" cy="${muc}" rx="${r - 1.5}" ry="${e}" fill="#fff" fill-opacity=".45" stroke="${VIEN}" stroke-opacity=".4"/><path d="M${x} ${y}V${d - 10}Q${x} ${d} ${x + 10} ${d}H${x + w - 10}Q${x + w} ${d} ${x + w} ${d - 10}V${y}" fill="${KINH}" stroke="${VIEN}" stroke-width="2"/><ellipse cx="${c}" cy="${y}" rx="${r}" ry="${e}" fill="none" stroke="${VIEN}" stroke-width="1.6"/><path d="M${x + 8} ${y + 14}V${d - 18}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".75"/>`; };
export const bot = (x, y, n, rong, cao, mau = '#fff') => Array.from({ length: n }, (_, i) => `<circle cx="${(x - rong / 2 + (i * 37 % 100) / 100 * rong).toFixed(1)}" cy="${y - (i * 23 % 60)}" r="${(2 + i % 3 * 0.8).toFixed(1)}" fill="${mau}" stroke="#7b8ba0" stroke-width=".8" class="hm-bot" style="--cao:-${cao}px;animation-delay:${(i * 0.21).toFixed(2)}s"/>`).join('');
const KL = { Mg: ['#dbe2ea', '#8d9aab'], Al: ['#e5e9ee', '#9aa5b3'], Zn: ['#c3ccd8', '#748399'], Fe: ['#9aa3ae', '#545d69'], Cu: ['#e39a72', '#a34f22'], Ag: ['#f3f5f8', '#a9b2be'], Ni: ['#d7dad2', '#8b9184'], Pb: ['#aab3bf', '#5d6673'], Sn: ['#dde1e6', '#949ca7'], C: ['#4b5563', '#1f2937'], Au: ['#fbd75b', '#b98a08'] };
const ucln = (a, b) => b ? ucln(b, a % b) : a, bcnn = (a, b) => a * b / ucln(a, b);
const he = n => n === 1 ? '' : n;

/* ============ 1. PIN ============ */
export const DIEN_CUC = { Mg: [-2.356, 2, 24, 'Mg²⁺'], Al: [-1.676, 3, 27, 'Al³⁺'], Zn: [-0.763, 2, 65, 'Zn²⁺'], Fe: [-0.44, 2, 56, 'Fe²⁺'], Ni: [-0.257, 2, 59, 'Ni²⁺'], Sn: [-0.137, 2, 119, 'Sn²⁺'], Pb: [-0.126, 2, 207, 'Pb²⁺'], Cu: [0.34, 2, 64, 'Cu²⁺'], Ag: [0.799, 1, 108, 'Ag⁺'] };
export function pin(a, b) { const [x, y] = DIEN_CUC[a][0] < DIEN_CUC[b][0] ? [a, b] : [b, a], X = DIEN_CUC[x], Y = DIEN_CUC[y], l = bcnn(X[1], Y[1]); return { am: x, duong: y, E: Y[0] - X[0], pt: `${he(l / X[1])}${x} + ${he(l / Y[1])}${Y[3]} -> ${he(l / X[1])}${X[3]} + ${he(l / Y[1])}${y}` }; }
export function ganLapPin(el) {
  let a = 'Cu', b = 'Zn', am = null, nhap = '', E = null, ne = 0;
  const xoa = () => { am = null; nhap = ''; E = null; ne = 0; };
  const hinh = p => { const e = E ? `${p.am} → ${p.duong}` : '', trai = p.am === a; let s = veGalvani({ metal: a, ion: DIEN_CUC[a][3] }, { metal: b, ion: DIEN_CUC[b][3] }, E ? so(p.E, 3) + ' V' : '? V', e); if (E && !it()) { const d = trai ? ['M130 88V40H206', 'M314 40H390V88'] : ['M390 88V40H314', 'M206 40H130V88']; s = s.replace('</svg>', d.map(q => [0, 0.8, 1.6].map(t => `<circle r="4.500" fill="${CAM}" stroke="#fff"><animateMotion dur="2.4s" begin="-${t}s" repeatCount="indefinite" path="${q}"/></circle>`).join('')).join('') + '</svg>'); } return s; };
  function ve() {
    const p = pin(a, b), X = DIEN_CUC[p.am], Y = DIEN_CUC[p.duong], v = docSo(nhap);
    el.innerHTML = `<div class="mp"><div class="mp-nhan">Điện cực bên trái</div><div class="mp-hang">${Object.keys(DIEN_CUC).map(k => nut('a', k, k, k === a, k === b ? 'disabled' : '')).join('')}</div><div class="mp-nhan">Điện cực bên phải</div><div class="mp-hang">${Object.keys(DIEN_CUC).map(k => nut('b', k, k, k === b, k === a ? 'disabled' : '')).join('')}</div>
<section class="mp-o mp-giua">${hinh(p)}<p class="mp-nho">Thế điện cực chuẩn: ${[a, b].map(k => `${veDong(DIEN_CUC[k][3])}/${k} ${DIEN_CUC[k][0] > 0 ? '+' : ''}${so(DIEN_CUC[k][0], 3)} V`).join(', ')}.</p></section>
${cauHoi('Kim loại nào là cực âm (anode)?', [a, b], p.am === a ? 0 : 1, am, `${p.am} có thế điện cực nhỏ hơn nên nhường electron.`, 'am')}
${am !== null ? `<div class="mp-hoi"><b>Suất điện động chuẩn của pin bằng bao nhiêu volt?</b><div class="mp-hang"><input class="mp-in" data-e inputmode="decimal" aria-label="Suất điện động" value="${nhap}"> V ${nut('kt', '', 'Kiểm tra', true)}</div></div>${nhap && !E ? kq(false, isNaN(v) ? 'Nhập một số.' : 'Lấy thế điện cực của cực dương trừ thế điện cực của cực âm, giữ đúng dấu.') : ''}` : ''}
${E ? `${kq(true, `${so(Y[0], 3)} − (${so(X[0], 3)}) = ${so(p.E, 3)} V. Electron chạy trong dây dẫn từ ${p.am} sang ${p.duong}.`)}${pt(p.pt)}<section class="mp-o mp-truot"><label for="mh-ne"><b>Cho pin chạy: đã có ${so(ne, 3)} mol electron đi qua dây</b></label><input id="mh-ne" type="range" min="0" max="0.1" step="0.005" value="${ne}" data-ne><table class="mp-bang"><tbody><tr><th>Cực âm ${p.am}</th><td>giảm ${so(ne / X[1], 4)} × ${X[2]} = <b>${so(ne / X[1] * X[2])} g</b></td></tr><tr><th>Cực dương ${p.duong}</th><td>tăng ${so(ne / Y[1], 4)} × ${Y[2]} = <b>${so(ne / Y[1] * Y[2])} g</b></td></tr></tbody></table></section>` : ''}</div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'a') { a = v; xoa(); } if (k === 'b') { b = v; xoa(); } if (k === 'am') am = +v; if (k === 'kt') { nhap = el.querySelector('[data-e]').value.replace(/[^\d.,−-]/g, ''); E = Math.abs(docSo(nhap) - pin(a, b).E) < 0.0051; } ve(); });
  const tr = e => { if (e.target.dataset.ne !== undefined) { ne = +e.target.value; ve(); const r = el.querySelector('[data-ne]'); if (r) r.focus(); } }; el.addEventListener('change', tr);
  ve(); return () => { bo(); el.removeEventListener('change', tr); el.innerHTML = ''; };
}
// cap oxi hoa - khu: [dang oxh, dang kh, z, E, he so oxh, he so kh]
export const CAP = [['Mg²⁺', 'Mg', 2, -2.356, 1, 1], ['Zn²⁺', 'Zn', 2, -0.763, 1, 1], ['Fe²⁺', 'Fe', 2, -0.44, 1, 1], ['Ni²⁺', 'Ni', 2, -0.257, 1, 1], ['H⁺', 'H₂', 2, 0, 2, 1], ['Cu²⁺', 'Cu', 2, 0.34, 1, 1], ['I₂', 'I⁻', 2, 0.535, 1, 2], ['Fe³⁺', 'Fe²⁺', 1, 0.771, 1, 1], ['Ag⁺', 'Ag', 1, 0.799, 1, 1], ['Br₂', 'Br⁻', 2, 1.087, 1, 2], ['Cl₂', 'Cl⁻', 2, 1.358, 1, 2]];
export function phanUngCap(o, k) { // o: chi so cap cho chat oxi hoa, k: chi so cap cho chat khu
  const A = CAP[o], B = CAP[k], xay = A[3] > B[3], l = bcnn(A[2], B[2]), x = l / A[2], y = l / B[2];
  const gop = ds => { const m = {}; ds.forEach(([c, n]) => { m[c] = (m[c] || 0) + n; }); return Object.entries(m).map(([c, n]) => he(n) + c).join(' + '); };
  return { xay, pt: gop([[A[0], x * A[4]], [B[1], y * B[5]]]) + ' -> ' + gop([[A[1], x * A[5]], [B[0], y * B[4]]]) };
}
export function ganTrucThe(el) {
  let o = 5, k = 1, chon = null;
  function truc() {
    const W = 640, X = E => 40 + (E + 2.5) / 4 * 560; let s = `<path d="M30 110H${W - 24}" stroke="#334155" stroke-width="2.500"/><path d="M${W - 34} 104L${W - 22} 110L${W - 34} 116" fill="none" stroke="#334155" stroke-width="2.500"/>${chu(W - 20, 134, 'E° (V)', 'hm-nho', 'end')}`;
    [-2, -1, 0, 1].forEach(v => { s += `<path d="M${X(v)} 105v10" stroke="#334155"/>${chu(X(v), 130, so(v, 0), 'hm-nho')}`; });
    [[o, 'chất oxi hoá', 0, '#1D4ED8'], [k, 'chất khử', 1, CAM]].forEach(([i, t, j, c]) => { const x = X(CAP[i][3]), xa = Math.max(70, Math.min(W - 70, x)); s += `<path d="M${x} 110L${xa} ${j ? 158 : 64}" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="110" r="6" fill="${c}"/><rect x="${xa - 58}" y="${j ? 158 : 12}" width="116" height="52" rx="8" fill="#fff" stroke="${c}" stroke-width="2"/>${chu(xa, j ? 180 : 34, CAP[i][0] + '/' + CAP[i][1], 'hm-dam')}${chu(xa, j ? 200 : 54, so(CAP[i][3], 3) + ' V', 'hm-nho')}`; });
    return svg(W, 218, 'Trục thế điện cực chuẩn', s, 'mh-rong');
  }
  function ve() {
    const r = o === k ? null : phanUngCap(o, k), trung = r && !r.xay && CAP[o][1] === CAP[k][0];
    el.innerHTML = `<div class="mp"><div class="mp-nhan">Chất oxi hoá (dạng có trong dung dịch)</div><div class="mp-hang">${CAP.map((c, i) => nut('o', i, veDong(c[0]), i === o)).join('')}</div><div class="mp-nhan">Chất khử</div><div class="mp-hang">${CAP.map((c, i) => nut('k', i, veDong(c[1]), i === k)).join('')}</div>
${r ? cauHoi(`${veDong(CAP[o][0])} và ${veDong(CAP[k][1])} ở điều kiện chuẩn: phản ứng có xảy ra không?`, ['Có', 'Không'], r.xay ? 0 : 1, chon, r.xay ? `Chất oxi hoá ở cặp có E° lớn hơn (${so(CAP[o][3], 3)} V so với ${so(CAP[k][3], 3)} V) nên phản ứng xảy ra.` : `E° của cặp ${CAP[o][0]}/${CAP[o][1]} nhỏ hơn E° của cặp ${CAP[k][0]}/${CAP[k][1]}. Chiều ngược lại mới xảy ra.`) : '<p>Hai chất cùng một cặp oxi hoá – khử, không phản ứng với nhau. Chọn cặp khác.</p>'}
${chon !== null && r ? `<section class="mp-o">${truc()}${r.xay ? pt(r.pt) : ''}</section>` : ''}<p class="mp-nho">Cách nhớ: chất oxi hoá mạnh hơn tác dụng với chất khử mạnh hơn, tạo thành chất oxi hoá yếu hơn và chất khử yếu hơn.</p></div>`;
  }
  const bo = nghe(el, (a, v) => { if (a === 'o') { o = +v; chon = null; } if (a === 'k') { k = +v; chon = null; } if (a === 'tl') chon = +v; ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 2. DIEN PHAN ============ */
// cat: [ion, mol, z, san pham, M]; an: [ion, mol, z (cho 1 mol ion), khi, mol khi / mol ion]; h: mol H+ ban dau; V: lit
export const DD = {
  cuso4: { ten: 'CuSO₄', cat: [['Cu²⁺', 0.05, 2, 'Cu', 64]], an: [], h: 0, mau: '#3b82f6' },
  cucl2: { ten: 'CuCl₂', cat: [['Cu²⁺', 0.05, 2, 'Cu', 64]], an: [['Cl⁻', 0.1, 1, 'Cl₂', 0.5]], h: 0, mau: '#38bdf8' },
  agno3: { ten: 'AgNO₃', cat: [['Ag⁺', 0.1, 1, 'Ag', 108]], an: [], h: 0, mau: '' },
  nacl: { ten: 'NaCl (có màng ngăn)', cat: [], an: [['Cl⁻', 0.1, 1, 'Cl₂', 0.5]], h: 0, mau: '', mang: true },
  na2so4: { ten: 'Na₂SO₄', cat: [], an: [], h: 0, mau: '' },
  hcl: { ten: 'HCl', cat: [['H⁺', 0.1, 1, 'H₂', 0]], an: [['Cl⁻', 0.1, 1, 'Cl₂', 0.5]], h: 0.1, mau: '' },
};
export function dienPhan(D, ne, tan) { // so mol cac chat sau khi ne mol electron di qua; tan: anode bang Cu
  const r = { cat: {}, an: {}, con: {}, h: D.h, m: 0 }; let e = ne;
  if (tan) return { cat: { Cu: ne / 2 }, an: { 'Cu²⁺': ne / 2 }, con: { 'Cu²⁺': D.cat[0][1] }, h: 0, m: ne / 2 * 64 }; // Cu tan ra bao nhieu thi bam vao bay nhieu
  for (const [ion, n, z, sp, M] of D.cat) { const x = Math.min(e, n * z); if (sp === 'H₂') { r.cat['H₂'] = (r.cat['H₂'] || 0) + x / 2; r.h -= x; } else { r.cat[sp] = x / z; r.m += x / z * M; } r.con[ion] = n - x / z; e -= x; }
  if (e > 1e-9) { r.cat['H₂'] = (r.cat['H₂'] || 0) + e / 2; r.h -= e; }
  e = ne;
  for (const [ion, n, z, sp, t] of D.an) { const x = Math.min(e, n * z); r.an[sp] = x / z * t; r.con[ion] = n - x / z; e -= x; }
  if (e > 1e-9) { r.an['O₂'] = e / 4; r.h += e; }
  return r;
}
function binhDP(D, r, tan, chay) {
  const g = 'md' + ++dem, cu = r.con['Cu²⁺'], ty = cu === undefined ? 1 : Math.min(1, cu / 0.05), mc = Object.keys(r.cat).find(k => k !== 'H₂'), day = Math.min(9, r.m * 1.9), co = k => chay && r[k];
  const defs = doc(g + 'd', D.mau ? [[0, D.mau, 0.12 + 0.35 * ty], [1, D.mau, 0.16 + 0.6 * ty]] : [[0, '#e3f0fa'], [1, '#d3e6f5']]) + doc(g + 'c', [[0, KL.C[0]], [0.4, '#6b7280'], [1, KL.C[1]]], true) + doc(g + 'a', tan ? [[0, KL.Cu[0]], [1, KL.Cu[1]]] : [[0, KL.C[0]], [0.4, '#6b7280'], [1, KL.C[1]]], true) + (mc ? doc(g + 'm', [[0, KL[mc][0]], [1, KL[mc][1]]], true) : '');
  const dien = (x, id, w = 24) => `<rect x="${x - w / 2}" y="92" width="${w}" height="130" rx="2" fill="url(#${id})" stroke="#334155"/>`;
  const s = `<defs>${defs}</defs><path d="M20 250H500" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/><path d="M190 96V36H224M330 96V36H296" fill="none" stroke="#1b263b" stroke-width="3"/><rect x="224" y="12" width="72" height="48" rx="8" fill="#1b263b"/>${chu(260, 32, 'nguồn', 'mh-trang')}${chu(238, 52, '−', 'mh-trang hm-dam')}${chu(282, 52, '+', 'mh-trang hm-dam')}`
    + coc(130, 112, 260, 136, 146, `url(#${g}d)`, dien(190, g + 'c') + (mc && day > 0.3 ? `<path d="M178 150H${178 - day}V222Q190 ${226 + day * 0.4} ${202 + day} 222V150H202V218H178Z" fill="url(#${g}m)" stroke="${KL[mc][1]}"/>` : '') + dien(330, g + 'a', tan ? Math.max(12, 24 - day) : 24) + (co('cat') && r.cat['H₂'] ? bot(190, 226, 10, 46, 80) : '') + (co('an') && (r.an['O₂'] || r.an['Cl₂']) ? bot(330, 226, 10, 46, 80, r.an['Cl₂'] && !r.an['O₂'] ? '#d9f0a3' : '#fff') : '') + (D.mang ? '<path d="M260 148V246" stroke="#7c5a3c" stroke-width="4" stroke-dasharray="6 4"/>' : ''))
    + chu(96, 170, 'cathode', 'hm-dam') + chu(96, 188, 'cực âm', 'hm-nho') + chu(430, 170, 'anode', 'hm-dam') + chu(430, 188, 'cực dương', 'hm-nho') + (D.mang ? chu(260, 268, 'màng ngăn', 'hm-nho') : '');
  return svg(520, 274, 'Bình điện phân', s, 'hm-pin');
}
export function pHSau(D, r, V = 0.5) { const c = r.h / V; return Math.abs(c) < 1e-6 ? 7 : c > 0 ? -Math.log10(c) : 14 + Math.log10(-c); }
export function ganBinhDP(el) {
  let d = 'cuso4', tan = false, I = 5, t = 0, c1 = null, c2 = null, ds1, ds2, d1, d2;
  const chuan = () => { t = 0; c1 = c2 = null; const D = DD[d]; ds1 = d === 'nacl' || d === 'na2so4' ? ['H₂', 'Na', 'O₂'] : d === 'hcl' ? ['H₂', 'Cl₂', 'O₂'] : [D.cat[0][3], 'H₂', 'O₂']; ds2 = d === 'cuso4' ? ['O₂', 'SO₂', 'Cu tan ra'] : d === 'agno3' ? ['O₂', 'NO₂', 'H₂'] : ['Cl₂', 'O₂', 'H₂']; if (d === 'na2so4') ds2 = ['O₂', 'SO₂', 'H₂']; d1 = ds1[0]; d2 = ds2[tan ? 2 : 0]; ds1 = tron(ds1); ds2 = tron(ds2); };
  const ptDP = () => tan ? 'Cu + Cu²⁺ -> Cu²⁺ + Cu' : { cuso4: '2CuSO₄ + 2H₂O ->["đpdd"] 2Cu + 2H₂SO₄ + O₂', cucl2: 'CuCl₂ ->["đpdd"] Cu + Cl₂', agno3: '4AgNO₃ + 2H₂O ->["đpdd"] 4Ag + 4HNO₃ + O₂', nacl: '2NaCl + 2H₂O ->["đpdd, màng ngăn"] 2NaOH + H₂ + Cl₂', na2so4: '2H₂O ->["đp"] 2H₂ + O₂', hcl: '2HCl ->["đpdd"] H₂ + Cl₂' }[d];
  function ve() {
    const D = DD[d], ne = I * t * 60 / 96500, xong = c1 !== null && c2 !== null, r = dienPhan(D, ne, tan), pa = ds2.indexOf(d2), khi = (o, n) => `${veDong(n)}: ${so(o[n], 4)} mol, <b>${so(o[n] * 24.79)} L</b>`;
    el.innerHTML = `<div class="mp"><div class="mp-nhan">Dung dịch (500 mL)</div><div class="mp-hang">${Object.keys(DD).map(k => nut('d', k, veDong(DD[k].ten), k === d)).join('')}</div>${d === 'cuso4' ? `<div class="mp-hang"><b>Anode:</b>${nut('tan', '', 'than chì (trơ)', !tan)}${nut('tan', '1', 'đồng', tan)}</div>` : ''}
<section class="mp-o mp-giua">${binhDP(D, r, tan, t > 0)}</section>
<div class="mp-cot2"><div>${cauHoi('Lúc đầu, chất tạo ra ở cathode là', ds1, ds1.indexOf(d1), c1, d === 'nacl' || d === 'na2so4' ? 'Na⁺ không bị khử trong dung dịch. Nước nhận electron: 2H₂O + 2e → H₂ + 2OH⁻.' : `${D.cat[0][0]} dễ nhận electron hơn nước.`, 'c1')}</div><div>${cauHoi('Lúc đầu, ở anode', ds2.map(x => /tan/.test(x) ? x : 'có ' + x), pa, c2, tan ? 'Đồng dễ nhường electron hơn nước nên anode tan ra: Cu → Cu²⁺ + 2e.' : D.an.length ? 'Cl⁻ nhường electron trước nước: 2Cl⁻ → Cl₂ + 2e.' : 'Anion chứa oxygen không bị oxi hoá trong dung dịch. Nước nhường electron: 2H₂O → O₂ + 4H⁺ + 4e.', 'c2')}</div></div>
${xong ? `${pt(ptDP())}<section class="mp-o mp-truot"><div class="mp-hang"><b>Dòng điện</b>${[1, 5, 10].map(x => nut('I', x, x + ' A', x === I)).join('')}</div><label for="mh-t"><b>Thời gian: ${t} phút</b>, số mol electron = ${I} × ${t * 60} : 96 500 = ${so(ne, 4)}</label><input id="mh-t" type="range" min="0" max="60" step="1" value="${t}" data-t>
<div class="mp-cuon"><table class="mp-bang"><tbody><tr><th>Cathode</th><td>${t ? Object.keys(r.cat).filter(k => r.cat[k] > 1e-7).map(k => k === 'H₂' ? khi(r.cat, k) : `${k}: ${so(r.cat[k], 4)} mol, <b>${so(r.m)} g</b>`).join('<br>') : 'chưa có'}</td></tr><tr><th>Anode</th><td>${t ? tan ? `Cu tan ra ${so(ne / 2, 4)} mol, <b>${so(ne / 2 * 64)} g</b>` : Object.keys(r.an).filter(k => r.an[k] > 1e-7).map(k => khi(r.an, k)).join('<br>') : 'chưa có'}</td></tr>${Object.keys(r.con).length ? `<tr><th>Ion còn lại</th><td>${Object.entries(r.con).map(([k, v]) => `${veDong(k)}: ${so(v, 4)} mol`).join('<br>')}</td></tr>` : ''}<tr><th>pH${D.mang ? ' ở ngăn cathode' : ''}</th><td>${so(pHSau(D, r), 1)}</td></tr></tbody></table></div>${D.cat.length && D.cat[0][3] !== 'H₂' && !tan && r.cat['H₂'] > 1e-7 ? `<p>${veDong(D.cat[0][0])} đã hết, từ lúc này nước bị khử nên cathode có thêm bọt khí H<sub>2</sub>.</p>` : ''}${D.an.length && r.an['O₂'] > 1e-7 ? '<p>Cl<sup>−</sup> đã hết, từ lúc này nước bị oxi hoá nên anode có thêm O<sub>2</sub>.</p>' : ''}</section>` : ''}</div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'd') { d = v; tan = false; chuan(); } if (k === 'tan') { tan = !!v; chuan(); } if (k === 'c1') c1 = +v; if (k === 'c2') c2 = +v; if (k === 'I') I = +v; ve(); });
  const tr = e => { if (e.target.dataset.t !== undefined) { t = +e.target.value; ve(); const r = el.querySelector('[data-t]'); if (r) r.focus(); } }; el.addEventListener('change', tr);
  chuan(); ve(); return () => { bo(); el.removeEventListener('change', tr); el.innerHTML = ''; };
}
export const HON_HOP_DP = [
  { ten: 'AgNO₃ và Cu(NO₃)₂', D: { cat: [['Ag⁺', 0.02, 1, 'Ag', 108], ['Cu²⁺', 0.03, 2, 'Cu', 64]], an: [], h: 0 }, c: ['Ag⁺', 'Cu²⁺', 'H₂O'], a: ['H₂O'] },
  { ten: 'CuSO₄ và NaCl', D: { cat: [['Cu²⁺', 0.04, 2, 'Cu', 64]], an: [['Cl⁻', 0.04, 1, 'Cl₂', 0.5]], h: 0 }, c: ['Cu²⁺', 'H₂O'], a: ['Cl⁻', 'H₂O'] },
  { ten: 'CuCl₂ và HCl', D: { cat: [['Cu²⁺', 0.02, 2, 'Cu', 64], ['H⁺', 0.04, 1, 'H₂', 0]], an: [['Cl⁻', 0.08, 1, 'Cl₂', 0.5]], h: 0.04 }, c: ['Cu²⁺', 'H⁺', 'H₂O'], a: ['Cl⁻', 'H₂O'] },
];
export function ganThuTuDP(el) {
  let b = 0, da = [], sai = '', ne = 0.06, da2 = [], xc_ = tron(HON_HOP_DP[0].c), xa_ = tron(HON_HOP_DP[0].a);
  const xoa = () => { xc_ = tron(HON_HOP_DP[b].c); xa_ = tron(HON_HOP_DP[b].a); da = []; da2 = []; sai = ''; ne = 0.06; };
  const khiA = r => (r.an['Cl₂'] || 0) + (r.an['O₂'] || 0);
  function doThi(H) {
    const W = 560, HH = 240, N = 0.12, X = v => 52 + v / N * 440, P = Array.from({ length: 61 }, (_, i) => { const e = N * i / 60, r = dienPhan(H.D, e); return [e, r.m, khiA(r) * 24.79]; }), M = Math.max(...P.map(p => p[1])) * 1.15, K = Math.max(...P.map(p => p[2])) * 1.15, Y = (v, m) => HH - 34 - v / m * (HH - 60), d = (j, m) => 'M' + P.map(p => X(p[0]).toFixed(1) + ' ' + Y(p[j], m).toFixed(1)).join('L'), r = dienPhan(H.D, ne);
    let s = ''; for (let v = 0; v <= 0.1201; v += 0.02) s += `<path d="M${X(v)} 20V${HH - 34}" stroke="#e8edf3"/>${chu(X(v), HH - 16, so(v), 'hm-nho')}`;
    s += `<path d="M52 20V${HH - 34}H500V20" fill="none" stroke="#94a3b8"/><path d="${d(1, M)}" fill="none" stroke="#a34f22" stroke-width="3"/><path d="${d(2, K)}" fill="none" stroke="#1D4ED8" stroke-width="3" stroke-dasharray="7 5"/><path d="M${X(ne)} 20V${HH - 34}" stroke="#0f172a" stroke-width="1.500"/><circle cx="${X(ne)}" cy="${Y(r.m, M)}" r="6" fill="#a34f22"/><circle cx="${X(ne)}" cy="${Y(khiA(r) * 24.79, K)}" r="6" fill="#1D4ED8"/>${chu(276, HH - 1, 'số mol electron đã trao đổi', 'hm-nho')}`;
    return svg(W, HH + 4, 'Đồ thị khối lượng kim loại và thể tích khí theo số mol electron', s, 'mh-rong');
  }
  function ve() {
    const H = HON_HOP_DP[b], r = dienPhan(H.D, ne), xc = da.length === H.c.length, xa = da2.length === H.a.length, L = o => Object.entries(o).filter(([, v]) => v > 1e-7);
    el.innerHTML = `<div class="mp"><div class="mp-hang">${HON_HOP_DP.map((x, i) => nut('b', i, veDong(x.ten), i === b)).join('')}</div><p>Dung dịch chứa ${[...H.D.cat, ...H.D.an].map(x => `${so(x[1])} mol ${veDong(x[0])}`).join(', ')}. Điện cực trơ. Bấm theo thứ tự phản ứng trước, sau.</p>
<div class="mp-cot2"><div class="mp-hoi"><b>Cathode: chất nào nhận electron trước?</b><div class="mp-hang">${xc_.map(x => nut('c', x, (da.includes(x) ? da.indexOf(x) + 1 + '. ' : '') + veDong(x), da.includes(x), da.includes(x) ? 'disabled' : '')).join('')}</div></div><div class="mp-hoi"><b>Anode: chất nào nhường electron trước?</b><div class="mp-hang">${xa_.map(x => nut('a', x, (da2.includes(x) ? da2.indexOf(x) + 1 + '. ' : '') + veDong(x), da2.includes(x), da2.includes(x) ? 'disabled' : '')).join('')}</div></div></div>${sai ? kq(false, veDong(sai)) : ''}
${xc && xa ? `<section class="mp-o mp-truot">${doThi(H)}<div class="mp-chuthich"><span><i style="background:#a34f22"></i>kim loại ở cathode (g)</span><span><i style="background:#1D4ED8"></i>khí ở anode (L)</span></div><label for="mh-n"><b>Số mol electron: ${so(ne, 3)}</b></label><input id="mh-n" type="range" min="0" max="0.12" step="0.005" value="${ne}" data-n><table class="mp-bang"><tbody><tr><th>Cathode</th><td>${L(r.cat).map(([k, v]) => `${veDong(k)} ${so(v, 4)} mol`).join(', ') || 'chưa có'}. Kim loại: <b>${so(r.m)} g</b></td></tr><tr><th>Anode</th><td>${L(r.an).map(([k, v]) => `${veDong(k)} ${so(v, 4)} mol`).join(', ') || 'chưa có'}. Khí: <b>${so(khiA(r) * 24.79)} L</b></td></tr></tbody></table><p class="mp-nho">Đường gấp khúc ở chỗ một ion vừa hết và chất tiếp theo bắt đầu phản ứng.</p></section>` : ''}<div class="mp-hang">${nut('lai', '', 'Làm lại')}</div></div>`;
  }
  const bo = nghe(el, (k, v) => { const H = HON_HOP_DP[b]; sai = ''; if (k === 'b') { b = +v; xoa(); } if (k === 'lai') xoa(); if (k === 'c') { if (H.c[da.length] === v) da.push(v); else sai = 'Ở cathode, ion có thế điện cực lớn hơn nhận electron trước. Nước đứng sau cùng.'; } if (k === 'a') { if (H.a[da2.length] === v) da2.push(v); else sai = 'Ở anode trơ, Cl⁻ nhường electron trước nước.'; } ve(); });
  const tr = e => { if (e.target.dataset.n !== undefined) { ne = +e.target.value; ve(); const r = el.querySelector('[data-n]'); if (r) r.focus(); } }; el.addEventListener('change', tr);
  ve(); return () => { bo(); el.removeEventListener('change', tr); el.innerHTML = ''; };
}
const so_ = (x, y, n) => `<circle cx="${x}" cy="${y}" r="13" fill="#1b263b"/>${chu(x, y + 5, n, 'mh-trang hm-dam')}`;
export const QUY_TRINH_DP = [
  { ten: 'Sản xuất nhôm', nhan: ['Anode bằng than chì', 'Al₂O₃ và cryolite nóng chảy', 'Nhôm lỏng', 'Cathode bằng than chì'], ghi: ['2Al₂O₃ ->["đpnc, cryolite"] 4Al + 3O₂', 'Oxygen sinh ra ở nhiệt độ cao đốt cháy dần anode than chì thành CO, CO₂, vì vậy phải thay anode định kì.'],
    hinh: () => `<defs>${doc('qa', [[0, '#fdba74'], [1, '#f97316']])}</defs><path d="M60 90H460V230Q460 244 446 244H74Q60 244 60 230Z" fill="#7c5a3c"/><path d="M82 90H438V216Q438 226 428 226H92Q82 226 82 216Z" fill="#374151"/><path d="M104 112H416V204H104Z" fill="url(#qa)"/><path d="M104 172H416V204H104Z" fill="#e5e9ee" stroke="#9aa5b3"/>${[160, 260, 360].map(x => `<rect x="${x - 26}" y="62" width="52" height="86" rx="3" fill="#4b5563" stroke="#1f2937"/><path d="M${x} 62V30" stroke="#1b263b" stroke-width="5"/>${bot(x, 158, 5, 50, 44)}`).join('')}<path d="M140 30H400" stroke="#1b263b" stroke-width="5"/>${chu(420, 36, '+', 'hm-von')}${chu(484, 220, '−', 'hm-von')}<path d="M440 214H474" stroke="#1b263b" stroke-width="5"/>${so_(160, 92, 1)}${so_(210, 140, 2)}${so_(300, 188, 3)}${so_(93, 160, 4)}` },
  { ten: 'Tinh luyện đồng', nhan: ['Đồng tinh khiết (cathode)', 'Đồng thô (anode)', 'Dung dịch CuSO₄', 'Bùn anode có Ag, Au'], ghi: ['Cu ->["anode"] Cu²⁺ + 2e⁻', 'Đồng ở anode tan ra rồi bám vào cathode. Ag, Au không bị oxi hoá nên rơi xuống đáy; Zn, Fe tan ra nhưng ở lại trong dung dịch.'],
    hinh: () => `<defs>${doc('qb', [[0, '#93c5fd', 0.7], [1, '#3b82f6', 0.8]])}${doc('qc', [[0, KL.Cu[0]], [1, KL.Cu[1]]], true)}</defs><path d="M170 100V34H226M350 100V34H294" fill="none" stroke="#1b263b" stroke-width="3"/><rect x="226" y="12" width="68" height="44" rx="8" fill="#1b263b"/>${chu(242, 42, '−', 'mh-trang hm-dam')}${chu(278, 42, '+', 'mh-trang hm-dam')}${coc(100, 104, 320, 140, 130, 'url(#qb)', `<rect x="164" y="96" width="14" height="124" fill="url(#qc)" stroke="${KL.Cu[1]}"/><path d="M332 96H370L366 130L372 160L364 190L368 220H336L332 188L338 160L330 130Z" fill="url(#qc)" stroke="${KL.Cu[1]}"/><path d="M324 238Q350 222 378 238Z" fill="#6b7280" stroke="#374151"/>${[0, 1, 2].map(i => `<circle cx="${220 + i * 38}" cy="${160 + i * 14}" r="6" fill="#1d4ed8" class="mh-ion" style="animation-delay:${i * 0.5}s"/>`).join('')}`)}${so_(171, 150, 1)}${so_(350, 150, 2)}${so_(260, 210, 3)}${so_(396, 228, 4)}` },
  { ten: 'Mạ bạc', nhan: ['Vật cần mạ (cathode)', 'Tấm bạc (anode)', 'Dung dịch có ion Ag⁺'], ghi: ['Ag⁺ + 1e⁻ ->["cathode"] Ag', 'Tấm bạc ở anode tan ra bù vào lượng Ag⁺ đã bám lên vật, nên nồng độ Ag⁺ gần như không đổi.'],
    hinh: () => `<defs>${doc('qd', [[0, '#e3f0fa'], [1, '#cfe3f3']])}${doc('qe', [[0, KL.Ag[0]], [1, KL.Ag[1]]], true)}</defs><path d="M176 96V34H226M350 100V34H294" fill="none" stroke="#1b263b" stroke-width="3"/><rect x="226" y="12" width="68" height="44" rx="8" fill="#1b263b"/>${chu(242, 42, '−', 'mh-trang hm-dam')}${chu(278, 42, '+', 'mh-trang hm-dam')}${coc(100, 104, 320, 140, 130, 'url(#qd)', `<path d="M176 92V176" stroke="#8b98a9" stroke-width="7" stroke-linecap="round"/><ellipse cx="176" cy="200" rx="17" ry="27" fill="url(#qe)" stroke="#8b98a9" stroke-width="1.500"/><rect x="336" y="96" width="28" height="124" fill="url(#qe)" stroke="#8b98a9"/>${[0, 1, 2].map(i => `<circle cx="${220 + i * 36}" cy="${160 + i * 14}" r="6" fill="#94a3b8" class="mh-ion" style="animation-delay:${i * 0.5}s"/>`).join('')}`)}${so_(176, 150, 1)}${so_(350, 160, 2)}${so_(260, 212, 3)}` },
];
export function ganUngDungDP(el) {
  let b = 0, i = 0, ds, ket = [], sai = '';
  const chuan = () => { i = 0; ket = []; sai = ''; ds = tron(QUY_TRINH_DP[b].nhan); };
  function ve() {
    const Q = QUY_TRINH_DP[b], n = Q.nhan.length, xong = i >= n;
    el.innerHTML = `<div class="mp"><div class="mp-hang">${QUY_TRINH_DP.map((x, j) => nut('b', j, x.ten, j === b)).join('')}</div><section class="mp-o mp-giua">${svg(520, 256, Q.ten, Q.hinh(), 'hm-pin')}<ol class="ht-buoc">${Q.nhan.map((x, j) => `<li>${j < i ? veDong(x) : j === i ? '<b>?</b>' : '…'}</li>`).join('')}</ol></section>
${xong ? kq(true, veDong(Q.ghi[1])) + pt(Q.ghi[0]) : `<div class="mp-hoi"><b>Số ${i + 1} trên hình là gì?</b><div class="mp-hang">${ds.map(x => nut('x', Q.nhan.indexOf(x), veDong(x), false, Q.nhan.indexOf(x) < i ? 'disabled' : '')).join('')}</div></div>${sai ? kq(false, sai) : ''}`}</div>`;
  }
  const bo = nghe(el, (k, v) => { sai = ''; if (k === 'b') { b = +v; chuan(); } if (k === 'x') { if (+v === i) i++; else sai = 'Nhìn lại dấu của nguồn điện: cathode nối với cực âm, anode nối với cực dương.'; } ve(); });
  chuan(); ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 3. HINH 3D ============ */
// atoms: [x, y, z, r, mau, chu]; bonds: [i, j, mau, net dut]; keo chuot de xoay
export function canvas3D(cv, lay, goc = [-0.35, 0.6]) {
  let [gx, gy] = goc, keo = null, raf = 0, huy = false; const x = cv.getContext && cv.getContext('2d'), dung = it();
  function ve() {
    if (!x) return; const { atoms, bonds, ty = 1 } = lay(), W = cv.width, H = cv.height, S = Math.min(W, H) * 0.3 * ty, ca = Math.cos(gx), sa = Math.sin(gx), cb = Math.cos(gy), sb = Math.sin(gy);
    const P = atoms.map(([a, b, c, r, m, t]) => chieu(a, b, c, r, m, t));
    const day = (i, j) => { const p = atoms[i], q = atoms[j], l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1, f = (u, v, r) => chieu(...[0, 1, 2].map(k => u[k] + (v[k] - u[k]) * r * 0.92 / l), 0); return [f(p, q, p[3]), f(q, p, q[3])]; };
    function chieu(a, b, c, r, m, t) { const x1 = a * cb + c * sb, z1 = -a * sb + c * cb, y1 = b * ca - z1 * sa, z2 = b * sa + z1 * ca, f = 1 / (1 - z2 * 0.09); return { x: W / 2 + x1 * S * f, y: H / 2 - y1 * S * f, z: z2, r: r * S * f, m, t }; }
    x.clearRect(0, 0, W, H);
    const V = [...bonds.map(([i, j, m, d, w]) => ({ z: (P[i].z + P[j].z) / 2 - 0.02, f: () => { const [u, v] = day(i, j); x.strokeStyle = m; x.lineWidth = w || 5; x.setLineDash(d ? [9, 7] : []); x.beginPath(); x.moveTo(u.x, u.y); x.lineTo(v.x, v.y); x.stroke(); x.setLineDash([]); } })), ...P.filter(p => p.r > 0).map(p => ({ z: p.z, f: () => { const g = x.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.4, p.r * 0.1, p.x, p.y, p.r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, p.m[0]); g.addColorStop(1, p.m[1]); x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.2832); x.fill(); x.strokeStyle = p.m[1]; x.lineWidth = 1; x.stroke(); if (p.t) { x.fillStyle = p.m[2] || '#0f172a'; x.font = `700 ${Math.max(13, p.r * 0.75)}px Inter, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(p.t, p.x, p.y + 1); } } }))].sort((a, b) => a.z - b.z);
    V.forEach(v => v.f());
  }
  const vong = () => { if (huy) return; if (!keo) gy += 0.005; ve(); raf = requestAnimationFrame(vong); };
  const xg = e => { keo = [e.clientX, e.clientY]; if (cv.setPointerCapture) try { cv.setPointerCapture(e.pointerId); } catch (_) { /* bo qua */ } }, di = e => { if (!keo) return; gy += (e.clientX - keo[0]) * 0.01; gx = Math.max(-1.5, Math.min(1.5, gx + (e.clientY - keo[1]) * 0.01)); keo = [e.clientX, e.clientY]; ve(); }, tha = () => { keo = null; };
  cv.addEventListener('pointerdown', xg); cv.addEventListener('pointermove', di); cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', tha);
  ve(); if (!dung && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(vong);
  return () => { huy = true; if (raf) cancelAnimationFrame(raf); cv.removeEventListener('pointerdown', xg); cv.removeEventListener('pointermove', di); cv.removeEventListener('pointerup', tha); cv.removeEventListener('pointercancel', tha); };
}
const X_DINH = ['#93c5fd', '#1d4ed8'], X_MAT = ['#fdba74', '#c2410c'], X_TAM = ['#86efac', '#15803d'];
export const O_MANG = {
  bcc: { ten: 'Lập phương tâm khối', N: 2, tinh: '8 đỉnh × 1/8 + 1 tâm = 2', pt: 8, dac: '68%', vd: 'Li, Na, K, Ba, Cr, Fe', cd: 'Nguyên tử ở tâm chạm 8 nguyên tử ở đỉnh.' },
  fcc: { ten: 'Lập phương tâm mặt', N: 4, tinh: '8 đỉnh × 1/8 + 6 tâm mặt × 1/2 = 4', pt: 12, dac: '74%', vd: 'Ca, Sr, Al, Cu, Ag, Au, Ni', cd: 'Mỗi nguyên tử chạm 12 nguyên tử quanh nó.' },
  hcp: { ten: 'Lục phương', N: 6, tinh: '12 đỉnh × 1/6 + 2 tâm đáy × 1/2 + 3 ở trong = 6', pt: 12, dac: '74%', vd: 'Be, Mg, Zn, Ti', cd: 'Mỗi nguyên tử chạm 12 nguyên tử quanh nó.' },
};
export function nguyenTuO(k) {
  const a = [], e = [];
  if (k === 'hcp') { const h = 0.816; for (const y of [-h, h]) { for (let i = 0; i < 6; i++) a.push([Math.cos(i * Math.PI / 3), y, Math.sin(i * Math.PI / 3), 'd']); a.push([0, y, 0, 'm']); } for (let i = 0; i < 3; i++) { const t = Math.PI / 6 + i * 2 * Math.PI / 3; a.push([0.577 * Math.cos(t), 0, 0.577 * Math.sin(t), 't']); } for (let i = 0; i < 6; i++) { e.push([i, (i + 1) % 6], [7 + i, 7 + (i + 1) % 6], [i, 7 + i]); } return { a, e, r: 0.5 }; }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) a.push([x, y, z, 'd']);
  a.forEach((p, i) => a.forEach((q, j) => { if (i < j && Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) === 2) e.push([i, j]); }));
  if (k === 'bcc') a.push([0, 0, 0, 't']); else for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const p = [0, 0, 0, 'm']; p[i] = s; a.push(p); }
  return { a, e, r: k === 'bcc' ? 0.866 : 0.7071 };
}
export function ganOMang(el) {
  let k = 'bcc', khit = false, nhap = '', ket = null, dv = null;
  function ve() {
    const O = O_MANG[k], M = nguyenTuO(k); if (dv) dv();
    el.innerHTML = `<div class="mp"><div class="mp-hang">${Object.keys(O_MANG).map(x => nut('k', x, O_MANG[x].ten, x === k)).join('')}</div><div class="mp-cot2"><section class="mp-o mp-giua"><canvas class="mh-3d" width="560" height="460" role="img" aria-label="Ô mạng ${O.ten.toLowerCase()}, kéo để xoay"></canvas><div class="mp-chuthich"><span><i style="background:${X_DINH[1]};height:12px;width:12px;border-radius:50%"></i>ở đỉnh</span>${k !== 'bcc' ? `<span><i style="background:${X_MAT[1]};height:12px;width:12px;border-radius:50%"></i>ở tâm ${k === 'fcc' ? 'mặt' : 'đáy'}</span>` : ''}${k !== 'fcc' ? `<span><i style="background:${X_TAM[1]};height:12px;width:12px;border-radius:50%"></i>ở trong ô</span>` : ''}</div><div class="mp-hang">${nut('kh', '', 'Thu nhỏ quả cầu', !khit)}${nut('kh', '1', 'Vẽ quả cầu chạm nhau', khit)}</div><p class="mp-nho">Kéo để xoay.</p></section>
<section class="ht-cot"><div class="mp-hoi"><b>Ô mạng này tính là có bao nhiêu nguyên tử?</b><p class="mp-nho">${k === 'hcp' ? 'Nguyên tử ở đỉnh dùng chung cho 6 ô, ở tâm đáy dùng chung cho 2 ô, ở trong thuộc hẳn về ô.' : 'Nguyên tử ở đỉnh dùng chung cho 8 ô, ở tâm mặt dùng chung cho 2 ô, ở trong thuộc hẳn về ô.'}</p><div class="mp-hang"><input class="mp-in" data-n inputmode="decimal" aria-label="Số nguyên tử" value="${nhap}">${nut('kt', '', 'Kiểm tra', true)}</div></div>${ket === null ? '' : ket ? `${kq(true, O.tinh)}<table class="mp-bang"><tbody><tr><th>Số phối trí</th><td>${O.pt}. ${O.cd}</td></tr><tr><th>Độ đặc khít</th><td>${O.dac}</td></tr><tr><th>Kim loại</th><td>${O.vd}</td></tr></tbody></table>` : kq(false, 'Đếm số nguyên tử ở mỗi loại vị trí rồi nhân với phần thuộc về ô mạng.')}</section></div></div>`;
    dv = canvas3D(el.querySelector('canvas'), () => ({ ty: k === 'hcp' ? 1.05 : khit ? (k === 'bcc' ? 0.6 : 0.68) : 0.82, atoms: M.a.map(p => [p[0], p[1], p[2], khit ? M.r : 0.2, p[3] === 'd' ? X_DINH : p[3] === 'm' ? X_MAT : X_TAM]), bonds: [...M.e.map(b => [b[0], b[1], '#64748b', false, 2.5]), ...(k === 'bcc' && !khit ? [0, 1, 2, 3, 4, 5, 6, 7].map(i => [8, i, TIM, true, 2]) : [])] }));
  }
  const bo = nghe(el, (a, v) => { if (a === 'k') { k = v; nhap = ''; ket = null; } if (a === 'kh') khit = !!v; if (a === 'kt') { nhap = el.querySelector('[data-n]').value.replace(/[^\d.,]/g, ''); ket = docSo(nhap) === O_MANG[k].N; } ve(); });
  ve(); return () => { bo(); if (dv) dv(); el.innerHTML = ''; };
}

/* ============ 4. KIM LOAI ============ */
export const MUOI = { cu: ['CuSO₄', 'Cu²⁺', 'Cu', 2, 64, 0.34, '#60a5fa'], ag: ['AgNO₃', 'Ag⁺', 'Ag', 1, 108, 0.799, '#e8f1f9'], fe2: ['FeSO₄', 'Fe²⁺', 'Fe', 2, 56, -0.44, '#d3ecc0'], fe3: ['FeCl₃', 'Fe³⁺', null, 1, 0, 0.771, '#f7dc8c'], zn: ['ZnSO₄', 'Zn²⁺', 'Zn', 2, 65, -0.763, '#e8f1f9'] };
export function nhungKL(m, s) { // muoi du; dm tinh cho 0,1 mol kim loai tan ra
  const [E, z, M, ion] = DIEN_CUC[m], [, i2, k2, z2, M2, E2] = MUOI[s]; if (E2 <= E || m === k2) return { co: false, dm: 0, vi: m === k2 ? 'Kim loại và ion cùng một cặp oxi hoá – khử nên không phản ứng.' : `E° của ${ion}/${m} lớn hơn E° của ${i2}${k2 ? '/' + k2 : '/Fe²⁺'} nên không phản ứng.` };
  const Z = m === 'Fe' && s === 'ag' ? 3 : z, I = Z === 3 && m === 'Fe' ? 'Fe³⁺' : ion;
  if (s === 'fe3') return { co: true, dm: -0.1 * M, pt: m === 'Fe' ? 'Fe + 2Fe³⁺ -> 3Fe²⁺' : `${m} + 2Fe³⁺ -> ${ion} + 2Fe²⁺`, vi: 'Muối FeCl₃ dư nên Fe³⁺ chỉ xuống Fe²⁺. Không có kim loại bám vào, thanh nhẹ đi.' };
  const l = bcnn(Z, z2), a = l / Z, b = l / z2, dm = 0.1 * (b / a * M2 - M); return { co: true, dm, pt: `${he(a)}${m} + ${he(b)}${i2} -> ${he(a)}${I} + ${he(b)}${k2}`, vi: `0,1 mol ${m} tan ra (${so(0.1 * M, 1)} g), ${so(0.1 * b / a, 2)} mol ${k2} bám vào (${so(0.1 * b / a * M2, 1)} g).${I === 'Fe³⁺' ? ' AgNO₃ dư nên Fe lên tới Fe³⁺.' : ''}` };
}
export function ganNhungKL(el) {
  let m = 'Zn', s = 'cu', chon = null; const DS = ['Nặng lên', 'Nhẹ đi', 'Không thay đổi'], KLS = ['Mg', 'Zn', 'Fe', 'Ni', 'Cu', 'Ag'];
  function hinh(r, sau) {
    const g = 'mk' + ++dem, S = MUOI[s], bam = sau && r.co && S[2], nhat = sau && r.co, mm = nhat ? (s === 'fe3' ? '#d3ecc0' : m === 'Cu' ? '#93c5fd' : m === 'Ni' ? '#a5dfb4' : s === 'cu' ? '#cfe3f3' : S[6]) : S[6];
    return svg(220, 230, sau ? 'Sau phản ứng' : 'Trước phản ứng', `<defs>${doc(g, [[0, mm, 0.6], [1, mm, 1]])}${doc(g + 'k', [[0, KL[m][0]], [1, KL[m][1]]], true)}${S[2] ? doc(g + 'b', [[0, KL[S[2]][0]], [1, KL[S[2]][1]]], true) : ''}</defs><path d="M20 210H200" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>${coc(50, 60, 120, 148, 96, `url(#${g})`, `<rect x="98" y="26" width="24" height="160" rx="2" fill="url(#${g}k)" stroke="${KL[m][1]}"/>${nhat ? `<path d="M98 110l5 9l-5 10l6 11l-6 12l5 12l-5 10M122 114l-5 9l5 10l-6 12l6 10l-5 12l5 9" fill="none" stroke="${KL[m][1]}" stroke-width="2"/>` : ''}${bam ? Array.from({ length: 46 }, (_, i) => `<circle cx="${(i % 2 ? 97 : 123) + ((i * 7) % 9 - 4) * 0.9}" cy="${104 + (i * 41) % 84}" r="${3.4 + i % 3}" fill="url(#${g}b)" stroke="${KL[S[2]][1]}" stroke-width=".7"/>`).join('') : ''}`)}${chu(110, 18, m, 'hm-dam')}${chu(110, 226, sau ? 'sau' : 'trước', 'hm-nho')}`);
  }
  function ve() {
    const r = nhungKL(m, s), dap = !r.co ? 2 : r.dm > 0 ? 0 : 1;
    el.innerHTML = `<div class="mp"><div class="mp-nhan">Thanh kim loại</div><div class="mp-hang">${KLS.map(x => nut('m', x, x, x === m)).join('')}</div><div class="mp-nhan">Dung dịch muối (lấy dư)</div><div class="mp-hang">${Object.keys(MUOI).map(x => nut('s', x, veDong(MUOI[x][0]), x === s)).join('')}</div>
<div class="mp-cot2"><section class="mp-o"><div class="mh-hai">${hinh(r, false)}${chon !== null ? hinh(r, true) : '<div class="mh-cho">?</div>'}</div></section><section class="ht-cot">${cauHoi('Sau một thời gian, khối lượng thanh kim loại', DS, dap, chon, r.vi)}${chon !== null && r.co ? pt(r.pt) + `<p>Cứ 0,1 mol ${m} tan ra thì thanh ${r.dm > 0 ? 'nặng thêm' : 'nhẹ đi'} <b>${so(Math.abs(r.dm))} g</b>.</p>` : ''}</section></div><p class="mp-nho">Na, K, Ca, Ba không có ở đây vì chúng tác dụng với nước trước, không đẩy kim loại ra khỏi muối.</p></div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'm') { m = v; chon = null; } if (k === 's') { s = v; chon = null; } if (k === 'tl') chon = +v; ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}
export const ganTachKL = ganXepNhom([
  { ten: 'Chọn cách tách', hoi: 'Cách nào thường dùng trong công nghiệp để tách kim loại này?', nhom: ['Điện phân nóng chảy', 'Nhiệt luyện', 'Thuỷ luyện'], the: [['Na từ NaCl', 0, 'Na⁺ không bị khử trong dung dịch.'], ['Mg từ MgCl₂', 0, 'Mg hoạt động mạnh, CO không khử được MgO.'], ['Al từ Al₂O₃', 0, 'Điện phân Al₂O₃ hoà tan trong cryolite.'], ['Ca từ CaCl₂', 0, 'Ca hoạt động mạnh.'], ['Fe từ Fe₂O₃', 1, 'Dùng CO khử trong lò cao.'], ['Zn từ ZnO', 1, 'Dùng C khử ở nhiệt độ cao. Cũng có thể điện phân dung dịch ZnSO₄.'], ['Sn từ SnO₂', 1, 'Dùng C khử ở nhiệt độ cao.'], ['Au trong quặng', 2, 'Hoà tan bằng dung dịch NaCN có oxygen, rồi dùng Zn đẩy ra.'], ['Ag trong quặng', 2, 'Tạo phức chất tan rồi dùng Zn đẩy ra.']] },
  { ten: 'Quặng và kim loại', hoi: 'Quặng này dùng để sản xuất kim loại nào?', nhom: ['Al', 'Fe', 'Zn', 'Cu'], the: [['Bauxite, Al₂O₃.2H₂O', 0, 'Bauxite là nguồn chính của nhôm.'], ['Hematite, Fe₂O₃', 1, 'Quặng sắt phổ biến.'], ['Magnetite, Fe₃O₄', 1, 'Quặng giàu sắt nhất, 72,4% Fe.'], ['Sphalerite, ZnS', 2, 'Nung thành ZnO rồi khử bằng C.'], ['Chalcopyrite, CuFeS₂', 3, 'Nguồn chính của đồng.'], ['Malachite, Cu(OH)₂.CuCO₃', 3, 'Khoáng vật màu lục của đồng.']] },
]);
export const E_AM = { Mg: -2.356, Zn: -0.763, Fe: -0.44, Sn: -0.137, Cu: 0.34, C: 9 };
export const anMon = (a, b, dl, cham) => { const x = E_AM[a] < E_AM[b] ? a : b; return dl && cham ? { loai: 'dh', am: x, duong: x === a ? b : a } : { loai: dl ? 'hh' : 'kho' }; };
export function ganAnMon(el) {
  let a = 'Fe', b = 'Cu', dl = true, cham = true, c1 = null, c2 = null; const T = { Mg: 'Mg', Zn: 'Zn', Fe: 'Fe', Sn: 'Sn', Cu: 'Cu', C: 'C (than chì)' }, xoa = () => { c1 = c2 = null; };
  function hinh(r) {
    const g = 'ma' + ++dem, d = cham ? 0 : 26, x2 = 290 + d, xong = c1 !== null, am = xong && r.loai === 'dh' ? r.am : null, mon = k => am === k, ta = k => k === a ? 200 : x2 + 90;
    let s = `<defs>${[a, b].map((k, i) => doc(g + i, [[0, KL[k][0]], [1, KL[k][1]]])).join('')}</defs><path d="M30 214H550" stroke="#cbd5e1" stroke-width="3"/><path d="M110 ${mon(a) ? '150Q140 166 170 156T230 160T290 152' : '150H290'}V212H110Z" fill="url(#${g}0)" stroke="${KL[a][1]}"/><path d="M${x2} ${mon(b) ? '150Q' + (x2 + 30) + ' 166 ' + (x2 + 60) + ' 156T' + (x2 + 120) + ' 160T' + (x2 + 180) + ' 152' : '150H' + (x2 + 180)}V212H${x2}Z" fill="url(#${g}1)" stroke="${KL[b][1]}"/>${chu(150, 198, T[a], a === 'C' ? 'mh-trang hm-dam' : 'hm-dam')}${chu(x2 + 140, 198, T[b], b === 'C' ? 'mh-trang hm-dam' : 'hm-dam')}`;
    if (dl) s += `<path d="M130 150Q150 72 ${(110 + x2 + 180) / 2} 66Q${x2 + 140} 72 ${x2 + 160} 150Z" fill="#bfdbfe" fill-opacity=".6" stroke="#60a5fa" stroke-width="1.500"/>${chu((290 + x2) / 2, 88, 'dung dịch NaCl', 'hm-nho')}`;
    if (am) { const xa = ta(am), xd = ta(r.duong), p = xa < xd; s += `${chu(xa, 122, `${am}²⁺`, 'hm-dam', 'middle', KL[am][1])}<path d="M${xa} 144V130" stroke="#334155" stroke-width="2"/>${chu(xd, 122, 'O₂ + H₂O → OH⁻', 'hm-nho')}<path d="M${xa} 178H${xd + (p ? -34 : 34)}" stroke="${CAM}" stroke-width="3"/><path d="M${xd + (p ? -44 : 44)} 172L${xd + (p ? -32 : 32)} 178L${xd + (p ? -44 : 44)} 184" fill="none" stroke="${CAM}" stroke-width="3"/>${it() ? '' : [0, 0.7, 1.4].map(t => `<circle r="5" fill="${CAM}" stroke="#fff"><animateMotion dur="2.1s" begin="-${t}s" repeatCount="indefinite" path="M${xa} 178H${xd + (p ? -40 : 40)}"/></circle>`).join('')}${chu((xa + xd) / 2, 202, 'e⁻', 'hm-dam', 'middle', '#fff')}${chu(xa, 234, 'anode, bị ăn mòn', 'hm-nho')}${chu(xd, 234, 'cathode', 'hm-nho')}`; }
    return svg(580, 244, 'Hai vật liệu đặt cạnh nhau', s, 'mh-rong');
  }
  function ve() {
    const r = anMon(a, b, dl, cham), dap = r.loai === 'dh' ? 0 : r.loai === 'hh' ? 1 : 2;
    el.innerHTML = `<div class="mp"><div class="mp-hang"><b>Vật liệu 1</b>${Object.keys(E_AM).map(k => nut('a', k, T[k], k === a, k === b ? 'disabled' : '')).join('')}</div><div class="mp-hang"><b>Vật liệu 2</b>${Object.keys(E_AM).map(k => nut('b', k, T[k], k === b, k === a ? 'disabled' : '')).join('')}</div><div class="mp-hang">${nut('dl', '1', 'Có nước muối phủ lên', dl)}${nut('dl', '', 'Không khí khô', !dl)}${nut('ch', '1', 'Chạm nhau', cham)}${nut('ch', '', 'Tách rời', !cham)}</div><section class="mp-o">${hinh(r)}</section>
${cauHoi('Trường hợp này có ăn mòn điện hoá không?', ['Có', 'Không, chỉ có ăn mòn hoá học', 'Không, gần như không bị ăn mòn'], dap, c1, r.loai === 'dh' ? 'Đủ ba điều kiện: hai điện cực khác nhau, chạm nhau, cùng tiếp xúc dung dịch chất điện li.' : r.loai === 'hh' ? 'Hai vật không chạm nhau nên không có dòng electron. Kim loại phản ứng trực tiếp với chất trong môi trường.' : 'Không có dung dịch chất điện li. Trong không khí khô ở nhiệt độ thường, phản ứng rất chậm.', 'c1')}
${c1 !== null && r.loai === 'dh' ? cauHoi('Vật liệu nào bị ăn mòn trước?', [T[a], T[b]], r.am === a ? 0 : 1, c2, `${r.am} dễ nhường electron hơn nên là anode. ${a === 'Fe' || b === 'Fe' ? r.am === 'Fe' ? 'Sắt gỉ nhanh hơn khi đứng một mình.' : `${r.am} bảo vệ được sắt. Đây là cách bảo vệ điện hoá.` : ''}`, 'c2') : ''}</div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'a') { a = v; xoa(); } if (k === 'b') { b = v; xoa(); } if (k === 'dl') { dl = !!v; xoa(); } if (k === 'ch') { cham = !!v; xoa(); } if (k === 'c1') c1 = +v; if (k === 'c2') c2 = +v; ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 5. NHOM IA, IIA ============ */
export const LUA = { Li: ['LiCl', 'đỏ tía', '#e11d48', '#fb7185'], Na: ['NaCl', 'vàng', '#facc15', '#fde047'], K: ['KCl', 'tím nhạt', '#a78bfa', '#c4b5fd'], Ca: ['CaCl₂', 'đỏ cam', '#f4511e', '#fb923c'], Sr: ['SrCl₂', 'đỏ son', '#c81e1e', '#ef4444'], Ba: ['BaCl₂', 'lục', '#65a30d', '#a3e635'] };
export function ganNgonLua(el) {
  let che = 'hoc', k = 'Na', chon = null, diem = [0, 0], ds = tron(Object.keys(LUA)), i = 0;
  const lua = c => { const [m, n] = c ? [LUA[c][2], LUA[c][3]] : ['#3b82f6', '#93c5fd'], g = 'ml' + ++dem; return svg(260, 300, c ? 'Ngọn lửa có màu ' + (che === 'hoc' ? LUA[c][1] : '') : 'Ngọn lửa đèn khí', `<defs>${doc(g, [[0, n, 0.25], [0.45, n, 0.95], [0.8, m, 0.95], [1, '#60a5fa', 0.85]])}${doc(g + 'k', [[0, '#8492a6'], [0.35, '#e8edf3'], [1, '#6b7a90']], true)}</defs><rect x="60" y="0" width="140" height="196" rx="12" fill="#1f2937"/><g class="hm-lua"><path d="M130 14C146 58 164 92 160 136Q156 176 130 178Q104 176 100 136C96 92 114 58 130 14Z" fill="url(#${g})"/><path d="M130 104C138 124 144 138 142 154Q138 172 130 172Q122 172 118 154C116 138 122 124 130 104Z" fill="#bfdbfe" opacity=".85"/></g>${c ? `<path d="M250 96H146" stroke="#cbd5e1" stroke-width="3"/><circle cx="142" cy="96" r="7" fill="none" stroke="#e2e8f0" stroke-width="3"/><circle cx="142" cy="96" r="5" fill="#fff"/>` : ''}<rect x="119" y="178" width="22" height="84" fill="url(#${g}k)" stroke="${VIEN}"/><rect x="113" y="226" width="34" height="14" rx="3" fill="#64748b"/><path d="M141 250H220" stroke="#b45309" stroke-width="8" stroke-linecap="round"/><path d="M84 278Q86 262 112 262H148Q174 262 176 278Z" fill="url(#${g}k)" stroke="${VIEN}"/>`, 'hm-cao'); };
  function ve() {
    const c = che === 'hoc' ? k : ds[i % 6], L = Object.keys(LUA);
    el.innerHTML = `<div class="mp"><div class="mp-hang">${nut('c', 'hoc', 'Xem từng muối', che === 'hoc')}${nut('c', 'doan', 'Đoán mẫu chưa biết', che === 'doan')}</div><div class="mp-cot2"><section class="mp-o mp-giua">${lua(c)}</section><section class="ht-cot">${che === 'hoc' ? `<div class="mp-nhan">Nhúng dây platinum vào dung dịch</div><div class="mp-hang">${L.map(x => nut('k', x, veDong(LUA[x][0]), x === k)).join('')}</div><p class="dh-to"><b>${LUA[k][0].replace(/₂/, '<sub>2</sub>')}</b> cho ngọn lửa màu <b>${LUA[k][1]}</b>.</p><table class="mp-bang"><tbody>${L.map(x => `<tr class="${x === k ? 'mp-co' : ''}"><th>${x}</th><td><i class="mh-mau" style="background:${LUA[x][2]}"></i>${LUA[x][1]}</td></tr>`).join('')}</tbody></table>` : `${cauHoi('Mẫu này chứa ion của kim loại nào?', L, L.indexOf(c), chon, `Ngọn lửa màu ${LUA[c][1]} là của ${c}.`)}<div class="mp-hang">${chon !== null ? nut('tiep', '', 'Mẫu tiếp', true) : ''}<span>Đúng ${diem[0]}/${diem[1]}</span></div>`}</section></div></div>`;
  }
  const bo = nghe(el, (a, v) => { if (a === 'c') { che = v; chon = null; } if (a === 'k') k = v; if (a === 'tl') { chon = +v; diem[1]++; if (Object.keys(LUA)[chon] === ds[i % 6]) diem[0]++; } if (a === 'tiep') { i++; chon = null; if (i % 6 === 0) ds = tron(ds); } ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}
export const KL_NUOC = { Li: [0, 'Li nổi trên mặt nước, tan nhanh, khí thoát ra đều.', '2Li + 2H₂O -> 2LiOH + H₂'], Na: [0, 'Na nóng chảy thành giọt tròn, chạy trên mặt nước, tan nhanh.', '2Na + 2H₂O -> 2NaOH + H₂'], K: [0, 'K phản ứng mãnh liệt, H₂ bốc cháy với ngọn lửa tím nhạt.', '2K + 2H₂O -> 2KOH + H₂'], Ca: [0, 'Ca chìm, sủi bọt mạnh, nước bị đục vì Ca(OH)₂ ít tan.', 'Ca + 2H₂O -> Ca(OH)₂ + H₂'], Ba: [0, 'Ba chìm, sủi bọt mạnh, tan hết thành dung dịch.', 'Ba + 2H₂O -> Ba(OH)₂ + H₂'], Mg: [1, 'Mg gần như không phản ứng ở nhiệt độ thường. Đun nóng có bọt khí nhỏ, màu hồng nhạt quanh mẩu Mg.', 'Mg + 2H₂O ->["t°"] Mg(OH)₂ + H₂'], Be: [2, 'Be có lớp oxide bền bảo vệ, không phản ứng với nước kể cả khi đun nóng.', ''] };
export function ganKLNuoc(el) {
  let k = 'Na', chon = null; const DS = ['Phản ứng nhanh', 'Rất chậm, đun nóng mới rõ', 'Không phản ứng'];
  function hinh() {
    const L = KL_NUOC[k], g = 'mn' + ++dem, sau = chon !== null, noi = ['Li', 'Na', 'K'].includes(k), y = noi ? 132 : 214, p = !sau || L[0] === 2 ? 0 : L[0] === 1 ? 0.2 : 0.75;
    return svg(420, 260, 'Chậu nước có vài giọt phenolphthalein', `<defs>${doc(g, [[0, '#dcebf8'], [1, '#c9dff2']])}</defs><path d="M20 244H400" stroke="#cbd5e1" stroke-width="3"/>${coc(80, 80, 260, 162, 132, `url(#${g})`, `<path d="M82 132V233Q82 240 90 240H330Q338 240 338 233V132Z" fill="#ec4899" opacity="${p * 0.55}"/>${sau && k === 'Ca' ? '<path d="M84 210Q210 190 336 210V233Q336 240 330 240H90Q84 240 84 233Z" fill="#fff" opacity=".75"/>' : ''}${sau && L[0] < 2 ? bot(210, y + (noi ? 14 : 0), L[0] ? 4 : 14, 60, noi ? 30 : 74) : ''}`)}<g class="${sau && noi && !it() ? 'mh-chay' : ''}">${sau && k === 'K' ? '<path d="M210 78Q226 104 218 122H202Q194 104 210 78Z" fill="#c4b5fd" stroke="#8b5cf6" class="hm-lua"/>' : ''}<ellipse cx="210" cy="${y}" rx="15" ry="${noi && sau ? 11 : 9}" fill="${k === 'Ca' || k === 'Ba' ? '#cbd5e1' : '#d8dee7'}" stroke="#64748b" stroke-width="1.500"/></g>${chu(210, 40, k, 'hm-dam hm-von')}`);
  }
  function ve() {
    const L = KL_NUOC[k];
    el.innerHTML = `<div class="mp"><div class="mp-hang">${Object.keys(KL_NUOC).map(x => nut('k', x, x, x === k)).join('')}</div><div class="mp-cot2"><section class="mp-o">${hinh()}<p class="mp-nho">Trong nước có vài giọt phenolphthalein. Phenolphthalein hoá hồng khi có OH<sup>−</sup>.</p></section><section class="ht-cot">${cauHoi(`Thả mẩu ${k} vào nước ở nhiệt độ thường`, DS, L[0], chon, L[1])}${chon !== null && L[2] ? pt(L[2]) : ''}${chon !== null ? '<p>Trong mỗi nhóm, từ trên xuống dưới bán kính nguyên tử tăng, electron lớp ngoài dễ tách ra hơn nên phản ứng mạnh dần.</p>' : ''}</section></div></div>`;
  }
  const bo = nghe(el, (a, v) => { if (a === 'k') { k = v; chon = null; } if (a === 'tl') chon = +v; ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}
// moi mau nuoc: so ion trong o ve
export const MAU_NUOC = { tam: ['Mẫu 1', { Ca: 3, Mg: 1, HCO3: 8, Cl: 0, SO4: 0 }, 'tạm thời'], vinh: ['Mẫu 2', { Ca: 2, Mg: 2, HCO3: 0, Cl: 4, SO4: 2 }, 'vĩnh cửu'], toan: ['Mẫu 3', { Ca: 3, Mg: 2, HCO3: 4, Cl: 2, SO4: 2 }, 'toàn phần'] };
export const CACH_LM = { dun: ['Đun sôi', 'HCO₃⁻ phân huỷ thành CO₃²⁻, kéo theo Ca²⁺, Mg²⁺ kết tủa.'], voi: ['Ca(OH)₂ vừa đủ', 'OH⁻ biến HCO₃⁻ thành CO₃²⁻, tạo kết tủa CaCO₃, MgCO₃.'], soda: ['Na₂CO₃ dư', 'CO₃²⁻ thêm vào kết tủa hết Ca²⁺, Mg²⁺.'], nhua: ['Nhựa trao đổi cation', 'Nhựa giữ Ca²⁺, Mg²⁺ lại và thả Na⁺ vào nước.'], hcl: ['Dung dịch HCl', 'HCl chỉ làm mất HCO₃⁻, Ca²⁺ và Mg²⁺ vẫn còn nguyên.'] };
export function lamMem(m, c) { const I = MAU_NUOC[m][1], tong = I.Ca + I.Mg; let bo = c === 'hcl' ? 0 : c === 'dun' || c === 'voi' ? Math.min(tong, I.HCO3 / 2) : tong; const ca = Math.min(I.Ca, bo); return { con: tong - bo, Ca: I.Ca - ca, Mg: I.Mg - (bo - ca), tua: c === 'nhua' ? 0 : bo, HCO3: ['dun', 'voi', 'hcl'].includes(c) ? 0 : I.HCO3, Cl: I.Cl + (c === 'hcl' ? I.HCO3 : 0), SO4: I.SO4, Na: c === 'soda' || c === 'nhua' ? 2 * bo : 0 }; }
export function ganNuocCung(el) {
  let m = 'tam', c1 = null, c = null, c2 = null; const LOAI = ['tạm thời', 'vĩnh cửu', 'toàn phần'], MI = { Ca: ['Ca²⁺', '#b45309'], Mg: ['Mg²⁺', '#15803d'], HCO3: ['HCO₃⁻', '#1d4ed8'], Cl: ['Cl⁻', '#64748b'], SO4: ['SO₄²⁻', '#7e22ce'], Na: ['Na⁺', '#475569'] };
  function hinh(I, tua) {
    const ds = Object.keys(MI).flatMap(k => Array.from({ length: Math.min(8, I[k] || 0) }, () => k)), g = 'mu' + ++dem; let s = '';
    ds.forEach((k, i) => { const j = (i * ([7, 5, 3].find(b => ucln(b, ds.length) === 1) || 1)) % ds.length, x = 66 + (j % 5) * 62, y = 96 + Math.floor(j / 5) * 44; s += `<circle cx="${x}" cy="${y}" r="21" fill="${MI[k][1]}"/>${chu(x, y + 4, MI[k][0], 'mh-trang mh-bion')}`; });
    return svg(380, 330, 'Các ion trong mẫu nước', `<defs>${doc(g, [[0, '#e8f2fb'], [1, '#d3e6f5']])}</defs>${coc(26, 30, 328, 286, 62, `url(#${g})`, (tua ? `<path d="M29 ${312 - tua * 7}Q110 ${302 - tua * 7} 190 ${310 - tua * 7}T351 ${312 - tua * 7}V306Q351 314 343 314H37Q29 314 29 306Z" fill="#fff" stroke="#94a3b8"/>` : ''))}${s}`);
  }
  function ve() {
    const M = MAU_NUOC[m], r = c && lamMem(m, c), L = LOAI.map(x => 'Tính cứng ' + x);
    el.innerHTML = `<div class="mp"><div class="mp-hang">${Object.keys(MAU_NUOC).map(k => nut('m', k, MAU_NUOC[k][0], k === m)).join('')}</div><div class="mp-cot2"><section class="mp-o">${hinh(c2 !== null ? r : M[1], c2 !== null ? r.tua : 0)}<p class="mp-nho">${c2 !== null ? 'Sau khi xử lí.' : 'Trước khi xử lí.'} Mỗi hình tròn là một phần ion như nhau.${c2 !== null && r.tua ? ' Chất rắn trắng ở đáy là kết tủa.' : ''}</p></section>
<section class="ht-cot">${cauHoi('Mẫu nước này có tính cứng gì?', L, LOAI.indexOf(M[2]), c1, `Nhìn anion: ${M[2] === 'tạm thời' ? 'chỉ có HCO₃⁻' : M[2] === 'vĩnh cửu' ? 'chỉ có Cl⁻, SO₄²⁻' : 'có cả HCO₃⁻ và Cl⁻, SO₄²⁻'}.`, 'c1')}
${c1 !== null ? `<div class="mp-nhan">Chọn cách xử lí</div><div class="mp-hang">${Object.keys(CACH_LM).map(k => nut('c', k, veDong(CACH_LM[k][0]), k === c)).join('')}</div>` : ''}${c ? cauHoi('Sau khi xử lí, nước', ['đã mềm', 'vẫn còn cứng'], r.con ? 1 : 0, c2, CACH_LM[c][1] + (r.con ? ` Còn ${r.con} phần Ca²⁺, Mg²⁺.` : ' Không còn Ca²⁺, Mg²⁺.'), 'c2') : ''}</section></div></div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'm') { m = v; c1 = c = c2 = null; } if (k === 'c1') c1 = +v; if (k === 'c') { c = v; c2 = null; } if (k === 'c2') c2 = +v; ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}
export const ketTua = (a, n) => n <= a ? n : Math.max(0, 2 * a - n); // a mol Ca(OH)2, n mol CO2
export function ganCO2(el) {
  let a = 0.1, n = 0.05, de = null, nhap = '', ket = null;
  const moi = () => { a = [0.1, 0.15, 0.2][Math.floor(Math.random() * 3)]; de = Math.round((a * (1.15 + Math.random() * 0.75)) * 100) / 100; nhap = ''; ket = null; };
  function doThi(an) {
    const W = 460, H = 250, N = a * 2.4, X = v => 56 + v / N * 380, Y = v => H - 42 - v / a * 160, k = ketTua(a, n);
    return svg(W, H, 'Đồ thị số mol kết tủa theo số mol CO₂', `<path d="M56 20V${H - 42}H444" fill="none" stroke="#334155" stroke-width="2"/><path d="M50 26L56 14L62 26M438 ${H - 48}L450 ${H - 42}L438 ${H - 36}" fill="none" stroke="#334155" stroke-width="2"/><path d="M56 ${Y(a)}H${X(a)}V${H - 42}" stroke="#94a3b8" stroke-dasharray="5 4" fill="none"/><path d="M${X(0)} ${Y(0)}L${X(a)} ${Y(a)}L${X(2 * a)} ${Y(0)}H440" fill="none" stroke="#1D4ED8" stroke-width="3" stroke-linejoin="round"/>${an ? '' : `<circle cx="${X(n)}" cy="${Y(k)}" r="7" fill="${CAM}"/><path d="M${X(n)} ${Y(k)}V${H - 42}" stroke="${CAM}" stroke-dasharray="4 4"/>`}${chu(66, 22, 'số mol CaCO₃', 'hm-nho', 'start')}${chu(444, H - 6, 'số mol CO₂', 'hm-nho', 'end')}${chu(48, Y(a) + 4, so(a), 'hm-nho', 'end')}${chu(X(a), H - 24, so(a), 'hm-nho')}${chu(X(2 * a), H - 24, so(2 * a), 'hm-nho')}`);
  }
  function ve() {
    const k = ketTua(a, n), T = 2 * a / n, h = [`Dung dịch`, k ? '#eef4fa' : '#eef4fa', k > 0.004 ? '#ffffff' : '', false];
    el.innerHTML = `<div class="mp"><div class="mp-hang">${nut('che', '', 'Dẫn khí CO<sub>2</sub> vào', de === null)}${nut('che', '1', 'Tự tính', de !== null)}${de === null ? [0.1, 0.15, 0.2].map(x => nut('a', x, so(x) + ' mol Ca(OH)<sub>2</sub>', x === a)).join('') : ''}</div>
${de === null ? `<div class="mp-cot2"><section class="mp-o">${doThi()}</section><section class="mp-o ht-cot"><div class="mp-giua">${veOngNghiem(h)}</div><label for="mh-c"><b>Số mol CO<sub>2</sub>: ${so(n, 3)}</b></label><div class="mp-truot"><input id="mh-c" type="range" min="0.01" max="${so(a * 2.4, 3).replace(',', '.')}" step="0.005" value="${n}" data-c></div><table class="mp-bang"><tbody><tr><th>Tỉ lệ OH<sup>−</sup> : CO<sub>2</sub></th><td>${so(2 * a)} : ${so(n, 3)} = ${so(T)}</td></tr><tr><th>Sản phẩm</th><td>${T >= 2 ? 'chỉ có ' + veDong('CaCO₃') + (T > 2 ? ', kiềm còn dư' : '') : T > 1 ? veDong('CaCO₃ và Ca(HCO₃)₂') : 'chỉ có ' + veDong('Ca(HCO₃)₂')}</td></tr><tr><th>Kết tủa</th><td>${so(k, 3)} mol, <b>${so(k * 100, 1)} g</b></td></tr></tbody></table></section></div>${pt(n <= a ? 'CO₂ + Ca(OH)₂ -> CaCO₃ + H₂O' : 'CO₂ + CaCO₃ + H₂O -> Ca(HCO₃)₂')}<p class="mp-nho">${n <= a ? 'Kết tủa tăng dần và lớn nhất khi số mol CO₂ bằng số mol Ca(OH)₂.'.replace(/₂/g, '<sub>2</sub>') : 'CO<sub>2</sub> dư hoà tan dần kết tủa.'}</p>` : `<div class="mp-hoi"><b>Dẫn ${so(de)} mol CO<sub>2</sub> vào dung dịch chứa ${so(a)} mol Ca(OH)<sub>2</sub>. Khối lượng kết tủa là bao nhiêu gam?</b><div class="mp-hang"><input class="mp-in" data-k2 inputmode="decimal" aria-label="Khối lượng kết tủa" value="${nhap}"> g ${nut('kt', '', 'Kiểm tra', true)}${nut('moi', '', 'Đề khác')}</div></div>${ket === null ? '' : ket ? kq(true, `OH<sup>−</sup> = ${so(2 * a)} mol. CO<sub>3</sub><sup>2−</sup> = ${so(2 * a)} − ${so(de)} = ${so(2 * a - de)} mol. Kết tủa ${so((2 * a - de) * 100, 1)} g.`) : kq(false, 'Tính số mol OH<sup>−</sup>, lập tỉ lệ với CO<sub>2</sub>. Khi có hai muối, số mol CO<sub>3</sub><sup>2−</sup> bằng OH<sup>−</sup> trừ CO<sub>2</sub>.')}`}</div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'che') { if (v) moi(); else { de = null; a = 0.1; n = 0.05; } } if (k === 'a') { a = +v; n = a / 2; } if (k === 'moi') moi(); if (k === 'kt') { nhap = el.querySelector('[data-k2]').value.replace(/[^\d.,]/g, ''); ket = Math.abs(docSo(nhap) - ketTua(a, de) * 100) < 0.06; } ve(); });
  const tr = e => { if (e.target.dataset.c !== undefined) { n = +e.target.value; ve(); const r = el.querySelector('[data-c]'); if (r) r.focus(); } }; el.addEventListener('change', tr);
  ve(); return () => { bo(); el.removeEventListener('change', tr); el.innerHTML = ''; };
}
export const O_SOLVAY = [['CO₂', 'Nung đá vôi cho CaO và CO₂.'], ['NaHCO₃', 'NaHCO₃ ít tan nên tách ra khỏi dung dịch, NH₄Cl ở lại.'], ['Na₂CO₃', 'Nung NaHCO₃ được soda, CO₂ và nước.'], ['NH₃', 'NH₄Cl tác dụng với Ca(OH)₂ giải phóng NH₃ để dùng lại.']];
export function ganSolvay(el) { // mức 1: bốn ô điền lần lượt; mức 2: chín ô trống, có chất thừa
  let muc = 1, huy = null;
  el.innerHTML = '<div class="mp"><div class="mp-hang" data-muc></div><div class="mp" data-than></div></div>';
  const M = el.querySelector('[data-muc]'), T = el.querySelector('[data-than]');
  const ve = () => { if (huy) huy(); M.innerHTML = nut('muc', 1, 'Mức 1: điền bốn ô', muc === 1) + nut('muc', 2, 'Mức 2: điền cả sơ đồ', muc === 2); huy = muc === 1 ? ganSolvayDe(T) : ganSolvayKho(T); };
  const bo = nghe(M, (k, v) => { muc = +v; ve(); });
  ve(); return () => { bo(); huy(); el.innerHTML = ''; };
}
function ganSolvayDe(el) {
  let i = 0, sai = '';
  const DS = ['Cl₂', 'CO₂', 'Na₂CO₃', 'NaHCO₃', 'NaOH', 'NH₃'];
  function hinh() {
    const o = (x, y, w, t, t2, c = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="58" rx="10" fill="${c}" stroke="#475569" stroke-width="1.600"/>${chu(x + w / 2, y + (t2 ? 26 : 35), t, 'hm-dam')}${t2 ? chu(x + w / 2, y + 45, t2, 'hm-nho') : ''}`, tr = (x, y, j) => `<rect x="${x - 38}" y="${y - 16}" width="76" height="32" rx="8" fill="${j < i ? '#f0fdf4' : j === i ? '#fff7ed' : '#f1f5f9'}" stroke="${j < i ? '#16a34a' : j === i ? '#ea580c' : '#94a3b8'}" stroke-width="2"/>${chu(x, y + 5, j < i ? O_SOLVAY[j][0] : j === i ? '?' : '…', 'hm-dam')}`, mt = (d, c = '#475569') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.500" marker-end="url(#ms)"/>`;
    return svg(640, 372, 'Sơ đồ phương pháp Solvay', `<defs><marker id="ms" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>${o(20, 24, 130, 'Lò nung đá vôi', 'CaCO₃, t°')}${o(250, 24, 170, 'Tháp phản ứng', 'NaCl bão hoà, H₂O')}${o(250, 166, 170, 'Lọc', 'dung dịch còn NH₄Cl')}${o(250, 296, 170, 'Thu hồi ammonia', 'thêm Ca(OH)₂, đun')}${o(500, 166, 120, 'Nung', 't°')}
${mt('M150 53H242')}${tr(196, 53, 0)}${mt('M335 82V158')}${mt('M420 195H492')}${tr(456, 134, 1)}<path d="M456 150V190" stroke="#94a3b8" stroke-dasharray="3 3"/>${mt('M560 224V292')}${tr(560, 312, 2)}${mt('M560 166V53H430', '#1D4ED8')}${chu(498, 44, 'CO₂ quay lại', 'hm-nho', 'middle', '#1D4ED8')}${mt('M335 224V288')}${mt('M250 312H196V80H242', CAM)}${tr(196, 216, 3)}${chu(188, 262, 'quay lại', 'hm-nho', 'end', CAM)}${mt('M85 82V340H242')}${chu(78, 210, 'CaO', 'hm-nho', 'end')}`, 'mh-rong');
  }
  function ve() {
    const xong = i >= 4;
    el.innerHTML = `<div class="mp"><section class="mp-o mp-cuon"><div style="min-width:520px">${hinh()}</div></section>${i && !sai ? kq(true, veDong(O_SOLVAY[i - 1][1])) : ''}${sai ? kq(false, veDong(sai)) : ''}${xong ? pt('2NaCl + CaCO₃ -> Na₂CO₃ + CaCl₂') + '<p>Cộng cả quá trình: chỉ dùng muối ăn và đá vôi, NH<sub>3</sub> và một phần CO<sub>2</sub> quay vòng.</p>' + `<div class="mp-hang">${nut('lai', '', 'Làm lại')}</div>` : `<div class="mp-hoi"><b>Chất ở ô có dấu hỏi là gì?</b><div class="mp-hang">${DS.map(x => nut('x', x, veDong(x))).join('')}</div></div>`}</div>`;
  }
  const bo = nghe(el, (k, v) => { sai = ''; if (k === 'lai') i = 0; if (k === 'x') { if (v === O_SOLVAY[i][0]) i++; else sai = `Không phải ${v}. Nhìn chất đi vào thiết bị và điều kiện ghi trong khung.`; } ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}
const TR = '#ffffff';
export const CH_ION = { nacl: ['NaCl', []], na2co3: ['Na₂CO₃', ['co3', 'kiem']], na2so4: ['Na₂SO₄', ['so4']], hcl: ['HCl', ['h']], bacl2: ['BaCl₂', ['ba']], mgcl2: ['MgCl₂', ['mg']], nh4cl: ['NH₄Cl', ['nh4']], nahco3: ['NaHCO₃', ['hco3', 'kiem2']], cuso4: ['CuSO₄', ['cu', 'so4']], feso4: ['FeSO₄', ['fe2', 'so4']], fecl3: ['FeCl₃', ['fe3']], alcl3: ['AlCl₃', ['al']], agno3: ['AgNO₃', ['ag']], znso4: ['ZnSO₄', ['zn', 'so4']], nicl2: ['NiCl₂', ['ni']] };
Object.values(CH_ION).forEach(v => { v[0] = v[0].replace(/[₀-₉]+/g, m => m); });
export const TT_ION = {
  quy: ['Quỳ tím', { h: ['Quỳ tím hoá đỏ', '#fda4af', '', false], kiem: ['Quỳ tím hoá xanh', '#93c5fd', '', false], '*': ['Không đổi màu rõ rệt', '#d8cdec', '', false] }],
  ba: ['Dung dịch BaCl₂', { co3: ['Kết tủa trắng', '#eef4fa', TR, false], so4: ['Kết tủa trắng', '#eef4fa', TR, false] }],
  hcl: ['Dung dịch HCl', { co3: ['Có khí không màu', '#eef4fa', '', true], hco3: ['Có khí không màu', '#eef4fa', '', true], ag: ['Kết tủa trắng', '#eef4fa', TR, false] }],
  naoh: ['NaOH từ từ đến dư', { mg: ['Kết tủa trắng, không tan', '#eef4fa', TR, false], cu: ['Kết tủa xanh, không tan', '#e3eef8', '#60a5fa', false], fe2: ['Kết tủa trắng xanh, để ngoài không khí hoá nâu đỏ', '#eef4ea', '#a7c4a0', false], fe3: ['Kết tủa nâu đỏ', '#f3ede6', '#9a3412', false], al: ['Kết tủa trắng rồi tan', '#eef4fa', '', false], nh4: ['Có khí mùi khai khi đun', '#eef4fa', '', true] }],
  nh3: ['NH₃ từ từ đến dư', { cu: ['Kết tủa xanh rồi tan thành dung dịch xanh lam đậm', '#1d4ed8', '', false], fe2: ['Kết tủa trắng xanh, không tan', '#eef4ea', '#a7c4a0', false], fe3: ['Kết tủa nâu đỏ, không tan', '#f3ede6', '#9a3412', false], al: ['Kết tủa trắng, không tan', '#eef4fa', TR, false], mg: ['Kết tủa trắng', '#eef4fa', TR, false] }],
  scn: ['Dung dịch KSCN', { fe3: ['Dung dịch đỏ máu', '#b91c1c', '', false] }],
};
export const ganLoIA = ganLo([{ ten: 'Bộ 1', chat: ['nacl', 'na2co3', 'na2so4', 'hcl'], tt: ['quy', 'ba', 'hcl'] }, { ten: 'Bộ 2', chat: ['nacl', 'nahco3', 'mgcl2', 'nh4cl'], tt: ['naoh', 'hcl', 'ba', 'quy'] }, { ten: 'Bộ 3', chat: ['nacl', 'na2so4', 'mgcl2', 'na2co3'], tt: ['naoh', 'ba', 'hcl', 'quy'] }], CH_ION, TT_ION);
export const ganLoCT = ganLo([{ ten: 'Bộ 1', chat: ['cuso4', 'fecl3', 'feso4', 'alcl3'], tt: ['naoh', 'nh3', 'scn', 'ba'] }, { ten: 'Bộ 2', chat: ['alcl3', 'mgcl2', 'feso4', 'fecl3'], tt: ['naoh', 'nh3', 'scn', 'ba'] }], CH_ION, TT_ION);

/* ============ 6. PHUC CHAT ============ */
const NT_ = { N: ['#93c5fd', '#1d4ed8', '#fff'], O: ['#fca5a5', '#b91c1c', '#fff'], Cl: ['#bbf7d0', '#15803d', '#fff'], H: ['#f1f5f9', '#94a3b8'], C: ['#94a3b8', '#334155', '#fff'], M: ['#fcd34d', '#a16207'] };
const TD = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(v => v.map(x => x / 1.732)), VP = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]], BD = [...VP, [0, 1, 0], [0, -1, 0]], DT = [[1, 0, 0], [-1, 0, 0]];
export const PHUC = [
  { ct: '[CoCl₄]²⁻', M: 'Co', ld: 'td', pt: ['Cl', 'Cl', 'Cl', 'Cl'], q: -2, ox: 2 }, { ct: '[Fe(H₂O)₆]³⁺', M: 'Fe', ld: 'bd', pt: Array(6).fill('H2O'), q: 3, ox: 3 }, { ct: '[PtCl₄]²⁻', M: 'Pt', ld: 'vp', pt: ['Cl', 'Cl', 'Cl', 'Cl'], q: -2, ox: 2 },
  { ct: '[Pt(NH₃)₂Cl₂]', M: 'Pt', ld: 'vp', pt: ['NH3', 'NH3', 'Cl', 'Cl'], q: 0, ox: 2, gc: 'Hai phối tử NH₃ nằm cạnh nhau: đây là cisplatin, thuốc chữa ung thư.' }, { ct: '[Zn(NH₃)₄]²⁺', M: 'Zn', ld: 'td', pt: Array(4).fill('NH3'), q: 2, ox: 2 }, { ct: '[Co(NH₃)₆]³⁺', M: 'Co', ld: 'bd', pt: Array(6).fill('NH3'), q: 3, ox: 3 },
  { ct: '[Fe(CN)₆]⁴⁻', M: 'Fe', ld: 'bd', pt: Array(6).fill('CN'), q: -4, ox: 2 }, { ct: '[Ag(NH₃)₂]⁺', M: 'Ag', ld: 'dt', pt: ['NH3', 'NH3'], q: 1, ox: 1, gc: 'Phức chất này có trong thuốc thử Tollens.' },
];
export const DANG = { td: ['Tứ diện', TD], vp: ['Vuông phẳng', VP], bd: ['Bát diện', BD], dt: ['Đường thẳng', DT] };
export function khoi3D(P, khung) {
  const a = [[0, 0, 0, 0.34, NT_.M, P.M]], b = [], V = DANG[P.ld][1], L = 1.35;
  P.pt.forEach((t, i) => { const d = V[i], at = t === 'Cl' ? 'Cl' : t === 'H2O' || t === 'OH' ? 'O' : t === 'NH3' ? 'N' : 'C', k = a.length; a.push([d[0] * L, d[1] * L, d[2] * L, 0.27, NT_[at], at]); b.push([0, k, '#64748b', false, 7]); if (t === 'CN') { a.push([d[0] * 1.95, d[1] * 1.95, d[2] * 1.95, 0.24, NT_.N, 'N']); b.push([k, k + 1, '#64748b', false, 6]); } if (t === 'H2O' || t === 'NH3' || t === 'OH') { const u = Math.abs(d[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], e = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]], l = Math.hypot(...e), E = e.map(x => x / l), F = [d[1] * E[2] - d[2] * E[1], d[2] * E[0] - d[0] * E[2], d[0] * E[1] - d[1] * E[0]], n = t === 'NH3' ? 3 : t === 'OH' ? 1 : 2; for (let j = 0; j < n; j++) { const g = j * 2 * Math.PI / n, h = a.length; a.push([0, 1, 2].map(m => d[m] * (L + 0.17) + 0.31 * (Math.cos(g) * E[m] + Math.sin(g) * F[m])).concat([0.13, NT_.H])); b.push([k, h, '#94a3b8', false, 4]); } } });
  if (khung) { const id = P.pt.map((_, i) => i), at = a.map((x, i) => i).filter(i => i && a[i][3] === 0.27); id.forEach(i => id.forEach(j => { if (i < j) { const p = V[i], q = V[j], c = p[0] * q[0] + p[1] * q[1] + p[2] * q[2]; if (c > -0.9 && P.ld !== 'dt') b.push([at[i], at[j], TIM, true, 2]); } })); }
  return { atoms: a, bonds: b, ty: P.pt.includes('CN') ? 0.72 : 0.92 };
}
export function ganPhuc3D(el) {
  let i = 0, khung = false, c1 = null, c2 = null, dv = null; const OX = [1, 2, 3, 4];
  function ve() {
    const P = PHUC[i], D = Object.keys(DANG); if (dv) dv();
    el.innerHTML = `<div class="mp"><div class="mp-hang">${PHUC.map((x, j) => nut('i', j, veDong(x.ct), j === i)).join('')}</div><div class="mp-cot2"><section class="mp-o mp-giua"><canvas class="mh-3d" width="560" height="460" role="img" aria-label="Mô hình phức chất, kéo để xoay"></canvas><div class="mp-hang">${nut('kh', '', khung ? 'Ẩn đường nối các phối tử' : 'Nối các phối tử để thấy hình khối', khung)}</div><p class="mp-nho">Kéo để xoay. Quả cầu vàng ở giữa là nguyên tử trung tâm. Đường tím nét đứt chỉ để dựng hình.</p></section>
<section class="ht-cot">${cauHoi(`Phức chất ${veDong(P.ct)} có dạng`, D.map(x => DANG[x][0]), D.indexOf(P.ld), c1, `Có ${P.pt.length} phối tử. ${P.ld === 'td' ? 'Bốn phối tử hướng về bốn đỉnh của tứ diện.' : P.ld === 'vp' ? 'Nguyên tử trung tâm và bốn phối tử nằm trên một mặt phẳng.' : P.ld === 'bd' ? 'Bốn phối tử trên một mặt phẳng, một ở trên, một ở dưới.' : 'Hai phối tử ở hai phía đối nhau.'} ${P.gc || ''}`, 'c1')}
${c1 !== null ? cauHoi(`Số oxi hoá của ${P.M} là`, OX.map(x => '+' + x), OX.indexOf(P.ox), c2, `Điện tích phức ${P.q > 0 ? '+' + P.q : so(P.q, 0)}, tổng điện tích phối tử ${so(P.q - P.ox, 0)}, nên ${P.M} là ${so(P.q, 0)} − (${so(P.q - P.ox, 0)}) = +${P.ox}.`, 'c2') : ''}</section></div></div>`;
    dv = canvas3D(el.querySelector('canvas'), () => khoi3D(P, khung));
  }
  const bo = nghe(el, (k, v) => { if (k === 'i') { i = +v; c1 = c2 = null; } if (k === 'kh') khung = !khung; if (k === 'c1') c1 = +v; if (k === 'c2') c2 = +v; ve(); });
  ve(); return () => { bo(); if (dv) dv(); el.innerHTML = ''; };
}
// trang thai: [hien tuong, mau dung dich, mau ket tua, chat chinh]; buoc: {trang thai: {hoa chat: [trang thai moi, phuong trinh, vi]}}
export const HE_PT = [
  { ten: 'Dung dịch CuSO₄', dau: 'aq', tt: { aq: ['Dung dịch màu xanh', '#60a5fa', '', '[Cu(H₂O)₆]²⁺'], oh: ['Kết tủa màu xanh', '#e8f2fb', '#60a5fa', '[Cu(OH)₂(H₂O)₄]'], nh: ['Dung dịch xanh lam đậm', '#1e3a8a', '', '[Cu(NH₃)₄(H₂O)₂]²⁺'], cl: ['Dung dịch màu vàng lục', '#b9c93a', '', '[CuCl₄]²⁻'] },
    b: { aq: { 'NaOH': ['oh', '[Cu(H₂O)₆]²⁺ + 2OH⁻ -> [Cu(OH)₂(H₂O)₄] + 2H₂O', 'Hai phối tử OH⁻ thay cho hai phối tử H₂O.'], 'NH₃, vài giọt': ['oh', '[Cu(H₂O)₆]²⁺ + 2NH₃ -> [Cu(OH)₂(H₂O)₄] + 2NH₄⁺', 'NH₃ là base yếu, lúc đầu tạo hydroxide.'], 'HCl đặc': ['cl', '[Cu(H₂O)₆]²⁺ + 4Cl⁻ <-> [CuCl₄]²⁻ + 6H₂O', 'Cl⁻ thay thế H₂O. Phức chất màu vàng lẫn với màu xanh còn lại nên thấy vàng lục.'] }, oh: { 'NH₃ dư': ['nh', '[Cu(OH)₂(H₂O)₄] + 4NH₃ -> [Cu(NH₃)₄(H₂O)₂]²⁺ + 2OH⁻ + 2H₂O', 'Kết tủa tan vì tạo phức chất với NH₃.'], 'H₂SO₄ loãng': ['aq', '[Cu(OH)₂(H₂O)₄] + 2H⁺ -> [Cu(H₂O)₆]²⁺', 'Acid hoà tan hydroxide, trở lại phức chất aqua.'] }, nh: { 'H₂SO₄ dư': ['aq', '[Cu(NH₃)₄(H₂O)₂]²⁺ + 4H⁺ + 4H₂O -> [Cu(H₂O)₆]²⁺ + 4NH₄⁺', 'Acid giữ NH₃ dưới dạng NH₄⁺ nên phức chất bị phá.'] }, cl: { 'Nước cất': ['aq', '[CuCl₄]²⁻ + 6H₂O <-> [Cu(H₂O)₆]²⁺ + 4Cl⁻', 'Pha loãng làm cân bằng dịch về phía phức chất aqua.'] } } },
  { ten: 'Dung dịch CoCl₂', dau: 'aq', tt: { aq: ['Dung dịch màu hồng', '#f9a8d4', '', '[Co(H₂O)₆]²⁺'], cl: ['Dung dịch màu xanh dương', '#2563eb', '', '[CoCl₄]²⁻'], oh: ['Kết tủa màu hồng', '#fdf2f8', '#f472b6', 'Co(OH)₂'] },
    b: { aq: { 'HCl đặc': ['cl', '[Co(H₂O)₆]²⁺ + 4Cl⁻ <-> [CoCl₄]²⁻ + 6H₂O', 'Cl⁻ thay thế H₂O, dạng bát diện thành tứ diện.'], 'NaOH, đun nhẹ': ['oh', '[Co(H₂O)₆]²⁺ + 2OH⁻ -> Co(OH)₂ + 6H₂O', 'Tạo hydroxide ít tan.'] }, cl: { 'Nước cất': ['aq', '[CoCl₄]²⁻ + 6H₂O <-> [Co(H₂O)₆]²⁺ + 4Cl⁻', 'Pha loãng làm cân bằng dịch về phía phức chất aqua.'], 'Ngâm nước đá': ['aq', '[CoCl₄]²⁻ + 6H₂O <-> [Co(H₂O)₆]²⁺ + 4Cl⁻', 'Chiều tạo phức aqua toả nhiệt, làm lạnh thì cân bằng dịch theo chiều đó.'] }, oh: { 'HCl loãng': ['aq', 'Co(OH)₂ + 2H⁺ + 4H₂O -> [Co(H₂O)₆]²⁺', 'Acid hoà tan hydroxide.'] } } },
  { ten: 'Dung dịch AgNO₃', dau: 'aq', tt: { aq: ['Dung dịch không màu', '#eaf3fb', '', 'Ag⁺'], cl: ['Kết tủa màu trắng', '#eef4fa', '#ffffff', 'AgCl'], nh: ['Dung dịch trong suốt, không màu', '#eaf3fb', '', '[Ag(NH₃)₂]⁺'] },
    b: { aq: { 'NaCl': ['cl', 'Ag⁺ + Cl⁻ -> AgCl', 'Tạo AgCl ít tan.'], 'NH₃ dư': ['nh', 'Ag⁺ + 2NH₃ -> [Ag(NH₃)₂]⁺', 'Dung dịch thu được là thuốc thử Tollens.'] }, cl: { 'NH₃ dư': ['nh', 'AgCl + 2NH₃ -> [Ag(NH₃)₂]⁺ + Cl⁻', 'AgCl tan vì tạo phức chất.'] }, nh: { 'HCl loãng, dư': ['cl', '[Ag(NH₃)₂]⁺ + 2H⁺ + Cl⁻ -> AgCl + 2NH₄⁺', 'Acid phá phức chất, Ag⁺ gặp Cl⁻ lại kết tủa.'] } } },
];
export function ganDoiPT(el) {
  let h = 0, s = 'aq', cho = null, chon = null, ds = [], ls = [];
  const moi = () => { s = HE_PT[h].dau; cho = null; chon = null; ls = []; };
  function ve() {
    const H = HE_PT[h], T = H.tt[s], B = cho && H.b[s][cho], hien = cho && chon !== null ? H.tt[B[0]] : T;
    el.innerHTML = `<div class="mp"><div class="mp-hang">${HE_PT.map((x, i) => nut('h', i, veDong(x.ten), i === h)).join('')}</div><div class="mp-cot2"><section class="mp-o mp-giua"><div class="mh-to-ong">${veOngNghiem([hien[0], hien[1], hien[2], false])}</div><b>${hien[0]}</b><div class="dh-to">${veDong(hien[3])}</div></section>
<section class="ht-cot"><div class="mp-nhan">Nhỏ thêm vào ống nghiệm</div><div class="mp-hang">${Object.keys(H.b[s]).map(x => nut('x', x, veDong(x), x === cho, chon !== null ? 'disabled' : '')).join('')}</div>${B ? cauHoi('Em dự đoán sẽ thấy gì?', ds, ds.indexOf(H.tt[B[0]][0]), chon, B[2]) : '<p class="mp-nho">Chọn một hoá chất, dự đoán trước rồi xem kết quả.</p>'}${B && chon !== null ? pt(B[1]) + `<div class="mp-hang">${nut('tiep', '', 'Nhỏ tiếp hoá chất khác', true)}${nut('lai', '', 'Lấy ống mới')}</div>` : ''}${ls.length ? `<p class="mp-nho">Đã làm: ${ls.map(veDong).join(', ')}.</p>` : ''}</section></div></div>`;
  }
  const bo = nghe(el, (k, v) => { const H = HE_PT[h]; if (k === 'h') { h = +v; moi(); } if (k === 'lai') moi(); if (k === 'x') { cho = v; chon = null; ds = tron([...new Set(Object.values(H.tt).map(x => x[0]))]); } if (k === 'tl') chon = +v; if (k === 'tiep') { ls.push(cho); s = H.b[s][cho][0]; cho = null; chon = null; } ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}
// Z: [ki hieu, so e 3d, so e 4s, dien tich ion hay gap, mau ion]
export const DAY_3D = { 21: ['Sc', 1, 2, { 3: 'không màu' }], 22: ['Ti', 2, 2, { 3: 'tím' }], 23: ['V', 3, 2, { 2: 'tím', 3: 'lục' }], 24: ['Cr', 5, 1, { 2: 'xanh lam', 3: 'xanh tím' }], 25: ['Mn', 5, 2, { 2: 'hồng rất nhạt, gần như không màu' }], 26: ['Fe', 6, 2, { 2: 'lục rất nhạt', 3: 'vàng nâu' }], 27: ['Co', 7, 2, { 2: 'hồng' }], 28: ['Ni', 8, 2, { 2: 'lục' }], 29: ['Cu', 10, 1, { 2: 'xanh lam' }] };
export const cauHinhIon = (Z, n) => { const [, d, s] = DAY_3D[Z]; const bs = Math.min(s, n); return [d - (n - bs), s - bs]; };
export const docThan = d => d <= 5 ? d : 10 - d;
const mu = n => [...String(n)].map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
export function ganO3d(el) {
  let Z = 26, n = 2, d, s, bo_ = [], sai = '';
  const chuan = () => { [, d, s] = DAY_3D[Z]; bo_ = []; sai = ''; };
  const o = (k, sl, soO) => `<div class="mh-olt"><b>${k}</b><div>${Array.from({ length: soO }, (_, i) => { const len = sl > i ? 1 : 0, xuong = sl > soO + i ? 1 : 0; return `<button type="button" class="mh-o" data-k="e" data-v="${k}" ${len ? '' : 'disabled'} aria-label="Ô ${k} số ${i + 1}, ${len + xuong} electron">${len ? '<i>↑</i>' : ''}${xuong ? '<i>↓</i>' : ''}</button>`; }).join('')}</div></div>`;
  function ve() {
    const T = DAY_3D[Z], [dd, ss] = cauHinhIon(Z, n), xong = bo_.length === n && !sai, ion = T[0] + (n > 1 ? mu(n) : '') + '⁺';
    el.innerHTML = `<div class="mp"><div class="mp-hang">${Object.keys(DAY_3D).map(z => nut('z', z, DAY_3D[z][0], +z === Z)).join('')}</div><div class="mp-hang"><b>Tạo ion</b>${Object.keys(T[3]).map(q => nut('n', q, veDong(T[0] + mu(q) + '⁺'), +q === n)).join('')}</div>
<section class="mp-o ht-cot"><div class="dh-to">${xong ? veDong(ion) : T[0]} (Z = ${Z}): [Ar]${d ? `3d<sup>${d}</sup>` : ''}${s ? `4s<sup>${s}</sup>` : ''}</div><div class="mh-hang-o">${o('3d', d, 5)}${o('4s', s, 1)}</div>${Z === 24 || Z === 29 ? `<p class="mp-nho">${T[0]} không theo thứ tự thông thường: phân lớp 3d ${Z === 24 ? 'nửa bão hoà (5 electron)' : 'bão hoà (10 electron)'} bền hơn nên 4s chỉ còn 1 electron.</p>` : ''}</section>
${xong ? kq(true, `Cấu hình của ${veDong(ion)} là [Ar]${dd ? `3d<sup>${dd}</sup>` : ''}${ss ? `4s<sup>${ss}</sup>` : ''}, có ${docThan(dd)} electron độc thân. Màu trong dung dịch: ${T[3][n]}.`) + `<div class="mp-hang">${nut('lai', '', 'Làm lại')}</div>` : `<p>Bấm vào electron để lấy bớt ${n} electron. Đã lấy ${bo_.length}.</p>${sai ? kq(false, sai) : ''}`}</div>`;
  }
  const bo = nghe(el, (k, v) => {
    if (k === 'z') { Z = +v; n = +Object.keys(DAY_3D[Z][3])[0]; chuan(); } if (k === 'n') { n = +v; chuan(); } if (k === 'lai') chuan();
    if (k === 'e' && bo_.length < n) { sai = ''; if (v === '3d' && s > 0) sai = 'Electron 4s ở lớp ngoài cùng nên tách ra trước, hết 4s mới tới 3d.'; else { if (v === '4s') s--; else d--; bo_.push(v); } }
    ve();
  });
  chuan(); ve(); return () => { bo(); el.innerHTML = ''; };
}

// Danh sach mo phong theo tung tro: [ten tab, ham gan]
export const MO_PHONG_12 = {
  ester_lipid: [['Ghép ester, gọi tên', ganEster], ['Thuỷ phân ester', ganThuyPhan], ['Lắp chất béo', ganChatBeo], ['Xà phòng và vết dầu', ganXaPhong]],
  carbohydrate: [['Mở vòng', ganMoVong], ['Lọ mất nhãn', ganLoCarb], ['Nối mạch polysaccharide', ganNoiMach]],
  amine_protein: [['Điện di theo pH', ganDienDi], ['Ghép và cắt peptide', ganPeptide], ['Cấu trúc và biến tính', ganProtein], ['Biến tính hay thuỷ phân', ganXepProtein], ['Lọ mất nhãn', ganLoN]],
  polymer: [['Nối monomer', ganNoiMono], ['Lưu hoá cao su', ganLuuHoa], ['Xếp loại vật liệu', ganXepPolymer]],
  pin_dien: [['Lắp pin', ganLapPin], ['Phản ứng có xảy ra không', ganTrucThe]],
  dien_phan: [['Bình điện phân', ganBinhDP], ['Thứ tự điện phân', ganThuTuDP], ['Nhôm, tinh luyện, mạ', ganUngDungDP], ['Màng ngăn, nóng chảy', ganBinhNaCl]],
  kim_loai: [['Ô mạng tinh thể', ganOMang], ['Kim loại với muối', ganNhungKL], ['Tách kim loại', ganTachKL], ['Ăn mòn', ganAnMon]],
  nhom_ia_iia: [['Màu ngọn lửa', ganNgonLua], ['Kim loại với nước', ganKLNuoc], ['Nước cứng', ganNuocCung], ['CO₂ và nước vôi', ganCO2], ['Solvay', ganSolvay], ['Lọ mất nhãn', ganLoIA]],
  phuc_chat: [['Hình phức chất', ganPhuc3D], ['Đổi phối tử', ganDoiPT], ['Electron 3d, 4s', ganO3d], ['Chuẩn độ Fe²⁺', ganChuanDoMn], ['Lọ mất nhãn', ganLoCT], ['Lắp phức chất', ganLapPhuc]],
};
