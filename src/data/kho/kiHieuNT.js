// Ki hieu nguyen tu: so khoi A o tren, so hieu Z o duoi, thang cot, ben trai ki hieu nguyen to.
// Viet trong du lieu: ²³₁₁Na, hoac ⟦A|Z|X⟧ khi A, Z la chu.
const S = {}; '⁰¹²³⁴⁵⁶⁷⁸⁹'.split('').forEach((c, i) => { S[c] = i; }); '₀₁₂₃₄₅₆₇₈₉'.split('').forEach((c, i) => { S[c] = i; });
const so = t => [...t].map(c => S[c]).join('');
const MAU = /⟦([^|⟧]+)\|([^|⟧]+)\|([^|⟧]+)⟧|(?<![\p{L}0-9₀-₉)\]⁺⁻⁰¹²³⁴-⁹])([⁰¹²³⁴-⁹]+)([₀-₉]+)([A-Z][a-z]?)/gu;
const thoat = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Tach chuoi thanh mang gom doan chu (string) va ki hieu { a, z, x }
export function tachNT(s) {
  const ra = []; let i = 0;
  for (const m of String(s).matchAll(MAU)) { if (m.index > i) ra.push(s.slice(i, m.index)); ra.push(m[1] ? { a: m[1], z: m[2], x: m[3] } : { a: so(m[4]), z: so(m[5]), x: m[6] }); i = m.index + m[0].length; }
  if (i < String(s).length || !ra.length) ra.push(String(s).slice(i));
  return ra;
}
export const veNT = ({ a, z, x }) => { const n = t => /^\d+$/.test(t) ? thoat(t) : '<i>' + thoat(t) + '</i>'; return `<span class="nt" role="img" aria-label="${thoat(x)}, số khối ${thoat(a)}, số hiệu ${thoat(z)}"><span class="nt-so" aria-hidden="true"><span>${n(a)}</span><span>${n(z)}</span></span><span aria-hidden="true">${thoat(x)}</span></span>`; };
// Ban chu thuong cho o tim kiem, tieu de, aria-label
export const chuNT = s => String(s).replace(/⟦([^|⟧]+)\|([^|⟧]+)\|([^|⟧]+)⟧/g, 'kí hiệu nguyên tử $3, số khối $1, số hiệu $2');