// Ba tab hoc dung chung cho sau tro lop 11: ly thuyet, quy trinh giai, dang bai va bay.
import { veThe, veCongThuc, veDong } from './congThuc.js';
import { so } from './moPhong11.js';
import { veYLyThuyet, ganLienKet } from './lienKet.js';
import { soO, locDapSo, docDapSo, chamDapSo } from '../../utils/dapSo.js';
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
export function ganQuyTrinh(el, ds, { laGiaoVien = true } = {}) {
  let i = 0, b = 0, sai = '', saiDo = false, nhap = '', dangGo = false;
  const tinh = s => veCongThuc(s.replace(/\^\((-?\d+)\)/g, '^{$1}').replace(/\^0,5/g, '^{0,5}').replace(/log\(([^)]*)\)/g, '"lg"($1)').replace(/-/g, '−'));
  const demO = (dap) => Math.max(soO(dap), String(dap).length);
  const veO = (x) => {
    const tong = demO(x.dap);
    const mau = saiDo ? 'border-red-600 bg-red-50 text-red-700' : 'border-[#1B263B] bg-white text-[#1B263B]';
    const oSpan = Array.from({ length: tong }, (_, k) => {
      const activeRing = dangGo && !saiDo && k === Math.min(nhap.length, tong - 1) ? ' ring-2 ring-[#E84A27] border-[#E84A27]' : '';
      return `<span data-o-idx="${k}" aria-hidden="true" class="w-10 h-12 sm:w-12 sm:h-12 rounded-lg border-2 flex items-center justify-center text-xl font-bold ${mau}${activeRing}">${nhap[k] || ''}</span>`;
    }).join('');
    return `<div data-testid="quyt-o-dap-so" data-trang-thai="${saiDo ? 'sai' : 'chua-nop'}" class="mt-2 space-y-1.5">
      <div class="flex flex-wrap items-center gap-2">
        <div class="relative inline-flex gap-1.5">${oSpan}<input data-in type="text" inputmode="decimal" autocomplete="off" aria-label="Kết quả" value="${nhap}" class="absolute inset-0 w-full h-full opacity-0 cursor-text text-base"></div>
        <button type="button" data-k="dau" aria-label="Thêm hoặc bỏ dấu âm" class="w-10 h-12 rounded-lg border border-slate-300 bg-slate-50 text-lg font-bold text-[#1B263B] cursor-pointer">±</button>
        ${x.dv ? `<span class="text-sm font-semibold text-slate-700">${veDong(x.dv)}</span>` : ''}
      </div>
      <p class="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
      <div class="mp-hang">
        <button type="button" class="mp-nut${!nhap ? ' opacity-50 cursor-not-allowed' : ''}" data-k="kt"${!nhap ? ' disabled' : ''}>Kiểm tra</button>
        ${laGiaoVien ? '<button type="button" class="mp-nut mp-phu" data-k="xem">Xem cách tính</button>' : ''}
      </div>
    </div>`;
  };
  const capNhatO = () => {
    const x = ds[i]?.lam?.[b];
    if (!x || x.kieu === 'chon') return;
    const tong = demO(x.dap);
    const wrap = el.querySelector('[data-testid="quyt-o-dap-so"]');
    if (!wrap) return;
    wrap.dataset.trangThai = saiDo ? 'sai' : 'chua-nop';
    const mau = saiDo ? 'border-red-600 bg-red-50 text-red-700' : 'border-[#1B263B] bg-white text-[#1B263B]';
    wrap.querySelectorAll('[data-o-idx]').forEach((sp, k) => {
      sp.textContent = nhap[k] || '';
      const activeRing = dangGo && !saiDo && k === Math.min(nhap.length, tong - 1) ? ' ring-2 ring-[#E84A27] border-[#E84A27]' : '';
      sp.className = `w-10 h-12 sm:w-12 sm:h-12 rounded-lg border-2 flex items-center justify-center text-xl font-bold ${mau}${activeRing}`;
    });
    const ktBtn = el.querySelector('[data-k="kt"]');
    if (ktBtn) {
      ktBtn.disabled = !nhap;
      ktBtn.classList.toggle('opacity-50', !nhap);
      ktBtn.classList.toggle('cursor-not-allowed', !nhap);
    }
    const errEl = el.querySelector('[data-quyt-sai]');
    if (errEl && !sai) errEl.remove();
  };
  function ve(f) {
    const q = ds[i], xong = b >= q.lam.length;
    el.innerHTML = `<div class="mp"><div class="mp-hang">${ds.map((x, k) => `<button type="button" class="mp-nut${k === i ? ' mp-chon' : ''}" aria-pressed="${k === i}" data-k="dang" data-v="${k}">${veDong(x.ten)}</button>`).join('')}</div>
<div class="mp-cot2"><section class="ht-khoi"><h3>Các bước giải</h3><p class="mp-nho">Dùng khi: ${veDong(q.khi)}.</p><ol class="ht-buoc">${q.buoc.map(x => `<li>${veDong(x)}</li>`).join('')}</ol></section>
<section class="ht-khoi"><h3>Làm thử từng bước</h3><p>${veDong(q.de)}</p><ol class="ht-lam">${q.lam.slice(0, b + 1).map((x, k) => {
      const D = x.kieu === 'chon' ? veDong(x.ds[x.dap]) : `${/^[\d\s,.]+$/.test(x.tinh) ? '' : tinh(x.tinh) + ' = '}<b>${so(x.dap, 4)}${x.dv ? ' ' + veDong(x.dv) : ''}</b>`;
      return `<li${k < b ? ' class="ht-xong"' : ''}><div>${veDong(x.hoi)}</div>${k < b ? `<div>${D}</div>` : x.kieu === 'chon' ? `<div class="mp-hang">${x.ds.map((y, j) => `<button type="button" class="mp-nut" data-k="chon" data-v="${j}">${veDong(y)}</button>`).join('')}</div>` : veO(x)}${k === b && sai ? `<div data-quyt-sai class="mp-kq mp-sai" role="status">${sai}</div>` : ''}</li>`; }).join('')}</ol>${xong ? `<div class="mp-kq mp-dung" role="status"><b>Xong bài mẫu.</b> Làm lại không nhìn các bước, hoặc sang dạng khác.</div><button type="button" class="mp-nut" data-k="lai">Làm lại</button>` : ''}</section></div></div>`;
    if (f) { const o = el.querySelector('[data-in]'); if (o) o.focus({ preventScroll: true }); }
  }
  const bo = nghe(el, (k, v) => {
    const x = ds[i].lam[b], o = el.querySelector('[data-in]');
    if (o && x && x.kieu !== 'chon') nhap = locDapSo(o.value, demO(x.dap));
    const qua = () => { b++; sai = nhap = ''; saiDo = false; };
    if (k === 'dang') { i = +v; b = 0; sai = nhap = ''; saiDo = false; }
    if (k === 'lai') { b = 0; sai = nhap = ''; saiDo = false; }
    if (k === 'dau' && x && x.kieu !== 'chon') {
      nhap = locDapSo(nhap.startsWith('−') ? nhap.slice(1) : `−${nhap}`, demO(x.dap));
      sai = ''; saiDo = false;
    }
    if (k === 'chon') { if (+v === x.dap) qua(); else sai = 'Chưa đúng, đọc lại các bước giải rồi chọn lại.'; }
    if (k === 'xem' && laGiaoVien) { sai = `Cách tính: ${tinh(x.tinh)}`; saiDo = false; }
    if (k === 'kt') {
      const n = docDapSo(nhap);
      const tol = typeof x.sai === 'number' ? x.sai : Math.max(Math.abs(x.dap) * 0.01, 0);
      if (isNaN(n)) { sai = 'Nhập một số.'; saiDo = true; }
      else if (chamDapSo(nhap, x.dap, tol)) qua();
      else {
        sai = laGiaoVien
          ? 'Chưa đúng, em sửa rồi nộp lại nhé. Bấm "Xem cách tính" nếu cần.'
          : 'Chưa đúng, em sửa rồi nộp lại nhé';
        saiDo = true;
      }
    }
    ve(k !== 'dang');
  });
  const onInput = (ev) => {
    if (!ev.target.matches('[data-in]')) return;
    const x = ds[i]?.lam?.[b];
    if (!x || x.kieu === 'chon') return;
    nhap = locDapSo(ev.target.value, demO(x.dap));
    ev.target.value = nhap;
    sai = ''; saiDo = false;
    capNhatO();
  };
  const onFocusIn = (ev) => { if (ev.target.matches('[data-in]')) { dangGo = true; capNhatO(); } };
  const onFocusOut = (ev) => { if (ev.target.matches('[data-in]')) { dangGo = false; capNhatO(); } };
  const onKeyDown = (ev) => {
    if (ev.key === 'Enter' && ev.target.matches('[data-in]') && nhap) {
      ev.preventDefault();
      el.querySelector('[data-k="kt"]')?.click();
    }
  };
  el.addEventListener('input', onInput);
  el.addEventListener('focusin', onFocusIn);
  el.addEventListener('focusout', onFocusOut);
  el.addEventListener('keydown', onKeyDown);
  ve();
  return () => {
    bo();
    el.removeEventListener('input', onInput);
    el.removeEventListener('focusin', onFocusIn);
    el.removeEventListener('focusout', onFocusOut);
    el.removeEventListener('keydown', onKeyDown);
    el.innerHTML = '';
  };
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