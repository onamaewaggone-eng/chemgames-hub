// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import { PHAN_UNG_DU, HAT } from '../data/kho/chatDu';
import cauChatDu from '../data/kho/cauChatDu.json';
import { DATA_MOLE, DATA_MOLE_GRADE_8_CHAT_DU, MOLE_TOPICS } from '../data/moleData';
import { DATA_MOLE_GRADE_7 } from '../data/grade7ReusedData';
import ChatDuPanel, {
  computeChatDuColumnLayout,
  computeVisibleAtomLabelPos,
} from '../components/games/MoleGame/ChatDuPanel';
import MoleGame, { renderMoleStepFormulaHtml } from '../components/games/MoleGame/MoleGame';
import ChemText from '../components/shared/ChemText';
import Chem3DViewerModal from '../components/Chem3DViewerModal';
import { CHEM_3D_BY_ID } from '../data/chem3dCatalog';
import { datChuyenDong } from '../utils/chuyenDong';
import { TeacherSessionContext } from '../utils/worksheetContext';
import { SearchableQuestionSelect } from '../components/SharedUI';

describe('PROMPT CHEMGAMES-KHO-9 – Kiểm tra 8 mục sửa sau nghiệm thu', () => {
  it('1 & 2. ChatDuPanel: 6 phản ứng có khung bao không chồng nhau, cách nhau >= 10, cách mép >= 10, vẽ hình tròn trước chữ sau & hạt dư đúng hàng', () => {
    for (const p of PHAN_UNG_DU) {
      for (const [isNarrow, scale] of [[false, 0.92], [true, 0.68]]) {
        const lay = computeChatDuColumnLayout(p, scale, isNarrow);
        const boxW = lay.colW - 8;

        // Chất đầu nằm trong khung trên, cách mép >= 10 và cách nhau >= 10
        lay.reactantSlots.forEach((slot, i) => {
          expect(slot.top - lay.topBoxY, `${p.id} reactant[${i}] top pad`).toBeGreaterThanOrEqual(10);
          expect(lay.topBoxY + lay.topBoxH - slot.bottom, `${p.id} reactant[${i}] bottom pad`).toBeGreaterThanOrEqual(10);
          expect(slot.maxX - slot.minX, `${p.id} reactant[${i}] fits boxW`).toBeLessThanOrEqual(boxW);
          if (i > 0) {
            expect(slot.top - lay.reactantSlots[i - 1].bottom, `${p.id} reactant gap ${i}`).toBeGreaterThanOrEqual(10);
          }
        });

        // Sản phẩm nằm trong khung dưới, cách mép >= 10 và cách nhau >= 10 (kể cả 2AlCl₃)
        lay.productSlots.forEach((slot, i) => {
          expect(slot.top - lay.botBoxY, `${p.id} product[${i}] top pad`).toBeGreaterThanOrEqual(10);
          expect(lay.botBoxY + lay.botBoxH - slot.bottom, `${p.id} product[${i}] bottom pad`).toBeGreaterThanOrEqual(10);
          expect(slot.maxX - slot.minX, `${p.id} product[${i}] fits boxW`).toBeLessThanOrEqual(boxW);
          if (i > 0) {
            expect(slot.top - lay.productSlots[i - 1].bottom, `${p.id} product gap ${i}`).toBeGreaterThanOrEqual(10);
          }
        });

        // Hạt B nằm dưới toàn bộ hạt A (hạt dư B giữ đúng hàng B, không dồn lên đầu cột)
        const aSlots = lay.reactantSlots.filter((s) => s.kind === 'A');
        const bSlots = lay.reactantSlots.filter((s) => s.kind === 'B');
        expect(bSlots[0].top).toBeGreaterThan(aSlots[aSlots.length - 1].bottom);
      }
    }

    // Mục 2: H trong H₂O và CH₄ có phần nhìn thấy quá nhỏ nên ẩn chữ; Cl trong AlCl₃ & ZnCl₂ hiện ở giữa phần nhìn thấy
    const h2oH0 = computeVisibleAtomLabelPos(HAT['H₂O'], 0, 0.92);
    expect(h2oH0.show).toBe(false);
    const ch4H0 = computeVisibleAtomLabelPos(HAT['CH₄'], 0, 0.92);
    expect(ch4H0.show).toBe(false);
    const alcl3Cl0 = computeVisibleAtomLabelPos(HAT['AlCl₃'], 0, 0.92);
    expect(alcl3Cl0.show).toBe(true);
    expect(alcl3Cl0.x).toBeLessThan(HAT['AlCl₃'][0][1]); // dịch ra ngoài khỏi Al
    const zncl2Cl0 = computeVisibleAtomLabelPos(HAT['ZnCl₂'], 0, 0.92);
    expect(zncl2Cl0.show).toBe(true);
    expect(zncl2Cl0.x).toBeLessThan(HAT['ZnCl₂'][0][1]); // dịch ra ngoài khỏi Zn

    // Kiểm tra DOM thật: mọi <circle> trong một phân tử được vẽ trước mọi <text>
    const view = render(<ChatDuPanel initialReactionId="al" soundEnabled={false} />);
    const svg = view.getByTestId('chatdu-svg');
    const firstParticleG = svg.querySelector('g[transform^="translate("]');
    const tags = Array.from(firstParticleG.children).map((el) => el.tagName.toLowerCase());
    const lastCircle = tags.lastIndexOf('circle');
    const firstText = tags.indexOf('text');
    if (firstText !== -1) {
      expect(lastCircle).toBeLessThan(firstText);
    }
    view.unmount();
  });

  it('3. M_Fe ra chỉ số "Fe" trong công thức và toàn bộ chữ hiển thị của Tính toán lớp 7–12 sạch dấu gạch dưới', () => {
    const htmlFe = renderMoleStepFormulaHtml('M_Fe = 56 g/mol');
    expect(htmlFe).toContain('<sub>Fe</sub>');
    expect(htmlFe).not.toContain('_');

    const htmlNaCl = renderMoleStepFormulaHtml('M_NaCl = 58,5 g/mol');
    expect(htmlNaCl).toContain('<sub>NaCl</sub>');
    expect(htmlNaCl).not.toContain('_');

    const htmlCm = renderMoleStepFormulaHtml('C_M = n / V');
    expect(htmlCm).toContain('<sub>M</sub>');
    expect(htmlCm).toContain('ct-ps');
    expect(htmlCm).not.toContain('_');

    const htmlH2 = renderMoleStepFormulaHtml('n_H₂ = 0,2 mol');
    expect(htmlH2).not.toContain('_');

    // Quét tất cả câu hỏi, tên chủ đề, tiêu đề, gợi ý, giải thích của Tính toán lớp 7–12 sau khi qua ChemText: không còn dấu "_"
    const allMoleItems = [...DATA_MOLE_GRADE_7, ...DATA_MOLE];
    for (const tp of MOLE_TOPICS) {
      const { container, unmount } = render(<ChemText text={tp.label} />);
      expect(container.textContent, `MOLE_TOPICS ${tp.id}`).not.toContain('_');
      unmount();
    }
    for (const it of allMoleItems) {
      const texts = [
        it.topicName,
        it.title,
        it.question,
        it.coreExplanation,
        ...(it.stepByStepHint || []),
        ...(it.steps || []).flatMap((s) => [s.label, s.hint, s.unit]),
      ].filter((t) => typeof t === 'string' && t.includes('_'));

      for (const raw of texts) {
        const { container, unmount } = render(<ChemText text={raw} />);
        expect(container.textContent, `Item ${it.id}: ${raw}`).not.toContain('_');
        unmount();
      }
      for (const s of it.steps || []) {
        if (s.formula && s.formula.includes('_')) {
          const out = renderMoleStepFormulaHtml(s.formula).replace(/<[^>]+>/g, '');
          expect(out, `Formula ${it.id}: ${s.formula}`).not.toContain('_');
        }
      }
    }

    // Kiểm tra render thật MoleGame cho từng khối lớp 7..12 không có dấu "_" lộ ra màn hình
    for (const g of [7, 8, 9, 10, 11, 12]) {
      const pool = g === 7 ? DATA_MOLE_GRADE_7 : DATA_MOLE.filter((x) => x.grade === g);
      const view = render(
        <MoleGame items={pool} gradeFilter={String(g)} soundEnabled={false} onScore={vi.fn()} />,
      );
      expect(view.container.textContent, `MoleGame grade ${g}`).not.toContain('_');
      view.unmount();
    }
  });

  it('4. Tên bước của 8 câu chất dư không chứa lời lộ chất hết; lời giải vẫn ghi rõ chất hết và vì sao', () => {
    expect(cauChatDu).toHaveLength(8);
    const forbidden = ['hết vì', '(H₂ hết', '(S hết)', '(Cl₂ hết)', 'tính theo Fe', 'tính theo HCl', 'tính theo Na₂SO₄', 'tính theo O₂'];
    for (const row of cauChatDu) {
      const steps = row[9];
      for (const st of steps) {
        const label = String(st[0]);
        for (const bad of forbidden) {
          expect(label, `${row[0]} step "${label}" should not contain "${bad}"`).not.toContain(bad);
        }
      }
    }
    for (const it of DATA_MOLE_GRADE_8_CHAT_DU) {
      expect(it.coreExplanation).toMatch(/hết/i);
    }
  });

  it('5. Học sinh làm câu chất dư: trước khi nộp không có nút "Xem mô phỏng", nộp rồi thì có, mở modal đúng phản ứng và không có nút GV', () => {
    const du1 = DATA_MOLE.find((x) => x.id === 'mole_8_du1');
    expect(du1).toBeDefined();
    const choiceDu1 = { ...du1, mode: 'choice' };

    const view = render(
      <TeacherSessionContext.Provider value={{ isStudentView: true }}>
        <MoleGame
          items={[choiceDu1]}
          gradeFilter="8"
          soundEnabled={false}
          teacherMode={false}
          onScore={vi.fn()}
        />
      </TeacherSessionContext.Provider>,
    );

    // Trước khi nộp bài: không có nút Xem mô phỏng
    expect(view.queryByTestId('mole-open-chatdu-modal-btn')).toBeNull();

    // Chọn đúng đáp án và bấm Nộp bài -> sau khi làm đúng mới hiện nút Xem mô phỏng (GOP-4 Phần 2)
    const rightDu1Text = choiceDu1.options[choiceDu1.correctIndex ?? 0];
    const rightDu1Btn = [0, 1, 2, 3]
      .map((i) => view.getByTestId(`mole-choice-${i}`))
      .find((b) => b.textContent.includes(rightDu1Text));
    fireEvent.click(rightDu1Btn);
    fireEvent.click(view.getByTestId('mole-choice-submit-btn'));

    // Sau khi làm đúng: hiện nút Xem mô phỏng
    const openBtn = view.getByTestId('mole-open-chatdu-modal-btn');
    expect(openBtn.textContent).toContain('Xem mô phỏng');

    // Bấm mở hộp thoại: có ChatDuPanel, chọn sẵn phản ứng h2o2, KHÔNG có nút Hiện đáp án (GV)
    fireEvent.click(openBtn);
    expect(view.getByTestId('mole-chatdu-modal')).toBeTruthy();
    expect(view.getByTestId('chatdu-panel')).toBeTruthy();
    expect(view.queryByTestId('chatdu-teacher-reveal')).toBeNull();
    expect(view.getByTestId('chatdu-rx-h2o2').className).toContain('bg-[#1B263B]');

    // Đóng hộp thoại vẫn ở nguyên câu du1
    fireEvent.click(view.getByRole('button', { name: /Đóng hộp thoại/i }));
    expect(view.queryByTestId('mole-chatdu-modal')).toBeNull();
    expect(view.container.textContent).toContain('0,4 mol H₂');
    view.unmount();
  });

  it('7. Chem3DViewerModal: dòng hướng dẫn chuẩn và lưu lựa chọn Xoay 360° vào localStorage kể cả khi tắt Chuyển động', () => {
    window.localStorage.removeItem('chemgames_3d_autorotate');
    datChuyenDong(false);
    try {
      const view = render(
        <Chem3DViewerModal open={true} model={CHEM_3D_BY_ID.org_ethanol} onClose={vi.fn()} />,
      );
      expect(view.getByTestId('chem3d-interaction-hint').textContent).toBe(
        'Kéo để xoay · Lăn chuột hoặc bấm + / − để phóng to · Bấm nguyên tử xem chú thích',
      );
      const btn = view.getByTestId('chem3d-autorotate-btn');
      // Mở lần đầu khi tắt chuyển động -> mặc định tắt
      expect(btn.textContent).toContain('Xoay 360°');
      expect(btn.textContent).not.toContain('Đang xoay');

      // Bấm bật -> lưu '1' vào localStorage
      fireEvent.click(btn);
      expect(btn.textContent).toContain('Đang xoay 360°');
      expect(window.localStorage.getItem('chemgames_3d_autorotate')).toBe('1');
      view.unmount();

      // Mở lại lần sau khi vẫn tắt chuyển động -> giữ trạng thái đã bật
      const view2 = render(
        <Chem3DViewerModal open={true} model={CHEM_3D_BY_ID.org_ethanol} onClose={vi.fn()} />,
      );
      expect(view2.getByTestId('chem3d-autorotate-btn').textContent).toContain('Đang xoay 360°');
      view2.unmount();
    } finally {
      datChuyenDong(true);
      window.localStorage.removeItem('chemgames_3d_autorotate');
    }
  });

  it('8. SearchableQuestionSelect: hiển thị chỉ số dưới bằng ChemText ở cả trigger và danh sách, ô tìm kiếm vẫn lọc như cũ', () => {
    const items = [
      { id: 'q1', title: 'Nồng độ C% & C_M cơ bản', question: 'Tính C_M của dung dịch NaCl' },
      { id: 'q2', title: 'Tính số mol sắt (biết M_Fe = 56)', question: '11,2 g Fe' },
    ];
    const onSelect = vi.fn();
    const view = render(
      <SearchableQuestionSelect
        items={items}
        currentIndex={0}
        onSelectIndex={onSelect}
        closedLabel="#13 · Nồng độ C% & C_M cơ bản"
      />,
    );
    const trigger = view.getByTestId('searchable-question-select-trigger');
    expect(trigger.textContent).not.toContain('_');
    const triggerSubs = Array.from(trigger.querySelectorAll('sub')).map((el) => el.textContent);
    expect(triggerSubs).toContain('M');

    fireEvent.click(trigger);
    const menu = view.getByTestId('searchable-question-select-menu');
    expect(menu.textContent).not.toContain('C_M');
    expect(menu.textContent).not.toContain('M_Fe');
    const menuSubs = Array.from(menu.querySelectorAll('sub')).map((el) => el.textContent);
    expect(menuSubs).toContain('M');
    expect(menuSubs).toContain('Fe');

    // Ô tìm kiếm vẫn lọc được như cũ
    const input = view.getByTestId('searchable-question-select-input');
    fireEvent.change(input, { target: { value: 'M_Fe' } });
    const menuButtons = Array.from(menu.querySelectorAll('button')).filter((b) => b.textContent.includes('#2'));
    expect(menuButtons.length).toBe(1);
    fireEvent.click(menuButtons[0]);
    expect(onSelect).toHaveBeenCalledWith(1);
    view.unmount();
  });
});
