// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import OrbitalGame, {
  buildSolutionOrbitals,
  getPlacedElectrons,
  getOrderedOrbitalSubshells,
} from '../components/games/OrbitalGame';
import {
  removeOneElectronStep,
  addOneElectronStep,
  formatConfigFromBoxes,
  countUnpairedInBoxes,
  formatIonSymbolUnicode,
  getIonRemovalSoftWarning,
} from '../components/games/OrbitalEnergyAndIonSim';
import { ALL_DATA } from '../data';

afterEach(() => {
  cleanup();
});

const ORBITAL_G10_ITEMS = ALL_DATA.filter((it) => it.gameId === 'orbital' && it.grade === 10);

describe('OrbitalGame — Nâng cấp Ge (Z = 32), Đảo 3d ↔ 4s, Sơ đồ năng lượng & Mô phỏng rút e', () => {
  it('Mở rộng 4p chỉ khi Z > 30; Ge (Z = 32) điền đúng Hund 4p (↑ | ↑ | _), đảo 3d ↔ 4s giữ nguyên electron và chấm đúng 4e ngoài cùng / 2e độc thân', () => {
    const geItem = ORBITAL_G10_ITEMS.find((it) => it.z === 32 && !it.charge);
    expect(geItem).toBeTruthy();
    expect(geItem.symbol).toBe('Ge');
    expect(geItem.outerE).toBe(4);
    expect(geItem.unpairedE).toBe(2);

    // Nguyên tố Z <= 30 mặc định không hiện 4p
    const feItem = ORBITAL_G10_ITEMS.find((it) => it.z === 26 && !it.charge);
    expect(getOrderedOrbitalSubshells(feItem, { orderMode: 'energy' }).map((s) => s.key)).not.toContain('4p');
    // Ge (Z = 32) tự động hiện 4p
    expect(getOrderedOrbitalSubshells(geItem, { orderMode: 'energy' }).map((s) => s.key)).toEqual([
      '1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p',
    ]);
    expect(getOrderedOrbitalSubshells(geItem, { orderMode: 'shell' }).map((s) => s.key)).toEqual([
      '1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p',
    ]);

    // buildSolutionOrbitals cho Ge (Z = 32): 4p = [1, 1, 0] đúng quy tắc Hund
    const geSol = buildSolutionOrbitals(geItem);
    expect(geSol['4s']).toEqual([2]);
    expect(geSol['3d']).toEqual([2, 2, 2, 2, 2]);
    expect(geSol['4p']).toEqual([1, 1, 0]);
    expect(getPlacedElectrons(geItem, geSol)).toBe(32);

    // Tương tác UI thật trên Ge (Z = 32)
    const onScore = vi.fn();
    const { getByTestId, getByText, container } = render(
      <OrbitalGame
        items={ORBITAL_G10_ITEMS}
        onScore={onScore}
        soundEnabled={false}
        teacherMode={true}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
        initialTab="ao"
      />,
    );

    // Chọn thẻ Ge (Z=32)
    const geBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Ge') && b.textContent?.includes('Z=32'),
    );
    expect(geBtn).toBeTruthy();
    fireEvent.click(geBtn);

    // Chế độ ① (mặc định): 4s đứng trước 3d, có 4p
    const energySubs = Array.from(
      getByTestId('orbital-energy-order-container').querySelectorAll('[data-testid^="orbital-subshell-"]'),
    ).map((el) => el.getAttribute('data-testid'));
    expect(energySubs.indexOf('orbital-subshell-4s')).toBeLessThan(energySubs.indexOf('orbital-subshell-3d'));
    expect(energySubs).toContain('orbital-subshell-4p');

    // Bấm Đáp án mẫu → điền đủ 32 / 32 e và tự chọn 4e ngoài cùng, 2e độc thân
    fireEvent.click(getByText('Đáp án mẫu'));
    expect(getByTestId('orbital-e-counter').textContent).toContain('32 / 32 e');

    // Gạt sang Chế độ ② (Xếp theo lớp) → 3d đứng trước 4s, Lớp 4 ngoài cùng có 4e, giữ nguyên 32 / 32 e
    fireEvent.click(getByTestId('orbital-mode-shell'));
    const shellSubs = Array.from(
      getByTestId('orbital-shell-groups-container').querySelectorAll('[data-testid^="orbital-subshell-"]'),
    ).map((el) => el.getAttribute('data-testid'));
    expect(shellSubs.indexOf('orbital-subshell-3d')).toBeLessThan(shellSubs.indexOf('orbital-subshell-4s'));
    expect(getByTestId('orbital-shell-group-4').textContent).toContain('Lớp 4 (N) — ngoài cùng');
    expect(getByTestId('orbital-shell-group-4').textContent).toContain('4e');
    expect(getByTestId('orbital-e-counter').textContent).toContain('32 / 32 e');

    // Gạt lại Chế độ ① → vẫn giữ nguyên 32 / 32 e và bấm Kiểm tra hợp lệ
    fireEvent.click(getByTestId('orbital-mode-energy'));
    expect(getByTestId('orbital-e-counter').textContent).toContain('32 / 32 e');
    fireEvent.click(getByText('Kiểm tra'));
    expect(onScore).toHaveBeenCalledWith(20, true, expect.objectContaining({ id: 'orb_10_ge' }));
  });

  it('Thứ tự rút electron chuẩn cho Ge (4p → 4s), Fe (4s → 3d ghép đôi thành 3d⁵), Cr (4s¹ → 3d) và Cu (4s¹ → 3d)', () => {
    // 1. Ge (Z = 32): 4p → 4p (Ge²⁺) → 4s → 4s (Ge⁴⁺)
    let b = buildSolutionOrbitals({ z: 32, charge: 0 });
    let s1 = removeOneElectronStep(b, { symbol: 'Ge' });
    expect(s1.removedFrom.subKey).toBe('4p');
    let s2 = removeOneElectronStep(s1.boxes, { symbol: 'Ge' });
    expect(s2.removedFrom.subKey).toBe('4p');
    expect(formatIonSymbolUnicode('Ge', 2)).toBe('Ge²⁺');
    expect(formatConfigFromBoxes(s2.boxes)).toBe('[Ar] 3d¹⁰ 4s²');
    let s3 = removeOneElectronStep(s2.boxes, { symbol: 'Ge' });
    expect(s3.removedFrom.subKey).toBe('4s');
    let s4 = removeOneElectronStep(s3.boxes, { symbol: 'Ge' });
    expect(s4.removedFrom.subKey).toBe('4s');
    expect(formatIonSymbolUnicode('Ge', 4)).toBe('Ge⁴⁺');
    expect(formatConfigFromBoxes(s4.boxes)).toBe('[Ar] 3d¹⁰');

    // 2. Fe (Z = 26): 4s → 4s (Fe²⁺: [Ar] 3d⁶, 4e độc thân) → 3d ô ghép đôi ↑↓ (Fe³⁺: [Ar] 3d⁵, 5e độc thân)
    b = buildSolutionOrbitals({ z: 26, charge: 0 });
    s1 = removeOneElectronStep(b, { symbol: 'Fe' });
    expect(s1.removedFrom.subKey).toBe('4s');
    expect(s1.note).toContain('KHÔNG mất ở 3d');
    s2 = removeOneElectronStep(s1.boxes, { symbol: 'Fe' });
    expect(s2.removedFrom.subKey).toBe('4s');
    expect(formatConfigFromBoxes(s2.boxes)).toBe('[Ar] 3d⁶');
    expect(countUnpairedInBoxes(s2.boxes)).toBe(4);
    s3 = removeOneElectronStep(s2.boxes, { symbol: 'Fe' });
    expect(s3.removedFrom.subKey).toBe('3d');
    expect(s3.removedFrom.wasPaired).toBe(true);
    expect(formatConfigFromBoxes(s3.boxes)).toBe('[Ar] 3d⁵');
    expect(countUnpairedInBoxes(s3.boxes)).toBe(5);

    // 3. Cr (Z = 24): 4s¹ trước → 3d (Cr³⁺: [Ar] 3d³)
    b = buildSolutionOrbitals({ z: 24, charge: 0 });
    s1 = removeOneElectronStep(b, { symbol: 'Cr' });
    expect(s1.removedFrom.subKey).toBe('4s');
    expect(formatConfigFromBoxes(s1.boxes)).toBe('[Ar] 3d⁵');
    s2 = removeOneElectronStep(s1.boxes, { symbol: 'Cr' });
    expect(s2.removedFrom.subKey).toBe('3d');
    s3 = removeOneElectronStep(s2.boxes, { symbol: 'Cr' });
    expect(s3.removedFrom.subKey).toBe('3d');
    expect(formatConfigFromBoxes(s3.boxes)).toBe('[Ar] 3d³');

    // 4. Cu (Z = 29): 4s¹ trước (Cu⁺: [Ar] 3d¹⁰, 0e độc thân) → 3d (Cu²⁺: [Ar] 3d⁹, 1e độc thân)
    b = buildSolutionOrbitals({ z: 29, charge: 0 });
    s1 = removeOneElectronStep(b, { symbol: 'Cu' });
    expect(s1.removedFrom.subKey).toBe('4s');
    expect(formatConfigFromBoxes(s1.boxes)).toBe('[Ar] 3d¹⁰');
    expect(countUnpairedInBoxes(s1.boxes)).toBe(0);
    s2 = removeOneElectronStep(s1.boxes, { symbol: 'Cu' });
    expect(s2.removedFrom.subKey).toBe('3d');
    expect(formatConfigFromBoxes(s2.boxes)).toBe('[Ar] 3d⁹');
    expect(countUnpairedInBoxes(s2.boxes)).toBe(1);
  });

  it('Tương tác UI Sơ đồ năng lượng (trượt 3d ↔ 4s & Klechkowski) và Mô phỏng rút e trên Fe trả nguyên trạng khi thoát', () => {
    const { getByTestId, container } = render(
      <OrbitalGame
        items={ORBITAL_G10_ITEMS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
        initialTab="ao"
      />,
    );

    // Chọn Fe (Z = 26)
    const feBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Fe') && b.textContent?.includes('Z=26'),
    );
    expect(feBtn).toBeTruthy();
    fireEvent.click(feBtn);
    expect(getByTestId('orbital-e-counter').textContent).toContain('0 / 26 e');

    // Mở Sơ đồ năng lượng → kiểm tra 4s thấp hơn 3d (y lớn hơn = thấp hơn trên trục E)
    fireEvent.click(getByTestId('orbital-energy-diagram-btn'));
    expect(getByTestId('orbital-energy-ladder-svg')).toBeTruthy();
    const y4sFill = Number(getByTestId('energy-level-4s').getAttribute('data-y'));
    const y3dFill = Number(getByTestId('energy-level-3d').getAttribute('data-y'));
    expect(y4sFill).toBeGreaterThan(y3dFill);

    // Gạt sang "Khi 3d đã có e (3d < 4s < 4p)" → 3d trượt xuống thấp hơn 4s
    fireEvent.click(getByTestId('energy-state-occupied'));
    const y4sOcc = Number(getByTestId('energy-level-4s').getAttribute('data-y'));
    const y3dOcc = Number(getByTestId('energy-level-3d').getAttribute('data-y'));
    expect(y3dOcc).toBeGreaterThan(y4sOcc);

    // Chuyển sang đường chéo Klechkowski
    fireEvent.click(getByTestId('orbital-diagram-tab-klechkowski'));
    expect(getByTestId('orbital-klechkowski-svg')).toBeTruthy();

    // Bật Mô phỏng rút e trên Fe → tự động chuyển sang chế độ ② Xếp theo lớp; bấm -1e hai lần ra Fe²⁺, lần 3 ra Fe³⁺
    expect(getByTestId('orbital-energy-order-container')).toBeTruthy();
    fireEvent.click(getByTestId('orbital-ion-sim-toggle'));
    expect(getByTestId('orbital-shell-groups-container')).toBeTruthy();
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Fe');
    fireEvent.click(getByTestId('orbital-sim-remove-btn'));
    fireEvent.click(getByTestId('orbital-sim-remove-btn'));
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Fe²⁺');
    expect(getByTestId('orbital-sim-config').textContent).toBe('[Ar] 3d⁶');
    fireEvent.click(getByTestId('orbital-sim-remove-btn'));
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Fe³⁺');
    expect(getByTestId('orbital-sim-config').textContent).toBe('[Ar] 3d⁵');

    // Rút vượt mốc Fe³⁺ (nấc 4) → hiện cảnh báo mềm nền vàng nhạt
    fireEvent.click(getByTestId('orbital-sim-remove-btn'));
    expect(getByTestId('orbital-sim-soft-warning').textContent).toContain('Các nấc rút tiếp chỉ mang tính minh họa quy tắc, ít gặp trong thực tế.');
    expect(getIonRemovalSoftWarning({ z: 32, symbol: 'Ge' }, 4)).toBeNull();
    expect(getIonRemovalSoftWarning({ z: 32, symbol: 'Ge' }, 5)).toContain('Ge⁴⁺');
    expect(getIonRemovalSoftWarning({ z: 30, symbol: 'Zn' }, 3)).toContain('Zn²⁺');
    expect(getIonRemovalSoftWarning({ z: 35, symbol: 'Br' }, 1)).toContain('phi kim');

    // Thoát mô phỏng → trả nguyên trạng chế độ ① ban đầu & 0 / 26 e
    fireEvent.click(getByTestId('orbital-ion-sim-close'));
    expect(getByTestId('orbital-energy-order-container')).toBeTruthy();
    expect(getByTestId('orbital-e-counter').textContent).toContain('0 / 26 e');
  });

  it('7 nguyên tố trung hòa mới (K, Ca, Sc, Mn, Zn, As, Br): sắp xếp Z tăng dần, tách riêng nhóm Nguyên tử & Ion, tự mở 4p cho As/Br và rút e Mn→Mn²⁺, Zn→Zn²⁺ mất 4s trước 3d', () => {
    const neutrals = ORBITAL_G10_ITEMS.filter((it) => it.subTab === 'ao' && !(Number(it.charge) || 0));
    expect(neutrals).toHaveLength(22);
    // Kiểm tra thứ tự Z tăng dần nghiêm ngặt
    for (let i = 1; i < neutrals.length; i++) {
      expect(neutrals[i].z).toBeGreaterThan(neutrals[i - 1].z);
    }

    const expectedCases = [
      { z: 19, sym: 'K', outerE: 1, unpairedE: 1, has4p: false, check4p: [0, 0, 0] },
      { z: 20, sym: 'Ca', outerE: 2, unpairedE: 0, has4p: false, check4p: [0, 0, 0] },
      { z: 21, sym: 'Sc', outerE: 2, unpairedE: 1, has4p: false, check4p: [0, 0, 0] },
      { z: 25, sym: 'Mn', outerE: 2, unpairedE: 5, has4p: false, check4p: [0, 0, 0] },
      { z: 30, sym: 'Zn', outerE: 2, unpairedE: 0, has4p: false, check4p: [0, 0, 0] },
      { z: 33, sym: 'As', outerE: 5, unpairedE: 3, has4p: true, check4p: [1, 1, 1] },
      { z: 35, sym: 'Br', outerE: 7, unpairedE: 1, has4p: true, check4p: [2, 2, 1] },
    ];
    expectedCases.forEach((tc) => {
      const item = neutrals.find((it) => it.z === tc.z);
      expect(item).toBeTruthy();
      expect(item.symbol).toBe(tc.sym);
      expect(item.outerE).toBe(tc.outerE);
      expect(item.unpairedE).toBe(tc.unpairedE);
      const sol = buildSolutionOrbitals(item);
      expect(getPlacedElectrons(item, sol)).toBe(tc.z);
      expect(sol['4p']).toEqual(tc.check4p);
      expect(countUnpairedInBoxes(sol)).toBe(tc.unpairedE);
      const subs = getOrderedOrbitalSubshells(item, { orderMode: 'energy' }).map((s) => s.key);
      expect(subs.includes('4p')).toBe(tc.has4p);
    });

    // Mô phỏng rút e Mn → Mn²⁺ ([Ar] 3d⁵) và Zn → Zn²⁺ ([Ar] 3d¹⁰): mất 4s trước 3d
    let mn = buildSolutionOrbitals({ z: 25, charge: 0 });
    let mn1 = removeOneElectronStep(mn, { symbol: 'Mn' });
    expect(mn1.removedFrom.subKey).toBe('4s');
    let mn2 = removeOneElectronStep(mn1.boxes, { symbol: 'Mn' });
    expect(mn2.removedFrom.subKey).toBe('4s');
    expect(formatConfigFromBoxes(mn2.boxes)).toBe('[Ar] 3d⁵');
    expect(countUnpairedInBoxes(mn2.boxes)).toBe(5);

    let zn = buildSolutionOrbitals({ z: 30, charge: 0 });
    let zn1 = removeOneElectronStep(zn, { symbol: 'Zn' });
    expect(zn1.removedFrom.subKey).toBe('4s');
    let zn2 = removeOneElectronStep(zn1.boxes, { symbol: 'Zn' });
    expect(zn2.removedFrom.subKey).toBe('4s');
    expect(formatConfigFromBoxes(zn2.boxes)).toBe('[Ar] 3d¹⁰');
    expect(countUnpairedInBoxes(zn2.boxes)).toBe(0);

    // UI tách riêng 2 nhóm hàng thẻ chọn (Nguyên tử trung hòa & Ion) + kiểm tra As/Br & câu chữ mới
    const { getByTestId, getByText, container } = render(
      <OrbitalGame
        items={ORBITAL_G10_ITEMS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={true}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
        initialTab="ao"
      />,
    );
    expect(getByTestId('orbital-neutral-group').textContent).toContain('Nguyên tử trung hòa (22)');
    expect(getByTestId('orbital-ion-group').textContent).toContain('Ion (10)');
    expect(container.textContent).toContain('6 ion chuyển tiếp hiển thị ở bộ lọc Tất cả / Lớp 12');

    // Chọn As (Z=33) → tự mở 4p và điền Đáp án mẫu đúng 33 / 33 e
    const asBtn = Array.from(getByTestId('orbital-neutral-group').querySelectorAll('button')).find((b) =>
      b.textContent?.includes('As') && b.textContent?.includes('Z=33'),
    );
    fireEvent.click(asBtn);
    expect(getByTestId('orbital-subshell-4p')).toBeTruthy();
    fireEvent.click(getByText('Đáp án mẫu'));
    expect(getByTestId('orbital-e-counter').textContent).toContain('33 / 33 e');

    // Kiểm tra câu chữ mới trong Sơ đồ năng lượng
    fireEvent.click(getByTestId('orbital-energy-diagram-btn'));
    expect(getByTestId('orbital-energy-diagram-panel').textContent).toContain('Quy tắc điền (xét AO trống): E(4s) < E(3d)');
    fireEvent.click(getByTestId('energy-state-occupied'));
    expect(getByTestId('orbital-energy-diagram-panel').textContent).toContain('có 4p thì mất 4p → 4s → 3d như Ge, As, Br');
  });

  it('Mô phỏng ion 2 chiều (+1e nhận e / −1e rút e): Br → Br⁻ (36e, 0e độc thân), As → As³⁻, Ge → Ge⁻ (Hund 3e độc thân) & Fe → Fe²⁺ → +1e trả đúng về 4s¹', () => {
    // 1. Unit test addOneElectronStep cho Br → Br⁻, As → As³⁻, Ge → Ge⁻
    const br0 = buildSolutionOrbitals({ z: 35, charge: 0 });
    const br1 = addOneElectronStep(br0, { z: 35, symbol: 'Br' });
    expect(br1.ok).toBe(true);
    expect(br1.addedTo.subKey).toBe('4p');
    expect(formatConfigFromBoxes(br1.boxes)).toBe('[Ar] 3d¹⁰ 4s² 4p⁶');
    expect(countUnpairedInBoxes(br1.boxes)).toBe(0);
    // Trần tối đa 36e (4p⁶) không tràn thêm
    expect(addOneElectronStep(br1.boxes, { z: 35, symbol: 'Br' }).ok).toBe(false);

    let asB = buildSolutionOrbitals({ z: 33, charge: 0 });
    for (let k = 0; k < 3; k++) {
      asB = addOneElectronStep(asB, { z: 33, symbol: 'As' }).boxes;
    }
    expect(formatConfigFromBoxes(asB)).toBe('[Ar] 3d¹⁰ 4s² 4p⁶');
    expect(countUnpairedInBoxes(asB)).toBe(0);

    const ge0 = buildSolutionOrbitals({ z: 32, charge: 0 });
    const ge1 = addOneElectronStep(ge0, { z: 32, symbol: 'Ge' });
    expect(ge1.boxes['4p']).toEqual([1, 1, 1]);
    expect(countUnpairedInBoxes(ge1.boxes)).toBe(3);

    // 2. Tương tác UI 2 chiều: Br → +1e → Br⁻ (ghi chú xanh đạt khí hiếm bền) → −1e về Br; Fe → Fe²⁺ → +1e trả đúng về 4s¹ (KHÔNG vào 3d⁷)
    const { getByTestId, queryByTestId } = render(
      <OrbitalGame
        items={ORBITAL_G10_ITEMS}
        onScore={vi.fn()}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
        onResetFilter={vi.fn()}
        gradeFilter="10"
        initialTab="ao"
      />,
    );

    const pickNeutral = (sym) => {
      const btn = Array.from(getByTestId('orbital-neutral-group').querySelectorAll('button')).find((b) =>
        b.querySelector('span')?.textContent === sym,
      );
      expect(btn).toBeTruthy();
      fireEvent.click(btn);
    };

    // Br → Br⁻
    pickNeutral('Br');
    fireEvent.click(getByTestId('orbital-ion-sim-toggle'));
    fireEvent.click(getByTestId('orbital-sim-restore-btn'));
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Br⁻');
    expect(getByTestId('orbital-sim-config').textContent).toBe('[Ar] 3d¹⁰ 4s² 4p⁶');
    expect(getByTestId('orbital-sim-stats').textContent).toContain('36e · 0e độc thân');
    expect(getByTestId('orbital-sim-stable-note').textContent).toContain('Đạt cấu hình khí hiếm bền');
    expect(queryByTestId('orbital-sim-soft-warning')).toBeNull();
    // −1e tháo ngược lại về Br
    fireEvent.click(getByTestId('orbital-sim-remove-btn'));
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Br');

    // Ge → Ge⁻ (cảnh báo vàng nhẹ)
    pickNeutral('Ge');
    fireEvent.click(getByTestId('orbital-ion-sim-toggle'));
    fireEvent.click(getByTestId('orbital-sim-restore-btn'));
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Ge⁻');
    expect(getByTestId('orbital-sim-stats').textContent).toContain('33e · 3e độc thân');
    expect(getByTestId('orbital-sim-soft-warning').textContent).toContain('ít gặp trong thực tế');

    // Fe → Fe²⁺ ([Ar] 3d⁶) → +1e trả đúng về [Ar] 3d⁶ 4s¹ (KHÔNG điền vào 3d⁷)
    pickNeutral('Fe');
    fireEvent.click(getByTestId('orbital-ion-sim-toggle'));
    fireEvent.click(getByTestId('orbital-sim-remove-btn'));
    fireEvent.click(getByTestId('orbital-sim-remove-btn'));
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Fe²⁺');
    expect(getByTestId('orbital-sim-config').textContent).toBe('[Ar] 3d⁶');
    fireEvent.click(getByTestId('orbital-sim-restore-btn'));
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Fe⁺');
    expect(getByTestId('orbital-sim-config').textContent).toBe('[Ar] 3d⁶ 4s¹');

    // Cu → Cu⁻ (vào 4s) → Cu²⁻ (vào 4p) → tháo về Cu⁻ (giữ hiển thị 3 ô 4p trống + nhãn ↗ −1e từ 4p) → tháo về Cu (rút từ 4s, tự ẩn 4p)
    pickNeutral('Cu');
    fireEvent.click(getByTestId('orbital-ion-sim-toggle'));
    fireEvent.click(getByTestId('orbital-sim-restore-btn')); // Cu⁻ ([Ar] 3d¹⁰ 4s²)
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Cu⁻');
    expect(getByTestId('orbital-sim-note').textContent).toContain('4s');
    fireEvent.click(getByTestId('orbital-sim-restore-btn')); // Cu²⁻ ([Ar] 3d¹⁰ 4s² 4p¹)
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Cu²⁻');
    expect(getByTestId('orbital-subshell-4p')).toBeTruthy();
    fireEvent.click(getByTestId('orbital-sim-remove-btn')); // Cu²⁻ → Cu⁻: tháo từ 4p, vẫn giữ 3 ô 4p trống
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Cu⁻');
    expect(getByTestId('orbital-sim-note').textContent).toContain('↗ −1e từ 4p');
    expect(getByTestId('orbital-sim-note').textContent).toContain('4p hiện đã trống');
    expect(getByTestId('orbital-subshell-4p')).toBeTruthy();
    fireEvent.click(getByTestId('orbital-sim-remove-btn')); // Cu⁻ → Cu: tháo từ 4s, không nhầm 4p
    expect(getByTestId('orbital-sim-ion-symbol').textContent).toBe('Cu');
    expect(getByTestId('orbital-sim-note').textContent).toContain('↗ −1e từ 4s');
    expect(queryByTestId('orbital-subshell-4p')).toBeNull();
  });
});
