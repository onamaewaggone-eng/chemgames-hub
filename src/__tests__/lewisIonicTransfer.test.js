// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { DATA_LEWIS } from '../data/lewisData';
import LewisGame, {
  getAtomQuota,
  validateBondQuota,
  applyIonicAutoCharge,
  detectLewisMisconception,
  isElectronCounterGreen,
} from '../components/games/LewisGame';

afterEach(() => {
  cleanup();
  sessionStorage.clear();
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

  it('2.5 Đồng bộ tăng/giảm bậc điện tích & e tự do khi thêm/xóa từng tia ion trên MgF₂ (0→1→2→1→0), AlCl₃ (0→1→2→3→2→1→0) và khóa hạn mức tia tối đa', () => {
    const evalAutoState = (rawNodes, curEdges) => {
      const charged = applyIonicAutoCharge(rawNodes, curEdges, { isSalt: false });
      return charged.map((n) => ({
        ...n,
        loneE: getAtomQuota(n, curEdges, charged).freeValenceE,
      }));
    };

    // --- A. Quy trình MgF₂: 0 -> 1 -> 2 -> 1 -> 0 tia ---
    let mgNodes = [
      { id: 'mg', el: 'Mg', loneE: 0, charge: '' },
      { id: 'f1', el: 'F', loneE: 0, charge: '' },
      { id: 'f2', el: 'F', loneE: 0, charge: '' },
    ];
    const eMg1 = { id: 'i1', from: 'mg', to: 'f1', type: 'ionic' };
    const eMg2 = { id: 'i2', from: 'mg', to: 'f2', type: 'ionic' };

    // 0 tia: Mg ('', 2e), F1 ('', 7e), F2 ('', 7e)
    mgNodes = evalAutoState(mgNodes, []);
    expect(mgNodes.map((n) => [n.charge, n.loneE])).toEqual([
      ['', 2],
      ['', 7],
      ['', 7],
    ]);

    // Thêm tia 1 (Mg–F1): Mg ('+1', 1e), F1 ('-1', 8e), F2 ('', 7e)
    expect(validateBondQuota(mgNodes[0], mgNodes[1], 'ionic', [], false, mgNodes).ok).toBe(true);
    mgNodes = evalAutoState(mgNodes, [eMg1]);
    expect(mgNodes.map((n) => [n.charge, n.loneE])).toEqual([
      ['+1', 1],
      ['-1', 8],
      ['', 7],
    ]);

    // Thêm tia 2 (Mg–F2): Mg ('+2', 0e), F1 ('-1', 8e), F2 ('-1', 8e)
    expect(validateBondQuota(mgNodes[0], mgNodes[2], 'ionic', [eMg1], false, mgNodes).ok).toBe(true);
    mgNodes = evalAutoState(mgNodes, [eMg1, eMg2]);
    expect(mgNodes.map((n) => [n.charge, n.loneE])).toEqual([
      ['+2', 0],
      ['-1', 8],
      ['-1', 8],
    ]);

    // Chặn vẽ tia thứ 3 vượt quá hóa trị ion tối đa (+2) của Mg (hoặc tia thứ 2 khi đã nối O²⁻)
    const extraF3 = { id: 'f3', el: 'F', loneE: 0, charge: '' };
    expect(
      validateBondQuota(mgNodes[0], extraF3, 'ionic', [eMg1, eMg2], false, [...mgNodes, extraF3]).ok,
    ).toBe(false);
    const mgoPair = [
      { id: 'mg0', el: 'Mg', loneE: 0, charge: '' },
      { id: 'o0', el: 'O', loneE: 0, charge: '' },
    ];
    expect(
      validateBondQuota(
        mgoPair[0],
        extraF3,
        'ionic',
        [{ id: 'io', from: 'mg0', to: 'o0', type: 'ionic' }],
        false,
        [...mgoPair, extraF3],
      ).ok,
    ).toBe(false);

    // Xóa tia 2 (còn Mg–F1): Mg hạ về ('+1', 1e), F1 giữ ('-1', 8e), F2 trở về ('', 7e) và sạch chargeAuto
    mgNodes = evalAutoState(mgNodes, [eMg1]);
    expect(mgNodes.map((n) => [n.charge, n.loneE, Boolean(n.chargeAuto)])).toEqual([
      ['+1', 1, true],
      ['-1', 8, true],
      ['', 7, false],
    ]);

    // Xóa tia 1 (còn 0 tia): tất cả trở về trung hòa ('', 2e / 7e) và xóa sạch cờ chargeAuto
    mgNodes = evalAutoState(mgNodes, []);
    expect(mgNodes.map((n) => [n.charge, n.loneE, Boolean(n.chargeAuto)])).toEqual([
      ['', 2, false],
      ['', 7, false],
      ['', 7, false],
    ]);

    // --- B. Quy trình AlCl₃: 0 -> 1 -> 2 -> 3 -> 2 -> 1 -> 0 tia ---
    let alNodes = [
      { id: 'al', el: 'Al', loneE: 0, charge: '' },
      { id: 'cl1', el: 'Cl', loneE: 0, charge: '' },
      { id: 'cl2', el: 'Cl', loneE: 0, charge: '' },
      { id: 'cl3', el: 'Cl', loneE: 0, charge: '' },
    ];
    const eAl1 = { id: 'a1', from: 'al', to: 'cl1', type: 'ionic' };
    const eAl2 = { id: 'a2', from: 'al', to: 'cl2', type: 'ionic' };
    const eAl3 = { id: 'a3', from: 'al', to: 'cl3', type: 'ionic' };

    alNodes = evalAutoState(alNodes, []);
    expect(alNodes.map((n) => [n.charge, n.loneE])).toEqual([
      ['', 3],
      ['', 7],
      ['', 7],
      ['', 7],
    ]);

    alNodes = evalAutoState(alNodes, [eAl1]);
    expect(alNodes.map((n) => [n.charge, n.loneE])).toEqual([
      ['+1', 2],
      ['-1', 8],
      ['', 7],
      ['', 7],
    ]);

    alNodes = evalAutoState(alNodes, [eAl1, eAl2]);
    expect(alNodes.map((n) => [n.charge, n.loneE])).toEqual([
      ['+2', 1],
      ['-1', 8],
      ['-1', 8],
      ['', 7],
    ]);

    alNodes = evalAutoState(alNodes, [eAl1, eAl2, eAl3]);
    expect(alNodes.map((n) => [n.charge, n.loneE])).toEqual([
      ['+3', 0],
      ['-1', 8],
      ['-1', 8],
      ['-1', 8],
    ]);

    // Chặn tia thứ 4 trên Al (+3)
    const extraCl4 = { id: 'cl4', el: 'Cl', loneE: 0, charge: '' };
    expect(
      validateBondQuota(alNodes[0], extraCl4, 'ionic', [eAl1, eAl2, eAl3], false, [...alNodes, extraCl4]).ok,
    ).toBe(false);

    // Xóa từng tia từ 3 -> 2 -> 1 -> 0
    alNodes = evalAutoState(alNodes, [eAl1, eAl2]);
    expect(alNodes.map((n) => [n.charge, n.loneE])).toEqual([
      ['+2', 1],
      ['-1', 8],
      ['-1', 8],
      ['', 7],
    ]);

    alNodes = evalAutoState(alNodes, [eAl1]);
    expect(alNodes.map((n) => [n.charge, n.loneE])).toEqual([
      ['+1', 2],
      ['-1', 8],
      ['', 7],
      ['', 7],
    ]);

    alNodes = evalAutoState(alNodes, []);
    expect(alNodes.map((n) => [n.charge, n.loneE, Boolean(n.chargeAuto)])).toEqual([
      ['', 3, false],
      ['', 7, false],
      ['', 7, false],
      ['', 7, false],
    ]);

    // --- C. Kiểm chứng thao tác thêm & bấm Delete xóa từng tia ion trực tiếp trên DOM LewisGame ---
    const mgf2 = DATA_LEWIS.find((m) => m.formula === 'MgF₂');
    const view = render(
      React.createElement(LewisGame, {
        items: [mgf2],
        onScore: () => {},
        soundEnabled: false,
        teacherMode: true,
        globalStreak: 0,
        gradeFilter: '10',
      }),
    );

    const countDotsOnNode = (elNode) =>
      Array.from(elNode.querySelectorAll('circle')).filter((c) => Number(c.getAttribute('r')) < 5).length;

    const atomBtns = Array.from(view.container.querySelectorAll('button[draggable="true"]'));
    fireEvent.click(atomBtns.find((b) => b.textContent.startsWith('Mg(')));
    fireEvent.click(atomBtns.find((b) => b.textContent.startsWith('F(')));
    fireEvent.click(atomBtns.find((b) => b.textContent.startsWith('F(')));

    const getMgDom = () => view.container.querySelector('[data-testid="lewis-node-Mg"]');
    const getFDomList = () => view.container.querySelectorAll('[data-testid="lewis-node-F"]');

    // 0 tia: Mg 2 chấm e, mỗi F 7 chấm e
    expect(countDotsOnNode(getMgDom())).toBe(2);
    expect(countDotsOnNode(getFDomList()[0])).toBe(7);
    expect(countDotsOnNode(getFDomList()[1])).toBe(7);

    // Nối tia 1 (Mg–F1): Mg còn 1 chấm e (+), F1 lên 8 chấm e (−), F2 vẫn 7 chấm e
    fireEvent.click(view.getByTestId('lewis-tool-ionic'));
    fireEvent.pointerDown(getMgDom(), { button: 0 });
    fireEvent.pointerDown(getFDomList()[0], { button: 0 });
    expect(countDotsOnNode(getMgDom())).toBe(1);
    expect(getMgDom().textContent).toContain('⁺');
    expect(countDotsOnNode(getFDomList()[0])).toBe(8);
    expect(countDotsOnNode(getFDomList()[1])).toBe(7);

    // Nối tia 2 (Mg–F2): Mg còn 0 chấm e (2+), cả 2 F đều 8 chấm e (−)
    fireEvent.pointerDown(getMgDom(), { button: 0 });
    fireEvent.pointerDown(getFDomList()[1], { button: 0 });
    expect(countDotsOnNode(getMgDom())).toBe(0);
    expect(getMgDom().textContent).toContain('²⁺');
    expect(countDotsOnNode(getFDomList()[1])).toBe(8);

    // Xóa tia 2 đang được chọn -> Mg hạ về 1 chấm e (+), F2 trả về 7 chấm e không điện tích
    const delBtn = Array.from(view.container.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Xóa chọn'),
    );
    fireEvent.click(delBtn);
    expect(countDotsOnNode(getMgDom())).toBe(1);
    expect(getMgDom().textContent).toContain('⁺');
    expect(getMgDom().textContent).not.toContain('²⁺');
    expect(countDotsOnNode(getFDomList()[0])).toBe(8);
    expect(countDotsOnNode(getFDomList()[1])).toBe(7);
    expect(getFDomList()[1].textContent).toBe('F1'); // ký hiệu F + badge hạn mức 1, không còn dấu ⁻

    // Chọn tia 1 còn lại rồi xóa nốt -> toàn bộ trở về trung hòa (Mg 2e, F1 7e, F2 7e)
    const remSpark = view.container.querySelector('[data-testid="ionic-spark-edge"]');
    fireEvent.pointerDown(remSpark, { button: 0 });
    fireEvent.click(delBtn);
    expect(countDotsOnNode(getMgDom())).toBe(2);
    expect(getMgDom().textContent).not.toContain('⁺');
    expect(countDotsOnNode(getFDomList()[0])).toBe(7);
    expect(getFDomList()[0].textContent).not.toContain('⁻');
  });
});
