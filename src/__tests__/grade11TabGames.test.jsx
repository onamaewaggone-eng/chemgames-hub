// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import KHO_11 from '../data/kho/kho11.json';
import DANH_PHAP_11 from '../data/kho/danhPhap11.json';
import TRO_11 from '../data/kho/tro11.json';
import { veThe, veDong, chuThuong } from '../data/kho/congThuc';
import {
  PHAN_UNG_CB,
  hangSoQ,
  canBang,
  ACID_CD,
  pHTron,
  KIM_LOAI,
  ACID_KL,
  kimLoaiAcid,
  duDoan,
  MO_PHONG,
} from '../data/kho/moPhong11';
import {
  DE_DP,
  DE_VE,
  BO_PU,
  PHAN_UNG,
  dongPhan,
  luaChon,
} from '../data/kho/danhPhap11';
import { doc, datTen, khoaPT } from '../data/kho/hoaHuuCo';
import { ganLyThuyet, ganQuyTrinh, ganDangBay } from '../data/kho/hocTab';
import {
  ALL_DATA,
  GAMES,
  DATA_GRADE_11,
  DATA_MOLE,
  DATA_NOMENCLATURE,
  DATA_GRADE_11_TAB,
  DATA_IR_11_NEW,
  GRADE_11_TAB_GAME_IDS,
  getGameDisplayShort,
} from '../data';
import { MO_PHONG_11 } from '../data/kho/phoIRMS';
import { encodeRoomCode, decodeRoomCode } from '../utils/accessControl';
import HocTabGame from '../components/games/HocTabGame';
import ElectroEqGame from '../components/games/ElectroEqGame';
import IsomerGame from '../components/games/IsomerGame';
import { TeacherSessionContext } from '../utils/worksheetContext';

afterEach(() => {
  cleanup();
});

function countAtomsInFormula(formula) {
  // Đếm nguyên tử trong một công thức hóa học có ngoặc và chỉ số dưới Unicode/ASCII
  const subMap = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  const s = formula.replace(/[₀-₉]/g, (c) => subMap[c]).replace(/\(.*?\)(?!\d)/g, (m) => m);
  let i = 0;
  function parseGroup() {
    const counts = {};
    while (i < s.length && s[i] !== ')') {
      if (s[i] === '(') {
        i += 1;
        const inner = parseGroup();
        if (s[i] === ')') i += 1;
        let numStr = '';
        while (i < s.length && /\d/.test(s[i])) numStr += s[i++];
        const mult = numStr ? Number(numStr) : 1;
        for (const [el, cnt] of Object.entries(inner)) {
          counts[el] = (counts[el] || 0) + cnt * mult;
        }
      } else if (/[A-Z]/.test(s[i])) {
        let el = s[i++];
        while (i < s.length && /[a-z]/.test(s[i])) el += s[i++];
        let numStr = '';
        while (i < s.length && /\d/.test(s[i])) numStr += s[i++];
        const mult = numStr ? Number(numStr) : 1;
        counts[el] = (counts[el] || 0) + mult;
      } else {
        i += 1;
      }
    }
    return counts;
  }
  return parseGroup();
}

function isEquationBalanced(pt) {
  const clean = pt.replace(/<->|->|→|⇌/g, '=>').replace(/\["[^"]*"\]/g, '').replace(/\s*\([gslaq]+\)/g, '');
  const parts = clean.split('=>');
  if (parts.length !== 2) return false;
  const sumSide = (side) => {
    const total = {};
    for (const rawTerm of side.split('+')) {
      const term = rawTerm.trim();
      if (!term) continue;
      const m = /^(\d+)\s*(.+)$/.exec(term);
      const coef = m ? Number(m[1]) : 1;
      const formula = m ? m[2].trim() : term;
      const atoms = countAtomsInFormula(formula);
      for (const [el, cnt] of Object.entries(atoms)) {
        total[el] = (total[el] || 0) + cnt * coef;
      }
    }
    return total;
  };
  const left = sumSide(parts[0]);
  const right = sumSide(parts[1]);
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const k of keys) {
    if ((left[k] || 0) !== (right[k] || 0)) return false;
  }
  return keys.size > 0;
}

describe('PROMPT CHEMGAMES-LOP-11 (Mục 15) – Kiểm thử dữ liệu, mô phỏng, hữu cơ & mã phòng', () => {
  it('15.1 Số lượng kho11, danhPhap11, tro11, id không trùng câu cũ và veThe/veDong sạch ký tự thô', () => {
    expect(KHO_11).toHaveLength(19);
    expect(KHO_11.reduce((s, b) => s + b.ghiNho.length, 0)).toBe(159);
    expect(KHO_11.reduce((s, b) => s + b.congThuc.length, 0)).toBe(108);
    expect(KHO_11.reduce((s, b) => s + b.baiTap.length, 0)).toBe(49);
    expect(KHO_11.reduce((s, b) => s + b.bay.length, 0)).toBe(54);

    expect(DANH_PHAP_11).toHaveLength(9);
    expect(DANH_PHAP_11.reduce((s, b) => s + b.ghiNho.length, 0)).toBe(43);
    expect(DANH_PHAP_11.reduce((s, b) => s + b.congThuc.length, 0)).toBe(19);
    expect(DANH_PHAP_11.reduce((s, b) => s + b.baiTap.length, 0)).toBe(9);
    expect(DANH_PHAP_11.reduce((s, b) => s + b.bay.length, 0)).toBe(18);

    const troEntries = Object.entries(TRO_11);
    expect(troEntries).toHaveLength(9);
    expect(troEntries.reduce((s, [, v]) => s + v.baiTap.length, 0)).toBe(316);
    expect(troEntries.reduce((s, [, v]) => s + v.quyTrinh.length, 0)).toBe(51);
    expect(troEntries.reduce((s, [, v]) => s + v.bay.length, 0)).toBe(47);
    expect(DATA_GRADE_11_TAB).toHaveLength(287);
    expect(DATA_IR_11_NEW).toHaveLength(29);

    // Không trùng id giữa câu mới và câu cũ (và giữa các câu mới với nhau)
    const allNew11 = [...DATA_GRADE_11_TAB, ...DATA_IR_11_NEW];
    const newIdSet = new Set(allNew11.map((q) => q.id));
    expect(newIdSet.size).toBe(316);
    const oldIds = new Set(
      ALL_DATA.filter((it) => !newIdSet.has(it.id)).map((it) => it.id),
    );
    for (const q of allNew11) {
      expect(oldIds.has(q.id), `Trùng id với câu cũ: ${q.id}`).toBe(false);
    }

    const assertClean = (html, ctx) => {
      const stripped = String(html).replace(/<[^>]+>/g, '');
      expect(stripped, ctx).not.toContain('undefined');
      expect(stripped, ctx).not.toContain('$');
      expect(stripped, ctx).not.toContain('{');
      expect(stripped, ctx).not.toContain('//');
      expect(stripped, ctx).not.toContain('_');
    };

    for (const b of [...KHO_11, ...DANH_PHAP_11]) {
      assertClean(veDong(b.ten), `${b.id}.ten`);
      for (const line of b.ghiNho) assertClean(veDong(line), `${b.id}.ghiNho`);
      for (const c of b.congThuc) assertClean(veThe(c), `${b.id}.ct.${c.ten}`);
      for (const ex of b.baiTap) {
        assertClean(veDong(ex.dang), `${b.id}.bt.dang`);
        assertClean(veDong(ex.de), `${b.id}.bt.de`);
        for (const g of ex.giai) assertClean(veDong(g), `${b.id}.bt.giai`);
        assertClean(veDong(ex.dapSo), `${b.id}.bt.dapSo`);
      }
      for (const [a, d] of b.bay) {
        assertClean(veDong(a), `${b.id}.bay0`);
        assertClean(veDong(d), `${b.id}.bay1`);
      }
    }

    for (const [gid, obj] of troEntries) {
      for (const q of obj.baiTap) {
        assertClean(veDong(q.de), `${gid}.${q.id}.de`);
        assertClean(chuThuong(q.de), `${gid}.${q.id}.chuThuong`);
        if (q.giai) assertClean(veDong(q.giai), `${gid}.${q.id}.giai`);
        if (q.bay) assertClean(veDong(q.bay), `${gid}.${q.id}.bay`);
        for (const s of q.ds || []) assertClean(veDong(s), `${gid}.${q.id}.ds`);
        for (const s of q.y || []) assertClean(veDong(s), `${gid}.${q.id}.y`);
        for (const b of q.buoc || []) assertClean(veDong(b.hoi), `${gid}.${q.id}.buoc`);
      }
      for (const qt of obj.quyTrinh) {
        assertClean(veDong(qt.ten), `${gid}.qt.ten`);
        assertClean(veDong(qt.khi), `${gid}.qt.khi`);
        assertClean(veDong(qt.de), `${gid}.qt.de`);
        for (const b of qt.buoc) assertClean(veDong(b), `${gid}.qt.buoc`);
      }
      for (const b of obj.bay) {
        assertClean(veDong(b.hoi), `${gid}.bay.hoi`);
        assertClean(veDong(b.vi), `${gid}.bay.vi`);
        for (const s of b.ds) assertClean(veDong(s), `${gid}.bay.ds`);
      }
    }
  });

  it('15.2 Câu tl có bước cuối khớp đáp số trong sai số; câu tn có 4 lựa chọn khác nhau', () => {
    for (const [gid, obj] of Object.entries(TRO_11)) {
      for (const q of obj.baiTap) {
        if (q.kieu === 'tl') {
          expect(Array.isArray(q.buoc) && q.buoc.length > 0, `${gid}.${q.id} thiếu bước`).toBe(true);
          const lastStep = q.buoc[q.buoc.length - 1];
          expect(
            Math.abs(lastStep.dap - q.dap),
            `${gid}.${q.id}: bước cuối ${lastStep.dap} lệch đáp số ${q.dap} quá sai ${q.sai}`,
          ).toBeLessThanOrEqual(q.sai + 1e-9);
        }
        if (q.kieu === 'tn') {
          expect(q.ds).toHaveLength(4);
          expect(new Set(q.ds).size, `${gid}.${q.id} có phương án trùng`).toBe(4);
        }
      }
    }
  });

  it('15.3 Mô phỏng hóa học: canBang, pHTron, kimLoaiAcid, duDoan', () => {
    for (const pu of PHAN_UNG_CB) {
      for (let ti = 0; ti < pu.K.length; ti += 1) {
        const K = pu.K[ti];
        const x = canBang(pu, pu.n0, 2, K);
        const nEq = pu.n0.map((c, i) => c + pu.nu[i] * x);
        for (const val of nEq) expect(val).toBeGreaterThanOrEqual(0);
        const Q = hangSoQ(pu, nEq, 2);
        expect(Math.abs(Q - K) / K).toBeLessThan(1e-4);
      }
    }
    // Nén bình H₂ + I₂ ⇌ 2HI thì lượng phản ứng bằng 0
    const puHI = PHAN_UNG_CB.find((p) => p.id === 'hi');
    const xInit = canBang(puHI, puHI.n0, 2, puHI.K[1]);
    const nEqHI = puHI.n0.map((c, i) => c + puHI.nu[i] * xInit);
    const xCompress = canBang(puHI, nEqHI, 1, puHI.K[1]);
    expect(Math.abs(xCompress)).toBeLessThan(1e-6);

    // pHTron: HCl 0,1 M 10 mL + NaOH 0,1 M 10 mL -> 7,00
    const hcl = ACID_CD.find((a) => a.id === 'hcl');
    expect(pHTron(hcl, 0.1, 10, 0.1, 10)).toBeCloseTo(7.0, 2);

    // kimLoaiAcid: mọi phương trình cân bằng; Cu+HCl, Al+H₂SO₄ đặc nguội không tan; Fe+H₂SO₄ loãng -> FeSO₄
    expect(kimLoaiAcid('Cu', 'hcl').khi).toBeNull();
    expect(kimLoaiAcid('Al', 'h2so4n').khi).toBeNull();
    const feLoang = kimLoaiAcid('Fe', 'h2so4l');
    expect(feLoang.pt).toContain('FeSO₄');
    expect(feLoang.khi).toBe('H₂');

    for (const kl of Object.keys(KIM_LOAI)) {
      for (const ac of ACID_KL) {
        const res = kimLoaiAcid(kl, ac.id);
        if (res && res.pt) {
          expect(isEquationBalanced(res.pt), `PT chưa cân bằng: ${kl} + ${ac.id}: ${res.pt}`).toBe(true);
        }
      }
    }

    // duDoan("propene", "hbr") -> 2-bromopropane (CH₃–CHBr–CH₃: Br gắn vào C số 2 ở giữa)
    const pred = duDoan('propene', 'hbr');
    expect(pred.dung.c).toHaveLength(3);
    expect(pred.dung.lk).toEqual([1, 1]);
    expect(pred.dung.c[1].g).toEqual(['Br']);
    expect(pred.dung.c[0].h).toBe(3);
    expect(pred.dung.c[1].h).toBe(1);
    expect(pred.dung.c[2].h).toBe(3);
  });

  it('15.4 hoaHuuCo & danhPhap11: datTen, số đồng phân DE_DP, DE_VE và BO_PU', () => {
    expect(datTen(doc('CC(C)CC')).ten).toBe('2-methylbutane');
    expect(datTen(doc('CC(C)=CC')).ten).toBe('2-methylbut-2-ene');
    expect(datTen(doc('CC(O)CC(C)C')).ten).toBe('4-methylpentan-2-ol');
    expect(datTen(doc('CC(C)=CC(=O)O')).ten).toBe('3-methylbut-2-enoic acid');
    expect(datTen(doc('Oc1ccc(C)cc1')).ten).toBe('4-methylphenol');

    const expectedCounts = {
      'C₅H₁₂': 3,
      'C₆H₁₄': 5,
      'Alkene C₄H₈': 3,
      'Alcohol C₄H₁₀O': 4,
      'Alcohol C₅H₁₂O': 8,
      'Aldehyde, ketone C₅H₁₀O': 7,
      'Arene C₈H₁₀': 4,
      'Chất thơm C₇H₈O': 5,
    };
    for (const [title, expected] of Object.entries(expectedCounts)) {
      const spec = DE_DP.find((d) => d.t === title);
      expect(spec, `Không thấy ${title} trong DE_DP`).toBeTruthy();
      expect(dongPhan(spec).length, `Sai số đồng phân của ${title}`).toBe(expected);
    }

    // Mọi chất trong DE_VE và BO_PU đều đặt được tên
    for (const [group, list] of Object.entries(DE_VE)) {
      for (const smi of list) {
        const res = datTen(doc(smi));
        expect(res && res.ten, `Không đặt được tên cho DE_VE[${group}]: ${smi}`).toBeTruthy();
      }
    }

    for (const [group, pairs] of Object.entries(BO_PU)) {
      for (const [smi, tags] of pairs) {
        const m = doc(smi);
        const res = datTen(m);
        expect(res && res.ten, `Không đặt được tên cho BO_PU[${group}]: ${smi}`).toBeTruthy();
        for (const tag of tags.split(/\s+/).filter(Boolean)) {
          const r = PHAN_UNG[tag][1](m);
          const opts = [...luaChon(m, r), null];
          expect(opts.length >= 2, `Thiếu lựa chọn cho ${smi} + ${tag}`).toBe(true);
          const keyOf = (x) => (x ? khoaPT(x) : 'ko');
          const correctCount = opts.filter((o) => keyOf(o) === keyOf(r.sp)).length;
          expect(correctCount, `${smi} + ${tag} phải có đúng 1 lựa chọn đúng`).toBe(1);
        }
      }
    }
  });

  it('15.5 Mở rồi đóng từng tab hai lần: không rò rỉ requestAnimationFrame hay event listener', () => {
    const activeRafs = new Set();
    let rafSeq = 1;
    const origRaf = window.requestAnimationFrame;
    const origCancelRaf = window.cancelAnimationFrame;
    window.requestAnimationFrame = vi.fn(() => {
      const id = rafSeq++;
      activeRafs.add(id);
      return id;
    });
    window.cancelAnimationFrame = vi.fn((id) => {
      activeRafs.delete(id);
    });

    try {
      for (const gameId of GRADE_11_TAB_GAME_IDS) {
        const lessons = gameId === 'danh_phap_hc'
          ? DANH_PHAP_11
          : KHO_11.filter((b) => (b.tro || []).includes(gameId));
        const tro = TRO_11[gameId];
        const mountFns = [
          (el) => ganLyThuyet(el, lessons),
          (el) => ganQuyTrinh(el, tro.quyTrinh),
          (el) => ganDangBay(el, lessons, tro.bay),
          ...(MO_PHONG_11[gameId] || []).map(([, fn]) => fn),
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
            expect(activeRafs.size, `Rò rỉ RAF trong ${gameId}`).toBe(0);
            expect(listeners.size, `Rò rỉ listener trong ${gameId}`).toBe(0);
          }
        }
      }
    } finally {
      window.requestAnimationFrame = origRaf;
      window.cancelAnimationFrame = origCancelRaf;
    }
  });

  it('15.6 Mã lớp: 8 trò mới mở đúng trò và mã các trò cũ ở mọi lớp không đổi', () => {
    // 8 trò mới lớp 11 (slot 22..29)
    for (const gameId of GRADE_11_TAB_GAME_IDS) {
      const code = encodeRoomCode({ grade: '11', chapterIds: [], gameId, guest: true });
      const decoded = decodeRoomCode(code);
      expect(decoded.valid).toBe(true);
      expect(decoded.grade).toBe('11');
      expect(decoded.gameId).toBe(gameId);
    }

    // Các mã mẫu cũ lớp 10 (home, guest=true) phải giữ nguyên 100%
    expect(encodeRoomCode({ grade: '10', chapterIds: [], gameId: 'home', guest: true })).toBe('WYN669');
    expect(encodeRoomCode({ grade: '10', chapterIds: ['k10_c1'], gameId: 'home', guest: true })).toBe('E67L6M');
    expect(encodeRoomCode({ grade: '10', chapterIds: ['k10_c7'], gameId: 'home', guest: true })).toBe('62XCH7');
    expect(encodeRoomCode({ grade: '10', chapterIds: ['k10_cd1'], gameId: 'home', guest: true })).toBe('RCKULG');

    // Mọi trò cũ 1..21 ở mọi lớp đều mã hóa & giải mã tròn trịa
    const legacyGames = GAMES.slice(0, 21);
    for (const g of legacyGames) {
      for (const grade of g.grades) {
        const code = encodeRoomCode({ grade: String(grade), chapterIds: [], gameId: g.id, guest: true });
        const dec = decodeRoomCode(code);
        expect(dec.valid, `Mã hỏng cho ${g.id} lớp ${grade}`).toBe(true);
        expect(dec.grade).toBe(String(grade));
        expect(dec.gameId).toBe(g.id);
      }
    }
  });

  it('15.7 HocTabGame: chế độ học sinh vào thẳng Bài tập, lý thuyết gọn trong drawer, chấm đủ 3 dạng câu', () => {
    const items = DATA_GRADE_11_TAB.filter((x) => x.gameId === 'can_bang');
    const view = render(
      <TeacherSessionContext.Provider value={{ isStudentView: true, isTeacher: false }}>
        <HocTabGame
          gameId="can_bang"
          items={items}
          gradeFilter="11"
          soundEnabled={false}
          teacherMode={false}
          onScore={vi.fn()}
        />
      </TeacherSessionContext.Provider>,
    );
    expect(view.queryByTestId('hoctab-subtab-bar')).toBeNull();
    expect(view.getByTestId('hoctab-question-text')).toBeTruthy();
    expect(view.getByTestId('hoctab-choice-0')).toBeTruthy();
    // Chưa nộp chưa hiện lời giải/bẫy
    expect(view.queryByTestId('hoctab-explanation')).toBeNull();
    expect(view.queryByTestId('hoctab-misconception')).toBeNull();
    fireEvent.click(view.getByTestId('hoctab-choice-0'));
    fireEvent.click(view.getByTestId('hoctab-check-btn'));
    expect(view.getByTestId('hoctab-feedback')).toBeTruthy();
    expect(view.getByTestId('hoctab-explanation')).toBeTruthy();
    view.unmount();
  });

  it('15.8 Sửa trò lớp 11 cũ (Mục 10–14c): cân Le Chatelier, kim pH, tên trò, ẩn câu trùng & link Isomer -> Danh pháp', () => {
    // Mục 10: Le Chatelier — chọn sai trước khi nộp cân vẫn = 0; nộp bài cân nghiêng theo đáp án đúng (+11)
    const lcItem = DATA_GRADE_11.find((x) => x.id === 'eq_11_1');
    expect(lcItem.correctShift).toBe('forward');
    const v1 = render(
      <ElectroEqGame items={[lcItem]} gradeFilter="11" soundEnabled={false} teacherMode={false} onScore={vi.fn()} />,
    );
    expect(v1.getByTestId('electro-balance-beam').getAttribute('data-angle')).toBe('0');
    fireEvent.click(v1.getByRole('button', { name: /Chiều nghịch/i }));
    // Chọn sai nhưng chưa nộp: cân vẫn thăng bằng (0)
    expect(v1.getByTestId('electro-balance-beam').getAttribute('data-angle')).toBe('0');
    fireEvent.click(v1.getByTestId('electro-check-btn'));
    // Sau khi nộp: cân nghiêng theo ĐÁP ÁN ĐÚNG (forward => +11)
    expect(v1.getByTestId('electro-balance-beam').getAttribute('data-angle')).toBe('11');
    // Mục 12: HDSD lớp 11 không nhắc Galvani / Điện phân / Phức chất
    expect(v1.container.textContent).not.toContain('Galvani');
    expect(v1.container.textContent).not.toContain('Phức chất');
    v1.unmount();

    // Mục 11: acidbase — trước khi nộp không có kim pH, sau khi nộp hiện đúng pH
    const phItem = DATA_GRADE_11.find((x) => x.id === 'eq_11_11');
    const v2 = render(
      <ElectroEqGame items={[phItem]} gradeFilter="11" soundEnabled={false} teacherMode={false} onScore={vi.fn()} />,
    );
    expect(v2.queryByTestId('electro-ph-pointer')).toBeNull();
    fireEvent.click(v2.getByRole('button', { name: /0,01 M/i }));
    fireEvent.click(v2.getByRole('button', { name: /^pH = 2$/i }));
    fireEvent.click(v2.getByTestId('electro-check-btn'));
    const ptr = v2.getByTestId('electro-ph-pointer');
    expect(ptr.textContent).toContain('pH = 2');
    v2.unmount();

    // Mục 12: đổi tên electro_eq ở lớp 11 thành "Luyện nhanh cân bằng", lớp 12 giữ nguyên
    const electroMeta = GAMES.find((g) => g.id === 'electro_eq');
    expect(getGameDisplayShort(electroMeta, 13, '11')).toBe('13. Luyện nhanh cân bằng');
    expect(getGameDisplayShort(electroMeta, 9, '12')).toBe('9. Luyện nhanh pin, điện phân, phức chất');

    // Mục 13: 4 câu trùng được ẩn khỏi ALL_DATA nhưng giữ nguyên id trong dữ liệu gốc
    const hiddenIds = ['drl_11_1', 'drl_11_3', 'drl_11_4', 'mole_11_05'];
    const rawIds = new Set([...DATA_GRADE_11, ...DATA_MOLE].map((x) => x.id));
    const visibleIds = new Set(ALL_DATA.map((x) => x.id));
    for (const id of hiddenIds) {
      expect(rawIds.has(id), `Phải giữ nguyên id ${id} trong dữ liệu gốc`).toBe(true);
      expect(visibleIds.has(id), `Phải ẩn câu trùng ${id} khỏi ALL_DATA`).toBe(false);
    }

    // Mục 14b: 90 thẻ nomenclature lớp 11 không có thẻ trùng đáp án
    const nom11 = DATA_NOMENCLATURE.filter((x) => Number(x.grade) === 11);
    expect(nom11).toHaveLength(90);
    const normAnswers = new Set(nom11.map((x) => String(x.answer).toLowerCase().replace(/[^a-z0-9]/g, '')));
    expect(normAnswers.size).toBe(90);

    // Mục 14c: IsomerGame lớp 11 có link mở Danh pháp & Đồng phân tab Tìm đủ đồng phân (sim_2)
    const onNav = vi.fn();
    const iso11 = ALL_DATA.filter((x) => x.gameId === 'isomer' && Number(x.grade) === 11).slice(0, 2);
    const v3 = render(
      <TeacherSessionContext.Provider value={{ onNavigateFromKho: onNav, isRoomCodeStudent: false }}>
        <IsomerGame items={iso11} gradeFilter="11" soundEnabled={false} teacherMode={false} onScore={vi.fn()} />
      </TeacherSessionContext.Provider>,
    );
    const linkBtn = v3.getByTestId('isomer-open-danhphap-btn');
    expect(v3.container.textContent).toContain('Muốn tìm đủ mọi đồng phân, mở Danh pháp & Đồng phân');
    fireEvent.click(linkBtn);
    expect(onNav).toHaveBeenCalledWith({ grade: 11, gameId: 'danh_phap_hc', subTab: 'sim_2' });
    v3.unmount();
  });
});
