// Mo phong hoa huu co lop 11: goi ten tung buoc, ve theo ten, tim dong phan, bang ten, doan san pham, nhiet do soi.
// Khong can thu vien. Moi ham gan...(el) dung noi dung vao el va tra ve ham huy.
import { doc, datTen, khoaPT, congThucPT, hinhHoc, tenThuong, lietKe, loaiNhom, soH, hopLe, vongThom, bacC, HOA_TRI, TEN_THUONG } from './hoaHuuCo.js';
const MACH = '#6D28D9', NHANH = '#C2410C', DUOI = '#15703A', MUC = '#0f172a';
const nut = (k, v, chu, chon, them = '') => `<button type="button" class="mp-nut${chon ? ' mp-chon' : ''}" data-k="${k}" data-v="${v}" aria-pressed="${!!chon}" ${them}>${chu}</button>`;
const kq = (dung, chu) => `<div class="mp-kq ${dung ? 'mp-dung' : 'mp-sai'}" role="status">${chu}</div>`;
const nghe = (el, ham) => { const f = e => { const b = e.target.closest('[data-k]'); if (b && el.contains(b) && !b.disabled) ham(b.dataset.k, b.dataset.v); }, p = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-k]')) { e.preventDefault(); ham(e.target.dataset.k, e.target.dataset.v); } if (e.key === 'Enter' && e.target.matches('[data-in]')) { const b = el.querySelector('[data-k="kt"]'); if (b) b.click(); } }; el.addEventListener('click', f); el.addEventListener('keydown', p); return () => { el.removeEventListener('click', f); el.removeEventListener('keydown', p); el.innerHTML = ''; }; };
const soNho = n => [...String(n)].map(x => '₀₁₂₃₄₅₆₇₈₉'[x]).join(''), Hn = h => h ? 'H' + (h > 1 ? soNho(h) : '') : '';
const ke = m => { const k = m.a.map(() => []); m.b.forEach(([i, j, o]) => { k[i].push([j, o]); k[j].push([i, o]); }); return k; };
const nhan = (m, i, k) => m.a[i] === 'NO2' ? 'NO₂' : m.a[i] + Hn(soH(m, i, k));
export const boTron = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Cong thuc cau tao thu gon dang chu
export function thuGon(m) {
  const k = ke(m), v = vongThom(m), d = datTen(m);
  const hal = x => /^(Cl|Br|F|I)(₂|₃)?$/.test(x); let p = d && d.mach.length && !v.size ? d.mach.slice() : [];
  const f = (i, cha) => { if (v.has(i)) return 'C₆H₅'; const c = k[i].filter(([j]) => j !== cha), O2 = c.some(([j, o]) => m.a[j] === 'O' && o === 2); let s = nhan(m, i, k), oh = c.filter(([j, o]) => m.a[j] === 'O' && o === 1 && k[j].length === 1).length;
    if (m.a[i] === 'C' && O2) { if (oh) { s = 'COOH'; oh = 0; } else s = soH(m, i, k) ? (soH(m, i, k) > 1 ? 'HCHO' : 'CHO') : 'CO'; }
    const con = c.filter(([j]) => !(m.a[j] === 'O' && k[j].length === 1)).map(([j, o]) => [f(j, i), o, p.includes(j) ? 1 : 0]).sort((a, b) => a[2] - b[2] || a[1] - b[1] || a[0].length - b[0].length);
    if (!con.length) return s + (oh === 1 ? '–OH' : '');
    const cuoi = hal(con[con.length - 1][0]) || (!p.includes(i) && con.length > 1 && con.every(x => x[0] === con[0][0])) ? null : con.pop(), dem = {}; con.forEach(x => { dem[x[0]] = (dem[x[0]] || 0) + 1; }); if (oh && cha < 0 && cuoi && !con.length) { s = 'HO–' + s; oh = 0; }
    const duoiOH = oh === 1 && !cuoi && !con.length ? '–OH' : oh ? '(OH)' : ''; return s + duoiOH + Object.keys(dem).map(x => (hal(x) ? x : '(' + x + ')') + (dem[x] > 1 ? soNho(dem[x]) : '')).join('') + (cuoi ? ({ 1: '–', 2: '=', 3: '≡' }[cuoi[1]]) + cuoi[0] : ''); };
  if (v.size) { const r = [...v].filter(i => k[i].length > 2); if (r.length === 1) { const [j] = k[r[0]].find(([x]) => !v.has(x)); return 'C₆H₅–' + f(j, r[0]); } return congThucPT(m); }
  if (p.length > 1 && d.viTri.length < 2 && (['acid', 'al'].includes(d.nhom) || (d.viTri[0] === 1) || (!d.nhom && k[p[0]].some(([j]) => hal(m.a[j]))))) p.reverse(); const dau = p.length ? p[0] : m.a.findIndex((x, i) => k[i].length <= 1);
  const s = f(dau, -1); return s === 'COOH' ? 'HCOOH' : s === 'CHO' ? 'HCHO' : s.replace(/^COOH/, 'HOOC').replace(/^CHO/, 'OHC');
}

// ---------- xep phan tu len luoi o vuong. kieu: hoan vi huong di, de mach chinh khong phai luc nao cung nam ngang
const HUONG = [[1, 0], [0, -1], [0, 1], [-1, 0]];
export function xepLuoi(m, dau, kieu = 0) {
  const k = ke(m), P = {}, o = new Set(), thu = [], cha = {}; const di = [dau]; const tham = new Set([dau]);
  const sau = (i, c) => 1 + k[i].filter(([j]) => j !== c).reduce((s, [j]) => Math.max(s, sau(j, i)), 0);
  while (di.length) { const i = di.shift(); thu.push(i); k[i].slice().sort((a, b) => sau(b[0], i) - sau(a[0], i)).forEach(([j]) => { if (!tham.has(j)) { tham.add(j); cha[j] = i; di.push(j); } }); }
  let long = false; const H = { 0: [0, 1, 2, 3], 1: [0, 2, 1, 3], 2: [1, 0, 2, 3], 3: [2, 0, 1, 3] }; let buoc = 0;
  const xep = n => { if (n === thu.length) return true; if (++buoc > 20000) return false; const i = thu[n]; if (!n) { P[i] = [0, 0]; o.add('0,0'); return xep(1); } const c = P[cha[i]]; for (const h of H[(kieu && n % 3 === 2 ? kieu : kieu > 1 ? 0 : kieu) % 4]) { const x = c[0] + HUONG[h][0], y = c[1] + HUONG[h][1]; if (o.has(x + ',' + y)) continue; let sat = 0; for (const [a, b] of HUONG) if (o.has((x + a) + ',' + (y + b))) sat++; if (sat > (long ? 2 : 1)) continue; P[i] = [x, y]; o.add(x + ',' + y); if (xep(n + 1)) return true; o.delete(x + ',' + y); } delete P[i]; return false; };
  if (xep(0)) return P; long = true; buoc = 0; Object.keys(P).forEach(i => delete P[i]); o.clear(); return xep(0) ? P : null;
}
const DX = 74, DY = 54;
const rong = t => [...t].reduce((s, c) => s + (/[₀-₉]/.test(c) ? 6.5 : 11.5), 0);
function gachNoi(x1, y1, x2, y2, o, mau) { const L = Math.hypot(x2 - x1, y2 - y1) || 1, u = -(y2 - y1) / L, v = (x2 - x1) / L; return (o === 2 ? [-3, 3] : o === 3 ? [-5, 0, 5] : [0]).map(d => `<line x1="${(x1 + u * d).toFixed(1)}" y1="${(y1 + v * d).toFixed(1)}" x2="${(x2 + u * d).toFixed(1)}" y2="${(y2 + v * d).toFixed(1)}" stroke="${mau}" stroke-width="2"/>`).join(''); }
// Ve mach ho theo toa do luoi. tuy: { mau(i), so: {i: n}, bam: 'k', them: chuoi svg, le }
function veLuoi(m, P, tuy = {}) {
  const k = ke(m), X = Object.values(P), le = tuy.le || 0, x0 = Math.min(...X.map(p => p[0])) - le, x1 = Math.max(...X.map(p => p[0])) + le, y0 = Math.min(...X.map(p => p[1])) - le, y1 = Math.max(...X.map(p => p[1])) + le;
  const vb = tuy.khung || [x0 * DX - 38, y0 * DY - 30, (x1 - x0) * DX + 76, (y1 - y0) * DY + 60], mau = tuy.mau || (i => m.a[i] === 'C' ? MUC : DUOI);
  const g = m.b.map(([i, j, o], z) => { const [a, b] = [P[i], P[j]], ngang = a[1] === b[1], r = i2 => ngang ? rong(nhan(m, i2, k)) / 2 + 3 : 12, d = ngang ? Math.sign(b[0] - a[0]) : Math.sign(b[1] - a[1]); const x = a[0] * DX, y = a[1] * DY, X2 = b[0] * DX, Y2 = b[1] * DY; const c = ngang ? gachNoi(x + d * r(i), y, X2 - d * r(j), Y2, o, mau(i) === mau(j) ? mau(i) : o > 1 ? mau(i) : '#475569') : gachNoi(x, y + d * 12, X2, Y2 - d * 12, o, mau(i) === mau(j) ? mau(i) : '#475569'); const cx = (x + X2) / 2, cy = (y + Y2) / 2; return c + (tuy.bamLK && m.a[i] === 'C' && (m.a[j] === 'C' || m.a[j] === 'O') ? `<g data-k="lk" data-v="${z}" role="button" tabindex="0" class="dh-bam" aria-label="Đổi bậc liên kết"><rect x="${cx - (ngang ? 13 : 20)}" y="${cy - (ngang ? 20 : 13)}" width="${ngang ? 26 : 40}" height="${ngang ? 40 : 26}" fill="transparent"/></g>` : ''); }).join('');
  const n = m.a.map((_, i) => { const x = P[i][0] * DX, y = P[i][1] * DY, t = nhan(m, i, k), w = Math.max(rong(t) + 10, 30), ch = tuy.chon === i, C = `${ch || tuy.nen && tuy.nen(i) ? `<rect x="${x - w / 2}" y="${y - 15}" width="${w}" height="30" rx="8" fill="${ch ? '#fff7ed' : '#f3efff'}" stroke="${ch ? '#c2410c' : MACH}" stroke-width="2"/>` : ''}<text x="${x}" y="${y + 6}" text-anchor="middle" fill="${mau(i)}" class="dh-nt">${t}</text>${tuy.so && tuy.so[i] ? `<text x="${x - (Object.values(P).some(p => p[0] === P[i][0] && p[1] === P[i][1] - 1) ? 14 : 0)}" y="${y - 18}" text-anchor="middle" class="dh-so">${tuy.so[i]}</text>` : ''}`; return tuy.bam ? `<g data-k="${tuy.bam}" data-v="${i}" role="button" tabindex="0" class="dh-bam" aria-label="${t}"><rect x="${x - 22}" y="${y - 22}" width="44" height="44" fill="transparent"/>${C}</g>` : C; }).join('');
  return `<svg class="dh-svg" viewBox="${vb.join(' ')}" style="max-width:${Math.round(vb[2] * (tuy.ti || 1))}px" role="img" aria-label="${thuGonAnToan(m)}">${g}${n}${tuy.them || ''}</svg>`;
}
const thuGonAnToan = m => { try { return hopLe(m) ? thuGon(m) : 'Hình đang vẽ'; } catch (e) { return 'Hình đang vẽ'; } };
const GOC6 = [-90, -30, 30, 90, 150, 210].map(d => d * Math.PI / 180);
// Vong benzene, nhom[0..5] la chu hoac ''
export function veVong(nhom, tuy = {}) {
  const R = 44, p = r => GOC6.map(a => [Math.cos(a) * r, Math.sin(a) * r]), D = p(R), T = p(R - 9), N = p(R + 22), w = Math.max(20, ...nhom.map(t => rong(t || ''))), so = tuy.so || {}; let s = '';
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; s += `<line x1="${D[i][0]}" y1="${D[i][1]}" x2="${D[j][0]}" y2="${D[j][1]}" stroke="${MACH}" stroke-width="2"/>`; if (i % 2 === 0) s += `<line x1="${T[i][0]}" y1="${T[i][1]}" x2="${T[j][0]}" y2="${T[j][1]}" stroke="${MACH}" stroke-width="2"/>`; }
  nhom.forEach((t, i) => { const [x, y] = N[i], neo = i === 0 || i === 3 ? 'middle' : i < 3 ? 'start' : 'end', tx = neo === 'start' ? x - 3 : neo === 'end' ? x + 3 : x, ty = i === 0 ? y - 3 : i === 3 ? y + 13 : y + 6; if (t) s += `<line x1="${D[i][0]}" y1="${D[i][1]}" x2="${D[i][0] * 1.32}" y2="${D[i][1] * 1.32}" stroke="#475569" stroke-width="2"/><text x="${tx}" y="${ty}" text-anchor="${neo}" class="dh-nt" fill="${NHANH}">${lat(t, neo)}</text>`; if (so[i]) s += `<text x="${T[i][0] * 0.72}" y="${T[i][1] * 0.72 + 4}" text-anchor="middle" class="dh-so">${so[i]}</text>`; if (tuy.bam) s += `<g data-k="${tuy.bam}" data-v="${i}" role="button" tabindex="0" class="dh-bam" aria-label="Vị trí ${i + 1}">${t ? '' : `<circle cx="${N[i][0]}" cy="${N[i][1]}" r="13" fill="#fff7ed" stroke="#fdba74" stroke-dasharray="3 3"/><text x="${N[i][0]}" y="${N[i][1] + 5}" text-anchor="middle" class="dh-so">+</text>`}<rect x="${N[i][0] - 22}" y="${N[i][1] - 22}" width="44" height="44" fill="transparent"/></g>`; });
  const W = 2 * (R + 24 + (tuy.bam ? Math.max(w, 66) : w)); return `<svg class="dh-svg" viewBox="${-W / 2} -96 ${W} 192" style="max-width:${Math.round(W * (tuy.ti || 1))}px" role="img" aria-label="Vòng benzene có nhóm thế">${s}</svg>`;
}
const lat = (t, neo) => neo !== 'end' ? t : ({ 'CH₃': 'H₃C', OH: 'HO', 'NO₂': 'O₂N', COOH: 'HOOC', CHO: 'OHC', 'C₂H₅': 'C₂H₅', 'CH=CH₂': 'H₂C=HC', 'CH(CH₃)₂': '(CH₃)₂CH' }[t] || t);
const nhomVong = m => { const k = ke(m), v = [...vongThom(m)], r = [v[0]]; while (r.length < 6) r.push(k[r[r.length - 1]].find(([j, o]) => o === 1.5 && !r.includes(j))[0]); return r.map(i => { const x = k[i].find(([j]) => !v.includes(j)); if (!x) return ''; const con = { a: m.a.slice(), b: m.b }; return tenNhomVong(con, k, x[0], i); }); };
function tenNhomVong(m, k, i, cha) { const c = k[i].filter(([j]) => j !== cha), O2 = c.some(([j, o]) => m.a[j] === 'O' && o === 2), OH = c.some(([j, o]) => m.a[j] === 'O' && o === 1 && k[j].length === 1); if (m.a[i] !== 'C') return m.a[i] === 'NO2' ? 'NO₂' : m.a[i] === 'O' ? (c.length ? 'O–' + tenNhomVong(m, k, c[0][0], i) : 'OH') : m.a[i]; if (O2 && OH) return 'COOH'; const con = c.filter(([j]) => !(m.a[j] === 'O' && k[j].length === 1)); if (O2) return con.length ? 'CO–' + tenNhomVong(m, k, con[0][0], i) : 'CHO'; const h = 'C' + Hn(soH(m, i, k)) + (OH ? (con.length ? '(OH)' : 'OH') : ''); if (!con.length) return h; const t = con.map(([j, o]) => [tenNhomVong(m, k, j, i), o]); if (t.length > 1) return t.every(x => x[0] === t[0][0]) ? h + '(' + t[0][0] + ')' + soNho(t.length) : h + '(' + t[0][0] + ')–' + t[1][0]; return h + (/^(Cl|Br)$/.test(t[0][0]) ? '' : t[0][1] === 2 ? '=' : t[0][1] === 3 ? '≡' : '–') + t[0][0]; }
// Ve mot phan tu bat ki. tuy.kieu: kieu gap mach
export function veCT(m, tuy = {}) {
  if (vongThom(m).size) { const mot = nhomVong(m), n = mot.filter(Boolean); if (n.length === 1) return veVong(['', n[0], '', '', '', ''], tuy); return veVong(mot, tuy); }
  const d = datTen(m), P = (d && d.mach.length ? xepLuoi(m, d.mach[0], tuy.kieu || 0) : null) || xepLuoi(m, ke(m).findIndex(x => x.length <= 1) < 0 ? 0 : ke(m).findIndex(x => x.length <= 1), 0); return P ? veLuoi(m, P, tuy) : `<b>${thuGon(m)}</b>`;
}

// ---------- 1. Goi ten tung buoc
export const BAI_TEN = {
  'Alkane': ['CC(C)CC', 'CC(C)(C)C', 'CCC(C)CC', 'CC(C)C(C)CC', 'CCC(CC)CC', 'CC(C)(C)CC(C)C', 'CCC(C)C(CC)CC', 'CCC(CC)C(C)(C)C'],
  'Alkene, alkyne': ['C=CCC', 'CC=CC', 'CC(C)=C', 'CC(C)=CC', 'C=CC(C)C', 'CC#CC', 'C#CC(C)C', 'CC#CC(C)C', 'C=C(CC)CCC', 'C#CC(C)(C)C', 'CCC(C)=CC', 'C=CC=C'],
  'Arene': ['Cc1ccccc1', 'Cc1c(C)cccc1', 'Cc1cc(C)ccc1', 'Cc1ccc(C)cc1', 'CCc1ccccc1', 'Cc1ccc(Br)cc1', 'CCc1ccc(C)cc1', 'Cc1cc(C)cc(C)c1'],
  'Dẫn xuất halogen': ['CC(Cl)CC', 'BrCCBr', 'CC(C)CBr', 'CC(C)(C)Cl', 'C=CCBr', 'CC(Cl)C(Br)C', 'ClC(Cl)Cl', 'CCC(Br)C(C)C'],
  'Alcohol, phenol': ['CC(O)C', 'CC(C)CO', 'CC(C)(C)O', 'CC(O)CC(C)C', 'OCCO', 'C=CCO', 'OCC(O)CO', 'CCC(C)(O)CC', 'Oc1c(C)cccc1', 'Oc1ccc(C)cc1', 'Oc1ccc(Cl)cc1'],
  'Aldehyde, ketone': ['CC(C)CC=O', 'CCC(C)C=O', 'C=CC=O', 'CCCC(=O)C', 'CCC(=O)CC', 'CC(=O)C(C)C', 'CC(=O)CC=C', 'CC(C)CC(=O)C', 'CC(C)(C)CC=O'],
  'Carboxylic acid': ['CC(C)C(=O)O', 'CC(C)CC(=O)O', 'CCC(C)C(=O)O', 'C=CC(=O)O', 'CC(C)=CC(=O)O', 'OC(=O)C(=O)O', 'CC(C)(C)C(=O)O', 'CC(O)C(=O)O'],
};
const LOAI = [['alkane', 'Alkane', 'ane'], ['doi', 'Alkene', 'ene'], ['ba', 'Alkyne', 'yne'], ['hal', 'Dẫn xuất halogen', 'halogeno ở đầu tên'], ['ol', 'Alcohol', 'ol'], ['phenol', 'Phenol', 'phenol'], ['al', 'Aldehyde', 'al'], ['on', 'Ketone', 'one'], ['acid', 'Carboxylic acid', 'oic acid'], ['arene', 'Arene', 'benzene']];
export const loaiChinh = m => { const s = loaiNhom(m); for (const x of ['acid', 'al', 'on']) if (s.has(x)) return x; if (s.has('phenol')) return 'phenol'; if (s.has('ol')) return 'ol'; if (vongThom(m).size) return s.has('hal') && !datTen(m).nhanh.some(x => /yl$/.test(x[1])) ? 'hal' : 'arene'; if (s.has('hal')) return 'hal'; return s.has('doi') ? 'doi' : s.has('ba') ? 'ba' : 'alkane'; };
const chuan = s => s.toLowerCase().replace(/[‐‑–—−]/g, '-').replace(/\s*-\s*/g, '-').replace(/\s*,\s*/g, ',').replace(/\s+/g, ' ').trim();
export function tenDung(m) { const t = datTen(m).ten, [a, b] = tenThuong(m), s = new Set([t]); const d = (x, y) => { [...s].forEach(z => { if (x.test(z)) s.add(z.replace(x, y)); }); };
  d(/propene$/, 'prop-1-ene'); d(/^propanone$/, 'propan-2-one'); d(/^butanone$/, 'butan-2-one'); d(/^3-methylbutan-2-one$/, '3-methylbutanone'); d(/propenal$/, 'prop-2-enal'); d(/propenoic acid$/, 'prop-2-enoic acid'); d(/^ethanol$/, 'ethan-1-ol'); d(/^2-methylpropene$/, 'methylpropene'); d(/^2-methylpropane$/, 'methylpropane'); d(/isopropyl/, 'propan-2-yl'); d(/-diol$/, '-diol');
  if (a) a.split(/ \(|\)/).filter(Boolean).forEach(x => s.add(x)); if (b) s.add(b); return new Set([...s].map(chuan)); }
export function loiTen(nhap, dung) { // noi hoc sinh sai o dau
  const a = chuan(nhap), b = chuan(dung), so = x => (x.match(/\d+/g) || []).join(), chu = x => (x.match(/[a-z]+/g) || []).sort().join(), duoi = x => (x.match(/(oic acid|diol|triol|ol|al|one|ane|ene|yne|benzene|phenol)$/) || [''])[0];
  if (a.replace(/[- ,]/g, '') === b.replace(/[- ,]/g, '')) return 'Đủ ý rồi, chỉ sai dấu: số với số cách nhau bằng dấu phẩy, số với chữ cách nhau bằng dấu gạch nối.';
  if (duoi(a) !== duoi(b)) return 'Xem lại đuôi của tên, đuôi cho biết loại hợp chất.';
  if (chu(a) === chu(b) && so(a).split(',').sort().join() === so(b).split(',').sort().join()) return 'Đủ mảnh nhưng sai thứ tự. Các nhánh xếp theo chữ cái, không tính di, tri.';
  if (chu(a) === chu(b)) return 'Phần chữ đúng, xem lại số chỉ vị trí.';
  if (a.replace(/(di|tri|tetra)(?=[a-z])/g, '') === b.replace(/(di|tri|tetra)(?=[a-z])/g, '')) return 'Có nhiều nhánh giống nhau thì thêm di, tri, tetra.';
  return 'Xem lại tên nhánh và số carbon của mạch chính.';
}
const MANH_RE = /(\d+(?:,\d+)*-)|(-\d+(?:,\d+)*-)|(tetra|tri|di)(?=[a-z])|(tert-butyl|sec-butyl|isobutyl|isopropyl|vinyl|nitro|methyl|ethyl|propyl|phenyl|chloro|bromo|fluoro|iodo|hydroxy)|(benzoic acid|benzaldehyde|benzene|phenol)|(meth|eth|prop|but|pent|hex|hept)|(oic acid|an(?=[aeo-])|en(?=[aeo-])|yn(?=[aeo-])|ol|al|one|e|a)|(-|.)/g;
export const tachTen = t => t.match(MANH_RE).filter(x => x !== '');
const soTheo = (m, p) => { const k = ke(m), v = i => p.indexOf(i) + 1; return JSON.stringify([p.map(i => k[i].filter(([j]) => !p.includes(j)).map(([j, o]) => m.a[j] + o + k[j].length).sort().join()).map((x, i) => x && [i + 1, x]).filter(Boolean), m.b.filter(([i, j, o]) => o > 1 && v(i) && v(j)).map(([i, j, o]) => [Math.min(v(i), v(j)), o]).sort()]); };
export const machDung = m => { const d = datTen(m), t = soTheo(m, d.mach); return d.moi.filter(p => soTheo(m, p) === t); };
function toTen(m) { const d = datTen(m); if (!d.manh.than) return `<b>${d.ten}</b>`; const { nhanh, than, hau } = d.manh; return `<b class="dh-ten"><span style="color:${NHANH}">${nhanh}</span><span style="color:${MACH}">${than}</span><span style="color:${DUOI}">${hau}</span></b>`; }
export function ganGoiTen(el) {
  let nh = 'Alkane', i = 0, b = 0, chon = [], dau = null, nhap = '', bao = null, manh = [], m, d, P, vong;
  const moi = () => { m = doc(BAI_TEN[nh][i]); d = datTen(m); vong = !!vongThom(m).size; b = 0; chon = []; dau = null; nhap = ''; bao = null; P = vong ? null : xepLuoi(m, ke(m).findIndex(x => x.length === 1), 1 + i % 3) || xepLuoi(m, d.mach[0], 0);
    const t = tachTen(d.ten), them = new Set(['2-', '3-', '1-', '4-', 'di', 'ethyl', 'methyl', 'prop', 'but', 'pent', 'an', 'en', 'e', '-2-', '-1-', '-3-']), lay = boTron([...them].filter(x => !t.includes(x))).slice(0, 5); manh = boTron([...new Set([...t, ...lay])]); };
  const NHOMB = ['Loại hợp chất', 'Chọn mạch chính', 'Đánh số', 'Ghép tên'];
  const ve = giu => {
    const cl = b > 1 || b > 3 ? chon : chon, so = {}; if (dau !== null && !vong) thuTu().forEach((x, j) => { so[x] = j + 1; });
    const mauI = x => { if (b < 2) return m.a[x] === 'C' ? MUC : '#334155'; if (cl.includes(x)) return MACH; return m.a[x] === 'C' || /^(Cl|Br|F|I)$/.test(m.a[x]) ? NHANH : DUOI; };
    const hinh = vong ? veCT(m, { ti: 1.5, so: b >= 3 && nhomVong(m).filter(Boolean).length > 1 ? soVong(m) : {} }) : veLuoi(m, P, { ti: 1.45, mau: mauI, nen: x => cl.includes(x), bam: b === 1 ? 'c' : b === 2 ? 'dau' : '', so });
    el.innerHTML = `<div class="mp"><div class="mp-hang">${Object.keys(BAI_TEN).map(x => nut('nh', x, x, x === nh)).join('')}</div><div class="mp-cot2"><div class="mp-o mp-giua"><div class="mp-tt dh-rong">Chất ${i + 1}/${BAI_TEN[nh].length}<span>${b >= 4 ? '' : NHOMB[b]}</span></div>${hinh}${b >= 2 && !vong ? `<div class="mp-chuthich"><span><i style="background:${MACH}"></i>mạch chính</span><span><i style="background:${NHANH}"></i>nhánh</span>${d.nhom ? `<span><i style="background:${DUOI}"></i>nhóm chức</span>` : ''}</div>` : ''}</div>
<div class="mp-o"><ol class="dh-buoc">${NHOMB.map((t, j) => vong && (j === 1 || j === 2) ? '' : `<li class="${j < b ? 'dh-xong' : j === b ? 'dh-nay' : ''}">${t}${j < b ? ': ' + traLoi(j) : ''}</li>`).join('')}</ol>
${b === 0 ? `<p>Chất này thuộc loại nào?</p><div class="mp-hang">${LOAI.map(([v, t]) => nut('loai', v, t)).join('')}</div>` : b === 1 ? `<p>Bấm vào các carbon của mạch chính trong hình.${d.nhom || d.boi.length ? ' Mạch chính phải chứa ' + (d.nhom ? 'nhóm chức' : 'liên kết bội') + '.' : ''}</p><div class="mp-hang">${nut('km', '', 'Kiểm tra mạch')}${nut('xm', '', 'Bỏ chọn')}</div>` : b === 2 ? '<p>Bấm vào carbon ở đầu mạch mà bạn muốn đánh số 1.</p>' : b === 3 ? `<p>Gõ tên, hoặc bấm các mảnh để ghép.</p><div class="mp-hang"><input class="mp-in dh-nhap" data-in autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Tên của chất" value="${nhap}">${nut('kt', '', 'Kiểm tra')}</div><div class="mp-hang">${manh.map((x, j) => nut('mn', j, x)).join('')}${nut('xoa', '', 'Xoá mảnh cuối')}</div>` : `<p class="dh-to">${toTen(m)}</p>${phu(m)}`}
${bao ? kq(bao[0], bao[1]) : ''}<div class="mp-hang">${b < 4 ? nut('xem', '', 'Xem bước này') : ''}${nut('sau', '', 'Chất khác')}</div></div></div></div>`;
    if (giu) { const o = el.querySelector('[data-in]'); if (o) { o.focus({ preventScroll: true }); o.setSelectionRange(o.value.length, o.value.length); } }
  };
  const phu = x => { const [a, g] = tenThuong(x), h = hinhHoc(x); return `<p>${thuGon(x)}</p>${a ? `<p>Tên thường: <b>${a}</b></p>` : ''}${g ? `<p>Tên gốc – chức: <b>${g}</b></p>` : ''}${h ? '<p>Chất này có đồng phân hình học, thêm <b>cis-</b> hoặc <b>trans-</b> trước tên khi biết rõ dạng.</p>' : ''}`; };
  const traLoi = j => j === 0 ? `<b>${LOAI.find(x => x[0] === loaiChinh(m))[1]}</b>, dấu hiệu: ${LOAI.find(x => x[0] === loaiChinh(m))[2]}` : j === 1 ? `<b>${d.mach.length} C</b>` : j === 2 ? '<b>đúng chiều</b>' : `<b>${d.ten}</b>`;
  const thuTu = () => { const p = machDung(m).find(x => x.length === chon.length && x.every(y => chon.includes(y))) || d.mach; return p[0] === dau ? p : p.slice().reverse(); };
  const qua = () => { b++; bao = null; if (vong && b === 1) b = 3; if (b === 2 && d.mach.length < 2) { dau = d.mach[0]; b = 3; } };
  const loiMach = () => { const c = chon, k = ke(m); if (!c.length) return 'Chưa chọn carbon nào.'; if (c.some(x => m.a[x] !== 'C')) return 'Mạch chính chỉ gồm carbon.'; const lt = c.map(x => k[x].filter(([j]) => c.includes(j)).length); if (c.length > 1 && (lt.some(x => x > 2 || !x) || lt.filter(x => x === 1).length !== 2)) return 'Các carbon phải nối liền nhau thành một mạch, không rẽ nhánh.'; const cn = d.mach; if (d.nhom && !d.moi.some(p => p.filter(x => k[x].some(([j]) => m.a[j] === 'O')).every(x => c.includes(x)))) return 'Mạch này bỏ mất nhóm chức.'; if (d.boi.length && !m.b.filter(([x, y, o]) => o > 1 && m.a[x] === 'C' && m.a[y] === 'C').every(([x, y]) => c.includes(x) && c.includes(y))) return 'Mạch này bỏ mất liên kết bội.'; return c.length < cn.length ? 'Còn mạch dài hơn.' : 'Mạch dài bằng nhau thì chọn mạch có nhiều nhánh hơn.'; };
  moi(); const bo = nghe(el, (k, v) => {
    const o = el.querySelector('[data-in]'); if (o) nhap = o.value.replace(/[<>"&]/g, ''); let giu = false;
    if (k === 'nh') { nh = v; i = 0; moi(); } if (k === 'sau') { i = (i + 1) % BAI_TEN[nh].length; moi(); }
    if (k === 'loai') { if (v === loaiChinh(m)) qua(); else bao = [false, 'Chưa đúng. Tìm nhóm –COOH, –CHO, C=O, –OH trước, rồi đến liên kết bội, halogen.']; }
    if (k === 'c') { const x = +v; bao = null; chon = chon.includes(x) ? chon.filter(y => y !== x) : [...chon, x]; } if (k === 'xm') { chon = []; bao = null; }
    if (k === 'km') { if (machDung(m).some(p => p.length === chon.length && p.every(x => chon.includes(x)))) qua(); else bao = [false, loiMach()]; }
    if (k === 'dau') { const x = +v, p = machDung(m).filter(q => q.length === chon.length && q.every(y => chon.includes(y))), hai = p[0]; if (x !== hai[0] && x !== hai[hai.length - 1]) bao = [false, 'Số 1 phải là carbon ở đầu mạch chính.']; else if (p.some(q => q[0] === x)) { dau = x; qua(); } else { dau = null; bao = [false, d.nhom ? 'Đánh số từ đầu gần nhóm chức hơn.' : d.boi.length ? 'Đánh số từ đầu gần liên kết bội hơn.' : 'Đánh số từ đầu này làm nhánh có số lớn hơn.']; } }
    if (k === 'mn') { nhap += manh[+v]; bao = null; giu = false; } if (k === 'xoa') { const t = nhap ? tachTen(nhap) : []; t.pop(); nhap = t.join(''); bao = null; }
    if (k === 'kt') { if (!nhap.trim()) bao = [false, 'Chưa có tên.']; else if (tenDung(m).has(chuan(nhap))) qua(); else { bao = [false, loiTen(nhap, d.ten)]; giu = true; } }
    if (k === 'xem') { if (b === 0) { qua(); } else if (b === 1) { chon = d.mach.slice(); qua(); } else if (b === 2) { chon = d.mach.slice(); dau = d.mach[0]; qua(); } else { nhap = d.ten; qua(); } }
    ve(giu);
  });
  ve(); return bo;
}
const soVong = m => { const d = datTen(m), k = ke(m), v = [...vongThom(m)], r = [v[0]], s = {}; while (r.length < 6) r.push(k[r[r.length - 1]].find(([j, o]) => o === 1.5 && !r.includes(j))[0]); r.forEach((x, i) => { s[i] = d.mach.indexOf(x) + 1; }); return s; };

// ---------- bang ve: chon nguyen tu, bam dau + de noi them
const COT = 9, HANG = 5, NHOM_V = { 'CH₃': 'C', 'C₂H₅': 'CC', 'CH(CH₃)₂': 'C(C)C', 'CH₂CH₂CH₃': 'CCC', 'CH=CH₂': 'C=C', OH: 'O', Cl: 'Cl', Br: 'Br', 'NO₂': '[NO2]', 'CH₂OH': 'CO', CHO: 'C=O', COOH: 'C(=O)O', 'OCH₃': 'OC' };
export const vongTu = n => { let s = ''; n.forEach((t, i) => { s += (i === 0 ? 'c1' : 'c') + (t ? '(' + NHOM_V[t] + ')' : ''); }); return doc(s.replace(/c(\([^c]*\))?$/, x => 'c1' + x.slice(1))); };
function taoBang(tuy) { // tuy: { cong: [...], vong: bool, nhom: [...] }
  const B = { m: { a: ['C'], b: [] }, P: { 0: [3, 2] }, chon: 0, cong: 'C', nv: ['', '', '', '', '', ''], bao: '', cu: [] };
  B.dat = t => { B.tuy = t; B.m = { a: ['C'], b: [] }; B.P = { 0: [3, 2] }; B.chon = 0; B.cong = t.vong ? t.nhom[0] : 'C'; B.nv = ['', '', '', '', '', '']; B.bao = ''; B.cu = []; };
  B.lay = () => B.tuy.vong ? vongTu(B.nv) : B.m;
  B.html = () => {
    const t = B.tuy, thanh = `<div class="mp-hang" role="group" aria-label="Dụng cụ vẽ">${(t.vong ? t.nhom : t.cong).map(x => nut('cong', x, x === '=O' ? '=O' : x === 'O' ? 'OH' : x, x === B.cong)).join('')}${nut('cong', 'xoa', 'Tẩy', B.cong === 'xoa')}${nut('lui', '', 'Hoàn tác', false, B.cu.length ? '' : 'disabled')}${nut('trang', '', 'Vẽ lại')}</div>`;
    if (t.vong) return thanh + `<div class="mp-o mp-giua">${veVong(B.nv, { bam: 'vt', ti: 1.7 })}<p class="mp-nho">Chọn nhóm ở trên, rồi bấm vào vị trí trên vòng.</p></div>`;
    let them = ''; const k = ke(B.m), o = new Set(Object.values(B.P).map(p => p.join())), s = B.chon; if (s !== null && B.cong !== 'xoa' && HOA_TRI[B.m.a[s]] > 1 && soH(B.m, s, k) >= (B.cong === '=O' ? 2 : 1)) HUONG.forEach(([a, b], h) => { const x = B.P[s][0] + a, y = B.P[s][1] + b; if (x < 0 || y < 0 || x >= COT || y >= HANG || o.has(x + ',' + y)) return; them += `<g data-k="noi" data-v="${h}" role="button" tabindex="0" class="dh-bam" aria-label="Nối thêm ${B.cong}"><rect x="${x * DX - 24}" y="${y * DY - 24}" width="48" height="48" fill="transparent"/><circle cx="${x * DX}" cy="${y * DY}" r="14" fill="#fff7ed" stroke="#fdba74" stroke-dasharray="3 3"/><text x="${x * DX}" y="${y * DY + 6}" text-anchor="middle" class="dh-nt" fill="#9a3412">+</text></g>`; });
    const X = Object.values(B.P).map(p => p[0]), Y = Object.values(B.P).map(p => p[1]), c0 = Math.max(0, Math.min(1, Math.min(...X) - 1)), c1 = Math.max(5, Math.max(...X) + 1);
    return thanh + `<div class="mp-o dh-bang">${veLuoi(B.m, B.P, { bam: 'chon', bamLK: true, chon: B.cong === 'xoa' ? null : s, them, khung: [c0 * DX - 38, -30, (Math.min(c1, COT - 1) - c0) * DX + 76, (HANG - 1) * DY + 60], ti: 1.25 })}<p class="mp-nho">Bấm một nguyên tử rồi bấm dấu + để nối. Bấm vào gạch nối để đổi đơn, đôi, ba.</p></div>${B.bao ? `<p class="mp-nho" role="status">${B.bao}</p>` : ''}`; };
  B.xuLy = (k, v) => {
    const luu = () => { B.cu.push(JSON.stringify([B.m, B.P, B.chon, B.nv])); if (B.cu.length > 60) B.cu.shift(); }; B.bao = '';
    if (k === 'cong') { B.cong = v; return true; } if (k === 'trang') { const c = B.cong; luu(); const cu = B.cu; B.dat(B.tuy); B.cong = c === 'xoa' ? B.cong : c; B.cu = cu; return true; }
    if (k === 'lui') { const x = B.cu.pop(); if (x) [B.m, B.P, B.chon, B.nv] = JSON.parse(x); return true; }
    if (k === 'vt') { luu(); B.nv[+v] = B.cong === 'xoa' || B.nv[+v] === B.cong ? '' : B.cong; return true; }
    if (k === 'noi') { luu(); const [a, b] = HUONG[+v], n = B.m.a.length, s = B.chon; B.m.a.push(B.cong === '=O' ? 'O' : B.cong); B.m.b.push([s, n, B.cong === '=O' ? 2 : 1]); B.P[n] = [B.P[s][0] + a, B.P[s][1] + b]; if (B.cong === 'C') B.chon = n; return true; }
    if (k === 'lk') { const e = B.m.b[+v], [i, j, o] = e; let n = o + 1; const du = Math.min(soH(B.m, i), soH(B.m, j)); if (n > 3 || du < 1 || (B.m.a[j] === 'O' && n > 2)) n = 1; if (n === o) { B.bao = 'Carbon chỉ có hoá trị IV, không thêm liên kết được nữa.'; return true; } luu(); e[2] = n; return true; }
    if (k === 'chon') { const x = +v; if (B.cong !== 'xoa') { B.chon = x; return true; } if (B.m.a.length === 1) return true; if (ke(B.m)[x].length > 1) { B.bao = 'Tẩy nguyên tử ở ngoài cùng trước.'; return true; } luu(); B.m = { a: B.m.a.filter((_, i) => i !== x), b: B.m.b.filter(([i, j]) => i !== x && j !== x).map(([i, j, o]) => [i - (i > x), j - (j > x), o]) }; const P = {}; Object.keys(B.P).forEach(i => { if (+i !== x) P[+i - (+i > x)] = B.P[i]; }); B.P = P; B.chon = 0; return true; }
    return false; };
  B.dat(tuy); return B;
}
const CONG = ['C', 'O', '=O', 'Cl', 'Br'], NV = ['CH₃', 'C₂H₅', 'CH(CH₃)₂', 'CH=CH₂', 'OH', 'Cl', 'Br', 'NO₂', 'CHO', 'COOH'];

// ---------- 2. Ve theo ten
export const DE_VE = { 'Hydrocarbon': ['CC(C)CC', 'CC(C)C(C)C', 'CC(C)(C)CC', 'CCC(CC)CCC', 'CC(C)=CC', 'CC#CC', 'C#CC(C)C', 'C=CC(C)=C', 'CCC(C)=CC'], 'Dẫn xuất halogen': ['CC(Cl)C', 'BrCCBr', 'CC(C)(C)Br', 'CC(C)CCl', 'C=CCCl', 'CC(Br)C(C)C'], 'Alcohol': ['CC(O)CC', 'CC(C)CO', 'CC(C)(O)CC', 'OCC(O)CO', 'C=CCO', 'OCCCO', 'CC(C)C(O)C'], 'Aldehyde, ketone': ['CCC=O', 'CC(C)CC=O', 'CC(=O)CC', 'CCC(=O)CC', 'CC(=O)C(C)C', 'C=CC=O', 'CCC(C)C=O'], 'Carboxylic acid': ['CCC(=O)O', 'CC(C)C(=O)O', 'CC(C)CC(=O)O', 'C=C(C)C(=O)O', 'OC(=O)CC(=O)O', 'CCC(C)C(=O)O'], 'Vòng benzene': ['Cc1c(C)cccc1', 'CCc1ccccc1', 'Cc1ccc(Br)cc1', 'C=Cc1ccccc1', 'Oc1cc(C)ccc1', 'Oc1c(Br)cc(Br)cc1Br', 'O=C(O)c1ccccc1', 'Cc1c([NO2])cc([NO2])cc1[NO2]'], 'Tên thường': ['CC(C)C', 'CC(C)(C)C', 'ClC(Cl)Cl', 'CC(C)O', 'CC(C)(C)O', 'OCCO', 'C=CCO', 'CC(=O)C', 'CC=O', 'C=CC=O', 'CC(=O)O', 'OC(=O)C(=O)O', 'C=CC(=O)O'] };
export function ganVeTheoTen(el) {
  let nh = 'Hydrocarbon', i = 0, bao = null, xem = false; const B = taoBang({ cong: CONG }); const tu = () => nh === 'tudo' || nh === 'tudov';
  const moi = () => { bao = null; xem = false; const v = nh === 'Vòng benzene' || nh === 'tudov'; B.dat(v ? { vong: true, nhom: NV } : { cong: CONG }); }; const M = () => doc(DE_VE[nh][i]), T = m => { const [a, b] = tenThuong(m); return nh === 'Tên thường' ? (a || b).replace(/ \(.*/, '') : datTen(m).ten; };
  const ten = () => { const m = B.lay(), d = datTen(m); if (B.tuy.vong && !B.nv.some(Boolean)) return 'benzene'; return d ? toTen(m) + `<span class="mp-nho"> ${congThucPT(m)}${tenThuong(m).filter(Boolean).length ? ', còn gọi là ' + tenThuong(m).filter(Boolean).join(', ') : ''}${hinhHoc(m) ? ', có đồng phân cis và trans' : ''}</span>` : 'Tên của chất này nằm ngoài chương trình.'; };
  const ve = () => { el.innerHTML = `<div class="mp"><div class="mp-hang">${Object.keys(DE_VE).map(x => nut('nh', x, x, x === nh)).join('')}${nut('nh', 'tudo', 'Vẽ tự do, máy đọc tên', nh === 'tudo')}${nut('nh', 'tudov', 'Tự do trên vòng benzene', nh === 'tudov')}</div>${tu() ? `<div class="mp-hoi"><div class="dh-to" aria-live="polite">${ten()}</div></div>` : `<div class="mp-hoi">Vẽ công thức cấu tạo của <b class="dh-to">${T(M())}</b> <span class="mp-nho">(${i + 1}/${DE_VE[nh].length})</span></div>`}${B.html()}${bao ? kq(bao[0], bao[1]) : ''}${xem ? `<div class="mp-o mp-giua">${veCT(M(), { ti: 1.2 })}</div>` : ''}${tu() ? '' : `<div class="mp-hang">${nut('kt', '', 'Kiểm tra')}${nut('xem', '', xem ? 'Ẩn hình mẫu' : 'Xem hình mẫu')}${nut('sau', '', 'Chất khác')}</div>`}</div>`; };
  const bo = nghe(el, (k, v) => {
    if (k === 'nh') { nh = v; i = 0; moi(); } else if (k === 'sau') { i = (i + 1) % DE_VE[nh].length; moi(); } else if (k === 'xem') xem = !xem;
    else if (k === 'kt') { const m = B.lay(), g = M(); if (khoaPT(m) === khoaPT(g)) bao = [true, `<b>Đúng.</b> ${T(g) === datTen(g).ten ? '' : 'Tên thay thế: ' + datTen(g).ten + '. '}${hinhHoc(g) ? 'Chất này còn có dạng cis và trans.' : ''}`]; else { const d = datTen(m); bao = [false, `Chưa đúng. Bạn đang vẽ <b>${d ? d.ten : congThucPT(m)}</b>${congThucPT(m) === congThucPT(g) ? ', là đồng phân của chất cần vẽ' : ''}.`]; } }
    else if (B.xuLy(k, v)) bao = null; ve();
  }); moi(); ve(); return bo;
}

// ---------- 3. Tim du dong phan
const co = (...x) => m => x.some(y => loaiNhom(m).has(y)), n = (s, c) => Array(c).fill(s);
export const DE_DP = [
  { t: 'C₄H₁₀', ds: n('C', 4), pi: 0 }, { t: 'C₅H₁₂', ds: n('C', 5), pi: 0 }, { t: 'C₆H₁₄', ds: n('C', 6), pi: 0 },
  { t: 'Alkene C₄H₈', ds: n('C', 4), pi: 1 }, { t: 'Alkene C₅H₁₀', ds: n('C', 5), pi: 1 }, { t: 'Alkyne C₄H₆', ds: n('C', 4), pi: 2, loc: co('ba') }, { t: 'Alkyne C₅H₈', ds: n('C', 5), pi: 2, loc: co('ba') },
  { t: 'Arene C₈H₁₀', ds: n('C', 8), pi: 0, vong: true, nhom: ['CH₃', 'C₂H₅'] }, { t: 'Arene C₉H₁₂', ds: n('C', 9), pi: 0, vong: true, nhom: ['CH₃', 'C₂H₅', 'CH₂CH₂CH₃', 'CH(CH₃)₂'] },
  { t: 'C₃H₇Cl', ds: [...n('C', 3), 'Cl'], pi: 0 }, { t: 'C₄H₉Cl', ds: [...n('C', 4), 'Cl'], pi: 0 }, { t: 'C₃H₈O', ds: [...n('C', 3), 'O'], pi: 0, ghi: 'tính cả alcohol và ether' }, { t: 'Alcohol C₄H₁₀O', ds: [...n('C', 4), 'O'], pi: 0, loc: co('ol') }, { t: 'Alcohol C₅H₁₂O', ds: [...n('C', 5), 'O'], pi: 0, loc: co('ol') },
  { t: 'Chất thơm C₇H₈O', ds: [...n('C', 7), 'O'], pi: 0, vong: true, nhom: ['CH₃', 'OH', 'CH₂OH', 'OCH₃'], ghi: 'phenol, alcohol thơm và ether' },
  { t: 'Aldehyde, ketone C₄H₈O', ds: [...n('C', 4), 'O'], pi: 1, loc: co('al', 'on') }, { t: 'Aldehyde, ketone C₅H₁₀O', ds: [...n('C', 5), 'O'], pi: 1, loc: co('al', 'on') }, { t: 'Acid C₄H₈O₂', ds: [...n('C', 4), 'O', 'O'], pi: 1, loc: co('acid') }, { t: 'Acid C₅H₁₀O₂', ds: [...n('C', 5), 'O', 'O'], pi: 1, loc: co('acid') },
];
export const dongPhan = d => lietKe(d.ds, d.pi, d.loc, !!d.vong);
export function ganDongPhan(el) {
  let i = 0, D, tim, bao, het; const B = taoBang({ cong: ['C'] });
  const moi = () => { const d = DE_DP[i]; D = new Map(dongPhan(d).map(m => [khoaPT(m), m])); tim = []; bao = null; het = false; B.dat(d.vong ? { vong: true, nhom: d.nhom } : { cong: ['C', ...(d.ds.includes('O') ? (d.pi ? ['O', '=O'] : ['O']) : []), ...(d.ds.includes('Cl') ? ['Cl'] : [])] }); };
  const the = (k, an) => { const m = D.get(k), t = loaiNhom(m), v = [...m.a.keys()].find(x => m.a[x] === 'C' && !vongThom(m).has(x) && ke(m)[x].some(([j]) => m.a[j] === 'O' || m.a[j] === 'Cl')); return `<article class="dh-the${an ? ' dh-thieu' : ''}">${veCT(m, { ti: 0.85 })}<b>${datTen(m).ten}</b>${(t.has('ol') || (t.has('hal') && !vongThom(m).size)) && v !== undefined ? `<span class="mp-nho">bậc ${['', 'I', 'II', 'III'][Math.max(1, bacC(m, v))]}</span>` : ''}${hinhHoc(m) ? '<span class="mp-nho">có cis và trans</span>' : ''}</article>`; };
  const ve = () => { const d = DE_DP[i], du = tim.length === D.size, hh = [...D.values()].filter(hinhHoc).length; el.innerHTML = `<div class="mp"><div class="mp-hang">${DE_DP.map((x, j) => nut('de', j, x.t, j === i)).join('')}</div><div class="mp-hoi">Vẽ hết các đồng phân cấu tạo của <b>${d.t}</b>${d.ghi ? ' (' + d.ghi + ')' : ''}${d.vong ? '' : ', mạch hở'}. Đã tìm được <b>${tim.length}</b> chất.</div>${du ? '' : B.html()}${bao ? kq(bao[0], bao[1]) : ''}${du || het ? kq(du, `${du ? '<b>Đủ rồi.</b> ' : ''}Có ${D.size} đồng phân cấu tạo${hh ? `, tính cả đồng phân hình học là ${D.size + hh}` : ''}.`) : ''}<div class="mp-hang">${du ? '' : nut('kt', '', 'Thêm vào danh sách') + nut('het', '', het ? 'Ẩn chất còn thiếu' : 'Xem chất còn thiếu')}${nut('lai', '', 'Làm lại')}</div><div class="dh-luoi">${tim.map(k => the(k)).join('')}${het ? [...D.keys()].filter(k => !tim.includes(k)).map(k => the(k, true)).join('') : ''}</div></div>`; };
  const bo = nghe(el, (k, v) => {
    if (k === 'de') { i = +v; moi(); } else if (k === 'lai') moi(); else if (k === 'het') het = !het;
    else if (k === 'kt') { const m = B.lay(), kh = khoaPT(m), g = congThucPT([...D.values()][0]); if (tim.includes(kh)) bao = [false, `Trùng với chất số ${tim.indexOf(kh) + 1} (${datTen(m).ten}), chỉ khác cách vẽ.`]; else if (D.has(kh)) { tim.push(kh); bao = [true, `Chất số ${tim.length}: <b>${datTen(m).ten}</b>.`]; B.xuLy('trang'); } else bao = [false, congThucPT(m) === g ? 'Đúng công thức phân tử nhưng không thuộc loại hợp chất đề hỏi.' : `Chất đang vẽ là ${congThucPT(m)}, đề cần ${g}.`]; }
    else if (B.xuLy(k, v)) bao = null; ve();
  }); moi(); ve(); return bo;
}

// ---------- 4. Bang ten phai nho, che cot de tu kiem tra
const S = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec'], NHO = ['', 'Mẹ', 'Em', 'Phải', 'Bón', 'Phân', 'Hoá', 'Học', 'Ở', 'Ngoài', 'Đồng'];
export const BANG = {
  'Phần nền': { cot: ['Số C', 'Phần nền', 'Alkane', 'Mẹo nhớ'], h: S.slice(1).map((x, i) => [i + 1, x, x + 'ane', NHO[i + 1]]) },
  'Gốc hydrocarbon': { cot: ['Công thức', 'Tên hay dùng', 'Tên thay thế'], h: [['CH₃–', 'methyl', 'methyl'], ['CH₃–CH₂–', 'ethyl', 'ethyl'], ['CH₃–CH₂–CH₂–', 'propyl', 'propyl'], ['(CH₃)₂CH–', 'isopropyl', 'propan-2-yl'], ['CH₃–CH₂–CH₂–CH₂–', 'butyl', 'butyl'], ['(CH₃)₂CH–CH₂–', 'isobutyl', '2-methylpropyl'], ['CH₃–CH₂–CH(CH₃)–', 'sec-butyl', 'butan-2-yl'], ['(CH₃)₃C–', 'tert-butyl', '2-methylpropan-2-yl'], ['(CH₃)₃C–CH₂–', 'neopentyl', '2,2-dimethylpropyl'], ['CH₂=CH–', 'vinyl', 'ethenyl'], ['CH₂=CH–CH₂–', 'allyl', 'prop-2-enyl'], ['C₆H₅–', 'phenyl', 'phenyl'], ['C₆H₅–CH₂–', 'benzyl', 'phenylmethyl']] },
  'Đuôi theo loại': { cot: ['Loại hợp chất', 'Dấu hiệu trong tên', 'Ví dụ'], h: [['Alkane', '-ane', 'CH₃–CH₂–CH₃: propane'], ['Alkene', '-ene', 'CH₂=CH–CH₃: propene'], ['Alkyne', '-yne', 'CH≡C–CH₃: propyne'], ['Dẫn xuất halogen', 'fluoro-, chloro-, bromo-, iodo-', 'CH₃–CHCl–CH₃: 2-chloropropane'], ['Alcohol', '-ol', 'CH₃–CH(OH)–CH₃: propan-2-ol'], ['Alcohol đa chức', '-diol, -triol', 'HO–CH₂–CH₂–OH: ethane-1,2-diol'], ['Aldehyde', '-al', 'CH₃–CH₂–CHO: propanal'], ['Ketone', '-one', 'CH₃–CO–CH₂–CH₂–CH₃: pentan-2-one'], ['Carboxylic acid', '-oic acid', 'CH₃–CH₂–COOH: propanoic acid']] },
};
[['Tên thường: hydrocarbon', 0, 13], ['Tên thường: halogen, alcohol, phenol', 13, TEN_THUONG.findIndex(x => x[0] === 'C=O')], ['Tên thường: carbonyl, acid', TEN_THUONG.findIndex(x => x[0] === 'C=O'), 99]].forEach(([t, a, b]) => { BANG[t] = { cot: ['Công thức', 'Tên thay thế', 'Tên thường hoặc gốc – chức'], h: TEN_THUONG.slice(a, b).map(([s, x, y]) => { const m = doc(s); return [vongThom(m).size && nhomVong(m).filter(Boolean).length > 1 ? veCT(m, { ti: 0.62 }) : thuGon(m), datTen(m).ten, [x, y].filter(Boolean).join(', ')]; }) }; });
export function ganBangTen(el) {
  let t = 'Phần nền', che = -1; const mo = new Set();
  const ve = () => { const B = BANG[t]; el.innerHTML = `<div class="mp"><div class="mp-hang">${Object.keys(BANG).map(x => nut('t', x, x, x === t)).join('')}</div><div class="mp-hang"><b>Che để tự nhớ:</b>${B.cot.map((c, i) => nut('che', i, c, i === che)).join('')}</div>${che >= 0 ? '<p class="mp-nho">Tự nhớ rồi bấm vào ô để mở.</p>' : ''}<div class="mp-o mp-cuon dh-bang"><table class="mp-bang"><thead><tr>${B.cot.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${B.h.map((r, i) => `<tr>${r.map((x, j) => `<td>${j === che && !mo.has(i) ? `<button type="button" class="mp-nut dh-che" data-k="mo" data-v="${i}">Mở</button>` : j ? `<b>${x}</b>` : x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`; };
  const bo = nghe(el, (k, v) => { if (k === 't') { t = v; mo.clear(); che = -1; } if (k === 'che') { che = che === +v ? -1 : +v; mo.clear(); } if (k === 'mo') mo.add(+v); ve(); }); ve(); return bo;
}

// ---------- 5. Doan san pham cho dan xuat halogen, alcohol, phenol, carbonyl, acid
const sao = m => ({ a: m.a.slice(), b: m.b.map(x => x.slice()) }), bot = (m, i) => ({ a: m.a.filter((_, x) => x !== i), b: m.b.filter(([x, y]) => x !== i && y !== i).map(([x, y, o]) => [x - (x > i), y - (y > i), o]) });
const viTriNhom = (m, l) => { const k = ke(m); return m.a.findIndex((x, i) => (l === 'X' ? /^(Cl|Br)$/.test(x) : x === 'O' && k[i].length === 1 && k[i][0][1] === (l === '=O' ? 2 : 1))); };
function tachNhom(m, g) { // tach nhom g cung H o carbon ben canh: [[bac, san pham]]
  const k = ke(m), c = k[g][0][0], r = new Map(); k[c].forEach(([j]) => { if (m.a[j] !== 'C' || soH(m, j, k) < 1 || vongThom(m).has(j)) return; const s = sao(m); s.b.find(([x, y]) => (x === c && y === j) || (x === j && y === c))[2] = 2; const p = bot(s, g); const h = khoaPT(p), b = bacC(m, j); if (!r.has(h) || r.get(h)[0] < b) r.set(h, [b, p]); }); return [...r.values()].sort((a, b) => b[0] - a[0]); }
const doiO = (m, i, o) => { const s = sao(m); s.b.find(b => b[0] === i || b[1] === i)[2] = o; return s; }, thay = (m, i, x) => { const s = sao(m); s.a[i] = x; return s; }, themN = (m, i, x, o = 1) => { const s = sao(m); s.a.push(x); s.b.push([i, s.a.length - 1, o]); return s; };
const ghepM = (a, b, i, j) => ({ a: [...a.a, ...b.a], b: [...a.b, ...b.b.map(([x, y, o]) => [x + a.a.length, y + a.a.length, o]), [i, j + a.a.length, 1]] });
export const PHAN_UNG = {
  nuoc: ['NaOH, H₂O, t°', m => { const x = viTriNhom(m, 'X'), c = ke(m)[x][0][0]; if (vongThom(m).has(c)) return { sp: null, nhieu: [thay(m, x, 'O')], vi: 'Halogen gắn thẳng vào vòng benzene rất khó bị thế, NaOH loãng đun nóng không đủ.' }; return { sp: thay(m, x, 'O'), nhieu: tachNhom(m, x).map(y => y[1]), vi: 'Trong nước xảy ra phản ứng thế: OH thay chỗ halogen.' }; }],
  con: ['NaOH, C₂H₅OH, t°', m => { const x = viTriNhom(m, 'X'), t = tachNhom(m, x); return { sp: t[0][1], nhieu: [thay(m, x, 'O'), ...t.slice(1).map(y => y[1])], vi: t.length > 1 ? 'Trong ethanol xảy ra phản ứng tách. Zaitsev: H tách ở carbon bên cạnh có bậc cao hơn.' : 'Trong ethanol xảy ra phản ứng tách HX tạo alkene.' }; }],
  tach: ['H₂SO₄ đặc, 170 °C', m => { const x = viTriNhom(m, 'OH'), t = tachNhom(m, x); if (!t.length) return { sp: null, vi: 'Không có H ở carbon bên cạnh nên không tách nước thành alkene được.' }; return { sp: t[0][1], nhieu: [...t.slice(1).map(y => y[1]), ether(m, x)], vi: t.length > 1 ? 'Tách nước tạo alkene. Zaitsev: OH tách cùng H ở carbon bên cạnh có bậc cao hơn.' : 'Ở 170 °C một phân tử alcohol tách một phân tử nước, tạo alkene.' }; }],
  ete: ['H₂SO₄ đặc, 140 °C', m => { const x = viTriNhom(m, 'OH'); return { sp: ether(m, x), nhieu: tachNhom(m, x).map(y => y[1]), vi: 'Ở 140 °C hai phân tử alcohol tách một phân tử nước, tạo ether.' }; }],
  cuo: ['CuO, t°', m => { const x = viTriNhom(m, 'OH'), c = ke(m)[x][0][0], h = soH(m, c); if (!h) return { sp: null, nhieu: tachNhom(m, x).map(y => y[1]), vi: 'Alcohol bậc III: carbon mang OH không còn H nên không bị CuO oxi hoá.' }; const p = doiO(m, x, 2); return { sp: p, nhieu: [h > 1 ? themN(p, c, 'O') : tachNhom(m, x)[0] && tachNhom(m, x)[0][1]].filter(Boolean), vi: h > 1 ? 'Alcohol bậc I bị oxi hoá thành aldehyde.' : 'Alcohol bậc II bị oxi hoá thành ketone.' }; }],
  brom: ['Nước bromine', m => { if (loaiNhom(m).has('al')) { const k = ke(m), c = m.a.findIndex((x, i) => x === 'C' && soH(m, i, k) >= 1 && k[i].some(([j, o]) => m.a[j] === 'O' && o === 2)); return { sp: themN(m, c, 'O'), nhieu: [], vi: 'Nước bromine oxi hoá aldehyde thành carboxylic acid.' }; } if (loaiNhom(m).has('phenol')) { const d = datTen(m).mach, k = ke(m); let s = sao(m); [1, 3, 5].forEach(i => { if (k[d[i]].length === 2) s = themN(s, d[i], 'Br'); }); return { sp: s, nhieu: [themN(m, d[2], 'Br')], vi: 'Nhóm OH làm vòng dễ bị thế: bromine thế vào các vị trí 2, 4, 6 còn trống, tạo kết tủa trắng.' }; } return { sp: null, vi: 'Không có nhóm –CHO, cũng không phải phenol hay chất có C=C nên không phản ứng.' }; }],
  khu: ['NaBH₄', m => { const x = viTriNhom(m, '=O'); return { sp: doiO(m, x, 1), nhieu: [], vi: loaiNhom(m).has('al') ? 'Aldehyde bị khử thành alcohol bậc I.' : 'Ketone bị khử thành alcohol bậc II.' }; }],
  tollens: ['Thuốc thử Tollens, rồi acid hoá', m => { if (!loaiNhom(m).has('al')) return { sp: null, vi: 'Ketone không bị thuốc thử Tollens oxi hoá.' }; const r = PHAN_UNG.brom[1](m); return { ...r, vi: 'Aldehyde bị oxi hoá thành muối ammonium, thêm acid thu được carboxylic acid. Ag bám thành lớp gương.' }; }],
  hcn: ['HCN', m => { const x = viTriNhom(m, '=O'), c = ke(m)[x][0][0]; return { sp: themN(doiO(m, x, 1), c, 'CN'), nhieu: [doiO(m, x, 1)], vi: 'HCN cộng vào C=O: H vào O, CN vào C, tạo cyanohydrin.' }; }],
  este: ['C₂H₅OH, H₂SO₄ đặc, t°', m => { const x = viTriNhom(m, 'OH'); return { sp: ghepM(m, doc('CC'), x, 0), nhieu: [ghepM(m, doc('C'), x, 0)], vi: 'Phản ứng ester hoá: acid mất OH, alcohol mất H, hai phần còn lại nối với nhau.' }; }],
};
const ether = (m, x) => { const k = ke(m), c = k[x][0][0], g = bot(m, x); return ghepM(m, g, x, c - (c > x)); };
export const BO_PU = {
  alcohol_phenol: [['CCBr', 'nuoc con'], ['CC(Br)CC', 'nuoc con'], ['CC(C)(Br)CC', 'nuoc con'], ['Clc1ccccc1', 'nuoc'], ['CCO', 'tach ete cuo'], ['CO', 'tach ete cuo'], ['CC(O)C', 'tach ete cuo'], ['CC(O)CC', 'tach cuo'], ['CC(C)CO', 'tach cuo'], ['CC(C)(C)O', 'tach cuo'], ['CC(O)C(C)C', 'tach cuo'], ['OCc1ccccc1', 'cuo'], ['Oc1ccccc1', 'brom'], ['Oc1ccc(C)cc1', 'brom']],
  carbonyl_acid: [['CC=O', 'khu tollens brom hcn'], ['CCC=O', 'khu tollens brom hcn'], ['CC(C)C=O', 'khu tollens brom'], ['O=Cc1ccccc1', 'khu tollens'], ['CC(=O)C', 'khu tollens brom hcn'], ['CCC(=O)C', 'khu tollens hcn'], ['CCC(=O)CC', 'khu brom'], ['CC(=O)O', 'este'], ['CCC(=O)O', 'este'], ['CC(C)C(=O)O', 'este'], ['O=C(O)c1ccccc1', 'este']],
};
export function luaChon(m, r) { // toi da 4 lua chon khac nhau, luon co "Khong phan ung"
  const k = new Map(), them = x => { if (x && hopLe(x) && vongThom(x).size < 7 && (datTen(x) || x.a.includes('CN')) && khoaPT(x) !== khoaPT(m)) k.set(khoaPT(x), x); }; them(r.sp); (r.nhieu || []).forEach(them);
  const s = loaiNhom(m), x = viTriNhom(m, 'OH'), y = viTriNhom(m, '=O'); if (k.size < 3 && y >= 0 && !s.has('acid')) { them(doiO(m, y, 1)); if (s.has('al')) them(themN(m, ke(m)[y][0][0], 'O')); } if (k.size < 3 && s.has('ol')) { const t = tachNhom(m, x); t.forEach(z => them(z[1])); them(ether(m, x)); them(bot(m, x)); } if (k.size < 3 && s.has('acid')) them(bot(m, x)); if (k.size < 3 && y >= 0) them(bot(m, y)); if (k.size < 3 && viTriNhom(m, 'X') >= 0) them(bot(m, viTriNhom(m, 'X'))); if (k.size < 2 && s.has('phenol')) them(bot(m, x));
  return [...k.values()].slice(0, 3); }
export const ganDoanSP = tro => el => {
  const D = BO_PU[tro]; let i = 0, t = '', ds, r, m, tl = null; const moi = (j, p) => { i = j; m = doc(D[i][0]); t = p || D[i][1].split(' ')[0]; r = PHAN_UNG[t][1](m); ds = boTron([...luaChon(m, r), null]); tl = null; };
  const khoaD = x => x ? khoaPT(x) : 'ko', ten = x => x ? (datTen(x) || { ten: '' }).ten || 'cyanohydrin' : '';
  const ve = () => { el.innerHTML = `<div class="mp"><div class="mp-nhan">Chất</div><div class="mp-hang">${D.map(([s], j) => nut('c', j, datTen(doc(s)).ten, j === i)).join('')}</div><div class="mp-nhan">Tác nhân</div><div class="mp-hang">${D[i][1].split(' ').map(x => nut('t', x, PHAN_UNG[x][0], x === t)).join('')}</div><div class="mp-o mp-giua"><div class="mp-tt">${datTen(m).ten}</div>${veCT(m, { ti: 1.1 })}</div><div class="mp-nhan">Sản phẩm hữu cơ chính là chất nào?</div><div class="mp-luoi">${ds.map((x, j) => { const d = khoaD(x) === khoaD(r.sp); return `<button type="button" class="mp-the dh-lc${tl !== null ? d ? ' mp-dung' : tl === j ? ' mp-sai' : '' : ''}" data-k="d" data-v="${j}" ${tl !== null ? 'disabled' : ''}>${x ? veCT(x, { ti: 0.95 }) : 'Không phản ứng'}${tl !== null && x ? `<span>${ten(x)}</span>` : ''}</button>`; }).join('')}</div>${tl !== null ? kq(khoaD(ds[tl]) === khoaD(r.sp), `<b>${khoaD(ds[tl]) === khoaD(r.sp) ? 'Đúng.' : 'Chưa đúng.'}</b> ${r.vi}`) + `<div class="mp-hang">${nut('sau', '', 'Câu khác')}</div>` : ''}</div>`; };
  moi(0); const bo = nghe(el, (k, v) => { if (k === 'c') moi(+v); if (k === 't') moi(i, v); if (k === 'd') tl = +v; if (k === 'sau') { const p = D[i][1].split(' '), j = p.indexOf(t); if (j < p.length - 1) moi(i, p[j + 1]); else moi((i + 1) % D.length); } ve(); }); ve(); return bo;
};

// ---------- 6. Sap xep nhiet do soi
export const SOI = [
  { t: 'Bốn nhóm chức', ds: [['CCCC', -0.5], ['CCC=O', 49], ['CCCO', 97], ['CC(=O)O', 118]], vi: 'Phân tử khối gần bằng nhau (58 đến 60). Acid tạo liên kết hydrogen bền nhất, rồi đến alcohol. Aldehyde phân cực nhưng không tạo liên kết hydrogen với nhau. Alkane gần như không phân cực.' },
  { t: 'C₅H₁₂ và C₆H₁₄', ds: [['CC(C)(C)C', 10], ['CC(C)CC', 28], ['CCCCC', 36], ['CCCCCC', 69]], vi: 'Cùng số C thì mạch càng nhánh, các phân tử tiếp xúc càng ít, sôi càng thấp. Thêm C thì sôi cao hơn.' },
  { t: 'Đổi halogen', ds: [['CCF', -38], ['CCCl', 12], ['CCBr', 38], ['CCI', 72]], vi: 'Từ F đến I phân tử khối tăng, lực van der Waals mạnh dần.' },
  { t: 'Dãy alcohol', ds: [['CO', 65], ['CCO', 78], ['CCCO', 97], ['CCCCO', 118]], vi: 'Cùng có một nhóm OH, mạch carbon dài hơn thì sôi cao hơn.' },
  { t: 'Số nhóm OH', ds: [['CCC', -42], ['CCCO', 97], ['OCCO', 197], ['OCC(O)CO', 290]], vi: 'Càng nhiều nhóm OH, càng nhiều liên kết hydrogen giữa các phân tử.' },
  { t: 'Có vòng benzene', ds: [['c1ccccc1', 80], ['Cc1ccccc1', 111], ['Oc1ccccc1', 182], ['O=C(O)c1ccccc1', 249]], vi: 'Phenol và benzoic acid có liên kết hydrogen, benzene và toluene thì không.' },
];
export function ganNhietDoSoi(el) {
  let i = 0, c = [], xong = false, tt; const moi = j => { i = j; c = []; xong = false; do { tt = boTron([0, 1, 2, 3]); } while (tt.every((x, k) => x === k)); }; const so = x => String(x).replace('-', '−').replace('.', ',');
  const ve = () => { const d = SOI[i], M = doc, dung = c.every((x, j) => x === j); el.innerHTML = `<div class="mp"><div class="mp-hang">${SOI.map((x, j) => nut('de', j, x.t, j === i)).join('')}</div><div class="mp-hoi">Bấm các chất theo thứ tự nhiệt độ sôi <b>tăng dần</b>.</div><div class="dh-bon">${tt.map(x => { const m = M(d.ds[x][0]), v = c.indexOf(x); return `<button type="button" class="mp-the dh-lc${v >= 0 ? ' dh-chon' : ''}${xong ? v === x ? ' mp-dung' : ' mp-sai' : ''}" data-k="c" data-v="${x}" ${xong ? 'disabled' : ''}><i class="dh-stt">${v >= 0 ? v + 1 : ''}</i>${veCT(m, { ti: 0.95 })}<span>${m.a.length === 6 && vongThom(m).size ? 'benzene' : datTen(m).ten}</span></button>`; }).join('')}</div>${xong ? kq(dung, `<b>${dung ? 'Đúng.' : 'Chưa đúng.'}</b> ${d.vi}`) + `<div class="mp-o dh-cot">${d.ds.map(([s, n]) => { const m = M(s), lo = Math.min(...d.ds.map(x => x[1])), hi = Math.max(...d.ds.map(x => x[1])); return `<div><span>${m.a.length === 6 && vongThom(m).size ? 'benzene' : datTen(m).ten}</span><i style="width:${Math.round(8 + 60 * (n - lo) / (hi - lo))}%"></i><b>${so(n)} °C</b></div>`; }).join('')}</div>` : ''}<div class="mp-hang">${xong ? nut('lai', '', 'Làm lại') + nut('sau', '', 'Bộ khác') : nut('kt', '', 'Kiểm tra', false, c.length < 4 ? 'disabled' : '') + nut('lai', '', 'Chọn lại')}</div></div>`; };
  moi(0); const bo = nghe(el, (k, v) => { if (k === 'de') moi(+v); if (k === 'sau') moi((i + 1) % SOI.length); if (k === 'lai') moi(i); if (k === 'c') { const x = +v; c = c.includes(x) ? c.filter(y => y !== x) : [...c, x]; } if (k === 'kt') xong = true; ve(); }); ve(); return bo;
}
export const MO_PHONG_HC = {
  danh_phap_hc: [['Gọi tên từng bước', ganGoiTen], ['Vẽ theo tên', ganVeTheoTen], ['Tìm đủ đồng phân', ganDongPhan], ['Bảng tên cần nhớ', ganBangTen]],
  alcohol_phenol: [['Đoán sản phẩm', ganDoanSP('alcohol_phenol')], ['Nhiệt độ sôi', ganNhietDoSoi]],
  carbonyl_acid: [['Đoán sản phẩm', ganDoanSP('carbonyl_acid')], ['Nhiệt độ sôi', ganNhietDoSoi]],
};