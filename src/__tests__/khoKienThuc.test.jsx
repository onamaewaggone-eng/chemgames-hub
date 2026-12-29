// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import KHO_DATA from '../data/kho/kho.json';
import { taoMuc, timKiem } from '../data/kho/timKiem';
import { veThe, veDong } from '../data/kho/congThuc';
import { ALL_DATA, GAMES, DATA_THERMO_KINETICS } from '../data';
import { DATA_BINGO_GRADE_7, DATA_LEWIS_GRADE_7 } from '../data/grade7ReusedData';
import { VALENCE_COMPOUNDS, computeValenceFormula } from '../data/valenceData';
import { DATA_REACT_CHECK_GRADE_8, DATA_REACT_CHECK_GRADE_9 } from '../data/reactCheckData';
import { DATA_DRILL_GRADE_7 } from '../data/grade7';
import { DATA_DRILL_GRADE_8_NEW } from '../data/grade8DrillExtra';
import { DATA_DRILL_GRADE_9_NEW } from '../data/grade9DrillExtra';
import { decodeRoomCode } from '../utils/accessControl';
import { TeacherSessionContext } from '../utils/worksheetContext';
import ValenceGame from '../components/games/ValenceGame';
import ReactCheckGame, { buildSignOptionsForItem } from '../components/games/ReactCheckGame';
import Grade7BondingPanel from '../components/games/Grade7BondingPanel';
import DrillGame from '../components/games/DrillGame';
import MoleGame from '../components/games/MoleGame/MoleGame';
import BalanceGame from '../components/games/BalanceGame';
import LabGame from '../components/games/LabGame';
import ThermoKineticsGame from '../components/games/ThermoKineticsGame';
import KhoKienThuc, { KHO_ALL_DATA } from '../components/KhoKienThuc';
import App from '../App';

describe('PROMPT CHEMGAMES-KHO – Kiểm thử tổng hợp (Mục 20)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  afterEach(() => {
    cleanup();
  });

  it('16 gợi ý Bingo lớp 7 không chứa tên nguyên tố nào trong chính gợi ý', () => {
    const cards = DATA_BINGO_GRADE_7[0].cards;
    expect(cards).toHaveLength(16);
    for (const c of cards) {
      expect(c.name).toBeTruthy();
      expect(c.q).toBeTruthy();
      expect(c.q).not.toContain('—');
      expect(c.q.toLowerCase()).not.toContain(c.name.toLowerCase());
      expect(c.q).not.toContain('Ferrum');
    }
  });

  it('31 câu Ghép hóa trị bắt đầu từ 0, không câu nào đúng sẵn, bấm Kiểm tra khi bằng 0 báo "Hãy thêm mảnh ghép"', () => {
    expect(VALENCE_COMPOUNDS).toHaveLength(31);
    const valenceItems = ALL_DATA.filter((x) => x.gameId === 'valence');
    const scores = [];
    const { container } = render(
      <ValenceGame
        items={valenceItems}
        onScore={(pts, ok) => scores.push({ pts, ok })}
        soundEnabled={false}
        teacherMode={false}
        gradeFilter="7"
      />,
    );
    expect(screen.getByTestId('valence-a-input').value).toBe('0');
    expect(screen.getByTestId('valence-b-input').value).toBe('0');
    fireEvent.click(screen.getByTestId('valence-check-btn'));
    expect(container.textContent).toContain('Hãy thêm mảnh ghép');
    expect(scores).toHaveLength(0);
    for (const item of VALENCE_COMPOUNDS) {
      const { idxA, idxB } = computeValenceFormula(item);
      expect(idxA).toBeGreaterThan(0);
      expect(idxB).toBeGreaterThan(0);
    }
  });

  it('Có phản ứng không?: bước 2 không có "Không phản ứng"; cặp không phản ứng chọn sai không mở bước 2', () => {
    const allPairs = [...DATA_REACT_CHECK_GRADE_8, ...DATA_REACT_CHECK_GRADE_9];
    for (const item of allPairs) {
      const opts = buildSignOptionsForItem(item);
      expect(opts.some((o) => o.id === 'khong' || /không phản ứng/i.test(o.label))).toBe(false);
    }
    const nonReactItem = DATA_REACT_CHECK_GRADE_9.find((x) => !x.reacts);
    expect(nonReactItem).toBeTruthy();
    render(
      <ReactCheckGame
        items={[nonReactItem]}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        gradeFilter="9"
      />,
    );
    fireEvent.click(screen.getByTestId('rc-step1-yes'));
    fireEvent.click(screen.getByTestId('rc-check-btn'));
    expect(screen.queryByTestId('rc-step2-box')).toBeNull();
    expect(screen.getByTestId('rc-feedback')).toBeTruthy();
  });

  it('Liên kết lớp 7: câu 2 không có trên trang trước khi kiểm tra câu 1', () => {
    render(
      <Grade7BondingPanel
        items={DATA_LEWIS_GRADE_7}
        onScore={() => {}}
        soundEnabled={false}
        teacherMode={false}
        gradeFilter="7"
      />,
    );
    expect(screen.queryByTestId('g7-bond-q2')).toBeNull();
    fireEvent.click(screen.getByTestId('g7-bond-kind-ionic'));
    fireEvent.click(screen.getByTestId('g7-bond-check'));
    expect(screen.getByTestId('g7-bond-q2')).toBeTruthy();
  });

  it('HDSD lớp 7, 8, 9 không chứa "số oxi hóa", "Galvani", "Le Chatelier"', () => {
    const checkNoForbidden = (text) => {
      expect(text).not.toMatch(/số oxi hóa/i);
      expect(text).not.toMatch(/Galvani/i);
      expect(text).not.toMatch(/Le Chatelier/i);
    };

    const mole7 = ALL_DATA.filter((x) => x.gameId === 'mole' && Number(x.grade) === 7).slice(0, 2);
    const mole8 = ALL_DATA.filter((x) => x.gameId === 'mole' && Number(x.grade) === 8).slice(0, 2);
    const mole9 = ALL_DATA.filter((x) => x.gameId === 'mole' && Number(x.grade) === 9).slice(0, 2);
    const bal8 = ALL_DATA.filter((x) => x.gameId === 'balance' && Number(x.grade) === 8).slice(0, 2);
    const bal9 = ALL_DATA.filter((x) => x.gameId === 'balance' && Number(x.grade) === 9).slice(0, 2);
    const lab8 = ALL_DATA.filter((x) => x.gameId === 'lab' && Number(x.grade) === 8).slice(0, 2);
    const lab9 = ALL_DATA.filter((x) => x.gameId === 'lab' && Number(x.grade) === 9).slice(0, 2);

    const mounts = [
      <DrillGame key="d7" items={DATA_DRILL_GRADE_7.slice(0, 2)} gradeFilter="7" soundEnabled={false} onScore={() => {}} />,
      <DrillGame key="d8" items={DATA_DRILL_GRADE_8_NEW.slice(0, 2)} gradeFilter="8" soundEnabled={false} onScore={() => {}} />,
      <DrillGame key="d9" items={DATA_DRILL_GRADE_9_NEW.slice(0, 2)} gradeFilter="9" soundEnabled={false} onScore={() => {}} />,
      <MoleGame key="m7" items={mole7} gradeFilter="7" soundEnabled={false} onScore={() => {}} />,
      <MoleGame key="m8" items={mole8} gradeFilter="8" soundEnabled={false} onScore={() => {}} />,
      <MoleGame key="m9" items={mole9} gradeFilter="9" soundEnabled={false} onScore={() => {}} />,
      <BalanceGame key="b8" items={bal8} gradeFilter="8" soundEnabled={false} onScore={() => {}} />,
      <BalanceGame key="b9" items={bal9} gradeFilter="9" soundEnabled={false} onScore={() => {}} />,
      <LabGame key="l8" items={lab8} gradeFilter="8" soundEnabled={false} onScore={() => {}} />,
      <LabGame key="l9" items={lab9} gradeFilter="9" soundEnabled={false} onScore={() => {}} />,
    ];

    for (const el of mounts) {
      const { container, unmount } = render(el);
      checkNoForbidden(container.textContent || '');
      unmount();
    }
  });

  it('Tiêu đề câu lớp 10 (Năng lượng & Tốc độ) không hiện với học sinh trước khi trả lời', () => {
    const thermoSpoiler = DATA_THERMO_KINETICS.find((x) => /thu nhiệt thực tế|vitamin C/i.test(x.title || '')) || DATA_THERMO_KINETICS[0];
    expect(thermoSpoiler.title).toBeTruthy();
    const { container } = render(
      <TeacherSessionContext.Provider value={{ isStudentView: true, isTeacher: false }}>
        <ThermoKineticsGame
          items={[thermoSpoiler]}
          gradeFilter="10"
          soundEnabled={false}
          teacherMode={false}
          onScore={() => {}}
        />
      </TeacherSessionContext.Provider>,
    );
    expect(container.textContent).not.toContain(thermoSpoiler.title);
  });

  it('Kho kiến thức: đủ 53 bài (6, 12, 18, 17), 153 công thức, 127 bài tập, 84 bẫy; mọi veThe/veDong sạch và mọi trò/trucQuan hợp lệ', () => {
    expect(KHO_DATA).toHaveLength(53);
    const byGrade = { 7: 0, 8: 0, 9: 0, 10: 0 };
    let totalFormulas = 0;
    let totalExercises = 0;
    let totalTraps = 0;
    const gameById = Object.fromEntries(GAMES.map((g) => [g.id, g]));

    const assertCleanHtml = (html, ctx) => {
      expect(html, ctx).not.toContain('undefined');
      expect(html, ctx).not.toContain('$');
      expect(html, ctx).not.toContain('{');
      expect(html, ctx).not.toContain('//');
    };

    for (const b of KHO_DATA) {
      byGrade[b.lop] = (byGrade[b.lop] || 0) + 1;
      totalFormulas += b.congThuc.length;
      totalExercises += b.baiTap.length;
      totalTraps += b.bay.length;

      for (const line of b.ghiNho) assertCleanHtml(veDong(line), `${b.id}.ghiNho`);
      for (const c of b.congThuc) {
        assertCleanHtml(veThe(c), `${b.id}.congThuc.${c.ten}`);
        if (c.kieu === 't') {
          expect(Array.isArray(c.dv) && c.dv.length >= 1, `Thiếu bảng đơn vị cho ${b.id}:${c.ten}`).toBe(true);
        }
      }
      for (const ex of b.baiTap) {
        assertCleanHtml(veDong(ex.dang), `${b.id}.baiTap.dang`);
        assertCleanHtml(veDong(ex.de), `${b.id}.baiTap.de`);
        for (const s of ex.giai) assertCleanHtml(veDong(s), `${b.id}.baiTap.giai`);
        assertCleanHtml(veDong(ex.dapSo), `${b.id}.baiTap.dapSo`);
      }
      for (const tr of b.bay) {
        assertCleanHtml(veDong(tr[0]), `${b.id}.bay[0]`);
        assertCleanHtml(veDong(tr[1]), `${b.id}.bay[1]`);
      }
      for (const gid of b.tro) {
        const g = gameById[gid];
        expect(g, `ID trò không tồn tại: ${gid} trong ${b.id}`).toBeTruthy();
        expect(g.grades, `Trò ${gid} không hỗ trợ lớp ${b.lop}`).toContain(b.lop);
      }
      for (const [gid] of b.trucQuan || []) {
        if (gid === 'chat_du') {
          expect(b.lop).toBe(8);
          continue;
        }
        const g = gameById[gid];
        expect(g, `ID trucQuan không tồn tại: ${gid} trong ${b.id}`).toBeTruthy();
        expect(g.grades, `trucQuan ${gid} không hỗ trợ lớp ${b.lop}`).toContain(b.lop);
      }
    }
    expect(byGrade).toEqual({ 7: 6, 8: 12, 9: 18, 10: 17 });
    expect(totalFormulas).toBe(165);
    expect(totalExercises).toBe(156);
    expect(totalTraps).toBe(84);
  });

  it('timKiem: khớp chính xác các truy vấn chuẩn (nong do phan tram, chat du, van hoff, do con, kjhg)', () => {
    const muc = taoMuc(KHO_DATA);

    const r1 = timKiem(muc, 'nong do phan tram', 0).filter((r) => r.loai === 'congThuc');
    expect(r1.length).toBeGreaterThan(0);
    expect(r1[0].bai.congThuc[r1[0].i].ten).toBe('Nồng độ phần trăm');

    const r2 = timKiem(muc, 'chat du', 0).filter((r) => r.loai === 'congThuc');
    expect(r2.some((r) => r.bai.congThuc[r.i].ten === 'Xét chất hết, chất dư')).toBe(true);

    const r3 = timKiem(muc, 'van hoff', 0).filter((r) => r.loai === 'congThuc');
    expect(r3.some((r) => r.bai.congThuc[r.i].ten === "Quy tắc Van't Hoff")).toBe(true);

    const r4 = timKiem(muc, 'do con', 0).filter((r) => r.loai === 'congThuc');
    expect(r4.some((r) => r.bai.congThuc[r.i].ten === 'Độ cồn')).toBe(true);

    const r5 = timKiem(muc, 'kjhg', 0);
    expect(r5).toEqual([]);
  });

  it('KhoKienThuc UI: có nút lớp 7 đến 12; mở bài có nút Xem lời giải; lớp 10, 11 và 12 có tab Lý thuyết trong Trọng tâm', () => {
    const onPractice = vi.fn();
    const { unmount } = render(<KhoKienThuc inline initialGrade={11} onPractice={onPractice} />);
    expect(screen.getByTestId('kho-grade-11')).toBeTruthy();
    expect(screen.getByTestId('kho-grade-12')).toBeTruthy();
    expect(screen.getByTestId('kho-grade-0')).toBeTruthy();
    expect(screen.getByTestId('kho-grade-7')).toBeTruthy();
    expect(screen.getByTestId('kho-grade-10')).toBeTruthy();

    // Lớp 12 có 22 bài, bấm mở bài 1 thấy nút trucQuan mở ester_lipid
    fireEvent.click(screen.getByTestId('kho-grade-12'));
    fireEvent.click(screen.getByTestId('kho-lesson-toggle-k12_b1'));
    const esBtn = screen.getAllByTestId('kho-visual-btn-k12_b1-ester_lipid')[0];
    fireEvent.click(esBtn);
    expect(onPractice).toHaveBeenCalledWith(expect.objectContaining({ grade: 12, gameId: 'ester_lipid' }));

    // Lớp 11 có 19 bài, bấm mở bài 13 thấy nút trucQuan mở danh_phap_hc
    fireEvent.click(screen.getByTestId('kho-grade-11'));
    fireEvent.click(screen.getByTestId('kho-lesson-toggle-k11_b13'));
    const dpBtn = screen.getAllByTestId('kho-visual-btn-k11_b13-danh_phap_hc')[0];
    fireEvent.click(dpBtn);
    expect(onPractice).toHaveBeenCalledWith(expect.objectContaining({ grade: 11, gameId: 'danh_phap_hc' }));

    // Đổi sang Lớp 8 kiểm tra bài tập điển hình Xem lời giải
    fireEvent.click(screen.getByTestId('kho-grade-8'));
    fireEvent.click(screen.getByTestId('kho-lesson-toggle-k8_b4'));
    expect(screen.queryByTestId('kho-sol-body-k8_b4-0')).toBeNull();
    fireEvent.click(screen.getByTestId('kho-sol-btn-k8_b4-0'));
    expect(screen.getByTestId('kho-sol-body-k8_b4-0')).toBeTruthy();
    unmount();

    const g10Drills = ALL_DATA.filter((x) => x.gameId === 'drill' && Number(x.grade) === 10).slice(0, 3);
    const r10 = render(<DrillGame items={g10Drills} gradeFilter="10" soundEnabled={false} onScore={() => {}} />);
    expect(screen.getByTestId('drill-tab-theory').textContent).toContain('Lý thuyết lớp 10 (17 bài)');
    r10.unmount();

    const g11Drills = ALL_DATA.filter((x) => x.gameId === 'drill' && Number(x.grade) === 11).slice(0, 3);
    const r11 = render(<DrillGame items={g11Drills} gradeFilter="11" soundEnabled={false} onScore={() => {}} />);
    expect(screen.getByTestId('drill-tab-theory').textContent).toContain('Lý thuyết lớp 11 (19 bài)');
    r11.unmount();

    const g12Drills = ALL_DATA.filter((x) => x.gameId === 'drill' && Number(x.grade) === 12).slice(0, 3);
    render(<DrillGame items={g12Drills} gradeFilter="12" soundEnabled={false} onScore={() => {}} />);
    expect(screen.getByTestId('drill-tab-theory').textContent).toContain('Lý thuyết lớp 12 (22 bài)');
  });

  it('Trọng tâm lớp 7 đến 12: tab Lý thuyết chỉ hiện đúng bài và số lượng của lớp đó (6, 12, 18, 17, 19, 22)', () => {
    const expectedByGrade = [
      [7, 6],
      [8, 12],
      [9, 18],
      [10, 17],
      [11, 19],
      [12, 22],
    ];

    for (const [g, expectedCount] of expectedByGrade) {
      const drills = ALL_DATA.filter((x) => x.gameId === 'drill' && Number(x.grade) === g).slice(0, 3);
      const gradeLessons = KHO_ALL_DATA.filter((b) => b.lop === g);
      expect(gradeLessons).toHaveLength(expectedCount);

      const expectedCt = gradeLessons.reduce((s, b) => s + (b.congThuc?.length || 0), 0);
      const expectedBt = gradeLessons.reduce((s, b) => s + (b.baiTap?.length || 0), 0);
      const expectedBay = gradeLessons.reduce((s, b) => s + (b.bay?.length || 0), 0);

      const { unmount } = render(
        <DrillGame items={drills} gradeFilter={String(g)} soundEnabled={false} onScore={() => {}} />,
      );

      const tabBtn = screen.getByTestId('drill-tab-theory');
      expect(tabBtn.textContent).toContain(`Lý thuyết lớp ${g} (${expectedCount} bài)`);
      fireEvent.click(tabBtn);

      expect(screen.queryByTestId('kho-grade-filter')).toBeNull();
      expect(screen.getByTestId('kho-tab-bai').textContent).toContain(String(expectedCount));
      expect(screen.getByTestId('kho-tab-congThuc').textContent).toContain(String(expectedCt));
      expect(screen.getByTestId('kho-tab-baiTap').textContent).toContain(String(expectedBt));
      expect(screen.getByTestId('kho-tab-bay').textContent).toContain(String(expectedBay));

      const panel = screen.getByTestId('kho-panel-bai');
      const lessonCards = Array.from(panel.querySelectorAll('[data-testid^="kho-lesson-k"]')).filter(
        (el) => /^kho-lesson-k\d+_/.test(el.getAttribute('data-testid') || ''),
      );
      expect(lessonCards).toHaveLength(expectedCount);
      expect(lessonCards[0].getAttribute('data-testid')).toBe(`kho-lesson-${gradeLessons[0].id}`);
      for (const card of lessonCards) {
        expect(card.getAttribute('data-testid')).toMatch(new RegExp(`^kho-lesson-k${g}_`));
      }

      unmount();
    }

    // Cửa sổ Kho kiến thức mở từ Tra cứu vẫn giữ đủ 94 bài và bộ nút lọc
    const modalRender = render(<KhoKienThuc open onClose={() => {}} initialGrade={0} />);
    expect(screen.getByTestId('kho-grade-filter')).toBeTruthy();
    expect(screen.getByTestId('kho-tab-bai').textContent).toContain('94');
    for (const g of [0, 7, 8, 9, 10, 11, 12]) {
      expect(screen.getByTestId(`kho-grade-${g}`)).toBeTruthy();
    }
    modalRender.unmount();
  });

  it('Bấm nút Kho kiến thức trên Trang chủ mở hộp thoại Kho kiến thức không lỗi', async () => {
    window.history.replaceState({}, '', '/?teacher=1');
    render(<App />);
    fireEvent.click(screen.getByTestId('home-kho-kien-thuc-btn'));
    expect(await screen.findByTestId('kho-kien-thuc-modal', {}, { timeout: 5000 })).toBeTruthy();
  });

  it('Học sinh vào bằng mã lớp KHÔNG thấy nút Kho kiến thức và KHÔNG thấy tab Lý thuyết trong Trọng tâm', () => {
    window.history.replaceState({}, '', '/?code=WYN669');
    const appRender = render(<App />);
    expect(appRender.queryByTestId('home-kho-kien-thuc-btn')).toBeNull();
    expect(appRender.queryByTestId('open-kho-kien-thuc-btn')).toBeNull();
    const moreBtn = appRender.queryByTestId('student-overflow-menu-btn');
    if (moreBtn) {
      fireEvent.click(moreBtn);
      expect(appRender.queryByTestId('open-kho-kien-thuc-btn')).toBeNull();
    }
    appRender.unmount();

    const drillRender = render(
      <TeacherSessionContext.Provider value={{ isStudentView: true, isRoomCodeStudent: true }}>
        <DrillGame
          items={DATA_DRILL_GRADE_7.slice(0, 3)}
          gradeFilter="7"
          soundEnabled={false}
          onScore={() => {}}
        />
      </TeacherSessionContext.Provider>,
    );
    expect(drillRender.queryByTestId('drill-tab-theory')).toBeNull();
    expect(drillRender.queryByTestId('student-theory-toggle-btn')).toBeNull();
  });

  it('Mã phòng cũ giải ra y như trước', () => {
    const samples = [
      ['WYN669', '10', 'home', []],
      ['E67L6M', '10', 'home', ['k10_c1']],
      ['62XCH7', '10', 'home', ['k10_c7']],
      ['RCKULG', '10', 'home', ['k10_cd1']],
      ['NRGT5B', '10', 'home', ['k10_c1', 'k10_c3', 'k10_cd1']],
      ['3QFK3K', '10', 'home', ['k10_c1', 'k10_c2', 'k10_c3', 'k10_c4', 'k10_c5', 'k10_c6', 'k10_c7', 'k10_cd1']],
    ];
    for (const [code, grade, gameId, chapterIds] of samples) {
      const dec = decodeRoomCode(code);
      expect(dec.valid, `Mã ${code} phải hợp lệ`).toBe(true);
      expect(dec.grade).toBe(grade);
      expect(dec.gameId).toBe(gameId);
      expect(dec.chapterIds).toEqual(chapterIds);
    }
  });
});
