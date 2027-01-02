// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

import '../data/kho/nguonLyThuyet';
import KHO_DATA from '../data/kho/kho.json';
import KHO_11 from '../data/kho/kho11.json';
import KHO_12 from '../data/kho/kho12.json';
import DANH_PHAP_11 from '../data/kho/danhPhap11.json';
import DANH_PHAP_12 from '../data/kho/danhPhap12.json';
import LIEN_KET from '../data/kho/lienKet.json';
import { themY, timDich, veYLyThuyet, moLienKet } from '../data/kho/lienKet';
import { MO_PHONG_11 } from '../data/kho/phoIRMS';
import { MO_PHONG_12 } from '../data/kho/moPhong12b';
import { THEM_11 } from '../data/kho/moPhong12c';
import { veDong } from '../data/kho/congThuc';
import { CHAT_CHUNG, trangThaiChung } from '../data/kho/hoatHoaLienKet';
import YLyThuyet from '../data/kho/YLyThuyet';
import { lamSach } from '../../scripts/lamSach.mjs';

afterEach(() => {
  cleanup();
  document.querySelectorAll('dialog.lk-bang').forEach((d) => d.remove());
});

const tho = (t) => String(t).replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase();
const stripTags = (html) => String(html || '').replace(/<[^>]+>/g, '');

function ensureDialogPolyfill() {
  if (typeof HTMLDialogElement === 'undefined') return;
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute('open', '');
      this.open = true;
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute('open');
      this.open = false;
    };
  }
}

describe('PROMPT CHEMGAMES-LY-THUYET-7-12 (Mục 9b & 10) – Lý thuyết liên kết & hình góp chung', () => {
  it('10.1 lienKet.json phủ đủ mọi bài lớp 7–12 và 14 phần danh pháp; khớp 1–1 đủ 690 ý, mỗi ý có pt hoặc vd', () => {
    const rawAll = [...KHO_DATA, ...KHO_11, ...KHO_12, ...DANH_PHAP_11, ...DANH_PHAP_12];
    expect(rawAll).toHaveLength(108);
    expect(Object.keys(LIEN_KET)).toHaveLength(108);

    let totalY = 0;
    for (const b0 of rawAll) {
      const b = themY(b0, LIEN_KET);
      const ds = LIEN_KET[b.id];
      expect(Array.isArray(ds), `Thiếu lienKet cho ${b.id}`).toBe(true);
      expect(b.ghiNho.length, `Số ý ghiNho khác lienKet ở ${b.id}`).toBe(ds.length);

      const matchedIdx = new Set();
      for (const s of b.ghiNho) {
        const k = tho(s);
        const hits = ds.map((o, i) => (k.startsWith(o.dau) ? i : -1)).filter((i) => i >= 0);
        expect(hits, `Câu trong ${b.id} không khớp duy nhất 1 ý: ${s}`).toHaveLength(1);
        matchedIdx.add(hits[0]);
      }
      expect(matchedIdx.size, `Ý lienKet chưa khớp hết ở ${b.id}`).toBe(ds.length);

      ds.forEach((o, i) => {
        totalY += 1;
        const hasPt = Array.isArray(o.pt) && o.pt.length > 0;
        const hasVd = typeof o.vd === 'string' && o.vd.trim().length > 0;
        expect(hasPt || hasVd, `${b.id}[${i}] phải có pt hoặc vd`).toBe(true);
      });
    }
    expect(totalY).toBe(690);
  });

  it('10.2 Toàn bộ 1829 nút trong lienKet.json (gồm 19 nút Hoạt hình mới) đều tìm được đích (timDich !== null)', () => {
    let totalButtons = 0;
    const missing = [];
    for (const [baiId, list] of Object.entries(LIEN_KET)) {
      list.forEach((o, i) => {
        for (const d of o.den || []) {
          totalButtons += 1;
          if (!timDich(d)) missing.push({ baiId, i, d });
        }
      });
    }
    expect(totalButtons).toBe(1829);
    expect(missing).toEqual([]);
  });

  it('10.3 Dựng veYLyThuyet của mọi bài sạch ký tự thô; Cₙ(H₂O)ₘ có <sub>m</sub> cùng cỡ <sub>n</sub>', () => {
    expect(veDong('Cₙ(H₂O)ₘ')).toBe('C<sub>n</sub>(H<sub>2</sub>O)<sub>m</sub>');
    expect(veDong('C₂ₖH₃ₖClₖ')).toBe('C<sub>2k</sub>H<sub>3k</sub>Cl<sub>k</sub>');

    const rawAll = [...KHO_DATA, ...KHO_11, ...KHO_12, ...DANH_PHAP_11, ...DANH_PHAP_12];
    const forbidden = ['undefined', '$', '{', '//', '->'];
    for (const b of rawAll) {
      const html = veYLyThuyet(b, true);
      const plain = stripTags(html);
      for (const bad of forbidden) {
        expect(plain.includes(bad), `${b.id} chứa "${bad}" trong veYLyThuyet`).toBe(false);
      }
    }
  });

  it('10.4 themY chạy hai lần không thêm trùng; lamSach(s) === s cho mọi pt, vd, them', () => {
    const rawAll = [...KHO_DATA, ...KHO_11, ...KHO_12, ...DANH_PHAP_11, ...DANH_PHAP_12];
    for (const b0 of rawAll) {
      const once = themY(b0, LIEN_KET);
      const twice = themY(once, LIEN_KET);
      expect(twice.ghiNho).toEqual(once.ghiNho);
    }

    for (const [baiId, list] of Object.entries(LIEN_KET)) {
      list.forEach((o, i) => {
        if (o.vd) expect(lamSach(o.vd), `${baiId}[${i}].vd`).toBe(o.vd);
        if (o.them) expect(lamSach(o.them), `${baiId}[${i}].them`).toBe(o.them);
        for (const p of o.pt || []) {
          expect(lamSach(p), `${baiId}[${i}].pt`).toBe(p);
        }
      });
    }
  });

  it('10.5 Mở rồi đóng bảng dialog của từng mô phỏng hai lần: không còn dialog, rAF hay listener', () => {
    ensureDialogPolyfill();
    const activeRafs = new Set();
    let nextRaf = 1;
    const winListeners = new Set();
    const docListeners = new Set();

    const origRaf = window.requestAnimationFrame;
    const origCaf = window.cancelAnimationFrame;
    const origWinAdd = window.addEventListener;
    const origWinRem = window.removeEventListener;
    const origDocAdd = document.addEventListener;
    const origDocRem = document.removeEventListener;
    const origGetContext = HTMLCanvasElement.prototype.getContext;

    const fakeCtx = {
      setTransform: () => {}, clearRect: () => {}, fillRect: () => {}, strokeRect: () => {},
      beginPath: () => {}, closePath: () => {}, moveTo: () => {}, lineTo: () => {},
      arc: () => {}, ellipse: () => {}, quadraticCurveTo: () => {}, bezierCurveTo: () => {},
      fill: () => {}, stroke: () => {}, fillText: () => {}, strokeText: () => {},
      save: () => {}, restore: () => {}, translate: () => {}, rotate: () => {}, scale: () => {},
      setLineDash: () => {}, measureText: () => ({ width: 20 }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
      createLinearGradient: () => ({ addColorStop: () => {} }),
    };

    window.requestAnimationFrame = () => { const id = nextRaf++; activeRafs.add(id); return id; };
    window.cancelAnimationFrame = (id) => { activeRafs.delete(id); };
    window.addEventListener = (t, fn, o) => { winListeners.add(`${t}:${String(fn)}`); return origWinAdd.call(window, t, fn, o); };
    window.removeEventListener = (t, fn, o) => { winListeners.delete(`${t}:${String(fn)}`); return origWinRem.call(window, t, fn, o); };
    document.addEventListener = (t, fn, o) => { docListeners.add(`${t}:${String(fn)}`); return origDocAdd.call(document, t, fn, o); };
    document.removeEventListener = (t, fn, o) => { docListeners.delete(`${t}:${String(fn)}`); return origDocRem.call(document, t, fn, o); };
    HTMLCanvasElement.prototype.getContext = () => fakeCtx;

    try {
      const allSims = {
        ...MO_PHONG_11,
        ...MO_PHONG_12,
        hydrocarbon: [...(MO_PHONG_11.hydrocarbon || []), ...(THEM_11.hydrocarbon || [])],
      };

      let checkedCount = 0;
      for (const [gid, list] of Object.entries(allSims)) {
        for (const [ten] of list) {
          checkedCount += 1;
          for (let round = 0; round < 2; round += 1) {
            activeRafs.clear();
            winListeners.clear();
            docListeners.clear();
            moLienKet(['m', gid, ten]);
            const dlg = document.querySelector('dialog.lk-bang');
            expect(dlg, `Dialog không mở cho ${gid}:${ten}`).toBeTruthy();
            fireEvent.click(dlg.querySelector('[data-dong]'));
            expect(document.querySelector('dialog.lk-bang'), `Còn dialog sau khi đóng ${gid}:${ten}`).toBeNull();
            expect(activeRafs.size, `Rò rỉ rAF ở ${gid}:${ten} vòng ${round + 1}`).toBe(0);
            expect(winListeners.size, `Rò rỉ window listener ở ${gid}:${ten} vòng ${round + 1}`).toBe(0);
            expect(docListeners.size, `Rò rỉ document listener ở ${gid}:${ten} vòng ${round + 1}`).toBe(0);
          }
        }
      }
      expect(checkedCount).toBeGreaterThanOrEqual(50);

      // Kiểm YLyThuyet mở và tự đóng dialog khi unmount
      const k12b4 = KHO_12.find((b) => b.id === 'k12_b4');
      const v = render(<YLyThuyet bai={k12b4} />);
      const simBtn = v.container.querySelector('button.lk-m');
      expect(simBtn).toBeTruthy();
      fireEvent.click(simBtn);
      expect(document.querySelector('dialog.lk-bang[open]')).toBeTruthy();
      v.unmount();
      expect(document.querySelector('dialog.lk-bang')).toBeNull();
    } finally {
      window.requestAnimationFrame = origRaf;
      window.cancelAnimationFrame = origCaf;
      window.addEventListener = origWinAdd;
      window.removeEventListener = origWinRem;
      document.addEventListener = origDocAdd;
      document.removeEventListener = origDocRem;
      HTMLCanvasElement.prototype.getContext = origGetContext;
    }
  });

  it('9b. Hình góp chung electron (CHAT_CHUNG): không đè lớp trong (t = 0..1 bước 0,02) và mọi cặp electron ở t = 1 cách nhau >= 9', () => {
    const keys = Object.keys(CHAT_CHUNG);
    expect(keys.length).toBeGreaterThanOrEqual(8);

    for (const ma of keys) {
      for (let step = 0; step <= 50; step += 1) {
        const t = Number((step * 0.02).toFixed(2));
        const st = trangThaiChung(ma, t);

        // 1. Tâm electron chung cách mọi vòng lớp trong của mọi nguyên tử ít nhất 5
        const sharedEs = st.e.filter((el) => el.loai === 'chung');
        for (const el of sharedEs) {
          for (const a of st.nguyenTu) {
            const innerRings = a.vong.slice(0, -1);
            for (const rIn of innerRings) {
              const distToCenter = Math.hypot(el.p[0] - a.cx, el.p[1] - a.cy);
              const gap = distToCenter - rIn;
              expect(
                gap,
                `${ma} t=${t}: e chung gần vòng trong r=${rIn} của ${a.kh} (gap=${gap.toFixed(2)})`,
              ).toBeGreaterThanOrEqual(5 - 1e-6);
            }
          }
        }

        // 2. Vòng ngoài của nguyên tử bên cạnh cách vòng lớp trong của mọi nguyên tử khác ít nhất 5
        for (let i = 0; i < st.nguyenTu.length; i += 1) {
          const a = st.nguyenTu[i];
          const innerRingsA = a.vong.slice(0, -1);
          if (innerRingsA.length === 0) continue;
          const rInMaxA = innerRingsA[innerRingsA.length - 1];
          for (let j = 0; j < st.nguyenTu.length; j += 1) {
            if (i === j) continue;
            const b = st.nguyenTu[j];
            const rOutB = b.vong[b.vong.length - 1];
            const dCenters = Math.hypot(a.cx - b.cx, a.cy - b.cy);
            const gap = dCenters - rOutB - rInMaxA;
            expect(
              gap,
              `${ma} t=${t}: vòng ngoài ${b.kh} cắt gần vòng trong ${a.kh} (gap=${gap.toFixed(2)})`,
            ).toBeGreaterThanOrEqual(5 - 1e-6);
          }
        }
      }

      // 3. Lúc t = 1 không có hai electron nào cách nhau dưới 9
      const st1 = trangThaiChung(ma, 1);
      for (let i = 0; i < st1.e.length; i += 1) {
        for (let j = i + 1; j < st1.e.length; j += 1) {
          const d = Math.hypot(st1.e[i].p[0] - st1.e[j].p[0], st1.e[i].p[1] - st1.e[j].p[1]);
          expect(
            d,
            `${ma} t=1: e[${i}] và e[${j}] quá gần (d=${d.toFixed(2)})`,
          ).toBeGreaterThanOrEqual(9 - 1e-6);
        }
      }
    }
  });
});
