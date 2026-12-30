// Hoat hoa lien ket. Cac ham thuan voi t tu 0 den 1, khong dung toi DOM.
// Quy uoc: electron mang mau cua nguyen tu sinh ra no, chuyen sang dau cung giu mau do.
export const MAU_E = {
  H: '#64748B', He: '#0284C7', Li: '#8E7FD0', Be: '#5F7A1C', B: '#A8404F', C: '#2B3648', N: '#3566DB', O: '#D93A32', F: '#1F9E8F', Ne: '#6366F1',
  Na: '#7C5CE0', Mg: '#C94F8E', Al: '#5F6B7E', Si: '#7A6030', P: '#C2620F', S: '#94700A', Cl: '#2B9348', Ar: '#0E7490', K: '#7C3AED', Ca: '#6B8436',
  Cr: '#64748B', Mn: '#A855F7', Fe: '#B45309', Cu: '#B45F2E', Zn: '#4A5D6B', Br: '#9C4221', I: '#7B2C9E', Ag: '#475569', Xe: '#1D4ED8',
};
// Mo hinh hat cua MOT nguyen tu dung rieng (dung nguyen tu, dong vi, doan nguyen to): mau theo loai hat
export const MAU_HAT = { p: '#C93C1B', n: '#64748B', e: '#FF9F0A' };
// Ban kinh la ti le minh hoa: ion duong nho hon nguyen tu, ion am lon hon nguyen tu.
const NT = {
  Na: { p: 11, lop: [2, 8, 1], r0: [22, 41, 72], r1: [21, 41], q: '⁺' },
  Mg: { p: 12, lop: [2, 8, 2], r0: [21, 38, 63], r1: [20, 36], q: '²⁺' },
  Cl: { p: 17, lop: [2, 8, 7], r0: [19, 35, 52], r1: [20, 40, 68], q: '⁻' },
  O: { p: 8, lop: [2, 6], r0: [20, 42], r1: [22, 58], q: '²⁻' },
};
// chuyen: [nguyen tu nhuong, goc electron, nguyen tu nhan, goc cho trong], goc tinh bang do, 0 la ben phai, 90 la phia duoi
export const CHAT_ION = {
  NaCl: { ten: 'NaCl', nt: ['Na', 'Cl'], chuyen: [[0, 0, 1, 180]], pt: ['Na → Na⁺ + 1e', 'Cl + 1e → Cl⁻', 'Na⁺ + Cl⁻ → NaCl'] },
  MgO: { ten: 'MgO', nt: ['Mg', 'O'], chuyen: [[0, -22.5, 1, 202.5], [0, 22.5, 1, 157.5]], pt: ['Mg → Mg²⁺ + 2e', 'O + 2e → O²⁻', 'Mg²⁺ + O²⁻ → MgO'] },
  MgCl2: { ten: 'MgCl₂', nt: ['Cl', 'Mg', 'Cl'], chuyen: [[1, 180, 0, 0], [1, 0, 2, 180]], pt: ['Mg → Mg²⁺ + 2e', 'Cl + 1e → Cl⁻ (hai nguyên tử Cl)', 'Mg²⁺ + 2Cl⁻ → MgCl₂'] },
  Na2O: { ten: 'Na₂O', nt: ['Na', 'O', 'Na'], chuyen: [[0, 0, 1, 180], [2, 180, 1, 0]], pt: ['Na → Na⁺ + 1e (hai nguyên tử Na)', 'O + 2e → O²⁻', '2Na⁺ + O²⁻ → Na₂O'] },
};
// Moc thoi gian: 0-0,15 chi ra electron; 0,15-0,6 electron bay; 0,6-0,8 thanh ion; 0,8-1 hut nhau
export const MOC = [0.15, 0.6, 0.8];
const doan = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const tron = (a, b, x) => a + (b - a) * x;
const diem = (cx, cy, r, g) => [cx + r * Math.cos(g * Math.PI / 180), cy + r * Math.sin(g * Math.PI / 180)];
const H = 230, Y = 100, HO = 52, LE = 14;

export function trangThaiIon(ma, t) {
  const c = CHAT_ION[ma], bay = doan(t, MOC[0], MOC[1]), ion = doan(t, MOC[1], MOC[2]), hut = doan(t, MOC[2], 1);
  const n = c.nt.length, D = c.nt.map(k => NT[k]);
  const nhuong = c.nt.map((_, i) => c.chuyen.filter(v => v[0] === i).length);
  const nhan = c.nt.map((_, i) => c.chuyen.filter(v => v[2] === i).length);
  // khoang cach luc dau va luc cuoi, tinh theo ban kinh ngoai cung
  const x0 = [], x1 = [];
  D.forEach((d, i) => {
    const a = d.r0[d.r0.length - 1], b = d.r1[d.r1.length - 1];
    x0.push(i ? x0[i - 1] + D[i - 1].r0[D[i - 1].r0.length - 1] + HO + a : LE + a);
    x1.push(i ? x1[i - 1] + D[i - 1].r1[D[i - 1].r1.length - 1] + 18 + b : b);
  });
  const W = x0[n - 1] + D[n - 1].r0[D[n - 1].r0.length - 1] + LE;
  const lech = W / 2 - (x1[0] - D[0].r1[D[0].r1.length - 1] + x1[n - 1] + D[n - 1].r1[D[n - 1].r1.length - 1]) / 2;
  const xong = t >= MOC[1];
  const nguyenTu = D.map((d, i) => {
    const cx = tron(x0[i], x1[i] + lech, hut), laNhuong = nhuong[i] > 0;
    const vong = d.r0.map((r, k) => {
      const con = k < d.r1.length;
      return { r: con ? tron(r, d.r1[k], ion) : r, mo: con ? 1 : 1 - ion, trong: laNhuong && k === d.r0.length - 1 && bay > 0 };
    });
    const e = [];
    d.lop.forEach((so, k) => {
      const ngoai = k === d.lop.length - 1, r = vong[k].r;
      if (!ngoai) { for (let j = 0; j < so; j++) e.push({ p: diem(cx, Y, r, 360 / so * j), ngoai: laNhuong && k === d.lop.length - 2 && xong }); return; }
      if (laNhuong) return;
      // 8 vi tri lop ngoai cua phi kim, bo cac cho trong
      const goc = c.chuyen.filter(v => v[2] === i).map(v => (v[3] + 360) % 360), goc0 = goc[0] % 45;
      for (let j = 0; j < 8; j++) { const g = goc0 + 45 * j; if (!goc.includes(g)) e.push({ p: diem(cx, Y, r, g), ngoai: true }); }
    });
    const doi = laNhuong ? -nhuong[i] : nhan[i], kh = c.nt[i];
    const lop = xong ? (laNhuong ? d.lop.slice(0, -1) : [...d.lop.slice(0, -1), 8]) : d.lop;
    return { kh, mau: MAU_E[kh], cx, cy: Y, vong, e, nhan: kh + (xong ? d.q : ''), cauHinh: '(' + lop.join(', ') + ')', dem: d.p + 'p · ' + (d.p + (xong ? doi : 0)) + 'e', laIon: xong };
  });
  const electron = c.chuyen.map(([a, ga, b, gb], k) => {
    const A = nguyenTu[a], B = nguyenTu[b];
    const p = diem(A.cx, Y, A.vong[A.vong.length - 1].r, ga), q = diem(B.cx, Y, B.vong[B.vong.length - 1].r, gb);
    const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + (k % 2 && c.nt.length === 2 ? 44 : -44)];
    const tai = s => [0, 1].map(z => (1 - s) ** 2 * p[z] + 2 * s * (1 - s) * m[z] + s * s * q[z]);
    return { mau: MAU_E[A.kh], p: tai(bay), tu: p, den: q, giua: m, vet: bay > 0 && bay < 1 ? [0.06, 0.12, 0.18].map(z => tai(Math.max(0, bay - z))) : [], choTrong: bay < 1, nhay: t < MOC[0] };
  });
  const pha = t < MOC[0] ? 0 : t < MOC[1] ? 1 : t < MOC[2] ? 2 : 3;
  return { W, H, nguyenTu, electron, pha, hut };
}

export function loiThoaiIon(ma, pha) {
  const c = CHAT_ION[ma], kl = c.nt[c.chuyen[0][0]], pk = c.nt[c.chuyen[0][2]];
  const moi = c.chuyen.filter(v => v[0] === c.chuyen[0][0]).length, can = c.chuyen.filter(v => v[2] === c.chuyen[0][2]).length;
  return [
    `${kl} có ${moi} electron lớp ngoài cùng dễ nhường. ${pk} còn thiếu ${can} electron để đủ 8.`,
    `Electron rời ${kl} và chuyển hẳn sang ${pk}.`,
    `${kl} mất electron thành ion dương ${kl}${NT[kl].q}. ${pk} nhận electron thành ion âm ${pk}${NT[pk].q}.`,
    `Hai loại ion trái dấu hút nhau bằng lực tĩnh điện, đó là liên kết ion.`,
  ][pha];
}

// ===== Gop chung va cho nhan electron =====
// g: goc noi toi nguyen tu ben canh (0 ben phai, 90 phia duoi); so: so cap electron chung; cho: ca cap do nguyen tu giua dua ra; san: da co tu truoc
// Ban kinh chon sao cho vung chung chi cham lop ngoai cung, khong cham vong va electron cua lop trong.
const V = { H: [1, [40]], C: [4, [20, 52]], N: [5, [20, 51]], O: [6, [20, 50]], Cl: [7, [18, 32, 64]] };
const TRONG = { H: [], C: [2], N: [2], O: [2], Cl: [2, 8] };
export const CHAT_CHUNG = {
  H2: { ten: 'H₂', giua: 'H', canh: [['H', 0, 1]] },
  Cl2: { ten: 'Cl₂', giua: 'Cl', canh: [['Cl', 0, 1]] },
  HCl: { ten: 'HCl', giua: 'Cl', canh: [['H', 180, 1]], lech: 1 },
  O2: { ten: 'O₂', giua: 'O', canh: [['O', 0, 2]] },
  N2: { ten: 'N₂', giua: 'N', canh: [['N', 0, 3]] },
  H2O: { ten: 'H₂O', giua: 'O', canh: [['H', 142.25, 1], ['H', 37.75, 1]], doi: [235, 305], trong: 90 },
  NH3: { ten: 'NH₃', giua: 'N', canh: [['H', 180, 1], ['H', 90, 1], ['H', 0, 1]], doi: [270] },
  CO2: { ten: 'CO₂', giua: 'C', canh: [['O', 180, 2], ['O', 0, 2]], doi: [] },
  NH4: { ten: 'NH₄⁺', giua: 'N', canh: [['H', 180, 1, 'san'], ['H', 90, 1, 'san'], ['H', 0, 1, 'san'], ['H', 270, 1, 'cho']], doi: [] },
};
// Electron chung luon nam tren vong ngoai cung. Moi cap: mot cham tren vong nguyen tu nay, mot cham tren vong nguyen tu kia, ca hai trong phan chung.
// PHU: be rong phan chung theo so cap electron. HANG: khoang cach hai cap. NE: do ne nhau khi hai cham di qua nhau luc lai gan.
const PHU = { 1: 14, 2: 15, 3: 18 }, XA = 44, HANG = 15, NE = { 1: 7, 2: 3.75, 3: 3.75 };
export function trangThaiChung(ma, t) {
  const c = CHAT_CHUNG[ma], gan = doan(t, MOC[0], MOC[1]), sang = doan(t, MOC[1], MOC[2]), het = doan(t, MOC[2], 1);
  const huong = g => [Math.cos(g * Math.PI / 180), Math.sin(g * Math.PI / 180)];
  const G = V[c.giua], Rg = G[1][G[1].length - 1];
  const nt = [{ kh: c.giua, x: 0, y: 0, R: Rg, ion: '' }];
  c.canh.forEach(([kh, g, so, kieu]) => {
    const R = V[kh][1][V[kh][1].length - 1], h = huong(g), d = Rg + R - PHU[so] + (kieu === 'san' ? 0 : XA * (1 - gan));
    nt.push({ kh, x: h[0] * d, y: h[1] * d, R, ion: kieu === 'cho' && t < MOC[1] ? '⁺' : '' });
  });
  const e = [], vung = [];
  // mot electron tren vo nguyen tu a, lech ngang w pixel so voi goc g
  const tren = (a, g, w) => diem(a.x, a.y, a.R, g + Math.asin(w / a.R) * 180 / Math.PI);
  const them = (a, p, loai) => e.push({ p, mau: MAU_E[a.kh], loai });
  let dungGiua = 0;
  c.canh.forEach(([kh, g, so, kieu], i) => {
    const a = nt[0], b = nt[i + 1], h = huong(g), v = [-h[1], h[0]], k = kieu === 'san' ? 1 : gan;
    const s = Rg - PHU[so] / 2, tam = [h[0] * s, h[1] * s];
    const ne = kieu === 'san' ? 0 : NE[so] * Math.sin(Math.PI * k);
    for (let j = 0; j < so; j++) {
      const w = (j - (so - 1) / 2) * HANG;
      if (kieu === 'cho') {
        // Ca cap do nguyen tu giua dua ra. Mot cham o lai vong cua minh, cham kia nam tren vong cua nguyen tu nhan khi vong do toi noi.
        const vao = Math.min(1, Math.max(0, 1 - XA * (1 - gan) / PHU[so])), z = 7 * (1 - vao);
        them(a, tren(a, g, -z), 'chung'); them(a, vao ? tren(b, g + 180, -z) : tren(a, g, z), 'chung'); dungGiua += 2;
      } else { them(a, tren(a, g, w - ne), 'chung'); them(b, tren(b, g + 180, -w - ne), 'chung'); dungGiua += 1; }
    }
    vung.push({ x: tam[0], y: tam[1], g, rong: PHU[so] + 14, cao: so * HANG + 3, mo: kieu === 'san' ? 0.6 : sang });
    // cap electron rieng cua nguyen tu ben canh
    const rieng = (V[kh][0] - so) / 2;
    const goc = kh === 'H' ? [] : rieng === 3 ? [90, 180, 270] : rieng === 2 ? [120, 240] : [180];
    goc.forEach(q => [-6, 6].forEach(w => them(b, tren(b, g + 180 + q, w), 'rieng')));
  });
  const con = (V[c.giua][0] - dungGiua) / 2, g0 = c.canh[0][1];
  const gocGiua = c.doi || (con === 3 ? [90, 180, 270] : con === 2 ? [120, 240] : con === 1 ? [180] : []).map(q => g0 + q);
  gocGiua.forEach(q => [-6, 6].forEach(w => them(nt[0], tren(nt[0], q, w), 'rieng')));
  // electron lop trong
  nt.forEach(a => TRONG[a.kh].forEach((so, k) => { for (let j = 0; j < so; j++) them(a, diem(a.x, a.y, V[a.kh][1][k], 360 / so * j + (k ? 22.5 : c.trong ?? 45)), 'trong'); }));
  // khung hinh co dinh theo luc xa nhat
  let x0 = -Rg, x1 = Rg, y0 = -Rg, y1 = Rg;
  c.canh.forEach(([kh, g, so, kieu]) => { const R = V[kh][1][V[kh][1].length - 1], h = huong(g), d = Rg + R - PHU[so] + (kieu === 'san' ? 0 : XA); x0 = Math.min(x0, h[0] * d - R); x1 = Math.max(x1, h[0] * d + R); y0 = Math.min(y0, h[1] * d - R); y1 = Math.max(y1, h[1] * d + R); });
  // giu nguyen co khung, doi tam khung theo cum nguyen tu de hinh luon nam giua
  const giua = (z, d) => (Math.min(...nt.map(a => a[z] - a.R)) + Math.max(...nt.map(a => a[z] + a.R))) / 2 - d / 2;
  const rong = x1 - x0, cao = y1 - y0; x0 = giua('x', rong); y0 = giua('y', cao);
  const nguyenTu = nt.map((a, i) => {
    const chung = i ? 2 * c.canh[i - 1][2] : 2 * c.canh.reduce((z, q) => z + q[2], 0);
    const rieng = i ? (V[a.kh][0] - c.canh[i - 1][2]) * (a.kh === 'H' ? 0 : 1) : gocGiua.length * 2;
    return { kh: a.kh + a.ion, mau: MAU_E[a.kh], cx: a.x, cy: a.y, vong: V[a.kh][1], ngoaiCung: chung + rieng };
  });
  const pha = t < MOC[0] ? 0 : t < MOC[1] ? 1 : t < MOC[2] ? 2 : 3;
  return { khung: [x0 - 26, y0 - 14, rong + 52, cao + 28], nguyenTu, e, vung, pha, het, ngoac: ma === 'NH4' ? sang : 0 };
}
export function loiThoaiChung(ma, pha) {
  const c = CHAT_CHUNG[ma], s = trangThaiChung(ma, 1).nguyenTu, a = s[0], b = s[s.length - 1];
  if (ma === 'NH4') return ['N trong NH₃ còn một cặp electron riêng. H⁺ không có electron nào.', 'N đưa cả cặp electron riêng của mình ra dùng chung với H⁺.', 'Cặp electron chung này đều do N góp, gọi là liên kết cho nhận.', 'Khi đã tạo thành NH₄⁺, bốn liên kết N–H giống hệt nhau.'][pha];
  const so = c.canh[0][2], hai = a.kh === b.kh, nhieu = c.canh.length > 1 ? 'mỗi nguyên tử ' : '';
  return [
    hai ? `Mỗi nguyên tử ${a.kh} cần thêm ${so} electron để có lớp ngoài cùng giống khí hiếm.` : `${a.kh} cần thêm ${c.canh.reduce((z, q) => z + q[2], 0)} electron, ${nhieu}${b.kh} cần thêm ${so} electron.`,
    `${nhieu ? 'Các' : 'Hai'} nguyên tử tiến lại gần, mỗi bên góp ${so} electron.`,
    `Giữa ${hai ? 'hai nguyên tử' : a.kh + ' và ' + nhieu + b.kh} có ${so} cặp electron dùng chung.` + (c.lech ? ' Cặp electron này lệch về phía Cl.' : ''),
    hai ? `Mỗi nguyên tử ${a.kh} có ${a.ngoaiCung} electron ở lớp ngoài cùng, tính cả electron dùng chung.` : `${a.kh} có ${a.ngoaiCung} electron, ${nhieu}${b.kh} có ${b.ngoaiCung} electron ở lớp ngoài cùng, tính cả electron dùng chung.`,
  ][pha];
}