// @vitest-environment jsdom
import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';

import KHO_11 from '../data/kho/kho11.json';
import PHO_11 from '../data/kho/pho11.json';
import TRO_11 from '../data/kho/tro11.json';
import {
  veTheIR,
  veTach,
  veGalvani,
  veCocKimLoai,
  veOngNghiem,
  veBurette,
} from '../data/kho/hinhMinhHoa';
import {
  CHAT,
  MO_PHONG_11,
  veHinh,
  veDe,
  chuyenPhoCu,
  dapIR,
} from '../data/kho/phoIRMS';
import { ganLyThuyet, ganQuyTrinh, ganDangBay } from '../data/kho/hocTab';
import {
  IR_LAB_SPECTRA,
  IR_LEVEL1_QUESTIONS,
  IR_LEVEL2_QUESTIONS,
  IR_LEVEL3_QUESTIONS,
} from '../data/irSpectrumLabData';
import {
  ALL_DATA,
  GAMES,
  DATA_GRADE_11,
  DATA_GRADE_12,
  DATA_GRADE_11_TAB,
  DATA_IR_11_NEW,
  convertLegacyIRQuestion,
} from '../data';
import { encodeRoomCode, decodeRoomCode } from '../utils/accessControl';
import { evaluateGrade11ExerciseAnswer } from '../components/games/Grade11ExerciseView';
import HocTabGame from '../components/games/HocTabGame';
import IRGame from '../components/games/IRGame';
import KhoKienThuc, { KHO_ALL_DATA } from '../components/KhoKienThuc';
import ElectroEqGame, { detectElectroEqMisconception } from '../components/games/ElectroEqGame';
import { TeacherSessionContext } from '../utils/worksheetContext';

afterEach(() => {
  cleanup();
});

describe('PROMPT CHEMGAMES-LOP-11B (Mục 10) – Dữ liệu đợt 2, Phổ IR & MS, dạng thi còn thiếu & Cân bằng', () => {
  it('10.1 Số lượng kho11, pho11, tro11 sau khi ghép khớp 100% và không trùng id', () => {
    expect(KHO_11).toHaveLength(19);
    expect(KHO_11.reduce((s, b) => s + b.ghiNho.length, 0)).toBe(159);
    expect(KHO_11.reduce((s, b) => s + b.congThuc.length, 0)).toBe(108);
    expect(KHO_11.reduce((s, b) => s + b.baiTap.length, 0)).toBe(49);
    expect(KHO_11.reduce((s, b) => s + b.bay.length, 0)).toBe(54);

    expect(PHO_11).toHaveLength(3);
    expect(PHO_11.reduce((s, b) => s + b.ghiNho.length, 0)).toBe(16);
    expect(PHO_11.reduce((s, b) => s + b.congThuc.length, 0)).toBe(5);
    expect(PHO_11.reduce((s, b) => s + b.baiTap.length, 0)).toBe(5);
    expect(PHO_11.reduce((s, b) => s + b.bay.length, 0)).toBe(6);

    const troEntries = Object.entries(TRO_11);
    expect(troEntries).toHaveLength(9);
    expect(troEntries.reduce((s, [, v]) => s + v.baiTap.length, 0)).toBe(316);
    expect(troEntries.reduce((s, [, v]) => s + v.quyTrinh.length, 0)).toBe(51);
    expect(troEntries.reduce((s, [, v]) => s + v.bay.length, 0)).toBe(47);

    // Không gộp pho11.json vào Kho kiến thức (chỉ 53 + 19 = 72 bài)
    expect(KHO_ALL_DATA.some((b) => String(b.id).startsWith('k11_pho'))).toBe(false);

    // Không trùng id giữa tất cả câu trong tro11 và với câu cũ
    const troIds = troEntries.flatMap(([, v]) => v.baiTap.map((q) => q.id));
    expect(new Set(troIds).size).toBe(316);
    const troIdSet = new Set(troIds);
    const legacyIds = new Set(ALL_DATA.filter((it) => !troIdSet.has(it.id)).map((it) => it.id));
    for (const id of troIds) {
      expect(legacyIds.has(id), `Trùng id cũ: ${id}`).toBe(false);
    }
  });

  it('10.2 Mọi khóa trong hinh vẽ sạch (không undefined/NaN), veDe mọi câu không lộ $, {, //, _', () => {
    for (const [gid, obj] of Object.entries(TRO_11)) {
      for (const q of obj.baiTap) {
        if (q.hinh) {
          const list = Array.isArray(q.hinh[0]) ? q.hinh : [q.hinh];
          for (const h of list) {
            const html = veHinh(h);
            expect(html, `veHinh rỗng ở ${gid}.${q.id}`).toBeTruthy();
            expect(html, `veHinh có undefined ở ${gid}.${q.id}`).not.toContain('undefined');
            expect(html, `veHinh có NaN ở ${gid}.${q.id}`).not.toContain('NaN');
          }
        }
        const deHtml = veDe(q);
        const textOnly = deHtml.replace(/<[^>]+>/g, '');
        expect(textOnly, `${gid}.${q.id} lộ undefined`).not.toContain('undefined');
        expect(textOnly, `${gid}.${q.id} lộ NaN`).not.toContain('NaN');
        expect(textOnly, `${gid}.${q.id} lộ $`).not.toContain('$');
        expect(textOnly, `${gid}.${q.id} lộ {`).not.toContain('{');
        expect(textOnly, `${gid}.${q.id} lộ //`).not.toContain('//');
        expect(textOnly, `${gid}.${q.id} lộ _`).not.toContain('_');
      }
    }
  });

  it('10.3 chuyenPhoCu với đủ 16 câu cũ (9 lớp 11 + 7 lớp 12): dap 0..3 và đề không chứa tên chất đúng', () => {
    const legacy11 = DATA_GRADE_11.filter((x) => x.gameId === 'ir');
    const legacy12 = DATA_GRADE_12.filter((x) => x.gameId === 'ir');
    const all16 = [...legacy11, ...legacy12];
    expect(legacy11).toHaveLength(9);
    expect(legacy12).toHaveLength(7);
    expect(all16).toHaveLength(16);

    for (const raw of all16) {
      const converted = chuyenPhoCu(raw);
      expect(converted.dap, `dap sai cho ${raw.id}`).toBeGreaterThanOrEqual(0);
      expect(converted.dap, `dap > 3 cho ${raw.id}`).toBeLessThanOrEqual(3);
      const shortName = raw.name.split('(')[0].trim().toLowerCase();
      expect(converted.de.toLowerCase(), `Đề bài ${raw.id} lộ tên chất`).not.toContain(shortName);
      const html = veDe(converted);
      expect(html).not.toContain('undefined');
      expect(html).not.toContain('NaN');
      // Không lộ label/note của peak trong hình
      for (const pk of raw.peaks) {
        expect(html, `Hình ${raw.id} lộ note ${pk.note}`).not.toContain(pk.note);
      }
    }
  });

  it('10.4 dapIR(loai) có đáp án cho mọi loại chất trong CHAT và peak cuối trong ms bằng M', () => {
    for (const [key, ch] of Object.entries(CHAT)) {
      if (ch.loai) {
        const d = dapIR(ch.loai);
        expect(Array.isArray(d) && d.length >= 2, `Thiếu dapIR cho ${key} (${ch.loai})`).toBe(true);
      }
      if (Array.isArray(ch.ms)) {
        const lastPeak = ch.ms[ch.ms.length - 1];
        expect(lastPeak[0], `Peak cuối MS của ${key} phải bằng M=${ch.M}`).toBe(ch.M);
      }
    }
  });

  it('10.5 Giữ đủ 8 phổ mẫu, 22 câu ba mức (l3_5 còn 2 phương án hợp lệ) và mã lớp cũ không đổi', () => {
    expect(IR_LAB_SPECTRA).toHaveLength(8);
    for (const sp of IR_LAB_SPECTRA) {
      expect(sp.wizardSteps).toHaveLength(4);
    }
    const all22 = [...IR_LEVEL1_QUESTIONS, ...IR_LEVEL2_QUESTIONS, ...IR_LEVEL3_QUESTIONS];
    expect(all22).toHaveLength(22);
    const l3_5 = IR_LEVEL3_QUESTIONS.find((q) => q.id === 'l3_5');
    expect(l3_5.options).toHaveLength(2);
    expect(l3_5.options.some((o) => o.id === 'ch3cho')).toBe(false);

    // Mã phòng cũ của các trò 1..29 (gồm ir = 16) không đổi
    expect(encodeRoomCode({ grade: '10', chapterIds: [], gameId: 'home', guest: true })).toBe('WYN669');
    expect(encodeRoomCode({ grade: '10', chapterIds: ['k10_c1'], gameId: 'home', guest: true })).toBe('E67L6M');
    expect(encodeRoomCode({ grade: '10', chapterIds: ['k10_c7'], gameId: 'home', guest: true })).toBe('62XCH7');
    expect(encodeRoomCode({ grade: '10', chapterIds: ['k10_cd1'], gameId: 'home', guest: true })).toBe('RCKULG');

    for (const g of GAMES) {
      for (const grade of g.grades) {
        const code = encodeRoomCode({ grade: String(grade), chapterIds: [], gameId: g.id, guest: true });
        const dec = decodeRoomCode(code);
        expect(dec.valid).toBe(true);
        expect(dec.gameId).toBe(g.id);
        expect(dec.grade).toBe(String(grade));
      }
    }
  });

  it('10.6 Mở rồi đóng từng tab mới của ir, ph_chuan_do và ctpt_tach hai lần: không rò rỉ listener', () => {
    const mountFns = [
      (el) => ganLyThuyet(el, PHO_11),
      (el) => ganQuyTrinh(el, TRO_11.ir.quyTrinh),
      (el) => ganDangBay(el, PHO_11, TRO_11.ir.bay),
      ...MO_PHONG_11.ir.map(([, fn]) => fn),
      ...MO_PHONG_11.ph_chuan_do.map(([, fn]) => fn),
      ...MO_PHONG_11.ctpt_tach.map(([, fn]) => fn),
    ];

    for (const fn of mountFns) {
      for (let round = 0; round < 2; round += 1) {
        const el = document.createElement('div');
        const listeners = new Map();
        const origAdd = el.addEventListener.bind(el);
        const origRem = el.removeEventListener.bind(el);
        el.addEventListener = (type, cb, opts) => {
          listeners.set(`${type}:${cb}`, (listeners.get(`${type}:${cb}`) || 0) + 1);
          return origAdd(type, cb, opts);
        };
        el.removeEventListener = (type, cb, opts) => {
          const key = `${type}:${cb}`;
          const next = (listeners.get(key) || 0) - 1;
          if (next <= 0) listeners.delete(key);
          else listeners.set(key, next);
          return origRem(type, cb, opts);
        };
        document.body.appendChild(el);
        const cleanupFn = fn(el);
        expect(typeof cleanupFn).toBe('function');
        cleanupFn();
        document.body.removeChild(el);
        expect(listeners.size, 'Rò rỉ listener sau khi đóng tab').toBe(0);
      }
    }
  });

  it('10.7 Mục 6 & 7: pb chấp nhận 134, "1 3 4", "1,3,4" (chỉ câu có pb); trình chiếu render veDe; câu ir cũ không lộ tên trước khi nộp', () => {
    const pbQ = DATA_IR_11_NEW.find((q) => q.id === 'pho_11_29');
    expect(pbQ).toBeTruthy();
    expect(pbQ.pb).toHaveLength(4);
    expect(evaluateGrade11ExerciseAnswer(pbQ, '134').ok).toBe(true);
    expect(evaluateGrade11ExerciseAnswer(pbQ, '1 3 4').ok).toBe(true);
    expect(evaluateGrade11ExerciseAnswer(pbQ, '1,3,4').ok).toBe(true);
    expect(evaluateGrade11ExerciseAnswer(pbQ, '1, 3, 4').ok).toBe(true);
    expect(evaluateGrade11ExerciseAnswer(pbQ, '123').ok).toBe(false);

    // Câu trả lời ngắn KHÔNG có pb không gom "1 3 4" thành 134
    const nonPbQ = DATA_GRADE_11_TAB.find((q) => q.mode === 'short_answer' && !q.pb);
    expect(nonPbQ).toBeTruthy();
    expect(evaluateGrade11ExerciseAnswer(nonPbQ, '1 3 4').ok).toBe(false);

    // HocTabGame hiển thị hinh và trình chiếu Step 1 render veDe
    const graphQ = DATA_GRADE_11_TAB.find((q) => q.id === 'cb_11_22');
    const vGraph = render(
      <TeacherSessionContext.Provider value={{ isStudentView: false, isTeacher: true }}>
        <HocTabGame
          gameId="can_bang"
          items={[graphQ]}
          gradeFilter="11"
          soundEnabled={false}
          teacherMode
          isTeacher
          initialSectionTab="practice"
          onScore={vi.fn()}
        />
      </TeacherSessionContext.Provider>,
    );
    expect(vGraph.getByTestId('hoctab-question-text').querySelector('svg.ir-svg')).toBeTruthy();
    fireEvent.click(vGraph.getByTestId('toggle-step-reveal-btn'));
    expect(vGraph.getByTestId('reveal-step-1-vede').querySelector('svg.ir-svg')).toBeTruthy();
    vGraph.unmount();

    // Câu phổ cũ ir_11_ethanol: trước khi nộp không hiện tên chất hay peak note, sau khi nộp hiện giải thích & danh sách peak
    const rawEthanol = DATA_GRADE_11.find((x) => x.id === 'ir_11_ethanol');
    const vLegacy = render(
      <TeacherSessionContext.Provider value={{ isStudentView: true, isTeacher: false }}>
        <IRGame
          items={[rawEthanol]}
          gradeFilter="11"
          soundEnabled={false}
          teacherMode={false}
          onScore={vi.fn()}
        />
      </TeacherSessionContext.Provider>,
    );
    expect(vLegacy.getByTestId('hoctab-question-text').textContent).not.toContain('Ethanol');
    expect(vLegacy.queryByTestId('ir-legacy-peaks-list')).toBeNull();
    expect(vLegacy.container.textContent).not.toContain(rawEthanol.peaks[0].note);
    fireEvent.click(vLegacy.getByTestId('hoctab-choice-0'));
    fireEvent.click(vLegacy.getByTestId('hoctab-check-btn'));
    expect(vLegacy.getByTestId('hoctab-explanation')).toBeTruthy();
    expect(vLegacy.getByTestId('ir-legacy-peaks-list').textContent).toContain('3340 cm⁻¹');
    expect(vLegacy.getByTestId('ir-legacy-peaks-list').textContent).toContain(rawEthanol.peaks[0].note);
    vLegacy.unmount();

    // Đảm bảo convertLegacyIRQuestion giữ teacherLabel cho giáo viên
    const conv = convertLegacyIRQuestion(rawEthanol);
    expect(conv.teacherLabel).toContain('Ethanol');
  });

  it('10.8 Mục 9 & 9b: Kho kiến thức bấm trực quan ir mở đúng trò ir lớp 11; ElectroEqGame báo đúng quy tắc Le Chatelier', () => {
    const onPractice = vi.fn();
    const vKho = render(
      <KhoKienThuc
        open
        onClose={vi.fn()}
        initialGrade={11}
        onPractice={onPractice}
      />,
    );
    fireEvent.click(vKho.getByTestId('kho-lesson-toggle-k11_b10'));
    fireEvent.click(vKho.getByTestId('kho-visual-btn-k11_b10-ir'));
    expect(onPractice).toHaveBeenCalledWith(
      expect.objectContaining({ grade: 11, gameId: 'ir' }),
    );
    vKho.unmount();

    // Mục 9b: kiểm tra đủ áp suất, nồng độ, xúc tác/chất rắn, nhiệt độ
    const eqPressure = DATA_GRADE_11.find((x) => x.id === 'eq_11_1');
    const eqPressureEqual = DATA_GRADE_11.find((x) => x.id === 'eq_11_8');
    const eqConc = DATA_GRADE_11.find((x) => x.id === 'eq_11_7');
    const eqCatalyst = DATA_GRADE_11.find((x) => x.id === 'eq_11_4');
    const eqSolid = DATA_GRADE_11.find((x) => x.id === 'eq_11_13');
    const eqTemp = DATA_GRADE_11.find((x) => x.id === 'eq_11_2');

    const msgP = detectElectroEqMisconception(eqPressure, { shiftPick: 'reverse' });
    expect(msgP).toContain('áp suất');
    expect(msgP).not.toContain('với nhiệt độ');

    const msgPEq = detectElectroEqMisconception(eqPressureEqual, { shiftPick: 'forward' });
    expect(msgPEq).toContain('áp suất');
    expect(msgPEq).not.toContain('với nhiệt độ');

    const msgC = detectElectroEqMisconception(eqConc, { shiftPick: 'reverse' });
    expect(msgC).toContain('nồng độ');
    expect(msgC).not.toContain('với nhiệt độ');

    const msgCat = detectElectroEqMisconception(eqCatalyst, { shiftPick: 'forward' });
    expect(msgCat).toContain('xúc tác');
    expect(msgCat).not.toContain('với nhiệt độ');

    const msgSolid = detectElectroEqMisconception(eqSolid, { shiftPick: 'forward' });
    expect(msgSolid).toContain('chất rắn');
    expect(msgSolid).not.toContain('với nhiệt độ');

    const msgT = detectElectroEqMisconception(eqTemp, { shiftPick: 'forward' });
    expect(msgT).toContain('nhiệt độ');
  });

  it('10.9 PROMPT CHEMGAMES-HINH-11 (Mục 10): mọi hàm hinhMinhHoa vẽ ra SVG sạch và 2 file phổ IR sạch cụm từ cấm', () => {
    const checkSvg = (html, ctx) => {
      expect(html, `${ctx} phải chứa <svg`).toContain('<svg');
      expect(html, `${ctx} không chứa NaN`).not.toContain('NaN');
      expect(html, `${ctx} không chứa undefined`).not.toContain('undefined');
    };

    for (const loai of ['tongue', 'sword1', 'teeth', 'sword2']) {
      const h = veTheIR(loai);
      checkSvg(h, `veTheIR(${loai})`);
      expect(h).toContain(`data-testid="ir-mini-svg-${loai}"`);
    }

    for (const k of ['cc', 'hn', 'ch', 'kt', 'sk']) {
      checkSvg(veTach(k, ['Nhãn trái', 'Nhãn phải']), `veTach(${k})`);
    }

    checkSvg(veGalvani({ metal: 'Zn', ion: 'Zn²⁺' }, { metal: 'Cu', ion: 'Cu²⁺' }, '? V', ''), 'veGalvani chưa chọn');
    checkSvg(veGalvani({ metal: 'Zn', ion: 'Zn²⁺' }, { metal: 'Cu', ion: 'Cu²⁺' }, '1,10 V', 'Zn → Cu'), 'veGalvani đã chọn');
    checkSvg(veCocKimLoai('Fe', { tan: true, mau: '#dcfce7', khi: 'H₂' }), 'veCocKimLoai Fe');
    checkSvg(veCocKimLoai('Cu', { tan: true, mau: '#bfdbfe', khi: 'NO₂' }), 'veCocKimLoai Cu NO2');
    checkSvg(veOngNghiem(['Có kết tủa vàng', '#fef9c3', '#facc15', false], false), 'veOngNghiem kết tủa');
    checkSvg(veOngNghiem(['Có lớp bạc sáng', '#eef2f6', null, false], true), 'veOngNghiem tráng bạc');
    checkSvg(veBurette(12.5, '#fbcfe8', 'Chuẩn độ 12,5 mL', '#7E22CE'), 'veBurette');

    // Kiểm tra chế độ Pin Galvani (lớp 12): trước khi nộp có "? V" và không có mũi tên e⁻; nộp bài mới hiện mũi tên và E°pin
    const galItem = DATA_GRADE_12.find((x) => x.gameId === 'electro_eq' && x.mode === 'galvanic');
    const vGal = render(
      <ElectroEqGame items={[galItem]} gradeFilter="12" soundEnabled={false} teacherMode={false} onScore={vi.fn()} />,
    );
    const galBox = vGal.getByTestId('electro-galvani-svg');
    expect(galBox.innerHTML).toContain('? V');
    expect(galBox.innerHTML).not.toContain('marker-end');
    fireEvent.click(vGal.getAllByRole('button', { name: galItem.correctAnode })[0]);
    fireEvent.click(vGal.getAllByRole('button', { name: galItem.correctCathode })[1]);
    fireEvent.click(vGal.getByRole('button', { name: galItem.correctFlow }));
    fireEvent.click(vGal.getByRole('button', { name: galItem.correctEPin }));
    // Trước khi bấm Nộp bài vẫn chưa hiện mũi tên e⁻
    expect(galBox.innerHTML).not.toContain('marker-end');
    fireEvent.click(vGal.getByTestId('electro-check-btn'));
    expect(galBox.innerHTML).toContain('marker-end');
    expect(galBox.innerHTML).toContain(galItem.correctEPin);
    vGal.unmount();

    // Hai file phổ IR (mục 7) không còn các cụm cấm
    const forbidden = ['siêu ', 'hợp bích', 'phẳng lỳ', 'Chốt ngay', 'kinh điển', 'THẦN CHÚ'];
    for (const rel of ['src/components/games/IRSpectrumLabPanel.jsx', 'src/data/irSpectrumLabData.js']) {
      const text = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf8');
      for (const word of forbidden) {
        expect(text, `${rel} vẫn còn cụm "${word}"`).not.toContain(word);
      }
    }
  });
});
