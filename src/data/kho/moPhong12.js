// Mo phong lop 12, phan huu co va cac khung dung chung. Khong can thu vien. Moi ham gan*(el) dung vao mot the div va tra ve ham huy.
import { veCongThuc, veDong } from './congThuc.js';
import { so, docSo } from './moPhong11.js';
import { veOngNghiem } from './hinhMinhHoa.js';

export const nut = (k, v, chu, chon, them = '') => `<button type="button" class="mp-nut${chon ? ' mp-chon' : ''}" data-k="${k}" data-v="${v}" aria-pressed="${!!chon}" ${them}>${chu}</button>`;
export const kq = (dung, chu) => `<div class="mp-kq ${dung ? 'mp-dung' : 'mp-sai'}" role="status"><b>${dung ? 'Đúng.' : 'Chưa đúng.'}</b> ${chu}</div>`;
export const it = () => typeof document !== 'undefined' && !!document.documentElement && document.documentElement.classList.contains('giam-chuyen-dong');
export const tron = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function nghe(el, ham) {
  const f = e => { const b = e.target.closest('[data-k]'); if (b && el.contains(b) && !b.disabled) ham(b.dataset.k, b.dataset.v, b, e); };
  const g = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-k]')) { e.preventDefault(); f(e); } };
  el.addEventListener('click', f); el.addEventListener('keydown', g); return () => { el.removeEventListener('click', f); el.removeEventListener('keydown', g); };
}
export const chu = (x, y, s, kieu = '', neo = 'middle', mau = '') => `<text x="${x}" y="${y}" text-anchor="${neo}" class="hm-chu ${kieu}"${mau ? ` style="fill:${mau}"` : ''}>${s}</text>`;
export const svg = (w, h, nhan, than, lop = '') => `<svg viewBox="0 0 ${w} ${h}" class="hm-svg ${lop}" role="img" aria-label="${nhan}">${than}</svg>`;
const pt = s => `<div class="mp-pt">${veCongThuc(s, true)}</div>`;
const mau = (c, s) => `<b style="color:${c}">${s}</b>`;
const LAM = '#1D4ED8', CAM = '#C2410C', LUC = '#15703A', DO = '#DC2626';
// Cau hoi mot lua chon: ds da tron, dap = vi tri dung, chon = vi tri da chon (null neu chua)
export const cauHoi = (hoi, ds, dap, chon, vi, k = 'tl') => `<div class="mp-hoi"><b>${hoi}</b><div class="mp-hang">${ds.map((x, i) => `<button type="button" class="mp-nut${chon === null ? '' : i === dap ? ' mp-dung' : i === chon ? ' mp-sai' : ''}" data-k="${k}" data-v="${i}" ${chon === null ? '' : 'disabled'}>${veDong(x)}</button>`).join('')}</div></div>${chon === null ? '' : kq(chon === dap, veDong(vi))}`;

/* ============ KHUNG 1: LO MAT NHAN ============ */
const KO = ['Không hiện tượng', '#e8f1f9', '', false];
export function ganLo(BO, CH, TT) { // BO: [{ten, chat, tt}], CH: {id: [ten, [nhom]]}, TT: {id: [ten, {nhom: [chu, mau, tua, khi]}]}
  const ht = (c, t) => { const k = CH[c][1].find(x => TT[t][1][x]); return k ? TT[t][1][k] : TT[t][1]['*'] || KO; };
  const f = el => {
    let b = 0, lo, da, doan, ket;
    const moi = k => { b = k; lo = tron(BO[b].chat); da = []; doan = {}; ket = ''; ve(); };
    function ve() {
      const B = BO[b], c0 = da.length ? da[da.length - 1] : null;
      el.innerHTML = `<div class="mp">${BO.length > 1 ? `<div class="mp-hang">${BO.map((x, k) => nut('b', k, x.ten, k === b)).join('')}</div>` : ''}<p class="mp-nho">Các lọ mất nhãn chứa: ${B.chat.map(c => veDong(CH[c][0])).sort().join(', ')}. Bấm một thuốc thử để nhỏ vào tất cả các lọ. Dùng càng ít thuốc thử càng tốt.</p>
<div class="mp-hang">${B.tt.map(t => nut('t', t, veDong(TT[t][0]), da.includes(t), da.includes(t) ? 'disabled' : '')).join('')}</div>
<div class="mp-lo" style="--n:${lo.length}">${lo.map((c, i) => { const h = c0 ? ht(c, c0) : KO; return `<div><b>Lọ ${'ABCDE'[i]}</b>${veOngNghiem(h, h[4])}<select data-lo="${i}" aria-label="Lọ ${'ABCDE'[i]} là chất nào"><option value="">Chọn chất</option>${B.chat.slice().sort().map(x => `<option value="${x}" ${doan[i] === x ? 'selected' : ''}>${CH[x][0]}</option>`).join('')}</select></div>`; }).join('')}</div>
${da.length ? `<div class="mp-cuon"><table class="mp-bang"><thead><tr><th>Thuốc thử</th>${lo.map((_, i) => `<th>Lọ ${'ABCDE'[i]}</th>`).join('')}</tr></thead><tbody>${da.map(t => `<tr><th>${veDong(TT[t][0])}</th>${lo.map(c => { const h = ht(c, t); return `<td class="${h === KO || /^(Không|Vẫn)/.test(h[0]) ? '' : 'mp-co'}">${veDong(h[0])}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
<div class="mp-hang">${nut('kt', '', 'Kiểm tra')}${nut('lai', '', 'Xáo lại các lọ')}</div>${ket}</div>`;
    }
    const bo = nghe(el, (k, v) => {
      if (k === 'b') return moi(+v); if (k === 'lai') return moi(b); if (k === 't') da.push(v);
      if (k === 'kt') { const n = lo.filter((c, i) => doan[i] === c).length; ket = lo.some((_, i) => !doan[i]) ? '<div class="mp-kq mp-sai" role="status">Chọn đủ chất cho mọi lọ trước đã.</div>' : kq(n === lo.length, n === lo.length ? `Nhận ra cả ${n} lọ với ${da.length} thuốc thử.` : `Mới đúng ${n}/${lo.length} lọ. Đối chiếu lại bảng hiện tượng.`); }
      ve();
    });
    const ch = e => { if (e.target.dataset.lo !== undefined) { doan[e.target.dataset.lo] = e.target.value; ket = ''; } }; el.addEventListener('change', ch);
    moi(0); return () => { bo(); el.removeEventListener('change', ch); el.innerHTML = ''; };
  };
  f.duLieu = { BO, CH, TT, ht }; return f;
}

/* ============ KHUNG 2: XEP NHOM ============ */
export function ganXepNhom(BO) { // BO: [{ten, hoi, nhom: [ten], the: [[chu, nhom, vi]]}]
  const f = el => {
    let b = 0, ds, i, chon, da;
    const moi = k => { b = k; ds = tron(BO[b].the); i = 0; chon = null; da = []; ve(); };
    function ve() {
      const B = BO[b], t = ds[i], het = i >= ds.length;
      el.innerHTML = `<div class="mp">${BO.length > 1 ? `<div class="mp-hang">${BO.map((x, k) => nut('b', k, x.ten, k === b)).join('')}</div>` : ''}
${het ? kq(da.every(x => x[2]), `Xếp đúng ngay lần đầu ${da.filter(x => x[2]).length}/${ds.length}.`) : `<div class="mp-hoi mh-the"><span class="mp-nho">${i + 1}/${ds.length}. ${veDong(B.hoi)}</span><b class="dh-to">${veDong(t[0])}</b><div class="mp-hang">${B.nhom.map((n, k) => `<button type="button" class="mp-nut${chon === null ? '' : k === t[1] ? ' mp-dung' : k === chon ? ' mp-sai' : ''}" data-k="x" data-v="${k}" ${chon === null ? '' : 'disabled'}>${veDong(n)}</button>`).join('')}</div>${chon === null ? '' : kq(chon === t[1], veDong(t[2])) + `<div class="mp-hang">${nut('tiep', '', i + 1 < ds.length ? 'Thẻ tiếp' : 'Xem kết quả', true)}</div>`}</div>`}
<div class="mh-cot" style="--n:${B.nhom.length}">${B.nhom.map((n, k) => `<div class="mp-o"><b>${veDong(n)}</b><ul class="ht-y">${da.filter(x => x[1] === k).map(x => `<li class="${x[2] ? '' : 'mh-sai'}">${veDong(x[0])}</li>`).join('')}</ul></div>`).join('')}</div>
<div class="mp-hang">${nut('lai', '', 'Làm lại từ đầu')}</div></div>`;
    }
    const bo = nghe(el, (k, v) => { if (k === 'b') return moi(+v); if (k === 'lai') return moi(b); if (k === 'x') { chon = +v; da.push([ds[i][0], ds[i][1], chon === ds[i][1]]); } if (k === 'tiep') { i++; chon = null; } ve(); });
    moi(0); return () => { bo(); el.innerHTML = ''; };
  };
  f.duLieu = BO; return f;
}

/* ============ 1. ESTER ============ */
export const ACID_E = [['formic acid', 'H', 'formate', 46], ['acetic acid', 'CH₃', 'acetate', 60], ['propionic acid', 'C₂H₅', 'propionate', 74], ['acrylic acid', 'CH₂=CH', 'acrylate', 72], ['benzoic acid', 'C₆H₅', 'benzoate', 122]];
export const ALCOHOL_E = [['methanol', 'CH₃', 'methyl', 32], ['ethanol', 'C₂H₅', 'ethyl', 46], ['propan-2-ol', 'CH(CH₃)₂', 'isopropyl', 60], ['isoamyl alcohol', 'CH₂CH₂CH(CH₃)₂', 'isoamyl', 88], ['benzyl alcohol', 'CH₂C₆H₅', 'benzyl', 108]];
const MUI = { '1-3': 'Có mùi chuối chín.', '1-4': 'Có mùi hoa nhài.', '1-1': 'Dùng làm dung môi, pha sơn, nước tẩy sơn móng tay.', '3-0': 'Là monomer của poly(methyl acrylate).' };
export function ganEster(el) {
  let a = 1, r = 1, ghep = false, ds, chon;
  const chuan = () => { ghep = false; chon = null; const A = ACID_E[a], R = ALCOHOL_E[r], T = (x, y) => ALCOHOL_E[y][2] + ' ' + ACID_E[x][2]; const s = new Set([T(a, r), T((a + 1) % 5, r), T(a, (r + 1) % 5), ACID_E[a][2] + ' ' + R[2]]); ds = tron([...s]); };
  function ve() {
    const A = ACID_E[a], R = ALCOHOL_E[r], ten = R[2] + ' ' + A[2], M = A[3] + R[3] - 18;
    el.innerHTML = `<div class="mp"><div class="mp-nhan">Carboxylic acid</div><div class="mp-hang">${ACID_E.map((x, i) => nut('a', i, x[0], i === a)).join('')}</div><div class="mp-nhan">Alcohol</div><div class="mp-hang">${ALCOHOL_E.map((x, i) => nut('r', i, x[0], i === r)).join('')}</div>
<section class="mp-o mh-ghep"><div class="mh-manh"><span>${mau(LAM, veDong(A[1] + '–CO–'))}<span class="mh-bo${ghep ? ' mh-di' : ''}">OH</span></span><i>+</i><span><span class="mh-bo${ghep ? ' mh-di' : ''}">H</span>${mau(CAM, veDong('–O–' + R[1]))}</span></div>
${ghep ? `<div class="mh-muiten"><span class="mp-nho">H₂SO₄ đặc, t°</span><b>⇌</b></div><div class="mh-manh mh-hien"><span>${mau(LAM, veDong(A[1] + '–CO'))}${mau(CAM, veDong('–O–' + R[1]))}</span><i>+</i><span class="mh-bo">${veDong('H₂O')}</span></div>` : `<div class="mp-hang" style="justify-content:center">${nut('g', '', 'Tách nước, ghép thành ester', true)}</div>`}</section>
${ghep ? cauHoi('Tên của ester này là gì?', ds, ds.indexOf(ten), chon, `${ten}. Đọc gốc của alcohol trước, gốc acid sau. M = ${A[3]} + ${R[3]} − 18 = ${M}. ${MUI[a + '-' + r] || ''}`) : '<p class="mp-nho">Nhóm OH tách ra từ acid, nguyên tử H tách ra từ alcohol. Phần còn lại nối với nhau.</p>'}
${chon !== null ? `<div class="mp-pt">${mau(CAM, R[2])} ${mau(LAM, A[2])}</div>` : ''}</div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'a') { a = +v; chuan(); } if (k === 'r') { r = +v; chuan(); } if (k === 'g') ghep = true; if (k === 'tl') chon = +v; ve(); });
  chuan(); ve(); return () => { bo(); el.innerHTML = ''; };
}

// [cong thuc, ten, san pham trong kiem, san pham trong acid, lua chon sai trong kiem, vi]
export const THUY_PHAN = [
  ['CH₃COOC₂H₅', 'ethyl acetate', 'CH₃COONa + C₂H₅OH', 'CH₃COOH + C₂H₅OH', 'C₂H₅COONa + CH₃OH', 'Ester thường: kiềm cho muối và alcohol, acid cho carboxylic acid và alcohol.'],
  ['HCOOCH₃', 'methyl formate', 'HCOONa + CH₃OH', 'HCOOH + CH₃OH', 'CH₃COONa + H₂O', 'Sản phẩm HCOONa, HCOOH còn phản ứng được với thuốc thử Tollens.'],
  ['CH₃COOCH=CH₂', 'vinyl acetate', 'CH₃COONa + CH₃CHO', 'CH₃COOH + CH₃CHO', 'CH₃COONa + CH₂=CHOH', 'CH₂=CH–OH không bền, chuyển ngay thành acetaldehyde.'],
  ['CH₃COOC(CH₃)=CH₂', 'isopropenyl acetate', 'CH₃COONa + CH₃COCH₃', 'CH₃COOH + CH₃COCH₃', 'CH₃COONa + CH₃CH₂CHO', 'Nhóm OH gắn vào carbon ở giữa có liên kết đôi nên chuyển thành ketone (acetone).'],
  ['CH₃COOC₆H₅', 'phenyl acetate', 'CH₃COONa + C₆H₅ONa + H₂O', 'CH₃COOH + C₆H₅OH', 'CH₃COONa + C₆H₅OH', 'Phenol sinh ra có tính acid nên phản ứng tiếp với NaOH. Tỉ lệ là 1 : 2.'],
  ['CH₃COOCH₂C₆H₅', 'benzyl acetate', 'CH₃COONa + C₆H₅CH₂OH', 'CH₃COOH + C₆H₅CH₂OH', 'CH₃COONa + C₆H₅CH₂ONa + H₂O', 'Benzyl alcohol là alcohol, không phản ứng với NaOH.'],
  ['CH₂=CHCOOCH₃', 'methyl acrylate', 'CH₂=CHCOONa + CH₃OH', 'CH₂=CHCOOH + CH₃OH', 'CH₃COONa + CH₃CHO', 'Liên kết đôi nằm ở gốc acid nên không ảnh hưởng tới alcohol.'],
  ['(CH₃COO)₂C₂H₄', 'ethylene diacetate', '2CH₃COONa + C₂H₄(OH)₂', '2CH₃COOH + C₂H₄(OH)₂', 'CH₃COONa + C₂H₅OH', 'Hai nhóm COO nên cần 2 NaOH, tạo ethylene glycol.'],
];
// lop: [[mau, ti le]] tu tren xuong
const ongLop = (lop, nhan) => { let y = 40, s = ''; lop.forEach(([c, t], i) => { const h = 80 * t, cuoi = i === lop.length - 1; s += cuoi ? `<path d="M31 ${y}V104A19 19 0 0 0 69 104V${y}Z" fill="${c}"/>` : `<rect x="31" y="${y}" width="38" height="${h}" fill="${c}"/>`; s += `<ellipse cx="50" cy="${y}" rx="19" ry="3.500" fill="#fff" opacity=".6"/>`; y += h; }); return svg(100, 150, nhan, s + '<path d="M30 14V104A20 20 0 0 0 70 104V14" fill="rgba(226,236,246,.35)" stroke="#526277" stroke-width="2"/><ellipse cx="50" cy="13" rx="23" ry="4.500" fill="#fff" stroke="#526277" stroke-width="2"/><path d="M37 26V98" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>' + chu(50, 144, nhan, 'hm-nho'), 'mh-ong'); };
export function ganThuyPhan(el) {
  let i = 0, mt = 'k', ds, chon;
  const chuan = () => { const E = THUY_PHAN[i]; chon = null; ds = tron([E[2], E[3], E[4]]); };
  function ve() {
    const E = THUY_PHAN[i], k = mt === 'k', dung = k ? E[2] : E[3];
    el.innerHTML = `<div class="mp"><div class="mp-hang">${THUY_PHAN.map((x, j) => nut('i', j, veDong(x[0]), j === i)).join('')}</div><div class="mp-hang">${nut('m', 'k', 'Đun với dung dịch NaOH', k)}${nut('m', 'a', 'Đun với dung dịch H₂SO₄ loãng', !k)}</div>
<div class="mp-cot2"><section class="mp-o mp-giua"><div class="mp-tt"><span>${veDong(E[0])}</span></div><div class="mh-hai">${ongLop([['#fdf0c4', 0.32], ['#d6e8f7', 0.68]], 'Trước khi đun')}${chon === null ? ongLop([['#f1f5f9', 1]], '?') : k ? ongLop([['#d6e8f7', 1]], 'Sau khi đun lâu') : ongLop([['#fdf0c4', 0.14], ['#d6e8f7', 0.86]], 'Sau khi đun lâu')}</div><p class="mp-nho">${chon === null ? 'Ester ít tan trong nước nên tách lớp. Phần lớn ester nhẹ hơn nước, nổi ở trên.' : k ? 'Phản ứng một chiều, ester hết nên không còn lớp chất lỏng ở trên.' : 'Phản ứng thuận nghịch, ester còn một phần nên vẫn thấy hai lớp.'}</p></section>
<section class="ht-cot">${cauHoi('Sản phẩm là gì?', ds, ds.indexOf(dung), chon, E[5])}${chon !== null ? pt(k ? `${E[0]} + ${/C₆H₅ONa|^2/.test(E[2]) ? '2' : ''}NaOH ->["t°"] ${E[2]}` : `${E[0]} + ${/^2/.test(E[3]) ? '2' : ''}H₂O <->["H⁺, t°"] ${E[3]}`) : ''}</section></div></div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'i') { i = +v; chuan(); } if (k === 'm') { mt = v; chuan(); } if (k === 'tl') chon = +v; ve(); });
  chuan(); ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 2. CHAT BEO ============ */
export const ACID_BEO = { P: ['Palmitic acid', 16, [], 256, 'C₁₅H₃₁COO', 'palmitin'], S: ['Stearic acid', 18, [], 284, 'C₁₇H₃₅COO', 'stearin'], O: ['Oleic acid', 18, [9], 282, 'C₁₇H₃₃COO', 'olein'], L: ['Linoleic acid', 18, [9, 12], 280, 'C₁₇H₃₁COO', 'linolein'], N: ['α-linolenic acid', 18, [9, 12, 15], 278, 'C₁₇H₂₉COO', 'linolenin'] };
export const khoaTG = a => { const x = a.join(''), y = a.slice().reverse().join(''); return x < y ? x : y; };
export function chatBeo(a) { const M = a.reduce((s, k) => s + ACID_BEO[k][3], 0) + 92 - 54, doi = a.reduce((s, k) => s + ACID_BEO[k][2].length, 0), no = a.filter(k => !ACID_BEO[k][2].length).length; return { M, doi, ran: no >= 2, ten: a.every(k => k === a[0]) ? 'tri' + ACID_BEO[a[0]][5] : '' }; }
function machBeo(k, x0, y0, L = 13) { // duong gap khuc, noi doi cis lam mach gap lai
  const [, n, d] = ACID_BEO[k]; let x = x0, y = y0, dau = 1, tr = 0, p = [[x, y]], s = '';
  for (let i = 1; i < n; i++) { const doi = d.includes(i); if (i > 1 && !d.includes(i - 1)) dau = -dau; else if (i > 1) tr += dau * 60; const g = (tr + dau * 30) * Math.PI / 180, nx = x + L * Math.cos(g), ny = y + L * Math.sin(g); if (doi) { const ox = -Math.sin(g) * 3.6, oy = Math.cos(g) * 3.6; s += `<path d="M${(x + ox).toFixed(1)} ${(y + oy).toFixed(1)}L${(nx + ox).toFixed(1)} ${(ny + oy).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}L${nx.toFixed(1)} ${ny.toFixed(1)}" stroke="${DO}" stroke-width="2.600"/>`; } x = nx; y = ny; p.push([x, y]); }
  return { s: `<path d="M${p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L')}" fill="none" stroke="${d.length ? '#b45309' : '#334155'}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"/>` + s, p };
}
export function ganChatBeo(el) {
  let a = ['S', 'O', 'S'], o = 0, che = 'tu', tim = [], ghi = '';
  const DU = ['S', 'O'];
  function hinh() {
    const Y = [44, 176, 308], W = 460;
    let s = `<path d="M46 ${Y[0]}V${Y[2]}" stroke="#334155" stroke-width="2.600"/>`;
    a.forEach((k, i) => { const y = Y[i], m = machBeo(k, 142, y); s += `<path d="M46 ${y}H78M94 ${y}H116" stroke="#334155" stroke-width="2.600"/><circle cx="46" cy="${y}" r="4" fill="#334155"/>${chu(86, y + 6, 'O', 'hm-dam', 'middle', DO)}<path d="M116 ${y}L128 ${y - 8}M116 ${y}L122 ${y + 14}M120 ${y - 1}L126 ${y + 12}" stroke="#334155" stroke-width="2.200" fill="none"/>${chu(127, y + 27, 'O', 'hm-dam', 'middle', DO)}<g transform="translate(-14 -8)">${m.s}</g><g data-k="o" data-v="${i}" tabindex="0" role="button" aria-label="Chọn vị trí ${i + 1}" class="mp-mt"><rect x="8" y="${y - 36}" width="${W - 16}" height="122" rx="10" fill="${o === i ? 'rgba(251,146,60,.1)' : 'transparent'}" stroke="${o === i ? '#ea580c' : '#e2e8f0'}" stroke-width="${o === i ? 2 : 1}"/></g>${chu(W - 20, y - 16, 'Vị trí ' + (i + 1), 'hm-nho', 'end')}`; });
    return svg(W, 402, 'Phân tử chất béo: khung glycerol và ba gốc acid béo', s);
  }
  function ve() {
    const c = chatBeo(a), ds = che === 'tim' ? DU : Object.keys(ACID_BEO);
    el.innerHTML = `<div class="mp"><div class="mp-hang">${nut('c', 'tu', 'Lắp tự do', che === 'tu')}${nut('c', 'tim', 'Tìm đủ chất béo từ hai acid', che === 'tim')}</div><div class="mp-cot2"><section class="mp-o">${hinh()}<p class="mp-nho">Bấm một vị trí trên hình rồi chọn acid béo. Liên kết C=C vẽ màu đỏ, dạng cis nên mạch bị gập.</p></section>
<section class="ht-cot"><div class="mp-nhan">Gốc acid ở vị trí ${o + 1}</div><div class="mp-hang">${ds.map(k => nut('ac', k, `${ACID_BEO[k][0]} (${ACID_BEO[k][2].length} C=C)`, a[o] === k)).join('')}</div>
${che === 'tu' ? `<table class="mp-bang"><tbody>${c.ten ? `<tr><th>Tên</th><td>${c.ten}</td></tr>` : ''}<tr><th>Phân tử khối</th><td>${a.map(k => ACID_BEO[k][3]).join(' + ')} + 92 − 54 = <b>${c.M}</b></td></tr><tr><th>Thể ở nhiệt độ phòng</th><td>${c.ran ? 'Thường là chất rắn, vì phần lớn gốc acid béo no, mạch thẳng xếp sát nhau' : 'Thường là chất lỏng, vì mạch bị gập, khó xếp sát nhau'}</td></tr><tr><th>H₂ để làm no 1 mol</th><td>${c.doi} mol</td></tr><tr><th>NaOH cho 1 mol</th><td>3 mol, thu được 1 mol glycerol</td></tr></tbody></table>` : `<p>Có stearic acid và oleic acid. Lắp rồi bấm ghi lại, tìm đủ mọi loại chất béo có thể tạo thành.</p><div class="mp-hang">${nut('ghi', '', 'Ghi lại chất này', true)}${nut('xoa', '', 'Làm lại')}</div><p><b>Đã tìm ${tim.length} chất.</b> ${tim.map(k => [...k].map(x => ({ S: 'Stearic', O: 'Oleic' })[x]).join('–')).join('; ')}</p>${ghi}`}</section></div></div>`;
  }
  const bo = nghe(el, (k, v) => {
    ghi = ''; if (k === 'o') o = +v; if (k === 'ac') { a[o] = v; } if (k === 'c') { che = v; if (v === 'tim') { a = ['S', 'S', 'S']; o = 0; } } if (k === 'xoa') tim = [];
    if (k === 'ghi') { const x = khoaTG(a); if (tim.includes(x)) ghi = kq(false, 'Chất này đã có. Đọc từ trên xuống hay từ dưới lên vẫn là một chất.'); else { tim.push(x); if (tim.length === 6) ghi = kq(true, veDong('Đủ 6 chất. Tổng quát, n acid béo cho n²(n + 1) : 2 chất béo.')); } }
    ve();
  });
  ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 3. XA PHONG ============ */
const phanTuXP = (x, y, g, c = '#2563eb') => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g.toFixed(0)})"><path d="M0 0l5 -3l5 6l5 -6l5 6l5 -6l5 3" fill="none" stroke="#475569" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle r="5.500" fill="${c}" stroke="#fff" stroke-width="1"/></g>`;
const giotDau = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#e8a93a" stroke="#a16207" stroke-width="1.500"/><ellipse cx="${cx - rx * 0.3}" cy="${cy - ry * 0.4}" rx="${rx * 0.3}" ry="${ry * 0.2}" fill="#fff" opacity=".55"/>`;
const quanh = (cx, cy, r, n, tu = 0, den = 360, c) => Array.from({ length: n }, (_, i) => { const a = (tu + (den - tu) * i / (den - tu === 360 ? n : n - 1)) * Math.PI / 180; return phanTuXP(cx + (r + 16) * Math.cos(a), cy + (r + 16) * Math.sin(a), a * 180 / Math.PI + 180, c); }).join('');
export function ganXaPhong(el) {
  let nuoc = 'm', chat = 'x', b = 0, chon = null;
  const DS = ['Đuôi hydrocarbon', 'Đầu –COO⁻ (hoặc –OSO₃⁻)'];
  function hinh() {
    const W = 560, hong = nuoc === 'c' && chat === 'x', c = chat === 'x' ? '#2563eb' : '#7c3aed';
    let s = `<rect width="${W}" height="250" rx="10" fill="#e6f1fb"/>` + Array.from({ length: 28 }, (_, i) => `<path d="M${i * 20} 262q10 -14 20 0q-10 14 -20 0" fill="#e2e8f0" stroke="#94a3b8"/>`).join('') + `<rect y="250" width="${W}" height="6" fill="#cbd5e1"/>`;
    const tuDo = [[60, 60, 20], [140, 110, -40], [230, 50, 80], [330, 80, 160], [420, 50, 30], [500, 100, 200], [90, 160, 100], [470, 170, -70]];
    if (b === 0) s += giotDau(280, 232, 96, 28) + tuDo.map(q => phanTuXP(q[0], q[1], q[2], c)).join('');
    if (b >= 1 && hong) s += giotDau(280, 232, 96, 28) + Array.from({ length: 9 }, (_, i) => `<g transform="translate(${50 + i * 56} ${i % 2 ? 214 : 96 + (i * 37) % 90})"><circle r="8" fill="#94a3b8"/>${phanTuXP(-9, -2, 200)}${phanTuXP(9, 2, 20)}</g>`).join('') + phanTuXP(196, 200, 40, c) + phanTuXP(360, 200, 140, c);
    else if (b === 1) s += giotDau(280, 232, 96, 28) + Array.from({ length: 9 }, (_, i) => { const t = (200 + i * 17.5) * Math.PI / 180; return phanTuXP(280 + 112 * Math.cos(t), 232 + 44 * Math.sin(t), Math.atan2(232 - 232 - 44 * Math.sin(t), -112 * Math.cos(t)) * 180 / Math.PI, c); }).join('');
    else if (b === 2) s += [[190, 206, 24], [282, 196, 28], [376, 206, 24]].map(q => giotDau(q[0], q[1], q[2], q[2]) + quanh(q[0], q[1], q[2] - 8, 9, 160, 380, c)).join('');
    else if (b === 3) s += [[110, 90, 22], [285, 78, 26], [450, 100, 22], [200, 180, 18], [380, 184, 18]].map(q => giotDau(q[0], q[1], q[2], q[2]) + quanh(q[0], q[1], q[2] - 6, 12, 0, 360, c)).join('');
    if (nuoc === 'c') s += [[30, 30], [180, 26], [380, 24], [530, 40], [530, 200], [26, 214]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="17" fill="#64748b"/>${chu(q[0], q[1] + 4, 'Ca²⁺', 'mh-trang')}`).join('');
    return svg(W, 276, 'Phân tử chất giặt rửa và vết dầu trên vải', s, 'mh-rong');
  }
  const LOI = () => nuoc === 'c' && chat === 'x' ? ['', 'Ca²⁺ gắn với đầu –COO⁻ tạo muối ít tan (chất rắn màu trắng bám lên vải). Còn rất ít phân tử xà phòng cắm vào vết dầu.', 'Khuấy mạnh, vết dầu vẫn bám trên vải.', 'Vải còn vết bẩn và dính thêm muối calcium. Đổi sang chất giặt rửa tổng hợp hoặc nước mềm rồi thử lại.'] : ['', 'Đuôi kị nước cắm vào vết dầu, đầu ưa nước quay ra ngoài nước.', 'Khuấy, vò: vết dầu bị kéo khỏi vải và chia thành giọt nhỏ.', 'Mỗi giọt dầu được bọc kín, mặt ngoài là các đầu ưa nước nên các giọt đẩy nhau, phân tán vào nước và trôi đi.'];
  function ve() {
    el.innerHTML = `<div class="mp"><div class="mp-hang">${nut('n', 'm', 'Nước mềm', nuoc === 'm')}${nut('n', 'c', 'Nước cứng (nhiều Ca²⁺)', nuoc === 'c')}</div><div class="mp-hang">${nut('ch', 'x', 'Xà phòng: C₁₇H₃₅COONa'.replace(/[₀-₉]+/g, m => `<sub>${[...m].map(x => '₀₁₂₃₄₅₆₇₈₉'.indexOf(x)).join('')}</sub>`), chat === 'x')}${nut('ch', 't', veDong('Chất giặt rửa tổng hợp: C₁₂H₂₅OSO₃Na'), chat === 't')}</div>
<section class="mp-o">${hinh()}<div class="mp-chuthich"><span><i style="background:${chat === 'x' ? '#2563eb' : '#7c3aed'};height:12px;width:12px;border-radius:50%"></i>đầu ưa nước</span><span><i style="background:#475569"></i>đuôi kị nước</span><span><i style="background:#e8a93a;height:10px"></i>dầu mỡ</span></div></section>
${b === 0 ? cauHoi('Phần nào của phân tử sẽ cắm vào vết dầu?', DS, 0, chon, 'Gốc hydrocarbon dài không phân cực, giống dầu mỡ, nên tan vào dầu.').replace('Đầu –COO⁻', 'Đầu –COO⁻') : `<p>${veDong(LOI()[b])}</p>`}
<div class="mp-hang">${b > 0 ? nut('b', b - 1, 'Bước trước') : ''}${b < 3 ? nut('b', b + 1, b === 0 ? 'Cho vào nước giặt' : b === 1 ? 'Khuấy và vò' : 'Xả nước', true, b === 0 && chon === null ? 'disabled' : '') : nut('b', 0, 'Làm lại')}</div></div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'n') { nuoc = v; if (b) b = 1; } if (k === 'ch') { chat = v; if (b) b = 1; } if (k === 'b') b = +v; if (k === 'tl') chon = +v; ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 4. CARBOHYDRATE ============ */
const nhan12 = (x, y, s, neo, c) => { const m = /₂/.test(s) ? s.replace('₂', '<tspan dy="4" font-size="10">2</tspan><tspan dy="-4">') + '</tspan>' : s; return chu(x, y, m, 'mh-nhom', neo, c); };
function machHo(loai, cx, y0, hot) { // cong thuc Fischer
  const g = loai === 'glu' ? [['CHO', 1], ['r'], ['l'], ['r'], ['r'], ['CH₂OH']] : [['CH₂OH'], ['co', 1], ['l'], ['r'], ['r'], ['CH₂OH']];
  let s = `<path d="M${cx} ${y0 + 6}V${y0 + 5 * 30 - 14}" stroke="#334155" stroke-width="2"/>`;
  g.forEach(([k, h], i) => { const y = y0 + i * 30, m = h && hot ? CAM : ''; if (k === 'r' || k === 'l') s += `<path d="M${cx - 22} ${y}H${cx + 22}" stroke="#334155" stroke-width="2"/>` + chu(cx + 28, y + 5, k === 'r' ? 'OH' : 'H', 'mh-nhom', 'start') + chu(cx - 28, y + 5, k === 'r' ? 'H' : 'HO', 'mh-nhom', 'end'); else if (k === 'co') s += `<path d="M${cx} ${y - 3}H${cx + 22}M${cx} ${y + 3}H${cx + 22}" stroke="${m || '#334155'}" stroke-width="2"/>` + chu(cx + 28, y + 5, 'O', 'mh-nhom', 'start', m); else s += `<rect x="${cx - 22}" y="${y - 10}" width="44" height="18" fill="#fff"/>` + nhan12(cx, y + 5, k, 'middle', m); s += chu(cx - (k === 'r' || k === 'l' ? 58 : 34), y + 4, i + 1, 'mh-so', 'end'); });
  return s;
}
/* Mo vong tung buoc. Toa do vong theo kieu Haworth; t tu 0 (dong) den 1 (mo) */
export const DUONG = {
  glu: { ten: 'Glucose', dung: ['a1'], don: ['g'], nhom: 'CHO', tol: true, brom: true,
    vi: 'C1 gắn cùng lúc với O của vòng và một nhóm OH. Đó là nhóm OH hemiacetal, vòng mở được ở đây.', chot: 'Vòng mở ra nhóm CHO nên glucose phản ứng với cả thuốc thử Tollens và nước bromine.' },
  fru: { ten: 'Fructose', dung: ['a2'], don: ['f'], nhom: 'C=O (ketone)', tol: true, brom: false,
    vi: 'C2 gắn cùng lúc với O của vòng và một nhóm OH (gọi là OH hemiketal), vòng mở được ở đây.', chot: 'Vòng mở ra nhóm C=O nên fructose không làm mất màu nước bromine. Thuốc thử Tollens có môi trường kiềm, fructose chuyển thành glucose nên vẫn tạo Ag.' },
  mal: { ten: 'Maltose', dung: ['b1'], don: ['g', 'g'], nhom: 'CHO', tol: true, brom: true,
    vi: 'C1 của đơn vị bên trái đã nối sang C4 của đơn vị bên phải, không còn OH. C1 của đơn vị bên phải vẫn còn OH nên vòng bên phải mở được.', chot: 'Chỉ cần một vòng mở được là có nhóm CHO. Maltose phản ứng với cả thuốc thử Tollens và nước bromine.' },
  sac: { ten: 'Saccharose', dung: ['0'], don: ['g', 'f'], tol: false, brom: false,
    vi: 'Liên kết glycoside dùng cả C1 của glucose và C2 của fructose. Hai carbon này không còn nhóm OH nên không vòng nào mở được.', chot: 'Không mở vòng thì không có nhóm CHO. Saccharose không phản ứng với cả hai. Phải thuỷ phân ra glucose và fructose rồi mới phản ứng với thuốc thử Tollens.' },
  met: { ten: 'Methyl glucoside', dung: ['0'], don: ['g'], tol: false, brom: false,
    vi: 'Nhóm OH ở C1 đã đổi thành OCH₃. C1 không còn OH hemiacetal nên vòng bị khoá.', chot: 'Vòng bị khoá, không có nhóm CHO. Methyl glucoside không phản ứng với cả hai. Đây là bằng chứng cho thấy glucose phản ứng được nhờ nhóm OH ở C1.' },
};
const gach = (a, b, m = '#334155', w = 2.4, them = '') => `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}" stroke="${m}" stroke-width="${w}" ${them}/>`;
// Ve mot don vi. o: { loai, cx, cy, ma: 'a'|'b', t, mo: mo duoc tai day, bam, sai: [], xong, bo: so C khong ve nhom (da noi glycoside), och3, lat }
function donVi(o) {
  const { cx, cy, ma, t = 0, bam, bo = [], xong } = o, g = o.loai === 'g', f = o.lat ? -1 : 1, q = (x, y) => [cx + x * f, cy + y];
  const P = g ? { 5: q(-42, -42), O: q(40, -42), 1: q(82, 0), 2: q(42, 42), 3: q(-42, 42), 4: q(-82, 0) } : { 5: q(-68, -6), O: q(0, -48), 2: q(68, -6), 3: q(40, 42), 4: q(-40, 42) };
  const A = g ? 1 : 2, so = g ? [1, 2, 3, 4, 5] : [2, 3, 4, 5], sang = xong && o.mo === A, NB = o.khoa ? LAM : CAM, m = t > 0 || sang ? CAM : '';
  if (t) { P[A] = [P[A][0] + 22 * t * f, P[A][1] + 10 * t]; P.O = [P.O[0] - (g ? 26 : 22) * t * f, P.O[1] - 12 * t]; }
  let s = gach(P[5], P.O) + (t ? gach(P.O, P[A], DO, 2.4, `stroke-dasharray="5 5" opacity="${(1 - t).toFixed(2)}"`) : gach(P.O, P[A], sang && !o.khoa ? CAM : '#334155', sang && !o.khoa ? 4 : 2.4));
  s += `<path d="M${(g ? [P[4], P[3], P[2], P[1]] : [P[5], P[4], P[3], P[2]]).map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#1e293b" stroke-width="5.500" stroke-linejoin="round" stroke-linecap="round"/>`; if (g) s += gach(P[5], P[4]);
  const gan = (c, u, chuoi, neo = 'middle', mm = '', mo = 1) => { const [x, y] = P[c]; s += `<g opacity="${mo}">` + gach([x, y], [x, y + (u ? -26 : 26)], mm || '#334155', mm ? 3 : 2.4) + nhan12(x + (neo === 'start' ? -7 : neo === 'end' ? 7 : 0), u ? y - 32 : y + 42, chuoi, neo, mm) + '</g>'; };
  const beta = o.beta;
  if (g) { gan(5, 1, 'CH₂OH'); if (!bo.includes(4)) gan(4, 0, 'HO'); gan(3, 1, 'OH'); gan(2, 0, 'OH'); if (!bo.includes(1) && t < 1) gan(1, beta, o.och3 ? 'OCH₃' : 'OH', o.och3 ? 'start' : 'middle', o.och3 && xong ? LAM : m, 1 - t); }
  else { const L = o.lat; gan(5, L ? 0 : 1, 'CH₂OH', L ? 'start' : 'end'); gan(3, L ? 0 : 1, 'OH'); gan(4, L ? 1 : 0, 'OH'); if (!L) { if (t < 1) gan(2, beta, 'OH', 'middle', m, 1 - t); gan(2, !beta || t > 0, 'CH₂OH', 'start', '', t > 0 && beta ? t : 1); if (t > 0 && beta && t < 1) gan(2, 0, 'CH₂OH', 'start', '', 1 - t); } else gan(2, 1, 'CH₂OH', 'end'); }
  s += `<circle cx="${P.O[0]}" cy="${P.O[1]}" r="12" fill="#fff"/>` + chu(P.O[0] + (t > 0.95 ? (g ? 7 : 0) : 0), P.O[1] + 6, t > 0.95 ? 'OH' : 'O', 'mh-nhom', 'middle', DO);
  if (t > 0) { const [x, y] = P[A], d = g ? [30, -24] : [34, -4]; s += `<g opacity="${t.toFixed(2)}">` + [-2.6, 2.6].map(e => gach([x + e * 0.7, y + e], [x + d[0] + e * 0.7, y + d[1] + e], CAM, 2.6)).join('') + chu(x + d[0] + 12, y + d[1] + 2, 'O', 'mh-nhom', 'middle', CAM) + (g ? gach([x, y], [x + 24, y + 20], CAM, 2.4) + chu(x + 34, y + 32, 'H', 'mh-nhom', 'middle', CAM) : '') + '</g>'; }
  if (t > 0 && t < 0.95) { const y0 = P[A][1] + (beta ? -40 : 40), x = P[A][0] + (P.O[0] - P[A][0]) * t, y = y0 + (P.O[1] - y0) * t; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="${DO}"/>` + chu(x, y + 5, 'H', 'mh-trang'); }
  s += so.map(c => { const [x, y] = P[c], k = ma + c, sai = (o.sai || []).includes(k), ro = sang && c === A; return `<g ${bam ? `data-k="c" data-v="${k}" role="button" tabindex="0" aria-label="Carbon số ${c} của ${g ? 'glucose' : 'fructose'}${ma === 'b' ? ', đơn vị bên phải' : ''}" class="mh-c"` : ''}>${bam ? `<circle cx="${x}" cy="${y}" r="21" fill="transparent"/>` : ''}<circle cx="${x}" cy="${y}" r="11" fill="${ro ? NB : sai ? '#fecaca' : '#fff'}" stroke="${ro ? NB : sai ? '#b91c1c' : bam ? '#1d4ed8' : '#64748b'}" stroke-width="2"/>${chu(x, y + 5, c, ro ? 'mh-trang' : 'mh-so mh-so2')}</g>`; }).join('');
  return { s, P };
}
const BUOC_MV = ['Tìm chỗ mở', 'Mở vòng', 'Nhóm chức mới', 'Thuốc thử'];
export function ganMoVong(el) {
  let d = 'glu', b, sai, xong, t, beta, loi, ds, chon, tl, raf = 0;
  const moi = () => { cancelAnimationFrame(raf); b = 0; sai = []; xong = false; t = 0; beta = false; loi = ''; chon = null; tl = {}; ds = tron(['CHO', 'C=O (ketone)', 'COOH']); };
  const duoc = () => DUONG[d].dung[0] !== '0';
  function lyDo(k) { // vi sao carbon do khong mo duoc
    const D = DUONG[d], g = D.don[k[0] === 'b' ? 1 : 0] === 'g', c = +k[1], A = g ? 1 : 2;
    if (c === A) return `C${c} này gắn với O của vòng, nhưng nhóm OH của nó đã đổi thành ${d === 'met' ? 'OCH₃' : 'liên kết với đơn vị bên cạnh'}, không còn OH.`;
    if (c === 5) return 'C5 gắn với O của vòng nhưng không mang nhóm OH, chỉ có nhóm CH₂OH.';
    return `C${c} có nhóm OH nhưng không gắn với O của vòng. Đây là nhóm OH alcohol bình thường.`;
  }
  function hinh() {
    const D = DUONG[d], bam = b === 0 && !xong, chung = { sai, xong, bam, khoa: !duoc() }, hai = D.don.length > 1;
    if (!hai) { const v = donVi({ ...chung, loai: D.don[0], cx: 190, cy: 118, ma: 'a', t, beta, mo: D.don[0] === 'g' ? 1 : 2, och3: d === 'met' }); return svg(400, 226, D.ten + (t > 0.5 ? ' đã mở vòng' : ' dạng vòng'), v.s, 'mh-vong'); }
    const p = d === 'mal', a = donVi({ ...chung, loai: 'g', cx: 118, cy: 108, ma: 'a', mo: p ? 0 : 1, bo: [1] }), c = donVi({ ...chung, loai: p ? 'g' : 'f', cx: 390, cy: 108, ma: 'b', t: p ? t : 0, beta, mo: p ? 1 : 2, bo: p ? [4] : [], lat: !p, xong: xong });
    const x1 = a.P[1][0], x2 = (p ? c.P[4] : c.P[2])[0], y1 = a.P[1][1], y2 = (p ? c.P[4] : c.P[2])[1], y = 168, mm = xong ? LAM : '#334155', xm = (x1 + x2) / 2;
    return svg(p ? 566 : 530, p ? 236 : 262, D.ten, `<path d="M${x1} ${y1 + 11}V${y}H${x2}V${y2 + 11}" fill="none" stroke="${mm}" stroke-width="3" stroke-linejoin="round"/><circle cx="${xm}" cy="${y}" r="12" fill="#fff"/>${chu(xm, y + 6, 'O', 'mh-nhom', 'middle', xong ? LAM : DO)}${chu(xm, y + 56, p ? 'liên kết α-1,4-glycoside' : 'liên kết α-1,2-glycoside', '', 'middle', xong ? LAM : '')}${a.s}${c.s}${p ? '' : chu(118, 252, 'đơn vị glucose', 'hm-nho') + chu(400, 252, 'đơn vị fructose', 'hm-nho')}`, 'mh-vong mh-vong2');
  }
  function than() {
    const D = DUONG[d], mo = duoc();
    if (b === 0) return `<p><b>Bấm vào carbon mà vòng có thể mở ra.</b> Carbon đó gắn cùng lúc với nguyên tử O của vòng và một nhóm OH.</p><div class="mp-hang">${nut('c', '0', 'Không có carbon nào như vậy', false, xong ? 'disabled' : '')}</div>${xong ? kq(true, D.vi) + `<div class="mp-hang">${nut('b', 1, 'Bước tiếp theo')}</div>` : loi ? kq(false, loi) : ''}`;
    if (b === 1) return mo ? (t === 0 ? `<p>Liên kết giữa C${d === 'fru' ? 2 : 1} và O của vòng (màu cam) sắp đứt. Nguyên tử H của nhóm OH chuyển sang O này.</p><div class="mp-hang">${nut('mo', 1, 'Mở vòng')}</div>` : t < 1 ? '<p>Liên kết đang đứt, nguyên tử H đang chuyển sang O của vòng.</p>' : `<p>O của vòng cũ thành nhóm OH ở C5. C${d === 'fru' ? 2 : 1} bây giờ nối đôi với O. Mở vòng không thêm, không bớt nguyên tử nào nên công thức phân tử không đổi.</p><p>Phản ứng này đi được cả hai chiều. Khi đóng lại, nhóm OH mới có thể nằm dưới hoặc trên vòng.</p><div class="mp-hang">${nut('dg', 'a', 'Đóng thành dạng α')}${nut('dg', 'b', 'Đóng thành dạng β')}${nut('b', 2, 'Bước tiếp theo')}</div>`) + (t === 0 && loi ? `<p>${loi}</p>` : '') : `<p>${D.vi}</p><p>${d === 'sac' ? 'Màu xanh là liên kết glycoside nối C1 của glucose với C2 của fructose.' : 'Muốn có lại nhóm OH ở C1 phải thuỷ phân trong acid để cắt nhóm OCH₃.'} Vòng không mở nên không có nhóm chức mới.</p><div class="mp-hang">${nut('b', 3, 'Sang bước thuốc thử')}</div>`;
    if (b === 2) { const dap = D.nhom === 'CHO' ? 'CHO' : 'C=O (ketone)'; return `${cauHoi(`Nhóm chức mới hiện ra ở C${d === 'fru' ? 2 : 1} là`, ds, ds.indexOf(dap), chon, dap === 'CHO' ? 'C1 ở đầu mạch, nối đôi với O và còn một H nên là nhóm CHO (aldehyde).' : 'C2 ở giữa mạch, hai bên đều là carbon nên là nhóm C=O của ketone.')}${chon === null ? '' : `<div class="mp-hang">${nut('b', 3, 'Bước tiếp theo')}</div>`}`; }
    const hang = (k, ten, dung) => `<div class="mh-tt"><span>${ten}</span><div class="mp-hang">${[['1', 'Có phản ứng'], ['0', 'Không phản ứng']].map(([v, c]) => `<button type="button" class="mp-nut${tl[k] === undefined ? '' : (v === '1') === dung ? ' mp-dung' : tl[k] === v ? ' mp-sai' : ''}" data-k="${k}" data-v="${v}" ${tl[k] === undefined ? '' : 'disabled'}>${c}</button>`).join('')}</div></div>`;
    return `<p><b>${D.ten} có phản ứng với hai thuốc thử này không?</b></p>${hang('tol', 'Thuốc thử Tollens', D.tol)}${hang('br', 'Nước bromine', D.brom)}${tl.tol !== undefined && tl.br !== undefined ? kq((tl.tol === '1') === D.tol && (tl.br === '1') === D.brom, D.chot) : ''}`;
  }
  function ve() {
    const cu = document.activeElement, giu = cu && el.contains(cu) && cu.dataset.k ? [cu.dataset.k, cu.dataset.v] : null, mach = b >= 2 && duoc();
    el.innerHTML = `<div class="mp"><div class="mp-hang">${Object.keys(DUONG).map(k => nut('d', k, DUONG[k].ten, k === d)).join('')}</div>
<ol class="mh-buoc">${BUOC_MV.map((x, i) => `<li class="${i === b ? 'mh-nay' : i < b ? 'mh-qua' : ''}"${i === b ? ' aria-current="step"' : ''}><button type="button" data-k="b" data-v="${i}" ${i < b ? '' : 'disabled'}>${i + 1}. ${x}</button></li>`).join('')}</ol>
<div class="mp-cot2"><section class="mp-o">${mach && DUONG[d].don.length === 1 ? `<div class="mh-doi">${hinh()}<figure>${svg(200, 200, 'Công thức mạch hở', machHo(d === 'fru' ? 'fru' : 'glu', 100, 22, chon !== null || b === 3) + chu(100, 194, 'viết theo mạch thẳng', 'hm-nho'))}</figure></div>` : hinh()}<p class="mp-nho">Số trong vòng tròn là số thứ tự carbon. Cạnh vẽ đậm ở phía gần người nhìn. Nguyên tử H gắn với carbon trong vòng không vẽ.</p></section><section class="mp-o ht-cot">${than()}</section></div></div>`;
    if (giu) { const x = el.querySelector(`[data-k="${giu[0]}"][data-v="${giu[1]}"]:not([disabled])`) || el.querySelector('.ht-cot button:not([disabled])'); if (x) x.focus({ preventScroll: true }); }
  }
  function chay(den, xongRoi) { const dau = t, t0 = performance.now(), lau = it() ? 1 : 1500; const buoc = n => { const p = Math.min(1, (n - t0) / lau); t = dau + (den - dau) * (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p)); if (p === 1) { t = den; if (xongRoi) xongRoi(); } ve(); if (p < 1) raf = requestAnimationFrame(buoc); }; cancelAnimationFrame(raf); raf = requestAnimationFrame(buoc); }
  const bo = nghe(el, (k, v) => {
    if (k === 'd') { d = v; moi(); }
    if (k === 'c' && !xong) { if (DUONG[d].dung.includes(v)) { xong = true; loi = ''; sai = []; } else { if (v === '0') loi = 'Có một carbon như vậy. Tìm carbon nằm cạnh O của vòng rồi xem nó còn nhóm OH không.'; else { if (!sai.includes(v)) sai.push(v); loi = lyDo(v); } } }
    if (k === 'b') { cancelAnimationFrame(raf); b = +v; loi = ''; if (duoc()) t = b >= 2 ? 1 : 0; }
    if (k === 'mo' && t === 0) { chay(1); return; }
    if (k === 'dg' && t === 1) { beta = v === 'b'; chay(0, () => { loi = beta ? 'Vừa đóng thành dạng β: nhóm OH ở C' + (d === 'fru' ? 2 : 1) + ' nằm phía trên vòng.' : 'Vừa đóng thành dạng α: nhóm OH ở C' + (d === 'fru' ? 2 : 1) + ' nằm phía dưới vòng.'; }); return; }
    if (k === 'tl') chon = +v; if (k === 'tol' || k === 'br') tl[k] = v; ve();
  });
  moi(); ve(); return () => { cancelAnimationFrame(raf); bo(); el.innerHTML = ''; };
}
const XL = ['Dung dịch xanh lam', '#3b82f6', '', false], BAC = ['Có lớp bạc sáng', '#dbe4ee', '', false, true], DOG = ['Kết tủa đỏ gạch', '#cfe0ee', '#b4431f', false];
export const TT_CARB = {
  iot: ['Dung dịch iodine', { tb: ['Màu xanh tím', '#312e81', '', false], '*': ['Không đổi màu', '#ead7b0', '', false] }],
  cu: ['Cu(OH)₂, nhiệt độ thường', { oh: XL, '*': ['Kết tủa xanh không tan', '#e3eef8', '#60a5fa', false] }],
  cut: ['Cu(OH)₂ trong NaOH, đun nóng', { cho: DOG, oh: ['Không có kết tủa đỏ gạch', '#5b9bf0', '', false], '*': ['Không có kết tủa đỏ gạch', '#e3eef8', '#3f3f46', false] }],
  ag: ['Thuốc thử Tollens, đun nhẹ', { cho: BAC, '*': ['Không hiện tượng', '#eef4fa', '', false] }],
  br: ['Nước bromine', { ald: ['Mất màu nước bromine', '#f8fafc', '', false], '*': ['Vẫn màu vàng cam', '#f59e0b', '', false] }],
};
export const CH_CARB = { glu: ['Glucose', ['ald', 'cho', 'oh']], fru: ['Fructose', ['cho', 'oh']], sac: ['Saccharose', ['oh']], mal: ['Maltose', ['ald', 'cho', 'oh']], tb: ['Hồ tinh bột', ['tb']], gly: ['Glycerol', ['oh']], eth: ['Ethanol', []] };
const cungDK = (o, k) => o[k];
export const ganLoCarb = ganLo([{ ten: 'Bộ 1', chat: ['glu', 'fru', 'sac', 'tb'], tt: ['iot', 'cu', 'cut', 'ag', 'br'] }, { ten: 'Bộ 2', chat: ['mal', 'sac', 'tb', 'eth'], tt: ['iot', 'cu', 'cut', 'ag', 'br'] }, { ten: 'Bộ 3', chat: ['glu', 'gly', 'eth', 'tb'], tt: ['iot', 'cu', 'cut', 'ag', 'br'] }], CH_CARB, TT_CARB);

export const POLY = {
  amylose: { ten: 'Amylose', don: 'α', lk: ['α-1,4'], vi: 'Amylose: các đơn vị α-glucose nối nhau bằng liên kết α-1,4-glycoside. Mạch không nhánh, xoắn lại như lò xo.' },
  amylopectin: { ten: 'Amylopectin', don: 'α', lk: ['α-1,4', 'α-1,6'], vi: 'Amylopectin: mạch chính nối α-1,4-glycoside, chỗ rẽ nhánh nối α-1,6-glycoside.' },
  cellulose: { ten: 'Cellulose', don: 'β', lk: ['β-1,4'], vi: 'Cellulose: các đơn vị β-glucose nối nhau bằng liên kết β-1,4-glycoside. Mạch thẳng, nằm song song, giữa các mạch có liên kết hydrogen (nét đứt đỏ) nên sợi bền.' },
};
const lucGiac = (x, y, r, g, f, v) => `<path d="M${[0, 60, 120, 180, 240, 300].map(a => (x + r * Math.cos((a + g) * Math.PI / 180)).toFixed(1) + ' ' + (y + r * 0.82 * Math.sin((a + g) * Math.PI / 180)).toFixed(1)).join('L')}Z" fill="${f}" stroke="${v}" stroke-width="1.600"/>`;
function hinhPoly(k, iot) {
  const W = 600, f = iot ? '#c7d2fe' : '#fde9c8', v = iot ? '#3730a3' : '#b45309';
  if (k === 'cellulose') { let s = ''; for (let h = 0; h < 3; h++) { const y = 46 + h * 62, dx = h % 2 ? 26 : 0; for (let i = 0; i < 10; i++) { const x = 34 + dx + i * 56; if (x > W - 26) break; if (i) s += `<path d="M${x - 38} ${y + (i % 2 ? -5 : 5)}L${x - 18} ${y + (i % 2 ? 5 : -5)}" stroke="${LAM}" stroke-width="2.600"/>`; s += lucGiac(x, y, 19, 0, '#dcfce7', '#15803d'); if (h < 2) s += `<path d="M${x + 4} ${y + 18}V${y + 44}" stroke="${DO}" stroke-width="2.600" stroke-dasharray="5 4"/>`; } } return svg(W, 206, 'Ba mạch cellulose song song', s, 'mh-rong'); }
  if (k === 'amylose') { let s = '', p = []; for (let i = 0; i < 30; i++) { const t = i * 60 * Math.PI / 180; p.push([46 + i * 17.500, 100 + 52 * Math.cos(t), Math.sin(t)]); } const d = p.map((q, i) => i ? [`<path d="M${p[i - 1][0]} ${p[i - 1][1]}L${q[0]} ${q[1]}" stroke="${LAM}" stroke-width="2.600"/>`, Math.min(q[2], p[i - 1][2]) - 0.01] : ['', -2]).concat(p.map(q => [lucGiac(q[0], q[1], 13 + 2 * q[2], 0, f, v), q[2]])).sort((a, b) => a[1] - b[1]); s = d.map(x => x[0]).join(''); if (iot) s += Array.from({ length: 13 }, (_, i) => `<circle cx="${70 + i * 38}" cy="100" r="8" fill="#6d28d9" opacity=".85"/>`).join(''); return svg(W, 200, 'Mạch amylose xoắn', s, 'mh-rong'); }
  const M = [[[40, 110], 13, 0]], N = [[4, -1, 5], [8, 1, 5], [6, -1, 3]]; let s = ''; const nut_ = [], day = [];
  for (let i = 0; i < 14; i++) nut_.push([36 + i * 40, 124]); for (let i = 1; i < 14; i++) day.push([nut_[i - 1], nut_[i], LAM]);
  [[3, -1, 5], [7, 1, 4], [10, -1, 4]].forEach(([g, u, n]) => { let t = nut_[g]; for (let j = 0; j < n; j++) { const q = [t[0] + (j ? 38 : 12), 124 + u * (j ? 58 : 58)]; day.push([t, q, j ? LAM : CAM]); nut_.push(q); t = q; } });
  s = day.map(([a, b, c]) => `<path d="M${a}L${b}" stroke="${c}" stroke-width="${c === CAM ? 4 : 2.600}"/>`).join('') + nut_.map(q => lucGiac(q[0], q[1], 14, 0, f, v)).join('');
  return svg(W, 206, 'Mạch amylopectin phân nhánh', s + chu(20, 20, 'màu cam: liên kết ở chỗ rẽ nhánh', 'hm-nho', 'start', CAM), 'mh-rong');
}
export function ganNoiMach(el) {
  let k = 'amylose', don = '', lk = [], ket = null, iot = 0;
  const xoa = () => { don = ''; lk = []; ket = null; iot = 0; };
  function ve() {
    const P = POLY[k], tb = k !== 'cellulose';
    el.innerHTML = `<div class="mp"><div class="mp-hang">${Object.keys(POLY).map(x => nut('p', x, 'Dựng ' + POLY[x].ten.toLowerCase(), x === k)).join('')}</div>
<section class="mp-o ht-cot"><div class="mp-nhan">Đơn vị</div><div class="mp-hang">${nut('d', 'α', 'α-glucose', don === 'α')}${nut('d', 'β', 'β-glucose', don === 'β')}</div><div class="mp-nhan">Liên kết glycoside (chọn đủ các loại có trong phân tử)</div><div class="mp-hang">${['α-1,4', 'α-1,6', 'β-1,4', 'α-1,2'].map(x => nut('l', x, x, lk.includes(x))).join('')}${nut('noi', '', 'Nối mạch', false, don && lk.length ? '' : 'disabled')}</div></section>
${ket === null ? '' : ket ? `<section class="mp-o">${hinhPoly(k, iot === 1 || iot === 3)}<p>${P.vi}</p><div class="mp-hang">${iot === 0 ? nut('i', 1, 'Nhỏ dung dịch iodine') : tb ? iot === 1 ? nut('i', 2, 'Đun nóng') : iot === 2 ? nut('i', 3, 'Để nguội') : nut('i', 0, 'Làm lại') : nut('i', 0, 'Làm lại')}</div>${iot ? `<p>${tb ? ['', 'Iodine chui vào trong vòng xoắn, có màu xanh tím.', 'Mạch duỗi ra, iodine thoát ra ngoài, màu biến mất.', 'Mạch xoắn lại, màu xanh tím trở lại.'][iot] : 'Mạch thẳng không giữ được iodine nên không có màu xanh tím.'}</p>` : ''}</section>${kq(true, 'Đúng loại đơn vị và liên kết.')}` : kq(false, don !== P.don ? 'Xem lại loại đơn vị glucose.' : 'Đơn vị đã đúng. Xem lại loại liên kết: ' + (lk.length > P.lk.length ? 'đang thừa.' : 'chưa khớp.'))}</div>`;
  }
  const bo = nghe(el, (a, v) => { if (a === 'p') { k = v; xoa(); } if (a === 'd') { don = v; ket = null; } if (a === 'l') { lk = lk.includes(v) ? lk.filter(x => x !== v) : [...lk, v]; ket = null; } if (a === 'noi') { const P = POLY[k]; iot = 0; ket = don === P.don && lk.slice().sort().join() === P.lk.slice().sort().join(); } if (a === 'i') iot = +v; ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 5. AMINO ACID, PEPTIDE ============ */
// pKa: [cooh], [nh3+]
export const AA = {
  Gly: { ten: 'Glycine', M: 75, a: [2.34], b: [9.6], R: 'H', nhanh: 'H', mau: '#0f766e' }, Ala: { ten: 'Alanine', M: 89, a: [2.34], b: [9.69], R: 'CH₃', mau: '#1d4ed8' }, Val: { ten: 'Valine', M: 117, a: [2.32], b: [9.62], R: 'CH(CH₃)₂', mau: '#7e22ce' },
  Lys: { ten: 'Lysine', M: 146, a: [2.18], b: [8.95, 10.53], R: '[CH₂]₄NH₂', mau: '#b45309' }, Glu: { ten: 'Glutamic acid', M: 147, a: [2.19, 4.25], b: [9.67], R: '[CH₂]₂COOH', mau: '#be123c' },
};
export function dienTich(k, pH) { const x = AA[k]; return x.b.reduce((s, p) => s + 1 / (1 + 10 ** (pH - p)), 0) - x.a.reduce((s, p) => s + 1 / (1 + 10 ** (p - pH)), 0); }
export const huong = (k, pH) => { const q = dienTich(k, pH); return Math.abs(q) < 0.12 ? 0 : q > 0 ? 1 : -1; }; // 1: ve cuc am
export function dangAA(k, pH) { // cong thuc dang chu yeu
  const x = AA[k], c = p => pH > p, n = p => pH < p, dau = n(x.b[0]) ? '⁺H₃N' : 'H₂N', cuoi = c(x.a[0]) ? 'COO⁻' : 'COOH';
  const R = k === 'Lys' ? '[CH₂]₄' + (n(x.b[1]) ? 'NH₃⁺' : 'NH₂') : k === 'Glu' ? '[CH₂]₂' + (c(x.a[1]) ? 'COO⁻' : 'COOH') : x.R;
  return k === 'Gly' ? `${dau}–CH₂–${cuoi}` : `${dau}–CH(${R})–${cuoi}`;
}
export function ganDienDi(el) {
  let pH = 6, chon = {}, chay = false; const DS = ['Gly', 'Ala', 'Lys', 'Glu'], CU = [['1', 'Cực âm (−)'], ['0', 'Đứng yên'], ['-1', 'Cực dương (+)']];
  function ve() {
    const du = DS.every(k => chon[k] !== undefined), dung = DS.filter(k => +chon[k] === huong(k, pH)).length, W = 560;
    const vet = DS.map((k, i) => { const q = Math.max(-1.6, Math.min(1.6, dienTich(k, pH))), h = huong(k, pH), x = chay ? 280 - (h ? q * 130 : 0) : 280, y = 62 + i * 30; return `<ellipse cx="280" cy="${y}" rx="13" ry="9" fill="${AA[k].mau}" class="mh-vet" style="transform:translateX(${(x - 280).toFixed(0)}px)"/>${chu(280, y + 4, k, 'mh-trang mh-vet').replace('style="', 'style="').replace('<text', `<text style="transform:translateX(${(x - 280).toFixed(0)}px)"`)}`; }).join('');
    el.innerHTML = `<div class="mp"><div class="mp-hang"><b>pH của dung dịch đệm: ${so(pH, 0)}</b>${[1, 3, 6, 9, 13].map(x => nut('p', x, x, x === pH)).join('')}</div>
<section class="mp-o">${svg(W, 200, 'Băng giấy điện di', `<rect x="8" y="30" width="60" height="150" rx="6" fill="#dbeafe" stroke="#526277" stroke-width="2"/><rect x="${W - 68}" y="30" width="60" height="150" rx="6" fill="#dbeafe" stroke="#526277" stroke-width="2"/><rect x="50" y="44" width="${W - 100}" height="124" rx="4" fill="#fffdf5" stroke="#94a3b8"/><path d="M280 44V168" stroke="#cbd5e1" stroke-dasharray="4 4"/><rect x="24" y="14" width="12" height="60" rx="2" fill="#475569"/><rect x="${W - 36}" y="14" width="12" height="60" rx="2" fill="#475569"/>${chu(46, 24, '−', 'hm-von')}${chu(W - 46, 24, '+', 'hm-von')}${vet}${chu(120, 194, 'cực âm', 'hm-nho')}${chu(W - 120, 194, 'cực dương', 'hm-nho')}`, 'mh-rong')}</section>
<div class="mp-cuon"><table class="mp-bang mh-dd"><thead><tr><th>Amino acid</th><th>Đi về đâu?</th>${chay ? '<th>Dạng chủ yếu ở pH này</th>' : ''}</tr></thead><tbody>${DS.map(k => `<tr><th>${AA[k].ten}</th><td><div class="mp-hang">${CU.map(([v, t]) => `<button type="button" class="mp-nut${chon[k] === v ? (chay ? (+v === huong(k, pH) ? ' mp-dung' : ' mp-sai') : ' mp-chon') : ''}" data-k="c" data-v="${k}|${v}" ${chay ? 'disabled' : ''}>${t}</button>`).join('')}</div></td>${chay ? `<td>${veDong(dangAA(k, pH))}</td>` : ''}</tr>`).join('')}</tbody></table></div>
<div class="mp-hang">${chay ? nut('lai', '', 'Thử lại với pH khác', true) : nut('chay', '', 'Nối nguồn điện', true, du ? '' : 'disabled')}</div>
${chay ? kq(dung === 4, `Đoán đúng ${dung}/4. Mang điện dương thì đi về cực âm, mang điện âm thì đi về cực dương, tổng điện tích bằng 0 thì đứng yên.`) : ''}</div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'p') { pH = +v; chon = {}; chay = false; } if (k === 'c') { const [a, b] = v.split('|'); chon[a] = b; } if (k === 'lai') { chay = false; chon = {}; const L = [1, 3, 6, 9, 13]; pH = L[(L.indexOf(pH) + 1) % 5]; } if (k === 'chay') { chay = true; } ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}
export const GIAI_TT = [
  { tp: ['Ala', 'Ala', 'Gly', 'Val'], dau: 'Ala', manh: ['Gly-Ala', 'Ala-Gly', 'Ala-Val'], dap: 'Ala-Gly-Ala-Val' },
  { tp: ['Ala', 'Glu', 'Gly', 'Gly', 'Val'], manh: ['Glu-Gly', 'Ala-Val', 'Gly-Ala', 'Val-Glu'], dap: 'Gly-Ala-Val-Glu-Gly' },
  { tp: ['Ala', 'Gly', 'Gly', 'Lys', 'Val'], manh: ['Lys-Ala', 'Val-Gly', 'Gly-Lys-Ala', 'Ala-Gly'], dap: 'Val-Gly-Lys-Ala-Gly' },
];
export function ganPeptide(el) {
  let c = ['Gly', 'Ala', 'Gly'], cat = [], bai = -1, ket = '';
  function ve() {
    const n = c.length, M = c.reduce((s, k) => s + AA[k].M, 0) - 18 * Math.max(0, n - 1), B = GIAI_TT[bai], na = c.reduce((s, k) => s + AA[k].a.length, 0);
    const doan = []; let t = []; c.forEach((k, i) => { t.push(k); if (cat.includes(i) || i === n - 1) { doan.push(t); t = []; } });
    el.innerHTML = `<div class="mp"><div class="mp-hang">${nut('bai', -1, 'Ghép tự do', bai < 0)}${GIAI_TT.map((_, i) => nut('bai', i, 'Tìm trình tự ' + (i + 1), bai === i)).join('')}</div>
${B ? `<div class="mp-hoi"><b>Peptide X gồm ${Object.entries(B.tp.reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {})).map(([k, v]) => v + ' ' + k).join(', ')}.</b> ${B.dau ? `Đơn vị đầu N là ${B.dau}. ` : ''}Thuỷ phân không hoàn toàn thu được: ${B.manh.join(', ')}. Ghép lại trình tự của X.</div>` : ''}
<div class="mp-hang">${Object.keys(AA).map(k => nut('them', k, `+ ${k}`, false, n >= 6 ? 'disabled' : '')).join('')}${nut('bot', '', 'Bỏ đơn vị cuối', false, n ? '' : 'disabled')}${nut('xoa', '', 'Xoá hết', false, n ? '' : 'disabled')}</div>
<section class="mp-o mh-chuoi">${n ? c.map((k, i) => `<div class="mh-dv" style="--c:${AA[k].mau}"><b>${k}</b><span>${veDong((i ? '–NH' : 'H₂N') + '–CH' + (k === 'Gly' ? '₂' : '') + '–' + (i === n - 1 ? 'COOH' : 'CO–'))}</span>${k === 'Gly' ? '' : `<small>${veDong(AA[k].R)}</small>`}</div>${i < n - 1 ? `<button type="button" class="mh-lk${cat.includes(i) ? ' mh-cat' : ''}" data-k="cat" data-v="${i}" aria-label="${cat.includes(i) ? 'Nối lại' : 'Cắt'} liên kết peptide giữa ${k} và ${c[i + 1]}">${cat.includes(i) ? 'nối lại' : 'cắt'}</button>` : ''}`).join('') : '<p class="mp-nho">Bấm các nút ở trên để thêm amino acid, từ đầu N sang đầu C.</p>'}</section>
${B ? `<div class="mp-hang">${nut('kt', '', 'Kiểm tra trình tự', true, n === B.tp.length ? '' : 'disabled')}</div>${ket}` : n > 1 ? `<table class="mp-bang"><tbody><tr><th>Kí hiệu</th><td>${c.join('-')}</td></tr><tr><th>Số liên kết peptide</th><td>${n - 1}</td></tr><tr><th>Phân tử khối</th><td>${c.map(k => AA[k].M).join(' + ')} − 18 × ${n - 1} = <b>${M}</b></td></tr><tr><th>Phản ứng màu biuret</th><td>${n > 2 ? 'Có, dung dịch màu tím' : 'Không, vì chỉ có một liên kết peptide'}</td></tr><tr><th>NaOH để thuỷ phân 1 mol</th><td>${na} mol</td></tr>${cat.length ? `<tr><th>Sau khi cắt</th><td>${doan.map(x => x.join('-')).join(' và ')}, cần ${cat.length} phân tử H<sub>2</sub>O</td></tr>` : ''}</tbody></table>` : ''}</div>`;
  }
  const bo = nghe(el, (k, v) => {
    ket = ''; if (k === 'bai') { bai = +v; c = bai < 0 ? ['Gly', 'Ala', 'Gly'] : []; cat = []; } if (k === 'them') { c.push(v); cat = []; } if (k === 'bot') { c.pop(); cat = []; } if (k === 'xoa') { c = []; cat = []; }
    if (k === 'cat') cat = cat.includes(+v) ? cat.filter(x => x !== +v) : [...cat, +v];
    if (k === 'kt') { const B = GIAI_TT[bai], s = c.join('-'); ket = s === B.dap ? kq(true, `X là ${B.dap}. Các đoạn chồng lên nhau ở đơn vị chung.`) : c.slice().sort().join() !== B.tp.slice().sort().join() ? kq(false, 'Số lượng từng amino acid chưa khớp với đề.') : kq(false, `Mạch này không cắt ra được ${B.manh.filter(m => !s.includes(m)).join(', ') || 'đúng đơn vị đầu N'}.`); }
    ve();
  });
  ve(); return () => { bo(); el.innerHTML = ''; };
}
export const CH_N = { mea: ['Dung dịch methylamine', ['base', 'kk']], ani: ['Aniline và nước', ['ani']], gly: ['Dung dịch glycine', ['aa']], glu: ['Dung dịch glutamic acid', ['acid', 'aa']], lys: ['Dung dịch lysine', ['base', 'aa']], pro: ['Lòng trắng trứng', ['pro']], glc: ['Dung dịch glucose', ['oh']], gag: ['Dung dịch Gly-Ala-Gly', ['tri', 'aa']], ga: ['Dung dịch Gly-Ala', ['di', 'aa']] };
export const TT_N = {
  quy: ['Quỳ tím', { base: ['Quỳ tím hoá xanh', '#93c5fd', '', false], acid: ['Quỳ tím hoá đỏ', '#fda4af', '', false], '*': ['Không đổi màu quỳ tím', '#d8cdec', '', false] }],
  br: ['Nước bromine', { ani: ['Kết tủa trắng', '#fdf2d5', '#ffffff', false], oh: ['Mất màu nước bromine', '#f8fafc', '', false], pro: ['Vẫn màu vàng cam', '#f59e0b', '', false], '*': ['Vẫn màu vàng cam', '#f59e0b', '', false] }],
  cu: ['Cu(OH)₂ trong NaOH', { pro: ['Dung dịch màu tím', '#a855f7', '', false], tri: ['Dung dịch màu tím', '#a855f7', '', false], oh: ['Dung dịch xanh lam', '#3b82f6', '', false], aa: ['Dung dịch xanh lam', '#60a5fa', '', false], di: ['Dung dịch xanh lam', '#60a5fa', '', false], kk: ['Dung dịch xanh lam', '#60a5fa', '', false], '*': ['Kết tủa xanh không tan', '#e3eef8', '#60a5fa', false] }],
  hno3: ['HNO₃ đặc', { pro: ['Chất rắn màu vàng', '#fef3c7', '#eab308', false], '*': ['Không có chất rắn màu vàng', '#eef4fa', '', false] }],
};
export const ganLoN = ganLo([{ ten: 'Bộ 1', chat: ['mea', 'ani', 'gly', 'pro'], tt: ['quy', 'br', 'cu', 'hno3'] }, { ten: 'Bộ 2', chat: ['gly', 'glu', 'lys', 'pro'], tt: ['quy', 'br', 'cu', 'hno3'] }, { ten: 'Bộ 3', chat: ['ga', 'gag', 'glc', 'ani'], tt: ['quy', 'br', 'cu', 'hno3'] }], CH_N, TT_N);

/* ============ 6. POLYMER ============ */
// [ten, monomer (mang), loai h = trung hop / n = trung ngung, mat xich, sai, sai, polymer, M mat xich, so H2O moi mat xich, ghi chu]
export const MONOMER = [
  ['Ethylene', ['CH₂=CH₂'], 'h', '–CH₂–CH₂–', ['–CH₂=CH₂–', '–CH₂–'], 'polyethylene (PE)', 28, 0, 'Túi nylon, màng bọc, chai lọ.'],
  ['Vinyl chloride', ['CH₂=CHCl'], 'h', '–CH₂–CHCl–', ['–CH₂–CH₂Cl–', '–CH=CCl–'], 'poly(vinyl chloride) (PVC)', 62.5, 0, 'Ống nước, vỏ dây điện, áo mưa.'],
  ['Styrene', ['CH₂=CH–C₆H₅'], 'h', '–CH₂–CH(C₆H₅)–', ['–CH₂–CH–C₆H₅–', '–CH(C₆H₅)–'], 'polystyrene (PS)', 104, 0, 'Hộp xốp, vỏ đồ điện tử.'],
  ['Methyl methacrylate', ['CH₂=C(CH₃)COOCH₃'], 'h', '–CH₂–C(CH₃)(COOCH₃)–', ['–CH₂–CH(COOCH₃)–', '–CH₂–C(CH₃)COOCH₂–'], 'poly(methyl methacrylate) (PMMA)', 100, 0, 'Thuỷ tinh hữu cơ, kính máy bay.'],
  ['Acrylonitrile', ['CH₂=CH–CN'], 'h', '–CH₂–CH(CN)–', ['–CH₂–CH–C=N–', '–CH₂–CH(NC)–'], 'polyacrylonitrile (PAN)', 53, 0, 'Tơ nitron, đan áo len.'],
  ['Buta-1,3-diene', ['CH₂=CH–CH=CH₂'], 'h', '–CH₂–CH=CH–CH₂–', ['–CH₂–CH₂–CH₂–CH₂–', '–CH=CH–CH=CH–'], 'polybuta-1,3-diene (cao su buna)', 54, 0, 'Lốp xe, đế giày.'],
  ['Isoprene', ['CH₂=C(CH₃)–CH=CH₂'], 'h', '–CH₂–C(CH₃)=CH–CH₂–', ['–CH₂–CH(CH₃)–CH₂–CH₂–', '–CH=C(CH₃)–CH=CH–'], 'polyisoprene (cao su isoprene)', 68, 0, 'Cao su thiên nhiên có cùng mắt xích này, dạng cis.'],
  ['ε-aminocaproic acid', ['H₂N–[CH₂]₅–COOH'], 'n', '–HN–[CH₂]₅–CO–', ['–HN–[CH₂]₅–COO–', '–H₂N–[CH₂]₅–COOH–'], 'nylon-6 (capron)', 113, 1, 'Dây dù, lưới đánh cá.'],
  ['Hexamethylenediamine và adipic acid', ['H₂N–[CH₂]₆–NH₂', 'HOOC–[CH₂]₄–COOH'], 'n', '–HN–[CH₂]₆–NH–CO–[CH₂]₄–CO–', ['–HN–[CH₂]₆–NH₂–OOC–[CH₂]₄–CO–', '–HN–[CH₂]₄–NH–CO–[CH₂]₆–CO–'], 'nylon-6,6', 226, 2, 'Vải may mặc, bít tất.'],
  ['Ethylene glycol và terephthalic acid', ['HO–CH₂–CH₂–OH', 'HOOC–C₆H₄–COOH'], 'n', '–O–CH₂–CH₂–O–CO–C₆H₄–CO–', ['–CH₂–CH₂–O–CO–C₆H₄–CO–', '–O–CH₂–CH₂–OOC–C₆H₄–COOH–'], 'poly(ethylene terephthalate) (PET)', 192, 2, 'Chai nước, tơ lapsan.'],
];
export function ganNoiMono(el) {
  let i = 0, loai = null, ds, chon, n = 1;
  const chuan = () => { loai = null; chon = null; n = 1; ds = tron([MONOMER[i][3], ...MONOMER[i][4]]); };
  const hai = () => MONOMER[i][1].length === 2;
  function chuoi() {
    const D = MONOMER[i], C = ['#1d4ed8', '#c2410c'], x = (t, j, moi) => `<span class="mh-mx${moi ? ' mh-hien' : ''}" style="--c:${C[j]}">${veDong(t)}</span>`;
    if (!hai()) { const t = D[3].replace(/^–|–$/g, ''); return Array.from({ length: n }, (_, k) => x(t, 0, k === n - 1 && n > 1)).join('<i>–</i>'); }
    const [a, b] = i === 8 ? ['HN–[CH₂]₆–NH', 'CO–[CH₂]₄–CO'] : ['O–CH₂–CH₂–O', 'CO–C₆H₄–CO']; return Array.from({ length: n }, (_, k) => x(a, 0, k === n - 1 && n > 1) + '<i>–</i>' + x(b, 1, k === n - 1 && n > 1)).join('<i>–</i>');
  }
  function ve() {
    const D = MONOMER[i], xong = loai !== null && chon !== null, nuoc = D[7] ? D[7] * n - 1 : 0;
    el.innerHTML = `<div class="mp"><div class="mp-hang">${MONOMER.map((x, j) => nut('i', j, x[0], j === i)).join('')}</div><section class="mp-o mp-giua"><p class="mp-nho">Monomer</p><div class="dh-to">${D[1].map((m, j) => mau(['#1d4ed8', '#c2410c'][j], veDong(m))).join(' và ')}</div></section>
<div class="mp-cot2"><div>${cauHoi('Phản ứng tạo polymer là', ['Trùng hợp', 'Trùng ngưng'], D[2] === 'h' ? 0 : 1, loai, D[2] === 'h' ? 'Monomer có liên kết đôi C=C, không tách ra phân tử nhỏ.' : 'Hai loại nhóm chức phản ứng với nhau và tách ra H₂O.', 'loai')}</div><div>${cauHoi('Mắt xích của polymer là', ds, ds.indexOf(D[3]), chon, D[2] === 'h' ? (D[1][0].split('=').length > 2 ? 'Liên kết đôi mới nằm ở giữa mắt xích.' : 'Liên kết π mở ra, mỗi carbon nối thêm về một phía.') : 'Bỏ OH của nhóm COOH và H của nhóm NH₂ hoặc OH, phần còn lại nối với nhau.')}</div></div>
${xong ? `<section class="mp-o"><div class="mp-tt">${D[5]} <span>một mắt xích: ${so(D[6], 1)}</span></div><div class="mh-day">${n > 0 ? '<i>…–</i>' : ''}${chuoi()}<i>–…</i></div><div class="mp-hang">${nut('n', 1, 'Nối thêm', true, n >= 5 ? 'disabled' : '')}${nut('n', -1, 'Bớt đi', false, n <= 1 ? 'disabled' : '')}<span>${n} mắt xích, khối lượng ${so(n * D[6], 1)}${D[7] ? `, đã tách ${nuoc} phân tử H<sub>2</sub>O` : ', không tách ra chất nào'}</span></div><p class="mp-nho">Ứng dụng: ${D[8]}</p></section>` : ''}</div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'i') { i = +v; chuan(); } if (k === 'loai') loai = +v; if (k === 'tl') chon = +v; if (k === 'n') n += +v; ve(); });
  chuan(); ve(); return () => { bo(); el.innerHTML = ''; };
}
export function ganLuuHoa(el) {
  let s = 0, tt = 0, chon = null; // tt: 0 chua keo, 1 dang keo, 2 da tha
  const LOAI = [['Cao su sống (0% S)', 0], ['Lưu hoá 2 – 3% S', 6], ['Lưu hoá khoảng 30% S', 26]];
  const DS = ['Trở về như cũ', 'Dài ra, không trở về hết', 'Gần như không kéo dài được'], DAP = [1, 0, 2];
  function hinh() {
    const k = s === 2 ? 1.05 : 1.5, keo = tt === 1 ? k : tt === 2 && s === 0 ? 1.32 : 1, bd = tt === 1 && s < 2 ? 5 : tt === 2 && s === 0 ? 9 : 15, x0 = 90, L = 250 * keo, Y = [44, 76, 108, 140, 172], f = (t, h) => Y[h] + bd * Math.sin(t * 6.28 * 5 + h * 1.7), lech = h => tt && s === 0 ? (h % 2 ? 26 : -4) : 0;
    let g = `<rect x="${x0 - 30}" y="20" width="24" height="176" rx="4" fill="#64748b"/><rect x="${x0 + L + 6 + (s === 0 && tt ? 24 : 0)}" y="20" width="24" height="176" rx="4" fill="#64748b"/>`;
    Y.forEach((_, h) => { g += `<path d="M${Array.from({ length: 81 }, (_, i) => (x0 + lech(h) + L * i / 80).toFixed(1) + ' ' + f(i / 80, h).toFixed(1)).join('L')}" fill="none" stroke="${['#1d4ed8', '#0f766e', '#7e22ce', '#b45309', '#334155'][h]}" stroke-width="4" stroke-linecap="round"/>`; });
    for (let i = 0; i < LOAI[s][1]; i++) { const h = i % 4, t = ((i * 0.618 + 0.1) % 1) * 0.94 + 0.03, x = x0 + L * t, a = f(t, h), b = f(t, h + 1); g += `<path d="M${x.toFixed(1)} ${a.toFixed(1)}L${x.toFixed(1)} ${b.toFixed(1)}" stroke="#ca8a04" stroke-width="3"/><circle cx="${x.toFixed(1)}" cy="${((a + b) / 2 - 4).toFixed(1)}" r="4.500" fill="#facc15" stroke="#854d0e"/><circle cx="${x.toFixed(1)}" cy="${((a + b) / 2 + 5).toFixed(1)}" r="4.500" fill="#facc15" stroke="#854d0e"/>`; }
    return svg(540, 216, 'Các mạch cao su', g, 'mh-rong');
  }
  function ve() {
    el.innerHTML = `<div class="mp"><div class="mp-hang">${LOAI.map((x, i) => nut('s', i, x[0], i === s)).join('')}</div><section class="mp-o">${hinh()}<div class="mp-chuthich"><span><i style="background:#1d4ed8"></i>mạch polyisoprene</span><span><i style="background:#facc15;height:10px;width:10px;border-radius:50%"></i>cầu nối –S–S–</span></div></section>
${cauHoi('Kéo miếng cao su rồi thả tay, nó sẽ thế nào?', DS, DAP[s], chon, ['Các mạch trượt lên nhau vì không có gì giữ lại, thả ra không về hết.', 'Cầu disulfide giữ các mạch với nhau. Mạch chỉ duỗi ra khi kéo, thả ra thì co lại.', 'Quá nhiều cầu nối, các mạch không duỗi được. Vật liệu cứng (ebonite).'][s])}
<div class="mp-hang">${nut('k', '1', 'Kéo', tt === 1, chon === null ? 'disabled' : '')}${nut('k', '2', 'Thả tay', tt === 2, tt ? '' : 'disabled')}</div></div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 's') { s = +v; tt = 0; chon = null; } if (k === 'tl') chon = +v; if (k === 'k') tt = +v; ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}
export const ganXepPolymer = ganXepNhom([
  { ten: 'Nguồn gốc tơ', hoi: 'Tơ này thuộc nhóm nào?', nhom: ['Tự nhiên', 'Bán tổng hợp', 'Tổng hợp'], the: [['Bông', 0, 'Bông là cellulose có sẵn trong quả bông.'], ['Tơ tằm', 0, 'Tơ tằm là protein do con tằm nhả ra.'], ['Len lông cừu', 0, 'Len là protein (keratin).'], ['Tơ visco', 1, 'Làm từ cellulose đã xử lí hoá học.'], ['Tơ cellulose acetate', 1, 'Ester hoá cellulose bằng acetic anhydride.'], ['Tơ nylon-6,6', 2, 'Trùng ngưng hexamethylenediamine với adipic acid.'], ['Tơ capron', 2, 'Trùng ngưng ε-aminocaproic acid hoặc trùng hợp caprolactam.'], ['Tơ nitron', 2, 'Trùng hợp acrylonitrile.'], ['Tơ lapsan', 2, 'Polyester từ terephthalic acid và ethylene glycol.']] },
  { ten: 'Cách điều chế', hoi: 'Polymer này tạo ra bằng phản ứng nào?', nhom: ['Trùng hợp', 'Trùng ngưng'], the: [['PE', 0, 'Từ ethylene.'], ['PVC', 0, 'Từ vinyl chloride.'], ['PMMA', 0, 'Từ methyl methacrylate.'], ['Tơ nitron', 0, 'Từ acrylonitrile, có liên kết C=C.'], ['Cao su buna-S', 0, 'Đồng trùng hợp buta-1,3-diene với styrene.'], ['PET', 1, 'Từ terephthalic acid và ethylene glycol, tách nước.'], ['Nylon-6,6', 1, 'Từ diamine và diacid, tách nước.'], ['Poly(phenol formaldehyde)', 1, 'Từ phenol và formaldehyde, tách nước.']] },
  { ten: 'Loại vật liệu', hoi: 'Polymer này chủ yếu dùng làm gì?', nhom: ['Chất dẻo', 'Tơ', 'Cao su'], the: [['Polystyrene', 0, 'Hộp xốp, vỏ thiết bị.'], ['Poly(vinyl chloride)', 0, 'Ống nước, vỏ dây điện.'], ['Polypropylene', 0, 'Hộp đựng thức ăn, bao bì.'], ['Poly(phenol formaldehyde)', 0, 'Vỏ ổ điện, tay cầm nồi.'], ['Nylon-6,6', 1, 'Dệt vải, bít tất, dây dù.'], ['Polyacrylonitrile', 1, 'Đan áo len, vải bạt.'], ['Polychloroprene', 2, 'Cao su chịu dầu.'], ['Poly(butadiene–acrylonitrile)', 2, 'Cao su buna-N, găng tay, gioăng chịu dầu.'], ['Polyisoprene', 2, 'Lốp xe, đệm.']] },
]);
