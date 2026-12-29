// Danh phap lop 7 den 10. Moi manh cua cong thuc va cua ten mang mot chu cai loai; cung loai thi cung mau.
// Cu phap: "k:Fe2 o:O3". Dau _ trong mot manh la dau cach, "_" dung rieng la dau cach giua hai tu, "~" mo dau nhan duoi manh.
export const LOAI = { k: 'kim loại', h: 'hóa trị', t: 'tiền tố', p: 'phi kim', g: 'gốc', d: 'đuôi', o: 'oxide', b: 'nhóm OH', a: 'acid', x: 'hydrogen', c: 'mạch C', y: '' };
const thoat = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const tachManh = (s) => (s || '').split(' ').filter(Boolean).map((m) => {
  if (m === '_') return { l: '', s: ' ' };
  const i = m.indexOf(':'), [chu, nhan] = m.slice(i + 1).split('~');
  return { l: m.slice(0, i), s: chu.replace(/_/g, ' '), n: nhan && nhan.replace(/_/g, ' ') };
});
export const chuTen = (s) => tachManh(s).map((m) => m.s).join('');
const SO = '₀₁₂₃₄₅₆₇₈₉';
// Chi so duoi: so dung sau chu cai hoac dau dong ngoac
export const chuCT = (s) => tachManh(s).map((m) => m.s).join('').replace(/([A-Za-z)\]])(\d+)/g, (_, a, b) => a + [...b].map((x) => SO[x]).join('')).replace(/\)n/g, ')ₙ');
const htmlCT = (s) => thoat(s).replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>').replace(/\)n$/, ')<sub>n</sub>').replace(/\^([0-9]?[+−])/g, '<sup>$1</sup>');
// Dong chu thuong co lan cong thuc: "2 nhom OH, NH4^+"
export const veChu = (s) => thoat(s).replace(/(^|\s)-(?=[a-z])/g, '$1\u2011').replace(/\b((?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+)(\^\d?[+−])?/g, (m) => /\d|\^/.test(m) ? htmlCT(m) : m).replace(/CnH2n\+2/g, 'C<sub>n</sub>H<sub>2n+2</sub>').replace(/CnH<sub>2<\/sub>n(\+2)?/g, (_, a) => 'C<sub>n</sub>H<sub>2n' + (a || '') + '</sub>');
export const veCT = (s) => '<span class="dp-ct">' + tachManh(s).map((m) => '<span class="dp-' + m.l + '">' + htmlCT(m.s) + '</span>').join('') + '</span>';
// nhan = false: chi mau, khong co chu nho ben duoi
export const veTen = (s, nhan = true) => {
  const tu = [[]];
  tachManh(s).forEach((m) => (m.l ? tu[tu.length - 1].push(m) : tu.push([])));
  return '<span class="dp-ten" lang="en" aria-label="' + thoat(chuTen(s)) + '">' + tu.map((t) => '<span class="dp-tu" aria-hidden="true"><b>' + t.map((m) => '<span class="dp-' + m.l + '">' + thoat(m.s) + '</span>').join('') + '</b>' + (nhan ? '<small lang="vi">' + t.map((m) => '<i class="dp-' + m.l + '">' + veChu(m.n ?? LOAI[m.l]) + '</i>').join(' + ') + '</small>' : '') + '</span>').join(' ') + '</span>';
};
export const veMau = (s) => '<span class="dp-mau">' + tachManh(s).map((m) => (m.l ? '<span class="dp-' + m.l + '">' + thoat(m.s) + '</span>' : '<i></i>')).join('') + '</span>';

// ---------- Cong thuc cau tao day du, ve chu va net nhu sach ----------
const MACH = '#6D28D9', DUOI = '#15703A', H = '#64748B';
export function hinhCauTao(ma) {
  if (!ma) return '';
  const [kieu, sn] = ma.split(':'), n = +sn || 2, d = 58, A = [], B = [];
  const at = (s, x, y, m) => A.push({ s, x, y, m }) - 1, nut = (i, j, b = 1, m = H) => B.push([i, j, b, m]);
  const hy = (i, dx, dy) => nut(i, at('H', A[i].x + dx, A[i].y + dy, H));
  const C = (x) => at('C', x, 0, MACH);
  if (kieu === 'alkene') {
    const a = C(0), b = C(d * 1.15); nut(a, b, 2, DUOI);
    hy(a, -38, -40); hy(a, -38, 40); hy(b, 38, -40);
    if (n === 2) hy(b, 38, 40);
    else { const c = at('C', A[b].x + 42, 44, MACH); nut(b, c, 1, MACH); hy(c, d, 0); hy(c, 0, d); hy(c, 42, -40); }
  } else {
    const c = []; const soC = kieu === 'este' ? 2 : n;
    for (let i = 0; i < soC; i++) { c.push(C(i * d)); if (i) nut(c[i - 1], c[i], 1, MACH); }
    const cuoi = c[soC - 1], acid = kieu === 'acid' || kieu === 'este';
    c.forEach((i) => { if (acid && i === cuoi) return; hy(i, 0, -d); hy(i, 0, d); });
    hy(c[0], -d, 0);
    if (kieu === 'alkane') hy(cuoi, d, 0);
    else {
      if (acid) nut(cuoi, at('O', A[cuoi].x, -d, DUOI), 2, DUOI);
      const o = at('O', A[cuoi].x + d, 0, DUOI); nut(cuoi, o, 1, DUOI);
      if (kieu === 'este') { let t = o; for (let i = 0; i < 2; i++) { const e = at('C', A[t].x + d, 0, '#1D4ED8'); nut(t, e, 1, '#1D4ED8'); hy(e, 0, -d); hy(e, 0, d); t = e; } hy(t, d, 0); }
      else nut(o, at('H', A[o].x + d, 0, DUOI), 1, DUOI);
    }
  }
  const X = A.map((a) => a.x), Y = A.map((a) => a.y), x0 = Math.min(...X) - 16, y0 = Math.min(...Y) - 16, W = Math.max(...X) + 16 - x0, K = Math.max(...Y) + 16 - y0;
  const net = B.map(([i, j, b, m]) => { const a = A[i], c = A[j], L = Math.hypot(c.x - a.x, c.y - a.y), u = (c.x - a.x) / L, v = (c.y - a.y) / L;
    return (b === 2 ? [-3.4, 3.4] : [0]).map((k) => '<line x1="' + (a.x + u * 14 - v * k).toFixed(1) + '" y1="' + (a.y + v * 14 + u * k).toFixed(1) + '" x2="' + (c.x - u * 14 - v * k).toFixed(1) + '" y2="' + (c.y - v * 14 + u * k).toFixed(1) + '" stroke="' + m + '" stroke-width="2.4" stroke-linecap="round"/>').join(''); }).join('');
  return '<svg class="dp-hinh" viewBox="' + [x0, y0, W, K].map((z) => +z.toFixed(1)).join(' ') + '" style="max-width:' + Math.round(W * 1.15) + 'px" role="img" aria-label="Công thức cấu tạo">' + net + A.map((a) => '<text x="' + a.x + '" y="' + (a.y + 7.5) + '" text-anchor="middle" font-size="21" font-weight="' + (a.s === 'H' && a.m === H ? 500 : 700) + '" fill="' + a.m + '">' + a.s + '</text>').join('') + '</svg>';
}

// ---------- Ghep ten hop chat vo co (lop 8, 10) ----------
export const CATION = [['Na', 'sodium', 1], ['K', 'potassium', 1], ['Ag', 'silver', 1], ['Mg', 'magnesium', 2], ['Ca', 'calcium', 2], ['Ba', 'barium', 2], ['Zn', 'zinc', 2], ['Al', 'aluminium', 3], ['Fe', 'iron', 2, 'II'], ['Fe', 'iron', 3, 'III'], ['Cu', 'copper', 2, 'II'], ['NH4', 'ammonium', 1], ['H', 'acid', 1]];
export const ANION = [['O', 'o:oxide', 2, 'o', ''], ['OH', 'b:hydroxide', 1, 'b', ''], ['Cl', 'p:chlor d:ide', 1, 'p', 'x:hydro p:chlor d:ic'], ['S', 'p:sulf d:ide', 2, 'p', 'x:hydro p:sulfur d:ic'], ['NO3', 'p:nitr d:ate', 1, 'p', 'p:nitr d:ic'], ['SO4', 'p:sulf d:ate', 2, 'p', 'p:sulfur d:ic'], ['SO3', 'p:sulf d:ite', 2, 'p', 'p:sulfur d:ous'], ['CO3', 'p:carbon d:ate', 2, 'p', 'p:carbon d:ic'], ['PO4', 'p:phosph d:ate', 3, 'p', 'p:phosphor d:ic'], ['HCO3', 'x:hydrogen p:carbon d:ate', 1, 'p', '']];
// Chat khong gap hoac khong ben: van cho xem ten nhung phai bao
const KHONG = { O: ['NH4'], OH: ['Ag', 'NH4'], CO3: ['Al3', 'Fe3', 'Cu2'], SO3: ['Al3', 'Fe3', 'Cu2'], HCO3: ['Ag1', 'Al3', 'Fe2', 'Fe3', 'Cu2', 'Zn2'], S: ['Al3', 'Fe3'] };
const LM = ['', 'I', 'II', 'III'], ucln = (a, b) => (b ? ucln(b, a % b) : a);
export function ghepTen(k, g) {
  const acid = k[0] === 'H';
  if (acid && !g[4]) return null;
  const u = ucln(k[2], g[2]), m = g[2] / u, n = k[2] / u;
  const boc = (s, c, i) => (i > 1 ? (/[A-Z].*[A-Z]/.test(s) ? '(' + s + ')' : s) + i : s);
  const ct = (acid ? 'x:' : 'k:') + boc(k[0], k, m) + ' ' + g[3] + ':' + boc(g[0], g, n);
  const ten = acid ? g[4] + ' _ a:acid~acid' : 'k:' + k[1] + (k[0] === 'NH4' ? '~nhóm_NH4' : '') + (k[3] ? ' h:(' + k[3] + ')' : '') + ' _ ' + g[1];
  const buoc = [k[0] + ' hóa trị ' + LM[k[2]] + ', ' + g[0] + ' hóa trị ' + LM[g[2]] + ': ' + m + ' × ' + LM[k[2]] + ' = ' + n + ' × ' + LM[g[2]] + '.'];
  if (acid) buoc.push(g[4].startsWith('x:hydro') ? 'Gốc không có oxygen: hydro ở đầu, đuôi -ic.' : 'Gốc có oxygen: ' + (g[4].endsWith('ous') ? 'ít oxygen hơn H2SO4 nên đuôi -ous.' : 'đuôi -ic.'));
  else {
    buoc.push(k[3] ? 'Kim loại này có nhiều hóa trị nên ghi (' + k[3] + ') liền sau tên.' : k[0] === 'NH4' ? 'Nhóm NH4 đọc là ammonium.' : 'Kim loại này chỉ có một hóa trị nên không ghi.');
    if (m > 1 || n > 1) buoc.push('Không đọc các chỉ số trong công thức.');
  }
  const ds = KHONG[g[0]] || [];
  return { ct, ten, buoc, khongBen: !acid && (ds.includes(k[0]) || ds.includes(k[0] + k[2])) };
}

// ---------- Dung ten theo mach carbon (lop 9) ----------
const GOC = { 1: 'meth', 2: 'eth', 3: 'prop', 4: 'but', 5: 'pent' };
export const KIEU_MACH = [['alkane', 'Chỉ liên kết đơn', 1, 5], ['alkene', 'Có một liên kết đôi', 2, 3], ['ol', 'Có nhóm –OH', 1, 2], ['acid', 'Có nhóm –COOH', 1, 2]];
export function dungMach(kieu, n) {
  const c = 'c:' + GOC[n] + '~' + n + '_C', nhom = n === 1 ? 'c:CH3' : 'c:CH3–CH2';
  if (kieu === 'alkane') return { ct: 'c:' + (n === 1 ? 'CH4' : ['CH3', ...Array(n - 2).fill('CH2'), 'CH3'].join('–')), ten: c + ' d:ane~liên_kết_đơn', hinh: 'alkane:' + n };
  if (kieu === 'alkene') return { ct: 'c:CH2 d:= c:CH' + (n === 2 ? '2' : '–CH3'), ten: c + ' d:ylene~liên_kết_đôi', hinh: 'alkene:' + n };
  if (kieu === 'ol') return { ct: nhom + ' a:–OH', ten: 'c:' + GOC[n] + '~gốc_' + n + '_C d:ylic _ a:alcohol~nhóm_–OH', hinh: 'ol:' + n };
  return { ct: (n === 1 ? 'c:H' : 'c:CH3') + ' a:–COOH', ten: 'c:' + (n === 1 ? 'form~1_C' : 'acet~2_C') + ' d:ic _ a:acid~nhóm_–COOH', hinh: 'acid:' + n };
}
// Cat ten thanh the cho kieu choi "Kéo thả ghép tên": them manh nhieu roi TRON, khong bao gio de dung thu tu dap an
export function theGhep(ten, nhieu = [], hat = 1) {
  const m = tachManh(ten), dung = [];
  m.forEach((x) => { if (x.l) dung.push(x.s); else dung[dung.length - 1] += ' '; });
  const co = new Set(dung.map((x) => x.trim())), ds = [...dung, ...nhieu.filter((x) => !co.has(x.trim()))];
  let v = hat * 9301 + 49297;
  for (let lan = 0; lan < 20; lan++) {
    for (let i = ds.length - 1; i > 0; i--) { v = (v * 9301 + 49297) % 233280; const j = v % (i + 1); [ds[i], ds[j]] = [ds[j], ds[i]]; }
    const vt = dung.map((x) => ds.indexOf(x));
    if (dung.length < 2 || vt.some((x, i) => i && x < vt[i - 1])) break;
  }
  return ds;
}