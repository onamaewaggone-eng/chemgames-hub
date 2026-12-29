// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import SymbolicBalanceCard, { isSymbolicExprEqual } from '../components/games/SymbolicBalanceCard';
import IsomerGame, {
  getPureMolecularFormula,
  getCleanSubstanceName,
  getIsomerPromptText,
} from '../components/games/IsomerGame';
import { SYMBOLIC_EQUATIONS } from '../data/symbolicBalanceData';
import { DATA_GRADE_9 } from '../data/grade9';
import { DATA_GRADE_11 } from '../data/grade11';
import { DATA_GRADE_12 } from '../data/grade12';
import { Ch1AtomicGuideAndStepsPanel } from '../components/shared/Grade10StagePanels';
import BondCrystalPracticePanel from '../components/games/BondCrystalPracticePanel';
import { TeacherSessionContext } from '../utils/worksheetContext';

afterEach(() => {
  cleanup();
});

const ALL_ISOMER_ITEMS = [...DATA_GRADE_9, ...DATA_GRADE_11, ...DATA_GRADE_12].filter(
  (it) => it && it.gameId === 'isomer',
);
const EXACT_MATCH_ISOMERS = ALL_ISOMER_ITEMS.filter((it) => it.exactMatch);

describe('Ra soat 10-11.1: Lo dap an va bo cuc', () => {
  describe('1. Can bang phuong trinh dang An x, y, n', () => {
    it('moi cau dang an o man hoc sinh an he so nhan, vai tro chat va bang bao toan truoc khi tra loi dung', () => {
      expect(SYMBOLIC_EQUATIONS.length).toBeGreaterThanOrEqual(19);

      for (const eq of SYMBOLIC_EQUATIONS) {
        const { container, queryByTestId, getByTestId, unmount } = render(
          <TeacherSessionContext.Provider value={{ isStudentView: true }}>
            <SymbolicBalanceCard eq={eq} teacherMode={false} soundEnabled={false} />
          </TeacherSessionContext.Provider>,
        );

        const text = container.textContent || '';
        expect(text).toContain('Viết quá trình oxi hóa và quá trình khử ra nháp, rồi điền hệ số theo ẩn.');
        expect(queryByTestId('symbolic-half-reactions-revealed')).toBeNull();
        expect(queryByTestId('symbolic-environment-note')).toBeNull();
        expect(queryByTestId('symbolic-atom-counter')).toBeNull();
        expect(text).not.toContain('Vai trò chất & Môi trường');
        expect(text).not.toContain('Kiểm tra bảo toàn nguyên tố theo biểu thức đại số');
        expect(text).not.toContain(`× ${eq.symbolicHalfReactions.oxMultiplier}`);
        expect(text).not.toContain(`× ${eq.symbolicHalfReactions.redMultiplier}`);

        // Day nut chon nhanh phai co it nhat 1 bieu thuc khong thuoc dap an
        const chipButtons = Array.from(getByTestId('symbolic-bank-chips').querySelectorAll('button'));
        const chipTexts = chipButtons.map((b) => b.textContent.trim());
        const hasDistractor = chipTexts.some(
          (expr) => !eq.symbolicCoeffs.some((ans) => isSymbolicExprEqual(expr, ans)),
        );
        expect(hasDistractor, `${eq.id} phai co lua chon nhieu trong day nut chon nhanh`).toBe(true);

        unmount();
      }
    });

    it('nut Goi y mo 2 nac khong lo he so nhan, vai tro chat hay bang bao toan; tra loi dung moi hien du 3 phan', () => {
      const eq = SYMBOLIC_EQUATIONS[0];
      const { container, getByTestId, queryByTestId } = render(
        <TeacherSessionContext.Provider value={{ isStudentView: true }}>
          <SymbolicBalanceCard eq={eq} teacherMode={false} soundEnabled={false} />
        </TeacherSessionContext.Provider>,
      );

      // Lan 1: chi hien so oxi hoa thay doi
      fireEvent.click(getByTestId('symbolic-hint-btn'));
      expect(getByTestId('symbolic-hint-box').textContent).toContain('Số oxi hóa thay đổi');
      expect(queryByTestId('symbolic-hint-step2')).toBeNull();
      expect(queryByTestId('symbolic-atom-counter')).toBeNull();
      expect(container.textContent).not.toContain('Vai trò chất & Môi trường');
      expect(container.textContent).not.toContain(`× ${eq.symbolicHalfReactions.oxMultiplier}`);

      // Lan 2: hien hai ban phan ung nhung khong co he so nhan
      fireEvent.click(getByTestId('symbolic-hint-btn'));
      expect(getByTestId('symbolic-hint-step2').textContent).toContain(eq.symbolicHalfReactions.oxidation);
      expect(getByTestId('symbolic-hint-step2').textContent).toContain(eq.symbolicHalfReactions.reduction);
      expect(container.textContent).not.toContain(`× ${eq.symbolicHalfReactions.oxMultiplier}`);
      expect(container.textContent).not.toContain('Vai trò chất & Môi trường');
      expect(queryByTestId('symbolic-atom-counter')).toBeNull();

      // Dien dung dap an va kiem tra -> hien du 3 phan
      eq.symbolicCoeffs.forEach((coeff, idx) => {
        fireEvent.change(getByTestId(`symbolic-input-${idx}`), { target: { value: coeff } });
      });
      fireEvent.click(getByTestId('symbolic-check-btn'));

      expect(getByTestId('symbolic-half-reactions-revealed').textContent).toContain(
        `× ${eq.symbolicHalfReactions.oxMultiplier}`,
      );
      expect(getByTestId('symbolic-environment-note')).toBeTruthy();
      expect(getByTestId('symbolic-atom-counter')).toBeTruthy();
    });

    it('giao vien bam Dap an mau hien du 3 phan', () => {
      const eq = SYMBOLIC_EQUATIONS[0];
      const { getByTestId } = render(
        <SymbolicBalanceCard eq={eq} teacherMode={true} soundEnabled={false} />,
      );
      fireEvent.click(getByTestId('symbolic-teacher-ans-btn'));
      expect(getByTestId('symbolic-half-reactions-revealed')).toBeTruthy();
      expect(getByTestId('symbolic-environment-note')).toBeTruthy();
      expect(getByTestId('symbolic-atom-counter')).toBeTruthy();
    });
  });

  describe('2. Tro CTCT & Dong phan: khong lo CTCT va sach man hoc sinh', () => {
    const STRUCTURAL_FORMULA_RE = /CH₃[–-]|CH₂=|CH₂[–-]|C\(=O\)|–COOH|–OH|–NH₂|CH₃COCH₃|CH₃COOH|HCOOCH₃|C₃H₅\(OOCH\)₃/;

    it('moi cau exactMatch (lop 9, 11, 12) khong lo CTCT trong de va ten chat sach cong thuc', () => {
      expect(EXACT_MATCH_ISOMERS.length).toBeGreaterThan(40);
      for (const item of EXACT_MATCH_ISOMERS) {
        const cleanName = getCleanSubstanceName(item);
        const pureMol = getPureMolecularFormula(item);
        const prompt = getIsomerPromptText(item, {
          activeTab: 'find',
          activeCustomPrompt: '',
          isSolved: false,
        });
        expect(prompt).toBe(`Vẽ công thức cấu tạo của ${cleanName}.`);
        expect(STRUCTURAL_FORMULA_RE.test(prompt), `${item.id} prompt lo CTCT: ${prompt}`).toBe(false);
        expect(STRUCTURAL_FORMULA_RE.test(pureMol), `${item.id} pureMol lo CTCT: ${pureMol}`).toBe(false);
      }
    });

    it('man hoc sinh cho moi cau exactMatch khong chua CTCT, khong co Xem 1 mau, bo loc KHOI/BAI HOC, sua Cau 0/1 va qua duoc cau ke tiep', () => {
      const sampleItems = [
        EXACT_MATCH_ISOMERS.find((x) => x.id === 'iso_11_b15_2me_propane') || EXACT_MATCH_ISOMERS[0],
        EXACT_MATCH_ISOMERS.find((x) => x.id === 'iso_11_b23_acetone') || EXACT_MATCH_ISOMERS[1],
        EXACT_MATCH_ISOMERS.find((x) => x.id === 'iso_12_triester') || EXACT_MATCH_ISOMERS[2],
      ];

      const { container, queryByTestId, getByTestId } = render(
        <TeacherSessionContext.Provider value={{ isStudentView: true }}>
          <IsomerGame
            items={EXACT_MATCH_ISOMERS}
            teacherMode={false}
            soundEnabled={false}
            gradeFilter="all"
            lockedGrade={null}
          />
        </TeacherSessionContext.Provider>,
      );

      expect(queryByTestId('isomer-sample-btn')).toBeNull();
      expect(queryByTestId('isomer-grade-filter')).toBeNull();
      expect(queryByTestId('isomer-lesson-filter')).toBeNull();
      expect(container.textContent).not.toContain('Xem 1 mẫu');
      expect(container.textContent).not.toContain('Xem đáp án mẫu');
      expect(container.textContent).not.toContain('Câu 0/1');
      expect(container.textContent).toContain(`Câu 1/${EXACT_MATCH_ISOMERS.length}`);

      for (let i = 0; i < EXACT_MATCH_ISOMERS.length; i += 1) {
        const promptEl = getByTestId('isomer-canvas-prompt');
        expect(STRUCTURAL_FORMULA_RE.test(promptEl.textContent || ''), `Prompt câu #${i + 1} lộ CTCT: ${promptEl.textContent}`).toBe(false);
        expect(queryByTestId('isomer-sample-btn')).toBeNull();
        expect(container.textContent).toContain(`Câu ${i + 1}/${EXACT_MATCH_ISOMERS.length}`);
        if (i < EXACT_MATCH_ISOMERS.length - 1) {
          fireEvent.click(getByTestId('isomer-next-btn'));
        }
      }
    });

    it('danh sach bai hoc cua giao vien an bai co (0 mau)', () => {
      const { getByTestId } = render(
        <IsomerGame
          items={ALL_ISOMER_ITEMS}
          teacherMode={true}
          soundEnabled={false}
          gradeFilter="all"
        />,
      );
      const select = getByTestId('isomer-lesson-filter');
      const optionTexts = Array.from(select.querySelectorAll('option')).map((o) => o.textContent || '');
      expect(optionTexts.some((t) => t.includes('(0 mẫu)'))).toBe(false);
    });
  });

  describe('5 & 7. Ly thuyet O luong tu va NaCl', () => {
    it('Ch1AtomicGuideAndStepsPanel ghi tu 1s den 7p, co cong thuc phan so A trung binh va the Cr/Cu co hang khong phai', () => {
      const { container, getByTestId } = render(
        <Ch1AtomicGuideAndStepsPanel soundEnabled={false} />,
      );
      const text = container.textContent || '';
      expect(text).toContain('từ 1s đến 7p');
      expect(text).not.toContain('từ 1s đến 7f');

      const formulaBox = getByTestId('ch1-avg-mass-formula');
      expect(formulaBox.querySelector('.ct-ps')).toBeTruthy();
      expect(formulaBox.textContent).toContain('Nguyên tử khối trung bình');
      expect(formulaBox.textContent).toContain('A₁, A₂');
      expect(formulaBox.textContent).toContain('x₁, x₂');

      const crCuCard = getByTestId('ch1-crcu-exception-card');
      expect(crCuCard.className).not.toContain('justify-between');
      const unstable = getByTestId('ch1-crcu-unstable-compare');
      expect(unstable.textContent).toContain('không phải');
      expect(unstable.textContent).toContain('3d⁴');
      expect(unstable.textContent).toContain('3d⁹');
    });

    it('BondCrystalPracticePanel the NaCl khong con justify-between tao khoang trong lon', () => {
      const { getByTestId } = render(<BondCrystalPracticePanel soundEnabled={false} />);
      const verdict = getByTestId('nacl-state-verdict');
      const card = verdict.closest('.lg\\:col-span-7');
      expect(card).toBeTruthy();
      expect(card.className).not.toContain('justify-between');
    });
  });
});
