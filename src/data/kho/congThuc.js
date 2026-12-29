// Dung cong thuc tinh toan va phuong trinh hoa hoc thanh HTML. Khong can thu vien.
// Cu phap: {tu//mau} phan so; _x _{..} chi so duoi; ^x ^{..} chi so tren; "chu" chu thuong; -> <-> mui ten, them ["dk"] la dieu kien.
import { tachNT, veNT, chuNT } from './kiHieuNT.js';
const DUOI = { '₊': '+', '₋': '−', 'ₙ': 'n', 'ₓ': 'x', 'ᵧ': 'y', 'ₘ': 'm', 'ₖ': 'k' }, TREN = { '¹': '1', '²': '2', '³': '3', '⁺': '+', '⁻': '−', 'ⁿ': 'n', 'ᵃ': 'a', 'ᵇ': 'b', 'ˣ': 'x', 'ʸ': 'y' };
'₀₁₂₃₄₅₆₇₈₉'.split('').forEach((c, i) => { DUOI[c] = String(i); });
'⁰¹²³⁴⁵⁶⁷⁸⁹'.split('').forEach((c, i) => { TREN[c] = String(i); });
const thoat = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const TOKEN = /"([^"]*)"|(<->|->)(?:\["([^"]*)"\])?|([₀-₉₊₋ₙₓᵧₘₖ]+)|([⁰¹²³⁴-⁹⁺⁻ⁿᵃᵇˣʸ]+)|([ΔΣ])|(\p{L}\p{M}*)(?![\p{L}₀-₉₊₋ₙₓᵧₘₖ])|([\p{L}\p{M}]+)|(\s+)|(.)/uy;

function nhom(s, i) { // tra ve vi tri dau } khop voi { o vi tri i
  let d = 0;
  for (let j = i; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}' && !--d) return j; }
  return s.length;
}
export function phanTich(s) {
  const ra = [];
  let i = 0;
  const lay = () => { // mot don vi sau _ hoac ^
    if (s[i] === '{') { const j = nhom(s, i), x = phanTich(s.slice(i + 1, j)); i = j + 1; return x; }
    const m = /^\d+|^[\s\S]/u.exec(s.slice(i)); i += m[0].length; return phanTich(m[0]);
  };
  while (i < s.length) {
    const c = s[i];
    if (c === '_' || c === '^') { i++; ra.push({ k: c === '_' ? 'duoi' : 'tren', con: lay() }); continue; }
    if (c === '{') {
      const j = nhom(s, i), t = s.slice(i + 1, j);
      let d = 0, p = -1;
      for (let q = 0; q < t.length - 1; q++) { if (t[q] === '{') d++; else if (t[q] === '}') d--; else if (!d && t[q] === '/' && t[q + 1] === '/') { p = q; break; } }
      if (p < 0) ra.push(...phanTich(t)); else ra.push({ k: 'ps', tu: phanTich(t.slice(0, p)), mau: phanTich(t.slice(p + 2)) });
      i = j + 1; continue;
    }
    TOKEN.lastIndex = i;
    const m = TOKEN.exec(s); i = TOKEN.lastIndex;
    if (m[1] !== undefined) ra.push({ k: 'chu', t: m[1] });
    else if (m[2]) ra.push({ k: 'mt', hai: m[2] === '<->', dk: m[3] || '' });
    else if (m[4]) ra.push({ k: 'duoi', con: [{ k: 'chu', t: [...m[4]].map(x => DUOI[x]).join('') }] });
    else if (m[5]) ra.push({ k: 'tren', con: [{ k: 'chu', t: [...m[5]].map(x => TREN[x]).join('') }] });
    else if (m[7]) ra.push({ k: 'bien', t: m[7] });
    else if (m[9]) ra.push({ k: 'chu', t: ' ' });
    else ra.push({ k: 'chu', t: m[0] });
  }
  return ra;
}
const ve = (a, hoa) => a.map(x => {
  if (x.k === 'chu') return thoat(x.t);
  if (x.k === 'bien') return hoa ? thoat(x.t) : '<i>' + thoat(x.t) + '</i>';
  if (x.k === 'duoi') return '<sub>' + ve(x.con, true) + '</sub>';
  if (x.k === 'tren') return '<sup>' + ve(x.con, hoa) + '</sup>';
  if (x.k === 'ps') return '<span class="ct-ps"><span>' + ve(x.tu, hoa) + '</span><span>' + ve(x.mau, hoa) + '</span></span>';
  return '<span class="ct-mt' + (x.hai ? ' ct-hai' : '') + '"><small>' + (x.dk ? ve(phanTich(x.dk), true) : '&nbsp;') + '</small><b></b></span>';
}).join('');
// Cong thuc toan (hoa = false) hoac phuong trinh hoa hoc (hoa = true)
export const veCongThuc = (s, hoa = false) => ve(phanTich(s), hoa);
const veChuDoan = t => thoat(t)
  .replace(/(?<![A-Za-z0-9_])([A-Za-zΔ])_([A-Za-z0-9]+)/g, '$1<sub>$2</sub>')
  .replace(/[₀-₉₊₋ₙₓᵧₘₖ]+/g, m => '<sub>' + [...m].map(c => DUOI[c]).join('') + '</sub>')
  .replace(/[⁰¹²³⁴-⁹⁺⁻ⁿᵃᵇˣʸ]+/g, m => '<sup>' + [...m].map(c => TREN[c]).join('') + '</sup>');
// Dong chu thuong co xen cong thuc giua hai dau $; chi so ₂, ³ trong chu tu thanh sub, sup; ki hieu nguyen tu qua tachNT/veNT
export const veDong = s => String(s).split('$').map((x, i) => i % 2
  ? '<span class="ct-trong">' + veCongThuc(x.trim()) + '</span>'
  : tachNT(x).map(m => typeof m === 'string' ? veChuDoan(m) : veNT(m)).join('')
).join('');
// Ban chu thuong, dung cho o tim kiem va aria-label
const chu = a => a.map(x => x.k === 'ps' ? boc(x.tu) + ' : ' + boc(x.mau) : x.k === 'mt' ? (x.hai ? '⇌' : '→') : x.con ? chu(x.con) : x.t).join('');
const boc = a => { const t = chu(a).trim(); return / /.test(t) ? '(' + t + ')' : t; };
export const chuThuong = s => chuNT(s).split('$').map((x, i) => i % 2 ? chu(phanTich(x)) : x).join('').replace(/"/g, '').replace(/\s+/g, ' ').trim();
export const chuCongThuc = c => c.kieu === 'b' ? c.ct.map(h => chuThuong(h[0]) + ': ' + chuThuong(h[1])).join('; ') : c.kieu === 'c' ? c.ct.map(chuThuong).join('; ') : c.ct.concat(c.doi || []).map(x => chu(phanTich(chuNT(x)))).join('; ');
// Ruot cua mot the cong thuc. kieu: t = tinh toan, p = phuong trinh hoa hoc, b = bang, c = quy tac bang chu
export function veThe(c) {
  const chinh = c.kieu === 'b'
    ? '<table class="ct-bang"><tbody>' + c.ct.map(h => '<tr><th scope="row">' + veDong(h[0]) + '</th><td>' + veDong(h[1]) + '</td></tr>').join('') + '</tbody></table>'
    : '<div class="ct-chinh ct-' + c.kieu + '">' + c.ct.map(x => '<div' + (c.kieu === 'c' ? '>' + veDong(x) : ' role="math" aria-label="' + thoat(chu(phanTich(chuNT(x)))) + '">' + veCongThuc(x, c.kieu === 'p')) + '</div>').join('') + '</div>';
  const doi = c.doi && c.doi.length ? '<div class="ct-doi"><span>' + (c.nhan || 'Suy ra') + '</span>' + c.doi.map(x => '<div role="math" aria-label="' + thoat(chu(phanTich(chuNT(x)))) + '">' + veCongThuc(x) + '</div>').join('') + '</div>' : '';
  const dv = c.dv && c.dv.length ? '<table class="ct-dv"><thead><tr><th scope="col">Kí hiệu</th><th scope="col">Ý nghĩa</th><th scope="col">Đơn vị</th></tr></thead><tbody>' + c.dv.map(h => '<tr><th scope="row">' + veCongThuc(h[0]) + '</th><td>' + veDong(h[1]) + '</td><td>' + (veDong(h[2]) || 'không có') + '</td></tr>').join('') + '</tbody></table>' : '';
  return '<h4 class="ct-ten">' + veDong(c.ten) + '</h4>' + chinh + doi + dv + (c.gc ? '<p class="ct-gc">' + veDong(c.gc) + '</p>' : '');
}