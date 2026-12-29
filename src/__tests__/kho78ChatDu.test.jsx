// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { PHAN_UNG_DU, tinhChatDu } from '../data/kho/chatDu';
import cauChatDu from '../data/kho/cauChatDu.json';
import { DATA_MOLE, DATA_MOLE_GRADE_8_CHAT_DU } from '../data/moleData';
import { DATA_LEWIS_GRADE_7 } from '../data/grade7ReusedData';
import { TeacherSessionContext } from '../utils/worksheetContext';
import ChatDuPanel from '../components/games/MoleGame/ChatDuPanel';
import MoleGame from '../components/games/MoleGame/MoleGame';
import Grade7BondingPanel from '../components/games/Grade7BondingPanel';
import BondAnimationPlayer from '../components/shared/BondAnimationPlayer';

describe('PROMPT CHEMGAMES-KHO-7 (Mục 13) – Chất hết chất dư, 8 câu mới, hết lộ Liên kết 7 & lọc từ Kho', () => {
  afterEach(() => {
    cleanup();
  });

  it('tinhChatDu: cả 6 phản ứng và mọi mức thanh trượt (1..5 lần hệ số) bảo toàn khối lượng, không có số âm', () => {
    expect(PHAN_UNG_DU).toHaveLength(6);
    for (const p of PHAN_UNG_DU) {
      for (let ka = 1; ka <= 5; ka += 1) {
        for (let kb = 1; kb <= 5; kb += 1) {
          const a = ka * p.A.he;
          const b = kb * p.B.he;
          const res = tinhChatDu(p, a, b);

          for (const col of res.bang) {
            expect(col.dau, `${p.id} (${a},${b}) dau`).toBeGreaterThanOrEqual(0);
            expect(col.pu, `${p.id} (${a},${b}) pu`).toBeGreaterThanOrEqual(0);
            expect(col.sau, `${p.id} (${a},${b}) sau`).toBeGreaterThanOrEqual(0);
          }

          const massBefore = res.bang[0].dau * res.bang[0].M + res.bang[1].dau * res.bang[1].M;
          const massAfter = res.bang.reduce((sum, col) => sum + col.sau * col.M, 0);
          expect(Math.abs(massBefore - massAfter), `BTKL sai ở ${p.id} (${a},${b})`).toBeLessThan(1e-4);
        }
      }
    }

    // Kiểm tra đúng 0,4 mol H₂ (a = 4) và 0,3 mol O₂ (b = 3)
    const h2o2 = PHAN_UNG_DU.find((x) => x.id === 'h2o2');
    const r = tinhChatDu(h2o2, 4, 3);
    expect(r.het).toBe('A');
    expect(r.du).toBeTruthy();
    expect(r.du.ct).toBe('O₂');
    expect(r.du.mol).toBe(0.1);
    expect(r.du.gam).toBe(3.2);
  });

  it('ChatDuPanel: chưa chọn dự đoán thì nút Cho phản ứng bị khóa, không có chữ "Dư" và không hiện kết quả trên trang', () => {
    const { container } = render(<ChatDuPanel soundEnabled={false} />);
    expect(screen.getByTestId('chatdu-run-btn').disabled).toBe(true);
    expect(screen.queryByTestId('chatdu-result-section')).toBeNull();
    expect(screen.queryByTestId('chatdu-excess-label-2')).toBeNull();
    // Kiểm tra SVG không lộ nhãn "Dư" hay "Lượt" trước khi chạy
    const svgText = screen.getByTestId('chatdu-svg').textContent || '';
    expect(svgText).not.toContain('Dư');
    expect(svgText).not.toContain('Lượt');

    // Chọn dự đoán H₂ hết -> nút mở khóa; bấm Hiện đáp án (GV) khi ở chế độ giáo viên
    fireEvent.click(screen.getByTestId('chatdu-pred-A'));
    expect(screen.getByTestId('chatdu-run-btn').disabled).toBe(false);
    expect(container.textContent).not.toContain('Đáp số');
  });

  it('8 câu mới trong cauChatDu.json: tổng Tính toán lớp 8 là 40 câu, bước cuối bằng đáp số, ẩn tiêu đề ở màn HS', () => {
    expect(cauChatDu).toHaveLength(8);
    expect(DATA_MOLE_GRADE_8_CHAT_DU).toHaveLength(8);
    const g8Mole = DATA_MOLE.filter((x) => Number(x.grade) === 8);
    expect(g8Mole).toHaveLength(40);

    for (const q of DATA_MOLE_GRADE_8_CHAT_DU) {
      expect(q.topicId).toBe('g8_chat_du');
      expect(q.topicName).toBe('Chất hết, chất dư');
      expect(q.steps.length).toBeGreaterThanOrEqual(2);
      const lastStep = q.steps[q.steps.length - 1];
      expect(Math.abs(lastStep.expected - q.answer), `Bước cuối không khớp đáp số ở ${q.id}`).toBeLessThan(1e-6);
    }

    // Màn hình học sinh trước khi trả lời không hiện tiêu đề câu chất dư
    const firstChatDu = DATA_MOLE_GRADE_8_CHAT_DU[0];
    const { container } = render(
      <TeacherSessionContext.Provider value={{ isStudentView: true, isTeacher: false }}>
        <MoleGame
          items={[firstChatDu]}
          gradeFilter="8"
          soundEnabled={false}
          teacherMode={false}
          onScore={() => {}}
        />
      </TeacherSessionContext.Provider>,
    );
    expect(container.textContent).not.toContain(firstChatDu.title);
  });

  it('Liên kết lớp 7 màn học sinh trước khi kiểm tra: cả 3 chất ion (NaCl, MgO, MgCl₂) không có đường cong và không có vòng chờ', () => {
    for (const ma of ['NaCl', 'MgO', 'MgCl2']) {
      const { container, unmount } = render(
        <BondAnimationPlayer kind="ion" ma={ma} hideControls />,
      );
      expect(container.querySelectorAll('[data-transfer-arc="true"]'), `${ma} không được vẽ đường cong`).toHaveLength(0);
      expect(container.querySelectorAll('[data-vacancy-ring="true"]'), `${ma} không được vẽ vòng chờ`).toHaveLength(0);
      const trDots = container.querySelectorAll('[data-transfer-electron="true"]');
      expect(trDots.length).toBeGreaterThan(0);
      for (const dot of trDots) {
        expect(dot.getAttribute('r')).toBe('4.5');
        expect(dot.getAttribute('stroke')).toBe('#FFFFFF');
      }
      unmount();
    }

    // Kiểm tra tích hợp qua Grade7BondingPanel ở màn học sinh
    const { container } = render(
      <TeacherSessionContext.Provider value={{ isStudentView: true, isTeacher: false }}>
        <Grade7BondingPanel
          items={DATA_LEWIS_GRADE_7}
          onScore={() => {}}
          soundEnabled={false}
          teacherMode={false}
        />
      </TeacherSessionContext.Provider>,
    );
    expect(container.querySelectorAll('[data-transfer-arc="true"]')).toHaveLength(0);
    expect(container.querySelectorAll('[data-vacancy-ring="true"]')).toHaveLength(0);
  });

  it('Từ Kho kiến thức mở Tính toán Bài 4 lớp 8: tự lọc đúng các chủ đề Bài 4, tổng số câu ít hơn 40', () => {
    const g8Mole = DATA_MOLE.filter((x) => Number(x.grade) === 8);
    expect(g8Mole).toHaveLength(40);

    const { container } = render(
      <TeacherSessionContext.Provider
        value={{
          isStudentView: false,
          pendingKhoTarget: {
            grade: 8,
            gameId: 'mole',
            lessonId: 'k8_b4',
            bai: 'Bài 4',
            chuong: 'Chương I',
            ts: Date.now(),
          },
        }}
      >
        <MoleGame
          items={g8Mole}
          gradeFilter="8"
          soundEnabled={false}
          teacherMode={false}
          onScore={() => {}}
        />
      </TeacherSessionContext.Provider>,
    );

    // HUD hiển thị "Bài #1 / N" với N < 40 (chỉ các chủ đề Độ tan, Nồng độ C%/CM, Pha dung dịch)
    const hudMatch = (container.textContent || '').match(/Bài #1\s*\/\s*(\d+)/);
    expect(hudMatch).toBeTruthy();
    const filteredCount = Number(hudMatch[1]);
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThan(40);
  });
});
