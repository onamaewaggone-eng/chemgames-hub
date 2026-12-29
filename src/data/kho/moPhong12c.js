// Mo phong them: cau truc protein va bien tinh (lop 12), dong phan cis-trans va vong benzene (lop 11). Khong can thu vien.
import { nut, kq, it, tron, nghe, chu, svg, cauHoi, ganXepNhom } from './moPhong12.js';

const X_C = ['#94a3b8', '#334155', '#fff'], X_H = ['#f1f5f9', '#94a3b8', '#0f172a'], X_CL = ['#bbf7d0', '#15803d', '#fff'], XANH = 'rgba(59,130,246,.5)', CAM = 'rgba(234,120,50,.5)', DO = '#DC2626';

/* Khung ve 3D co orbital. lay() tra ve { ty, cau: [[x,y,z,r,mau,chu]], lk: [[i,j,mau,net dut,rong,so vach,huong tach]], thuy: [[goc, dinh, be, mau]], vong: [[cac diem, mau]] } */
export function canvasPi(cv, lay, goc = [-0.4, 0.5], dao = 0.35) {
  const x = cv.getContext && cv.getContext('2d'), yen = it(); let [gx, gy] = goc, keo = null, raf = 0, huy = false, t = 0, lech = 0;
  function ve() {
    if (!x) return; const { ty = 1, cau = [], lk = [], thuy = [], vong = [] } = lay(), W = cv.width, H = cv.height, S = Math.min(W, H) * 0.3 * ty, g = gy + lech, ca = Math.cos(gx), sa = Math.sin(gx), cb = Math.cos(g), sb = Math.sin(g);
    const ch = ([a, b, c]) => { const x1 = a * cb + c * sb, z1 = -a * sb + c * cb, y1 = b * ca - z1 * sa, z = b * sa + z1 * ca, f = 1 / (1 - z * 0.07); return { x: W / 2 + x1 * S * f, y: H / 2 - y1 * S * f, z, f }; };
    const V = []; x.clearRect(0, 0, W, H); x.lineCap = 'round'; x.lineJoin = 'round';
    lk.forEach(([i, j, m, dut, w = 6, n = 1, h]) => { const p = cau[i], q = cau[j], l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) || 1, d = (u, v, r) => [0, 1, 2].map(k => u[k] + (v[k] - u[k]) * r * 0.9 / l); for (let k = 0; k < n; k++) { const s = n === 1 ? 0 : (k - 0.5) * 0.15, e = (h || [0, 1, 0]).map(v => v * s), a = ch(d(p, q, p[3]).map((v, o) => v + e[o])), b = ch(d(q, p, q[3]).map((v, o) => v + e[o])); V.push({ z: (a.z + b.z) / 2 - 0.02, f: () => { x.strokeStyle = m; x.lineWidth = w; x.setLineDash(dut ? [8, 7] : []); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); x.setLineDash([]); } }); } });
    cau.forEach(c => { if (!c[3]) return; const p = ch(c), r = c[3] * S * p.f; V.push({ z: p.z, f: () => { const o = x.createRadialGradient(p.x - r * 0.35, p.y - r * 0.4, r * 0.1, p.x, p.y, r); o.addColorStop(0, '#fff'); o.addColorStop(0.35, c[4][0]); o.addColorStop(1, c[4][1]); x.fillStyle = o; x.beginPath(); x.arc(p.x, p.y, r, 0, 6.2832); x.fill(); x.strokeStyle = c[4][1]; x.lineWidth = 1; x.stroke(); if (c[5]) { x.fillStyle = c[4][2] || '#0f172a'; x.font = `700 ${Math.max(13, r * (c[5].length > 2 ? 0.62 : 0.9))}px Inter, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(c[5], p.x, p.y + 1); } } }); });
    thuy.forEach(([o, d, be, m]) => { const a = ch(o), b = ch(d), g2 = ch([0, 1, 2].map(k => o[k] + (d[k] - o[k]) * 0.62)), r = be * S * g2.f, dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy), ux = l ? dx / l : 0, uy = l ? dy / l : 1; V.push({ z: g2.z, f: () => { x.fillStyle = m; x.strokeStyle = m.replace(/[\d.]+\)$/, '.95)'); x.lineWidth = 1.5; x.beginPath(); if (l < r * 1.3) x.arc(g2.x, g2.y, r, 0, 6.2832); else { const nx = -uy * r, ny = ux * r, k = 1.35; x.moveTo(a.x, a.y); x.bezierCurveTo(a.x + dx * 0.35 + nx * k, a.y + dy * 0.35 + ny * k, b.x + nx * k, b.y + ny * k, b.x, b.y); x.bezierCurveTo(b.x - nx * k, b.y - ny * k, a.x + dx * 0.35 - nx * k, a.y + dy * 0.35 - ny * k, a.x, a.y); } x.fill(); x.stroke(); } }); });
    vong.forEach(([ds, m, w = 0.3]) => { const P = ds.map(ch), n = P.length, tb = P.reduce((a, p) => a + p.z / n, 0), nua = truoc => { const o = P.map(p => (p.z > tb) === truoc), k = o.findIndex((v, i) => v && !o[(i + n - 1) % n]); if (k < 0) return; const q = []; for (let i = 0; i < n && o[(k + i) % n]; i++) q.push(P[(k + i) % n]); q.push(P[(k + q.length) % n]); V.push({ z: q.reduce((a, p) => a + p.z / q.length, 0), f: () => { x.strokeStyle = m; x.lineWidth = w * S; x.lineCap = 'butt'; x.beginPath(); q.forEach((p, i) => (i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y))); x.stroke(); x.lineCap = 'round'; } }); }; nua(false); nua(true); });
    V.sort((a, b) => a.z - b.z).forEach(v => v.f());
  }
  const lap = () => { if (huy) return; if (!keo) { t += 0.012; lech = Math.sin(t) * dao; } ve(); raf = requestAnimationFrame(lap); };
  const xg = e => { keo = [e.clientX, e.clientY]; if (cv.setPointerCapture) try { cv.setPointerCapture(e.pointerId); } catch (_) { /* bo qua */ } }, di = e => { if (!keo) return; gy += (e.clientX - keo[0]) * 0.01; gx = Math.max(-1.5, Math.min(1.5, gx + (e.clientY - keo[1]) * 0.01)); keo = [e.clientX, e.clientY]; ve(); }, tha = () => { keo = null; };
  cv.addEventListener('pointerdown', xg); cv.addEventListener('pointermove', di); cv.addEventListener('pointerup', tha); cv.addEventListener('pointercancel', tha);
  ve(); if (!yen && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(lap);
  return { ve, huy() { huy = true; if (raf) cancelAnimationFrame(raf); cv.removeEventListener('pointerdown', xg); cv.removeEventListener('pointermove', di); cv.removeEventListener('pointerup', tha); cv.removeEventListener('pointercancel', tha); } };
}
const cv3 = (nhan, h = 420) => `<canvas class="mh-3d" width="560" height="${h}" role="img" aria-label="${nhan}, kéo để xoay"></canvas>`;
const thich = ds => `<div class="mp-chuthich">${ds.map(([m, s, dut]) => `<span><i style="${dut ? `height:0;width:22px;background:none;border-top:3px dashed ${m}` : `background:${m};height:12px;width:12px;border-radius:50%`}"></i>${s}</span>`).join('')}</div>`;

/* ============ 1. DONG PHAN CIS, TRANS ============ */
// a, b: hai nhom tren moi C cua noi doi, nhom dau la mach chinh
export const ANKEN = [
  { ten: 'but-2-ene', ct: 'CH₃–CH=CH–CH₃', a: ['CH₃', 'H'], b: ['CH₃', 'H'], so: ['cis sôi ở 4 °C', 'trans sôi ở 1 °C'] },
  { ten: 'but-1-ene', ct: 'CH₂=CH–CH₂–CH₃', a: ['H', 'H'], b: ['C₂H₅', 'H'] },
  { ten: 'pent-2-ene', ct: 'CH₃–CH=CH–CH₂–CH₃', a: ['CH₃', 'H'], b: ['C₂H₅', 'H'] },
  { ten: '2-methylpropene', ct: '(CH₃)₂C=CH₂', a: ['CH₃', 'CH₃'], b: ['H', 'H'] },
  { ten: '1,2-dichloroethene', ct: 'ClCH=CHCl', a: ['Cl', 'H'], b: ['Cl', 'H'], so: ['cis sôi ở 60 °C', 'trans sôi ở 48 °C'] },
  { ten: '2-methylbut-2-ene', ct: '(CH₃)₂C=CH–CH₃', a: ['CH₃', 'CH₃'], b: ['CH₃', 'H'] },
];
export const coHinhHoc = A => A.a[0] !== A.a[1] && A.b[0] !== A.b[1];
export const xenPhu = g => Math.cos(g * Math.PI / 180) ** 2; // phan xen phu ben con lai khi xoay goc g
const NHOM = { H: [0.2, X_H, 'H'], Cl: [0.36, X_CL, 'Cl'], 'CH₃': [0.36, ['#fdba74', '#c2410c', '#fff'], 'CH₃'], 'C₂H₅': [0.42, ['#c4b5fd', '#6d28d9', '#fff'], 'C₂H₅'] };
export function khoiAnken(A, g, don) {
  const L = don ? 0.77 : 0.67, r = g * Math.PI / 180, cau = [[-L, 0, 0, 0.27, X_C, 'C'], [L, 0, 0, 0.27, X_C, 'C']], lk = [], thuy = [], dat = (dau, n, i, quay) => { const [R, m, t] = NHOM[n], d = n === 'H' ? 0.92 : 1.25, y = (i ? -1 : 1) * 0.866 * d, k = cau.length; cau.push([dau * (L + 0.5 * d), y * Math.cos(quay), y * Math.sin(quay), R, m, t]); lk.push([dau < 0 ? 0 : 1, k, '#64748b', false, 7]); };
  A.a.forEach((n, i) => dat(-1, n, i, 0)); A.b.forEach((n, i) => dat(1, n, i, r));
  lk.unshift([0, 1, '#334155', false, 8]);
  if (!don) [[-L, 0], [L, r]].forEach(([X, q]) => { for (const s of [1, -1]) thuy.push([[X, 0, 0], [X, -Math.sin(q) * s * 0.95, Math.cos(q) * s * 0.95], 0.3, s > 0 ? XANH : CAM]); });
  return { ty: 0.98, cau, lk, thuy };
}
export function ganCisTrans(el) {
  let i = 0, c = null, g = 0, don = false, dich = 180, kt = null, dv = null; const DS = ['Có', 'Không'];
  const viSao = A => coHinhHoc(A) ? `C bên trái mang ${A.a.join(' và ')}, C bên phải mang ${A.b.join(' và ')}. Mỗi C đều mang hai nhóm khác nhau, và nối đôi không tự quay được.` : `${A.a[0] === A.a[1] ? 'C bên trái mang hai nhóm ' + A.a[0] : 'C bên phải mang hai nhóm ' + A.b[0]} giống nhau. Đổi chỗ hai nhóm này thì vẫn là chất cũ.`;
  const loi = () => { const p = Math.round(xenPhu(g) * 100), goc = Math.round(g); if (don) return `Góc xoay ${goc}°. Liên kết σ nằm dọc trục nên xoay không làm đứt. Ở nhiệt độ thường phân tử quay liên tục, không tách được thành hai chất.`; return `Góc xoay ${goc}°. Hai AO p còn xen phủ khoảng ${p}%. ${c === null ? (goc > 80 && goc < 100 ? 'Hai AO p vuông góc nhau, liên kết π đứt.' : '') : goc <= 8 ? (coHinhHoc(ANKEN[i]) ? 'Hai nhóm lớn cùng phía: dạng cis.' : 'Hai AO p song song, liên kết π bền.') : goc >= 172 ? (coHinhHoc(ANKEN[i]) ? 'Hai nhóm lớn khác phía: dạng trans.' : 'Quay nửa vòng vẫn ra đúng phân tử ban đầu.') : goc > 80 && goc < 100 ? 'Hai AO p vuông góc nhau, liên kết π đứt. Cần khoảng 260 kJ/mol, nên ở nhiệt độ thường không xảy ra.' : 'Liên kết π yếu dần khi xoay về phía 90°.'}`; };
  function ve() {
    const A = ANKEN[i], co = coHinhHoc(A); if (dv) dv.huy();
    el.innerHTML = `<div class="mp"><div class="mp-hang">${ANKEN.map((x, j) => nut('i', j, x.ten, j === i)).join('')}</div><div class="mp-cot2"><section class="mp-o mp-giua"><div class="mp-pt">${don ? 'Liên kết đơn C–C, để so sánh' : A.ct}</div>${cv3('Mô hình ' + A.ten)}${thich([['#334155', 'liên kết σ'], ...(don ? [] : [['#3b82f6', 'nửa trên AO p'], ['#ea7832', 'nửa dưới AO p']])])}
<label class="mp-nhan" for="mh-xoay">Xoay nửa bên phải quanh trục C ${don ? '–' : '='} C</label><input id="mh-xoay" class="mh-keo" type="range" min="0" max="180" step="1" value="${g}"><p class="mh-loi" data-loi aria-live="polite">${loi()}</p><div class="mp-hang">${nut('d', '', 'Nối đôi C=C', !don)}${nut('d', '1', 'Thử với nối đơn C–C', don)}</div><p class="mp-nho">Kéo mô hình để nhìn từ phía khác.</p></section>
<section class="ht-cot">${cauHoi(`${A.ten} có đồng phân hình học không?`, DS, co ? 0 : 1, c, viSao(A), 'c')}
${c !== null && co ? `<div class="mp-hoi"><b>Kéo thanh trượt để tạo dạng ${dich ? 'trans' : 'cis'}, để ở chế độ nối đôi.</b><div class="mp-hang">${nut('kt', '', 'Kiểm tra', true)}${nut('dg', '', 'Đổi dạng')}</div></div>${kt === null ? '' : kt ? kq(true, `${dich ? 'Hai nhóm lớn nằm khác phía của nối đôi' : 'Hai nhóm lớn nằm cùng phía của nối đôi'}, gọi là ${dich ? 'trans' : 'cis'}-${A.ten}.${A.so ? ` Hai dạng là hai chất khác nhau: ${A.so.join(', ')}.` : ''}`) : kq(false, don ? 'Đang để nối đơn. Chuyển lại nối đôi C=C rồi kéo.' : `Dạng ${dich ? 'trans' : 'cis'} có hai nhóm lớn nằm ${dich ? 'khác phía' : 'cùng phía'} so với nối đôi. Kéo tới ${dich ? '180°' : '0°'}.`)}` : ''}
<div class="mp-hoi"><b>Cách xét nhanh</b><p>1. Tìm hai C của nối đôi.</p><p>2. Xem hai nhóm trên từng C. C nào mang hai nhóm giống nhau thì không có cis, trans.</p><p>3. Có thì nhìn mạch chính: cùng phía là cis, khác phía là trans.</p></div></section></div></div>`;
    dv = canvasPi(el.querySelector('canvas'), () => khoiAnken(ANKEN[i], g, don), [0.32, 0.42], 0.22);
  }
  const keo = e => { if (e.target.id !== 'mh-xoay') return; g = +e.target.value; el.querySelector('[data-loi]').textContent = loi(); if (dv) dv.ve(); };
  el.addEventListener('input', keo);
  const bo = nghe(el, (k, v) => { if (k === 'i') { i = +v; c = kt = null; g = 0; dich = 180; don = false; } if (k === 'd') { don = !!v; kt = null; } if (k === 'c') c = +v; if (k === 'kt') kt = !don && Math.abs(g - dich) <= 8; if (k === 'dg') { dich = 180 - dich; kt = null; } ve(); });
  ve(); return () => { bo(); el.removeEventListener('input', keo); if (dv) dv.huy(); el.innerHTML = ''; };
}

/* ============ 2. VONG BENZENE ============ */
export const BUOC_BZ = [
  { ten: '1. Khung σ', loi: 'Sáu nguyên tử C lai hoá sp² nằm trên một mặt phẳng, góc giữa các liên kết là 120°.', hoi: 'Mỗi nguyên tử C trong benzene tạo bao nhiêu liên kết σ?', ds: ['2', '3', '4'], dap: 1, vi: 'Hai liên kết σ với hai C bên cạnh và một liên kết σ với H.' },
  { ten: '2. Sáu AO p', loi: 'Mỗi C còn một AO p không lai hoá, vuông góc với mặt phẳng vòng và chứa 1 electron.', hoi: 'Có bao nhiêu electron tham gia hệ π của vòng benzene?', ds: ['3', '6', '12'], dap: 1, vi: 'Sáu C, mỗi C góp 1 electron ở AO p nên có 6 electron π.' },
  { ten: '3. Đám mây π', loi: 'Sáu AO p xen phủ bên với cả hai phía, tạo một đám mây electron chung ở trên và dưới mặt phẳng vòng.', hoi: 'Sáu liên kết giữa các C trong vòng có độ dài thế nào?', ds: ['Ba liên kết ngắn, ba liên kết dài', 'Bằng nhau, 139 pm', 'Bằng nhau, 154 pm'], dap: 1, vi: 'Electron π chia đều cho cả vòng nên sáu liên kết như nhau: dài hơn C=C (134 pm), ngắn hơn C–C (154 pm).' },
  { ten: '4. So với ba nối đôi', loi: 'Công thức vẽ ba nối đôi xen kẽ chỉ là cách viết. Nhiệt toả ra khi cộng H₂ cho thấy vòng thật bền hơn nhiều.', hoi: 'Vì sao benzene khó cộng Br₂ hơn ethylene?', ds: ['Benzene không có electron π', 'Cộng vào thì mất hệ π chung bền vững', 'Benzene không tan trong nước'], dap: 1, vi: 'Phản ứng cộng phá hệ 6 electron π. Benzene ưu tiên thế H trên vòng vì sau phản ứng hệ π vẫn còn.' },
];
const LG = Array.from({ length: 6 }, (_, k) => k * Math.PI / 3);
export function khoiBenzene(b) {
  const R = 0.98, cau = [], lk = [], thuy = [], vong = [];
  LG.forEach(a => cau.push([R * Math.cos(a), 0, R * Math.sin(a), 0.2, X_C, 'C'])); LG.forEach(a => cau.push([1.68 * Math.cos(a), 0, 1.68 * Math.sin(a), 0.14, X_H, 'H']));
  LG.forEach((_, k) => { const m = (k + 0.5) * Math.PI / 3; lk.push(b === 3 && k % 2 === 0 ? [k, (k + 1) % 6, '#334155', false, 5, 2, [Math.cos(m), 0, Math.sin(m)]] : [k, (k + 1) % 6, '#334155', false, 7], [k, k + 6, '#94a3b8', false, 5]); });
  if (b === 1) LG.forEach(a => { for (const s of [1, -1]) thuy.push([[R * Math.cos(a), 0, R * Math.sin(a)], [R * Math.cos(a), s * 0.85, R * Math.sin(a)], 0.22, s > 0 ? XANH : CAM]); });
  if (b === 2) for (const s of [1, -1]) vong.push([Array.from({ length: 48 }, (_, k) => [R * Math.cos(k * Math.PI / 24), s * 0.5, R * Math.sin(k * Math.PI / 24)]), s > 0 ? XANH : CAM, 0.42]);
  return { ty: 0.86, cau, lk, thuy, vong };
}
export const NHIET_H2 = [['Cyclohexene, 1 nối đôi', 120], ['Nếu có 3 nối đôi riêng rẽ', 360], ['Benzene đo được', 208]]; // kJ/mol
export function ganBenzene(el) {
  let b = 0, tl = [null, null, null, null], dv = null;
  const cot = () => svg(420, 236, 'Nhiệt toả ra khi cộng H₂', NHIET_H2.map(([t, v], i) => { const y = 34 + i * 66; return `${chu(10, y - 8, t, '', 'start')}<rect x="10" y="${y}" width="${v * 0.85}" height="26" rx="4" fill="${['#94a3b8', '#fdba74', '#3b82f6'][i]}"/>${i === 2 ? `<rect x="${10 + v * 0.85}" y="${y}" width="${(360 - v) * 0.85}" height="26" rx="4" fill="none" stroke="#1d4ed8" stroke-width="2" stroke-dasharray="6 5"/>${chu(10 + 284 * 0.85, y + 18, 'bền hơn 152', 'hm-nho')}` : ''}${chu(18 + (i === 2 ? 360 : v) * 0.85, y + 19, v + ' kJ', 'hm-dam', 'start')}`; }).join('') + chu(210, 226, 'Nhiệt toả ra khi 1 mol chất cộng H₂ (số gần đúng)', 'hm-nho'));
  function ve() {
    const B = BUOC_BZ[b]; if (dv) dv.huy();
    el.innerHTML = `<div class="mp"><div class="mp-hang">${BUOC_BZ.map((x, j) => nut('b', j, x.ten, j === b)).join('')}</div><div class="mp-cot2"><section class="mp-o mp-giua">${cv3('Mô hình phân tử benzene', 380)}${thich([['#334155', 'C'], ['#cbd5e1', 'H'], ...(b === 1 || b === 2 ? [['#3b82f6', 'phía trên vòng'], ['#ea7832', 'phía dưới vòng']] : [])])}<p class="mp-nho">Kéo để xoay.</p></section>
<section class="ht-cot"><div class="mp-hoi"><p>${B.loi}</p></div>${b === 3 ? `<div class="mp-o mp-giua">${cot()}</div>` : ''}${cauHoi(B.hoi, B.ds, B.dap, tl[b], B.vi, 'tl')}${tl[b] !== null && b < 3 ? `<div class="mp-hang">${nut('b', b + 1, 'Xem bước ' + (b + 2), true)}</div>` : ''}</section></div></div>`;
    dv = canvasPi(el.querySelector('canvas'), () => khoiBenzene(b), [0.42, 0.3], 0.5);
  }
  const bo = nghe(el, (k, v) => { if (k === 'b') b = +v; if (k === 'tl') tl[b] = +v; ve(); });
  ve(); return () => { bo(); if (dv) dv.huy(); el.innerHTML = ''; };
}

/* ============ 3. CAU TRUC PROTEIN, BIEN TINH ============ */
const N_AA = 36, DOAN = i => (i % 12 < 10 ? Math.floor(i / 12) : -1); // ba doan xoan, giua cac doan la khuc noi
export const DANG_PR = (() => {
  const mach = [], xoan = [], cuon = [], roi = [], goc = i => i * 100 * Math.PI / 180, TR = [[0.4, -0.2], [-0.05, 0.36], [-0.43, -0.2]];
  for (let i = 0; i < N_AA; i++) {
    const a = goc(i), d = Math.floor(i / 12), j = i % 12, h = d % 2 ? -1 : 1, u = i - 17.5;
    mach.push([u * 0.082, 0.26 * Math.sin(i * 0.42), 0.12 * Math.cos(i * 0.42)]); xoan.push([u * 0.088, 0.17 * Math.cos(a), 0.17 * Math.sin(a)]);
    if (j < 10) cuon.push([h * (j - 4.5) * 0.15, TR[d][0] + 0.17 * Math.cos(a), TR[d][1] + 0.17 * Math.sin(a)]); else { const T = TR[Math.min(2, d + 1)], v = (j - 9) / 3; cuon.push([h * (0.85 + 0.12 * Math.sin(v * Math.PI)), TR[d][0] + (T[0] - TR[d][0]) * v, TR[d][1] + (T[1] - TR[d][1]) * v]); }
    roi.push([u * 0.05 + 0.5 * Math.sin(i * 0.52), 0.42 * Math.sin(i * 0.37 + 1) + 0.2 * Math.cos(i * 0.83), 0.45 * Math.cos(i * 0.29) + 0.18 * Math.sin(i * 0.71)]);
  }
  return { mach, xoan, cuon, roi };
})();
export const TAC_DONG = {
  nong: ['Đun nóng', 0, 'Nhiệt làm các phần của chuỗi chuyển động mạnh, liên kết hydrogen đứt. Lòng trắng trứng đông lại khi luộc.'], acid: ['Thêm acid', 0, 'H⁺ làm thay đổi điện tích của các nhóm –NH₂, –COOH nên chuỗi không giữ được hình dạng. Sữa vón lại khi vắt chanh.'], con: ['Thêm ethanol', 0, 'Ethanol tạo liên kết hydrogen với protein, chen vào liên kết hydrogen sẵn có. Cồn 70° sát khuẩn nhờ vậy.'], chi: ['Thêm muối Pb²⁺', 0, 'Ion kim loại nặng gắn vào các nhóm –COO⁻, –SH. Vì vậy có thể cho uống sữa, lòng trắng trứng để sơ cứu ngộ độc kim loại nặng rồi đưa đi cấp cứu.'],
  hcl: ['Đun lâu với dung dịch HCl', 1, 'H⁺ xúc tác cho nước cắt liên kết peptide. Cắt hết thì được các α-amino acid.'], enz: ['Thêm enzyme protease', 1, 'Enzyme cắt liên kết peptide ngay ở nhiệt độ cơ thể, như khi tiêu hoá thịt, trứng.'],
};
export function khoiProtein(P, cat, hyd) { // P: toa do; cat: 0 nguyen chuoi, 1 da bi cat; hyd: 0..1 lien ket hydrogen
  const cau = P.map((p, i) => { const d = DOAN(i), m = d < 0 ? ['#e2e8f0', '#64748b'] : [['#93c5fd', '#1d4ed8'], ['#fcd34d', '#b45309'], ['#86efac', '#15803d']][d]; return [...p, 0.06, m]; }), lk = [];
  for (let i = 0; i + 1 < N_AA; i++) if (!cat || i % 3 !== 2) lk.push([i, i + 1, '#475569', false, 6]);
  if (hyd) for (let i = 0; i + 4 < N_AA; i++) if (hyd === 2 || DOAN(i) >= 0 && DOAN(i) === DOAN(i + 4)) lk.push([i, i + 4, DO, true, 2.5]);
  return { ty: 1.6, cau, lk };
}
const BAC = [['mach', 'Bậc 1', 'Trật tự các amino acid nối nhau bằng liên kết peptide. Đổi thứ tự là thành protein khác.'], ['xoan', 'Bậc 2', 'Chuỗi xoắn lại (xoắn α) hoặc gấp nếp (β), giữ bằng liên kết hydrogen giữa C=O và H–N của các liên kết peptide.'], ['cuon', 'Bậc 3', 'Các đoạn xoắn gấp lại thành khối. Hình dạng này quyết định chức năng của protein. Có protein gồm nhiều chuỗi ghép lại, gọi là bậc 4, như hemoglobin có 4 chuỗi.']];
export function ganProtein(el) {
  let b = 0, td = null, c = null, dv = null, tu = DANG_PR.mach, den = DANG_PR.mach, t0 = -1e9, ds = [0, 1];
  const DAP = ['Liên kết hydrogen và các tương tác giữ hình dạng', 'Liên kết peptide'], gio = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const luc = () => { const u = it() ? 1 : Math.min(1, (gio() - t0) / 1400), e = u * u * (3 - 2 * u); return den.map((p, i) => p.map((x, k) => tu[i][k] + (x - tu[i][k]) * e)); };
  const doi = P => { tu = luc(); den = P; t0 = gio(); };
  const tan = DANG_PR.roi.map((_, i) => { const m = Math.floor(i / 3), a = m * 2.4, r = 0.3 + 0.075 * m, q = m * 1.7, d = i % 3 - 1; return [r * Math.cos(a) * 1.2 + d * 0.16 * Math.cos(q), r * Math.sin(a) * 0.8 + d * 0.16 * Math.sin(q), (m % 3 - 1) * 0.3 + (d ? 0 : 0.06)]; });
  function ve() {
    const T = td && TAC_DONG[td], thuy = T && T[1]; if (dv) dv.huy();
    el.innerHTML = `<div class="mp"><div class="mp-nhan">Dựng protein</div><div class="mp-hang">${BAC.map((x, j) => nut('b', j, x[1], !td && j === b)).join('')}</div><div class="mp-nhan">Tác động vào protein đã gấp</div><div class="mp-hang">${Object.keys(TAC_DONG).map(x => nut('t', x, TAC_DONG[x][0], x === td)).join('')}</div><div class="mp-cot2"><section class="mp-o mp-giua">${cv3(T ? 'Protein sau khi ' + T[0].toLowerCase() : 'Protein ' + BAC[b][1].toLowerCase())}${thich([['#1d4ed8', 'mỗi quả cầu là một gốc amino acid'], ['#475569', 'liên kết peptide'], ...(!T && b ? [[DO, 'liên kết hydrogen', true]] : [])])}<p class="mp-nho">Ba màu là ba đoạn của cùng một chuỗi. Kéo để xoay.</p></section>
<section class="ht-cot">${T ? `${cauHoi(`${T[0]}. Loại liên kết nào bị đứt?`, ds.map(x => DAP[x]), ds.indexOf(T[1]), c, T[2], 'c')}${c !== null ? `<table class="mp-bang"><tbody><tr><th>Trật tự amino acid</th><td>${thuy ? 'Bị cắt thành đoạn ngắn' : 'Còn nguyên'}</td></tr><tr><th>Hình dạng</th><td>Mất</td></tr><tr><th>Gọi là</th><td>${thuy ? 'Thuỷ phân protein' : 'Biến tính protein, thường kèm đông tụ'}</td></tr><tr><th>Phản ứng màu biuret</th><td>${thuy ? 'Mất khi chỉ còn amino acid và dipeptide' : 'Vẫn có, vì liên kết peptide còn'}</td></tr></tbody></table>` : ''}` : `<div class="mp-hoi"><b>Cấu trúc ${BAC[b][1].toLowerCase()}</b><p>${BAC[b][2]}</p></div>${b < 2 ? `<div class="mp-hang">${nut('b', b + 1, b ? 'Gấp thành khối' : 'Cho chuỗi xoắn lại', true)}</div>` : '<div class="mp-hoi"><p>Chọn một tác động ở trên để xem hình dạng này thay đổi thế nào.</p></div>'}`}</section></div></div>`;
    dv = canvasPi(el.querySelector('canvas'), () => khoiProtein(luc(), thuy ? 1 : 0, T || gio() - t0 < (it() ? 0 : 1100) ? 0 : b === 1 ? 2 : b === 2 ? 1 : 0), [0.3, 0.35], 0.6);
  }
  const bo = nghe(el, (k, v) => { if (k === 'b') { b = +v; td = null; doi(DANG_PR[BAC[b][0]]); } if (k === 't') { if (!td) { tu = den = DANG_PR.cuon; t0 = -1e9; b = 2; } td = v; c = null; ds = tron([0, 1]); doi(TAC_DONG[v][1] ? tan : DANG_PR.roi); } if (k === 'c') c = +v; ve(); });
  ve(); return () => { bo(); if (dv) dv.huy(); el.innerHTML = ''; };
}
export const ganXepProtein = ganXepNhom([
  { ten: 'Biến tính hay thuỷ phân', hoi: 'Hiện tượng nào chỉ làm protein mất hình dạng, hiện tượng nào cắt chuỗi protein?', nhom: ['Biến tính, đông tụ', 'Thuỷ phân'], the: [
    ['Luộc trứng, lòng trắng đặc lại', 0, 'Nhiệt làm đứt liên kết hydrogen, chuỗi vẫn nguyên.'], ['Gạch cua nổi thành mảng khi nấu canh', 0, 'Protein tan trong nước đông tụ khi đun.'], ['Vắt chanh vào sữa, sữa vón lại', 0, 'Acid làm casein đông tụ.'], ['Làm đậu phụ từ sữa đậu nành', 0, 'Nước chua hoặc muối làm protein đậu nành đông tụ.'], ['Lau cồn 70° để sát khuẩn', 0, 'Ethanol làm protein của vi khuẩn biến tính.'],
    ['Tiêu hoá thịt trong dạ dày và ruột', 1, 'Enzyme pepsin, trypsin cắt liên kết peptide.'], ['Ủ cá với muối nhiều tháng thành nước mắm', 1, 'Enzyme trong ruột cá và vi sinh vật cắt protein thành amino acid.'], ['Đun protein với HCl đặc nhiều giờ', 1, 'Thuỷ phân hoàn toàn thành α-amino acid.']] },
]);

export const THEM_11 = { hydrocarbon: [['Đồng phân cis, trans', ganCisTrans], ['Vòng benzene', ganBenzene]] };
