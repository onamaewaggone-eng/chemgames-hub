// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  duocXemDapAn,
  locGoiYChoHocSinh,
  coTheHienBayHayNham,
  lamSachCongThucBuoc,
} from '../utils/xemDapAn';
import {
  recordAttemptMeta,
  getAttemptMeta,
  clearQuestionState,
  saveQuestionState,
} from '../utils/luuBaiLam';
import { formatStudentZaloReport } from '../utils/accessControl';
import { hienSo } from '../utils/dapSo';
import { TeacherSessionContext } from '../utils/worksheetContext';
import {
  ALL_DATA,
  DATA_MOLE,
  DATA_THERMO_KINETICS,
  DATA_INTERMOLECULAR,
  DATA_NOMENCLATURE,
  DATA_BALANCE,
  DATA_LEWIS,
  DATA_METAL,
  DATA_GRADE_11_TAB,
} from '../data';

import DrillGame from '../components/games/DrillGame';
import ThermoKineticsGame from '../components/games/ThermoKineticsGame';
import MoleGame from '../components/games/MoleGame/MoleGame';
import Grade11ExerciseView from '../components/games/Grade11ExerciseView';
import NomenclatureGame from '../components/games/NomenclatureGame';
import BalanceGame from '../components/games/BalanceGame';
import LewisGame from '../components/games/LewisGame';
import MetalGame from '../components/games/MetalGame/MetalGame';
import HalogenPracticePanel from '../components/games/HalogenPracticePanel';

function renderAsStudent(ui, roomCode = 'HS0001') {
  return render(
    <TeacherSessionContext.Provider
      value={{
        isStudentView: true,
        isRoomCodeStudent: true,
        roomCode,
        teacherMode: false,
      }}
    >
      {ui}
    </TeacherSessionContext.Provider>,
  );
}

function renderAsTeacher(ui) {
  return render(
    <TeacherSessionContext.Provider
      value={{
        isStudentView: false,
        isRoomCodeStudent: false,
        roomCode: 'GV0001',
        teacherMode: true,
      }}
    >
      {ui}
    </TeacherSessionContext.Provider>,
  );
}

describe('PHẦN 2 (GOP-4): Học sinh chỉ xem gợi ý, giáo viên giữ nguyên toàn bộ', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  describe('2A & 2C: Hàm dùng chung xemDapAn.js', () => {
    it('duocXemDapAn chỉ trả về true cho giáo viên hoặc khi học sinh đã làm đúng', () => {
      expect(duocXemDapAn({ laGiaoVien: false, daDung: false })).toBe(false);
      expect(duocXemDapAn({ laGiaoVien: false, daDung: true })).toBe(true);
      expect(duocXemDapAn({ laGiaoVien: true, daDung: false })).toBe(true);
      expect(duocXemDapAn({ laGiaoVien: true, daDung: true })).toBe(true);
    });

    it('locGoiYChoHocSinh cắt số thay sẵn và kết quả cuối (clo 35,48 và nồng độ 0,4 M)', () => {
      const clItem = {
        id: 'mole_cl_test',
        answer: 35.48,
        unit: 'amu',
        question: 'Tính nguyên tử khối trung bình của chlorine...',
      };
      const clRaw = ['Ā_Cl = (35 × 75,77 + 37 × 24,23) / 100 = 35,4846 ≈ 35,48 amu'];
      const studentHints = locGoiYChoHocSinh(clItem, clRaw, { laGiaoVien: false });
      expect(studentHints.join(' ')).not.toContain('35,48');
      expect(studentHints.join(' ')).not.toContain('35,4846');

      const teacherHints = locGoiYChoHocSinh(clItem, clRaw, { laGiaoVien: true });
      expect(teacherHints[0]).toContain('35,48');

      const concRaw = ['C₂ = (2 × 100) / 500 = 0,4 M'];
      const concStudent = locGoiYChoHocSinh({ answer: 0.4 }, concRaw, { laGiaoVien: false });
      expect(concStudent.join(' ')).not.toContain('0,4');
      expect(concStudent.join(' ')).not.toContain('500');
    });

    it('locGoiYChoHocSinh ưu tiên tên các bước khi câu có steps (không lộ đáp số)', () => {
      const itemWithSteps = {
        id: 'step_demo',
        answer: 11.2,
        steps: [
          { label: 'Bước 1: Tính số mol khí H₂', formula: 'n = V / 24,79 = 4,958 / 24,79', expected: 0.2 },
          { label: 'Bước 2: Tính khối lượng Fe', formula: 'm = n × M = 0,2 × 56', expected: 11.2 },
        ],
      };
      const out = locGoiYChoHocSinh(itemWithSteps, ['m = 0,2 × 56 = 11,2 g'], { laGiaoVien: false });
      expect(out).toEqual(['Bước 1: Tính số mol khí H₂', 'Bước 2: Tính khối lượng Fe']);
      expect(out.join(' ')).not.toContain('11,2');
      expect(lamSachCongThucBuoc('n = m / M = 11,2 / 56', { laGiaoVien: false })).toBe('n = m / M');
      expect(lamSachCongThucBuoc('n = m / M = 11,2 / 56', { laGiaoVien: true })).toBe('n = m / M = 11,2 / 56');
    });

    it('coTheHienBayHayNham ẩn bẫy lộ đáp án cho học sinh nhưng vẫn hiện cho giáo viên', () => {
      const item = { answer: 98.5 };
      expect(coTheHienBayHayNham('Đáp án đúng là 98,5 kJ.', item, { laGiaoVien: false })).toBe(false);
      expect(coTheHienBayHayNham('Đáp án đúng là 98,5 kJ.', item, { laGiaoVien: true })).toBe(true);
      expect(coTheHienBayHayNham('Quên đổi đơn vị mL sang L trước khi chia.', item, { laGiaoVien: false })).toBe(true);
    });

    it('Quét toàn bộ câu hỏi tính toán trong ngân hàng: gợi ý học sinh không lộ đáp số thập phân / nhiều chữ số', () => {
      const allNumeric = [
        ...DATA_MOLE,
        ...DATA_THERMO_KINETICS,
        ...DATA_INTERMOLECULAR,
      ].filter(
        (it) =>
          typeof it.answer === 'number' &&
          Number.isFinite(it.answer) &&
          Array.isArray(it.stepByStepHint) &&
          it.stepByStepHint.length > 0 &&
          Math.abs(it.answer) >= 10,
      );
      expect(allNumeric.length).toBeGreaterThan(20);
      for (const it of allNumeric) {
        const safeHints = locGoiYChoHocSinh(it, it.stepByStepHint, { laGiaoVien: false }).join(' ');
        const ansVn = hienSo(it.answer);
        const promptText = String(it.question || it.q || '');
        if (!promptText.includes(ansVn)) {
          expect(safeHints, `Câu ${it.id} bị lộ đáp số ${ansVn} trong gợi ý: ${safeHints}`).not.toContain(ansVn);
        }
      }
    });
  });

  describe('2B: Quét các trò chơi ở vai học sinh vs giáo viên', () => {
    it('ThermoKineticsGame (SO₂/SO₃ đáp số 98,5): học sinh sai không thấy 98,5 hay giải thích; làm đúng mới thấy; giáo viên vẫn thấy đủ', () => {
      const so2Item = DATA_THERMO_KINETICS.find(
        (it) => it.mode === 'short_answer' && Math.abs(Number(it.answer) - 98.5) < 0.01,
      );
      expect(so2Item).toBeTruthy();

      const { unmount } = renderAsStudent(
        <ThermoKineticsGame
          items={[so2Item]}
          onScore={() => {}}
          soundEnabled={false}
          teacherMode={false}
          gradeFilter="10"
        />,
      );

      expect(screen.queryByTestId('tk-solve-btn')).toBeNull();
      const input = screen.getByTestId('tk-short-input').querySelector('input');
      fireEvent.change(input, { target: { value: '12' } });
      fireEvent.click(screen.getByTestId('tk-check-btn'));

      const fb = screen.getByTestId('tk-feedback');
      expect(fb.textContent).toContain('Chưa đúng, em sửa rồi nộp lại nhé');
      expect(fb.textContent).not.toContain('98,5');
      expect(fb.textContent).not.toContain('Giải thích bản chất');

      // Sửa lại đáp số đúng -> hiện giải thích
      fireEvent.change(input, { target: { value: '98,5' } });
      fireEvent.click(screen.getByTestId('tk-check-btn'));
      expect(screen.getByTestId('tk-feedback').textContent).toContain('Giải thích bản chất');
      unmount();

      // Vai giáo viên sai -> vẫn hiện đáp án chuẩn & giải thích như cũ
      renderAsTeacher(
        <ThermoKineticsGame
          items={[so2Item]}
          onScore={() => {}}
          soundEnabled={false}
          teacherMode={true}
          gradeFilter="10"
        />,
      );
      expect(screen.getByTestId('tk-solve-btn')).toBeTruthy();
      const gvInput = screen.getByTestId('tk-short-input').querySelector('input');
      fireEvent.change(gvInput, { target: { value: '12' } });
      fireEvent.click(screen.getByTestId('tk-check-btn'));
      expect(screen.getByTestId('tk-feedback').textContent).toContain('98,5');
      expect(screen.getByTestId('tk-feedback').textContent).toContain('Giải thích bản chất');
    });

    it('DrillGame (trắc nghiệm & đúng/sai): học sinh chọn sai được chọn lại ngay, không tô xanh đáp án đúng, Đ/S chỉ báo số ý đúng', () => {
      const drillItems = ALL_DATA.filter((it) => it.gameId === 'drill');
      const mcqItem = drillItems.find((it) => it.mode !== 'true_false' && Array.isArray(it.options) && it.options.length === 4);
      const tfItem = drillItems.find((it) => it.mode === 'true_false' && (it.statements || []).length === 4);
      expect(mcqItem).toBeTruthy();
      expect(tfItem).toBeTruthy();

      const { unmount } = renderAsStudent(
        <DrillGame items={[mcqItem]} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter="10" />,
      );

      // Tìm phương án sai (so với đáp án gốc)
      const rightText = mcqItem.options[mcqItem.ans ?? 0];
      const buttons = [0, 1, 2, 3].map((i) => screen.getByTestId(`drill-choice-${i}`));
      const wrongIdx = buttons.findIndex((b) => !b.textContent.includes(rightText));
      const rightIdx = buttons.findIndex((b) => b.textContent.includes(rightText));
      expect(wrongIdx).toBeGreaterThanOrEqual(0);
      expect(rightIdx).toBeGreaterThanOrEqual(0);

      fireEvent.click(buttons[wrongIdx]);
      fireEvent.click(screen.getByTestId('drill-submit-btn'));

      expect(screen.getByTestId('drill-feedback').textContent).toContain('Chưa đúng, em chọn lại nhé');
      expect(screen.getByTestId('drill-feedback').textContent).not.toContain('Đáp án đúng là');
      expect(screen.getByTestId('drill-feedback').textContent).not.toContain('Giải thích bản chất');
      // Nút đáp án đúng KHÔNG bị khóa và KHÔNG được tô xanh
      expect(buttons[rightIdx].disabled).toBe(false);
      expect(buttons[rightIdx].className).not.toContain('ECFDF5');

      // Chọn lại đáp án đúng và nộp
      fireEvent.click(buttons[rightIdx]);
      fireEvent.click(screen.getByTestId('drill-submit-btn'));
      expect(screen.getByTestId('drill-feedback').textContent).toContain('Giải thích bản chất');
      unmount();

      // Đúng / Sai 4 ý: chọn đúng 3 ý, sai 1 ý -> chỉ báo "Đúng 3 trên 4 ý"
      renderAsStudent(
        <DrillGame items={[tfItem]} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter="10" />,
      );
      tfItem.statements.forEach((st, i) => {
        const pickBool = i === 0 ? !st.isTrue : st.isTrue;
        fireEvent.click(screen.getByTestId(`drill-tf-${st.id}-${pickBool ? 'true' : 'false'}`));
      });
      fireEvent.click(screen.getByTestId('drill-submit-btn'));
      const tfFb = screen.getByTestId('drill-feedback').textContent;
      expect(tfFb).toContain('Đúng 3 trên 4 ý');
      expect(tfFb).not.toContain('Giải thích bản chất');
      expect(document.body.textContent).not.toContain('Đáp án:');
    });

    it('MoleGame (nguyên tử khối trung bình clo): gợi ý không lộ 35,48 và sai không mở hộp lời giải', () => {
      const clItem = DATA_MOLE.find(
        (it) => /chlorine|clo/i.test(`${it.title} ${it.question}`) && typeof it.answer === 'number' && Math.abs(it.answer - 35.48) < 0.1,
      );
      expect(clItem).toBeTruthy();

      renderAsStudent(
        <MoleGame items={[clItem]} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter="10" />,
      );

      // Mở gợi ý -> không chứa 35,48
      if (screen.queryByTestId('mole-hint-btn')) {
        fireEvent.click(screen.getByTestId('mole-hint-btn'));
        expect(screen.getByTestId('mole-hint-box').textContent).not.toContain('35,48');
      }

      // Nhập sai ở chế độ điền đáp số
      if (screen.queryByTestId('mole-input-field')) {
        const inp = screen.getByTestId('mole-input-field').querySelector('input');
        fireEvent.change(inp, { target: { value: '36' } });
        fireEvent.click(screen.getByTestId('mole-input-check-btn'));
        expect(screen.getByTestId('mole-input-feedback').textContent).toContain('Chưa đúng, em sửa rồi nộp lại nhé');
        expect(screen.queryByTestId('mole-solution-box')).toBeNull();
      }
    });

    it('Grade11ExerciseView (pH & Chuẩn độ trả lời ngắn): học sinh sai không thấy lời giải từng bước hay đáp số', () => {
      const phItems = DATA_GRADE_11_TAB.filter((it) => it.gameId === 'ph_chuan_do');
      const shortItem = phItems.find((it) => it.mode === 'short_answer');
      expect(shortItem).toBeTruthy();

      renderAsStudent(
        <Grade11ExerciseView
          gameId="ph_chuan_do"
          gameTitle="pH & Chuẩn độ"
          items={[shortItem]}
          onScore={() => {}}
          soundEnabled={false}
          teacherMode={false}
          gradeFilter="11"
        />,
      );

      expect(screen.queryByTestId('hoctab-solve-btn')).toBeNull();
      const inp = screen.getByTestId('hoctab-short-input').querySelector('input');
      fireEvent.change(inp, { target: { value: '999' } });
      fireEvent.click(screen.getByTestId('hoctab-check-btn'));

      expect(screen.getByTestId('hoctab-feedback').textContent).toContain('Chưa đúng, em sửa rồi nộp lại nhé');
      expect(screen.queryByTestId('hoctab-steps-solution')).toBeNull();
      expect(screen.queryByTestId('hoctab-explanation')).toBeNull();
    });

    it('NomenclatureGame: học sinh trả lời sai không hiện Tên chuẩn hay DanhPhapChatCard', () => {
      const nomItem = DATA_NOMENCLATURE.find((it) => it.grade === 10 || it.grade === 8);
      expect(nomItem).toBeTruthy();

      renderAsStudent(
        <NomenclatureGame items={[nomItem]} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter={String(nomItem.grade)} />,
      );

      // Chuyển sang gõ tên để nhập sai
      fireEvent.click(screen.getByTestId('nom-mode-btn-type'));
      fireEvent.change(screen.getByTestId('nom-type-input'), { target: { value: 'wrong-name-xyz' } });
      fireEvent.click(screen.getByTestId('nomenclature-check-btn'));

      expect(screen.getByTestId('nomenclature-feedback').textContent).not.toContain(nomItem.answer);
      expect(document.body.textContent).not.toContain('Tên chuẩn:');
    });

    it('BalanceGame: học sinh cân sai vẫn thấy lỗi lệch nguyên tử cụ thể nhưng không thấy giải thích bản chất', () => {
      const eq = DATA_BALANCE.find((it) => !it.isSymbolic && it.answerCoeffs?.some((c) => c > 1));
      expect(eq).toBeTruthy();

      renderAsStudent(
        <BalanceGame
          items={[eq]}
          allAllowedItems={[eq]}
          onScore={() => {}}
          soundEnabled={false}
          teacherMode={false}
          gradeFilter={String(eq.grade)}
        />,
      );

      fireEvent.click(screen.getByTestId('balance-check-btn'));
      const st = screen.getByTestId('balance-status').textContent;
      expect(st).toContain('Mất cân bằng nguyên tử');
      expect(st).not.toContain('Giải thích bản chất');
    });

    it('LewisGame: học sinh nộp bài vẽ sai không hiện thẻ Tổng kết ghi vở', () => {
      const mol = DATA_LEWIS[0];
      expect(mol).toBeTruthy();

      renderAsStudent(
        <LewisGame items={[mol]} onScore={() => {}} soundEnabled={false} teacherMode={false} />,
      );

      fireEvent.click(screen.getByTestId('lewis-check-btn'));
      expect(screen.getByTestId('lewis-feedback')).toBeTruthy();
      expect(document.body.textContent).not.toContain('Tổng kết ghi vở');
    });

    it('MetalGame & HalogenPracticePanel: học sinh chọn sai không hiện đáp án đúng hay nút Xem đáp án', () => {
      const metalMcq = DATA_METAL.find((it) => it.mode === 'choice');
      expect(metalMcq).toBeTruthy();

      const { unmount } = renderAsStudent(
        <MetalGame items={[metalMcq]} onScore={() => {}} soundEnabled={false} teacherMode={false} />,
      );
      const rightText = metalMcq.options[metalMcq.correctIndex ?? 0];
      const btns = [0, 1, 2, 3].map((i) => screen.getByTestId(`metal-choice-${i}`));
      const wrongIdx = btns.findIndex((b) => !b.textContent.includes(rightText));
      fireEvent.click(btns[wrongIdx]);
      fireEvent.click(screen.getByTestId('metal-submit-btn'));
      expect(screen.getByTestId('metal-feedback').textContent).toContain('Chưa đúng, em chọn lại nhé');
      expect(screen.getByTestId('metal-feedback').textContent).not.toContain('Giải thích bản chất');
      unmount();

      renderAsStudent(<HalogenPracticePanel soundEnabled={false} teacherMode={false} />);
      expect(screen.queryByText(/Xem đáp án/)).toBeNull();
    });
  });

  describe('2D: Thống kê tách Đúng ngay lần đầu vs Đúng sau khi sửa và không bị xóa bởi Làm lại', () => {
    it('lưu attemptMeta bền vững qua clearQuestionState và không cộng trùng đáp án sai giống nhau', () => {
      const room = 'RM9999';
      const game = 'drill';
      const q1 = 'q_first_right';
      const q2 = 'q_corrected';

      // Câu 1: đúng ngay lần đầu
      const m1 = recordAttemptMeta(room, game, q1, { ok: true });
      expect(m1.firstTryCorrect).toBe(true);
      expect(m1.wrongCount).toBe(0);

      // Câu 2: nộp sai cùng 1 đáp án 2 lần -> chỉ tính 1 lần sai
      const m2a = recordAttemptMeta(room, game, q2, { ok: false, answerSignature: 'choice:1' });
      expect(m2a.wrongCount).toBe(1);
      const m2b = recordAttemptMeta(room, game, q2, { ok: false, answerSignature: 'choice:1' });
      expect(m2b.wrongCount).toBe(1);

      // Nộp sai đáp án khác -> tăng thành 2
      const m2c = recordAttemptMeta(room, game, q2, { ok: false, answerSignature: 'choice:2' });
      expect(m2c.wrongCount).toBe(2);

      // Bấm "Làm lại câu này" (clearQuestionState) -> KHÔNG xóa attemptMeta
      saveQuestionState(room, game, q2, { picked: 2, result: 'sai' });
      clearQuestionState(room, game, q2);
      expect(getAttemptMeta(room, game, q2)?.wrongCount).toBe(2);

      // Sửa lại và làm đúng -> không phải đúng ngay lần đầu, mà là đúng sau khi sửa
      const m2d = recordAttemptMeta(room, game, q2, { ok: true });
      expect(m2d.firstTryCorrect).toBe(false);
      expect(m2d.everCorrect).toBe(true);
      expect(m2d.wrongCount).toBe(2);

      // Báo cáo tách rõ hai mục
      const report = formatStudentZaloReport({
        studentName: 'Nguyễn Minh An',
        grade: 10,
        gameTitle: 'Luyện nhanh trọng tâm',
        totalAnswered: 2,
        correctCount: 2,
        firstTryCorrectCount: 1,
        correctedCount: 1,
        durationSeconds: 95,
      });
      expect(report).toContain('Đúng ngay lần đầu: 1');
      expect(report).toContain('Đúng sau khi sửa: 1');
    });
  });
});
