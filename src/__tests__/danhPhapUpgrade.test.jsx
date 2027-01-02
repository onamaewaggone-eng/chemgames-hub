// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, fireEvent } from '@testing-library/react';
import danhPhapData from '../data/danhPhap/danhPhap.json';
import {
  ANION,
  CATION,
  chuCT,
  chuTen,
  dungMach,
  ghepTen,
  hinhCauTao,
  KIEU_MACH,
  tachManh,
  theGhep,
  veCT,
  veChu,
  veMau,
  veTen,
} from '../data/danhPhap/danhPhap';
import { DATA_NOMENCLATURE } from '../data/nomenclatureData';
import { DATA_NOMENCLATURE_GRADE_7 } from '../data/grade7ReusedData';
import { sortItemsByCurriculum } from '../data/curriculum';
import { TeacherSessionContext } from '../utils/worksheetContext';
import NomenclatureGame, { getShuffledChipsForItem } from '../components/games/NomenclatureGame';

function stripTags(html) {
  return String(html || '').replace(/<[^>]+>/g, '');
}

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe('PROMPT CHEMGAMES-DANH-PHAP – Mục 17: Dữ liệu, công cụ ghép, trộn thẻ và luyện tập', () => {
  it('17.1 4 phần, 121 chất, id không trùng, mọi id hợp lệ, dựng mọi hàm vẽ sạch ký tự lỗi và đủ số chất 55/22/32', () => {
    expect(danhPhapData.phan).toHaveLength(4);
    expect(danhPhapData.chat).toHaveLength(121);

    const chatIds = danhPhapData.chat.map((c) => c.id);
    expect(new Set(chatIds).size).toBe(121);
    const chatById = Object.fromEntries(danhPhapData.chat.map((c) => [c.id, c]));

    // Mọi id trong muc.chat có trong chat
    for (const p of danhPhapData.phan) {
      for (const m of p.muc) {
        for (const id of m.chat) {
          expect(chatById[id], `Missing chat id ${id}`).toBeDefined();
        }
      }
    }

    // Mọi id trong moRong và cauMoi đều có trong trò (DATA_NOMENCLATURE)
    const gameIds = new Set([
      ...DATA_NOMENCLATURE.map((x) => x.id),
      ...DATA_NOMENCLATURE_GRADE_7.map((x) => x.id),
    ]);
    for (const id of danhPhapData.moRong) {
      expect(gameIds.has(id), `moRong id ${id} missing from game`).toBe(true);
    }
    for (const id of danhPhapData.cauMoi) {
      expect(gameIds.has(id), `cauMoi id ${id} missing from game`).toBe(true);
    }

    // Số chất lớp 8 = 55, lớp 9 = 22, lớp 10 = 32; nom_8_ac9 đã chuyển sang lớp 10 Halogen
    const g8 = DATA_NOMENCLATURE.filter((x) => x.grade === 8);
    const g9 = DATA_NOMENCLATURE.filter((x) => x.grade === 9);
    const g10 = DATA_NOMENCLATURE.filter((x) => x.grade === 10);
    expect(g8).toHaveLength(55);
    expect(g9).toHaveLength(22);
    expect(g10).toHaveLength(32);

    const hclo = DATA_NOMENCLATURE.find((x) => x.id === 'nom_8_ac9');
    expect(hclo?.grade).toBe(10);
    expect(hclo?.chapterId).toBe('k10_c7');

    // 7 chất mở rộng được xếp ở cuối danh sách lớp tương ứng
    const sortedG8 = sortItemsByCurriculum(g8);
    const g8ExtIds = ['nom_8_ac8', 'nom_8_ox10', 'nom_8_sl9'];
    expect(sortedG8.slice(-3).map((x) => x.id).sort()).toEqual(g8ExtIds.sort());

    const sortedG9 = sortItemsByCurriculum(g9);
    const g9ExtIds = ['nom_9_11', 'nom_9_12', 'nom_9_15', 'nom_9_17'];
    expect(sortedG9.slice(-4).map((x) => x.id).sort()).toEqual(g9ExtIds.sort());

    // Dựng mọi veCT, veTen, veMau, veChu, hinhCauTao không ra "undefined", "NaN", "~", "_"
    const checkClean = (html, ctx) => {
      expect(html, ctx).not.toContain('undefined');
      expect(html, ctx).not.toContain('NaN');
      const text = stripTags(html);
      expect(text, ctx).not.toContain('~');
      expect(text, ctx).not.toContain('_');
    };

    for (const c of danhPhapData.chat) {
      checkClean(veCT(c.ct), `veCT ${c.id}`);
      checkClean(veTen(c.ten, true), `veTen(true) ${c.id}`);
      checkClean(veTen(c.ten, false), `veTen(false) ${c.id}`);
      checkClean(veChu(c.giai), `veChu ${c.id}`);
      if (c.hinh) {
        const svg = hinhCauTao(c.hinh);
        expect(svg).toContain('<svg');
        checkClean(svg, `hinhCauTao ${c.id}`);
      }
    }
    for (const p of danhPhapData.phan) {
      for (const m of p.muc) {
        if (m.mau) checkClean(veMau(m.mau), `veMau ${p.lop} ${m.ten}`);
        if (m.y) checkClean(veChu(m.y), `veChu y ${p.lop} ${m.ten}`);
      }
      for (const [sai, dung] of p.bay) {
        checkClean(veChu(sai), `bay sai ${p.lop}`);
        checkClean(veChu(dung), `bay dung ${p.lop}`);
      }
    }
    for (const [kieu, , minC, maxC] of KIEU_MACH) {
      for (let n = minC; n <= maxC; n += 1) {
        const d = dungMach(kieu, n);
        checkClean(veCT(d.ct), `dungMach ct ${kieu}:${n}`);
        checkClean(veTen(d.ten), `dungMach ten ${kieu}:${n}`);
        checkClean(hinhCauTao(d.hinh), `dungMach hinh ${kieu}:${n}`);
      }
    }
  });

  it('17.2 ghepTen: Fe(III)+SO4, H+SO3, NH4+CO3, H+OH, Al+CO3', () => {
    const getK = (sym, val) => CATION.find((k) => k[0] === sym && (val === undefined || k[2] === val));
    const getA = (sym) => ANION.find((a) => a[0] === sym);

    const fe3so4 = ghepTen(getK('Fe', 3), getA('SO4'));
    expect(fe3so4).not.toBeNull();
    expect(chuCT(fe3so4.ct)).toBe('Fe₂(SO₄)₃');
    expect(chuTen(fe3so4.ten)).toBe('iron(III) sulfate');

    const h2so3 = ghepTen(getK('H'), getA('SO3'));
    expect(h2so3).not.toBeNull();
    expect(chuTen(h2so3.ten)).toBe('sulfurous acid');

    const nh4co3 = ghepTen(getK('NH4'), getA('CO3'));
    expect(nh4co3).not.toBeNull();
    expect(chuCT(nh4co3.ct)).toBe('(NH₄)₂CO₃');

    expect(ghepTen(getK('H'), getA('OH'))).toBeNull();

    const alco3 = ghepTen(getK('Al'), getA('CO3'));
    expect(alco3).not.toBeNull();
    expect(alco3.khongBen).toBe(true);
  });

  it('17.3 theGhep: 121 chất × 30 số thứ tự không bao giờ ra đúng thứ tự đáp án và ghép đúng mảnh ra answer', () => {
    const nomById = Object.fromEntries(DATA_NOMENCLATURE.map((x) => [x.id, x]));

    for (const c of danhPhapData.chat) {
      const m = tachManh(c.ten);
      const dung = [];
      m.forEach((x) => {
        if (x.l) dung.push(x.s);
        else dung[dung.length - 1] += ' ';
      });
      const expectedAnswer = chuTen(c.ten);
      expect(dung.join('')).toBe(expectedAnswer);

      if (nomById[c.id]) {
        expect(nomById[c.id].answer.toLowerCase()).toBe(expectedAnswer.toLowerCase());
      }

      for (let hat = 1; hat <= 30; hat += 1) {
        const cards = theGhep(c.ten, c.nhieu || [], hat);
        for (const piece of dung) {
          expect(cards).toContain(piece);
        }
        if (dung.length >= 2) {
          const positions = dung.map((piece) => cards.indexOf(piece));
          const inExactOrder = positions.every((pos, idx) => idx === 0 || pos > positions[idx - 1]);
          expect(inExactOrder, `${c.id} hat=${hat} came out in exact order`).toBe(false);
        }
      }
    }

    // Kiểm tra thêm chất lớp 11 (không nằm trong danhPhap.json) qua getShuffledChipsForItem
    const g11Sample = DATA_NOMENCLATURE.find((x) => x.id === 'nom_11_alk1');
    const g11Shuffled = getShuffledChipsForItem(g11Sample, 0);
    expect(g11Shuffled).toHaveLength(g11Sample.chips.length);
  });

  it('17.4 Chấm đúng các tên đồng nghĩa: ethanol/ethylic alcohol/ethyl alcohol cho C₂H₅OH và acetic acid/ethanoic acid cho CH₃COOH', () => {
    const c2h5oh = DATA_NOMENCLATURE.find((x) => x.id === 'nom_9_7');
    const ch3cooh = DATA_NOMENCLATURE.find((x) => x.id === 'nom_9_8');

    for (const candidate of ['ethanol', 'ethylic alcohol', 'ethyl alcohol']) {
      const view = render(
        <TeacherSessionContext.Provider value={{ isStudentView: true }}>
          <NomenclatureGame
            items={[c2h5oh]}
            onScore={vi.fn()}
            soundEnabled={false}
            gradeFilter="9"
          />
        </TeacherSessionContext.Provider>,
      );
      fireEvent.click(view.getByTestId('nom-mode-btn-type'));
      fireEvent.change(view.getByTestId('nom-type-input'), { target: { value: candidate } });
      fireEvent.click(view.getByTestId('nomenclature-check-btn'));
      expect(view.container.textContent).toContain('✓ Đúng');
      view.unmount();
    }

    for (const candidate of ['acetic acid', 'ethanoic acid']) {
      const view = render(
        <TeacherSessionContext.Provider value={{ isStudentView: true }}>
          <NomenclatureGame
            items={[ch3cooh]}
            onScore={vi.fn()}
            soundEnabled={false}
            gradeFilter="9"
          />
        </TeacherSessionContext.Provider>,
      );
      fireEvent.click(view.getByTestId('nom-mode-btn-type'));
      fireEvent.change(view.getByTestId('nom-type-input'), { target: { value: candidate } });
      fireEvent.click(view.getByTestId('nomenclature-check-btn'));
      expect(view.container.textContent).toContain('✓ Đúng');
      view.unmount();
    }
  });

  it('17.5 Lớp 8 và 10 không có nút Vẽ CTCT; lớp 9 vẽ sai báo sai và không lỗi drawKey', () => {
    const g8 = DATA_NOMENCLATURE.filter((x) => x.grade === 8);
    const g10 = DATA_NOMENCLATURE.filter((x) => x.grade === 10);
    const g9 = DATA_NOMENCLATURE.filter((x) => x.grade === 9);

    for (const [pool, grade] of [[g8, '8'], [g10, '10']]) {
      const view = render(
        <TeacherSessionContext.Provider value={{ isStudentView: true }}>
          <NomenclatureGame items={pool} onScore={vi.fn()} soundEnabled={false} gradeFilter={grade} />
        </TeacherSessionContext.Provider>,
      );
      expect(view.queryByTestId('nom-mode-btn-draw')).toBeNull();
      expect(view.container.textContent).not.toContain('Vẽ công thức cấu tạo');
      view.unmount();
    }

    // Lớp 9: có nút Vẽ công thức cấu tạo, vẽ sai không crash (không lỗi drawKey)
    const onScore = vi.fn();
    const view9 = render(
      <TeacherSessionContext.Provider value={{ isStudentView: true }}>
        <NomenclatureGame items={g9} onScore={onScore} soundEnabled={false} gradeFilter="9" />
      </TeacherSessionContext.Provider>,
    );
    const drawBtn = view9.getByTestId('nom-mode-btn-draw');
    expect(drawBtn).toBeTruthy();
    fireEvent.click(drawBtn);
    // Không vẽ gì (0 nguyên tử) rồi bấm Kiểm tra CTCT -> phải báo sai sạch sẽ, không throw
    fireEvent.click(view9.getByRole('button', { name: /Kiểm tra CTCT/i }));
    expect(view9.container.textContent).toContain('Chưa khớp công thức');
    expect(onScore).toHaveBeenCalledWith(0, false, expect.objectContaining({ id: expect.stringMatching(/^draw:/) }));
    view9.unmount();
  });

  it('17.6 Màn học sinh trước khi kiểm tra không lộ tên đúng ở kiểu Ghép thẻ và Gõ tên; bấm thẻ mờ đi, sai có nút Làm lại', () => {
    const samples = [
      DATA_NOMENCLATURE.find((x) => x.id === 'nom_8_ac1'), // hydrochloric acid
      DATA_NOMENCLATURE.find((x) => x.id === 'nom_9_8'),   // acetic acid
      DATA_NOMENCLATURE.find((x) => x.id === 'nom_10_h3'), // sodium hypochlorite
    ];

    for (const item of samples) {
      sessionStorage.clear();
      const view = render(
        <TeacherSessionContext.Provider value={{ isStudentView: true }}>
          <NomenclatureGame
            items={[item]}
            onScore={vi.fn()}
            soundEnabled={false}
            gradeFilter={String(item.grade)}
          />
        </TeacherSessionContext.Provider>,
      );

      // Chế độ mặc định Ghép thẻ: tên đúng không có trong trang
      expect(view.container.textContent.toLowerCase()).not.toContain(item.answer.toLowerCase());

      // Bấm 1 thẻ -> thẻ trong bank bị mờ (disabled) và gỡ lại được từ ô trả lời
      const chip0 = view.getByTestId('nom-bank-chip-0');
      fireEvent.click(chip0);
      expect(chip0.disabled).toBe(true);
      fireEvent.click(view.getByTestId('nom-picked-chip-0'));
      expect(chip0.disabled).toBe(false);

      // Chuyển sang Gõ tên -> tên đúng không có trong trang
      fireEvent.click(view.getByTestId('nom-mode-btn-type'));
      expect(view.container.textContent.toLowerCase()).not.toContain(item.answer.toLowerCase());

      // Gõ sai -> báo chưa đúng, có nút Làm lại, KHÔNG lộ tên chuẩn hay thẻ chất
      fireEvent.change(view.getByTestId('nom-type-input'), { target: { value: 'wrong answer' } });
      fireEvent.click(view.getByTestId('nomenclature-check-btn'));
      expect(view.container.textContent).toContain('Chưa đúng');
      expect(view.getByTestId('nomenclature-retry-btn')).toBeTruthy();
      expect(view.queryByTestId(`dp-chat-card-${item.id}`)).toBeNull();
      expect(view.container.textContent.toLowerCase()).not.toContain(item.answer.toLowerCase());

      // Gõ đúng -> mới hiện thẻ chất đầy đủ
      fireEvent.change(view.getByTestId('nom-type-input'), { target: { value: item.answer } });
      fireEvent.click(view.getByTestId('nomenclature-check-btn'));
      expect(view.getByTestId(`dp-chat-card-${item.id}`)).toBeTruthy();

      view.unmount();
    }
  });
});
