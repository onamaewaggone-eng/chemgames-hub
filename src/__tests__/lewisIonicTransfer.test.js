// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { DATA_LEWIS } from '../data/lewisData';
import LewisGame, {
  getAtomQuota,
  applyIonicAutoCharge,
  detectLewisMisconception,
  isElectronCounterGreen,
} from '../components/games/LewisGame';

afterEach(() => {
  cleanup();
});

describe('Việc 2 — Liên kết ion: chuyển electron tự do, Auto e cho GV, bộ đếm & thông báo sai cụ thể', () => {
  it('2.2 getAtomQuota trên node trần MgF₂ có 2 cạnh ion: Mg cho phép xóa e xuống 0 (max 2e), mỗi F cho phép thêm e đến 8 dù chưa gắn điện tích', () => {
    const bareNodes = [
      { id: 'f1', el: 'F', x: 140, y: 200, loneE: 0, charge: '' },
      { id: 'mg', el: 'Mg', x: 280, y: 200, loneE: 2, charge: '' },
      { id: 'f2', el: 'F', x: 420, y: 200, loneE: 0, charge: '' },
    ];
    const ionicEdges = [
      { id: 'i1', from: 'mg', to: 'f1', type: 'ionic' },
      { id: 'i2', from: 'mg', to: 'f2', type: 'ionic' },
    ];

    const qMg = getAtomQuota(bareNodes[1], ionicEdges, bareNodes);
    expect(qMg.minLoneE).toBe(0);
    expect(qMg.freeValenceE).toBe(2);

    const qF1 = getAtomQuota(bareNodes[0], ionicEdges, bareNodes);
    const qF2 = getAtomQuota(bareNodes[2], ionicEdges, bareNodes);
    expect(qF1.freeValenceE).toBe(8);
    expect(qF2.freeValenceE).toBe(8);

    // Khi Mg đã gắn điện tích +2 thì hạn mức e tự do của Mg về 0
    const qMgCharged = getAtomQuota({ ...bareNodes[1], charge: '+2' }, ionicEdges, bareNodes);
    expect(qMgCharged.freeValenceE).toBe(0);
  });

  it('2.1 applyIonicAutoCharge: gán chuẩn NaCl, MgF₂, MgO, Na₂SO₄ (chế độ ion), xóa chargeAuto khi mất cạnh ion và không ghi đè điện tích thủ công', () => {
    // 1) NaCl -> Na '+1', Cl '-1'
    const naclNodes = [
      { id: 'na', el: 'Na', loneE: 0, charge: '' },
      { id: 'cl', el: 'Cl', loneE: 0, charge: '' },
    ];
    const naclEdges = [{ id: 'e1', from: 'na', to: 'cl', type: 'ionic' }];
    const naclRes = applyIonicAutoCharge(naclNodes, naclEdges, { isSalt: false });
    expect(naclRes.find((n) => n.id === 'na').charge).toBe('+1');
    expect(naclRes.find((n) => n.id === 'cl').charge).toBe('-1');
    expect(naclRes.every((n) => n.chargeAuto === true)).toBe(true);

    // Khi xóa hết cạnh ion -> xóa điện tích tự gắn (chargeAuto)
    const naclCleared = applyIonicAutoCharge(naclRes, [], { isSalt: false });
    expect(naclCleared.every((n) => n.charge === '' && !n.chargeAuto)).toBe(true);

    // 2) MgF₂ -> Mg '+2', F '-1' (kết hợp getAtomQuota cho Mg 0e, F 8e)
    const mgf2Nodes = [
      { id: 'f1', el: 'F', loneE: 0, charge: '' },
      { id: 'mg', el: 'Mg', loneE: 0, charge: '' },
      { id: 'f2', el: 'F', loneE: 0, charge: '' },
    ];
    const mgf2Edges = [
      { id: 'i1', from: 'mg', to: 'f1', type: 'ionic' },
      { id: 'i2', from: 'mg', to: 'f2', type: 'ionic' },
    ];
    const mgf2Res = applyIonicAutoCharge(mgf2Nodes, mgf2Edges, { isSalt: false });
    expect(mgf2Res.find((n) => n.id === 'mg').charge).toBe('+2');
    expect(mgf2Res.find((n) => n.id === 'f1').charge).toBe('-1');
    expect(mgf2Res.find((n) => n.id === 'f2').charge).toBe('-1');
    expect(getAtomQuota(mgf2Res.find((n) => n.id === 'mg'), mgf2Edges, mgf2Res).freeValenceE).toBe(0);
    expect(getAtomQuota(mgf2Res.find((n) => n.id === 'f1'), mgf2Edges, mgf2Res).freeValenceE).toBe(8);

    // 3) MgO -> Mg '+2', O '-2'
    const mgoNodes = [
      { id: 'mg', el: 'Mg', loneE: 0, charge: '' },
      { id: 'o', el: 'O', loneE: 0, charge: '' },
    ];
    const mgoEdges = [{ id: 'i1', from: 'mg', to: 'o', type: 'ionic' }];
    const mgoRes = applyIonicAutoCharge(mgoNodes, mgoEdges, { isSalt: false });
    expect(mgoRes.find((n) => n.id === 'mg').charge).toBe('+2');
    expect(mgoRes.find((n) => n.id === 'o').charge).toBe('-2');

    // 4) Na₂SO₄ (chế độ ion) -> chỉ các O nối tia ion và liên kết đơn với tâm mới mang '-1'
    const na2so4 = DATA_LEWIS.find((m) => m.formula === 'Na₂SO₄');
    const sSample = na2so4.sample('ion');
    const bareSaltNodes = sSample.nodes.map((n) => ({ ...n, charge: '', loneE: 0 }));
    const saltRes = applyIonicAutoCharge(bareSaltNodes, sSample.edges, { isSalt: true });
    const sparkOIds = new Set(
      sSample.edges
        .filter((e) => e.type === 'ionic')
        .flatMap((e) => [e.from, e.to])
        .filter((id) => bareSaltNodes.find((n) => n.id === id)?.el === 'O'),
    );
    expect(sparkOIds.size).toBe(2);
    for (const n of saltRes) {
      if (n.el === 'Na') expect(n.charge).toBe('+1');
      else if (sparkOIds.has(n.id)) expect(n.charge).toBe('-1');
      else expect(n.charge).toBe('');
    }

    // 5) Không ghi đè điện tích đã được đặt thủ công (chargeAuto không bật)
    const manualNodes = [
      { id: 'mg', el: 'Mg', loneE: 0, charge: '+1' },
      { id: 'o', el: 'O', loneE: 0, charge: '-1' },
    ];
    const manualRes = applyIonicAutoCharge(manualNodes, mgoEdges, { isSalt: false });
    expect(manualRes.find((n) => n.id === 'mg').charge).toBe('+1');
    expect(manualRes.find((n) => n.id === 'o').charge).toBe('-1');
    // Xóa cạnh ion cũng không xóa điện tích thủ công
    const manualAfterDelete = applyIonicAutoCharge(manualRes, [], { isSalt: false });
    expect(manualAfterDelete.find((n) => n.id === 'mg').charge).toBe('+1');
    expect(manualAfterDelete.find((n) => n.id === 'o').charge).toBe('-1');
  });

  it('2.4 detectLewisMisconception cho MgF₂ và NaCl trả đúng thứ tự ưu tiên 1 → 2 → 3 → 4 và đạt đúng ở (d)', () => {
    const mgf2 = DATA_LEWIS.find((m) => m.formula === 'MgF₂');
    const nacl = DATA_LEWIS.find((m) => m.formula === 'NaCl');
    const mgf2Edges = [
      { id: 'i1', from: 'mg', to: 'f1', type: 'ionic' },
      { id: 'i2', from: 'mg', to: 'f2', type: 'ionic' },
    ];

    // (a) Mg 2e, F 7e, chưa gắn điện tích -> câu số 1 (kim loại còn e)
    const nodesA = [
      { id: 'f1', el: 'F', loneE: 7, charge: '' },
      { id: 'mg', el: 'Mg', loneE: 2, charge: '' },
      { id: 'f2', el: 'F', loneE: 7, charge: '' },
    ];
    const msgA = detectLewisMisconception(mgf2, nodesA, mgf2Edges, 'lewis', 16, 'ion');
    expect(msgA).toBe('Mg còn 2e tự do: kim loại đã nhường hết e hóa trị, hãy xóa 2e và gắn điện tích +2.');

    // (b) Mg 0e, F 7e -> câu số 2 (anion thiếu e)
    const nodesB = [
      { id: 'f1', el: 'F', loneE: 7, charge: '' },
      { id: 'mg', el: 'Mg', loneE: 0, charge: '' },
      { id: 'f2', el: 'F', loneE: 7, charge: '' },
    ];
    const msgB = detectLewisMisconception(mgf2, nodesB, mgf2Edges, 'lewis', 14, 'ion');
    expect(msgB).toBe('F mới có 7e: nhận 1e từ kim loại để đủ Octet 8e và gắn điện tích −1.');

    // (c) Mg 0e, F 8e, chưa gắn điện tích (hoặc sai điện tích +1) -> câu số 3
    const nodesC = [
      { id: 'f1', el: 'F', loneE: 8, charge: '' },
      { id: 'mg', el: 'Mg', loneE: 0, charge: '' },
      { id: 'f2', el: 'F', loneE: 8, charge: '' },
    ];
    const msgC = detectLewisMisconception(mgf2, nodesC, mgf2Edges, 'lewis', 16, 'ion');
    expect(msgC).toBe('Điện tích của Mg phải là +2 (hiện: chưa gắn).');

    const nodesCWrongCharge = [
      { id: 'f1', el: 'F', loneE: 8, charge: '-1' },
      { id: 'mg', el: 'Mg', loneE: 0, charge: '+1' },
      { id: 'f2', el: 'F', loneE: 8, charge: '-1' },
    ];
    expect(detectLewisMisconception(mgf2, nodesCWrongCharge, mgf2Edges, 'lewis', 16, 'ion')).toBe(
      'Điện tích của Mg phải là +2 (hiện: +1).',
    );

    // Tia ion nối sai cặp (F1 ⚡ F2) -> câu số 4
    const nodesReady = [
      { id: 'f1', el: 'F', loneE: 8, charge: '-1' },
      { id: 'mg', el: 'Mg', loneE: 0, charge: '+2' },
      { id: 'f2', el: 'F', loneE: 8, charge: '-1' },
    ];
    const wrongPairEdges = [
      { id: 'i1', from: 'mg', to: 'f1', type: 'ionic' },
      { id: 'i2', from: 'f1', to: 'f2', type: 'ionic' },
    ];
    expect(detectLewisMisconception(mgf2, nodesReady, wrongPairEdges, 'lewis', 16, 'ion')).toBe(
      'Tia điện ⚡ phải nối cation với anion.',
    );

    // (d) Đúng hết -> mol.validate truthy và detectLewisMisconception trả null
    expect(mgf2.validate(nodesReady, mgf2Edges, 'lewis')).toBeTruthy();
    expect(detectLewisMisconception(mgf2, nodesReady, mgf2Edges, 'lewis', 16, 'ion')).toBeNull();

    // Kiểm tra tương tự cho NaCl: (a) -> (b) -> (c) -> (d)
    const naclEdges = [{ id: 'e1', from: 'na', to: 'cl', type: 'ionic' }];
    expect(
      detectLewisMisconception(
        nacl,
        [
          { id: 'na', el: 'Na', loneE: 1, charge: '' },
          { id: 'cl', el: 'Cl', loneE: 7, charge: '' },
        ],
        naclEdges,
        'lewis',
        8,
        'ion',
      ),
    ).toBe('Na còn 1e tự do: kim loại đã nhường hết e hóa trị, hãy xóa 1e và gắn điện tích +1.');

    expect(
      detectLewisMisconception(
        nacl,
        [
          { id: 'na', el: 'Na', loneE: 0, charge: '' },
          { id: 'cl', el: 'Cl', loneE: 7, charge: '' },
        ],
        naclEdges,
        'lewis',
        7,
        'ion',
      ),
    ).toBe('Cl mới có 7e: nhận 1e từ kim loại để đủ Octet 8e và gắn điện tích −1.');

    expect(
      detectLewisMisconception(
        nacl,
        [
          { id: 'na', el: 'Na', loneE: 0, charge: '' },
          { id: 'cl', el: 'Cl', loneE: 8, charge: '' },
        ],
        naclEdges,
        'lewis',
        8,
        'ion',
      ),
    ).toBe('Điện tích của Na phải là +1 (hiện: chưa gắn).');

    const naclOk = [
      { id: 'na', el: 'Na', loneE: 0, charge: '+1' },
      { id: 'cl', el: 'Cl', loneE: 8, charge: '-1' },
    ];
    expect(nacl.validate(naclOk, naclEdges, 'lewis')).toBeTruthy();
    expect(detectLewisMisconception(nacl, naclOk, naclEdges, 'lewis', 8, 'ion')).toBeNull();
  });

  it('2.3 Bộ đếm lewis-e-counter: ở trạng thái (a) Mg 2e + 2×F 7e = 16/16 KHÔNG xanh; chỉ xanh khi Mg 0e (+2) và F 8e (−1)', () => {
    const mgf2 = DATA_LEWIS.find((m) => m.formula === 'MgF₂');
    const mgf2Edges = [
      { id: 'i1', from: 'mg', to: 'f1', type: 'ionic' },
      { id: 'i2', from: 'mg', to: 'f2', type: 'ionic' },
    ];
    const stateA = [
      { id: 'f1', el: 'F', loneE: 7, charge: '' },
      { id: 'mg', el: 'Mg', loneE: 2, charge: '' },
      { id: 'f2', el: 'F', loneE: 7, charge: '' },
    ];
    const stateNoCharge = [
      { id: 'f1', el: 'F', loneE: 8, charge: '' },
      { id: 'mg', el: 'Mg', loneE: 0, charge: '' },
      { id: 'f2', el: 'F', loneE: 8, charge: '' },
    ];
    const stateOk = [
      { id: 'f1', el: 'F', loneE: 8, charge: '-1' },
      { id: 'mg', el: 'Mg', loneE: 0, charge: '+2' },
      { id: 'f2', el: 'F', loneE: 8, charge: '-1' },
    ];

    expect(isElectronCounterGreen(mgf2, stateA, mgf2Edges, 16, 'ion')).toBe(false);
    expect(isElectronCounterGreen(mgf2, stateNoCharge, mgf2Edges, 16, 'ion')).toBe(false);
    expect(isElectronCounterGreen(mgf2, stateOk, mgf2Edges, 16, 'ion')).toBe(true);

    // Kiểm chứng trực tiếp trên DOM thật của LewisGame (GV vẽ tay MgF₂ với Auto e bật vs HS chưa gắn điện tích)
    const { getByTestId, container, rerender } = render(
      React.createElement(LewisGame, {
        items: [mgf2],
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );

    // Chế độ GV (Auto e bật): thả Mg, F, F rồi nối 2 tia ion ⚡
    const atomButtons = Array.from(container.querySelectorAll('button[draggable="true"]'));
    const mgBtn = atomButtons.find((b) => b.textContent.startsWith('Mg('));
    const fBtn = atomButtons.find((b) => b.textContent.startsWith('F('));
    fireEvent.click(mgBtn);
    fireEvent.click(fBtn);
    fireEvent.click(fBtn);

    // Trước khi nối tia ion: e: 16/16 nhưng chưa chuyển e nên bộ đếm màu trung tính (slate), KHÔNG xanh
    expect(getByTestId('lewis-e-counter').textContent).toBe('e: 16/16');
    expect(getByTestId('lewis-e-counter').className).toContain('bg-slate-100');
    expect(getByTestId('lewis-e-counter').className).not.toContain('emerald');

    // Chọn công cụ Liên kết Ion (⚡) nối Mg với 2 nguyên tử F
    fireEvent.click(getByTestId('lewis-tool-ionic'));
    const mgNode = container.querySelector('[data-testid="lewis-node-Mg"]');
    const fNodes = container.querySelectorAll('[data-testid="lewis-node-F"]');
    fireEvent.pointerDown(mgNode, { button: 0 });
    fireEvent.pointerDown(fNodes[0], { button: 0 });
    fireEvent.pointerDown(mgNode, { button: 0 });
    fireEvent.pointerDown(fNodes[1], { button: 0 });

    // Với Auto e bật: Mg tự về 0 chấm e (+2), mỗi F đủ 8 chấm e (-1), bộ đếm chuyển sang xanh emerald và Kiểm tra Đúng!
    expect(mgNode.querySelectorAll('circle').length).toBe(2); // 1 vòng nguyên tử + 1 vòng nhãn điện tích +2 (0 chấm e)
    expect(getByTestId('lewis-e-counter').className).toContain('bg-emerald-50');
    fireEvent.click(getByTestId('lewis-check-btn'));
    expect(getByTestId('lewis-feedback').textContent).toContain('Chính xác!');

    // Chuyển sang Chế độ HS (teacherMode=false => Auto e tự tắt): cùng 3 node trần & 2 tia ion chưa chuyển e -> không xanh
    rerender(
      React.createElement(LewisGame, {
        items: [mgf2],
        onScore: () => {},
        soundEnabled: false,
        teacherMode: false,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );
    expect(getByTestId('lewis-e-counter').className).toContain('bg-slate-100');
  });
});
