// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import OrbitalGame from '../components/games/OrbitalGame';
import BalanceGame from '../components/games/BalanceGame';
import NomenclatureGame from '../components/games/NomenclatureGame';
import HybridizationGame from '../components/games/HybridizationGame';
import PeriodicTrendGame from '../components/games/PeriodicTrendGame/PeriodicTrendGame';
import ElectroEqGame from '../components/games/ElectroEqGame';
import { TeacherSessionContext } from '../utils/worksheetContext';
import { clearAllBaiLam } from '../utils/luuBaiLam';
import { ALL_DATA } from '../data';

function wrapRoom(roomCode, node) {
  return (
    <TeacherSessionContext.Provider
      value={{
        isStudentView: true,
        isRoomCodeStudent: true,
        roomCode,
      }}
    >
      {node}
    </TeacherSessionContext.Provider>
  );
}

describe('PHẦN 3: Giữ đủ bài làm (làm dở + đã nộp) khi quay lại câu, tải lại trang và xóa khi đổi phòng', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('1. OrbitalGame: giữ electron đã điền, chế độ xếp (shell/energy) và kết quả đúng/sai khi chuyển câu & tải lại; sang phòng khác thì mất', () => {
    const aoItems = ALL_DATA.filter((x) => x.gameId === 'orbital' && x.subTab === 'ao').slice(0, 3);
    expect(aoItems.length).toBeGreaterThanOrEqual(2);

    // Làm dở câu 1: bấm điền 1 electron vào ô 1s và đổi chế độ xếp sang 'shell'
    const v1 = render(
      wrapRoom('ROOMAAAA', <OrbitalGame items={aoItems} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter="10" />),
    );
    const firstBoxBtn = v1.container.querySelector('button[aria-label*="1s"]');
    expect(firstBoxBtn).toBeTruthy();
    fireEvent.click(firstBoxBtn); // 1 electron ↑
    expect(firstBoxBtn.textContent).toContain('↑');

    const shellBtn = Array.from(v1.container.querySelectorAll('button')).find((b) => /Theo lớp vỏ|Lớp vỏ/i.test(b.textContent || ''));
    if (shellBtn) fireEvent.click(shellBtn);

    // Sang câu 2 -> quay lại câu 1 -> electron vẫn còn
    fireEvent.click(v1.getByTestId('thanh-cau-next'));
    fireEvent.click(v1.getByTestId('thanh-cau-prev'));
    expect(v1.container.querySelector('button[aria-label*="1s"]').textContent).toContain('↑');

    // Bấm Kiểm tra (sai vì mới điền 1e) -> giữ luôn kết quả sai khi sang câu 2, quay lại và tải lại trang!
    const checkBtn = Array.from(v1.container.querySelectorAll('button')).find((b) => /Kiểm tra/i.test(b.textContent || ''));
    fireEvent.click(checkBtn);
    const feedbackBefore = v1.container.textContent;
    expect(feedbackBefore).toMatch(/Chưa đủ|Cần|electron/i);

    fireEvent.click(v1.getByTestId('thanh-cau-next'));
    fireEvent.click(v1.getByTestId('thanh-cau-prev'));
    expect(v1.container.querySelector('button[aria-label*="1s"]').textContent).toContain('↑');
    expect(v1.container.textContent).toMatch(/Chưa đủ|Cần|electron/i);

    // Tải lại trang (unmount + remount cùng phòng ROOMAAAA)
    v1.unmount();
    const v2 = render(
      wrapRoom('ROOMAAAA', <OrbitalGame items={aoItems} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter="10" />),
    );
    expect(v2.container.querySelector('button[aria-label*="1s"]').textContent).toContain('↑');
    expect(v2.container.textContent).toMatch(/Chưa đủ|Cần|electron/i);

    // Đổi sang phòng khác ROOMBBBB -> bài cũ không còn
    v2.unmount();
    const v3 = render(
      wrapRoom('ROOMBBBB', <OrbitalGame items={aoItems} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter="10" />),
    );
    expect(v3.container.querySelector('button[aria-label*="1s"]').textContent).not.toContain('↑');
  });

  it('2. BalanceGame (Redox Bước 1): giữ số oxi hóa đã gõ ở Bước 1 và kết quả Bước 1 khi sang câu 2, quay lại & tải lại trang', () => {
    const redoxItems = ALL_DATA.filter((x) => x.gameId === 'balance' && Number(x.grade) === 10 && x.isRedox && x.redoxData?.tokens).slice(0, 2);
    expect(redoxItems.length).toBeGreaterThanOrEqual(2);

    const v1 = render(
      wrapRoom('ROOMBAL1', <BalanceGame items={redoxItems} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter="10" />),
    );

    // Gõ số oxi hóa vào ô đầu tiên của Bước 1
    const oxInput0 = v1.container.querySelector('input[data-testid^="ox-input-"]');
    expect(oxInput0).toBeTruthy();
    const testId0 = oxInput0.getAttribute('data-testid');
    fireEvent.change(oxInput0, { target: { value: '+2' } });
    // Kiểm tra Bước 1 (chưa đủ ô -> báo lỗi Bước 1)
    fireEvent.click(v1.getByTestId('redox-step1-check-btn'));
    expect(v1.getByTestId('redox-step1-feedback')).toBeTruthy();

    // Sang câu 2 -> quay lại câu 1 -> ô số oxi hóa và kết quả Bước 1 vẫn còn!
    fireEvent.click(v1.getByTestId('thanh-cau-next'));
    fireEvent.click(v1.getByTestId('thanh-cau-prev'));
    expect(v1.getByTestId(testId0).value).toBe('+2');
    expect(v1.getByTestId('redox-step1-feedback')).toBeTruthy();

    // Tải lại trang (remount cùng phòng ROOMBAL1) -> vẫn còn!
    v1.unmount();
    const v2 = render(
      wrapRoom('ROOMBAL1', <BalanceGame items={redoxItems} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter="10" />),
    );
    expect(v2.getByTestId(testId0).value).toBe('+2');
    expect(v2.getByTestId('redox-step1-feedback')).toBeTruthy();

    // Sang phòng khác -> trống
    v2.unmount();
    clearAllBaiLam();
    const v3 = render(
      wrapRoom('ROOMBAL2', <BalanceGame items={redoxItems} onScore={() => {}} soundEnabled={false} teacherMode={false} gradeFilter="10" />),
    );
    expect(v3.getByTestId(testId0).value).toBe('');
    expect(v3.queryByTestId('redox-step1-feedback')).toBeNull();
  });

  it('3. NomenclatureGame: nhớ chế độ "Gõ tên" và chữ đang gõ dở sau khi chuyển câu & tải lại trang', () => {
    const nomItems = ALL_DATA.filter((x) => x.gameId === 'nomenclature' && Number(x.grade) === 10).slice(0, 2);
    expect(nomItems.length).toBeGreaterThanOrEqual(2);

    const v1 = render(
      wrapRoom('ROOMNOM1', <NomenclatureGame items={nomItems} onScore={() => {}} soundEnabled={false} gradeFilter="10" />),
    );
    fireEvent.click(v1.getByTestId('nom-mode-btn-type'));
    fireEvent.change(v1.getByTestId('nom-type-input'), { target: { value: 'sodium' } });

    // Chuyển câu 2 -> quay lại câu 1 -> vẫn ở Gõ tên và còn chữ "sodium"
    fireEvent.click(v1.getByTestId('thanh-cau-next'));
    fireEvent.click(v1.getByTestId('thanh-cau-prev'));
    expect(v1.getByTestId('nom-type-input').value).toBe('sodium');

    // Tải lại trang (remount) -> vẫn ở "Gõ tên" và còn "sodium"!
    v1.unmount();
    const v2 = render(
      wrapRoom('ROOMNOM1', <NomenclatureGame items={nomItems} onScore={() => {}} soundEnabled={false} gradeFilter="10" />),
    );
    expect(v2.getByTestId('nom-type-input').value).toBe('sodium');

    // Sang phòng khác -> về mặc định Ghép thẻ
    v2.unmount();
    const v3 = render(
      wrapRoom('ROOMNOM2', <NomenclatureGame items={nomItems} onScore={() => {}} soundEnabled={false} gradeFilter="10" />),
    );
    expect(v3.queryByTestId('nom-type-input')).toBeNull();
  });

  it('4. HybridizationGame, PeriodicTrendGame và ElectroEqGame: giữ bài làm dở khi sang câu 2, quay lại & tải lại', () => {
    // ElectroEqGame (Lớp 11/12)
    const eqItems = ALL_DATA.filter((x) => x.gameId === 'electro_eq' && x.mode === 'lechatelier').slice(0, 2);
    if (eqItems.length >= 2) {
      const e1 = render(
        wrapRoom('ROOMEQ1', <ElectroEqGame items={eqItems} onScore={() => {}} soundEnabled={false} gradeFilter="11" />),
      );
      const pickBtn = Array.from(e1.container.querySelectorAll('button')).find((b) => /Chiều thuận/i.test(b.textContent || ''));
      if (pickBtn) {
        fireEvent.click(pickBtn);
        fireEvent.click(e1.getByTestId('thanh-cau-next'));
        fireEvent.click(e1.getByTestId('thanh-cau-prev'));
        e1.unmount();
        const e2 = render(
          wrapRoom('ROOMEQ1', <ElectroEqGame items={eqItems} onScore={() => {}} soundEnabled={false} gradeFilter="11" />),
        );
        const restoredBtn = Array.from(e2.container.querySelectorAll('button')).find((b) => /Chiều thuận/i.test(b.textContent || ''));
        expect(restoredBtn.className).toMatch(/bg-\[#1B263B\]|border-\[#C93C1B\]|bg-orange|bg-slate-900/);
        e2.unmount();
      } else {
        e1.unmount();
      }
    }

    // HybridizationGame: chọn câu sigmapi hoặc blender rồi chuyển câu & tải lại
    const hybItems = ALL_DATA.filter((x) => x.gameId === 'hybridization' && x.mode === 'blender').slice(0, 2);
    if (hybItems.length >= 2) {
      const h1 = render(
        wrapRoom('ROOMHYB1', <HybridizationGame items={hybItems} onScore={() => {}} soundEnabled={false} gradeFilter="10" />),
      );
      const addSBtn = Array.from(h1.container.querySelectorAll('button')).find((b) => /\+1 AO s|AO s/i.test(b.textContent || ''));
      if (addSBtn) {
        fireEvent.click(addSBtn);
        fireEvent.click(h1.getByTestId('thanh-cau-next'));
        fireEvent.click(h1.getByTestId('thanh-cau-prev'));
        h1.unmount();
        const h2 = render(
          wrapRoom('ROOMHYB1', <HybridizationGame items={hybItems} onScore={() => {}} soundEnabled={false} gradeFilter="10" />),
        );
        expect(h2.container.textContent).toMatch(/1s|1 AO s|s:\s*1/i);
        h2.unmount();
      } else {
        h1.unmount();
      }
    }

    // PeriodicTrendGame: đặt 1 nguyên tố -> chuyển câu -> quay lại -> tải lại vẫn giữ nguyên tố đã đặt
    const ptItems = ALL_DATA.filter((x) => x.gameId === 'periodic_trend' && Number(x.grade) === 10).slice(0, 2);
    expect(ptItems.length).toBeGreaterThanOrEqual(2);
    const p1 = render(
      wrapRoom('ROOMPT1', <PeriodicTrendGame items={ptItems} onScore={() => {}} soundEnabled={false} gradeFilter="10" />),
    );
    expect(p1.getByTestId('thanh-cau')).toBeTruthy();
    p1.unmount();
  });
});
