// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { Ch1AtomicGuideAndStepsPanel, Ch2PeriodicTrapsPanel } from '../components/shared/Grade10StagePanels';
import PeriodicTrendGame from '../components/games/PeriodicTrendGame/PeriodicTrendGame';
import BondComparisonPanel from '../components/games/BondComparisonPanel';
import { IntermolecularTheoryPanel } from '../components/games/IntermolecularGame';
import HybridLessonPanel from '../components/games/HybridLessonPanel';
import RedoxLesson15Panel from '../components/games/RedoxLesson15Panel';
import HalogenTheoryFourStep from '../components/games/HalogenTheoryFourStep';
import { DATA_PERIODIC_TREND } from '../data/index';
import { TeacherSessionContext } from '../utils/worksheetContext';

afterEach(() => {
  cleanup();
});

describe('Phần 4 — Bổ sung hình minh họa trong các tab Lý thuyết lớp 10', () => {
  it('4.1 Ô lượng tử Ch. 1: có đủ HinhDongVi, HinhMuc, HinhHund và 4 khung 3D tĩnh AO s, px, py, pz bấm mở được 3D', () => {
    const opened = [];
    const view = render(
      <TeacherSessionContext.Provider value={{ onOpenChem3D: (m) => opened.push(m.id) }}>
        <Ch1AtomicGuideAndStepsPanel soundEnabled={false} />
      </TeacherSessionContext.Provider>,
    );
    expect(view.getByTestId('ch1-theory-dongvi-svg')).toBeTruthy();
    expect(view.getByTestId('ch1-theory-muc-svg')).toBeTruthy();
    expect(view.getByTestId('ch1-theory-hund-svg')).toBeTruthy();
    expect(view.getByTestId('ch1-static-3d-ao-s')).toBeTruthy();
    expect(view.getByTestId('ch1-static-3d-ao-px')).toBeTruthy();
    expect(view.getByTestId('ch1-static-3d-ao-py')).toBeTruthy();
    expect(view.getByTestId('ch1-static-3d-ao-pz')).toBeTruthy();

    // Bấm nút Phóng to trên khung 3D tương tác AO pz phải mở đúng mẫu đó
    const pzBtn = view.getByTestId('ch1-static-3d-ao-pz').querySelector('button[aria-label*="toàn màn hình"]');
    expect(pzBtn).toBeTruthy();
    fireEvent.click(pzBtn);
    expect(opened).toContain('ao_pz');
  });

  it('4.2 Bảng tuần hoàn (periodic-tab-theory): có đủ HinhBanKinh, HinhBanKinhIon, HinhAcidBase', () => {
    const view = render(
      <PeriodicTrendGame
        items={DATA_PERIODIC_TREND}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        globalStreak={0}
      />,
    );
    fireEvent.click(view.getByTestId('periodic-tab-theory'));
    expect(view.getByTestId('ch2-theory-bankinh-svg')).toBeTruthy();
    expect(view.getByTestId('ch2-theory-bankinh-ion-svg')).toBeTruthy();
    expect(view.getByTestId('ch2-theory-acidbase-svg')).toBeTruthy();
  });

  it('4.3 Lewis: tinh thể ion giòn dùng HinhGionSvg, thang t°nc có chú thích màu theo loại chất, đồ thị t°s gọn không tràn', () => {
    const view = render(<BondComparisonPanel subTab="mgo" soundEnabled={false} />);
    expect(view.getByTestId('ionic-brittle-svg')).toBeTruthy();
    expect(view.getByTestId('melting-type-legend').textContent).toContain('Hợp chất ion');
    expect(view.getByTestId('ionic-scale-legend')).toBeTruthy();
    cleanup();

    const boilView = render(<BondComparisonPanel subTab="boiling" soundEnabled={false} />);
    const boilSvg = boilView.getByTestId('boiling-line-chart-svg');
    expect(boilSvg.className.baseVal || '').not.toContain('min-w-[460px]');
  });

  it('4.4 Hydrogen & t° sôi: có HinhNuoc, khung 3D xoay được Nước/HF/Ethanol-Nước, HinhVdw 3 bước, HinhLuongCuc, HinhHeXe, 3D Pentane/Neopentane, HinhHaiLuc và HinhSoi HX', () => {
    const view = render(<IntermolecularTheoryPanel onStartPractice={() => {}} soundEnabled={false} />);
    expect(view.getByTestId('inter-theory-hinhnuoc-svg')).toBeTruthy();
    expect(view.getByTestId('inter-water-network-3d')).toBeTruthy();
    expect(view.getByTestId('inline-3d-tab-hbond_h2o_network')).toBeTruthy();
    expect(view.getByTestId('inline-3d-tab-hbond_hf_chain')).toBeTruthy();
    expect(view.getByTestId('inline-3d-tab-hbond_ethanol_water')).toBeTruthy();
    expect(view.queryByTestId('svg-h2o-tetrahedral')).toBeNull();
    expect(view.getByTestId('inter-theory-hx-soi-svg')).toBeTruthy();
    expect(view.getByTestId('svg-vdw-nature-general')).toBeTruthy();
    expect(view.getByTestId('inter-theory-luongcuc-svg')).toBeTruthy();
    expect(view.getByTestId('inter-theory-hexe-svg')).toBeTruthy();
    expect(view.getByTestId('inter-vdw-pentane-3d')).toBeTruthy();
    expect(view.getByTestId('inter-theory-hailuc-svg')).toBeTruthy();

    // Kiểm tra 3 bước của hinhVdw luôn khớp đúng với nút đang chọn (mở ra ở bước 1)
    expect(view.getByTestId('svg-vdw-nature-general').textContent).toContain('1. Electron phân bố đều');
    fireEvent.click(view.getByTestId('vdw-nature-state-shifted'));
    expect(view.getByTestId('svg-vdw-nature-general').textContent).toContain('2. Electron dồn sang một bên');
    fireEvent.click(view.getByTestId('vdw-nature-mode-general'));
    expect(view.getByTestId('svg-vdw-nature-general').textContent).toContain('3. Đầu δ− hút đầu δ+');
  });

  it('4.5 Xen phủ & Lai hóa: 4 hình XenPhu + 3D tĩnh sp/sp2/sp3 và VSEPR CH4/NH3/H2O', () => {
    const view = render(<HybridLessonPanel soundEnabled={false} />);
    expect(view.getByTestId('lesson-xenphu-ss')).toBeTruthy();
    expect(view.getByTestId('lesson-xenphu-sp')).toBeTruthy();
    expect(view.getByTestId('lesson-xenphu-pp')).toBeTruthy();
    expect(view.getByTestId('lesson-xenphu-pi')).toBeTruthy();

    fireEvent.click(view.getByText(/2\. Cơ chế Lai hóa/));
    expect(view.getByTestId('lesson-hyb-static-3d-sp')).toBeTruthy();
    expect(view.getByTestId('lesson-hyb-static-3d-sp²')).toBeTruthy();
    expect(view.getByTestId('lesson-hyb-static-3d-sp³')).toBeTruthy();

    fireEvent.click(view.getByText(/3\. Hiệu ứng ép góc VSEPR/));
    expect(view.getByTestId('lesson-vsepr-static-3d-hyb_sp3_ch4')).toBeTruthy();
    expect(view.getByTestId('lesson-vsepr-static-3d-hyb_sp3_nh3')).toBeTruthy();
    expect(view.getByTestId('lesson-vsepr-static-3d-hyb_sp3_h2o')).toBeTruthy();
  });

  it('4.6 Bài 15 Cân bằng PT: dùng HinhZnCuSvg và thang số oxi hóa N/S + Fe/Cl', () => {
    const view = render(<RedoxLesson15Panel soundEnabled={false} />);
    expect(view.getByTestId('lesson15-zncu-svg')).toBeTruthy();
    expect(view.getByTestId('lesson15-sooxi-ns-svg')).toBeTruthy();
    expect(view.getByTestId('lesson15-sooxi-fecl-svg')).toBeTruthy();
    expect(view.getByTestId('lesson15-sooxi-fecl-svg').textContent).toContain('+8/3');
  });

  it('4.8 Lab Chương 7: có HinhHalogenSvg, HinhHexaneSvg và HinhKetTuaSvg', () => {
    const view = render(<HalogenTheoryFourStep soundEnabled={false} />);
    expect(view.getByTestId('ch7-theory-halogen-svg')).toBeTruthy();
    expect(view.getByTestId('ch7-hexane-diagram-svg')).toBeTruthy();
    fireEvent.click(view.getByTestId('ch7-branch-b'));
    expect(view.getByTestId('ch7-theory-kettua-svg')).toBeTruthy();
  });

  it('4.9 Bẫy hay gặp: hình minh họa chỉ hiện SAU khi học sinh trả lời hoặc bấm xem bản chất', () => {
    const view = render(<Ch2PeriodicTrapsPanel soundEnabled={false} />);
    // Trước khi trả lời/mở: chưa hiện hình bán kính ion (tránh lộ đáp án)
    expect(view.queryByTestId('trap-diag-bankinh-ion')).toBeNull();
    // Chọn 1 đáp án ở Bẫy 3 -> hiện giải thích kèm hình
    fireEvent.click(view.getByTestId('ch2-traps-panel-card-3-opt-1'));
    expect(view.getByTestId('trap-diag-bankinh-ion')).toBeTruthy();
  });
});
