// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import '../data/kho/nguonLyThuyet';
import LIEN_KET from '../data/kho/lienKet.json';
import { PHIM, ganChuyenDong } from '../data/kho/chuyenDong';
import PhimNgan from '../data/kho/PhimNgan';
import { timDich, moLienKet } from '../data/kho/lienKet';

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove('giam-chuyen-dong');
  document.querySelectorAll('dialog.lk-bang').forEach((d) => d.remove());
});

describe('PROMPT CHEMGAMES-HOAT-HINH (Mục 1.5) – Trình chạy hoạt hình & nút Hoạt hình', () => {
  it('Đủ 14 mã phim; t = 0..1 bước 0,02: ve() không có NaN, undefined; mốc lời thoại bắt đầu từ 0 và tăng dần', () => {
    const expectedIds = [
      'vdw', 'hcl', 'hexe', 'hbond', 'soi', 'soich4', 'ncnacl',
      'gion', 'zncu', 'ss', 'sp', 'pp', 'pi', 'cl2',
    ];
    expect(Object.keys(PHIM).sort()).toEqual([...expectedIds].sort());

    for (const ma of expectedIds) {
      const p = PHIM[ma];
      expect(p.dai).toBeGreaterThan(0);
      expect(Array.isArray(p.khung) && p.khung.length === 2).toBe(true);
      expect(Array.isArray(p.loi) && p.loi.length >= 2).toBe(true);
      expect(p.loi[0][0], `${ma} mốc đầu phải = 0`).toBe(0);
      for (let i = 1; i < p.loi.length; i += 1) {
        expect(p.loi[i][0], `${ma} mốc ${i} phải > mốc ${i - 1}`).toBeGreaterThan(p.loi[i - 1][0]);
      }

      for (let step = 0; step <= 50; step += 1) {
        const t = Number((step * 0.02).toFixed(2));
        const svgHtml = p.ve(`test_${ma}_`, t, t * p.dai);
        expect(typeof svgHtml).toBe('string');
        expect(svgHtml.length).toBeGreaterThan(20);
        expect(svgHtml.includes('NaN'), `${ma} t=${t} chứa NaN`).toBe(false);
        expect(svgHtml.includes('undefined'), `${ma} t=${t} chứa undefined`).toBe(false);
      }
    }
  });

  it('Gắn rồi gỡ ganChuyenDong và <PhimNgan /> không để lại requestAnimationFrame nào chạy', () => {
    const activeRafs = new Set();
    let nextId = 1;
    const origRaf = window.requestAnimationFrame;
    const origCaf = window.cancelAnimationFrame;

    window.requestAnimationFrame = () => {
      const id = nextId++;
      activeRafs.add(id);
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      activeRafs.delete(id);
    };

    try {
      for (const ma of Object.keys(PHIM)) {
        const host = document.createElement('div');
        document.body.appendChild(host);
        const go = ganChuyenDong(host, ma);
        expect(activeRafs.size, `${ma} phải đăng ký rAF`).toBeGreaterThan(0);
        go();
        expect(activeRafs.size, `${ma} rò rỉ rAF sau khi gỡ`).toBe(0);
        host.remove();
      }

      const { unmount, container } = render(<PhimNgan ma="vdw" data-testid="test-phim" />);
      expect(container.querySelector('svg')).toBeTruthy();
      expect(activeRafs.size).toBeGreaterThan(0);
      unmount();
      expect(activeRafs.size).toBe(0);
    } finally {
      window.requestAnimationFrame = origRaf;
      window.cancelAnimationFrame = origCaf;
    }
  });

  it('Khi bật .giam-chuyen-dong phim đứng ở cảnh cuối, bấm Xem lại vẫn chạy được', () => {
    document.documentElement.classList.add('giam-chuyen-dong');
    const { container } = render(<PhimNgan ma="hbond" />);
    const btn = container.querySelector('.cd-chay');
    expect(btn.textContent).toBe('Xem lại');
    fireEvent.click(btn);
    expect(btn.textContent).toBe('Tạm dừng');
  });

  it('Mọi nút "p" trong lienKet.json đều có mã phim thật và mở/đóng được qua moLienKet', () => {
    if (typeof HTMLDialogElement !== 'undefined' && !HTMLDialogElement.prototype.showModal) {
      HTMLDialogElement.prototype.showModal = function showModal() {
        this.setAttribute('open', '');
        this.open = true;
      };
      HTMLDialogElement.prototype.close = function close() {
        this.removeAttribute('open');
        this.open = false;
      };
    }

    const pButtons = [];
    for (const [baiId, list] of Object.entries(LIEN_KET)) {
      for (const item of list) {
        for (const d of item.den || []) {
          if (d[0] === 'p') {
            pButtons.push({ baiId, ma: d[1], d });
            expect(PHIM[d[1]], `Mã phim không tồn tại: ${d[1]} trong ${baiId}`).toBeTruthy();
            expect(timDich(d)).toEqual({ muc: d[1] });
          }
        }
      }
    }
    expect(pButtons.length).toBe(19);

    // Mở và đóng thử một nút Hoạt hình qua moLienKet
    moLienKet(pButtons[0].d);
    const dlg = document.querySelector('dialog.lk-bang.lk-bang-p[open]');
    expect(dlg).toBeTruthy();
    expect(dlg.querySelector('.cd svg')).toBeTruthy();
    fireEvent.click(dlg.querySelector('[data-dong]'));
    expect(document.querySelector('dialog.lk-bang')).toBeNull();
  });
});
