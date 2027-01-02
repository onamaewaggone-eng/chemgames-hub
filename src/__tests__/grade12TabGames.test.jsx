// @vitest-environment jsdom
import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

import KHO_OLD from '../data/kho/kho.json';
import KHO_11 from '../data/kho/kho11.json';
import TRO_11 from '../data/kho/tro11.json';
import KHO_12 from '../data/kho/kho12.json';
import DANH_PHAP_12 from '../data/kho/danhPhap12.json';
import TRO_12 from '../data/kho/tro12.json';
import { veThe, veDong } from '../data/kho/congThuc';
import { DUONG } from '../data/kho/moPhong12';
import {
  DIEN_CUC,
  pin,
  DD,
  dienPhan,
  nhungKL,
  ketTua,
  cauHinhIon,
  MAU_NUOC,
  lamMem,
  MO_PHONG_12,
} from '../data/kho/moPhong12b';
import {
  ANKEN,
  coHinhHoc,
  xenPhu,
  DANG_PR,
  khoiProtein,
  THEM_11,
} from '../data/kho/moPhong12c';
import {
  ALL_DATA,
  DATA_GRADE_12,
  DATA_GRADE_12_TAB,
  GRADE_12_TAB_GAME_IDS,
  GAMES,
  DATA_METAL,
} from '../data';
import { encodeRoomCode, decodeRoomCode } from '../utils/accessControl';
import { docChuyenDong, datChuyenDong, giamChuyenDong } from '../utils/chuyenDong';
import ElectroEqGame from '../components/games/ElectroEqGame';
import { TeacherSessionContext } from '../utils/worksheetContext';

afterEach(() => {
  cleanup();
  datChuyenDong(true);
});

const RAW_HTML_BAD = [
  { label: 'undefined', test: (t) => t.includes('undefined') },
  { label: '$', test: (t) => t.includes('$') },
  { label: '{', test: (t) => t.includes('{') },
  { label: '//', test: (t) => t.includes('//') },
  { label: '_', test: (t) => t.includes('_') },
];

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, '');
}

function assertCleanRendered(html, ctx) {
  const plain = stripTags(html);
  for (const rule of RAW_HTML_BAD) {
    expect(rule.test(plain), `${ctx} chứa "${rule.label}": ${plain}`).toBe(false);
  }
}

function checkVeAllLessons(lessons, prefix) {
  for (const b of lessons) {
    (b.ghiNho || []).forEach((g, i) => assertCleanRendered(veDong(g), `${prefix}.${b.id}.ghiNho[${i}]`));
    (b.congThuc || []).forEach((c, i) => assertCleanRendered(veThe(c), `${prefix}.${b.id}.congThuc[${i}]`));
    (b.baiTap || []).forEach((bt, i) => {
      assertCleanRendered(veDong(bt.de), `${prefix}.${b.id}.baiTap[${i}].de`);
      (bt.giai || []).forEach((g, j) => assertCleanRendered(veDong(g), `${prefix}.${b.id}.baiTap[${i}].giai[${j}]`));
      assertCleanRendered(veDong(bt.dapSo), `${prefix}.${b.id}.baiTap[${i}].dapSo`);
    });
    (b.bay || []).forEach((pair, i) => {
      assertCleanRendered(veDong(pair[0]), `${prefix}.${b.id}.bay[${i}][0]`);
      assertCleanRendered(veDong(pair[1]), `${prefix}.${b.id}.bay[${i}][1]`);
    });
  }
}

function checkVeAllTro(troObj, prefix) {
  for (const [gid, data] of Object.entries(troObj)) {
    (data.baiTap || []).forEach((q) => {
      assertCleanRendered(veDong(q.de), `${prefix}.${gid}.${q.id}.de`);
      if (q.giai) assertCleanRendered(veDong(q.giai), `${prefix}.${gid}.${q.id}.giai`);
      if (q.bay) assertCleanRendered(veDong(q.bay), `${prefix}.${gid}.${q.id}.bay`);
      (q.ds || []).forEach((o, i) => assertCleanRendered(veDong(o), `${prefix}.${gid}.${q.id}.ds[${i}]`));
      (q.y || []).forEach((y, i) => assertCleanRendered(veDong(y), `${prefix}.${gid}.${q.id}.y[${i}]`));
      (q.buoc || []).forEach((st, i) => {
        assertCleanRendered(veDong(st.hoi), `${prefix}.${gid}.${q.id}.buoc[${i}].hoi`);
        if (st.tinh) assertCleanRendered(veDong(st.tinh), `${prefix}.${gid}.${q.id}.buoc[${i}].tinh`);
      });
    });
    (data.quyTrinh || []).forEach((qt, idx) => {
      assertCleanRendered(veDong(qt.ten), `${prefix}.${gid}.quyTrinh[${idx}].ten`);
      assertCleanRendered(veDong(qt.khi), `${prefix}.${gid}.quyTrinh[${idx}].khi`);
      assertCleanRendered(veDong(qt.de), `${prefix}.${gid}.quyTrinh[${idx}].de`);
      (qt.buoc || []).forEach((s, j) => assertCleanRendered(veDong(s), `${prefix}.${gid}.quyTrinh[${idx}].buoc[${j}]`));
      (qt.lam || []).forEach((st, j) => {
        assertCleanRendered(veDong(st.hoi), `${prefix}.${gid}.quyTrinh[${idx}].lam[${j}].hoi`);
        if (st.tinh) assertCleanRendered(veDong(st.tinh), `${prefix}.${gid}.quyTrinh[${idx}].lam[${j}].tinh`);
      });
    });
    (data.bay || []).forEach((b, idx) => {
      assertCleanRendered(veDong(b.hoi), `${prefix}.${gid}.bay[${idx}].hoi`);
      assertCleanRendered(veDong(b.vi), `${prefix}.${gid}.bay[${idx}].vi`);
      (b.ds || []).forEach((o, j) => assertCleanRendered(veDong(o), `${prefix}.${gid}.bay[${idx}].ds[${j}]`));
    });
  }
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

describe('PROMPT CHEMGAMES-LOP-12 (Mục 18) – Dữ liệu, mô phỏng, mã phòng & chuyển động', () => {
  it('18.1 Số lượng kho12, danhPhap12, tro12, DUONG, không trùng id và veThe/veDong sạch ký tự thô (gồm bổ sung mục 17)', () => {
    expect(KHO_12).toHaveLength(22);
    expect(KHO_12.reduce((s, b) => s + b.ghiNho.length, 0)).toBe(170);
    expect(KHO_12.reduce((s, b) => s + b.congThuc.length, 0)).toBe(100);
    expect(KHO_12.reduce((s, b) => s + b.baiTap.length, 0)).toBe(37);
    expect(KHO_12.reduce((s, b) => s + b.bay.length, 0)).toBe(64);

    expect(DANH_PHAP_12).toHaveLength(5);
    expect(DANH_PHAP_12.reduce((s, b) => s + b.ghiNho.length, 0)).toBe(17);
    expect(DANH_PHAP_12.reduce((s, b) => s + b.congThuc.length, 0)).toBe(8);
    expect(DANH_PHAP_12.reduce((s, b) => s + b.baiTap.length, 0)).toBe(5);
    expect(DANH_PHAP_12.reduce((s, b) => s + b.bay.length, 0)).toBe(6);

    const troEntries = Object.entries(TRO_12);
    expect(troEntries).toHaveLength(9);
    expect(troEntries.reduce((s, [, v]) => s + v.baiTap.length, 0)).toBe(218);
    expect(troEntries.reduce((s, [, v]) => s + v.quyTrinh.length, 0)).toBe(68);
    expect(troEntries.reduce((s, [, v]) => s + v.bay.length, 0)).toBe(30);
    expect(DATA_GRADE_12_TAB).toHaveLength(218);

    // Không trùng id giữa câu mới lớp 12 với câu cũ
    const new12Ids = new Set(DATA_GRADE_12_TAB.map((q) => q.id));
    expect(new12Ids.size).toBe(218);
    const otherIds = new Set(
      ALL_DATA.filter((it) => !new12Ids.has(it.id)).map((it) => it.id),
    );
    for (const id of new12Ids) {
      expect(otherIds.has(id), `Trùng id với câu cũ: ${id}`).toBe(false);
    }

    // Mỗi bài của kho12 có ít nhất 1 quy trình trong tro12
    const qtByBai = new Set(
      troEntries.flatMap(([, v]) => (v.quyTrinh || []).map((qt) => qt.bai)),
    );
    for (const bai of KHO_12) {
      expect(qtByBai.has(bai.id), `Thiếu quy trình cho bài ${bai.id}`).toBe(true);
    }

    // DUONG có 5 chất: glu, fru, mal mở được; sac, met không mở được
    expect(Object.keys(DUONG).sort()).toEqual(['fru', 'glu', 'mal', 'met', 'sac']);
    for (const k of ['glu', 'fru', 'mal']) {
      expect(DUONG[k].dung[0], `${k} phải mở được vòng`).not.toBe('0');
    }
    for (const k of ['sac', 'met']) {
      expect(DUONG[k].dung[0], `${k} không mở được vòng`).toBe('0');
    }

    // Dựng mọi veThe và veDong (gồm cả phần bổ sung ở mục 17)
    checkVeAllLessons(KHO_12, 'kho12');
    checkVeAllLessons(DANH_PHAP_12, 'danhPhap12');
    checkVeAllTro(TRO_12, 'tro12');
    checkVeAllLessons(KHO_OLD, 'kho');
    checkVeAllLessons(KHO_11, 'kho11');
    checkVeAllTro(TRO_11, 'tro11');
  });

  it('18.2 Thứ tự Nâng cao trong kho12 và tro12: sau Nâng cao không còn mục cơ bản; đúng 7 câu và 8 quy trình Nâng cao', () => {
    const isAdv = (s) => String(s || '').trim().startsWith('Nâng cao');
    const assertAdvAtEnd = (arr, getter, ctx) => {
      let seenAdv = false;
      arr.forEach((item, idx) => {
        const adv = isAdv(getter(item));
        if (adv) seenAdv = true;
        else expect(seenAdv, `${ctx}[${idx}] là mục cơ bản đứng sau Nâng cao`).toBe(false);
      });
    };

    for (const b of KHO_12) {
      assertAdvAtEnd(b.ghiNho || [], (x) => x, `kho12.${b.id}.ghiNho`);
      assertAdvAtEnd(b.congThuc || [], (x) => x.ten, `kho12.${b.id}.congThuc`);
      assertAdvAtEnd(b.baiTap || [], (x) => x.dang, `kho12.${b.id}.baiTap`);
      assertAdvAtEnd(b.bay || [], (x) => x[0], `kho12.${b.id}.bay`);
    }

    let advQuestionCount = 0;
    let advQuyTrinhCount = 0;
    for (const [gid, data] of Object.entries(TRO_12)) {
      assertAdvAtEnd(data.baiTap || [], (q) => q.de, `tro12.${gid}.baiTap`);
      assertAdvAtEnd(data.quyTrinh || [], (qt) => qt.ten, `tro12.${gid}.quyTrinh`);
      assertAdvAtEnd(data.bay || [], (b) => b.hoi, `tro12.${gid}.bay`);
      advQuestionCount += (data.baiTap || []).filter((q) => isAdv(q.de)).length;
      advQuyTrinhCount += (data.quyTrinh || []).filter((qt) => isAdv(qt.ten)).length;
    }
    expect(advQuestionCount).toBe(7);
    expect(advQuyTrinhCount).toBe(8);
  });

  it('18.3 Câu tl có bước cuối khớp đáp số trong sai số; câu tn có 4 lựa chọn khác nhau và dap từ 0 đến 3', () => {
    for (const [gid, data] of Object.entries(TRO_12)) {
      for (const q of data.baiTap || []) {
        if (q.kieu === 'tl') {
          expect(Array.isArray(q.buoc) && q.buoc.length > 0, `${gid}.${q.id} thiếu bước`).toBe(true);
          const lastStep = q.buoc[q.buoc.length - 1];
          const tol = Number(q.sai ?? 0.05);
          expect(
            Math.abs(Number(lastStep.dap) - Number(q.dap)),
            `${gid}.${q.id}: bước cuối ${lastStep.dap} lệch đáp số ${q.dap} quá ${tol}`,
          ).toBeLessThanOrEqual(tol + 1e-9);
        }
        if (q.kieu === 'tn') {
          expect(q.ds, `${gid}.${q.id} phải có 4 lựa chọn`).toHaveLength(4);
          expect(new Set(q.ds).size, `${gid}.${q.id} có lựa chọn trùng`).toBe(4);
          expect(Number.isInteger(q.dap) && q.dap >= 0 && q.dap <= 3, `${gid}.${q.id} dap không hợp lệ`).toBe(true);
        }
      }
    }
  });

  it('18.4 Mô phỏng hóa học: pin, dienPhan, nhungKL, ketTua, cauHinhIon, lamMem, coHinhHoc, xenPhu, khoiProtein', () => {
    // pin
    expect(pin('Zn', 'Cu').E).toBeCloseTo(1.103, 3);
    const electrodes = Object.keys(DIEN_CUC);
    for (let i = 0; i < electrodes.length; i += 1) {
      for (let j = i + 1; j < electrodes.length; j += 1) {
        expect(pin(electrodes[i], electrodes[j]).E).toBeGreaterThan(0);
      }
    }

    // dienPhan
    const dpInert = dienPhan(DD.cuso4, 0.12, false);
    expect(dpInert.cat.Cu).toBeCloseTo(0.05, 6);
    expect(dpInert.cat['H₂']).toBeCloseTo(0.01, 6);
    expect(dpInert.an['O₂']).toBeCloseTo(0.03, 6);

    const dpActive = dienPhan(DD.cuso4, 0.1, true);
    expect(dpActive.m).toBeCloseTo(3.2, 6);
    expect(dpActive.con['Cu²⁺']).toBeCloseTo(0.05, 6);

    // nhungKL
    const feAg = nhungKL('Fe', 'ag');
    expect(feAg.pt).toContain('Fe³⁺');
    expect(feAg.dm).toBeCloseTo(26.8, 4);

    // ketTua
    expect(ketTua(0.1, 0.15)).toBeCloseTo(0.05, 6);

    // cauHinhIon
    expect(cauHinhIon(26, 2)).toEqual([6, 0]);
    expect(cauHinhIon(29, 2)).toEqual([9, 0]);

    // lamMem
    expect(lamMem('tam', 'dun').con).toBe(0);
    const vinhInit = MAU_NUOC.vinh[1].Ca + MAU_NUOC.vinh[1].Mg;
    expect(lamMem('vinh', 'dun').con).toBe(vinhInit);
    for (const mau of ['tam', 'vinh', 'toan']) {
      expect(lamMem(mau, 'soda').con, `Na2CO3 làm mềm ${mau}`).toBe(0);
    }

    // coHinhHoc
    const byTen = Object.fromEntries(ANKEN.map((a) => [a.ten, coHinhHoc(a)]));
    expect(byTen['but-2-ene']).toBe(true);
    expect(byTen['pent-2-ene']).toBe(true);
    expect(byTen['1,2-dichloroethene']).toBe(true);
    expect(byTen['but-1-ene']).toBe(false);
    expect(byTen['2-methylpropene']).toBe(false);
    expect(byTen['2-methylbut-2-ene']).toBe(false);

    // xenPhu
    expect(Math.abs(xenPhu(0) - 1)).toBeLessThan(1e-9);
    expect(Math.abs(xenPhu(180) - 1)).toBeLessThan(1e-9);
    expect(Math.abs(xenPhu(90) - 0)).toBeLessThan(1e-9);

    // khoiProtein với cat = 1 chỉ còn liên kết trong từng đoạn 3 gốc
    const cutModel = khoiProtein(DANG_PR.mach, 1, 0);
    expect(cutModel.lk.length).toBeGreaterThan(0);
    for (const [a, b] of cutModel.lk) {
      expect(Math.floor(a / 3), `Liên kết [${a}, ${b}] vượt qua đoạn 3 gốc`).toBe(Math.floor(b / 3));
    }
  });

  it('18.5 Mở rồi đóng từng tab mô phỏng lớp 12 và THEM_11 hai lần: không rò rỉ rAF hay listener', () => {
    const activeRafs = new Set();
    let nextRafId = 1;
    const origRaf = window.requestAnimationFrame;
    const origCaf = window.cancelAnimationFrame;
    const origWinAdd = window.addEventListener;
    const origWinRem = window.removeEventListener;
    const origDocAdd = document.addEventListener;
    const origDocRem = document.removeEventListener;
    const origGetContext = HTMLCanvasElement.prototype.getContext;

    const fakeCtx = {
      setTransform: () => {},
      clearRect: () => {},
      fillRect: () => {},
      strokeRect: () => {},
      beginPath: () => {},
      closePath: () => {},
      moveTo: () => {},
      lineTo: () => {},
      arc: () => {},
      ellipse: () => {},
      quadraticCurveTo: () => {},
      bezierCurveTo: () => {},
      fill: () => {},
      stroke: () => {},
      fillText: () => {},
      strokeText: () => {},
      save: () => {},
      restore: () => {},
      translate: () => {},
      rotate: () => {},
      scale: () => {},
      setLineDash: () => {},
      createRadialGradient: () => ({ addColorStop: () => {} }),
      createLinearGradient: () => ({ addColorStop: () => {} }),
      measureText: () => ({ width: 20 }),
    };

    const winListeners = new Set();
    const docListeners = new Set();
    window.requestAnimationFrame = () => {
      const id = nextRafId++;
      activeRafs.add(id);
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      activeRafs.delete(id);
    };
    window.addEventListener = (t, fn, opts) => {
      winListeners.add(`${t}:${String(fn)}`);
      return origWinAdd.call(window, t, fn, opts);
    };
    window.removeEventListener = (t, fn, opts) => {
      winListeners.delete(`${t}:${String(fn)}`);
      return origWinRem.call(window, t, fn, opts);
    };
    document.addEventListener = (t, fn, opts) => {
      docListeners.add(`${t}:${String(fn)}`);
      return origDocAdd.call(document, t, fn, opts);
    };
    document.removeEventListener = (t, fn, opts) => {
      docListeners.delete(`${t}:${String(fn)}`);
      return origDocRem.call(document, t, fn, opts);
    };
    HTMLCanvasElement.prototype.getContext = () => fakeCtx;

    try {
      const allSims = [
        ...Object.entries(MO_PHONG_12).flatMap(([g, list]) => list.map(([name, fn]) => [`12.${g}.${name}`, fn])),
        ...Object.entries(THEM_11).flatMap(([g, list]) => list.map(([name, fn]) => [`11.${g}.${name}`, fn])),
      ];
      expect(allSims.length).toBeGreaterThanOrEqual(30);

      for (const [label, mountFn] of allSims) {
        const host = document.createElement('div');
        document.body.appendChild(host);
        for (let round = 0; round < 2; round += 1) {
          activeRafs.clear();
          winListeners.clear();
          docListeners.clear();
          const cleanupFn = mountFn(host);
          expect(typeof cleanupFn, `${label} vòng ${round + 1} phải trả về hàm hủy`).toBe('function');
          cleanupFn();
          expect(activeRafs.size, `${label} vòng ${round + 1} còn rò rỉ rAF`).toBe(0);
          expect(winListeners.size, `${label} vòng ${round + 1} còn rò rỉ window listener`).toBe(0);
          expect(docListeners.size, `${label} vòng ${round + 1} còn rò rỉ document listener`).toBe(0);
        }
        host.remove();
      }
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

  it('18.6 Mã lớp: 9 trò mới lớp 12 mã hoá/giải mã đúng; can_bang lớp 11 và atom_build lớp 7 vẫn đúng', () => {
    for (const gid of GRADE_12_TAB_GAME_IDS) {
      const codeNoCh = encodeRoomCode({ grade: '12', gameId: gid, chapterIds: [] });
      const decNoCh = decodeRoomCode(codeNoCh);
      expect(decNoCh?.grade, `${gid} không chương`).toBe('12');
      expect(decNoCh?.gameId, `${gid} không chương`).toBe(gid);

      const codeCh = encodeRoomCode({ grade: '12', gameId: gid, chapterIds: ['k12_c1', 'k12_c5'] });
      const decCh = decodeRoomCode(codeCh);
      expect(decCh?.grade).toBe('12');
      expect(decCh?.gameId).toBe(gid);
      expect(decCh?.chapterIds).toEqual(['k12_c1', 'k12_c5']);
    }

    const cbCode = encodeRoomCode({ grade: '11', gameId: 'can_bang', chapterIds: ['k11_c1'] });
    const cbDec = decodeRoomCode(cbCode);
    expect(cbDec?.grade).toBe('11');
    expect(cbDec?.gameId).toBe('can_bang');

    const abCode = encodeRoomCode({ grade: '7', gameId: 'atom_build', chapterIds: ['k7_c1'] });
    const abDec = decodeRoomCode(abCode);
    expect(abDec?.grade).toBe('7');
    expect(abDec?.gameId).toBe('atom_build');
  });

  it('18.7 Mục 15c: không còn prefers-reduced-motion ngoài file lewis/test, không còn 0.01ms, datChuyenDong đổi class trên <html>', () => {
    const srcRoot = path.resolve(process.cwd(), 'src');
    const files = walkFiles(srcRoot).filter((f) => /\.(css|js|jsx|ts|tsx)$/i.test(f));

    for (const full of files) {
      const rel = path.relative(srcRoot, full).replace(/\\/g, '/');
      if (rel.startsWith('__tests__/')) continue;
      const content = fs.readFileSync(full, 'utf8');
      expect(content.includes('0.01ms'), `${rel} vẫn còn 0.01ms`).toBe(false);
      expect(content.includes('.01ms'), `${rel} vẫn còn .01ms`).toBe(false);
      if (!/lewis/i.test(path.basename(rel))) {
        expect(content.includes('prefers-reduced-motion'), `${rel} vẫn còn prefers-reduced-motion`).toBe(false);
        expect(content.includes('motion-reduce:'), `${rel} vẫn còn motion-reduce:`).toBe(false);
      }
    }

    expect(docChuyenDong()).toBe(true);
    datChuyenDong(false);
    expect(document.documentElement.classList.contains('giam-chuyen-dong')).toBe(true);
    expect(giamChuyenDong()).toBe(true);
    expect(docChuyenDong()).toBe(false);

    datChuyenDong(true);
    expect(document.documentElement.classList.contains('giam-chuyen-dong')).toBe(false);
    expect(giamChuyenDong()).toBe(false);
    expect(docChuyenDong()).toBe(true);
  });

  it('18.8 Mục 11–14: sửa trò cũ lớp 12 (met_12_11, cryolite 950 °C, ẩn drl_12_1, ElectroEqGame pin/phức/điện phân)', () => {
    // Mục 12: met_12_11 bỏ Ca
    const met11 = DATA_METAL.find((x) => x.id === 'met_12_11');
    expect(met11.sequenceItems).not.toContain('Ca');
    expect(met11.answer).toEqual(['Be', 'Mg', 'Na', 'K']);

    // Mục 13: cryolite thống nhất khoảng 950 °C
    const el5 = DATA_GRADE_12.find((x) => x.id === 'el_12_5');
    expect(el5.coreExplanation).toContain('khoảng 950 °C');
    expect(el5.coreExplanation).not.toContain('900 °C');

    // Mục 14: ẩn drl_12_1 khỏi ALL_DATA nhưng giữ id trong DATA_GRADE_12
    expect(DATA_GRADE_12.some((x) => x.id === 'drl_12_1')).toBe(true);
    expect(ALL_DATA.some((x) => x.id === 'drl_12_1')).toBe(false);
    expect(ALL_DATA.some((x) => x.id === 'met_12_03')).toBe(true);

    // Mục 11: ElectroEqGame lớp 12
    const elItems12 = DATA_GRADE_12.filter((x) => x.gameId === 'electro_eq');
    const onNavigateFromKho = vi.fn();
    const view = render(
      <TeacherSessionContext.Provider value={{ onNavigateFromKho }}>
        <ElectroEqGame
          items={elItems12}
          onScore={vi.fn()}
          soundEnabled={false}
          teacherMode={false}
          gradeFilter="12"
        />
      </TeacherSessionContext.Provider>,
    );

    // Câu 1 (galvanic): không lộ tiêu đề (E°pin = 1,10 V), không hiện mũi tên e⁻ trước khi nộp
    expect(view.container.textContent).not.toContain('E°pin = 1,10 V');
    const galSvg1 = view.getByTestId('electro-galvani-svg');
    expect(galSvg1.innerHTML).not.toContain('marker-end');
    expect(galSvg1.dataset.swapped).toBe('false');

    // Câu 2 (galvanic): đổi chỗ hai điện cực
    const sel = view.container.querySelector('select');
    fireEvent.change(sel, { target: { value: '1' } });
    const galSvg2 = view.getByTestId('electro-galvani-svg');
    expect(galSvg2.dataset.swapped).toBe('true');

    // Câu điện phân: có nút Xem bình điện phân chạy mở dien_phan sim_0
    const electrolysisIdx = elItems12.findIndex((x) => x.mode === 'electrolysis');
    fireEvent.change(sel, { target: { value: String(electrolysisIdx) } });
    const openDpBtn = view.getByTestId('electro-open-dien-phan-btn');
    fireEvent.click(openDpBtn);
    expect(onNavigateFromKho).toHaveBeenCalledWith({
      grade: 12,
      gameId: 'dien_phan',
      subTab: 'sim_0',
    });

    // Câu phức chất: trước khi nộp chỉ hiện công thức, không hiện SVG; nộp xong mới hiện SVG
    view.unmount();
    const complexItem = elItems12.find((x) => x.mode === 'complex');
    const cView = render(
      <TeacherSessionContext.Provider value={{ onNavigateFromKho }}>
        <ElectroEqGame
          items={[complexItem]}
          onScore={vi.fn()}
          soundEnabled={false}
          teacherMode={false}
          gradeFilter="12"
        />
      </TeacherSessionContext.Provider>,
    );
    expect(cView.getByTestId('electro-complex-formula-only')).toBeTruthy();
    expect(cView.queryByTestId('electro-complex-diagram')).toBeNull();
    fireEvent.click(cView.getByRole('button', { name: complexItem.correctCentral }));
    fireEvent.click(cView.getByRole('button', { name: complexItem.correctLigand }));
    fireEvent.click(cView.getByRole('button', { name: complexItem.correctGeom }));
    fireEvent.click(cView.getByTestId('electro-check-btn'));
    expect(cView.getByTestId('electro-complex-diagram')).toBeTruthy();
  });
});
