// Doc ten, so sanh va liet ke dong phan hop chat huu co lop 11. Khong can thu vien, khong dung DOM.
// Phan tu: { a: [nguyen to hoac nhom], b: [[i, j, bac]] }. H duoc tinh ngam. Vong benzene: 6 C noi bac 1,5.
export const HOA_TRI = { C: 4, O: 2, Cl: 1, Br: 1, F: 1, I: 1, NO2: 1, CN: 1 };
const HAL = { F: 'fluoro', Cl: 'chloro', Br: 'bromo', I: 'iodo', NO2: 'nitro' }, HALIDE = { F: 'fluoride', Cl: 'chloride', Br: 'bromide', I: 'iodide' };
const GOC = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'], BOI = ['', '', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa'];
const ke = m => { const k = m.a.map(() => []); m.b.forEach(([i, j, o]) => { k[i].push([j, o]); k[j].push([i, o]); }); return k; };
export const soH = (m, i, k = ke(m)) => HOA_TRI[m.a[i]] - k[i].reduce((s, x) => s + x[1], 0);
const chay = m => { const k = ke(m), d = new Set([0]), h = [0]; while (h.length) k[h.pop()].forEach(([j]) => { if (!d.has(j)) { d.add(j); h.push(j); } }); return d.size; };
export const hopLe = m => m.a.length > 0 && chay(m) === m.a.length && m.a.every((x, i) => soH(m, i) >= 0);

// SMILES rut gon: C O F I Cl Br [NO2] [CN], = #, ngoac, c1ccccc1
export function doc(s) {
  const m = { a: [], b: [] }, ng = []; let t = -1, o = 1, vong = -1;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '(') ng.push(t); else if (c === ')') t = ng.pop(); else if (c === '=') o = 2; else if (c === '#') o = 3;
    else if (c === '1') { if (vong < 0) vong = t; else { m.b.push([vong, t, 1.5]); vong = -1; } }
    else {
      let x = c, thom = false;
      if (c === '[') { x = s.slice(i + 1, s.indexOf(']', i)); i += x.length + 1; } else if (s.slice(i, i + 2) === 'Cl' || s.slice(i, i + 2) === 'Br') { x = s.slice(i, i + 2); i++; } else if (c === 'c') { x = 'C'; thom = true; }
      m.a.push(x); const n = m.a.length - 1; if (thom) (m.r = m.r || []).push(n);
      if (t >= 0) m.b.push([t, n, thom && m.r.includes(t) ? 1.5 : o]); t = n; o = 1;
    }
  }
  delete m.r; return m;
}
export const vongThom = m => { const s = new Set(); m.b.forEach(([i, j, o]) => { if (o === 1.5) { s.add(i); s.add(j); } }); return s; };
const thuTuVong = m => { const k = ke(m), v = [...vongThom(m)]; if (!v.length) return []; const r = [v[0]]; while (r.length < 6) r.push(k[r[r.length - 1]].find(([j, o]) => o === 1.5 && !r.includes(j))[0]); return r; };
const chuoi = (m, k, i, cha) => m.a[i] + (k[i].some(x => x[1] === 1.5) ? '*' : '') + '(' + k[i].filter(([j, o]) => j !== cha && o !== 1.5).map(([j, o]) => o + chuoi(m, k, j, i)).sort().join(',') + ')';
// Hai phan tu trung nhau khi va chi khi co cung khoa (khong xet cis, trans)
export function khoaPT(m) {
  const k = ke(m), v = thuTuVong(m);
  if (v.length) { const n = v.map(i => chuoi(m, k, i, -1)); let min = null; for (let s = 0; s < 6; s++) for (const d of [1, -1]) { const x = n.map((_, i) => n[(s + d * i + 12) % 6]).join('|'); if (min === null || x < min) min = x; } return 'V' + min; }
  return m.a.map((_, i) => chuoi(m, k, i, -1)).sort()[0];
}
export function congThucPT(m) { const d = {}; let h = 0; const k = ke(m); m.a.forEach((x, i) => { h += soH(m, i, k); if (x === 'NO2') { d.N = (d.N || 0) + 1; d.O = (d.O || 0) + 2; } else if (x === 'CN') { d.C = (d.C || 0) + 1; d.N = (d.N || 0) + 1; } else d[x] = (d[x] || 0) + 1; }); d.H = h; return ['C', 'H', 'Br', 'Cl', 'F', 'I', 'N', 'O'].filter(x => d[x]).map(x => x + (d[x] > 1 ? [...String(d[x])].map(y => '₀₁₂₃₄₅₆₇₈₉'[y]).join('') : '')).join(''); }
// So lien ket doi co dong phan hinh hoc
export function hinhHoc(m) { const k = ke(m); return m.b.filter(([i, j, o]) => o === 2 && m.a[i] === 'C' && m.a[j] === 'C' && [[i, j], [j, i]].every(([x, y]) => { const n = k[x].filter(([z]) => z !== y).map(([z]) => chuoi(m, k, z, x)); while (n.length < 2) n.push('H'); return n[0] !== n[1]; })).length; }
export const bacC = (m, i) => ke(m)[i].filter(([j]) => m.a[j] === 'C').length;

// ---------- doc ten
const soSanh = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i] === undefined) return -1; if (b[i] === undefined) return 1; if (a[i] !== b[i]) return a[i] < b[i] ? -1 : 1; } return 0; };
const chuCai = t => t.replace(/^(tert-|sec-|\()/, '');
const NHANH = { 'C(1C*())': 'benzyl', 'C(1Cl())': '(chloromethyl)', 'C(1Br())': '(bromomethyl)', 'C()': 'methyl', 'C(1C())': 'ethyl', 'C(1C(1C()))': 'propyl', 'C(1C(),1C())': 'isopropyl', 'C(1C(1C(1C())))': 'butyl', 'C(1C(1C(),1C()))': 'isobutyl', 'C(1C(),1C(1C()))': 'sec-butyl', 'C(1C(),1C(),1C())': 'tert-butyl', 'C(2C())': 'vinyl', 'C(1C(2C()))': 'allyl', 'C(1C(1C(1C(1C()))))': 'pentyl', 'C(1C(1C(1C(),1C())))': 'isopentyl', 'C(1C(1C(),1C(),1C()))': 'neopentyl' };
export const nhomC = (m, k, i) => { // nhom chinh tai carbon i
  if (m.a[i] !== 'C') return ''; const O2 = k[i].filter(([j, o]) => o === 2 && m.a[j] === 'O').length, O1 = k[i].filter(([j, o]) => o === 1 && m.a[j] === 'O' && k[j].length === 1).length;
  if (O2 && O1) return 'acid'; if (O2) return k[i].filter(([j]) => m.a[j] === 'C').length <= 1 && k[i].length <= 2 ? 'al' : 'on'; return O1 ? 'ol' : '';
};
const HANG = ['acid', 'al', 'on', 'ol'];
function tenNhanh(m, k, i, cha) { if (HAL[m.a[i]]) return HAL[m.a[i]]; if (m.a[i] === 'O') return k[i].length === 1 ? 'hydroxy' : null; const v = vongThom(m); if (v.has(i)) return thuTuVong(m).every(x => k[x].length === (x === i ? 3 : 2)) ? 'phenyl' : null; return NHANH[chuoi(m, k, i, cha)] || null; }
const gop = nh => { const d = {}; nh.forEach(([v, t]) => (d[t] = d[t] || []).push(v)); return Object.keys(d).sort((a, b) => chuCai(a) < chuCai(b) ? -1 : 1).map(t => [d[t].sort((a, b) => a - b), t]); };
const noiNhanh = (g, boSo) => g.map(([v, t]) => (boSo ? '' : v.join(',') + '-') + BOI[v.length] + t).join('-').replace(/-(?=\D)(?<=^[a-z]*-)/, boSo ? '' : '-');

// Tra ve { ten, mach: [chi so carbon theo thu tu danh so], nhanh, nhom, viTri, moi: [cac mach chinh chap nhan duoc] } hoac null neu ngoai chuong trinh
export function datTen(m) {
  if (!hopLe(m)) return null; const k = ke(m), v = vongThom(m), C = m.a.map((x, i) => i).filter(i => m.a[i] === 'C' && !v.has(i));
  if (m.a.includes('CN')) return null;
  const oNoi = m.a.map((x, i) => i).filter(i => m.a[i] === 'O' && k[i].length === 2);
  if (oNoi.length) return tenO(m, k, oNoi);
  const nhom = C.map(i => nhomC(m, k, i)), chinh = HANG.find(h => nhom.includes(h));
  if (v.size && !(chinh && C.some(i => nhomC(m, k, i) === chinh && !k[i].some(([j]) => v.has(j)) || nhomC(m, k, i) === chinh && ['ol', 'on'].includes(chinh)))) return tenVong(m, k, v);
  if (v.size && [...v].some(i => k[i].some(([j]) => m.a[j] === 'O'))) return null;
  // mach ho
  const mach = []; const di = (d, p) => { const n = k[d].filter(([j]) => C.includes(j) && !p.includes(j)); mach.push(p); n.forEach(([j]) => di(j, [...p, j])); }; C.forEach(i => di(i, [i]));
  let best = null; const cung = [];
  for (const p of mach) {
    const bac = p.slice(1).map((x, i) => k[p[i]].find(([j]) => j === x)[1]), ng = p.map((x, i) => nhomC(m, k, x) === chinh && chinh ? i + 1 : 0).filter(Boolean), bo = bac.map((o, i) => o > 1 ? i + 1 : 0).filter(Boolean);
    const soNhom = ng.reduce((s, x) => s + (chinh === 'ol' ? k[p[x - 1]].filter(([j, o]) => m.a[j] === 'O' && o === 1).length : 1), 0), vtNhom = ng.flatMap(x => Array(chinh === 'ol' ? k[p[x - 1]].filter(([j]) => m.a[j] === 'O').length : 1).fill(x));
    const nh = []; let loi = false;
    p.forEach((x, i) => k[x].forEach(([j, o]) => { if (p.includes(j)) return; if (m.a[j] === 'O' && nhomC(m, k, x) === chinh) return; if (m.a[j] === 'O' && o === 2) { nh.push([i + 1, 'oxo']); return; } const t = tenNhanh(m, k, j, x); if (!t) loi = true; nh.push([i + 1, t || '~']); }));
    const g = gop(nh), diem = [-soNhom, -bo.length, -p.length, -nh.length], so = [vtNhom, bo, bo.filter(x => bac[x - 1] === 2), nh.map(x => x[0]).sort((a, b) => a - b), g.flatMap(x => x[0])];
    const X = { p, bac, ng: vtNhom, bo, nh, g, diem, so, loi };
    const c = best ? soSanh(diem, best.diem) : -1; if (c < 0) cung.length = 0; if (c <= 0) cung.push(X);
    if (c < 0 || (c === 0 && so.reduce((r, x, i) => r || soSanh(x, best.so[i]), 0) < 0)) best = X;
  }
  if (!best || best.loi || best.p.length > 10) return null;
  const n = best.p.length, { g, bo, bac, ng } = best, tongNh = best.nh.length, chiMe2 = tongNh === 1 && best.nh[0][1] === 'methyl' && best.nh[0][0] === 2;
  const doi = bo.filter(x => bac[x - 1] === 2), ba = bo.filter(x => bac[x - 1] === 3), boVt = n === 2 || (n === 3 && bo.length === 1 && (!tongNh || chiMe2) && chinh !== 'ol');
  const hau = { acid: 'oic acid', al: 'al', on: 'one', ol: 'ol' }[chinh] || '', sn = ng.length;
  let than = GOC[n];
  if (!bo.length) than += 'an'; else { const kh = (vt, t) => vt.length ? (boVt ? '' : '-' + vt.join(',') + '-') + BOI[vt.length] + t : ''; if (doi.length > 1 || (!doi.length && ba.length > 1)) than += 'a'; than += kh(doi, 'en') + (doi.length && ba.length ? kh(ba, 'yn') : kh(ba, 'yn')); }
  let ten; const vtHau = chinh === 'acid' || chinh === 'al' || n === 1 || (chinh === 'on' && n === 3 && !tongNh) || (chinh === 'on' && n === 4 && !tongNh && !bo.length) || (chinh === 'ol' && n === 2 && sn === 1 && !tongNh) ? '' : '-' + ng.join(',') + '-';
  if (!hau) ten = than + 'e'; else { const h = BOI[sn] + hau; ten = than + (sn > 1 ? 'e' : '') + (vtHau || '') + h; }
  const boSo = n === 1 || (n === 2 && tongNh === 1 && !hau);
  const tn = g.map(([vt, t]) => (boSo ? '' : vt.join(',') + '-') + BOI[vt.length] + t).join(boSo ? '' : '-');
  return { ten: tn + ten, mach: best.p, nhanh: g, nhom: chinh || '', viTri: ng, boi: bo, moi: cung.filter(x => !x.loi).map(x => x.p), manh: { nhanh: tn, than, hau: hau ? vtHau + BOI[sn] + hau : 'e' } };
}
function tenVong(m, k, v) {
  const r = thuTuVong(m), nh = r.map(i => k[i].filter(([j]) => !v.has(j)).map(([j]) => { const g = m.a[j] === 'O' ? 'phenol' : m.a[j] === 'C' && nhomC(m, k, j) === 'acid' ? 'benzoic acid' : m.a[j] === 'C' && nhomC(m, k, j) === 'al' ? 'benzaldehyde' : ''; return g || tenNhanh(m, k, j, i); })[0]);
  if (nh.some(x => x === null)) return null; const goc = ['benzoic acid', 'benzaldehyde', 'phenol'].find(x => nh.includes(x)); let best = null;
  const dem = nh.filter(x => x && x === goc).length; if (dem > 1 && goc !== 'phenol') return null;
  for (let s = 0; s < 6; s++) for (const d of [1, -1]) {
    const x = r.map((_, i) => (s + d * i + 12) % 6), n = x.map(i => nh[i]), P = n.map((t, i) => t === goc && goc ? i + 1 : 0).filter(Boolean); if (goc && P[0] !== 1) continue;
    const kh = n.map((t, i) => t && t !== goc ? [i + 1, t === 'phenol' ? 'hydroxy' : t] : 0).filter(Boolean), g = gop(kh), so = [P, kh.map(y => y[0]), g.flatMap(y => y[0])];
    if (!best || so.reduce((c, y, i) => c || soSanh(y, best.so[i]), 0) < 0) best = { so, g, P, mach: x.map(i => r[i]), n: kh.length };
  }
  const boSo = !goc && best.n === 1, sau = dem > 1 ? 'benzene-' + best.P.join(',') + '-' + BOI[dem] + 'ol' : goc || 'benzene', tn = best.g.map(([vt, t]) => (boSo ? '' : vt.join(',') + '-') + BOI[vt.length] + t).join('-');
  return { ten: tn + sau, mach: best.mach, nhanh: best.g, nhom: goc || '', viTri: best.P, boi: [], moi: [], vong: true, manh: { nhanh: tn, than: sau, hau: '' } };
}
function tenO(m, k, O) { // ether va ester don gian
  if (O.length !== 1) return null; const [x, y] = k[O[0]].map(z => z[0]), co = i => k[i].some(([j, o]) => o === 2 && m.a[j] === 'O');
  if (co(x) && co(y)) return null; const A = co(x) ? x : co(y) ? y : -1;
  if (A < 0) { const t = [x, y].map(i => tenNhanh(m, k, i, O[0])); if (t.some(z => !z)) return null; t.sort((a, b) => chuCai(a) < chuCai(b) ? -1 : 1); return { ten: (t[0] === t[1] ? 'di' + (t[0].includes('-') ? '-' : '') + t[0] : t.join(' ')) + ' ether', mach: [], moi: [], nhom: 'ether', nhanh: [], viTri: [], boi: [], manh: {} }; }
  const R = tenNhanh(m, k, A === x ? y : x, O[0]), a = { a: m.a.slice(), b: m.b.filter(([p, q]) => !((p === O[0] || q === O[0]) && p !== A && q !== A)) }, g = tach(a, A), t = g && datTen(g);
  return R && t ? { ten: R + ' ' + t.ten.replace(/ic acid$/, 'ate'), mach: [], moi: [], nhom: 'ester', nhanh: [], viTri: [], boi: [], manh: {} } : null;
}
export function tach(m, i) { const k = ke(m), d = [i]; for (let q = 0; q < d.length; q++) k[d[q]].forEach(([j]) => { if (!d.includes(j)) d.push(j); }); return { a: d.map(x => m.a[x]), b: m.b.filter(([x, y]) => d.includes(x) && d.includes(y)).map(([x, y, o]) => [d.indexOf(x), d.indexOf(y), o]) }; }

// Ten thuong va ten goc - chuc phai nho: [SMILES, ten thuong, ten goc - chuc]
export const TEN_THUONG = [
  ['C=C', 'ethylene', ''], ['C=CC', 'propylene', ''], ['C#C', 'acetylene', ''], ['CC(C)CC', 'isopentane', ''], ['CC(C)C', 'isobutane', ''], ['CC(C)(C)C', 'neopentane', ''], ['C=CC(C)=C', 'isoprene', ''],
  ['Cc1ccccc1', 'toluene', ''], ['Cc1c(C)cccc1', 'o-xylene', ''], ['Cc1cc(C)ccc1', 'm-xylene', ''], ['Cc1ccc(C)cc1', 'p-xylene', ''], ['C=Cc1ccccc1', 'styrene', ''], ['CC(C)c1ccccc1', 'cumene', ''],
  ['ClC(Cl)Cl', 'chloroform', ''], ['BrC(Br)Br', 'bromoform', ''], ['IC(I)I', 'iodoform', ''], ['ClC(Cl)(Cl)Cl', 'carbon tetrachloride', ''], ['CCl', '', 'methyl chloride'], ['CCCl', '', 'ethyl chloride'], ['CCBr', '', 'ethyl bromide'], ['C=CCl', '', 'vinyl chloride'], ['C=CCCl', '', 'allyl chloride'], ['ClCc1ccccc1', '', 'benzyl chloride'], ['Clc1ccccc1', '', 'phenyl chloride'], ['CC(C)Cl', '', 'isopropyl chloride'], ['CC(C)(C)Cl', '', 'tert-butyl chloride'],
  ['CO', '', 'methyl alcohol'], ['CCO', '', 'ethyl alcohol'], ['CCCO', '', 'propyl alcohol'], ['CC(O)C', '', 'isopropyl alcohol'], ['CCCCO', '', 'butyl alcohol'], ['CC(C)CO', '', 'isobutyl alcohol'], ['CCC(O)C', '', 'sec-butyl alcohol'], ['CC(C)(C)O', '', 'tert-butyl alcohol'], ['C=CCO', '', 'allyl alcohol'], ['OCc1ccccc1', '', 'benzyl alcohol'], ['OCCO', 'ethylene glycol', ''], ['OCC(O)CO', 'glycerol', ''],
  ['Oc1c(C)cccc1', 'o-cresol', ''], ['Oc1cc(C)ccc1', 'm-cresol', ''], ['Oc1ccc(C)cc1', 'p-cresol', ''], ['Oc1c(O)cccc1', 'catechol', ''], ['Oc1cc(O)ccc1', 'resorcinol', ''], ['Oc1ccc(O)cc1', 'hydroquinone', ''], ['Oc1c([NO2])cc([NO2])cc1[NO2]', 'picric acid', ''],
  ['C=O', 'formaldehyde (formic aldehyde)', ''], ['CC=O', 'acetaldehyde (acetic aldehyde)', ''], ['CCC=O', 'propionaldehyde', ''], ['CCCC=O', 'butyraldehyde', ''], ['CC(C)C=O', 'isobutyraldehyde', ''], ['CC(C)CC=O', 'isovaleraldehyde', ''], ['C=CC=O', 'acrolein', ''], ['O=Cc1ccccc1', 'benzaldehyde', ''], ['O=CC=Cc1ccccc1', 'cinnamaldehyde', ''],
  ['CC(=O)C', 'acetone', 'dimethyl ketone'], ['CCC(=O)C', '', 'ethyl methyl ketone'], ['CCCC(=O)C', '', 'methyl propyl ketone'], ['CCC(=O)CC', '', 'diethyl ketone'], ['CC(=O)C(C)C', '', 'isopropyl methyl ketone'], ['CC(=O)C=C', '', 'methyl vinyl ketone'], ['CC(=O)c1ccccc1', 'acetophenone', 'methyl phenyl ketone'],
  ['OC=O', 'formic acid', ''], ['CC(=O)O', 'acetic acid', ''], ['CCC(=O)O', 'propionic acid', ''], ['CCCC(=O)O', 'butyric acid', ''], ['CC(C)C(=O)O', 'isobutyric acid', ''], ['CCCCC(=O)O', 'valeric acid', ''], ['C=CC(=O)O', 'acrylic acid', ''], ['C=C(C)C(=O)O', 'methacrylic acid', ''], ['OC(=O)C(=O)O', 'oxalic acid', ''], ['OC(=O)CC(=O)O', 'malonic acid', ''], ['OC(=O)CCCCC(=O)O', 'adipic acid', ''], ['O=C(O)c1ccccc1', 'benzoic acid', ''],
];
const TT = {}; TEN_THUONG.forEach(([s, t, g]) => { TT[khoaPT(doc(s))] = [t, g]; });
export const tenThuong = m => TT[khoaPT(m)] || ['', ''];

// ---------- liet ke dong phan. loc: ham (m) => true, false. nguon: mang nguyen tu nang; bac: tong lien ket pi
export function lietKe(nguon, pi, loc = () => true, vong = false) {
  const dau = vong ? { a: Array(6).fill('C'), b: [0, 1, 2, 3, 4, 5].map(i => [i, (i + 1) % 6, 1.5]) } : { a: ['C'], b: [] }, con = nguon.slice(); for (let i = 0; i < (vong ? 6 : 1); i++) con.splice(con.indexOf('C'), 1);
  let lop = [dau]; con.sort((a, b) => (a === 'C' ? 0 : a === 'O' ? 1 : 2) - (b === 'C' ? 0 : b === 'O' ? 1 : 2));
  for (const x of con) { const s = new Map(); lop.forEach(m => m.a.forEach((y, i) => { if (HOA_TRI[y] < 2 || soH(m, i) < 1 || (y === 'O' && x !== 'C')) return; const n = { a: [...m.a, x], b: [...m.b, [i, m.a.length, 1]] }; s.set(khoaPT(n), n); })); lop = [...s.values()]; }
  // carbon co the noi sau O (ether, ester): them O roi moi noi C
  if (con.includes('O') && con.filter(x => x === 'C').length + (vong ? 1 : 0)) { const s = new Map(lop.map(m => [khoaPT(m), m])); const xep = [...con].sort((a, b) => (a === 'O' ? 0 : 1) - (b === 'O' ? 0 : 1)); for (const thu of hoanVi(xep)) { let L = [dau]; for (const x of thu) { const t = new Map(); L.forEach(m => m.a.forEach((y, i) => { if (HOA_TRI[y] < 2 || soH(m, i) < 1 || (y === 'O' && x !== 'C')) return; const n = { a: [...m.a, x], b: [...m.b, [i, m.a.length, 1]] }; t.set(khoaPT(n), n); })); L = [...t.values()]; } L.forEach(m => s.set(khoaPT(m), m)); } lop = [...s.values()]; }
  for (let q = 0; q < pi; q++) { const s = new Map(); lop.forEach(m => m.b.forEach(([i, j, o], z) => { if (o === 1.5 || o > 2 || soH(m, i) < 1 || soH(m, j) < 1) return; const n = { a: m.a, b: m.b.map((b, w) => w === z ? [i, j, o + 1] : b) }; s.set(khoaPT(n), n); })); lop = [...s.values()]; }
  return lop.filter(m => hopLe(m) && loc(m));
}
function hoanVi(a) { const r = new Map(), f = (p, c) => { if (!c.length) { r.set(p.join(), p); return; } [...new Set(c)].forEach(x => { const d = c.slice(); d.splice(d.indexOf(x), 1); f([...p, x], d); }); }; f([], a); return [...r.values()]; }
export const loaiNhom = m => { const k = ke(m), v = vongThom(m), s = new Set(); m.a.forEach((x, i) => { if (x === 'C') { const n = nhomC(m, k, i); if (n) { if (n === 'ol' && v.has(i)) s.add('phenol'); else s.add(n); } } if (x === 'O' && k[i].length === 2) s.add(k[i].some(([j]) => k[j].some(([y, o]) => o === 2 && m.a[y] === 'O')) ? 'ester' : 'ether'); if (HAL[x] && x !== 'NO2') s.add('hal'); }); m.b.forEach(([i, j, o]) => { if (m.a[i] === 'C' && m.a[j] === 'C') { if (o === 2) s.add('doi'); if (o === 3) s.add('ba'); } }); return s; };