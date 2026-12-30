// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import {
  MAU_E,
  MAU_HAT,
  CHAT_ION,
  CHAT_CHUNG,
  trangThaiIon,
  trangThaiChung,
} from '../data/kho/hoatHoaLienKet';
import { DATA_LEWIS_GRADE_7 } from '../data/grade7ReusedData';
import { ATOM_BUILD_ELEMENTS } from '../data/atomBuildData';
import { TeacherSessionContext } from '../utils/worksheetContext';
import BondAnimationPlayer from '../components/shared/BondAnimationPlayer';
import LewisBondTheoryPanel from '../components/games/LewisBondTheoryPanel';
import Grade7BondingPanel from '../components/games/Grade7BondingPanel';
import AtomBuildGame from '../components/games/AtomBuildGame';
import { HinhPhanCucSvg, HinhZnCuSvg } from '../components/shared/Grade10TheoryDiagrams';

describe('PROMPT CHEMGAMES-KHO-3 (B7) – Hoạt họa liên kết & Quy ước màu electron', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('Cả 13 chất: tổng số electron vẽ ra không đổi ở mọi t (bước 0,05 từ 0 đến 1)', () => {
    const ionKeys = Object.keys(CHAT_ION);
    const chungKeys = Object.keys(CHAT_CHUNG);
    expect(ionKeys.length + chungKeys.length).toBe(13);

    const steps = Array.from({ length: 21 }, (_, i) => Number((i * 0.05).toFixed(2)));

    for (const ma of ionKeys) {
      let expectedTotal = null;
      for (const tVal of steps) {
        const { container, unmount } = render(
          <BondAnimationPlayer kind="ion" ma={ma} controlledT={tVal} />,
        );
        const count = container.querySelectorAll('[data-bond-electron="true"]').length;
        if (expectedTotal === null) expectedTotal = count;
        expect(count, `Ion ${ma} ở t=${tVal}`).toBe(expectedTotal);
        unmount();
      }
    }

    for (const ma of chungKeys) {
      let expectedTotal = null;
      for (const tVal of steps) {
        const { container, unmount } = render(
          <BondAnimationPlayer kind="chung" ma={ma} controlledT={tVal} />,
        );
        const count = container.querySelectorAll('[data-bond-electron="true"]').length;
        if (expectedTotal === null) expectedTotal = count;
        expect(count, `CHT ${ma} ở t=${tVal}`).toBe(expectedTotal);
        unmount();
      }
    }
  });

  it('Liên kết ion ở t = 1: số electron quanh mỗi ion bằng đúng số e trong dòng "p · e"', () => {
    for (const ma of Object.keys(CHAT_ION)) {
      const state = trangThaiIon(ma, 1);
      const { container, unmount } = render(
        <BondAnimationPlayer kind="ion" ma={ma} controlledT={1} />,
      );

      // Đếm số electron thuộc mỗi ion ở t = 1: e có sẵn của ion đó + electron chuyển có đích (den) thuộc vòng ngoài ion đó
      state.nguyenTu.forEach((nt, idx) => {
        const match = nt.dem.match(/(\d+)p\s*·\s*(\d+)e/);
        expect(match, `Dòng đếm không hợp lệ ở ${ma}[${idx}]: ${nt.dem}`).toBeTruthy();
        const labelE = Number(match[2]);

        const ownCount = container.querySelectorAll(
          `[data-bond-electron="true"][data-owner-index="${idx}"]`,
        ).length;
        const receivedCount = CHAT_ION[ma].chuyen.filter((ch) => ch[2] === idx).length;
        expect(ownCount + receivedCount, `${ma} ion ${nt.nhan}`).toBe(labelE);

        // Kiểm tra thêm hình học: ở t = 1, mỗi electron chuyển nằm đúng trên vòng vỏ đang hiện (mo > 0.5) của ion nhận
        const visibleRings = nt.vong.filter((v) => v.mo > 0.5);
        const rOuterActive = visibleRings[visibleRings.length - 1].r;
        const arrivedOnThisIon = state.electron.filter((el) => {
          const dist = Math.hypot(el.p[0] - nt.cx, el.p[1] - nt.cy);
          return Math.abs(dist - rOuterActive) < 2;
        }).length;
        expect(arrivedOnThisIon, `${ma} vị trí electron chuyển tới ${nt.nhan}`).toBe(receivedCount);
      });

      unmount();
    }
  });

  it('Electron do Na nhường vẫn mang màu MAU_E.Na khi đã chuyển sang Cl (hoạt họa & 4 loại Liên kết)', () => {
    const { container, unmount } = render(
      <BondAnimationPlayer kind="ion" ma="NaCl" controlledT={1} />,
    );
    const transferred = container.querySelectorAll('[data-transfer-electron="true"]');
    expect(transferred).toHaveLength(1);
    expect(transferred[0].getAttribute('fill')).toBe(MAU_E.Na);
    unmount();

    // Tab 3 "4 loại Liên kết" (HinhPhanCucSvg mode=2): 7 chấm màu Cl + 1 chấm màu Na
    const { container: c4 } = render(<HinhPhanCucSvg mode={2} />);
    const dots = Array.from(c4.querySelectorAll('[data-octet-dot="true"] circle'));
    expect(dots).toHaveLength(8);
    const naDots = dots.filter((d) => d.getAttribute('fill') === MAU_E.Na);
    const clDots = dots.filter((d) => d.getAttribute('fill') === MAU_E.Cl);
    expect(naDots).toHaveLength(1);
    expect(clDots).toHaveLength(7);
  });

  it('Dựng nguyên tử và chế độ Đoán nguyên tố dùng MAU_HAT.e (#FF9F0A) viền #1B263B', () => {
    const items = ATOM_BUILD_ELEMENTS.slice(0, 4).map((el, i) => ({
      id: `ab_test_${i}`,
      gameId: 'atom_build',
      grade: 7,
      chapterId: 'k7_c1',
      lesson: 'k7_b2',
      difficulty: 1,
      title: `Dựng ${el.name}`,
      z: el.z,
      element: el,
    }));

    const { container } = render(
      <AtomBuildGame items={items} onScore={() => {}} soundEnabled={false} gradeFilter="7" />,
    );

    // Gõ 1 electron vào lớp 1 ở chế độ Dựng nguyên tử
    fireEvent.change(screen.getByTestId('atom-shell-0-input'), { target: { value: '1' } });
    const buildElectrons = container.querySelectorAll('[data-testid="atom-build-svg-electron"]');
    expect(buildElectrons.length).toBeGreaterThan(0);
    expect(buildElectrons[0].getAttribute('fill')).toBe(MAU_HAT.e);
    expect(buildElectrons[0].getAttribute('stroke')).toBe('#1B263B');

    // Chuyển sang chế độ Đoán nguyên tố
    fireEvent.click(screen.getByTestId('atom-mode-guess'));
    const guessElectrons = container.querySelectorAll('[data-testid="atom-guess-svg-electron"]');
    expect(guessElectrons.length).toBeGreaterThan(0);
    expect(guessElectrons[0].getAttribute('fill')).toBe(MAU_HAT.e);
    expect(guessElectrons[0].getAttribute('stroke')).toBe('#1B263B');
  });

  it('Bấm nút chính thì t tăng qua requestAnimationFrame và dừng đúng ở 1', () => {
    let rafQueue = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafQueue.push(cb);
      return rafQueue.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {
      rafQueue = [];
    });

    render(<BondAnimationPlayer kind="ion" ma="NaCl" showEquations />);
    const playBtn = screen.getByTestId('bond-anim-play-btn');
    expect(playBtn.textContent).toBe('Xem electron chuyển');
    expect(Number(screen.getByTestId('bond-anim-slider').value)).toBe(0);

    fireEvent.click(playBtn);
    expect(playBtn.textContent).toBe('Dừng');

    // Giả lập các frame mỗi 100ms chạy hết 5000ms (từ 0 lên 1)
    let now = 0;
    for (let step = 0; step < 60 && rafQueue.length > 0; step += 1) {
      const cb = rafQueue.shift();
      now += 100;
      act(() => {
        cb(now);
      });
    }

    expect(Number(screen.getByTestId('bond-anim-slider').value)).toBe(1);
    expect(screen.getByTestId('bond-anim-play-btn').textContent).toBe('Xem lại');
    expect(screen.getByTestId('bond-anim-equations')).toBeTruthy();
  });

  it('Liên kết lớp 7: học sinh chưa trả lời không thấy nút xem hoạt họa; trả lời xong thì thấy và không có 3 dòng pt', () => {
    render(
      <TeacherSessionContext.Provider value={{ isStudentView: true, isTeacher: false }}>
        <Grade7BondingPanel
          items={DATA_LEWIS_GRADE_7}
          onScore={() => {}}
          soundEnabled={false}
          teacherMode={false}
        />
      </TeacherSessionContext.Provider>,
    );

    expect(screen.queryByTestId('bond-anim-play-btn')).toBeNull();
    expect(screen.queryByTestId('bond-anim-slider')).toBeNull();

    // Trả lời câu 1 + kiểm tra
    fireEvent.click(screen.getByTestId('g7-bond-kind-ionic'));
    fireEvent.click(screen.getByTestId('g7-bond-check'));
    expect(screen.queryByTestId('bond-anim-play-btn')).toBeNull();

    // Trả lời câu 2 + kiểm tra
    fireEvent.click(screen.getByTestId('g7-bond-detail-0'));
    fireEvent.click(screen.getByTestId('g7-bond-check'));

    // Sau khi nộp, học sinh thấy nút xem hoạt họa, bấm "Sau" không hiện 3 dòng pt ion của lớp 10
    expect(screen.getByTestId('bond-anim-play-btn')).toBeTruthy();
    fireEvent.click(screen.getByTestId('g7-bond-next-step'));
    expect(screen.queryByTestId('bond-anim-equations')).toBeNull();
  });

  it('Lewis Tab 1: chọn Na₂O ẩn nút Mở trên Bảng vẽ; bảng đếm e có chấm màu MAU_E; hình Zn + CuSO₄ dùng MAU_E.Zn', () => {
    const opened = [];
    const { unmount } = render(
      <LewisBondTheoryPanel
        soundEnabled={false}
        onOpenOnBoard={(f, mode) => opened.push({ f, mode })}
      />,
    );
    expect(screen.getByTestId('lewis-theory-open-board-btn')).toBeTruthy();
    expect(screen.getByTestId('lewis-table-dot-Na')).toBeTruthy();
    expect(screen.getByTestId('lewis-table-dot-Cl')).toBeTruthy();

    fireEvent.click(screen.getByTestId('lewis-theory-pick-Na2O'));
    expect(screen.queryByTestId('lewis-theory-open-board-btn')).toBeNull();

    fireEvent.click(screen.getByTestId('lewis-mech-covalent'));
    fireEvent.click(screen.getByTestId('lewis-theory-pick-H2O'));
    expect(screen.getByTestId('lewis-theory-open-board-btn').textContent).toContain('H₂O');
    unmount();

    const { container } = render(<HinhZnCuSvg />);
    const html = container.innerHTML;
    expect(html).toContain(MAU_E.Zn);
  });

  it('GOP-CHUNG-3: mọi electron nằm đúng trên vòng (sai số < 0,01), t = 1 cách nhau >= 11,9 và e chung nằm trong/trên vòng ngoài cả hai nguyên tử', () => {
    const steps = Array.from({ length: 51 }, (_, i) => Number((i * 0.02).toFixed(2)));

    // 1. Mọi chất trong CHAT_CHUNG
    for (const ma of Object.keys(CHAT_CHUNG)) {
      for (const t of steps) {
        const st = trangThaiChung(ma, t);
        for (let ei = 0; ei < st.e.length; ei += 1) {
          const el = st.e[ei];
          const outerOnly = el.loai === 'chung' || el.loai === 'rieng';
          let minDiff = Infinity;
          for (const a of st.nguyenTu) {
            const rings = outerOnly ? [a.vong[a.vong.length - 1]] : a.vong;
            for (const r of rings) {
              const diff = Math.abs(Math.hypot(el.p[0] - a.cx, el.p[1] - a.cy) - r);
              if (diff < minDiff) minDiff = diff;
            }
          }
          expect(
            minDiff,
            `CHAT_CHUNG ${ma} t=${t} e[${ei}] (${el.loai}): lệch vòng ${minDiff.toFixed(4)}`,
          ).toBeLessThan(0.01);
        }
      }

      // Tại t = 1: hai electron bất kỳ cách nhau >= 11,9; mỗi e chung nằm trong hoặc trên vòng ngoài của cả hai nguyên tử
      const st1 = trangThaiChung(ma, 1);
      for (let i = 0; i < st1.e.length; i += 1) {
        for (let j = i + 1; j < st1.e.length; j += 1) {
          const d = Math.hypot(st1.e[i].p[0] - st1.e[j].p[0], st1.e[i].p[1] - st1.e[j].p[1]);
          expect(
            d,
            `CHAT_CHUNG ${ma} t=1: e[${i}] và e[${j}] cách nhau ${d.toFixed(3)} < 11.9`,
          ).toBeGreaterThanOrEqual(11.9);
        }
      }

      const center = st1.nguyenTu[0];
      const rCenter = center.vong[center.vong.length - 1];
      for (let ei = 0; ei < st1.e.length; ei += 1) {
        const el = st1.e[ei];
        if (el.loai !== 'chung') continue;
        const dCenter = Math.hypot(el.p[0] - center.cx, el.p[1] - center.cy);
        expect(
          dCenter,
          `CHAT_CHUNG ${ma} t=1 e chung [${ei}]: ngoài vòng tâm (${dCenter.toFixed(3)} > ${rCenter})`,
        ).toBeLessThanOrEqual(rCenter + 1e-6);

        const inNeighbor = st1.nguyenTu.slice(1).some((b) => {
          const rB = b.vong[b.vong.length - 1];
          return Math.hypot(el.p[0] - b.cx, el.p[1] - b.cy) <= rB + 1e-6;
        });
        expect(
          inNeighbor,
          `CHAT_CHUNG ${ma} t=1 e chung [${ei}]: không nằm trong/trên vòng nguyên tử bên cạnh`,
        ).toBe(true);
      }
    }

    // 2. Mọi chất trong CHAT_ION
    for (const ma of Object.keys(CHAT_ION)) {
      for (const t of steps) {
        const st = trangThaiIon(ma, t);
        // Electron gắn trên nguyên tử luôn nằm trên một vòng của nguyên tử đó
        for (const a of st.nguyenTu) {
          for (let ei = 0; ei < a.e.length; ei += 1) {
            const el = a.e[ei];
            const minDiff = Math.min(
              ...a.vong.map((v) => Math.abs(Math.hypot(el.p[0] - a.cx, el.p[1] - a.cy) - v.r)),
            );
            expect(
              minDiff,
              `CHAT_ION ${ma} t=${t} ${a.kh} e[${ei}]: lệch vòng ${minDiff.toFixed(4)}`,
            ).toBeLessThan(0.01);
          }
        }
        // Electron chuyển khi KHÔNG đang bay (t <= 0,15 hoặc t >= 0,6) phải nằm trên vòng ngoài cùng
        if (t <= 0.15 + 1e-9 || t >= 0.6 - 1e-9) {
          for (let ei = 0; ei < st.electron.length; ei += 1) {
            const el = st.electron[ei];
            const minDiff = Math.min(
              ...st.nguyenTu.map((a) => {
                const rOut = a.vong[a.vong.length - 1].r;
                return Math.abs(Math.hypot(el.p[0] - a.cx, el.p[1] - a.cy) - rOut);
              }),
            );
            expect(
              minDiff,
              `CHAT_ION ${ma} t=${t} e chuyển [${ei}]: lệch vòng ngoài ${minDiff.toFixed(4)}`,
            ).toBeLessThan(0.01);
          }
        }
      }

      // Tại t = 1: hai electron bất kỳ cách nhau >= 11,9
      const st1 = trangThaiIon(ma, 1);
      const allPts = [
        ...st1.nguyenTu.flatMap((a) => a.e.map((el) => el.p)),
        ...st1.electron.map((el) => el.p),
      ];
      for (let i = 0; i < allPts.length; i += 1) {
        for (let j = i + 1; j < allPts.length; j += 1) {
          const d = Math.hypot(allPts[i][0] - allPts[j][0], allPts[i][1] - allPts[j][1]);
          expect(
            d,
            `CHAT_ION ${ma} t=1: e[${i}] và e[${j}] cách nhau ${d.toFixed(3)} < 11.9`,
          ).toBeGreaterThanOrEqual(11.9);
        }
      }
    }
  });
});
