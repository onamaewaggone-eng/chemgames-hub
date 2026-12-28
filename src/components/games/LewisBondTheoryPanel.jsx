import React, { useState } from 'react';
import { ArrowRight, ArrowLeftRight, Sparkles } from '../Icons';
import { playSound } from '../../utils/helpers';
import { HinhIonSvg, HinhGopChungSvg, HinhChoNhanSvg } from '../shared/Grade10TheoryDiagrams';

const MECHANISMS = [
  {
    id: 'ionic',
    pill: '1. Nhường – Nhận (Ion: NaCl)',
    title: 'Cơ chế Nhường – Nhận electron (Liên kết Ion: NaCl)',
    badge: '2 vòng tách biệt · Hút tĩnh điện',
    targetFormula: 'NaCl',
    targetSaltMode: 'ion',
    beforeCaption: 'Na (11e: 2, 8, 1) có 1e lớp ngoài dễ nhường; Cl (17e: 2, 8, 7) có 7e lớp ngoài thiếu 1e.',
    afterCaption: '1e của Na tách hẳn sang Cl → tạo 2 ion trái dấu [Na]⁺ và [Cl]⁻ hút nhau bằng lực tĩnh điện (không dùng chung e).',
    rows: [
      {
        el: 'Na (Z = 11)',
        before: '11e (2, 8, 1) · 1e lớp ngoài',
        action: 'Nhường hẳn 1e cho Cl → thành [Na]⁺',
        after: '10e (2, 8) · lớp ngoài cùng có 8e, giống Ne',
        tone: 'text-orange-900 bg-orange-50/60',
      },
      {
        el: 'Cl (Z = 17)',
        before: '17e (2, 8, 7) · 7e lớp ngoài',
        action: 'Nhận hẳn 1e từ Na → thành [Cl]⁻',
        after: '18e (2, 8, 8) · đạt 8e lớp ngoài giống Ar',
        tone: 'text-sky-900 bg-sky-50/60',
      },
    ],
    keyNote: 'Mấu chốt cần nhớ: Liên kết ion có sự chuyển hẳn electron từ kim loại sang phi kim — hai lớp vỏ tách rời hoàn toàn.',
  },
  {
    id: 'covalent',
    pill: '2. Góp chung đều (CHT: HCl)',
    title: 'Cơ chế Góp chung đều (Liên kết Cộng hóa trị thường: HCl)',
    badge: 'Vùng giao nhau (Venn) · Mỗi bên góp 1e',
    targetFormula: 'HCl',
    targetSaltMode: 'ctct_dative',
    beforeCaption: 'H có 1e độc thân (thiếu 1e để đạt 2e giống He); Cl có 7e lớp ngoài (thiếu 1e để đạt 8e giống Ar).',
    afterCaption: 'Mỗi nguyên tử góp 1e tạo 1 cặp 2e dùng chung nằm trong vùng giao nhau — cặp 2e này được đếm cho CẢ H lẫn Cl.',
    rows: [
      {
        el: 'H (Z = 1)',
        before: '1e hóa trị (1e độc thân)',
        action: 'Góp 1e vào vùng chung với Cl',
        after: '2e dùng chung (đạt cấu hình bền giống He)',
        tone: 'text-orange-900 bg-orange-50/60',
      },
      {
        el: 'Cl (Z = 17)',
        before: '7e hóa trị (3 cặp riêng + 1e lẻ)',
        action: 'Góp 1e vào vùng chung + giữ 6e riêng',
        after: '8e xung quanh (2e chung + 6e riêng, giống Ar)',
        tone: 'text-sky-900 bg-sky-50/60',
      },
    ],
    keyNote: 'Mấu chốt cần nhớ: Trong liên kết cộng hóa trị thường, cả 2 nguyên tử cùng góp số e bằng nhau và dùng chung vùng giao nhau.',
  },
  {
    id: 'dative',
    pill: '3. Cho – Nhận (NH₃ + H⁺ → [NH₄]⁺)',
    title: 'Cơ chế Cho – Nhận (Liên kết Cộng hóa trị phối trí: [NH₄]⁺)',
    badge: '1 bên góp cả cặp 2e · Mũi tên N → H',
    targetFormula: 'NH₄⁺',
    targetSaltMode: 'ctct_dative',
    beforeCaption: 'Trong NH₃, N đã đủ 8e và còn dư 1 cặp 2e tự do; ion H⁺ có orbital 1s trống hoàn toàn (0e).',
    afterCaption: 'N đưa cả cặp 2e tự do vào vùng giao nhau với H⁺ (biểu diễn N → H). Đặc biệt: N KHÔNG mất e, vẫn đủ 8e xung quanh!',
    rows: [
      {
        el: 'N (trong NH₃)',
        before: '8e xung quanh (3 cặp chung + 1 cặp riêng)',
        action: 'Đưa 1 cặp 2e riêng vào vùng chung (N → H), KHÔNG mất e',
        after: 'Vẫn đủ 8e xung quanh (4 cặp e chung)',
        tone: 'text-emerald-900 bg-emerald-50/70',
      },
      {
        el: 'Ion H⁺',
        before: '0e (orbital 1s trống)',
        action: 'Nhận dùng chung cặp 2e do N đưa ra',
        after: '2e dùng chung (đạt cấu hình bền giống He)',
        tone: 'text-amber-900 bg-amber-50/70',
      },
    ],
    keyNote: 'Mấu chốt hay bị nhầm: N KHÔNG cho đứt 2e (nếu mất hẳn sẽ thành 6e, sai!). N chỉ đưa cặp 2e ra DÙNG CHUNG nên tổng e quanh N vẫn giữ nguyên 8e.',
  },
];

function IonicMechanismSvg({ isAfter }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-2">
      <HinhIonSvg isAfter={isAfter} testId="lewis-mech-ionic-svg" />
    </div>
  );
}

function CovalentMechanismSvg({ isAfter }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-2">
      <HinhGopChungSvg isAfter={isAfter} testId="lewis-mech-covalent-svg" />
    </div>
  );
}

function DativeMechanismSvg({ isAfter }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-2">
      <HinhChoNhanSvg isAfter={isAfter} testId="lewis-mech-dative-svg" />
    </div>
  );
}

/**
 * Tab 1 — Lý thuyết Liên kết (Ion · CHT · Cho–Nhận) trong LewisGame.jsx
 */
export default function LewisBondTheoryPanel({ soundEnabled = true, onOpenOnBoard }) {
  const [mechId, setMechId] = useState('ionic');
  const [phase, setPhase] = useState('after'); // 'before' | 'after'

  const mech = MECHANISMS.find((m) => m.id === mechId) || MECHANISMS[0];
  const isAfter = phase === 'after';

  return (
    <div
      data-testid="lewis-theory-panel"
      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4 text-sm"
    >
      {/* Header + Chọn 3 cơ chế */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#E84A27]">
            Chặng 1 · Lý thuyết trực quan 3 Cơ chế Liên kết hóa học (Hóa học 10 KNTT)
          </div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]">{mech.title}</div>
        </div>
        {onOpenOnBoard && (
          <button
            type="button"
            data-testid="lewis-theory-open-board-btn"
            onClick={() => {
              playSound('click', soundEnabled);
              onOpenOnBoard(mech.targetFormula, mech.targetSaltMode);
            }}
            className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs sm:text-sm font-extrabold cursor-pointer inline-flex items-center gap-1.5 shadow-xs transition"
          >
            <span>Mở {mech.targetFormula} trên Bảng vẽ</span>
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
              className={`px-3.5 py-2.5 rounded-xl border-2 text-left cursor-pointer transition ${
                active
                  ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                  : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
              }`}
            >
              <div className="text-xs sm:text-sm font-extrabold">{m.pill}</div>
              <div className={`text-[11.5px] mt-0.5 ${active ? 'text-amber-300' : 'text-slate-500'}`}>
                {m.badge}
              </div>
            </button>
          );
        })}
      </div>

      {/* 2 cột: Trái = Mô phỏng SVG Trước <-> Sau | Phải = Bảng đếm tổng số e từng nguyên tố */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6 bg-slate-50 rounded-2xl border border-slate-200 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase text-slate-600">
              Trạng thái: <b className="text-[#E84A27]">{isAfter ? 'Sau liên kết' : 'Trước liên kết'}</b>
            </span>
            <button
              type="button"
              data-testid="lewis-theory-phase-toggle"
              onClick={() => {
                setPhase((p) => (p === 'before' ? 'after' : 'before'));
                playSound('click', soundEnabled);
              }}
              className="px-3 py-1.5 rounded-xl bg-[#1B263B] hover:bg-[#273856] text-white text-xs font-extrabold cursor-pointer inline-flex items-center gap-1.5 transition"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-amber-300" />
              <span>Trước liên kết ⇄ Sau liên kết</span>
            </button>
          </div>

          {mech.id === 'ionic' && <IonicMechanismSvg isAfter={isAfter} />}
          {mech.id === 'covalent' && <CovalentMechanismSvg isAfter={isAfter} />}
          {mech.id === 'dative' && <DativeMechanismSvg isAfter={isAfter} />}

          <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-[13.5px] text-slate-700 leading-relaxed">
            {isAfter ? mech.afterCaption : mech.beforeCaption}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3">
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-3.5 space-y-2.5">
            <div className="text-[14.5px] font-black text-[#1B263B]">
              Bảng đếm tổng số electron của từng nguyên tố (Trước → Sau):
            </div>
            <div>
              <table className="w-full table-fixed text-[13px] border-collapse bg-white rounded-xl overflow-hidden">
                <thead>
                  <tr className="bg-[#1B263B] text-white">
                    <th className="w-[22%] p-1.5 sm:p-2.5 text-left break-words">Nguyên tố</th>
                    <th className="w-[24%] p-1.5 sm:p-2.5 text-left break-words">Trước liên kết</th>
                    <th className="w-[27%] p-1.5 sm:p-2.5 text-left break-words">Biến đổi</th>
                    <th className="w-[27%] p-1.5 sm:p-2.5 text-left break-words">Sau liên kết</th>
                  </tr>
                </thead>
                <tbody>
                  {mech.rows.map((r) => (
                    <tr key={r.el} className={`border-t border-slate-200 ${r.tone}`}>
                      <td className="p-1.5 sm:p-2.5 font-mono font-black break-words">{r.el}</td>
                      <td className="p-1.5 sm:p-2.5 font-semibold break-words">{r.before}</td>
                      <td className="p-1.5 sm:p-2.5 font-semibold break-words">{r.action}</td>
                      <td className="p-1.5 sm:p-2.5 font-extrabold break-words">{r.after}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3.5 text-[13.5px] text-amber-950 leading-relaxed flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-[#E84A27] shrink-0 mt-0.5" />
            <span>{mech.keyNote}</span>
          </div>

          {/* Bảng đối chiếu nhanh 3 cơ chế */}
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-orange-50 border border-orange-200 p-2.5">
              <div className="font-black text-orange-950">Liên kết Ion</div>
              <div className="text-orange-800 font-semibold mt-0.5">Cho hẳn · 2 vòng rời</div>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5">
              <div className="font-black text-sky-950">CHT thường</div>
              <div className="text-sky-800 font-semibold mt-0.5">Mỗi bên góp 1e chung</div>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5">
              <div className="font-black text-emerald-950">Cho – Nhận (→)</div>
              <div className="text-emerald-800 font-semibold mt-0.5">1 bên đưa cả cặp 2e</div>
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
