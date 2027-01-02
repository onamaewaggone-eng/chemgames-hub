import React, { useState } from 'react';
import { ArrowRight, Sparkles } from '../Icons';
import { playSound } from '../../utils/helpers';
import BondAnimationPlayer from '../shared/BondAnimationPlayer';
import { MAU_E, CHAT_ION, CHAT_CHUNG } from '../../data/kho/hoatHoaLienKet';
import { DATA_LEWIS } from '../../data/lewisData';

const BOARD_FORMULAS = new Set((DATA_LEWIS || []).map((m) => m.formula));

const IONIC_SUBSTANCES = {
  NaCl: {
    ma: 'NaCl',
    formula: 'NaCl',
    rows: [
      { sym: 'Na', el: 'Na (Z = 11)', before: '11e (2, 8, 1) · 1e lớp ngoài', action: 'Nhường hẳn 1e cho Cl → thành Na⁺', after: '10e (2, 8) · lớp ngoài cùng có 8e, giống Ne' },
      { sym: 'Cl', el: 'Cl (Z = 17)', before: '17e (2, 8, 7) · 7e lớp ngoài', action: 'Nhận hẳn 1e từ Na → thành Cl⁻', after: '18e (2, 8, 8) · đạt 8e lớp ngoài giống Ar' },
    ],
  },
  MgO: {
    ma: 'MgO',
    formula: 'MgO',
    rows: [
      { sym: 'Mg', el: 'Mg (Z = 12)', before: '12e (2, 8, 2) · 2e lớp ngoài', action: 'Nhường hẳn 2e cho O → thành Mg²⁺', after: '10e (2, 8) · lớp ngoài cùng có 8e, giống Ne' },
      { sym: 'O', el: 'O (Z = 8)', before: '8e (2, 6) · 6e lớp ngoài', action: 'Nhận hẳn 2e từ Mg → thành O²⁻', after: '10e (2, 8) · đạt 8e lớp ngoài giống Ne' },
    ],
  },
  MgCl2: {
    ma: 'MgCl2',
    formula: 'MgCl₂',
    rows: [
      { sym: 'Mg', el: 'Mg (Z = 12)', before: '12e (2, 8, 2) · 2e lớp ngoài', action: 'Nhường hẳn 2e (mỗi Cl nhận 1e) → Mg²⁺', after: '10e (2, 8) · lớp ngoài cùng có 8e, giống Ne' },
      { sym: 'Cl', el: '2 × Cl (Z = 17)', before: 'Mỗi Cl có 17e (2, 8, 7)', action: 'Mỗi nguyên tử Cl nhận 1e từ Mg → 2 ion Cl⁻', after: 'Mỗi Cl⁻ có 18e (2, 8, 8) · giống Ar' },
    ],
  },
  Na2O: {
    ma: 'Na2O',
    formula: 'Na₂O',
    rows: [
      { sym: 'Na', el: '2 × Na (Z = 11)', before: 'Mỗi Na có 11e (2, 8, 1)', action: 'Mỗi nguyên tử Na nhường 1e cho O → 2 ion Na⁺', after: 'Mỗi Na⁺ có 10e (2, 8) · giống Ne' },
      { sym: 'O', el: 'O (Z = 8)', before: '8e (2, 6) · 6e lớp ngoài', action: 'Nhận 2e từ hai nguyên tử Na → thành O²⁻', after: '10e (2, 8) · đạt 8e lớp ngoài giống Ne' },
    ],
  },
};

const COVALENT_SUBSTANCES = {
  HCl: {
    ma: 'HCl',
    formula: 'HCl',
    rows: [
      { sym: 'H', el: 'H (Z = 1)', before: '1e hóa trị (1e độc thân)', action: 'Góp 1e vào cặp dùng chung với Cl', after: '2e dùng chung (giống He)' },
      { sym: 'Cl', el: 'Cl (Z = 17)', before: '7e hóa trị (3 cặp riêng + 1e lẻ)', action: 'Góp 1e chung + giữ 6e riêng (cặp lệch về Cl)', after: '8e lớp ngoài (2e chung + 6e riêng, giống Ar)' },
    ],
  },
  Cl2: {
    ma: 'Cl2',
    formula: 'Cl₂',
    rows: [
      { sym: 'Cl', el: '2 × Cl (Z = 17)', before: 'Mỗi Cl có 7e lớp ngoài (2, 8, 7)', action: 'Mỗi nguyên tử Cl góp 1e → 1 cặp dùng chung', after: 'Mỗi Cl có 8e lớp ngoài (2e chung + 6e riêng)' },
    ],
  },
  O2: {
    ma: 'O2',
    formula: 'O₂',
    rows: [
      { sym: 'O', el: '2 × O (Z = 8)', before: 'Mỗi O có 6e lớp ngoài (2, 6)', action: 'Mỗi nguyên tử O góp 2e → 2 cặp chung (O=O)', after: 'Mỗi O có 8e lớp ngoài (4e chung + 4e riêng)' },
    ],
  },
  N2: {
    ma: 'N2',
    formula: 'N₂',
    rows: [
      { sym: 'N', el: '2 × N (Z = 7)', before: 'Mỗi N có 5e lớp ngoài (2, 5)', action: 'Mỗi nguyên tử N góp 3e → 3 cặp chung (N≡N)', after: 'Mỗi N có 8e lớp ngoài (6e chung + 2e riêng)' },
    ],
  },
  H2O: {
    ma: 'H2O',
    formula: 'H₂O',
    rows: [
      { sym: 'O', el: 'O (Z = 8)', before: '6e lớp ngoài (2, 6)', action: 'Góp 2e với 2 nguyên tử H (còn 2 cặp riêng)', after: '8e lớp ngoài (4e chung + 4e riêng, giống Ne)' },
      { sym: 'H', el: '2 × H (Z = 1)', before: 'Mỗi H có 1e', action: 'Mỗi H góp 1e tạo 1 cặp chung với O', after: 'Mỗi H có 2e dùng chung (giống He)' },
    ],
  },
  NH3: {
    ma: 'NH3',
    formula: 'NH₃',
    rows: [
      { sym: 'N', el: 'N (Z = 7)', before: '5e lớp ngoài (2, 5)', action: 'Góp 3e với 3 nguyên tử H (còn 1 cặp riêng)', after: '8e lớp ngoài (6e chung + 2e riêng, giống Ne)' },
      { sym: 'H', el: '3 × H (Z = 1)', before: 'Mỗi H có 1e', action: 'Mỗi H góp 1e tạo 1 cặp chung với N', after: 'Mỗi H có 2e dùng chung (giống He)' },
    ],
  },
  CO2: {
    ma: 'CO2',
    formula: 'CO₂',
    rows: [
      { sym: 'C', el: 'C (Z = 6)', before: '4e lớp ngoài (2, 4)', action: 'Góp 2e với mỗi nguyên tử O → 2 nối đôi O=C=O', after: '8e lớp ngoài (8e chung, giống Ne)' },
      { sym: 'O', el: '2 × O (Z = 8)', before: 'Mỗi O có 6e lớp ngoài (2, 6)', action: 'Mỗi O góp 2e với C + giữ 4e riêng', after: 'Mỗi O có 8e lớp ngoài (4e chung + 4e riêng)' },
    ],
  },
};

const DATIVE_SUBSTANCE = {
  ma: 'NH4',
  formula: 'NH₄⁺',
  rows: [
    { sym: 'N', el: 'N (trong NH₃)', before: '8e xung quanh (3 cặp chung + 1 cặp riêng)', action: 'Đưa cả cặp 2e riêng dùng chung với H⁺ (N → H), không mất electron', after: 'Vẫn đủ 8e xung quanh (4 liên kết N–H tương đương)' },
    { sym: 'H', el: 'Ion H⁺', before: '0e (orbital 1s trống)', action: 'Nhận dùng chung cặp 2e do N đưa ra', after: '2e dùng chung (đạt cấu hình bền giống He)' },
  ],
};

const IONIC_KEYS = ['NaCl', 'MgO', 'MgCl2', 'Na2O'];
const COVALENT_KEYS = ['HCl', 'Cl2', 'O2', 'N2', 'H2O', 'NH3', 'CO2'];

const MECHANISMS = [
  {
    id: 'ionic',
    pill: '1. Nhường – Nhận (Ion)',
    title: 'Cơ chế Nhường – Nhận electron (Liên kết Ion)',
    badge: 'NaCl · MgO · MgCl₂ · Na₂O',
    targetSaltMode: 'ion',
    keyNote: 'Mấu chốt cần nhớ: Liên kết ion có sự chuyển hẳn electron từ kim loại sang phi kim — hai lớp vỏ tách rời hoàn toàn và hút nhau bằng lực tĩnh điện. Electron sau khi chuyển sang phi kim vẫn mang màu của kim loại để dễ theo dõi nguồn gốc.',
  },
  {
    id: 'covalent',
    pill: '2. Góp chung đều (CHT)',
    title: 'Cơ chế Góp chung đều (Liên kết Cộng hóa trị)',
    badge: 'HCl · Cl₂ · O₂ · N₂ · H₂O · NH₃ · CO₂',
    targetSaltMode: 'ctct_dative',
    keyNote: 'Mấu chốt cần nhớ: Trong liên kết cộng hóa trị thường, các nguyên tử cùng góp electron tạo cặp dùng chung (nền vàng nhạt) — mỗi chấm giữ đúng màu của nguyên tử góp ra nó.',
  },
  {
    id: 'dative',
    pill: '3. Cho – Nhận (NH₃ + H⁺ → [NH₄]⁺)',
    title: 'Cơ chế Cho – Nhận (Liên kết Cộng hóa trị phối trí: [NH₄]⁺)',
    badge: '1 bên góp cả cặp 2e · Mũi tên N → H',
    targetSaltMode: 'ctct_dative',
    keyNote: 'Chỗ hay nhầm: N không mất 2 electron. N đưa cặp electron riêng (hai chấm màu của N) ra dùng chung với H⁺, nên quanh N vẫn đủ 8 electron. Màu chỉ cho biết electron từ đâu tới, bốn liên kết N–H trong NH₄⁺ giống hệt nhau.',
  },
];

/**
 * Tab 1 — Lý thuyết Liên kết (Ion · CHT · Cho–Nhận) trong LewisGame.jsx
 */
export default function LewisBondTheoryPanel({ soundEnabled = true, onOpenOnBoard }) {
  const [mechId, setMechId] = useState('ionic');
  const [ionKey, setIonKey] = useState('NaCl');
  const [covKey, setCovKey] = useState('HCl');

  const mech = MECHANISMS.find((m) => m.id === mechId) || MECHANISMS[0];
  const activeSubstance =
    mechId === 'ionic'
      ? IONIC_SUBSTANCES[ionKey] || IONIC_SUBSTANCES.NaCl
      : mechId === 'covalent'
        ? COVALENT_SUBSTANCES[covKey] || COVALENT_SUBSTANCES.HCl
        : DATIVE_SUBSTANCE;

  const canOpenOnBoard = Boolean(onOpenOnBoard && BOARD_FORMULAS.has(activeSubstance.formula));

  return (
    <div
      data-testid="lewis-theory-panel"
      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4 text-sm"
    >
      {/* Header + Nút Mở trên Bảng vẽ (ẩn nếu chất chưa có trong Bảng vẽ, ví dụ Na₂O) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#C93C1B]">
            Chặng 1 · Lý thuyết trực quan 3 Cơ chế Liên kết hóa học (Hóa học 10 KNTT)
          </div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]">
            {mech.title}: {activeSubstance.formula}
          </div>
        </div>
        {canOpenOnBoard && (
          <button
            type="button"
            data-testid="lewis-theory-open-board-btn"
            onClick={() => {
              playSound('click', soundEnabled);
              onOpenOnBoard(activeSubstance.formula, mech.targetSaltMode);
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#B23315] text-white text-xs sm:text-sm font-extrabold cursor-pointer inline-flex items-center gap-1.5 shadow-xs transition"
          >
            <span>Mở {activeSubstance.formula} trên Bảng vẽ</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 3 nút chọn cơ chế */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2" data-testid="lewis-theory-mech-tabs">
        {MECHANISMS.map((m) => {
          const active = m.id === mech.id;
          return (
            <button
              key={m.id}
              type="button"
              data-testid={`lewis-mech-${m.id}`}
              onClick={() => {
                setMechId(m.id);
                playSound('click', soundEnabled);
              }}
              className={`min-h-[44px] px-3.5 py-2.5 rounded-xl border-2 text-left cursor-pointer transition ${
                active
                  ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                  : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#C93C1B]'
              }`}
            >
              <div className="text-xs sm:text-sm font-extrabold">{m.pill}</div>
              <div className={`text-[12px] mt-0.5 ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                {m.badge}
              </div>
            </button>
          );
        })}
      </div>

      {/* Bộ chọn chất mẫu cho Mục 1 (Ion) và Mục 2 (CHT) */}
      {mechId === 'ionic' && (
        <div className="flex flex-wrap items-center gap-1.5" data-testid="lewis-theory-ion-picker">
          <span className="text-xs font-bold text-[#475569] mr-1">Chọn hợp chất ion:</span>
          {IONIC_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              data-testid={`lewis-theory-pick-${k}`}
              onClick={() => {
                setIonKey(k);
                playSound('click', soundEnabled);
              }}
              className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-sm font-extrabold border cursor-pointer transition ${
                ionKey === k
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-50'
              }`}
            >
              {CHAT_ION[k].ten}
            </button>
          ))}
        </div>
      )}

      {mechId === 'covalent' && (
        <div className="flex flex-wrap items-center gap-1.5" data-testid="lewis-theory-cov-picker">
          <span className="text-xs font-bold text-[#475569] mr-1">Chọn phân tử CHT:</span>
          {COVALENT_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              data-testid={`lewis-theory-pick-${k}`}
              onClick={() => {
                setCovKey(k);
                playSound('click', soundEnabled);
              }}
              className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-sm font-extrabold border cursor-pointer transition ${
                covKey === k
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-50'
              }`}
            >
              {CHAT_CHUNG[k].ten}
            </button>
          ))}
        </div>
      )}

      {/* 2 cột: Trái = Hoạt họa electron | Phải = Bảng đếm tổng số e từng nguyên tố */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6 bg-slate-50 rounded-2xl border border-slate-200 p-3.5">
          <BondAnimationPlayer
            kind={mechId === 'ionic' ? 'ion' : 'chung'}
            ma={activeSubstance.ma}
            showEquations={mechId === 'ionic'}
            afterBtnTestId="lewis-theory-phase-toggle"
            testId="lewis-theory-anim"
            soundEnabled={soundEnabled}
          />
        </div>

        <div className="lg:col-span-6 space-y-3">
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
            <div className="text-[14.5px] font-black text-[#1B263B]">
              Bảng đếm tổng số electron của từng nguyên tố ({activeSubstance.formula}):
            </div>
            <div>
              <table className="w-full table-fixed text-[13px] border-collapse bg-white rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-[#1B263B] text-white">
                    <th className="w-[24%] p-1.5 sm:p-2.5 text-left break-words">Nguyên tố</th>
                    <th className="w-[24%] p-1.5 sm:p-2.5 text-left break-words">Trước liên kết</th>
                    <th className="w-[26%] p-1.5 sm:p-2.5 text-left break-words">Biến đổi</th>
                    <th className="w-[26%] p-1.5 sm:p-2.5 text-left break-words">Sau liên kết</th>
                  </tr>
                </thead>
                <tbody>
                  {activeSubstance.rows.map((r) => {
                    const dotColor = MAU_E[r.sym] || '#475569';
                    return (
                      <tr key={r.el} className="border-t border-slate-200 bg-white">
                        <td className="p-1.5 sm:p-2.5 font-extrabold text-[#1B263B] break-words">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              aria-hidden="true"
                              data-testid={`lewis-table-dot-${r.sym}`}
                              style={{ backgroundColor: dotColor }}
                              className="inline-block w-3 h-3 rounded-full border border-[#1B263B]/40 shrink-0"
                            />
                            <span>{r.el}</span>
                          </span>
                        </td>
                        <td className="p-1.5 sm:p-2.5 font-semibold text-slate-700 break-words">{r.before}</td>
                        <td className="p-1.5 sm:p-2.5 font-semibold text-slate-700 break-words">{r.action}</td>
                        <td className="p-1.5 sm:p-2.5 font-extrabold text-[#1B263B] break-words">{r.after}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFBEB] border border-amber-300 p-3.5 text-[13.5px] text-[#92400E] leading-relaxed flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-[#C93C1B] shrink-0 mt-0.5" />
            <span>{mech.keyNote}</span>
          </div>

          {/* Bảng đối chiếu nhanh 3 cơ chế */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
              <div className="font-black text-[#1B263B]">Liên kết Ion</div>
              <div className="text-[#475569] font-semibold mt-0.5">Chuyển hẳn · 2 vỏ rời</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
              <div className="font-black text-[#1B263B]">CHT thường</div>
              <div className="text-[#475569] font-semibold mt-0.5">Mỗi bên góp e chung</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
              <div className="font-black text-[#1B263B]">
                Cho – Nhận (<span style={{ color: MAU_E.N }}>N → H</span>)
              </div>
              <div className="text-[#475569] font-semibold mt-0.5">1 bên đưa cả cặp 2e</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const VALENCE_E_MAP = {
  H: 1, Li: 1, Na: 1, K: 1,
  Be: 2, Mg: 2, Ca: 2, Ba: 2,
  B: 3, Al: 3,
  C: 4, Si: 4,
  N: 5, P: 5,
  O: 6, S: 6,
  F: 7, Cl: 7, Br: 7, I: 7,
};

const IONIC_METALS = new Set(['Li', 'Na', 'K', 'Mg', 'Ca', 'Ba', 'Al']);

function edgeOrder(type) {
  if (type === 'double' || type === 'double_dative') return 2;
  if (type === 'triple') return 3;
  if (type === 'ionic') return 0;
  return 1;
}

/**
 * Hộp "Phân tích đếm e Trước → Sau" tự động thích ứng theo chất đang mở trên bảng vẽ Lewis
 */
export function LewisBeforeAfterBox({ mol, nodes = [], edges = [], saltMode = 'ion' }) {
  if (!mol || !nodes.length) return null;

  const isIonicMode = Boolean((mol.isIonic || mol.isSalt) && saltMode === 'ion');

  const summaryRows = [];
  const seenKey = new Set();

  nodes.forEach((n) => {
    const valInit = VALENCE_E_MAP[n.el] ?? 4;
    const incident = edges.filter((e) => e.from === n.id || e.to === n.id);
    const ionicCount = incident.filter((e) => e.type === 'ionic').length;
    const normalOrder = incident
      .filter((e) => e.type !== 'ionic' && e.type !== 'dative' && e.type !== 'double_dative')
      .reduce((s, e) => s + edgeOrder(e.type), 0);
    const dativeOut = incident
      .filter((e) => (e.type === 'dative' || e.type === 'double_dative') && e.from === n.id)
      .reduce((s, e) => s + edgeOrder(e.type), 0);
    const dativeIn = incident
      .filter((e) => (e.type === 'dative' || e.type === 'double_dative') && e.to === n.id)
      .reduce((s, e) => s + edgeOrder(e.type), 0);

    const loneE = Number(n.loneE || 0);
    const isMetalIon = isIonicMode && IONIC_METALS.has(n.el);
    const totalAfter = isMetalIon
      ? 8
      : loneE + 2 * (normalOrder + dativeOut + dativeIn);

    let action = '';
    if (isMetalIon) {
      action = `Nhường hẳn ${valInit}e tạo cation ${n.el}${valInit > 1 ? `${valInit}+` : '+'}`;
    } else if (isIonicMode && ionicCount > 0 && normalOrder === 0 && dativeOut === 0 && dativeIn === 0) {
      const gained = Math.max(1, 8 - valInit);
      action = `Nhận hẳn ${gained}e tạo anion [${n.el}]${gained > 1 ? `${gained}−` : '−'}`;
    } else {
      const parts = [];
      if (normalOrder > 0) parts.push(`góp chung ${normalOrder}e`);
      if (dativeOut > 0) parts.push(`cho dùng chung ${dativeOut} cặp 2e (→)`);
      if (dativeIn > 0) parts.push(`nhận dùng chung ${dativeIn} cặp 2e (→)`);
      if (ionicCount > 0) parts.push(`nhận ${ionicCount}e từ ion kim loại`);
      action = parts.length ? parts.join(' + ') : `giữ ${loneE}e tự do`;
    }

    const afterLabel = isMetalIon
      ? `0e lớp ngoài → còn 8e lớp trong bền ✓`
      : `${totalAfter}e xung quanh (${loneE}e riêng + ${totalAfter - loneE}e chung)${totalAfter === 8 || (n.el === 'H' && totalAfter === 2) ? ' ✓' : ''}`;

    const dedupKey = `${n.el}|${action}|${afterLabel}`;
    if (!seenKey.has(dedupKey)) {
      seenKey.add(dedupKey);
      summaryRows.push({
        el: n.el,
        before: `${valInit}e hóa trị`,
        action,
        after: afterLabel,
      });
    }
  });

  if (!summaryRows.length) return null;

  return (
    <div
      data-testid="lewis-before-after-box"
      className="rounded-2xl border border-sky-200 bg-sky-50/60 p-3.5 space-y-2 text-xs sm:text-[13px]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-black text-[#1B263B]">
          Phân tích đếm electron Trước → Sau của <span className="font-mono text-[#E84A27]">{mol.formula}</span>
        </span>
        <span className="px-2 py-0.5 rounded-lg bg-white border border-sky-200 text-[11px] font-bold text-sky-900">
          {isIonicMode ? 'Cơ chế Nhường – Nhận (Ion)' : 'Cơ chế Dùng chung (CHT / Cho–Nhận)'}
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse bg-white rounded-xl overflow-hidden text-xs">
          <thead>
            <tr className="bg-slate-100 text-[#1B263B]">
              <th className="p-2 text-left border-b border-slate-200">Nguyên tử</th>
              <th className="p-2 text-left border-b border-slate-200">e hóa trị ban đầu</th>
              <th className="p-2 text-left border-b border-slate-200">Cơ chế tham gia</th>
              <th className="p-2 text-left border-b border-slate-200">Tổng e sau liên kết</th>
            </tr>
          </thead>
          <tbody className="text-slate-700">
            {summaryRows.map((r, i) => (
              <tr key={i} className="border-t border-slate-100">
                <td className="p-2 font-mono font-black text-[#1B263B]">{r.el}</td>
                <td className="p-2 font-semibold whitespace-nowrap">{r.before}</td>
                <td className="p-2 font-semibold">{r.action}</td>
                <td className="p-2 font-bold text-emerald-800">{r.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
