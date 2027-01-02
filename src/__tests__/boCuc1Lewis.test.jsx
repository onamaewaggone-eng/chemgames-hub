// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import LewisGame from '../components/games/LewisGame';
import { DATA_LEWIS } from '../data/lewisData';
import { resolveTugOfWarProfile, isIonicCompoundFormula, formatFormulaUnicode } from '../data/lewisPolarityData';
import { TeacherSessionContext } from '../utils/worksheetContext';

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe('Phần 1: Bố cục & chuẩn hóa kiến thức trò Lewis & Electron', () => {
  it('1.1 Bộ 3 nút công thức rút gọn có title & aria-label đầy đủ, nằm cùng hàng Tùy chọn vẽ ở cả KNTT và Sandbox', () => {
    const view = render(
      <LewisGame items={DATA_LEWIS} onScore={() => {}} soundEnabled={false} teacherMode={true} gradeFilter="10" />,
    );
    const fixedRow = view.getByTestId('lewis-fixed-controls-row');
    expect(fixedRow.querySelector('[data-testid="lewis-draw-options-btn"]')).toBeTruthy();
    expect(fixedRow.querySelector('[data-testid="lewis-viewmode-tabs"]')).toBeTruthy();

    const btnE = view.getByTestId('lewis-viewmode-electron');
    const btnL = view.getByTestId('lewis-viewmode-lewis');
    const btnC = view.getByTestId('lewis-viewmode-ctct');
    expect(btnE.textContent).toBe('1. CT electron');
    expect(btnE.getAttribute('title')).toBe('1. Công thức electron');
    expect(btnE.getAttribute('aria-label')).toBe('1. Công thức electron');
    expect(btnL.textContent).toBe('2. CT Lewis');
    expect(btnC.textContent).toBe('3. CTCT');

    // Chuyển sang Sandbox: bộ 3 nút vẫn nằm trong lewis-fixed-controls-row và công thức hiển thị Unicode SO₄²⁻
    fireEvent.click(view.getByTestId('lewis-mode-sandbox'));
    const sbRow = view.getByTestId('lewis-fixed-controls-row');
    expect(sbRow.querySelector('[data-testid="lewis-viewmode-tabs"]')).toBeTruthy();
    expect(view.getByTestId('lewis-sandbox-preset-SO4^2-').textContent).toBe('SO₄²⁻');
  });

  it('1.2 Chất ion không hiện nút và khung Lực kéo co; đang bật Kéo co chuyển sang chất ion thì ẩn, quay lại chất CHT thì hiện lại', () => {
    const h2o = DATA_LEWIS.find((m) => m.formula === 'H₂O');
    const nacl = DATA_LEWIS.find((m) => m.formula === 'NaCl');
    const view = render(
      <LewisGame items={[h2o, nacl]} onScore={() => {}} soundEnabled={false} teacherMode={true} gradeFilter="10" />,
    );

    const sel = view.getByTestId('lewis-mol-select');
    const h2oVal = Array.from(sel.options).find((o) => o.textContent.includes('(H₂O)')).value;
    const naclVal = Array.from(sel.options).find((o) => o.textContent.includes('(NaCl)')).value;

    // Chọn H₂O (CHT): có nút Kéo co, bật lên sẽ thấy khung kéo co
    fireEvent.change(sel, { target: { value: h2oVal } });
    fireEvent.click(view.getByTestId('lewis-tug-toggle-btn'));
    expect(view.getByTestId('lewis-tug-panel')).toBeTruthy();

    // Chuyển sang NaCl (Ion): không hiện nút Kéo co và ẩn khung kéo co
    fireEvent.change(sel, { target: { value: naclVal } });
    expect(view.queryByTestId('lewis-tug-toggle-btn')).toBeNull();
    expect(view.queryByTestId('lewis-tug-panel')).toBeNull();

    // Quay lại H₂O: khung kéo co tự hiện lại vì vẫn đang BẬT
    fireEvent.change(sel, { target: { value: h2oVal } });
    expect(view.getByTestId('lewis-tug-panel')).toBeTruthy();
  });

  it('1.3 Đổi qua lại Bản chất Ion ↔ CTCT Octet quy ước KHÔNG tự điền đáp án và giữ riêng bài vẽ & Hoàn tác của từng chế độ', () => {
    const nacl = DATA_LEWIS.find((m) => m.formula === 'NaCl');
    const view = render(
      <LewisGame items={[nacl]} onScore={() => {}} soundEnabled={false} teacherMode={true} gradeFilter="10" />,
    );

    // Thêm Na và Cl vào bảng ở chế độ Bản chất Ion
    const atomBtns = Array.from(view.container.querySelectorAll('button[draggable="true"]'));
    fireEvent.click(atomBtns.find((b) => b.textContent.startsWith('Na(')));
    fireEvent.click(atomBtns.find((b) => b.textContent.startsWith('Cl(')));
    expect(view.container.querySelectorAll('[data-testid^="lewis-node-"]').length).toBe(2);
    expect(view.container.querySelectorAll('[data-bond-type]').length).toBe(0);

    // Bấm sang "CTCT Octet quy ước": KHÔNG được tự điền đáp án (0 cạnh, 0 feedback)
    fireEvent.click(view.getByTestId('lewis-saltmode-ctct_dative'));
    expect(view.container.querySelectorAll('[data-bond-type]').length).toBe(0);
    expect(view.queryByTestId('lewis-feedback')).toBeNull();

    // Quay lại "Bản chất Ion": còn nguyên 2 nguyên tử Na và Cl và nút Hoàn tác không bị khóa
    fireEvent.click(view.getByTestId('lewis-saltmode-ion'));
    expect(view.container.querySelectorAll('[data-testid^="lewis-node-"]').length).toBe(2);
    const undoBtn = view.getByText('Hoàn tác').closest('button');
    expect(undoBtn.disabled).toBe(false);
  });

  it('1.4 Sandbox: SF₆, PCl₅, XeF₄ KHÔNG phân cực (ΣF = 0); ion đa nguyên tử không xét phân cực; chất ion không dùng kéo co', () => {
    for (const f of ['SF6', 'PCl5', 'XeF4']) {
      const p = resolveTugOfWarProfile(f);
      expect(p.isPolar).toBe(false);
      expect(p.conclusion).toBe('KHÔNG phân cực');
      expect(p.netDir).toBe('zero');
      expect(p.netPullText).toContain('0');
      expect(p.pullDirectionText.toLowerCase()).toContain('đối xứng');
    }

    for (const ion of ['SO4^2-', 'NO2-', 'NH4+', 'H3O+']) {
      const p = resolveTugOfWarProfile(ion);
      expect(p.isPolyatomicIon).toBe(true);
      expect(p.isPolar).toBeNull();
      expect(p.message).toBe('Đây là ion, không xét phân tử phân cực');
      expect(p.conclusion).not.toBe('PHÂN CỰC');
      expect(p.conclusion).not.toBe('KHÔNG phân cực');
    }

    expect(isIonicCompoundFormula('NaCl')).toBe(true);
    expect(isIonicCompoundFormula('MgO')).toBe(true);
    expect(formatFormulaUnicode('SO4^2-')).toBe('SO₄²⁻');

    const unknown = resolveTugOfWarProfile('C4H10O2');
    expect(unknown.isUnsupportedTug).toBe(true);
    expect(unknown.message).toBe('Chưa có hình kéo co cho chất này');
    expect(unknown.isPolar).toBeNull();
  });

  it('1.6 Màn hình học sinh có dòng đề bài không lộ loại liên kết và ẩn thẻ Tổng kết ghi vở trước khi bấm Kiểm tra', () => {
    const nacl = DATA_LEWIS.find((m) => m.formula === 'NaCl');
    const view = render(
      <TeacherSessionContext.Provider value={{ isStudentView: true }}>
        <LewisGame items={[nacl]} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter="10" />
      </TeacherSessionContext.Provider>,
    );

    const prompt = view.getByTestId('lewis-student-prompt');
    expect(prompt.textContent).toContain('NaCl');
    expect(prompt.textContent.toLowerCase()).not.toContain('liên kết ion');
    expect(view.queryByTestId('lewis-notebook-card')).toBeNull();

    // Giáo viên thấy thẻ Tổng kết ghi vở ở trạng thái thu gọn mặc định (không hiện SVG khi chưa mở/chưa hiện đáp án)
    cleanup();
    const tView = render(
      <LewisGame items={[nacl]} onScore={() => {}} soundEnabled={false} teacherMode={true} gradeFilter="10" />,
    );
    expect(tView.getByTestId('lewis-notebook-card')).toBeTruthy();
    expect(tView.queryByTestId('notebook-summary-svg')).toBeNull();
  });
});
