// Mô phỏng lớp 12 bổ sung: bình điện phân NaCl (dung dịch, nóng chảy, màng ngăn), lắp phức chất, sơ đồ Solvay mức khó.
import { veCongThuc, veDong } from './congThuc.js';
import { nut, kq, tron, nghe, chu, svg, cauHoi } from './moPhong12.js';
import { coc, bot, canvas3D, khoi3D, DANG } from './moPhong12b.js';

const pt = s => `<div class="mp-pt">${veCongThuc(s, true)}</div>`;

/* ============ 1. BINH NaCl ============ */
export const MUC_TIEU_NACL = [
  { ten: 'Thu NaOH, H₂ và Cl₂', nc: false, mang: true, pt: ['2NaCl + 2H₂O ->["đpdd, có màng ngăn"] 2NaOH + H₂ + Cl₂'] },
  { ten: 'Thu kim loại Na', nc: true, mang: true, pt: ['2NaCl ->["đpnc"] 2Na + Cl₂'] },
  { ten: 'Pha nước Javel', nc: false, mang: false, pt: ['2NaCl + 2H₂O ->["đpdd"] 2NaOH + H₂ + Cl₂', 'Cl₂ + 2NaOH -> NaCl + NaClO + H₂O'] },
];
// Chất có trong bình sau khi bật nguồn
export const sanPhamNaCl = (nc, mang) => nc
  ? { cat: 'Na', an: 'Cl₂', con: mang ? '' : 'NaCl', vi: mang ? 'Cathode có Na lỏng, anode có khí Cl₂ màu vàng lục. Hai chất không gặp nhau.' : 'Na lỏng và khí Cl₂ gặp nhau, tạo lại NaCl nên không thu được gì.' }
  : { cat: 'H₂', an: 'Cl₂', con: mang ? 'NaOH' : 'NaClO', vi: mang ? 'Cathode có bọt khí H₂, dung dịch quanh cathode có NaOH nên phenolphthalein hoá hồng. Anode có khí Cl₂.' : 'Cathode có bọt khí H₂. Cl₂ tan vào dung dịch, gặp NaOH ngay trong bình thành nước Javel. Nước Javel tẩy mất màu hồng của phenolphthalein.' };
export function thieuGiNaCl(mt, nc, mang) { // vì sao cách lắp này chưa đạt mục tiêu
  if (mt.nc && !nc) return 'Trong bình còn nước. H₂O nhận electron dễ hơn Na⁺ nên cathode chỉ cho H₂.';
  if (!mt.nc && nc) return 'NaCl nóng chảy không có nước nên không tạo được NaOH, H₂ hay NaClO.';
  if (mt.mang && !mang) return mt.nc ? 'Na và Cl₂ gặp nhau lại thành NaCl. Cần ngăn hai vùng điện cực.' : 'Cl₂ phản ứng với NaOH ngay trong bình. Cần ngăn hai vùng điện cực.';
  if (!mt.mang && mang) return 'Màng ngăn giữ Cl₂ và NaOH ở hai phía nên không có NaClO.';
  return '';
}
export const NUA_PT = { h2: '2H₂O + 2e → H₂ + 2OH⁻', na: 'Na⁺ + e → Na', cl: '2Cl⁻ → Cl₂ + 2e', o2: '2H₂O → O₂ + 4H⁺ + 4e' };
function hinhNaCl(nc, mang, bat) {
  const nen = nc ? '#fdba74' : '#dbeafe', trai = bat && !nc && mang ? '#fbcfe8' : bat && !nc ? '#eef6c8' : nen, phai = bat && mang ? (nc ? '#fcd9a0' : '#ecf5c0') : bat && !nc ? '#eef6c8' : nen;
  const dc = x => `<rect x="${x - 12}" y="92" width="24" height="130" rx="2" fill="#4b5563" stroke="#1f2937"/>`;
  const trong = `<path d="M132 146H260V246H140Q132 246 132 238Z" fill="${trai}"/><path d="M260 146H388V238Q388 246 380 246H260Z" fill="${phai}"/>${dc(190)}${dc(330)}${bat && nc ? '<path d="M152 148H228V160Q190 176 152 160Z" fill="#dbe2ea" stroke="#7d8aa0"/>' : ''}${bat && !nc ? bot(190, 226, 10, 46, 76) : ''}${bat ? bot(330, 226, 10, 46, 76, '#d9f0a3') : ''}${mang ? '<path d="M260 124V246" stroke="#7c5a3c" stroke-width="4" stroke-dasharray="6 4"/>' : ''}`;
  const P = sanPhamNaCl(nc, mang);
  return svg(520, 290, `Bình điện phân NaCl ${nc ? 'nóng chảy' : 'dung dịch'}, ${mang ? 'có' : 'không'} màng ngăn`, `<path d="M20 250H500" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/><path d="M190 96V36H224M330 96V36H296" fill="none" stroke="#1b263b" stroke-width="3"/><rect x="224" y="12" width="72" height="48" rx="8" fill="#1b263b"/>${chu(260, 32, 'nguồn', 'mh-trang')}${chu(238, 52, '−', 'mh-trang hm-dam')}${chu(282, 52, '+', 'mh-trang hm-dam')}${coc(130, 112, 260, 136, 146, nen, trong)}${chu(66, 170, 'cathode', 'hm-dam')}${chu(66, 188, 'cực âm', 'hm-nho')}${chu(454, 170, 'anode', 'hm-dam')}${chu(454, 188, 'cực dương', 'hm-nho')}${bat ? chu(66, 214, P.cat, 'hm-dam', 'middle', '#15703A') + chu(454, 214, P.an, 'hm-dam', 'middle', '#15703A') : ''}${chu(260, 274, `${nc ? 'NaCl nóng chảy' : 'dung dịch NaCl bão hoà, có phenolphthalein'}${mang ? ', có màng ngăn' : ''}`, 'hm-nho')}`, 'hm-pin');
}
export function ganBinhNaCl(el) {
  let m = 0, nc = null, mang = null, bat = false, c1 = null, c2 = null, d1, d2;
  const xoa = () => { bat = false; c1 = c2 = null; d1 = tron(['h2', 'na', 'cl']); d2 = tron(['cl', 'o2', 'h2']); };
  function ve() {
    const M = MUC_TIEU_NACL[m], du = nc !== null && mang !== null, sai = bat ? thieuGiNaCl(M, nc, mang) : '', P = bat && sanPhamNaCl(nc, mang), q1 = M.nc ? 'na' : 'h2';
    el.innerHTML = `<div class="mp"><div class="mp-nhan">Em cần</div><div class="mp-hang">${MUC_TIEU_NACL.map((x, i) => nut('m', i, veDong(x.ten), i === m)).join('')}</div>
<div class="mp-cot2"><section class="mp-o mp-giua">${hinhNaCl(!!nc, !!mang, bat)}</section><section class="ht-cot"><div class="mp-nhan">Chất trong bình</div><div class="mp-hang">${nut('nc', '', 'Dung dịch NaCl', nc === false)}${nut('nc', '1', 'NaCl nóng chảy', nc === true)}</div><div class="mp-nhan">Màng ngăn</div><div class="mp-hang">${nut('mang', '1', 'Có màng', mang === true)}${nut('mang', '', 'Không màng', mang === false)}</div>
<div class="mp-hang">${nut('bat', '', bat ? 'Tắt nguồn' : 'Bật nguồn', bat, du ? '' : 'disabled')}</div>${du ? '' : '<p class="mp-nho">Chọn chất trong bình và màng ngăn rồi bật nguồn.</p>'}${bat ? `<p>${veDong(P.vi)}</p>${kq(!sai, veDong(sai || `Lắp đúng cho mục tiêu: ${M.ten}.`))}` : ''}</section></div>
${bat && !sai ? `<div class="mp-cot2"><div>${cauHoi('Ở cathode xảy ra', d1.map(k => NUA_PT[k]), d1.indexOf(q1), c1, M.nc ? 'Nóng chảy thì không có nước, chỉ còn Na⁺ nhận electron.' : 'Trong dung dịch, H₂O nhận electron dễ hơn Na⁺. Na⁺ không bị khử.', 'c1')}</div><div>${cauHoi('Ở anode xảy ra', d2.map(k => NUA_PT[k]), d2.indexOf('cl'), c2, M.nc ? 'Trong bình chỉ có Cl⁻ nhường electron.' : 'Dung dịch NaCl bão hoà thì Cl⁻ nhường electron trước nước.', 'c2')}</div></div>${c1 !== null && c2 !== null ? M.pt.map(pt).join('') : ''}` : ''}</div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'm') { m = +v; xoa(); } if (k === 'nc') { nc = !!v; xoa(); } if (k === 'mang') { mang = !!v; xoa(); } if (k === 'bat') { const b = !bat; xoa(); bat = b; } if (k === 'c1') c1 = +v; if (k === 'c2') c2 = +v; ve(); });
  xoa(); ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 2. LAP PHUC CHAT ============ */
export const PHOI_TU = { H2O: ['H₂O', 0, '#b91c1c'], NH3: ['NH₃', 0, '#1d4ed8'], Cl: ['Cl⁻', -1, '#15803d'], CN: ['CN⁻', -1, '#334155'], OH: ['OH⁻', -1, '#c2410c'] };
// ox: số oxi hoá của nguyên tử trung tâm; can: số phối tử mỗi loại; ke: hai phối tử này phải nằm cạnh nhau
export const BAI_PHUC = [
  { ten: 'Cu²⁺, NH₃, H₂O', de: 'Cu²⁺ liên kết với 4 phối tử NH₃ và 2 phối tử H₂O, có dạng bát diện.', M: 'Cu', ox: 2, ld: 'bd', can: { NH3: 4, H2O: 2 }, ct: '[Cu(NH₃)₄(H₂O)₂]²⁺', chon: ['NH3', 'H2O', 'OH'] },
  { ten: 'Cu²⁺, Cl⁻', de: 'Cu²⁺ liên kết với 4 phối tử Cl⁻, có dạng tứ diện.', M: 'Cu', ox: 2, ld: 'td', can: { Cl: 4 }, ct: '[CuCl₄]²⁻', chon: ['H2O', 'Cl', 'NH3'] },
  { ten: 'Ni²⁺, CN⁻', de: 'Ni²⁺ liên kết với 4 phối tử CN⁻, có dạng vuông phẳng.', M: 'Ni', ox: 2, ld: 'vp', can: { CN: 4 }, ct: '[Ni(CN)₄]²⁻', chon: ['CN', 'NH3', 'H2O'] },
  { ten: 'Cu²⁺, OH⁻, H₂O', de: 'Cu²⁺ liên kết với 2 phối tử OH⁻ và 4 phối tử H₂O, có dạng bát diện.', M: 'Cu', ox: 2, ld: 'bd', can: { OH: 2, H2O: 4 }, ct: '[Cu(OH)₂(H₂O)₄]', chon: ['H2O', 'OH', 'NH3'] },
  { ten: 'Pt²⁺, NH₃, Cl⁻', de: 'Pt²⁺ liên kết với 2 phối tử NH₃ và 2 phối tử Cl⁻, có dạng vuông phẳng. Hai NH₃ nằm cạnh nhau.', M: 'Pt', ox: 2, ld: 'vp', can: { NH3: 2, Cl: 2 }, ke: 'NH3', ct: '[Pt(NH₃)₂Cl₂]', chon: ['Cl', 'NH3', 'H2O'] },
  { ten: 'Fe³⁺, CN⁻', de: 'Fe³⁺ liên kết với 6 phối tử CN⁻, có dạng bát diện.', M: 'Fe', ox: 3, ld: 'bd', can: { CN: 6 }, ct: '[Fe(CN)₆]³⁻', chon: ['CN', 'H2O', 'Cl'] },
];
export const dienTichPhuc = (ox, at) => at.reduce((s, k) => s + PHOI_TU[k][1], ox);
export const vietDT = q => q === 0 ? '0' : (q > 0 ? '+' : '−') + Math.abs(q);
// Trả về '' khi lắp đúng, ngược lại là câu nhắc
export function soatPhuc(B, ld, at) {
  const tong = Object.values(B.can).reduce((a, b) => a + b, 0), dem = k => at.filter(x => x === k).length;
  if (at.length !== tong) return `Phức chất này có ${tong} phối tử, hình đang có ${at.length} vị trí.`;
  if (ld !== B.ld) return 'Đúng số vị trí nhưng chưa đúng dạng hình học ghi trong đề.';
  if (at.some(x => !x)) return 'Còn vị trí trống.';
  const lech = Object.keys(PHOI_TU).filter(k => dem(k) !== (B.can[k] || 0));
  if (lech.length) return `Đếm lại phối tử: ${lech.map(k => `đang có ${dem(k)} ${PHOI_TU[k][0]}`).join(', ')}.`;
  if (B.ke) { const v = at.flatMap((x, i) => x === B.ke ? [i] : []); if ((v[1] - v[0]) % 2 === 0) return `Hai ${PHOI_TU[B.ke][0]} đang ở hai phía đối nhau, đề cần nằm cạnh nhau.`; }
  return '';
}
// Vị trí trên hình phẳng, cùng thứ tự với DANG. Số thứ ba: 0 trong mặt giấy, 1 hướng ra trước, 2 hướng ra sau
const CHO = { bd: [[0.88, -0.42, 2], [0.88, 0.42, 1], [-0.88, 0.42, 1], [-0.88, -0.42, 2], [0, -1, 0], [0, 1, 0]], td: [[0, -1, 0], [0.92, 0.3, 0], [0.2, 0.85, 1], [-0.86, 0.42, 2]], vp: [[0.85, -0.6, 2], [0.85, 0.6, 1], [-0.85, 0.6, 1], [-0.85, -0.6, 2]], dt: [[1, 0, 0], [-1, 0, 0]] };
function hinhPhuc(M, ld, at) {
  const X = 180, Y = 160, D = 108, f = n => n.toFixed(1);
  const lk = ([a, b, k]) => { const x = a * D, y = b * D, l = Math.hypot(x, y), u = x / l, v = y / l, p = [X + u * 30, Y + v * 30], q = [X + x - u * 27, Y + y - v * 27];
    if (k === 1) return `<path d="M${f(p[0])} ${f(p[1])}L${f(q[0] - v * 8)} ${f(q[1] + u * 8)}L${f(q[0] + v * 8)} ${f(q[1] - u * 8)}Z" fill="#1b263b"/>`;
    if (k === 2) return Array.from({ length: 6 }, (_, i) => { const t = (i + 0.5) / 6, r = 2 + t * 6, c = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return `<path d="M${f(c[0] - v * r)} ${f(c[1] + u * r)}L${f(c[0] + v * r)} ${f(c[1] - u * r)}" stroke="#1b263b" stroke-width="2.4"/>`; }).join('');
    return `<path d="M${f(p[0])} ${f(p[1])}L${f(q[0])} ${f(q[1])}" stroke="#1b263b" stroke-width="3"/>`; };
  const cho = ld ? CHO[ld] : [];
  return `<svg viewBox="0 0 360 320" class="hm-svg" role="group" aria-label="Hình phức chất đang lắp">${cho.map((c, i) => { const x = X + c[0] * D, y = Y + c[1] * D, P = at[i] && PHOI_TU[at[i]]; return `${P ? lk(c) : `<path d="M${X} ${Y}L${f(x)} ${f(y)}" stroke="#94a3b8" stroke-width="2" stroke-dasharray="5 5"/>`}<g data-k="cho" data-v="${i}" role="button" tabindex="0" class="ph-cho" aria-label="Vị trí ${i + 1}: ${P ? P[0] : 'trống'}"><circle cx="${f(x)}" cy="${f(y)}" r="27" fill="${P ? P[2] : '#fff'}" stroke="${P ? P[2] : '#94a3b8'}" stroke-width="2"${P ? '' : ' stroke-dasharray="5 4"'}/>${chu(f(x), f(y + 5), P ? P[0] : '+', P ? 'mh-trang hm-dam' : 'hm-dam')}</g>`; }).join('')}<circle cx="${X}" cy="${Y}" r="30" fill="#fcd34d" stroke="#a16207" stroke-width="2"/>${chu(X, Y + 6, M, 'hm-dam')}${ld ? '' : chu(X, Y + 62, 'Chọn dạng hình học trước', 'hm-nho')}</svg>`;
}
export function ganLapPhuc(el) {
  let b = 0, ld = '', at = [], cam, soat = null, c = null, ds, dv = null;
  const moi = () => { ld = ''; at = []; cam = BAI_PHUC[b].chon[0]; soat = null; c = null; const q = dienTichPhuc(BAI_PHUC[b].ox, Object.entries(BAI_PHUC[b].can).flatMap(([k, n]) => Array(n).fill(k))); ds = [...new Set([q, BAI_PHUC[b].ox, -q, q - 1, q + 1])].slice(0, 4).sort((x, y) => x - y); };
  function ve() {
    const B = BAI_PHUC[b], xong = soat === '', q = dienTichPhuc(B.ox, xong ? at : []), tong = xong ? q - B.ox : 0; if (dv) { dv(); dv = null; }
    el.innerHTML = `<div class="mp"><div class="mp-hang">${BAI_PHUC.map((x, i) => nut('b', i, veDong(x.ten), i === b)).join('')}</div><p>${veDong(B.de)} Lắp mô hình rồi tính điện tích của phức chất.</p>
<div class="mp-cot2"><section class="mp-o mp-giua">${c !== null ? '<canvas class="mh-3d" width="560" height="460" role="img" aria-label="Mô hình phức chất vừa lắp, kéo để xoay"></canvas><p class="mp-nho">Kéo để xoay.</p>' : hinhPhuc(B.M, ld, at)}</section>
<section class="ht-cot">${xong ? '' : `<div class="mp-nhan">1. Dạng hình học</div><div class="mp-hang">${Object.keys(DANG).map(k => nut('ld', k, DANG[k][0], k === ld)).join('')}</div><div class="mp-nhan">2. Chọn phối tử rồi chạm vào vị trí quanh ${B.M}</div><div class="mp-hang">${B.chon.map(k => nut('cam', k, PHOI_TU[k][0], k === cam)).join('')}</div><div class="mp-hang">${nut('day', '', `Gắn ${PHOI_TU[cam][0]} vào mọi chỗ trống`, false, ld && at.some(x => !x) ? '' : 'disabled')}${nut('xong', '', 'Kiểm tra hình', false, ld && at.every(Boolean) ? '' : 'disabled')}</div>${soat ? kq(false, veDong(soat)) : ''}`}
${xong ? cauHoi(`Lắp đúng. Số oxi hoá của ${B.M} là +${B.ox}. Điện tích của phức chất là`, ds.map(vietDT), ds.indexOf(q), c, `Điện tích = +${B.ox} + ${tong ? `(${vietDT(tong)})` : 0} = ${vietDT(q)}. ${Object.keys(B.can).some(k => !PHOI_TU[k][1]) ? 'H₂O và NH₃ là phân tử trung hoà nên không góp điện tích. ' : ''}Công thức: ${B.ct}.`, 'c') : ''}${c !== null ? `<div class="mp-hang">${nut('lai', '', 'Lắp lại')}</div>` : ''}</section></div></div>`;
    if (c !== null) dv = canvas3D(el.querySelector('canvas'), () => khoi3D({ M: B.M, ld: B.ld, pt: at }, false));
  }
  const bo = nghe(el, (k, v) => {
    const x = document.activeElement?.dataset?.k === 'cho' ? v : null;
    if (k === 'b') { b = +v; moi(); } if (k === 'lai') moi();
    if (k === 'ld') { ld = v; at = Array.from({ length: DANG[v][1].length }, (_, i) => at[i] || ''); soat = null; }
    if (k === 'cam') cam = v;
    if (k === 'cho' && soat !== '') { at[+v] = at[+v] === cam ? '' : cam; soat = null; }
    if (k === 'day') { at = at.map(y => y || cam); soat = null; }
    if (k === 'xong') soat = soatPhuc(BAI_PHUC[b], ld, at);
    if (k === 'c') c = +v;
    ve(); if (x !== null) el.querySelector(`[data-k="cho"][data-v="${x}"]`)?.focus({ preventScroll: true });
  });
  moi(); ve(); return () => { bo(); if (dv) dv(); el.innerHTML = ''; };
}

/* ============ 3. SOLVAY MUC KHO ============ */
// [đáp án, x, y, tên chỗ đặt]
export const O_KHO = [['CaCO₃', 85, 34, 'nguyên liệu vào lò nung'], ['CO₂', 190, 106, 'khí từ lò nung sang tháp'], ['NaCl', 335, 34, 'muối vào tháp'], ['NaHCO₃', 474, 239, 'chất rắn lọc được'], ['Na₂CO₃', 600, 340, 'sản phẩm'], ['NH₄Cl', 335, 306, 'chất còn trong nước lọc'], ['CaO', 85, 262, 'chất rắn còn lại trong lò nung'], ['NH₃', 200, 262, 'khí quay về tháp'], ['CaCl₂', 510, 383, 'chất thải ra']];
export const CHAT_KHO = ['CaCO₃', 'CaCl₂', 'CaO', 'CaSO₄', 'Cl₂', 'CO₂', 'NaCl', 'Na₂CO₃', 'NaHCO₃', 'NaOH', 'NH₃', 'NH₄Cl'];
export const soatSolvay = at => O_KHO.flatMap(([d], i) => at[i] === d ? [] : [i]);
export function ganSolvayKho(el) {
  let at, o, sai, xong, cu = 0;
  const moi = () => { at = O_KHO.map(() => ''); o = 0; sai = null; xong = false; };
  function hinh() {
    const may = (x, y, w, t, t2) => `<rect x="${x}" y="${y}" width="${w}" height="58" rx="10" fill="#fff" stroke="#475569" stroke-width="1.6"/>${chu(x + w / 2, y + 26, t, 'hm-dam')}${chu(x + w / 2, y + 45, t2, 'hm-nho')}`, mt = (d, c = '#475569') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" marker-end="url(#mk)"/>`;
    const cho = O_KHO.map(([, x, y, ten], i) => { const s = sai?.includes(i), m = s ? ['#fef2f2', '#dc2626'] : xong ? ['#f0fdf4', '#16a34a'] : i === o ? ['#fff7ed', '#ea580c'] : at[i] ? ['#fff', '#475569'] : ['#f1f5f9', '#94a3b8']; return `<g data-k="o" data-v="${i}" role="button" tabindex="0" class="ph-cho" aria-label="Ô ${i + 1}, ${ten}: ${at[i] || 'trống'}"><rect x="${x - 40}" y="${y - 20}" width="80" height="40" rx="9" fill="${m[0]}" stroke="${m[1]}" stroke-width="2"/>${chu(x, y + 5, at[i] || '?', 'hm-dam')}</g>`; }).join('');
    return `<svg viewBox="0 0 680 424" class="hm-svg mh-rong" role="group" aria-label="Sơ đồ phương pháp Solvay, chín ô trống"><defs><marker id="mk" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>${mt('M85 54V84')}${mt('M150 106H242')}${mt('M335 54V84')}${mt('M335 148V204')}${mt('M420 239H532')}${mt('M335 268V348')}${mt('M600 268V316')}${mt('M600 210V119H428', '#1D4ED8')}${chu(520, 110, 'khí quay lại tháp', 'hm-nho', 'middle', '#1D4ED8')}${mt('M85 148V383H242')}${mt('M250 366H200V138H242', '#C2410C')}${mt('M420 383H466')}${may(20, 90, 130, 'Lò nung', 'nhiệt độ cao')}${may(250, 90, 170, 'Tháp phản ứng', 'thêm H₂O, làm lạnh')}${may(250, 210, 170, 'Lọc', 'tách chất rắn')}${may(540, 210, 120, 'Nung', 't°')}${may(250, 354, 170, 'Thu hồi', 'đun nóng')}${cho}</svg>`;
  }
  function ve() {
    cu = el.querySelector('.mp-cuon')?.scrollLeft || 0;
    el.innerHTML = `<section class="mp-o mp-cuon"><div style="min-width:560px">${hinh()}</div></section>${xong ? kq(true, 'Nguyên liệu chỉ có muối ăn và đá vôi. NH<sub>3</sub> và một phần CO<sub>2</sub> quay vòng, chất thải là CaCl<sub>2</sub>.') + pt('2NaCl + CaCO₃ -> Na₂CO₃ + CaCl₂') + `<div class="mp-hang">${nut('lai2', '', 'Làm lại')}</div>` : `<div class="mp-hoi"><b>Ô ${o + 1}: ${O_KHO[o][3]}</b><div class="mp-hang">${CHAT_KHO.map(x => nut('chat', x, veDong(x), at[o] === x)).join('')}</div></div><p class="mp-nho">Chạm vào ô trên sơ đồ để đổi ô. Có ba chất không dùng tới.</p><div class="mp-hang">${nut('soat', '', 'Kiểm tra sơ đồ', false, at.every(Boolean) ? '' : 'disabled')}</div>${sai ? kq(false, `Còn ${sai.length} ô chưa đúng, viền đỏ trên sơ đồ. Xem lại chất đi vào và điều kiện của từng thiết bị.`) : ''}`}`;
    const c = el.querySelector('.mp-cuon'), x = O_KHO[o][1] / 680 * c.scrollWidth; // màn hẹp: cuộn ngang tới ô đang điền
    c.scrollLeft = x - 60 < cu || x + 60 > cu + c.clientWidth ? x - c.clientWidth / 2 : cu;
  }
  const bo = nghe(el, (k, v) => {
    if (k === 'lai2') moi();
    if (k === 'o' && !xong) o = +v;
    if (k === 'chat') { at[o] = v; if (sai) sai = sai.filter(i => i !== o); if (sai && !sai.length) sai = null; const t = at.findIndex(x => !x); if (t >= 0) o = t; }
    if (k === 'soat') { const s = soatSolvay(at); xong = !s.length; sai = s.length ? s : null; if (sai) o = sai[0]; }
    ve(); if (k === 'o') el.querySelector(`[data-k="o"][data-v="${v}"]`)?.focus({ preventScroll: true });
  });
  moi(); ve(); return () => { bo(); el.innerHTML = ''; };
}
