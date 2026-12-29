import { MO_PHONG_HC } from './danhPhap11.js';
// Mo phong lop 11. Khong can thu vien. Moi ham gan*(el) dung vao mot the div va tra ve ham huy.
import { veCongThuc, veDong } from './congThuc.js';

export const so = (x, n = 2) => { const v = Number(Math.abs(x) < 1e-12 ? 0 : x); return v.toFixed(n).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '').replace('.', ',').replace('-', '−'); };
export const docSo = s => { const t = String(s).trim().replace(/\s/g, '').replace('−', '-').replace(',', '.'); return t === '' || !isFinite(t) ? NaN : Number(t); };
const nut = (k, v, chu, chon, them = '') => `<button type="button" class="mp-nut${chon ? ' mp-chon' : ''}" data-k="${k}" data-v="${v}" aria-pressed="${!!chon}" ${them}>${chu}</button>`;
const kq = (dung, chu) => `<div class="mp-kq ${dung ? 'mp-dung' : 'mp-sai'}" role="status"><b>${dung ? 'Đúng.' : 'Chưa đúng.'}</b> ${chu}</div>`;
const it = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const hop = v => { let a = 1; const r = () => (a = (a * 9301 + 49297 + v) % 233280) / 233280; return r; };
const tron = (a, r = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function nghe(el, ham) {
  const f = e => { const b = e.target.closest('[data-k]'); if (b && el.contains(b) && !b.disabled) ham(b.dataset.k, b.dataset.v, b, e); };
  el.addEventListener('click', f); return () => el.removeEventListener('click', f);
}

/* ============ 1. CAN BANG HOA HOC ============ */
// nu < 0: chat dau; K tinh theo nong do, thay doi theo nhiet do (so lieu mo phong, chieu thay doi dung voi dau cua dH)
export const PHAN_UNG_CB = [
  { id: 'nh3', pt: 'N₂ + 3H₂ <-> 2NH₃', chat: ['N₂', 'H₂', 'NH₃'], nu: [-1, -3, 2], n0: [1, 3, 0], K: [2.2, 0.6, 0.18], T: ['400 °C', '450 °C', '500 °C'], nhiet: 'toả nhiệt', mau: ['#2563eb', '#64748b', '#d97706'], hat: [[['N', 0], ['N', 1]], [['H', 0], ['H', 1]], [['N', 0], ['H', 1], ['H', 2], ['H', 3]]] },
  { id: 'no2', pt: '2NO₂ <-> N₂O₄', chat: ['NO₂', 'N₂O₄'], nu: [-2, 1], n0: [3, 0], K: [6, 1.2, 0.25], T: ['0 °C', '25 °C', '60 °C'], nhiet: 'toả nhiệt', mau: ['#b45309', '#475569'], hat: [[['N', 0], ['O', 1], ['O', 2]], [['N', 0], ['N', 1], ['O', 2], ['O', 3], ['O', 4], ['O', 5]]] },
  { id: 'hi', pt: 'H₂ + I₂ <-> 2HI', chat: ['H₂', 'I₂', 'HI'], nu: [-1, -1, 2], n0: [1.5, 1.5, 0], K: [81, 64, 49], T: ['350 °C', '400 °C', '450 °C'], nhiet: 'toả nhiệt', mau: ['#64748b', '#7c3aed', '#0f766e'], hat: [[['H', 0], ['H', 1]], [['I', 0], ['I', 1]], [['H', 0], ['I', 1]]] },
];
export function hangSoQ(pu, n, V) { return pu.nu.reduce((q, v, i) => q * Math.pow(Math.max(n[i], 1e-12) / V, v), 1); }
export function canBang(pu, n, V, K) { // tra ve luong phan ung x (mol) de Q = K
  let a = -Infinity, b = Infinity;
  pu.nu.forEach((v, i) => { if (v < 0) b = Math.min(b, n[i] / -v); else a = Math.max(a, -n[i] / v); });
  for (let k = 0; k < 90; k++) { const m = (a + b) / 2; if (hangSoQ(pu, n.map((c, i) => c + pu.nu[i] * m), V) < K) a = m; else b = m; }
  return (a + b) / 2;
}
const TD_CB = {
  't+': ['Tăng nhiệt độ', 'Tăng nhiệt độ thì cân bằng dịch theo chiều thu nhiệt. Chiều thuận toả nhiệt nên cân bằng dịch theo chiều nghịch.'],
  't-': ['Giảm nhiệt độ', 'Giảm nhiệt độ thì cân bằng dịch theo chiều toả nhiệt, tức chiều thuận.'],
  'v-': ['Nén bình còn một nửa', 'Áp suất tăng, cân bằng dịch theo chiều giảm số mol khí.'],
  'v+': ['Giãn bình gấp đôi', 'Áp suất giảm, cân bằng dịch theo chiều tăng số mol khí.'],
  xt: ['Thêm chất xúc tác', 'Xúc tác tăng tốc độ cả hai chiều như nhau. Hệ đang cân bằng nên không chuyển dịch.'],
};
const MAU_NT = { N: '#2563eb', H: '#e2e8f0', O: '#dc2626', I: '#7c3aed' }, BK_NT = { N: 6, H: 4, O: 5.5, I: 8 };
export function ganCanBang(el) {
  let pu, n, Ti, V, xt, ls, cho, ket, t0, chay = null, hatv = [], song = true, raf = 0;
  const dat = id => { pu = PHAN_UNG_CB.find(p => p.id === id); n = pu.n0.slice(); Ti = 1; V = 2; xt = false; ls = []; cho = null; ket = null; t0 = 0; hatv = []; chay = { x: canBang(pu, n, V, pu.K[Ti]), n: n.slice(), t: 0 }; ve(); };
  const td = k => k[0] === 'c' ? [(k[1] === '+' ? 'Thêm ' : 'Lấy bớt ') + pu.chat[+k[2]], (k[1] === '+' ? 'Tăng' : 'Giảm') + ' nồng độ ' + pu.chat[+k[2]] + ' thì cân bằng dịch theo chiều làm ' + (k[1] === '+' ? 'giảm' : 'tăng') + ' chất đó.'] : TD_CB[k];
  const apDung = k => { // tra ve trang thai moi
    const m = n.slice(); let v = V, t = Ti;
    if (k === 't+') t++; if (k === 't-') t--; if (k === 'v-') v /= 2; if (k === 'v+') v *= 2;
    if (k[0] === 'c') m[+k[2]] = k[1] === '+' ? m[+k[2]] + 1 : m[+k[2]] * 0.3;
    return { m, v, t };
  };
  const duoc = k => !chay && !cho && !(k === 't+' && Ti === 2) && !(k === 't-' && Ti === 0) && !(k === 'v-' && V <= 1) && !(k === 'v+' && V >= 4) && !(k === 'xt' && xt) && !(k[0] === 'c' && k[1] === '+' && n[+k[2]] > 4.5);
  function ve() {
    const cd = pu.nu.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0), sp = pu.nu.length - 1;
    const ds = ['t+', 't-', 'v-', 'v+', ...cd.map(i => 'c+' + i), 'c-' + sp, 'xt'];
    el.innerHTML = `<div class="mp">
<div class="mp-hang">${PHAN_UNG_CB.map(p => nut('pu', p.id, veCongThuc(p.pt, true), p === pu)).join('')}</div>
<div class="mp-cot2"><div class="mp-o"><div class="mp-tt">Bình phản ứng <span>${pu.T[Ti]}, ${so(V)} L${xt ? ', có xúc tác' : ''}</span></div><canvas class="mp-binh" width="640" height="400" role="img" aria-label="Các phân tử trong bình phản ứng"></canvas><div class="mp-chuthich">${pu.chat.map((c, i) => `<span><i style="background:${pu.mau[i]}"></i>${veDong(c)} <b data-so="${i}"></b></span>`).join('')}</div></div>
<div class="mp-o"><div class="mp-tt">Nồng độ theo thời gian <span>mol/L</span></div><div data-do-thi></div><div class="mp-qk"><div>${veCongThuc('Q_C')} = <b data-q></b></div><div>${veCongThuc('K_C')} = <b>${so(pu.K[Ti])}</b></div></div></div></div>
<p class="mp-nho">Chiều thuận ${pu.nhiet}. Số mol khí: vế trái ${-pu.nu.filter(v => v < 0).reduce((a, b) => a + b, 0)}, vế phải ${pu.nu.filter(v => v > 0).reduce((a, b) => a + b, 0)}.</p>
<div class="mp-hang" data-td>${ds.map(k => nut('td', k, veDong(td(k)[0]), cho === k, duoc(k) || cho === k ? '' : 'disabled')).join('')}${nut('lai', '', 'Làm lại')}</div>
${cho ? `<div class="mp-hoi"><b>${veDong(td(cho)[0])}</b>: cân bằng dịch theo chiều nào?<div class="mp-hang">${nut('dd', '1', 'Chiều thuận →')}${nut('dd', '-1', '← Chiều nghịch')}${nut('dd', '0', 'Không chuyển dịch')}</div></div>` : ket ? kq(ket[0], veDong(ket[1])) : '<p class="mp-nho">Chờ hai đường nằm ngang rồi chọn một tác động. Em đoán trước, mô phỏng chạy sau.</p>'}</div>`;
    veDoThi(); capSo();
  }
  const nay = () => chay ? chay.n.map((c, i) => c + pu.nu[i] * chay.x * (1 - Math.exp(-chay.t / (xt ? 0.35 : 0.9)))) : n;
  function capSo() { const m = nay(); el.querySelectorAll('[data-so]').forEach(b => { b.textContent = so(m[+b.dataset.so] / V) + ' M'; }); const q = el.querySelector('[data-q]'); if (q) q.textContent = so(hangSoQ(pu, m, V)); }
  function veDoThi() {
    const g = el.querySelector('[data-do-thi]'); if (!g) return;
    const W = el.clientWidth && el.clientWidth < 560 ? 320 : 420, H = 210, d = ls.length ? ls : [{ t: 0, c: nay().map(x => x / V) }], T = Math.max(6, d[d.length - 1].t), t1 = Math.max(0, T - 14), M = Math.max(0.5, ...d.filter(p => p.t >= t1).flatMap(p => p.c)) * 1.12;
    const X = t => 38 + (t - t1) / Math.max(6, T - t1) * (W - 50), Y = c => H - 24 - c / M * (H - 40), b = M > 3 ? 1 : M > 1.5 ? 0.5 : M > 0.6 ? 0.2 : 0.1;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="mp-svg" role="img" aria-label="Đồ thị nồng độ theo thời gian">`;
    for (let c = 0; c <= M; c += b) s += `<path d="M38 ${Y(c)}H${W - 12}" stroke="#e2e8f0"/><text x="33" y="${Y(c) + 4}" text-anchor="end">${so(c, 1)}</text>`;
    s += `<text x="${W - 12}" y="${H - 6}" text-anchor="end">thời gian</text>`;
    pu.mau.forEach((m, i) => { const p = d.filter(p => p.t >= t1); s += `<path d="M${p.map(q => X(q.t).toFixed(1) + ' ' + Y(q.c[i]).toFixed(1)).join('L')}" fill="none" stroke="${m}" stroke-width="2.5"/>`; });
    g.innerHTML = s + '</svg>';
  }
  function veBinh(dt) {
    const c = el.querySelector('canvas'); if (!c || !c.getContext) return; const x = c.getContext('2d'); if (!x) return; const m = nay(), W = 640 * (V === 1 ? 0.5 : V === 2 ? 0.75 : 1), H = 400;
    x.clearRect(0, 0, 640, H); x.fillStyle = '#f8fafc'; x.fillRect(0, 0, W, H);
    if (pu.id === 'no2') { x.fillStyle = `rgba(180,83,9,${Math.min(0.55, 0.28 * m[0] / V)})`; x.fillRect(0, 0, W, H); }
    if (pu.id === 'hi') { x.fillStyle = `rgba(124,58,237,${Math.min(0.4, 0.5 * m[1] / V)})`; x.fillRect(0, 0, W, H); }
    if (W < 640) { x.fillStyle = '#94a3b8'; x.fillRect(W, 0, 14, H); x.fillRect(W, H / 2 - 9, 640 - W, 18); }
    m.forEach((v, l) => { const can = Math.round(v * 8), co = hatv.filter(h => h.l === l); for (let i = co.length; i < can; i++) hatv.push({ l, x: 20 + Math.random() * (W - 40), y: 20 + Math.random() * (H - 40), g: Math.random() * 6.3, a: Math.random() * 6.3 }); for (let i = co.length; i > can; i--) hatv.splice(hatv.indexOf(co[i - 1]), 1); });
    const v = 40 * (1 + Ti * 0.45) * dt;
    hatv.forEach(h => {
      h.x += Math.cos(h.g) * v; h.y += Math.sin(h.g) * v; h.a += dt * 0.8;
      if (h.x < 14 || h.x > W - 14) { h.g = Math.PI - h.g; h.x = Math.max(14, Math.min(W - 14, h.x)); } if (h.y < 14 || h.y > H - 14) { h.g = -h.g; h.y = Math.max(14, Math.min(H - 14, h.y)); }
      const k = pu.hat[h.l], VT = { 2: [[-6, 0], [6, 0]], 3: [[0, 0], [-9, 6], [9, 6]], 4: [[0, 0], [-10, 6], [10, 6], [0, -11]], 6: [[-6, 0], [6, 0], [-13, -8], [-13, 8], [13, -8], [13, 8]] }[k.length];
      k.forEach(([t], i) => { const [p, q] = VT[i], r = BK_NT[t] * 1.5, X = h.x + (p * Math.cos(h.a) - q * Math.sin(h.a)) * 1.3, Y = h.y + (p * Math.sin(h.a) + q * Math.cos(h.a)) * 1.3; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fillStyle = MAU_NT[t]; x.fill(); x.lineWidth = 1.2; x.strokeStyle = '#475569'; x.stroke(); });
    });
  }
  let tr = 0, dem = 0;
  function vong(ts) {
    if (!song) return; const dt = Math.min(0.05, (ts - tr) / 1000 || 0); tr = ts;
    if (chay) {
      chay.t += dt; t0 += dt; ls.push({ t: t0, c: nay().map(c => c / V) }); if (ls.length > 1500) ls.splice(0, 300);
      if (++dem % 3 === 0) { veDoThi(); capSo(); }
      if (chay.t > (xt ? 2.2 : 5)) { n = chay.n.map((c, i) => c + pu.nu[i] * chay.x); for (let i = 1; i < 8; i++) ls.push({ t: t0 + i * 0.1, c: n.map(c => c / V) }); t0 += 0.7; chay = null; ve(); }
    }
    veBinh(it() && !chay ? 0 : dt); raf = requestAnimationFrame(vong);
  }
  const bo = nghe(el, (k, v) => {
    if (k === 'pu') dat(v); if (k === 'lai') dat(pu.id);
    if (k === 'td') { cho = cho === v ? null : v; ket = null; ve(); }
    if (k === 'dd') { const s = apDung(cho), x = canBang(pu, s.m, s.v, pu.K[s.t]), c = Math.abs(x) < 1e-6 ? 0 : Math.sign(x); let ly = td(cho)[1]; if (cho[0] === 'v') ly += c ? '' : ' Ở đây hai vế có số mol khí bằng nhau nên không chuyển dịch.'; ket = [c === +v, ly + (c > 0 ? ' Ở đây là chiều thuận.' : c < 0 ? ' Ở đây là chiều nghịch.' : '')]; if (cho === 'xt') xt = true; n = s.m; V = s.v; Ti = s.t; chay = { n: s.m.slice(), x, t: 0 }; cho = null; ve(); }
  });
  dat('nh3'); raf = requestAnimationFrame(vong);
  return () => { song = false; cancelAnimationFrame(raf); bo(); el.innerHTML = ''; };
}

/* ============ 2. CHUAN DO VA PHA LOANG ============ */
export const ACID_CD = [
  { id: 'hcl', ten: 'HCl', nac: 1, Ka: null }, { id: 'ch3cooh', ten: 'CH₃COOH', nac: 1, Ka: 1.8e-5 }, { id: 'h2so4', ten: 'H₂SO₄', nac: 2, Ka: null },
];
// pH cua hon hop acid (Ca mol/L, the tich Va) voi NaOH (Cb, Vb). Giai can bang dien tich.
export function pHTron(a, Ca, Va, Cb, Vb) {
  const V = Va + Vb, ca = Ca * Va / V, na = Cb * Vb / V; let l = -1, r = 15;
  for (let i = 0; i < 70; i++) { const p = (l + r) / 2, h = Math.pow(10, -p), am = a.Ka ? ca * a.Ka / (a.Ka + h) : ca * a.nac; if (na + h - 1e-14 / h - am > 0) l = p; else r = p; }
  return (l + r) / 2;
}
const MAU_PH = ['#b91c1c', '#dc2626', '#ea580c', '#f59e0b', '#fbbf24', '#facc15', '#a3e635', '#22c55e', '#10b981', '#14b8a6', '#0ea5e9', '#2563eb', '#4338ca', '#6d28d9', '#581c87'];
export function ganChuanDo(el) {
  const VA = 10, CB = 0.1; let a = ACID_CD[0], Ca, vb, ket, xem = false, giu = 0, veSau = '';
  const dat = id => { a = ACID_CD.find(x => x.id === id); Ca = Math.round((0.05 + Math.random() * 0.1) / a.nac * 1000) / 1000; vb = 0; ket = null; xem = false; veSau = ''; ve(); };
  const pH = v => pHTron(a, Ca, VA, CB, v), vtd = () => Ca * VA * a.nac / CB;
  const mau = p => p < 8.2 ? 'rgba(224,242,254,.75)' : `rgba(236,72,153,${Math.min(0.75, 0.16 + (p - 8.2) * 0.22)})`;
  const them = d => { if (vb >= 25) return; vb = Math.min(25, Math.round((vb + d) * 100) / 100); ket = null; ve(); };
  function ve() {
    const p = pH(vb), yl = 274 - vb * 1.1, X = v => 40 + v / 25 * 270, Y = q => 208 - q / 14 * 190; let d = '';
    for (let v = 0; v <= vb + 1e-9; v += 0.05) d += (d ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(pH(v)).toFixed(1);
    el.innerHTML = `<div class="mp"><div class="mp-hang">${ACID_CD.map(x => nut('a', x.id, veDong(x.ten), x === a)).join('')}</div>
<p class="mp-nho">Bình tam giác: ${VA} mL dung dịch ${veDong(a.ten)} chưa biết nồng độ và vài giọt phenolphthalein. Burette: NaOH 0,1 M.</p>
<div class="mp-cot2"><div class="mp-o"><svg viewBox="0 0 300 330" class="mp-svg mp-cao" role="img" aria-label="Burette đã dùng ${so(vb)} mL, dung dịch ${p < 8.2 ? 'không màu' : 'màu hồng'}">
<path d="M232 14V318M160 318H262" stroke="#94a3b8" stroke-width="7" stroke-linecap="round"/><path d="M232 60H150" stroke="#94a3b8" stroke-width="5"/>
<rect x="139" y="12" width="22" height="168" rx="3" fill="#fff" stroke="#475569" stroke-width="1.6"/><rect x="140.5" y="${14 + vb / 25 * 160}" width="19" height="${165 - vb / 25 * 160}" fill="#bfdbfe"/>
${[0, 5, 10, 15, 20, 25].map(v => `<path d="M139 ${14 + v / 25 * 160}h8" stroke="#475569"/><text x="133" y="${18 + v / 25 * 160}" text-anchor="end">${v}</text>`).join('')}
<path d="M146 180h8v22h-8z" fill="#cbd5e1" stroke="#475569"/><rect x="138" y="186" width="24" height="7" rx="3" fill="#475569"/>${vb > 0 ? '<circle cx="150" cy="212" r="3.4" fill="#60a5fa"/>' : ''}
<path d="M138 222V240L96 302Q92 312 104 312H196Q208 312 204 302L162 240V222Z" fill="#fff" stroke="#475569" stroke-width="2"/><path d="M${139.5 - (yl - 240) * 42 / 62} ${yl}L97.5 301.500Q93.500 310.500 104 310.500H196Q206.500 310.500 202.500 301.500L${160.5 + (yl - 240) * 42 / 62} ${yl}Z" fill="${mau(p)}"/>
</svg></div>
<div class="mp-o"><div class="mp-tt">Đường chuẩn độ <span>đã nhỏ ${so(vb)} mL NaOH</span></div><svg viewBox="0 0 320 244" class="mp-svg" role="img" aria-label="Đồ thị pH theo thể tích NaOH">
<rect x="40" y="${Y(10)}" width="270" height="${Y(8.2) - Y(10)}" fill="#fce7f3"/><text x="306" y="${Y(8.35)}" text-anchor="end" fill="#9d174d">vùng đổi màu</text>
${[0, 7, 14].map(q => `<path d="M40 ${Y(q)}H310" stroke="#cbd5e1" ${q === 7 ? 'stroke-dasharray="4 4"' : ''}/><text x="34" y="${Y(q) + 4}" text-anchor="end">${q}</text>`).join('')}${[5, 10, 15, 20, 25].map(v => `<text x="${X(v)}" y="222" text-anchor="middle">${v}</text>`).join('')}<text x="40" y="12">pH</text><text x="310" y="240" text-anchor="end">mL NaOH</text>
<path d="${d}" fill="none" stroke="#c2410c" stroke-width="2.6"/><circle cx="${X(vb)}" cy="${Y(p)}" r="5" fill="#c2410c"/></svg>
<div class="mp-qk"><div>pH = <b>${xem ? so(p, 2) : '?'}</b></div>${nut('ph', '', xem ? 'Ẩn máy đo pH' : 'Hiện máy đo pH', xem)}</div></div></div>
<div class="mp-hang">${nut('v', '1', '+ 1 mL')}${nut('v', '0.1', '+ 0,1 mL')}${nut('v', '0.05', '+ 1 giọt (0,05 mL)')}${nut('lai', '', 'Mẫu khác')}</div>
<div class="mp-hoi"><label>Dừng khi dung dịch vừa hồng nhạt. Nồng độ ${veDong(a.ten)} là <input class="mp-in" inputmode="decimal" data-in value="${veSau}"> M</label> ${nut('kt', '', 'Kiểm tra')}</div>${ket || ''}</div>`;
  }
  const bo = nghe(el, (k, v) => {
    const o = el.querySelector('[data-in]'); if (o) veSau = o.value.replace(/["<>&]/g, '');
    if (k === 'a') dat(v); if (k === 'lai') dat(a.id); if (k === 'v') them(+v); if (k === 'ph') { xem = !xem; ve(); }
    if (k === 'kt') {
      const c = docSo(veSau), t = vtd(), dv = vb - t;
      if (isNaN(c)) { ket = '<div class="mp-kq mp-sai" role="status">Nhập nồng độ trước đã.</div>'; ve(); return; }
      const dung = Math.abs(c - Ca) <= Ca * 0.025, theo = CB * vb / VA / a.nac;
      const ct = `$C = {0,1 × ${so(vb)}//${a.nac === 2 ? '2 × ' : ''}${VA}} = ${so(theo, 4)}$ M`;
      ket = Math.abs(dv) > t * 0.025 ? kq(false, dv < 0 ? 'Dung dịch chưa đổi màu bền, NaOH còn thiếu. Nhỏ tiếp rồi tính lại.' : `Đã nhỏ quá điểm tương đương nên kết quả lớn hơn thực tế. Bấm "Mẫu khác" và nhỏ từng giọt ở cuối.`) : dung ? kq(true, veDong(`${ct}. Giá trị thật là ${so(Ca, 3)} M.`)) : kq(false, veDong(a.nac === 2 ? 'Nhớ một phân tử H₂SO₄ cần 2 NaOH.' : 'Dùng số mol acid bằng số mol NaOH, rồi chia cho 10 mL.'));
      ve();
    }
  });
  const e = ev => { if (ev.key === 'Enter' && ev.target.matches('[data-in]')) el.querySelector('[data-k="kt"]').click(); }; el.addEventListener('keydown', e);
  dat('hcl'); return () => { bo(); el.removeEventListener('keydown', e); el.innerHTML = ''; };
}
export const CHAT_PL = [{ id: 'hcl', ten: 'HCl', acid: true }, { id: 'ch3cooh', ten: 'CH₃COOH', acid: true, K: 1.8e-5 }, { id: 'naoh', ten: 'NaOH' }, { id: 'nh3', ten: 'NH₃', K: 1.74e-5 }];
export function pHDon(c, C) { const p = pHTron({ nac: 1, Ka: c.K || null }, C, 1, 0, 0); return c.acid ? p : 14 - p; }
export function ganPhaLoang(el) {
  let c = CHAT_PL[0], l = 0;
  const C0 = 0.1;
  function ve() {
    const f = Math.pow(10, l), p0 = pHDon(c, C0), p = pHDon(c, C0 / f), X = q => 16 + q / 14 * 608;
    el.innerHTML = `<div class="mp"><div class="mp-hang">${CHAT_PL.map(x => nut('c', x.id, veDong(x.ten), x === c)).join('')}</div>
<label class="mp-truot">Pha loãng dung dịch 0,1 M: <b data-lan></b><input type="range" min="0" max="8" step="1" value="${l}" data-l aria-label="Số lần pha loãng"></label>
<div data-hinh></div></div>`;
    hinh();
  }
  function hinh() {
    const f = Math.pow(10, l), p0 = pHDon(c, C0), p = pHDon(c, C0 / f), rong = el.clientWidth && el.clientWidth < 560, W = rong ? 340 : 640, X = q => 16 + (q + 0.5) / 15 * (W - 32);
    el.querySelector('[data-lan]').textContent = l ? Math.round(f).toLocaleString('vi-VN') + ' lần' : 'chưa pha';
    el.querySelector('[data-hinh]').innerHTML = `<svg viewBox="0 0 ${W} 120" class="mp-svg" role="img" aria-label="pH bằng ${so(p, 1)}">${MAU_PH.map((m, i) => `<rect x="${X(i - 0.5)}" y="50" width="${(W - 32) / 15 + 0.5}" height="26" fill="${m}"/><text x="${X(i)}" y="94" text-anchor="middle">${i}</text>`).join('')}
<path d="M${X(p0)} 46l-6 -10h12z" fill="none" stroke="#475569" stroke-width="1.5"/><path d="M${X(p)} 48l-9 -15h18z" fill="#0f172a"/><text x="${Math.min(W - 40, Math.max(40, X(p)))}" y="24" text-anchor="middle" class="mp-to">pH = ${so(p, 1)}</text><text x="${X(7)}" y="114" text-anchor="middle">trung tính</text></svg>
<p class="mp-nho">${veDong(c.K ? (l ? `Chất điện li yếu: pha loãng ${l > 1 ? 'mỗi ' : ''}10 lần thì pH đổi khoảng 0,5 đơn vị, vì phân tử phân li thêm.` : `${c.ten} 0,1 M là chất điện li yếu nên pH = ${so(p, 1)}, ${c.acid ? 'lớn hơn 1' : 'nhỏ hơn 13'}.`) : (l >= 5 ? 'Dung dịch đã rất loãng, H⁺ và OH⁻ của nước chiếm phần đáng kể. pH tiến gần 7 nhưng không vượt qua 7.' : 'Chất điện li mạnh: pha loãng 10 lần thì pH ' + (c.acid ? 'tăng' : 'giảm') + ' 1 đơn vị.'))} Mũi tên rỗng là pH lúc đầu.</p>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'c') { c = CHAT_PL.find(x => x.id === v); l = 0; ve(); } });
  const i = e => { if (e.target.matches('[data-l]')) { l = +e.target.value; hinh(); } }; el.addEventListener('input', i);
  ve(); return () => { bo(); el.removeEventListener('input', i); el.innerHTML = ''; };
}

/* ============ 3. KIM LOAI VA ACID ============ */
export const KIM_LOAI = { Mg: [2, 2], Al: [3, 3], Zn: [2, 2], Fe: [2, 3], Cu: [2, 2], Ag: [1, 1], Au: [0, 0] }; // [hoa tri voi HCl, voi acid oxi hoa]
export const ACID_KL = [
  { id: 'hcl', ten: 'HCl', khi: 'H₂', e: 2 }, { id: 'h2so4l', ten: 'H₂SO₄ loãng', khi: 'H₂', e: 2 }, { id: 'h2so4n', ten: 'H₂SO₄ đặc, nguội', khi: 'SO₂', e: 2, nguoi: true }, { id: 'h2so4d', ten: 'H₂SO₄ đặc, nóng', khi: 'SO₂', e: 2 },
  { id: 'hno3l', ten: 'HNO₃ loãng', khi: 'NO', e: 3 }, { id: 'hno3n', ten: 'HNO₃ đặc, nguội', khi: 'NO₂', e: 1, nguoi: true },
];
const ds_ = n => n === 1 ? '' : String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]), hs = n => n === 1 ? '' : n;
const ucln = (a, b) => b ? ucln(b, a % b) : a;
export function kimLoaiAcid(m, aid) { // tra ve { khi, pt, n, a, b, vi } ; khi = null neu khong tan
  const A = ACID_KL.find(x => x.id === aid), ox = !aid.startsWith('hcl') && aid !== 'h2so4l';
  if (m === 'Au') return { khi: null, vi: 'Vàng không tan trong các acid này. Muốn hoà tan vàng phải dùng nước cường toan.' };
  if (A.nguoi && (m === 'Al' || m === 'Fe')) return { khi: null, vi: `${m} bị thụ động hoá trong ${A.ten}, vì tạo lớp oxide bền bảo vệ.` };
  if (aid === 'h2so4n') return m === 'Cu' || m === 'Ag' ? { khi: null, vi: `${m} chỉ tan rõ trong H₂SO₄ đặc khi đun nóng.` } : null;
  if (!ox && (m === 'Cu' || m === 'Ag')) return { khi: null, vi: `${m} đứng sau H trong dãy hoạt động hoá học nên không đẩy được H₂.` };
  const n = KIM_LOAI[m][ox ? 1 : 0], u = n * A.e / ucln(n, A.e), a = u / n, b = u / A.e; let pt;
 
  if (aid === 'hcl') pt = `${hs(a)}${m} + ${hs(a * n)}HCl -> ${hs(a)}${m}Cl${ds_(n)} + ${hs(b)}H₂`;
  else if (aid.startsWith('h2so4')) { const s = a * n / 2, mu = n === 2 ? `${hs(a)}${m}SO₄` : n === 1 ? `${hs(a / 2)}${m}₂SO₄` : `${hs(a / 2)}${m}₂(SO₄)₃`; pt = ox ? `${hs(a)}${m} + ${s + b}H₂SO₄ ->["đặc, t°"] ${mu} + ${hs(b)}SO₂ + ${s + b}H₂O` : `${hs(a)}${m} + ${hs(s)}H₂SO₄ -> ${mu} + ${hs(b)}H₂`; }
  else pt = `${hs(a)}${m} + ${a * n + b}HNO₃ -> ${hs(a)}${n === 1 ? m + 'NO₃' : `${m}(NO₃)${ds_(n)}`} + ${hs(b)}${A.khi} + ${hs((a * n + b) / 2)}H₂O`;
  return { khi: A.khi, pt, n, a, b, vi: (m === 'Fe' ? (ox ? 'Acid có tính oxi hoá mạnh và dư nên sắt lên +3. ' : 'H⁺ chỉ đưa sắt lên +2. ') : '') + ({ 'H₂': 'Ở đây H⁺ là chất oxi hoá nên có khí H₂.', 'SO₂': 'S⁺⁶ nhận electron nên sinh ra SO₂, không có H₂.', NO: 'N⁺⁵ nhận electron nên sinh ra NO, không có H₂. NO gặp không khí hoá nâu.', 'NO₂': 'N⁺⁵ nhận electron nên sinh ra NO₂ nâu đỏ, không có H₂.' }[A.khi]) };
}
const MAU_KL = { Mg: '#cbd5e1', Al: '#d1d5db', Zn: '#94a3b8', Fe: '#6b7280', Cu: '#c2703d', Ag: '#e5e7eb', Au: '#eab308' };
export function ganKimLoaiAcid(el) {
  let m = 'Fe', a = 'h2so4l', ket = null, tl = null;
  const KHI = ['H₂', 'SO₂', 'NO', 'NO₂', 'Không tan'];
  function ve() {
    const r = kimLoaiAcid(m, a), A = ACID_KL.find(x => x.id === a), hien = ket !== null, tan = hien && r.khi;
    const dd = !tan ? '#e0f2fe' : m === 'Cu' ? '#60a5fa' : m === 'Fe' ? (r.n === 3 ? '#fcd34d' : '#d9f99d') : '#e0f2fe', kh = { 'NO₂': '#b45309', NO: '#f1f5f9' }[r && r.khi] || '#ffffff';
    let bot = ''; if (tan) for (let i = 0; i < 16; i++) bot += `<circle cx="${88 + (i * 37) % 84}" cy="205" r="${3 + i % 3}" fill="${kh}" stroke="#64748b" stroke-width=".8" class="mp-bot" style="animation-delay:${(i * 0.19).toFixed(2)}s"/>`;
    let e = ''; if (tan) { const u = r.a * r.n; for (let i = 0; i < u; i++) e += `<circle cx="${40 + (i % 6) * 16}" cy="${28 + Math.floor(i / 6) * 16}" r="5.500" fill="${MAU_KL[m]}" stroke="#0f172a" class="mp-e" style="animation-delay:${i * 0.12}s"/>`; }
    el.innerHTML = `<div class="mp"><div class="mp-nhan">Kim loại</div><div class="mp-hang">${Object.keys(KIM_LOAI).map(x => nut('m', x, x, x === m, kimLoaiAcid(x, a) ? '' : 'disabled')).join('')}</div><div class="mp-nhan">Acid (lấy dư)</div><div class="mp-hang">${ACID_KL.map(x => nut('a', x.id, veDong(x.ten), x.id === a, kimLoaiAcid(m, x.id) ? '' : 'disabled')).join('')}</div>
<div class="mp-cot2"><div class="mp-o"><svg viewBox="0 0 260 240" class="mp-svg mp-cao" role="img" aria-label="Cốc acid có mẩu ${m}">
${tan && r.khi === 'NO₂' ? '<ellipse cx="130" cy="52" rx="70" ry="30" fill="#b45309" opacity=".45"/>' : ''}${tan && r.khi === 'NO' ? '<ellipse cx="130" cy="34" rx="56" ry="20" fill="#b45309" opacity=".28"/>' : ''}
<path d="M70 96H190V212Q190 222 180 222H80Q70 222 70 212Z" fill="${dd}"/><path d="M66 60H194M70 60V212Q70 222 80 222H180Q190 222 190 212V60" fill="none" stroke="#475569" stroke-width="2.500"/>
<rect x="${tan ? 112 : 104}" y="${tan ? 204 : 196}" width="${tan ? 36 : 52}" height="${tan ? 12 : 20}" rx="3" fill="${MAU_KL[m]}" stroke="#334155"/><text x="130" y="236" text-anchor="middle">${m}</text>${bot}</svg></div>
<div class="mp-o"><div class="mp-hoi mp-sat">Khí nào thoát ra?<div class="mp-hang">${KHI.map(k => nut('k', k, veDong(k), tl === k, hien ? 'disabled' : '')).join('')}</div></div>
${hien ? kq(ket, veDong(r.vi)) : ''}${tan ? `<div class="mp-pt">${veCongThuc(r.pt, true)}</div><div class="mp-e-hang"><div><b>${r.a} nguyên tử ${m}</b> nhường<br>${r.a} × ${r.n} = ${r.a * r.n} e</div><svg viewBox="0 0 150 ${r.a * r.n > 6 ? 60 : 44}" class="mp-svg" aria-hidden="true">${e}</svg><div><b>${r.b} phân tử ${veDong(r.khi)}</b> ứng với<br>${r.b} × ${A.e} = ${r.b * A.e} e nhận</div></div>` : ''}
${hien ? nut('lai', '', 'Thử cặp khác') : ''}</div></div></div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'm') { m = v; ket = tl = null; } if (k === 'a') { a = v; ket = tl = null; } if (k === 'k') { tl = v; ket = (kimLoaiAcid(m, a).khi || 'Không tan') === v; } if (k === 'lai') { const c = Object.keys(KIM_LOAI).flatMap(x => ACID_KL.filter(y => kimLoaiAcid(x, y.id) && !(x === m && y.id === a)).map(y => [x, y.id])); [m, a] = c[Math.floor(Math.random() * c.length)]; ket = tl = null; } ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 4. TIM CONG THUC PHAN TU, TACH CHAT ============ */
// pho: [m/z, cuong do tuong doi]; chieu cao chi de minh hoa, peak ion phan tu dung bang M
export const CHAT_MS = [
  { ten: 'ethanol', ct: [2, 6, 1], pho: [[27, 22], [29, 30], [31, 100], [45, 52], [46, 22]] },
  { ten: 'acetone', ct: [3, 6, 1], pho: [[15, 24], [27, 8], [43, 100], [58, 28]] },
  { ten: 'acetic acid', ct: [2, 4, 2], pho: [[15, 18], [29, 8], [43, 100], [45, 90], [60, 74]] },
  { ten: 'butanone', ct: [4, 8, 1], pho: [[15, 6], [27, 8], [29, 24], [43, 100], [57, 7], [72, 20]] },
  { ten: 'benzene', ct: [6, 6, 0], pho: [[39, 12], [50, 15], [51, 18], [52, 19], [77, 26], [78, 100]] },
  { ten: 'phenol', ct: [6, 6, 1], pho: [[39, 18], [40, 9], [55, 7], [65, 24], [66, 32], [94, 100]] },
  { ten: 'glycerol', ct: [3, 8, 3], pho: [[29, 14], [31, 26], [43, 58], [61, 100], [92, 3]] },
];
export function phanTichCT([c, h, o]) { const M = 12 * c + h + 16 * o, g = [c, h, o].filter(Boolean).reduce(ucln); return { M, pC: 1200 * c / M, pH: 100 * h / M, pO: 1600 * o / M, n: g, dg: [c / g, h / g, o / g] }; }
const vietCT = a => ['C', 'H', 'O'].map((x, i) => a[i] ? x + ds_(a[i]) : '').join('');
export function ganTimCTPT(el) {
  let i = 0, v = {}, ket = {}, b;
  const o = k => `<input class="mp-in" inputmode="decimal" data-i="${k}" aria-label="${k}" value="${v[k] || ''}">`;
  function ve() {
    const c = CHAT_MS[i], X = m => 26 + m / 110 * 280, bar = [['C', b.pC, '#334155'], ['H', b.pH, '#0ea5e9'], ['O', b.pO, '#dc2626']].filter(x => x[1] > 0);
    el.innerHTML = `<div class="mp"><div class="mp-hang">${CHAT_MS.map((_, k) => nut('i', k, 'Chất ' + (k + 1), k === i)).join('')}</div>
<div class="mp-cot2"><div class="mp-o"><div class="mp-tt">Phân tích nguyên tố <span>% khối lượng</span></div><div class="mp-thanh">${bar.map(x => `<div style="flex:${Math.max(x[1], 9)};background:${x[2]}">${x[0]}</div>`).join('')}</div><p class="mp-nho">${bar.map(x => `${x[0]}: <b>${so(x[1])}%</b>`).join(', ')}</p>
<div class="mp-tt">Phổ khối lượng (MS)</div><svg viewBox="0 0 320 190" class="mp-svg" role="img" aria-label="Phổ khối lượng"><path d="M26 8V160H312" fill="none" stroke="#475569"/>${[0, 20, 40, 60, 80, 100].map(m => `<text x="${X(m)}" y="174" text-anchor="middle">${m}</text>`).join('')}<text x="312" y="188" text-anchor="end">m/z</text>${c.pho.map(([m, h]) => `<path d="M${X(m)} 160V${160 - h * 1.28}" stroke="${ket.b2 && m === b.M ? '#c2410c' : '#334155'}" stroke-width="3"/>${h > 32 || m === b.M ? `<text x="${X(m) + (m === b.M ? 5 : m === 45 ? 4 : 0)}" y="${(m === b.M ? 158 : 154) - h * 1.28 - (m === b.M && h < 12 ? 6 : 0)}" text-anchor="${m === b.M ? 'start' : 'middle'}">${m}</text>` : ''}`).join('')}</svg></div>
<div class="mp-o"><div class="mp-buoc"><b>Bước 1.</b> Công thức đơn giản nhất ${veDong('(ô trống là 0)')}<div class="mp-ct">C ${o('a0')} H ${o('a1')} O ${o('a2')} ${nut('k', 'b1', 'Kiểm tra')}</div>${ket.b1 || ''}</div>
<div class="mp-buoc"><b>Bước 2.</b> Phân tử khối đọc từ phổ MS<div class="mp-ct">M = ${o('m')} ${nut('k', 'b2', 'Kiểm tra')}</div>${ket.b2 || ''}</div>
<div class="mp-buoc"><b>Bước 3.</b> Công thức phân tử<div class="mp-ct">C ${o('c0')} H ${o('c1')} O ${o('c2')} ${nut('k', 'b3', 'Kiểm tra')}</div>${ket.b3 || ''}</div></div></div></div>`;
  }
  const moi = k => { i = k; v = {}; ket = {}; b = phanTichCT(CHAT_MS[i].ct); ve(); };
  const bo = nghe(el, (k, x) => {
    if (k === 'i') return moi(+x);
    const g = p => [0, 1, 2].map(j => v[p + j] ? docSo(v[p + j]) : 0), bang = (a, c) => a.every((z, j) => z === c[j]);
    if (x === 'b1') { const a = g('a'), t = `$x : y : z = {${so(b.pC)}//12} : {${so(b.pH)}//1} : {${so(b.pO)}//16}$`; ket.b1 = bang(a, b.dg) ? kq(true, veDong(`${t}, rút gọn được ${vietCT(b.dg)}.`)) : kq(false, bang(a, CHAT_MS[i].ct) ? 'Tỉ lệ này chưa tối giản.' : veDong(`Tính ${t}, rồi chia cho số nhỏ nhất (khác 0).`)); }
    if (x === 'b2') { const m = docSo(v.m || ''); ket.b2 = m === b.M ? kq(true, `Peak ion phân tử ở m/z = ${b.M}.`) : kq(false, 'Tìm peak có m/z lớn nhất, không phải peak cao nhất.'); }
    if (x === 'b3') { const c = CHAT_MS[i]; ket.b3 = bang(g('c'), c.ct) ? kq(true, veDong(`$n = {${b.M}//${b.M / b.n}} = ${b.n}$ nên công thức là ${vietCT(c.ct)}. Chất này là ${c.ten}.`)) : kq(false, 'Lấy M chia cho khối lượng của công thức đơn giản nhất để có n, rồi nhân các chỉ số với n.'); }
    ve();
  });
  const inp = e => { if (e.target.dataset.i) v[e.target.dataset.i] = e.target.value.replace(/[^\d.,]/g, ''); }; el.addEventListener('input', inp);
  const en = e => { if (e.key === 'Enter' && e.target.dataset.i) e.target.closest('.mp-buoc').querySelector('[data-k]').click(); }; el.addEventListener('keydown', en);
  moi(0); return () => { bo(); el.removeEventListener('input', inp); el.removeEventListener('keydown', en); el.innerHTML = ''; };
}
const PP = { cc: 'Chưng cất', hn: 'Chưng cất lôi cuốn hơi nước', ch: 'Chiết', kt: 'Kết tinh', sk: 'Sắc kí cột' };
export const HON_HOP = [
  ['Ethanol và nước', 'cc', 'Hai chất tan vào nhau, sôi ở 78,3 °C và 100 °C. Ethanol bay hơi ra trước.', ['ethanol và nước', 'giàu ethanol']],
  ['Tinh dầu trong lá sả', 'hn', 'Tinh dầu không tan trong nước, bay hơi cùng hơi nước ở dưới 100 °C nên không bị phân huỷ.', ['lá sả và nước', 'nước và tinh dầu']],
  ['Iodine tan trong nước, có sẵn hexane', 'ch', 'Iodine tan tốt trong hexane hơn trong nước. Hexane không tan trong nước, nhẹ hơn nên nằm trên.', ['hexane có iodine', 'nước']],
  ['Đường kính lẫn tạp chất', 'kt', 'Đường tan nhiều trong nước nóng, tan ít hơn khi nguội nên tách ra thành tinh thể.', ['dung dịch nóng', 'tinh thể đường']],
  ['Các sắc tố màu gần giống nhau, lượng rất nhỏ', 'sk', 'Các chất bị silica gel hấp phụ khác nhau nên đi xuống nhanh chậm khác nhau.', ['bị hấp phụ mạnh', 'bị hấp phụ yếu']],
  ['Dầu ăn nổi trên nước', 'ch', 'Hai chất lỏng không tan vào nhau, tách lớp. Mở khoá phễu, nước nặng hơn chảy ra trước.', ['dầu ăn', 'nước']],
  ['Benzene (80 °C) và toluene (111 °C)', 'cc', 'Tan lẫn hoàn toàn, nhiệt độ sôi không cách xa nhau nên dùng chưng cất phân đoạn. Benzene ra trước.', ['benzene và toluene', 'benzene']],
  ['Benzoic acid rắn lẫn ít cát', 'kt', 'Benzoic acid tan trong nước nóng, cát không tan nên lọc nóng bỏ đi. Làm nguội, benzoic acid kết tinh.', ['dung dịch nóng', 'benzoic acid']],
];
function hinhTach(p, [x, y]) {
  const t = (a, b, s, n = 'middle') => `<text x="${a}" y="${b}" text-anchor="${n}">${s}</text>`;
  if (p === 'cc' || p === 'hn') return `<path d="M62 150a40 40 0 1 0 56 0V84h-56z" fill="#fff" stroke="#475569" stroke-width="2"/><path d="M53 168h74a40 40 0 0 1 -5 38q-32 22 -64 0a40 40 0 0 1 -5 -38z" fill="#bfdbfe"/>${p === 'hn' ? '<path d="M66 172l14 -8m6 14l16 -10m-24 24l18 -6" stroke="#15803d" stroke-width="5"/>' : ''}<path d="M108 96L270 160" stroke="#475569" stroke-width="17"/><path d="M106 95L272 161" stroke="#e0f2fe" stroke-width="12"/><path d="M150 104l78 31" stroke="#38bdf8" stroke-width="22" opacity=".35"/><rect x="252" y="176" width="42" height="44" fill="#fff" stroke="#475569" stroke-width="2"/><rect x="254" y="196" width="38" height="23" fill="${p === 'hn' ? '#bfdbfe' : '#93c5fd'}"/>${p === 'hn' ? '<rect x="254" y="192" width="38" height="8" fill="#facc15"/>' : ''}<path d="M80 238q10 -22 20 0" fill="#f97316"/>${[0, 1, 2].map(i => `<circle cx="${78 + i * 12}" cy="150" r="3.500" fill="#38bdf8" class="mp-hoi-bay" style="animation-delay:${i * 0.5}s"/>`).join('')}<circle cx="273" cy="168" r="3" fill="#38bdf8" class="mp-giot"/>${t(90, 256, x)}${t(250, 238, y)}${t(200, 98, 'nước lạnh')}`;
  if (p === 'ch') return `<path d="M120 40H200L212 100Q210 140 166 186V214H154V186Q110 140 108 100Z" fill="#fff" stroke="#475569" stroke-width="2"/><path d="M109 92H211Q210 118 196 140H124Q110 118 109 92Z" fill="${x.includes('iodine') ? '#a855f7' : '#fde047'}" opacity=".8"/><path d="M124 140H196Q184 162 166 180V212H154V180Q136 162 124 140Z" fill="#bfdbfe"/><rect x="146" y="190" width="28" height="8" rx="3" fill="#475569"/><circle cx="160" cy="222" r="3.500" fill="#60a5fa" class="mp-giot"/>${t(222, 116, x, 'start')}${t(200, 172, y, 'start')}`;
  if (p === 'kt') return `<path d="M34 90V200H134V90" fill="none" stroke="#475569" stroke-width="2.500"/><rect x="36" y="112" width="96" height="86" fill="#fde68a"/><path d="M74 236q10 -24 20 0" fill="#f97316"/><path d="M150 150h34m-9 -8l10 8l-10 8" stroke="#475569" stroke-width="2" fill="none"/><path d="M200 90V200H300V90" fill="none" stroke="#475569" stroke-width="2.500"/><rect x="202" y="112" width="96" height="86" fill="#e0f2fe"/>${[212, 230, 246, 262, 278].map((a, i) => `<path d="M${a} 198l8 -${16 + i % 2 * 9}l8 ${16 + i % 2 * 9}z" fill="#fff" stroke="#475569"/>`).join('')}${t(84, 80, x)}${t(250, 80, 'làm lạnh')}${t(250, 222, y)}`;
  return `<path d="M134 24V206H152V226H168V206H186V24" fill="#fff" stroke="#475569" stroke-width="2.500"/><rect x="136" y="44" width="48" height="160" fill="#f1f5f9"/>${[['#7c3aed', 40], ['#ea580c', 84], ['#eab308', 134]].map(([c, d]) => `<rect x="136" y="48" width="48" height="13" fill="${c}" class="mp-vach" style="--d:${d}px;transform:translateY(${d}px)"/>`).join('')}${t(196, 98, x, 'start')}${t(196, 192, y, 'start')}${t(126, 40, 'dung môi', 'end')}`;
}
export function ganTachChat(el) {
  let i = 0, tl = null;
  function ve() {
    const [ten, p, vi, nh] = HON_HOP[i];
    el.innerHTML = `<div class="mp"><div class="mp-tt">Hỗn hợp ${i + 1}/${HON_HOP.length}: ${veDong(ten)}</div><div class="mp-nhan">Chọn cách tách</div><div class="mp-hang">${Object.keys(PP).map(k => nut('p', k, PP[k], tl === k, tl === p ? 'disabled' : '')).join('')}</div>${tl ? kq(tl === p, tl === p ? veDong(vi) : 'Xem lại: chất lỏng hay chất rắn, có tan vào nhau không, khác nhau ở điểm nào?') : ''}
${tl === p ? `<div class="mp-o mp-giua"><svg viewBox="0 0 330 262" class="mp-svg" role="img" aria-label="${PP[p]}">${hinhTach(p, nh)}</svg></div>` : ''}<div class="mp-hang">${nut('s', '-1', 'Trước')}${nut('s', '1', 'Hỗn hợp tiếp')}</div></div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'p') tl = v; else { i = (i + +v + HON_HOP.length) % HON_HOP.length; tl = null; } ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 5. HYDROCARBON: DU DOAN SAN PHAM ============ */
// mach: danh sach carbon mach chinh { h: so H, nh: so nhom CH3 nhanh }; lk: bac lien ket giua C(i) va C(i+1)
const C_ = (h, nh = 0) => ({ h, nh, g: [] });
export const HYDRO = {
  ethylene: { ten: 'Ethylene', c: [C_(2), C_(2)], lk: [2] }, propene: { ten: 'Propene', c: [C_(2), C_(1), C_(3)], lk: [2, 1] }, but1ene: { ten: 'But-1-ene', c: [C_(2), C_(1), C_(2), C_(3)], lk: [2, 1, 1] }, but2ene: { ten: 'But-2-ene', c: [C_(3), C_(1), C_(1), C_(3)], lk: [1, 2, 1] }, isobutene: { ten: '2-methylpropene', c: [C_(2), C_(0, 1), C_(3)], lk: [2, 1] },
  acetylene: { ten: 'Acetylene', c: [C_(1), C_(1)], lk: [3] }, propyne: { ten: 'Propyne', c: [C_(1), C_(0), C_(3)], lk: [3, 1] },
  propane: { ten: 'Propane', c: [C_(3), C_(2), C_(3)], lk: [1, 1] }, isobutane: { ten: '2-methylpropane', c: [C_(3), C_(1, 1), C_(3)], lk: [1, 1] },
  benzene: { ten: 'Benzene', vong: true }, toluene: { ten: 'Toluene', vong: true, me: true },
};
export const TAC_NHAN = [['h2', 'H₂ dư (Ni, t°)'], ['br2', 'Br₂ trong dung dịch'], ['hbr', 'HBr (1 : 1)'], ['h2o', 'H₂O (xúc tác acid)'], ['ag', 'AgNO₃/NH₃'], ['br2as', 'Br₂ (chiếu sáng, 1 : 1)'], ['br2fe', 'Br₂ (FeBr₃, t°)']];
const sao = m => ({ c: m.c.map(x => ({ ...x, g: x.g.slice() })), lk: m.lk.slice() });
const cong = (m, i, A, B) => { const r = sao(m), dat = (j, X) => { if (X === 'H') { r.c[j].h++; r.c[j].moi = (r.c[j].moi || 0) + 1; } else r.c[j].g.push(X); }; r.lk[i]--; dat(i, A); dat(i + 1, B); return r; };
export const khoa = m => { if (m.vong) return m.vong + ':' + m.vt + ':' + (m.g || ''); const f = a => a.c.map((x, i) => x.h + '.' + x.nh + '.' + x.g.slice().sort().join('') + (a.lk[i] || '')).join('|'), q = { c: m.c.slice().reverse(), lk: m.lk.slice().reverse() }; const k = [f({ c: m.c, lk: m.lk.concat(0) }), f({ c: q.c, lk: q.lk.concat(0) })].sort(); return k[0]; };
export function duDoan(cid, t) { // { dung, ds: [phan tu | null], vi }
  const m = HYDRO[cid], ko = (vi, ds = []) => ({ dung: null, vi, ds }), G = { br2: 'Br', hbr: 'Br', h2o: 'OH', ag: 'Ag' }[t];
  if (m.vong) {
    const p = (vt, g) => ({ vong: cid, vt, g });
    if (t === 'br2fe') return cid === 'benzene' ? { dung: p('1', 'Br'), ds: [p('1', 'Br'), p('6', 'Br')], vi: 'Có FeBr₃, Br thế một H của vòng, sinh ra HBr.' } : { dung: p('op', 'Br'), ds: [p('op', 'Br'), p('m', 'Br'), p('ch2', 'Br')], vi: 'Có FeBr₃, Br thế vào vòng. Nhóm CH₃ định hướng vào vị trí ortho và para.' };
    if (t === 'br2as') return cid === 'toluene' ? { dung: p('ch2', 'Br'), ds: [p('op', 'Br'), p('m', 'Br'), p('ch2', 'Br')], vi: 'Chỉ chiếu sáng, không có FeBr₃: Br thế vào nhóm CH₃ ở nhánh.' } : null;
    if (t === 'h2') return { dung: p('no', ''), ds: [p('no', ''), p('6', '')].slice(0, 1), vi: 'Vòng benzene cộng 3H₂ thành vòng no.' };
    return ko('Hệ liên kết π của vòng benzene bền nên không phản ứng trong điều kiện này.', cid === 'benzene' ? [p('1', G)].concat(t === 'br2' ? [p('6', G)] : []) : [p('op', G), p('ch2', G)]);
  }
  const i = m.lk.findIndex(x => x > 1), no = i < 0;
  if (no) {
    if (t === 'h2' || t === 'br2fe') return null;
    const th = j => { const r = sao(m); r.c[j].h--; r.c[j].g.push(G || 'Br'); return r; }, bac = m.c.map((x, j) => (j ? 1 : 0) + (j < m.c.length - 1 ? 1 : 0) + x.nh), j = bac.indexOf(Math.max(...bac));
    if (t !== 'br2as') return ko('Alkane chỉ có liên kết σ bền, không phản ứng trong điều kiện này.', [th(0), th(1)]);
    return { dung: th(j), ds: [...new Map(m.c.map((x, k) => [khoa(th(k)), th(k)])).values()], vi: `Br ưu tiên thế H ở carbon bậc cao nhất (bậc ${['', 'I', 'II', 'III'][bac[j]]}).` };
  }
  const ba = m.lk[i] === 3, a = m.c[i].h, b = m.c[i + 1].h, dx = a === b && khoa(cong(m, i, 'H', 'Br')) === khoa(cong(m, i, 'Br', 'H'));
  if (t === 'br2as' || t === 'br2fe') return null;
  if (t === 'h2') { let r = cong(m, i, 'H', 'H'); if (ba) r = cong(r, i, 'H', 'H'); const d = ba ? cong(m, i, 'H', 'H') : null; return { dung: r, ds: d ? [r, d] : [r], vi: ba ? 'H₂ dư, xúc tác Ni nên cộng cả hai liên kết π, ra alkane. Dùng xúc tác Lindlar mới dừng ở alkene.' : 'Liên kết π đứt, mỗi carbon nhận thêm một H.' }; }
  if (t === 'br2') { let r = cong(m, i, 'Br', 'Br'); if (ba) r = cong(r, i, 'Br', 'Br'); return { dung: r, ds: [r, cong(m, i, 'H', 'Br')].concat(ba ? [cong(m, i, 'Br', 'Br')] : []), vi: ba ? 'Bromine dư cộng vào cả hai liên kết π. Dung dịch bromine mất màu.' : 'Mỗi carbon của liên kết đôi nhận một Br. Dung dịch bromine mất màu.' }; }
  if (t === 'ag') return ba && a === 1 ? (() => { const r = sao(m); r.c[0].h = 0; r.c[0].g = ['Ag']; if (b === 1) { r.c[1].h = 0; r.c[1].g = ['Ag']; } const s = sao(m); s.c[0].h = 0; s.c[0].g = ['Ag']; const w = cong(m, i, 'H', 'Ag'); return { dung: r, ds: b === 1 ? [r, s, w] : [r, w], vi: 'H gắn với carbon liên kết ba ở đầu mạch bị thay bằng Ag, tạo kết tủa vàng nhạt.' + (b === 1 ? ' Acetylene có hai H như vậy.' : '') }; })() : ko('Không có H ở carbon liên kết ba đầu mạch nên không tạo kết tủa.', (() => { const j = m.c.findIndex((x, k) => x.h && (m.lk[k] > 1 || m.lk[k - 1] > 1)), r = sao(m); r.c[j].h--; r.c[j].g.push('Ag'); return [r]; })());
  const X = t === 'hbr' ? 'Br' : 'OH', hTruoc = a >= b, mk = hTruoc ? cong(m, i, 'H', X) : cong(m, i, X, 'H'), ng = hTruoc ? cong(m, i, X, 'H') : cong(m, i, 'H', X);
  if (t === 'h2o' && ba) { // enol -> carbonyl
    const xeton = j => { const r = sao(m); r.lk[i] = 1; r.c[i].h = a; r.c[i + 1].h = b; r.c[j].o = true; const k = j === i ? i + 1 : i; r.c[k].h += 2; return r; };
    const d = xeton(i + 1), w = xeton(i); if (b === 1) { d.c[i + 1].h = 1; w.c[i].h = 1; }
    return { dung: d, ds: b === 1 ? [d, mk] : [d, w, mk], vi: 'Với xúc tác Hg²⁺/H⁺, sản phẩm cộng có OH cạnh C=C không bền, chuyển thành ' + (b === 1 ? 'aldehyde (acetaldehyde).' : 'ketone. O nằm ở carbon có ít H hơn.') };
  }
  return { dung: mk, ds: dx ? [mk] : [mk, ng], vi: dx ? 'Phân tử đối xứng nên cộng chiều nào cũng ra một chất.' : `Markovnikov: H vào carbon có nhiều H hơn (${Math.max(a, b)} H), ${X} vào carbon có ít H hơn (${Math.min(a, b)} H).` };
}
export function vePhanTu(m, id) {
  if (!m) return '';
  if (m.vong) {
    const P = [0, 1, 2, 3, 4, 5].map(k => [90 + 34 * Math.sin(k * Math.PI / 3), 78 - 34 * Math.cos(k * Math.PI / 3)]), me = HYDRO[m.vong].me, X = (k, t, c) => { const [x, y] = P[k], dx = x - 90, dy = y - 78, r = 20 / 34; return `<path d="M${x} ${y}l${dx * r} ${dy * r}" stroke="#334155" stroke-width="2"/><text x="${x + dx * 0.98 + (Math.abs(dx) > 5 ? Math.sign(dx) * 4 : 0)}" y="${y + dy * 0.98 + 5}" text-anchor="middle" fill="${c}" class="mp-nt">${t}</text>`; }, R = '#c2410c', D = '#334155';
    let s = `<path d="M${P.map(p => p.map(z => z.toFixed(1)).join(' ')).join('L')}Z" fill="none" stroke="#334155" stroke-width="2.200"/>` + (m.vt === 'no' || m.vt === '6' ? '' : '<circle cx="90" cy="78" r="20" fill="none" stroke="#334155" stroke-width="1.800"/>');
    if (me) s += X(0, m.vt === 'ch2' ? 'CH₂' + m.g : 'CH₃', m.vt === 'ch2' ? R : D);
    if (m.vt === '1') s += X(0, m.g, R); if (m.vt === 'm') s += X(2, m.g, R); if (m.vt === '6') s += [0, 1, 2, 3, 4, 5].map(k => X(k, m.g, R)).join('');
    if (m.vt === 'op') s += X(1, m.g, R) + `<text x="90" y="152" text-anchor="middle">và đồng phân para</text>`;
    return `<svg viewBox="0 0 180 160" class="mp-svg mp-ptu" role="img" aria-label="Công thức cấu tạo">${s}</svg>`;
  }
  const n = m.c.length, B = 58, W = n * B + 24, nua = c => c.h > 1 ? 19 : c.h ? 14 : 9; let s = '';
  m.c.forEach((c, i) => {
    const x = 12 + B / 2 + i * B, y = 66;
    if (i < n - 1) for (let k = 0; k < m.lk[i]; k++) { const d = (k - (m.lk[i] - 1) / 2) * 5; s += `<path d="M${x + nua(c)} ${y + d}H${x + B - nua(m.c[i + 1])}" stroke="${m.lk[i] > 1 ? '#7c3aed' : '#334155'}" stroke-width="2.200"/>`; }
    s += `<text x="${x}" y="${y + 6}" text-anchor="middle" class="mp-nt" fill="${c.moi ? '#c2410c' : '#0f172a'}">C${c.h ? 'H' + ds_(c.h) : ''}</text>`;
    const cot = [...c.g.map(t => [t, '#c2410c']), ...Array(c.nh).fill(['CH₃', '#0f172a'])];
    if (c.o) { s += `<path d="M${x - 3} ${y - 12}v-18M${x + 3} ${y - 12}v-18" stroke="#c2410c" stroke-width="2"/><text x="${x}" y="${y - 36}" text-anchor="middle" class="mp-nt" fill="#c2410c">O</text>`; }
    cot.forEach(([t, mau], k) => { const u = k % 2 === 0 ? -1 : 1; s += `<path d="M${x} ${u < 0 ? y - 12 : y + 13}v${u * 16}" stroke="#334155" stroke-width="2"/><text x="${x}" y="${u < 0 ? y - 33 : y + 45}" text-anchor="middle" class="mp-nt" fill="${mau}">${t}</text>`; });
  });
  return `<svg viewBox="0 0 ${W} 120" style="max-width:${W * 1.15}px" class="mp-svg mp-ptu" role="img" aria-label="Công thức cấu tạo">${s}</svg>`;
}
export function ganHydrocarbon(el) {
  let c = 'propene', t = 'hbr', tl = null, ds = [];
  const lam = () => { const r = duDoan(c, t); ds = tron([...r.ds, null]); tl = null; };
  const coKhac = (a, b) => duDoan(a, b) !== null;
  function ve() {
    const r = duDoan(c, t), H = HYDRO[c], goc = H.vong ? { vong: c, vt: '0' } : H, k = r.dung ? khoa(r.dung) : 'ko';
    el.innerHTML = `<div class="mp"><div class="mp-nhan">Chất</div><div class="mp-hang">${Object.keys(HYDRO).map(x => nut('c', x, HYDRO[x].ten, x === c)).join('')}</div><div class="mp-nhan">Tác nhân</div><div class="mp-hang">${TAC_NHAN.map(([x, y]) => nut('t', x, veDong(y), x === t, coKhac(c, x) ? '' : 'disabled')).join('')}</div>
<div class="mp-o mp-giua"><div class="mp-tt">${H.ten}</div>${vePhanTu(goc)}</div><div class="mp-nhan">Sản phẩm chính là chất nào?</div>
<div class="mp-luoi">${ds.map((d, i) => { const q = d ? khoa(d) : 'ko', dung = q === k; return `<button type="button" class="mp-the${tl !== null ? (dung ? ' mp-dung' : tl === i ? ' mp-sai' : '') : ''}" data-k="d" data-v="${i}" ${tl !== null ? 'disabled' : ''}>${d ? vePhanTu(d) : '<span>Không phản ứng</span>'}</button>`; }).join('')}</div>
${tl !== null ? kq((ds[tl] ? khoa(ds[tl]) : 'ko') === k, veDong(r.vi)) + `<div class="mp-hang">${nut('lai', '', 'Cặp khác')}</div>` : ''}</div>`;
  }
  const bo = nghe(el, (k, v) => {
    if (k === 'c') { c = v; if (!coKhac(c, t)) t = TAC_NHAN.find(x => coKhac(c, x[0]))[0]; lam(); } if (k === 't') { t = v; lam(); } if (k === 'd') tl = +v;
    if (k === 'lai') { const a = Object.keys(HYDRO).flatMap(x => TAC_NHAN.map(y => [x, y[0]])).filter(([x, y]) => coKhac(x, y) && !(x === c && y === t)); const p = a.filter(([x, y]) => duDoan(x, y).dung), z = Math.random() < 0.8 ? p : a; [c, t] = z[Math.floor(Math.random() * z.length)]; lam(); }
    ve();
  });
  lam(); ve(); return () => { bo(); el.innerHTML = ''; };
}

/* ============ 6. SO DO CHUYEN HOA, PHONG THUOC THU ============ */
const NUT_SD = { a: ['C₂H₄', 'ethylene'], b: ['C₂H₅Br', 'bromoethane'], c: ['C₂H₅OH', 'ethanol'], d: ['CH₃CHO', 'acetaldehyde'], e: ['CH₃COOH', 'acetic acid'], f: ['CH₃COOC₂H₅', 'ethyl acetate'], g: ['C₂H₅OC₂H₅', 'diethyl ether'], h: ['C₂H₅ONa', 'sodium ethoxide'] };
export const MUI_TEN = [
  ['a', 'c', 'H₂O (H₃PO₄, t°)', 'CH₂=CH₂ + H₂O ->["H₃PO₄, t°"] C₂H₅OH', 'Cộng nước vào liên kết đôi.'],
  ['c', 'a', 'H₂SO₄ đặc, 170 °C', 'C₂H₅OH ->["H₂SO₄ đặc, 170 °C"] C₂H₄ + H₂O', 'Tách nước tạo alkene ở khoảng 170 °C.'],
  ['a', 'b', 'HBr', 'CH₂=CH₂ + HBr -> C₂H₅Br', 'Cộng HBr vào liên kết đôi.'],
  ['b', 'c', 'NaOH trong nước, t°', 'C₂H₅Br + NaOH ->["H₂O, t°"] C₂H₅OH + NaBr', 'Kiềm trong nước: phản ứng thế.'],
  ['b', 'a', 'NaOH trong ethanol, t°', 'C₂H₅Br + NaOH ->["C₂H₅OH, t°"] C₂H₄ + NaBr + H₂O', 'Kiềm trong ethanol: phản ứng tách.'],
  ['c', 'g', 'H₂SO₄ đặc, 140 °C', '2C₂H₅OH ->["H₂SO₄ đặc, 140 °C"] C₂H₅OC₂H₅ + H₂O', 'Hai phân tử alcohol tách một phân tử nước, tạo ether.'],
  ['c', 'h', 'Na', '2C₂H₅OH + 2Na -> 2C₂H₅ONa + H₂', 'Na thay H của nhóm OH.'],
  ['c', 'd', 'CuO, t°', 'C₂H₅OH + CuO ->["t°"] CH₃CHO + Cu + H₂O', 'Alcohol bậc I bị oxi hoá thành aldehyde.'],
  ['d', 'c', 'NaBH₄', 'CH₃CHO + 2[H] ->["NaBH₄"] C₂H₅OH', 'Khử aldehyde thành alcohol bậc I.'],
  ['d', 'e', 'Br₂ trong nước', 'CH₃CHO + Br₂ + H₂O -> CH₃COOH + 2HBr', 'Oxi hoá aldehyde thành carboxylic acid.'],
  ['c', 'e', 'O₂, men giấm', 'C₂H₅OH + O₂ ->["men giấm"] CH₃COOH + H₂O', 'Lên men giấm.'],
  ['e', 'f', 'C₂H₅OH, H₂SO₄ đặc, t°', 'CH₃COOH + C₂H₅OH <->["H₂SO₄ đặc, t°"] CH₃COOC₂H₅ + H₂O', 'Phản ứng ester hoá, thuận nghịch.'],
];
export function ganSoDo(el) {
  let hep, i = null, ds = [], tl = null; const xong = new Set();
  const VT = () => hep ? { a: [82, 40], b: [258, 40], c: [170, 150], g: [56, 236], h: [284, 236], d: [82, 330], e: [258, 330], f: [170, 424] } : { b: [90, 60], a: [90, 220], c: [310, 140], g: [310, 270], h: [310, 24], d: [530, 60], e: [530, 220], f: [690, 140] };
  const chon = k => { i = k; tl = null; const d = MUI_TEN[k][2]; ds = tron([d, ...tron([...new Set(MUI_TEN.map(x => x[2]))].filter(x => x !== d)).slice(0, 3)]); };
  function ve() {
    hep = el.clientWidth > 0 && el.clientWidth < 640; const P = VT(), W = hep ? 340 : 780, H = hep ? 464 : 300, w = 54, h = 23; let s = '';
    MUI_TEN.forEach(([a, b], k) => {
      const [x1, y1] = P[a], [x2, y2] = P[b], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, doi = MUI_TEN.some(z => z[0] === b && z[1] === a) ? 9 : 0, nx = -uy * doi, ny = ux * doi;
      const bien = Math.min(w / Math.max(Math.abs(ux), 1e-6), h / Math.max(Math.abs(uy), 1e-6)) + 5, A = [x1 + ux * bien + nx, y1 + uy * bien + ny], B = [x2 - ux * bien + nx, y2 - uy * bien + ny], z = doi ? 0.32 : 0.5, M = [A[0] + (B[0] - A[0]) * z, A[1] + (B[1] - A[1]) * z], m = i === k ? '#c2410c' : xong.has(k) ? '#15803d' : '#64748b', g = Math.atan2(uy, ux) * 57.3;
      s += `<g data-k="m" data-v="${k}" class="mp-mt" tabindex="0" role="button" aria-label="Từ ${NUT_SD[a][1]} đến ${NUT_SD[b][1]}"><path d="M${A}L${B}" stroke="transparent" stroke-width="22"/><path d="M${A}L${B}" stroke="${m}" stroke-width="2.600"/><path d="M0 0L-10 -5V5Z" transform="translate(${B}) rotate(${g})" fill="${m}"/><circle cx="${M[0]}" cy="${M[1]}" r="11" fill="${m}"/><text x="${M[0]}" y="${M[1] + 4.5}" text-anchor="middle" fill="#fff">${k + 1}</text></g>`;
    });
    Object.entries(P).forEach(([k, [x, y]]) => { s += `<g pointer-events="none"><rect x="${x - w}" y="${y - h}" width="${2 * w}" height="${2 * h}" rx="8" fill="#fff" stroke="#334155" stroke-width="1.500"/><text x="${x}" y="${y - 1}" text-anchor="middle" class="mp-dam">${NUT_SD[k][0]}</text><text x="${x}" y="${y + 15}" text-anchor="middle" class="mp-be">${NUT_SD[k][1]}</text></g>`; });
    const m = i !== null && MUI_TEN[i];
    el.innerHTML = `<div class="mp"><p class="mp-nho">Bấm một mũi tên rồi chọn chất phản ứng và điều kiện. Đã đúng ${xong.size}/${MUI_TEN.length}.</p><div class="mp-o"><svg viewBox="0 0 ${W} ${H}" class="mp-svg mp-sodo" role="group" aria-label="Sơ đồ chuyển hoá">${s}</svg></div>
${m ? `<div class="mp-hoi"><b>Mũi tên ${i + 1}:</b> ${veDong(NUT_SD[m[0]][0])} thành ${veDong(NUT_SD[m[1]][0])} cần gì?<div class="mp-hang">${ds.map((d, j) => nut('d', j, veDong(d), tl === j, tl !== null && ds[tl] === m[2] ? 'disabled' : '')).join('')}</div></div>${tl !== null ? (ds[tl] === m[2] ? kq(true, veDong(m[4])) + `<div class="mp-pt">${veCongThuc(m[3], true)}</div>` : kq(false, 'Xem nhóm chức đổi thế nào: cộng, thế, tách, oxi hoá hay khử?')) : ''}` : ''}</div>`;
  }
  const bo = nghe(el, (k, v) => { if (k === 'm') chon(+v); if (k === 'd') { tl = +v; if (ds[tl] === MUI_TEN[i][2]) xong.add(i); } ve(); });
  const ph = e => { const g = e.target.closest && e.target.closest('g[data-k]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); chon(+g.dataset.v); ve(); } }; el.addEventListener('keydown', ph);
  const rs = () => { const x = el.clientWidth > 0 && el.clientWidth < 640; if (x !== hep) ve(); }; window.addEventListener('resize', rs);
  ve(); return () => { bo(); el.removeEventListener('keydown', ph); window.removeEventListener('resize', rs); el.innerHTML = ''; };
}
// hien tuong: [chu, mau dung dich, mau ket tua | '', sui bot]
const KO = ['Không hiện tượng', '#e0f2fe', '', false];
export const THUOC_THU = {
  quy: ['Quỳ tím', { acid: ['Quỳ tím hoá đỏ', '#fca5a5', '', false] }],
  na2co3: ['Na₂CO₃', { acid: ['Sủi bọt khí CO₂', '#e0f2fe', '', true] }],
  tollens: ['Tollens, t°', { cho: ['Có lớp bạc sáng', '#cbd5e1', '#94a3b8', false] }],
  iod: ['I₂/NaOH', { ch3co: ['Kết tủa vàng CHI₃', '#fef9c3', '#eab308', false] }],
  cuoh2: ['Cu(OH)₂, lắc', { oh2: ['Tan thành dung dịch xanh lam đậm', '#1d4ed8', '', false], acid: ['Tan thành dung dịch xanh', '#60a5fa', '', false], '*': ['Vẫn là kết tủa xanh', '#e0f2fe', '#60a5fa', false] }],
  br2: ['Nước bromine', { phenol: ['Mất màu, kết tủa trắng', '#e0f2fe', '#f8fafc', false], cho: ['Mất màu nâu đỏ', '#e0f2fe', '', false], cc: ['Mất màu nâu đỏ', '#e0f2fe', '', false], '*': ['Vẫn màu nâu đỏ', '#d97706', '', false] }],
  kmno4: ['KMnO₄, nguội', { cc: ['Mất màu tím, kết tủa nâu đen', '#e0f2fe', '#44403c', false], cho: ['Mất màu tím', '#e0f2fe', '', false], phenol: ['Mất màu tím', '#e0f2fe', '', false], '*': ['Vẫn màu tím', '#a855f7', '', false] }],
  kmno4n: ['KMnO₄, đun nóng', { cc: ['Mất màu tím, kết tủa nâu đen', '#e0f2fe', '#44403c', false], me: ['Mất màu tím, kết tủa nâu đen', '#e0f2fe', '#44403c', false], '*': ['Vẫn màu tím', '#a855f7', '', false] }],
};
const CH = { ethanol: ['Ethanol', []], propanal: ['Propanal', ['cho']], acetone: ['Acetone', ['ch3co']], acetic: ['Acetic acid', ['acid']], phenol: ['Dung dịch phenol', ['phenol']], glycerol: ['Glycerol', ['oh2']], benzene: ['Benzene', []], toluene: ['Toluene', ['me']], styrene: ['Styrene', ['cc']] };
export const BO_LO = [
  { ten: 'Bộ 1: bốn nhóm chức', chat: ['propan1ol', 'propanal', 'acetone', 'acetic'], tt: ['quy', 'na2co3', 'tollens', 'iod', 'cuoh2'] },
  { ten: 'Bộ 2: alcohol và phenol', chat: ['propan1ol', 'glycerol', 'phenol', 'acetic'], tt: ['quy', 'cuoh2', 'br2', 'na2co3'] },
  { ten: 'Bộ 3: hydrocarbon thơm', chat: ['benzene', 'toluene', 'styrene'], tt: ['quy', 'br2', 'kmno4', 'kmno4n'] },
];
CH.propan1ol = ['Propan-1-ol', []]; delete CH.ethanol;
export const hienTuong = (c, t) => { const H = THUOC_THU[t][1], k = CH[c][1].find(x => H[x]); return k ? H[k] : H['*'] || KO; };
export function ganThuocThu(el) {
  let b = 0, lo, da, doan, ket;
  const moi = k => { b = k; lo = tron(BO_LO[b].chat); da = []; doan = {}; ket = null; ve(); };
  const ong = h => `<svg viewBox="0 0 60 96" class="mp-ong" aria-hidden="true"><path d="M18 6V72a12 12 0 0 0 24 0V6" fill="#fff" stroke="#475569" stroke-width="2"/><path d="M19.200 38H40.800V72a10.800 10.800 0 0 1 -21.600 0Z" fill="${h[1]}"/>${h[2] ? `<path d="M19.200 68H40.800V72a10.800 10.800 0 0 1 -21.600 0Z" fill="${h[2]}" stroke="#64748b" stroke-width=".8"/>` : ''}${h[3] ? [24, 30, 36, 28].map((x, i) => `<circle cx="${x}" cy="70" r="2.200" fill="#fff" stroke="#64748b" stroke-width=".7" class="mp-bot2" style="animation-delay:${i * 0.25}s"/>`).join('') : ''}</svg>`;
  function ve() {
    const B = BO_LO[b];
    el.innerHTML = `<div class="mp"><div class="mp-hang">${BO_LO.map((x, k) => nut('b', k, x.ten, k === b)).join('')}</div><p class="mp-nho">Các lọ mất nhãn chứa: ${B.chat.map(c => CH[c][0]).sort().join(', ')}. Bấm một thuốc thử để thử với tất cả các lọ. Dùng càng ít thuốc thử càng tốt.</p>
<div class="mp-hang">${B.tt.map(t => nut('t', t, veDong(THUOC_THU[t][0]), da.includes(t), da.includes(t) ? 'disabled' : '')).join('')}</div>
<div class="mp-lo" style="--n:${lo.length}">${lo.map((c, i) => { const h = da.length ? hienTuong(c, da[da.length - 1]) : KO; return `<div><b>Lọ ${'ABCD'[i]}</b>${ong(h)}<select data-lo="${i}" aria-label="Lọ ${'ABCD'[i]} là chất nào"><option value="">Chọn chất</option>${B.chat.slice().sort().map(x => `<option value="${x}" ${doan[i] === x ? 'selected' : ''}>${CH[x][0]}</option>`).join('')}</select></div>`; }).join('')}</div>
${da.length ? `<div class="mp-cuon"><table class="mp-bang"><thead><tr><th>Thuốc thử</th>${lo.map((_, i) => `<th>Lọ ${'ABCD'[i]}</th>`).join('')}</tr></thead><tbody>${da.map(t => `<tr><th>${veDong(THUOC_THU[t][0])}</th>${lo.map(c => { const h = hienTuong(c, t); return `<td class="${h === KO || /^Vẫn/.test(h[0]) ? '' : 'mp-co'}">${veDong(h[0])}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
<div class="mp-hang">${nut('kt', '', 'Kiểm tra')}${nut('lai', '', 'Xáo lại các lọ')}</div>${ket || ''}</div>`;
  }
  const bo = nghe(el, (k, v) => {
    if (k === 'b') return moi(+v); if (k === 'lai') return moi(b); if (k === 't') da.push(v);
    if (k === 'kt') { const n = lo.filter((c, i) => doan[i] === c).length; ket = Object.values(doan).filter(Boolean).length < lo.length ? '<div class="mp-kq mp-sai" role="status">Chọn đủ chất cho mọi lọ trước đã.</div>' : kq(n === lo.length, n === lo.length ? `Nhận ra cả ${n} lọ với ${da.length} thuốc thử.` : `Mới đúng ${n}/${lo.length} lọ. Đối chiếu lại bảng hiện tượng.`); }
    ve();
  });
  const ch = e => { if (e.target.dataset.lo !== undefined) { doan[e.target.dataset.lo] = e.target.value; ket = null; } }; el.addEventListener('change', ch);
  moi(0); return () => { bo(); el.removeEventListener('change', ch); el.innerHTML = ''; };
}
// Danh sach mo phong theo tung tro: [ten tab, ham gan]
export const MO_PHONG = {
  can_bang: [['Buồng phản ứng', ganCanBang]], ph_chuan_do: [['Chuẩn độ', ganChuanDo], ['Pha loãng', ganPhaLoang]], nito_luu_huynh: [['Kim loại + acid', ganKimLoaiAcid]],
  ctpt_tach: [['Tìm công thức', ganTimCTPT], ['Tách chất', ganTachChat]], hydrocarbon: [['Đoán sản phẩm', ganHydrocarbon]], 
  danh_phap_hc: MO_PHONG_HC.danh_phap_hc, alcohol_phenol: [...MO_PHONG_HC.alcohol_phenol, ['Sơ đồ chuyển hoá', ganSoDo]], carbonyl_acid: [...MO_PHONG_HC.carbonyl_acid, ['Lọ mất nhãn', ganThuocThu]],
};