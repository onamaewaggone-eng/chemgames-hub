// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import LewisGame, {
  normalizeIonChargeInput,
  evaluateIonBracketGroup,
  validateBondQuota,
} from '../components/games/LewisGame';
import { DATA_LEWIS } from '../data/lewisData';

afterEach(() => {
  cleanup();
});

describe('LewisGame — Mở khóa thêm e⁻ trong chế độ Ion & Tự động kiểm tra khung [ ]', () => {
  it('Chuẩn hóa linh hoạt đầu vào điện tích nhập tay (normalizeIonChargeInput)', () => {
    expect(normalizeIonChargeInput('2-')).toEqual({ ok: true, q: -2, canonical: '-2' });
    expect(normalizeIonChargeInput('2−')).toEqual({ ok: true, q: -2, canonical: '-2' });
    expect(normalizeIonChargeInput('-2')).toEqual({ ok: true, q: -2, canonical: '-2' });
    expect(normalizeIonChargeInput('−2')).toEqual({ ok: true, q: -2, canonical: '-2' });
    expect(normalizeIonChargeInput('-')).toEqual({ ok: true, q: -1, canonical: '-1' });
    expect(normalizeIonChargeInput('1-')).toEqual({ ok: true, q: -1, canonical: '-1' });
    expect(normalizeIonChargeInput('+')).toEqual({ ok: true, q: 1, canonical: '+1' });
    expect(normalizeIonChargeInput('1+')).toEqual({ ok: true, q: 1, canonical: '+1' });
    expect(normalizeIonChargeInput('2+')).toEqual({ ok: true, q: 2, canonical: '+2' });
    expect(normalizeIonChargeInput('+2')).toEqual({ ok: true, q: 2, canonical: '+2' });
    expect(normalizeIonChargeInput('0')).toEqual({ ok: true, q: 0, canonical: '' });
    expect(normalizeIonChargeInput('')).toEqual({ ok: true, q: 0, canonical: '' });
    expect(normalizeIonChargeInput('abc').ok).toBe(false);
  });

  it('Tự động kiểm tra đúng tổng e⁻, Octet & FC cho bộ ion âm/dương chuẩn, sai điện tích & kéo khung thiếu nguyên tử', () => {
    // 1. SO₃²⁻ chuẩn Octet (2 đơn S–O + 1 cho–nhận S→O): 26 e⁻, FC(S)=+1, FC(3O)=-1, ΣFC=-2
    const so3Nodes = [
      { id: 's', el: 'S', loneE: 2 },
      { id: 'o1', el: 'O', loneE: 6 },
      { id: 'o2', el: 'O', loneE: 6 },
      { id: 'o3', el: 'O', loneE: 6 },
    ];
    const so3Edges = [
      { id: 'e1', from: 's', to: 'o1', type: 'single' },
      { id: 'e2', from: 's', to: 'o2', type: 'single' },
      { id: 'e3', from: 's', to: 'o3', type: 'dative' },
    ];
    const so3Ok = evaluateIonBracketGroup({
      atomIds: ['s', 'o1', 'o2', 'o3'],
      charge: '-2',
      nodes: so3Nodes,
      edges: so3Edges,
    });
    expect(so3Ok.ok).toBe(true);
    expect(so3Ok.eRequired).toBe(26);
    expect(so3Ok.eDrawn).toBe(26);
    expect(so3Ok.fcSum).toBe(-2);
    expect(so3Ok.atomChecks.find((a) => a.id === 's').fc).toBe(1);
    expect(so3Ok.atomChecks.filter((a) => a.el === 'O').every((a) => a.fc === -1)).toBe(true);

    // 2. SO₃²⁻ trung gian (mới 24/26 e⁻, 2 O chỉ có 5e tự do) → cảnh báo thiếu 2 e⁻ & 2 nguyên tử O chưa đủ octet
    const so3Mid = evaluateIonBracketGroup({
      atomIds: ['s', 'o1', 'o2', 'o3'],
      charge: '-2',
      nodes: [
        { id: 's', el: 'S', loneE: 2 },
        { id: 'o1', el: 'O', loneE: 5 },
        { id: 'o2', el: 'O', loneE: 5 },
        { id: 'o3', el: 'O', loneE: 6 },
      ],
      edges: so3Edges,
    });
    expect(so3Mid.ok).toBe(false);
    expect(so3Mid.eDrawn).toBe(24);
    expect(so3Mid.eRequired).toBe(26);
    expect(so3Mid.electronMessage).toContain('Thiếu 2 e⁻');
    expect(so3Mid.incompleteAtoms.length).toBe(2);

    // 3. Sai điện tích: vẽ đủ 26 e⁻ cho SO₃²⁻ nhưng chọn − hoặc 0 → báo thừa e⁻
    const so3WrongMinus1 = evaluateIonBracketGroup({
      atomIds: ['s', 'o1', 'o2', 'o3'],
      charge: '-1',
      nodes: so3Nodes,
      edges: so3Edges,
    });
    expect(so3WrongMinus1.ok).toBe(false);
    expect(so3WrongMinus1.electronMessage).toContain('Thừa 1 e⁻');
    const so3WrongZero = evaluateIonBracketGroup({
      atomIds: ['s', 'o1', 'o2', 'o3'],
      charge: '0',
      nodes: so3Nodes,
      edges: so3Edges,
    });
    expect(so3WrongZero.ok).toBe(false);
    expect(so3WrongZero.electronMessage).toContain('Thừa 2 e⁻');

    // 4. Kéo khung thiếu nguyên tử (bỏ sót o3 → chỉ còn SO₂ trong khung 2−) → tính lại eRequired = 20
    const so3MissingO = evaluateIonBracketGroup({
      atomIds: ['s', 'o1', 'o2'],
      charge: '-2',
      nodes: so3Nodes,
      edges: so3Edges,
    });
    expect(so3MissingO.ok).toBe(false);
    expect(so3MissingO.eRequired).toBe(20);
    expect(so3MissingO.eDrawn).toBe(18);

    // 5. Octet mở rộng SO₃²⁻ (1 đôi S=O + 2 đơn S–O): cơ bản báo vượt octet, nâng cao chấp nhận & FC(S)=0
    const so3ExpNodes = [
      { id: 's', el: 'S', loneE: 2 },
      { id: 'o1', el: 'O', loneE: 6 },
      { id: 'o2', el: 'O', loneE: 6 },
      { id: 'o3', el: 'O', loneE: 4 },
    ];
    const so3ExpEdges = [
      { id: 'e1', from: 's', to: 'o1', type: 'single' },
      { id: 'e2', from: 's', to: 'o2', type: 'single' },
      { id: 'e3', from: 's', to: 'o3', type: 'double' },
    ];
    expect(
      evaluateIonBracketGroup({
        atomIds: ['s', 'o1', 'o2', 'o3'],
        charge: '-2',
        nodes: so3ExpNodes,
        edges: so3ExpEdges,
        allowExpandedOctet: false,
      }).ok,
    ).toBe(false);
    const so3ExpOk = evaluateIonBracketGroup({
      atomIds: ['s', 'o1', 'o2', 'o3'],
      charge: '-2',
      nodes: so3ExpNodes,
      edges: so3ExpEdges,
      allowExpandedOctet: true,
    });
    expect(so3ExpOk.ok).toBe(true);
    expect(so3ExpOk.atomChecks.find((a) => a.id === 's').fc).toBe(0);
    expect(so3ExpOk.fcSum).toBe(-2);

    // 6. Các ion âm & dương chuẩn khác: CO₃²⁻ (24), NO₃⁻ (24), SO₄²⁻ (32), OH⁻ (8), NH₄⁺ (8), H₃O⁺ (8)
    const co3 = evaluateIonBracketGroup({
      atomIds: ['c', 'o1', 'o2', 'o3'],
      charge: '-2',
      nodes: [
        { id: 'c', el: 'C', loneE: 0 },
        { id: 'o1', el: 'O', loneE: 4 },
        { id: 'o2', el: 'O', loneE: 6 },
        { id: 'o3', el: 'O', loneE: 6 },
      ],
      edges: [
        { id: 'e1', from: 'c', to: 'o1', type: 'double' },
        { id: 'e2', from: 'c', to: 'o2', type: 'single' },
        { id: 'e3', from: 'c', to: 'o3', type: 'single' },
      ],
    });
    expect(co3.ok).toBe(true);
    expect(co3.eRequired).toBe(24);

    const no3 = evaluateIonBracketGroup({
      atomIds: ['n', 'o1', 'o2', 'o3'],
      charge: '-1',
      nodes: [
        { id: 'n', el: 'N', loneE: 0 },
        { id: 'o1', el: 'O', loneE: 4 },
        { id: 'o2', el: 'O', loneE: 6 },
        { id: 'o3', el: 'O', loneE: 6 },
      ],
      edges: [
        { id: 'e1', from: 'n', to: 'o1', type: 'double' },
        { id: 'e2', from: 'n', to: 'o2', type: 'single' },
        { id: 'e3', from: 'n', to: 'o3', type: 'dative' },
      ],
    });
    expect(no3.ok).toBe(true);
    expect(no3.eRequired).toBe(24);

    const so4 = evaluateIonBracketGroup({
      atomIds: ['s', 'o1', 'o2', 'o3', 'o4'],
      charge: '-2',
      nodes: [
        { id: 's', el: 'S', loneE: 0 },
        { id: 'o1', el: 'O', loneE: 6 },
        { id: 'o2', el: 'O', loneE: 6 },
        { id: 'o3', el: 'O', loneE: 6 },
        { id: 'o4', el: 'O', loneE: 6 },
      ],
      edges: [
        { id: 'e1', from: 's', to: 'o1', type: 'single' },
        { id: 'e2', from: 's', to: 'o2', type: 'single' },
        { id: 'e3', from: 's', to: 'o3', type: 'dative' },
        { id: 'e4', from: 's', to: 'o4', type: 'dative' },
      ],
    });
    expect(so4.ok).toBe(true);
    expect(so4.eRequired).toBe(32);

    const oh = evaluateIonBracketGroup({
      atomIds: ['o', 'h'],
      charge: '-1',
      nodes: [
        { id: 'o', el: 'O', loneE: 6 },
        { id: 'h', el: 'H', loneE: 0 },
      ],
      edges: [{ id: 'e1', from: 'o', to: 'h', type: 'single' }],
    });
    expect(oh.ok).toBe(true);
    expect(oh.eRequired).toBe(8);

    const nh4 = evaluateIonBracketGroup({
      atomIds: ['n', 'h1', 'h2', 'h3', 'h4'],
      charge: '+1',
      nodes: [
        { id: 'n', el: 'N', loneE: 0 },
        { id: 'h1', el: 'H', loneE: 0 },
        { id: 'h2', el: 'H', loneE: 0 },
        { id: 'h3', el: 'H', loneE: 0 },
        { id: 'h4', el: 'H', loneE: 0 },
      ],
      edges: [
        { id: 'e1', from: 'n', to: 'h1', type: 'single' },
        { id: 'e2', from: 'n', to: 'h2', type: 'single' },
        { id: 'e3', from: 'n', to: 'h3', type: 'single' },
        { id: 'e4', from: 'n', to: 'h4', type: 'dative' },
      ],
    });
    expect(nh4.ok).toBe(true);
    expect(nh4.eRequired).toBe(8);

    const h3o = evaluateIonBracketGroup({
      atomIds: ['o', 'h1', 'h2', 'h3'],
      charge: '+1',
      nodes: [
        { id: 'o', el: 'O', loneE: 2 },
        { id: 'h1', el: 'H', loneE: 0 },
        { id: 'h2', el: 'H', loneE: 0 },
        { id: 'h3', el: 'H', loneE: 0 },
      ],
      edges: [
        { id: 'e1', from: 'o', to: 'h1', type: 'single' },
        { id: 'e2', from: 'o', to: 'h2', type: 'single' },
        { id: 'e3', from: 'o', to: 'h3', type: 'dative' },
      ],
    });
    expect(h3o.ok).toBe(true);
    expect(h3o.eRequired).toBe(8);
  });

  it('Luồng tương tác thực tế (Ưu tiên 1 + Phần 2): H₂SO₃ (chế độ GV Auto e) → bỏ 2 H → bọc [ ] 2− → mở khóa • 1e lẻ → thêm 2 e⁻ vào 2 O → đủ 26/26 e⁻, hết nhãn 1, Hoàn tác & Kiểm tra hợp lệ', () => {
    const { container, getByTestId, getAllByTestId, getByText } = render(
      <LewisGame
        items={DATA_LEWIS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={true}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
      />,
    );

    // 1. Chọn H₂SO₃ và bấm "Hiện đáp án" (teacherMode = true → Auto e tự do đang BẬT!)
    const select = getByTestId('lewis-mol-select');
    const h2so3Opt = Array.from(select.options).find((o) => o.textContent?.includes('H₂SO₃'));
    expect(h2so3Opt).toBeTruthy();
    fireEvent.change(select, { target: { value: h2so3Opt.value } });
    fireEvent.click(getByTestId('lewis-solve-btn'));

    // 2. Xóa 2 nguyên tử H để chuyển sang cụm SO₃ (còn 24 e⁻ và 2 nhãn xanh '1' trên 2 O)
    for (let i = 0; i < 2; i++) {
      const hNodes = getAllByTestId('lewis-node-H');
      fireEvent.pointerDown(hNodes[0], { button: 0, clientX: 100, clientY: 100 });
      fireEvent.click(getByText(/Xóa chọn/));
    }
    expect(container.querySelectorAll('[data-testid="lewis-node-H"]').length).toBe(0);
    expect(getAllByTestId('lewis-node-O').length).toBe(3);

    // 3. Bấm [ ] Kéo bọc cụm và kéo khung bao trọn SO₃ → tự tạo ionGroup, gán điện tích 2−
    fireEvent.click(getByTestId('lewis-ion-group-bracket-btn'));
    const canvasBox = getByTestId('lewis-canvas-workspace').firstElementChild;
    canvasBox.getBoundingClientRect = () => ({
      left: 0,
      top: 0,
      width: 620,
      height: 435,
      right: 620,
      bottom: 435,
    });
    fireEvent.pointerDown(canvasBox, { button: 0, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(canvasBox, { clientX: 600, clientY: 420 });
    fireEvent.pointerUp(canvasBox, { clientX: 600, clientY: 420 });

    expect(getByTestId('lewis-ion-group-svg')).toBeTruthy();
    fireEvent.click(getByTestId('lewis-ion-charge--2'));

    // Lúc này banner mềm tự động cảnh báo Thiếu 2 e⁻ (24/26 e⁻) và còn 2 nhãn '1'
    expect(getByTestId('lewis-ion-validation-banner').textContent).toContain('Thiếu 2 e⁻');
    expect(getByTestId('lewis-ion-validation-banner').textContent).toContain('24/26 e⁻');
    const quotaTextsBefore = getAllByTestId('lewis-quota-pill').map((el) => el.querySelector('text')?.textContent);
    expect(quotaTextsBefore.filter((t) => t === '1').length).toBe(2);

    // 4. ƯU TIÊN SỐ 1: Nút • 1e lẻ và •• 1 cặp e PHẢI được mở khóa dù Auto e đang BẬT!
    const e1Btn = getByTestId('lewis-tool-e1');
    const e2Btn = getByTestId('lewis-tool-e2');
    expect(e1Btn.className).not.toContain('cursor-not-allowed');
    expect(e2Btn.className).not.toContain('cursor-not-allowed');

    // Placeholder gọn trên ô nhập điện tích (không bị cắt chữ)
    expect(getByTestId('lewis-manual-charge-input').getAttribute('placeholder')).toBe('vd: 2−, +1');

    fireEvent.click(e1Btn);
    // Khi bật • 1e lẻ, hạ nền active đậm của nút [ ] Kéo bọc cụm để không có cảm giác 2 công cụ cùng active
    expect(getByTestId('lewis-ion-group-bracket-btn').className).not.toContain('bg-[#1B263B]');

    // Tìm 2 nguyên tử O đang mang nhãn '1' rồi click thêm 1e lẻ vào từng O
    const oNodes = getAllByTestId('lewis-node-O');
    const deficitONodes = oNodes.filter(
      (g) => g.querySelector('[data-testid="lewis-quota-pill"] text')?.textContent === '1',
    );
    expect(deficitONodes.length).toBe(2);
    fireEvent.pointerDown(deficitONodes[0], { button: 0, clientX: 200, clientY: 200 });
    fireEvent.pointerDown(deficitONodes[1], { button: 0, clientX: 300, clientY: 200 });

    // 5. Xác nhận: đủ 26/26 e⁻, 2 chấm e⁻ nhận thêm tô xanh dương (#2563EB), 0 nhãn '1' (tất cả là ✓), banner chuyển xanh hợp lệ
    expect(getByTestId('lewis-e-counter').textContent).toContain('e: 26/26');
    const quotaTextsAfter = getAllByTestId('lewis-quota-pill').map((el) => el.querySelector('text')?.textContent);
    expect(quotaTextsAfter.filter((t) => t === '1').length).toBe(0);
    expect(quotaTextsAfter.every((t) => t === '✓')).toBe(true);
    const blueAddedDots = container.querySelectorAll('[data-testid="lewis-lone-dot"][data-ion-added="true"]');
    expect(blueAddedDots.length).toBe(2);
    expect(getByTestId('lewis-ion-val-ok').textContent).toContain('26/26 e⁻');
    // Đồng nhất dấu trừ Unicode '−' trên banner: "ΣFC = −2 = q (2−)"
    expect(getByTestId('lewis-ion-val-ok').textContent).toContain('ΣFC = −2 = q (2−)');
    // Màu viền khung ngoặc [ ] đổi ngay sang xanh lá #059669 kể cả khi khung đang được chọn
    const bracketPaths = getByTestId('lewis-ion-group-svg').querySelectorAll('path[stroke="#059669"]');
    expect(bracketPaths.length).toBe(2);

    // 6. Bấm Kiểm tra → hợp lệ cho [SO₃]²⁻
    fireEvent.click(getByTestId('lewis-check-btn'));
    expect(getByTestId('lewis-feedback').textContent).toContain('Hợp lệ cho ion [SO₃]²⁻');

    // 7. Bấm Hoàn tác 2 nhịp → lùi đồng bộ 26/26 → 25/26 → 24/26, chấm xanh 2 → 1 → 0, nhãn '1' 0 → 1 → 2, vẫn giữ khung [ ]
    fireEvent.click(getByText('Hoàn tác'));
    expect(getByTestId('lewis-e-counter').textContent).toContain('e: 25/26');
    expect(container.querySelectorAll('[data-testid="lewis-lone-dot"][data-ion-added="true"]').length).toBe(1);
    expect(getByTestId('lewis-ion-group-svg')).toBeTruthy();

    fireEvent.click(getByText('Hoàn tác'));
    expect(getByTestId('lewis-e-counter').textContent).toContain('e: 24/26');
    expect(container.querySelectorAll('[data-testid="lewis-lone-dot"][data-ion-added="true"]').length).toBe(0);
    const quotaTextsUndo2 = getAllByTestId('lewis-quota-pill').map((el) => el.querySelector('text')?.textContent);
    expect(quotaTextsUndo2.filter((t) => t === '1').length).toBe(2);
    expect(getByTestId('lewis-ion-validation-banner').textContent).toContain('24/26 e⁻');
    expect(getByTestId('lewis-ion-group-svg')).toBeTruthy();
  });

  it('Case biên Phần 2: Octet mở rộng trên SO₃²⁻ (S=O + 2 S–O, thêm 1 cặp e⁻ lên S đạt 10 e⁻) & Đa khung ion [Na]⁺ [OH]⁻', () => {
    // 1. validateBondQuota với allowExpandedOctet = true cho phép S nối 1 đôi S=O + 2 đơn S–O (tổng 4 bậc LK)
    const sNode = { id: 's', el: 'S', loneE: 0, charge: '' };
    const o1 = { id: 'o1', el: 'O', loneE: 6, charge: '' };
    const o2 = { id: 'o2', el: 'O', loneE: 6, charge: '' };
    const o3 = { id: 'o3', el: 'O', loneE: 4, charge: '' };
    const twoSingles = [
      { id: 'e1', from: 's', to: 'o1', type: 'single' },
      { id: 'e2', from: 's', to: 'o2', type: 'single' },
    ];
    expect(validateBondQuota(sNode, o3, 'double', twoSingles, false, [sNode, o1, o2, o3], false).ok).toBe(false);
    expect(validateBondQuota(sNode, o3, 'double', twoSingles, false, [sNode, o1, o2, o3], true).ok).toBe(true);

    // 2. Đa khung ion trên cùng bảng vẽ: dựng [Na]⁺ và [OH]⁻ (trên đề H₂O), banner hiện 2 khung độc lập & nút Kiểm tra chấm hợp lệ cả 2
    const { container, getByTestId, getAllByTestId, getByText } = render(
      <LewisGame
        items={DATA_LEWIS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
      />,
    );

    // Chọn bài H₂O làm nền trống, thêm Na, O, H
    const select = getByTestId('lewis-mol-select');
    const h2oOpt = Array.from(select.options).find((o) => o.textContent?.includes('(H₂O)'));
    fireEvent.change(select, { target: { value: h2oOpt.value } });

    const addAtomBtn = (sym) => {
      const btn = Array.from(container.querySelectorAll('button')).find(
        (b) => b.querySelector('span.font-bold')?.textContent === sym,
      );
      expect(btn).toBeTruthy();
      fireEvent.click(btn);
    };
    addAtomBtn('Na');
    addAtomBtn('O');
    addAtomBtn('H');

    // Nối liên kết đơn O–H
    fireEvent.click(getByTestId('lewis-tool-single'));
    fireEvent.pointerDown(getByTestId('lewis-node-O'), { button: 0, clientX: 250, clientY: 200 });
    fireEvent.pointerDown(getByTestId('lewis-node-H'), { button: 0, clientX: 300, clientY: 200 });

    // Bọc [ ] Bọc 1 NT cho Na và gán điện tích +
    fireEvent.click(getByTestId('lewis-ion-bracket-btn'));
    fireEvent.pointerDown(getByTestId('lewis-node-Na'), { button: 0, clientX: 150, clientY: 200 });
    fireEvent.click(getByTestId('lewis-ion-charge-+1'));

    // Chọn O và H (Shift+Click) rồi bấm [ ] Kéo bọc cụm và gán điện tích −
    fireEvent.click(getByText('Chọn'));
    fireEvent.pointerDown(getByTestId('lewis-node-O'), { button: 0, clientX: 250, clientY: 200 });
    fireEvent.pointerDown(getByTestId('lewis-node-H'), { button: 0, shiftKey: true, clientX: 300, clientY: 200 });
    fireEvent.click(getByTestId('lewis-ion-group-bracket-btn'));
    fireEvent.click(getByTestId('lewis-ion-charge--1'));

    // Thêm 3 cặp e tự do (6e) lên O bằng •• 1 cặp e
    fireEvent.click(getByTestId('lewis-tool-e2'));
    fireEvent.pointerDown(getByTestId('lewis-node-O'), { button: 0, clientX: 250, clientY: 200 });
    fireEvent.pointerDown(getByTestId('lewis-node-O'), { button: 0, clientX: 250, clientY: 200 });
    fireEvent.pointerDown(getByTestId('lewis-node-O'), { button: 0, clientX: 250, clientY: 200 });

    // Banner hiển thị 2 thẻ độc lập đều đạt ✓ ([Na]⁺ và [OH]⁻)
    const okCards = getAllByTestId('lewis-ion-val-ok');
    expect(okCards.length).toBe(2);
    expect(getByTestId('lewis-ion-validation-banner').textContent).toContain('[Na]⁺');
    expect(getByTestId('lewis-ion-validation-banner').textContent).toContain('[OH]⁻');

    // Nút Kiểm tra chấm hợp lệ cả 2 khung ion độc lập
    fireEvent.click(getByTestId('lewis-check-btn'));
    expect(getByTestId('lewis-feedback').textContent).toContain('Hợp lệ cho 2 khung ion');
  });
});
