// Ba tab hoc dung chung cho sau tro lop 11: ly thuyet, quy trinh giai, dang bai va bay.
import { veThe, veCongThuc, veDong } from './congThuc.js';
import { so, docSo } from './moPhong11.js';
import { veYLyThuyet, ganLienKet } from './lienKet.js';
const nghe = (el, ham) => { const f = e => { const b = e.target.closest('[data-k]'); if (b && el.contains(b) && !b.disabled) ham(b.dataset.k, b.dataset.v, b); }; el.addEventListener('click', f); return () => el.removeEventListener('click', f); };
const chipBai = (ds, i) => ds.length < 2 ? '' : `<div class="mp-hang">${ds.map((b, k) => `<button type="button" class="mp-nut${k === i ? ' mp-chon' : ''}" aria-pressed="${k === i}" data-k="bai" data-v="${k}">${b.bai}. ${veDong(b.ten)}</button>`).join('')}</div>`;

// ds: cac bai cua tro, lay tu kho kien thuc
export function ganLyThuyet(el, ds, bd = 0) {
  let i = bd;
  const ve = () => { const b = ds[i]; el.innerHTML = `<div class="mp">${chipBai(ds, i)}<section class="ht-khoi"><h3>${b.bai}. ${veDong(b.ten)}</h3>${veYLyThuyet(b)}</section>${b.congThuc.length ? `<section class="ht-khoi"><h3>Công thức và phản ứng cần nhớ</h3><div class="ct-luoi">${b.congThuc.map(c => `<div class="ct-the">${veThe(c)}</div>`).join('')}</div></section>` : ''}</div>`; };
  let bo2 = ganLienKet(el);
  const bo = nghe(el, (k, v) => { if (k === 'bai') { bo2(); i = +v; ve(); bo2 = ganLienKet(el); } }); ve(); return () => { bo(); bo2(); el.innerHTML = ''; };
}
// ds: tro11.json[tro].quyTrinh
export function ganQuyTrinh(el, ds) {
  let i = 0, b = 0, sai = '', nhap = '';
  const tinh = s => veCongThuc(s.replace(/\^\((-?\d+)\)/g, '^{$1}').replace(/\^0,5/g, '^{0,5}').replace(/log\(([^)]*)\)/g, '"lg"($1)').replace(/-/g, '−'));
  function ve(f) {
    const q = ds[i], xong = b >= q.lam.length;
    el.innerHTML = `<div class="mp"><div class="mp-hang">${ds.map((x, k) => `<button type="button" class="mp-nut${k === i ? ' mp-chon' : ''}" aria-pressed="${k === i}" data-k="dang" data-v="${k}">${veDong(x.ten)}</button>`).join('')}</div>
<div class="mp-cot2"><section class="ht-khoi"><h3>Các bước giải</h3><p class="mp-nho">Dùng khi: ${veDong(q.khi)}.</p><ol class="ht-buoc">${q.buoc.map(x => `<li>${veDong(x)}</li>`).join('')}</ol></section>
<section class="ht-khoi"><h3>Làm thử từng bước</h3><p>${veDong(q.de)}</p><ol class="ht-lam">${q.lam.slice(0, b + 1).map((x, k) => {
      const D = x.kieu === 'chon' ? veDong(x.ds[x.dap]) : `${/^[\d\s,.]+$/.test(x.tinh) ? '' : tinh(x.tinh) + ' = '}<b>${so(x.dap, 4)}${x.dv ? ' ' + veDong(x.dv) : ''}</b>`;
      return `<li${k < b ? ' class="ht-xong"' : ''}><div>${veDong(x.hoi)}</div>${k < b ? `<div>${D}</div>` : x.kieu === 'chon' ? `<div class="mp-hang">${x.ds.map((y, j) => `<button type="button" class="mp-nut" data-k="chon" data-v="${j}">${veDong(y)}</button>`).join('')}</div>` : `<div class="mp-hang"><input class="mp-in" inputmode="decimal" data-in aria-label="Kết quả" value="${nhap}"> ${veDong(x.dv)} <button type="button" class="mp-nut" data-k="kt">Kiểm tra</button><button type="button" class="mp-nut mp-phu" data-k="xem">Xem cách tính</button></div>`}${k === b && sai ? `<div class="mp-kq mp-sai" role="status">${sai}</div>` : ''}</li>`; }).join('')}</ol>${xong ? `<div class="mp-kq mp-dung" role="status"><b>Xong bài mẫu.</b> Làm lại không nhìn các bước, hoặc sang dạng khác.</div><button type="button" class="mp-nut" data-k="lai">Làm lại</button>` : ''}</section></div></div>`;
    if (f) { const o = el.querySelector('[data-in]'); if (o) o.focus({ preventScroll: true }); }
  }
  const bo = nghe(el, (k, v) => {
    const x = ds[i].lam[b], o = el.querySelector('[data-in]'); if (o) nhap = o.value.replace(/[^\d.,−-]/g, '');
    const qua = () => { b++; sai = nhap = ''; };
    if (k === 'dang') { i = +v; b = 0; sai = nhap = ''; } if (k === 'lai') { b = 0; sai = nhap = ''; }
    if (k === 'chon') { if (+v === x.dap) qua(); else sai = 'Chưa đúng, đọc lại các bước giải rồi chọn lại.'; }
    if (k === 'xem') sai = `Cách tính: ${tinh(x.tinh)}`;
    if (k === 'kt') { const n = docSo(nhap); if (isNaN(n)) sai = 'Nhập một số.'; else if (Math.abs(n - x.dap) <= Math.max(Math.abs(x.dap) * 0.01, 1e-9)) qua(); else sai = 'Chưa đúng. Bấm "Xem cách tính" nếu cần.'; }
    ve(k !== 'dang');
  });
  const e = v => { if (v.key === 'Enter' && v.target.matches('[data-in]')) el.querySelector('[data-k="kt"]').click(); }; el.addEventListener('keydown', e);
  ve(); return () => { bo(); el.removeEventListener('keydown', e); el.innerHTML = ''; };
}
// ds: cac bai trong kho (baiTap, bay); bay: tro11.json[tro].bay
export function ganDangBay(el, ds, bay) {
  const mo = new Set(), tl = {}; const D = ds.flatMap(b => b.baiTap.map(x => ({ ...x, bai: b.bai }))), S = ds.flatMap(b => b.bay);
  const ve = () => { el.innerHTML = `<div class="mp"><section class="ht-khoi"><h3>Dạng bài hay gặp (${D.length})</h3><div class="ht-luoi">${D.map((x, i) => `<article class="ht-the"><h4>${veDong(x.dang)}</h4><p>${veDong(x.de)}</p><button type="button" class="mp-nut" data-k="giai" data-v="${i}" aria-expanded="${mo.has(i)}">${mo.has(i) ? 'Ẩn lời giải' : 'Xem lời giải'}</button>${mo.has(i) ? `<ol>${x.giai.map(g => `<li>${veDong(g)}</li>`).join('')}</ol><p class="ht-ds">Đáp số: <b>${veDong(x.dapSo)}</b></p>` : ''}</article>`).join('')}</div></section>
<section class="ht-khoi"><h3>Thử thách bẫy (${bay.filter((b, i) => tl[i] === b.dap).length}/${bay.length})</h3><div class="ht-luoi">${bay.map((b, i) => `<article class="ht-the"><p><b>${veDong(b.hoi)}</b></p><div class="ht-cot">${b.ds.map((x, j) => `<button type="button" class="mp-nut ht-trai${tl[i] === j ? (j === b.dap ? ' mp-dung' : ' mp-sai') : ''}" data-k="bay" data-v="${i}-${j}">${veDong(x)}</button>`).join('')}</div>${tl[i] === undefined ? '' : tl[i] === b.dap ? `<div class="mp-kq mp-dung" role="status">${veDong(b.vi)}</div>` : '<div class="mp-kq mp-sai" role="status">Mắc bẫy rồi, thử lại.</div>'}</article>`).join('')}</div></section>
<section class="ht-khoi"><h3>Nhầm lẫn thường gặp</h3><dl class="ht-nham">${S.map(([a, b]) => `<div><dt>${veDong(a)}</dt><dd>${veDong(b)}</dd></div>`).join('')}</dl></section></div>`; };
  const bo = nghe(el, (k, v) => { if (k === 'giai') { mo.has(+v) ? mo.delete(+v) : mo.add(+v); } if (k === 'bay') { const [i, j] = v.split('-').map(Number); tl[i] = j; } ve(); });
  ve(); return () => { bo(); el.innerHTML = ''; };
}