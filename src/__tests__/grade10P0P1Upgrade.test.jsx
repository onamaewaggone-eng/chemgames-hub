// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { GAMES, ALL_DATA } from '../data';
import { REDOX_FOUR_STEP_DATA, verifyRedoxEquationAtomBalance } from '../data/redoxFourStepData';
import {
  TEACHER_MODE_STORAGE_KEY,
  detectAndNormalizeTeacherUrl,
  stripTeacherParamFromUrl,
} from '../utils/teacherModePersist';
import App from '../App';
import LewisGame from '../components/games/LewisGame';
import BalanceGame from '../components/games/BalanceGame';
import RedoxFourStepPanel from '../components/games/RedoxFourStepPanel';
import NomenclatureGame from '../components/games/NomenclatureGame';

const LEWIS_ITEMS = ALL_DATA.filter((it) => it.gameId === 'lewis');
const BALANCE_ITEMS = ALL_DATA.filter((it) => it.gameId === 'balance');
const NOMENCLATURE_ITEMS = ALL_DATA.filter((it) => it.gameId === 'nomenclature');

describe('Nâng cấp Toàn diện Lớp 10 KNTT (P0 + P1) — ChemGames Hub v5.0', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  /* ==================== HẠNG MỤC 1 (P0): CHẾ ĐỘ GV & BỘ LỌC KHỐI ==================== */
  it('Hạng mục 1A: /?teacher=1 và fallback /teacher=1 tự kích hoạt Chế độ GV, lưu localStorage và thoát giữ nguyên URL params khác', async () => {
    window.history.replaceState(null, '', '/teacher=1?grade=10&game=balance');
    expect(detectAndNormalizeTeacherUrl(window)).toBe(true);
    expect(window.location.pathname).toBe('/');
    expect(window.location.search).toContain('teacher=1');
    expect(window.location.search).toContain('grade=10');

    const { getByTestId, queryByTestId } = render(<App />);

    expect(window.localStorage.getItem(TEACHER_MODE_STORAGE_KEY)).toBe('1');
    expect(getByTestId('header-teacher-mode-pill').textContent).toContain('Chế độ Giáo viên');
    const exitBtn = getByTestId('exit-teacher-mode-btn');
    expect(exitBtn.textContent).toContain('Thoát chế độ giáo viên');

    // Bấm "Thoát chế độ giáo viên": xóa localStorage, tắt quyền GV, bỏ teacher=1 khỏi URL nhưng giữ ?grade=10&game=balance
    fireEvent.click(exitBtn);

    await waitFor(() => {
      expect(window.localStorage.getItem(TEACHER_MODE_STORAGE_KEY)).toBeNull();
      expect(queryByTestId('header-teacher-mode-pill')).toBeNull();
      expect(queryByTestId('exit-teacher-mode-btn')).toBeNull();
      expect(window.location.search).not.toContain('teacher=1');
      expect(window.location.search).toContain('grade=10');
      expect(window.location.search).toContain('game=balance');
    });

    // Helper stripTeacherParamFromUrl trực tiếp
    window.history.replaceState(null, '', '/?grade=10&game=lewis&teacher=1&tab=draw');
    const stripped = stripTeacherParamFromUrl(window);
    expect(stripped).not.toContain('teacher=1');
    expect(stripped).toContain('grade=10');
    expect(stripped).toContain('game=lewis');
    expect(stripped).toContain('tab=draw');
  });

  it('Hạng mục 1B: Giữ đúng 16 game gốc và Trang chủ không còn 2 bộ lọc Khối lớp trùng nhau', () => {
    expect(GAMES.length).toBe(16);
    window.history.replaceState(null, '', '/?teacher=1');
    const { container } = render(<App />);
    // Đã xóa card "Khối lớp:" trùng lặp dưới Hero Banner trên Trang chủ
    const mainHtml = container.querySelector('main')?.textContent || '';
    expect(mainHtml).not.toContain('Khối lớp:');
  });

  /* ==================== HẠNG MỤC 2 (P1): HUB 7 CHƯƠNG LỚP 10 KNTT ==================== */
  it('Hạng mục 2: Trang chủ Lớp 10 hiển thị Lộ trình 7 Chương + Chuyên đề [CĐ] + Ôn tập nền tảng và mở thẳng Chương 4', async () => {
    window.history.replaceState(null, '', '/?teacher=1&grade=10');
    const { getByTestId } = render(<App />);

    expect(getByTestId('grade10-kntt-roadmap')).toBeTruthy();
    for (let ch = 1; ch <= 7; ch += 1) {
      expect(getByTestId(`g10-chapter-${ch}`)).toBeTruthy();
    }
    expect(getByTestId('g10-chapter-cd')).toBeTruthy();
    expect(getByTestId('g10-ch3-lewis-btn')).toBeTruthy();
    expect(getByTestId('g10-ch3-hbond-btn')).toBeTruthy();
    expect(getByTestId('grade10-foundation-section')).toBeTruthy();

    // Bấm Chương 4 → mở BalanceGame thẳng vào sub-tab Oxi hóa – Khử (4 bước KNTT)
    fireEvent.click(getByTestId('g10-chapter-4'));
    await waitFor(() => {
      expect(getByTestId('redox-four-step-panel')).toBeTruthy();
    });
  });

  /* ==================== HẠNG MỤC 3 (P0 + P1): ĐẠI TU LEWIS ==================== */
  it('Hạng mục 3: LewisGame có đúng 1 dropdown chọn chất ở TeacherMode, có [ Ion ], CTCT toggle, Ghost Placeholder và Microcopy chuẩn', () => {
    const { container, getByTestId, queryByTestId } = render(
      <LewisGame
        items={LEWIS_ITEMS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={true}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
      />,
    );

    // 1. Chỉ có duy nhất 1 dropdown <select> chọn chất ngay cả khi teacherMode=true
    const selects = container.querySelectorAll('select');
    expect(selects.length).toBe(1);
    expect(getByTestId('lewis-mol-select')).toBeTruthy();
    expect(getByTestId('lewis-compact-teacher-bar')).toBeTruthy();
    expect(getByTestId('lewis-utility-pills-row')).toBeTruthy();

    // 2. Nút "Chất kế tiếp →", Legend màu và Ghost Placeholder trên canvas trống
    expect(getByTestId('lewis-next-mol-btn').textContent).toContain('Chất kế tiếp →');
    expect(getByTestId('lewis-palette-legend')).toBeTruthy();
    expect(getByTestId('lewis-empty-placeholder').textContent).toContain(
      'Bấm hoặc kéo nguyên tử từ cột trái vào đây để bắt đầu lắp phân tử',
    );

    // 3. Tooltip cho e: X/Y và →: N
    expect(getByTestId('lewis-e-counter').getAttribute('title')).toContain('octet');
    expect(getByTestId('lewis-dative-stat').getAttribute('title')).toContain('cho – nhận');

    // 4. Nút "⇄ Xem CTCT tương ứng" chuyển đổi qua lại giữa Lewis và CTCT
    const ctctToggle = getByTestId('lewis-toggle-ctct-btn');
    expect(ctctToggle.textContent).toContain('Xem CTCT tương ứng');
    fireEvent.click(ctctToggle);
    expect(getByTestId('lewis-toggle-ctct-btn').textContent).toContain('Quay lại Lewis');
    fireEvent.click(getByTestId('lewis-toggle-ctct-btn'));
    expect(getByTestId('lewis-toggle-ctct-btn').textContent).toContain('Xem CTCT tương ứng');

    // 5. Công cụ [ Ion ] bọc ngoặc vuông [ ] và gán điện tích
    expect(getByTestId('lewis-ion-tool-group')).toBeTruthy();
    // Thêm 1 nguyên tử Na bằng nút trên palette
    const naBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.includes('Na') && b.textContent?.includes('Ion +1'),
    );
    expect(naBtn).toBeTruthy();
    fireEvent.click(naBtn);
    expect(queryByTestId('lewis-empty-placeholder')).toBeNull();

    // Chọn nguyên tử Na trên canvas rồi bấm [ ] Ngoặc vuông Ion + điện tích +
    const naNode = getByTestId('lewis-node-Na');
    fireEvent.pointerDown(naNode, { button: 0, clientX: 200, clientY: 200 });
    fireEvent.click(getByTestId('lewis-ion-bracket-btn'));
    expect(getByTestId('lewis-ion-bracket-svg')).toBeTruthy();
  });

  /* ==================== HẠNG MỤC 4 (P1): OXI HÓA – KHỬ 4 BƯỚC KNTT ==================== */
  it('Hạng mục 4A: Dữ liệu REDOX_FOUR_STEP_DATA thuần sạch 100%, bảo toàn nguyên tử và bảo toàn electron', () => {
    expect(REDOX_FOUR_STEP_DATA.length).toBeGreaterThanOrEqual(8);
    const serialized = JSON.stringify(REDOX_FOUR_STEP_DATA);
    // Không chứa HEX, LaTeX, +I/-I/-C
    expect(serialized).not.toMatch(/#[0-9a-fA-F]{6}/);
    expect(serialized).not.toMatch(/\\frac|\\text|\\rightarrow|\$/);
    expect(serialized).not.toMatch(/\+I\b|-I\b|−I\b|-C\b|−C\b/);

    REDOX_FOUR_STEP_DATA.forEach((eq) => {
      // Bảo toàn nguyên tử 100%
      const check = verifyRedoxEquationAtomBalance(
        eq,
        eq.step4Coefficients.reactantCoeffs,
        eq.step4Coefficients.productCoeffs,
      );
      expect(check.allBalanced, `PTHH ${eq.id} phải cân bằng nguyên tử`).toBe(true);

      // Bảo toàn electron 100%
      const hr = eq.step3HalfReactions;
      expect(hr.oxidationProcess.electrons * hr.oxMultiplier).toBe(hr.lcmElectrons);
      expect(hr.reductionProcess.electrons * hr.redMultiplier).toBe(hr.lcmElectrons);

      // Số oxi hóa đúng quy ước dấu trước, số sau (0, +2, -1...)
      eq.step1Oxidation.forEach((entry) => {
        expect(entry.fromOx).toMatch(/^([+-][1-7]|0)$/);
        expect(entry.toOx).toMatch(/^([+-][1-7]|0)$/);
      });
    });
  });

  it('Hạng mục 4B: BalanceGame tích hợp sub-tab Oxi hóa – Khử 4 bước và RedoxFourStepPanel chấm đủ 4 bước (chống farm điểm)', () => {
    const onScore = vi.fn();
    const { getByTestId } = render(
      <BalanceGame
        items={BALANCE_ITEMS}
        allAllowedItems={BALANCE_ITEMS}
        onScore={onScore}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
        initialTab="redox4step"
      />,
    );

    expect(getByTestId('balance-subtab-quick')).toBeTruthy();
    expect(getByTestId('balance-subtab-redox4step')).toBeTruthy();
    expect(getByTestId('redox-four-step-panel')).toBeTruthy();

    // Làm đủ 4 bước cho PTHH #1: Zn + 2HCl → ZnCl₂ + H₂
    fireEvent.change(getByTestId('redox4-s1-zn-from'), { target: { value: '0' } });
    fireEvent.change(getByTestId('redox4-s1-zn-to'), { target: { value: '+2' } });
    fireEvent.change(getByTestId('redox4-s1-h-from'), { target: { value: '+1' } });
    fireEvent.change(getByTestId('redox4-s1-h-to'), { target: { value: '0' } });
    fireEvent.click(getByTestId('redox4-check-step1'));
    expect(getByTestId('redox4-step-1').textContent).toContain('Đã đạt');

    fireEvent.click(getByTestId('redox4-s2-reductant-Zn'));
    fireEvent.click(getByTestId('redox4-s2-oxidant-HCl'));
    fireEvent.click(getByTestId('redox4-check-step2'));
    expect(getByTestId('redox4-step-2').textContent).toContain('Đã đạt');

    fireEvent.change(getByTestId('redox4-s3-ox-e'), { target: { value: '2' } });
    fireEvent.change(getByTestId('redox4-s3-red-e'), { target: { value: '2' } });
    fireEvent.change(getByTestId('redox4-s3-ox-mult'), { target: { value: '1' } });
    fireEvent.change(getByTestId('redox4-s3-red-mult'), { target: { value: '1' } });
    fireEvent.click(getByTestId('redox4-check-step3'));
    expect(getByTestId('redox4-step-3').textContent).toContain('Đã đạt');

    fireEvent.change(getByTestId('redox4-s4-r-0'), { target: { value: '1' } });
    fireEvent.change(getByTestId('redox4-s4-r-1'), { target: { value: '2' } });
    fireEvent.change(getByTestId('redox4-s4-p-0'), { target: { value: '1' } });
    fireEvent.change(getByTestId('redox4-s4-p-1'), { target: { value: '1' } });
    fireEvent.click(getByTestId('redox4-check-step4'));
    expect(getByTestId('redox4-step4-feedback').textContent).toContain('Zn + 2HCl → ZnCl₂ + H₂');
    expect(onScore).toHaveBeenCalledTimes(1);

    // Bấm kiểm tra lại không được cộng điểm lần 2 (chống farm điểm)
    fireEvent.click(getByTestId('redox4-check-step4'));
    expect(onScore).toHaveBeenCalledTimes(1);
  });

  /* ==================== ĐỢT VÁ 6 LỖI & KÉO THẢ BỌC CỤM ION (ionGroups) ==================== */
  it('Kéo bọc cụm Ion ([ ] Kéo bọc cụm): kéo khung gom cụm đa nguyên tử, tự trả về Chọn, gắn 3– ngoài ngoặc ] & kéo ngoặc dịch cả cụm', () => {
    const { container, getByTestId, queryByTestId } = render(
      <LewisGame
        items={LEWIS_ITEMS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
      />,
    );

    const groupBtn = getByTestId('lewis-ion-group-bracket-btn');
    expect(groupBtn.textContent).toContain('Kéo bọc cụm');
    expect(groupBtn.className).toContain('whitespace-nowrap');

    // Thêm 2 nguyên tử P và O vào bảng vẽ (mặc định đặt quanh tâm ~220..360)
    const pBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.includes('P') && b.textContent?.includes('(5e)'),
    );
    const oBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.includes('O') && b.textContent?.includes('(6e)'),
    );
    expect(pBtn && oBtn).toBeTruthy();
    fireEvent.click(pBtn);
    fireEvent.click(oBtn);

    // Gắn thử 1 điện tích lẻ lên nguyên tử P trước khi bọc cụm để kiểm tra tự dọn điện tích trùng
    const pNode = getByTestId('lewis-node-P');
    fireEvent.pointerDown(pNode, { button: 0, clientX: 200, clientY: 200 });
    fireEvent.click(getByTestId('lewis-ion-charge-+1'));
    expect(getByTestId('lewis-selected-atom-bar')).toBeTruthy();
    // Thanh thao tác nguyên tử nằm NGOÀI <svg> (không đè lên cụm Zoom bên trong canvas)
    expect(getByTestId('lewis-canvas').contains(getByTestId('lewis-selected-atom-bar'))).toBe(false);

    // Bấm [ ] Kéo bọc cụm → bật chế độ kéo khung + hiện gợi ý
    fireEvent.click(groupBtn);
    expect(getByTestId('lewis-ion-group-marquee-hint').textContent).toContain('Kéo khung bao quanh cụm nguyên tử');

    // Kéo khung bao trùm toàn bộ vùng bảng vẽ (0,0 -> 620,435) trên canvas container
    const canvasBox = getByTestId('lewis-canvas').parentElement;
    fireEvent.pointerDown(canvasBox, { button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(canvasBox, { clientX: 620, clientY: 435 });
    expect(getByTestId('lewis-ion-marquee-rect')).toBeTruthy();
    fireEvent.pointerUp(canvasBox);

    // Sau khi thả chuột: tạo ionGroup, ẩn gợi ý (tự trả về tool Chọn) và nút 3– sẵn sàng gắn ngay
    expect(queryByTestId('lewis-ion-group-marquee-hint')).toBeNull();
    expect(getByTestId('lewis-ion-group-svg')).toBeTruthy();

    // Bấm nút 3– → hiển thị 3– dạng chữ cỡ lớn (fontSize >= 18) ngoài ngoặc ], KHÔNG còn chấm tròn đen nhỏ hay điện tích lẻ trên P
    fireEvent.click(getByTestId('lewis-ion-charge--3'));
    const grpChargeEl = getByTestId('lewis-ion-group-charge');
    expect(grpChargeEl.tagName.toLowerCase()).toBe('text');
    expect(Number(grpChargeEl.getAttribute('font-size'))).toBeGreaterThanOrEqual(18);
    expect(grpChargeEl.textContent).toBe('3–');
    expect(grpChargeEl.querySelector('circle')).toBeNull();
    expect(queryByTestId('lewis-charge-badge')).toBeNull();

    // Kéo trực tiếp nét ngoặc [ bên trái để di chuyển đồng thời cả cụm ion
    const leftHandle = getByTestId('lewis-ion-group-handle-left');
    const beforeD = leftHandle.getAttribute('d');
    fireEvent.pointerDown(leftHandle, { button: 0, clientX: 100, clientY: 100 });
    fireEvent.pointerMove(canvasBox, { clientX: 160, clientY: 140 });
    fireEvent.pointerUp(canvasBox);
    expect(getByTestId('lewis-ion-group-handle-left').getAttribute('d')).not.toBe(beforeD);
  });

  it('Vá 6 lỗi UI: 3D pill không lặp (NaCl) / không rơi H₂O cho Na₂S, 9 nhãn Redox duy nhất + HUD 9 bài, ẩn nút thoát GV khi tắt, Danh pháp bỏ Game 5', async () => {
    // 1. Kiểm tra 3D pill trên NaCl và Na₂S + Palette Legend đủ 15 màu
    const { getByTestId, unmount } = render(
      <LewisGame
        items={LEWIS_ITEMS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
      />,
    );
    const select = getByTestId('lewis-mol-select');
    const options = Array.from(select.options);
    const naclOpt = options.find((o) => o.textContent?.includes('(NaCl)'));
    const na2sOpt = options.find((o) => o.textContent?.includes('(Na₂S)'));
    expect(naclOpt).toBeTruthy();
    expect(na2sOpt).toBeTruthy();

    fireEvent.change(select, { target: { value: naclOpt.value } });
    const naclPill = getByTestId('lewis-3d-pill-title').textContent;
    expect(naclPill).not.toContain('(NaCl) (NaCl)');

    fireEvent.change(select, { target: { value: na2sOpt.value } });
    const na2sPill = getByTestId('lewis-3d-pill-title').textContent;
    expect(na2sPill).toContain('Mạng tinh thể Ion (NaCl)');
    expect(na2sPill).not.toContain('Phân tử Nước');
    expect(na2sPill).not.toContain('(Na₂S)');
    expect(getByTestId('lewis-palette-legend').querySelectorAll('span.rounded-full').length).toBe(15);
    unmount();

    // 2. 9 nhãn pill Redox duy nhất (#3 Cu + HNO₃(đ) vs #4 Cu + HNO₃(l)), HUD đồng bộ 9 bài & Bước 2 tự xóa lỗi khi đổi lựa chọn
    const labels = REDOX_FOUR_STEP_DATA.map((eq) => eq.shortPillLabel);
    expect(new Set(labels).size).toBe(REDOX_FOUR_STEP_DATA.length);
    expect(labels[2]).toBe('Cu + HNO₃(đ)');
    expect(labels[3]).toBe('Cu + HNO₃(l)');

    const bal = render(
      <BalanceGame
        items={BALANCE_ITEMS}
        allAllowedItems={BALANCE_ITEMS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
        initialTab="redox4step"
      />,
    );
    expect(bal.container.textContent).toContain('Bài 1 / 9 · 4 bước KNTT');
    expect(bal.getByTestId('balance-redox-next-btn').textContent).toContain('Bài tiếp →');
    // Đồng bộ 2 chiều HUD ↔ Panel khi bấm "Bài tiếp →" trên HUD và khi chọn pill #4 Cu + HNO₃(l)
    fireEvent.click(bal.getByTestId('balance-redox-next-btn'));
    expect(bal.container.textContent).toContain('Bài 2 / 9 · 4 bước KNTT');
    expect(bal.getByTestId('redox-four-step-panel').textContent).toContain('2/9.');
    fireEvent.click(bal.getByTestId('redox4-eq-pill-3'));
    expect(bal.container.textContent).toContain('Bài 4 / 9 · 4 bước KNTT');
    expect(bal.getByTestId('redox-four-step-panel').textContent).toContain('4/9.');
    fireEvent.click(bal.getByTestId('redox4-eq-pill-0'));
    expect(bal.container.textContent).toContain('Bài 1 / 9 · 4 bước KNTT');
    // Bấm kiểm tra Bước 2 khi chưa chọn → hiện lỗi đỏ; bấm chọn Zn → tự xóa lỗi
    fireEvent.click(bal.getByTestId('redox4-check-step2'));
    expect(bal.getByTestId('redox4-step-2').textContent).toContain('Hãy chọn cả Chất khử và Chất oxi hóa');
    fireEvent.click(bal.getByTestId('redox4-s2-reductant-Zn'));
    expect(bal.getByTestId('redox4-step-2').textContent).not.toContain('Hãy chọn cả Chất khử và Chất oxi hóa');
    bal.unmount();

    // 3. Nút "Thoát chế độ giáo viên" chỉ hiện khi effectiveTeacherMode === true (tắt Chế độ GV trong menu thì ẩn)
    window.history.replaceState(null, '', '/?teacher=1');
    const app = render(<App />);
    expect(app.getByTestId('exit-teacher-mode-btn')).toBeTruthy();
    fireEvent.click(app.getByTestId('header-teacher-menu-btn'));
    fireEvent.click(app.getByTestId('toggle-teacher-mode-btn'));
    await waitFor(() => {
      expect(app.queryByTestId('exit-teacher-mode-btn')).toBeNull();
      expect(app.queryByTestId('header-teacher-mode-pill')).toBeNull();
    });
    app.unmount();

    // 4. Màn hình Danh pháp hóa học không còn tiền tố "Game 5 –"
    const nom = render(
      <NomenclatureGame
        items={NOMENCLATURE_ITEMS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
        onResetFilter={vi.fn()}
      />,
    );
    const heading = nom.container.querySelector('h2')?.textContent || '';
    expect(heading).toBe('Danh pháp hóa học');
    expect(nom.container.textContent).not.toContain('Game 5 –');
    nom.unmount();
  });

  it('Hiện đáp án trên NH₄⁺ tự động bọc [ NH₄ ]+ cỡ lớn chuẩn SGK & bấm mở Mô phỏng 3D tinh thể trên NaCl hiện ngay khung 3D thực tế', () => {
    const { getByTestId, queryByTestId } = render(
      <LewisGame
        items={LEWIS_ITEMS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={true}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
      />,
    );

    const select = getByTestId('lewis-mol-select');
    const options = Array.from(select.options);

    // 1. Chọn NH₄⁺ rồi bấm "Hiện đáp án" → tự động tạo ionGroup bọc trọn cụm với dấu + cỡ lớn (>= 18)
    const nh4Opt = options.find((o) => o.textContent?.includes('(NH₄⁺)'));
    expect(nh4Opt).toBeTruthy();
    fireEvent.change(select, { target: { value: nh4Opt.value } });
    fireEvent.click(getByTestId('lewis-solve-btn'));

    expect(getByTestId('lewis-ion-group-svg')).toBeTruthy();
    const nh4Charge = getByTestId('lewis-ion-group-charge');
    expect(nh4Charge.tagName.toLowerCase()).toBe('text');
    expect(Number(nh4Charge.getAttribute('font-size'))).toBeGreaterThanOrEqual(18);
    expect(nh4Charge.textContent).toBe('+');
    expect(queryByTestId('lewis-charge-badge')).toBeNull();

    // 2. Chọn NaCl rồi bấm mở Mô phỏng 3D tinh thể → render thực tế khung 3D + <canvas>, không rỗng
    const naclOpt = options.find((o) => o.textContent?.includes('(NaCl)'));
    expect(naclOpt).toBeTruthy();
    fireEvent.change(select, { target: { value: naclOpt.value } });

    expect(queryByTestId('lewis-3d-inline-body')).toBeNull();
    fireEvent.click(getByTestId('lewis-3d-crystal-toggle'));
    expect(getByTestId('lewis-3d-inline-body')).toBeTruthy();
    expect(getByTestId('chem3d-viewer-panel')).toBeTruthy();
    expect(getByTestId('chem3d-stage-canvas')).toBeTruthy();

    // Bấm Thu gọn → đóng gọn về pill 1 dòng
    fireEvent.click(getByTestId('lewis-3d-crystal-toggle'));
    expect(queryByTestId('lewis-3d-inline-body')).toBeNull();
  });


});
