import React, { useMemo, useState } from 'react';
import ModalShell from './shared/ModalShell';
import {
  ACTIVITY_SERIES_METALS,
  SOLUBILITY_ANIONS,
  SOLUBILITY_ROWS,
  STANDARD_MOLAR_VOLUME_25C,
  analyzeToolkitFormula,
  calcStoichiometryFromInputs,
} from '../utils/chemToolkit';

const FORMULA_EXAMPLES = ['H₂SO₄', 'CuSO₄·5H₂O', 'Fe₂(SO₄)₃', 'Ca(OH)₂', 'KMnO₄', 'NH₄NO₃'];

const SOLUBILITY_BADGE_MAP = {
  T: { label: 'T', title: 'Tan tốt', cls: 'bg-emerald-100 text-emerald-900 border-emerald-300' },
  K: { label: 'K', title: 'Không tan (kết tủa)', cls: 'bg-red-100 text-red-900 border-red-300' },
  I: { label: 'I', title: 'Ít tan', cls: 'bg-amber-100 text-amber-900 border-amber-300' },
  '-': { label: '—', title: 'Phân hủy hoặc không tồn tại', cls: 'bg-slate-100 text-slate-500 border-slate-200' },
};

export default function ChemToolkitModal({ open, onClose }) {
  const [tab, setTab] = useState('molar'); // 'molar' | 'solubility' | 'convert'
  const [formulaInput, setFormulaInput] = useState('CuSO4.5H2O');

  // State tab Quy đổi đại lượng
  const [massInput, setMassInput] = useState('4.9');
  const [molarInput, setMolarInput] = useState('98');
  const [molInput, setMolInput] = useState('');
  const [gasInput, setGasInput] = useState('');

  const [solVolL, setSolVolL] = useState('0.2');
  const [solCm, setSolCm] = useState('1.5');
  const [solMassSolute, setSolMassSolute] = useState('11.7');
  const [solMassTotal, setSolMassTotal] = useState('200');

  const analysis = useMemo(() => analyzeToolkitFormula(formulaInput), [formulaInput]);

  const stoichResult = useMemo(
    () =>
      calcStoichiometryFromInputs({
        m: massInput,
        M: molarInput,
        n: molInput,
        V: gasInput,
      }),
    [massInput, molarInput, molInput, gasInput],
  );

  const cmMoles = useMemo(() => {
    const v = Number(String(solVolL).replace(',', '.'));
    const cm = Number(String(solCm).replace(',', '.'));
    if (!Number.isFinite(v) || !Number.isFinite(cm) || v < 0 || cm < 0) return null;
    return Math.round(v * cm * 10000) / 10000;
  }, [solVolL, solCm]);

  const cPercent = useMemo(() => {
    const ms = Number(String(solMassSolute).replace(',', '.'));
    const mt = Number(String(solMassTotal).replace(',', '.'));
    if (!Number.isFinite(ms) || !Number.isFinite(mt) || mt <= 0 || ms < 0) return null;
    return Math.round((ms / mt) * 10000) / 100;
  }, [solMassSolute, solMassTotal]);

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Bộ Công cụ Hóa học tra cứu nhanh"
      subtitle="Tra cứu trực tiếp khi đang làm bài – không mất tiến độ hay đồng hồ câu hiện tại"
      maxWidthClass="max-w-5xl"
      testId="chem-toolkit-modal"
    >
      <div className="bg-white px-4 pt-3 pb-2 border-b border-slate-200 flex flex-wrap gap-2 shrink-0">
        {[
          { id: 'molar', label: '1. Tính M & % Khối lượng' },
          { id: 'solubility', label: '2. Bảng tính tan & Dãy hoạt động' },
          { id: 'convert', label: <>3. Quy đổi n – m – V (24,79 L) – C<sub>M</sub> – C%</> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            data-testid={`toolkit-tab-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer transition ${
              tab === t.id
                ? 'bg-[#1B263B] text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 bg-[#F4F6F9] space-y-4 text-xs sm:text-sm">
        {/* TAB 1: TÍNH PHÂN TỬ KHỐI M & % KHỐI LƯỢNG */}
        {tab === 'molar' && (
          <div className="space-y-4" data-testid="toolkit-molar-panel">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-extrabold uppercase tracking-wider text-[#1B263B]">
                  Nhập công thức hóa học (hỗ trợ Unicode, ASCII, chữ thường hoặc ngậm nước):
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {FORMULA_EXAMPLES.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setFormulaInput(ex)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#1B263B] hover:text-white text-xs font-bold text-[#1B263B] cursor-pointer transition"
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="text"
                data-testid="toolkit-formula-input"
                value={formulaInput}
                onChange={(e) => setFormulaInput(e.target.value)}
                placeholder="VD: H2SO4, CuSO4.5H2O, Fe2(SO4)3, Ca(OH)2..."
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E84A27] outline-none font-black text-base text-[#1B263B]"
              />

              {analysis.valid ? (
                <div className="space-y-3 pt-1">
                  <div className="bg-[#1B263B] text-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] uppercase font-bold text-slate-300">Công thức chuẩn hóa</div>
                      <div className="text-2xl font-black text-amber-300" data-testid="toolkit-formula-unicode">
                        {analysis.unicode}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] uppercase font-bold text-slate-300">Phân tử khối (M)</div>
                      <div className="text-2xl font-black text-white tabular-nums" data-testid="toolkit-molar-mass">
                        {analysis.molarMass} <span className="text-sm font-bold text-slate-300">g/mol</span>
                      </div>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse bg-white rounded-xl overflow-hidden border border-slate-200">
                      <thead>
                        <tr className="bg-slate-100 text-[#1B263B] font-extrabold text-left">
                          <th className="px-3 py-2">Nguyên tố</th>
                          <th className="px-3 py-2">Số nguyên tử</th>
                          <th className="px-3 py-2">NTK (amu)</th>
                          <th className="px-3 py-2">Khối lượng (g/mol)</th>
                          <th className="px-3 py-2">% Khối lượng</th>
                        </tr>
                      </thead>
                      <tbody>
                        {analysis.breakdown.map((row) => (
                          <tr key={row.symbol} className="border-t border-slate-100">
                            <td className="px-3 py-2 font-black text-[#1B263B]">
                              {row.symbol} <span className="font-semibold text-slate-500">({row.name})</span>
                            </td>
                            <td className="px-3 py-2 font-bold tabular-nums">{row.count}</td>
                            <td className="px-3 py-2 tabular-nums">{row.atomicMass}</td>
                            <td className="px-3 py-2 font-bold tabular-nums">{row.totalMass}</td>
                            <td className="px-3 py-2 font-black text-[#E84A27] tabular-nums">{String(row.percent).replace('.', ',')}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-xs font-bold">
                  {analysis.error}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: BẢNG TÍNH TAN & DÃY HOẠT ĐỘNG HÓA HỌC */}
        {tab === 'solubility' && (
          <div className="space-y-4" data-testid="toolkit-solubility-panel">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-black text-[#1B263B]">1. Bảng tính tan Hydroxide &amp; Muối trong nước (20 °C)</h3>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                  {Object.entries(SOLUBILITY_BADGE_MAP).map(([k, v]) => (
                    <span key={k} className={`px-2 py-0.5 rounded-md border ${v.cls}`}>
                      {v.label}: {v.title}
                    </span>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-[660px] w-full text-[11px] border-collapse border border-slate-200 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-[#1B263B] text-white font-extrabold">
                      <th className="px-2.5 py-2 text-left">Cation \ Anion</th>
                      {SOLUBILITY_ANIONS.map((an) => (
                        <th key={an} className="px-2 py-2 text-center">{an}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {SOLUBILITY_ROWS.map((row) => (
                      <tr key={row.cation} className="border-t border-slate-200">
                        <td className="px-2.5 py-1.5 font-black text-[#1B263B] bg-slate-50 whitespace-nowrap">
                          {row.cation}
                        </td>
                        {row.vals.map((code, i) => {
                          const meta = SOLUBILITY_BADGE_MAP[code] || SOLUBILITY_BADGE_MAP['-'];
                          return (
                            <td
                              key={`${row.cation}_${i}`}
                              title={`${row.cation} + ${SOLUBILITY_ANIONS[i]}: ${meta.title}`}
                              className={`px-1.5 py-1.5 text-center font-black border-l border-slate-100 ${meta.cls}`}
                            >
                              {meta.label}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-3">
              <h3 className="text-sm font-black text-[#1B263B]">
                2. Dãy hoạt động hóa học của Kim loại (Mạnh → Yếu dần)
              </h3>
              <div className="flex flex-wrap items-center gap-1.5">
                {ACTIVITY_SERIES_METALS.map((m, idx) => (
                  <React.Fragment key={m.sym}>
                    <span
                      title={m.note}
                      className={`px-2.5 py-1 rounded-xl text-xs font-black border cursor-help ${
                        m.isRef
                          ? 'bg-[#E84A27] text-white border-[#E84A27]'
                          : idx < 3
                          ? 'bg-amber-100 text-amber-950 border-amber-300'
                          : idx < 10
                          ? 'bg-sky-50 text-[#1B263B] border-sky-200'
                          : 'bg-slate-100 text-slate-600 border-slate-300'
                      }`}
                    >
                      {m.sym}
                    </span>
                    {idx < ACTIVITY_SERIES_METALS.length - 1 && (
                      <span className="text-slate-400 font-bold text-xs">›</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-700">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                  <b>K, Na, Ca, Ba:</b> Khử nước ở nhiệt độ thường tạo kiềm + khí H₂↑.
                </div>
                <div className="bg-sky-50 border border-sky-200 rounded-xl p-2.5">
                  <b>Trước (H):</b> Đẩy H⁺ trong HCl, H₂SO₄ loãng giải phóng H₂↑.
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5">
                  <b>Đứng trước đẩy đứng sau:</b> Kim loại từ Mg trở đi đẩy kim loại yếu hơn ra khỏi dung dịch muối.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: QUY ĐỔI ĐẠI LƯỢNG HÓA HỌC (GDPT 2018: 24,79 L/MOL) */}
        {tab === 'convert' && (
          <div className="space-y-4" data-testid="toolkit-convert-panel">
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-black text-[#1B263B]">
                  1. Quy đổi Mol (n) ↔ Khối lượng (m) ↔ Thể tích khí ở đkc (25 °C, 1 bar: {STANDARD_MOLAR_VOLUME_25C} L/mol)
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    if (analysis.valid) setMolarInput(String(analysis.molarMass));
                  }}
                  className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 text-xs font-extrabold cursor-pointer"
                >
                  Lấy M từ Tab 1 ({analysis.valid ? `${analysis.molarMass} g/mol` : '—'})
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div>
                  <label className="font-bold text-slate-500">Khối lượng m (g)</label>
                  <input
                    type="number"
                    step="any"
                    value={massInput}
                    onChange={(e) => { setMassInput(e.target.value); setMolInput(''); setGasInput(''); }}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500">Phân tử khối M (g/mol)</label>
                  <input
                    type="number"
                    step="any"
                    value={molarInput}
                    onChange={(e) => setMolarInput(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500">Hoặc nhập thẳng n (mol)</label>
                  <input
                    type="number"
                    step="any"
                    value={molInput}
                    onChange={(e) => { setMolInput(e.target.value); setMassInput(''); setGasInput(''); }}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-500">Hoặc nhập V khí đkc (L)</label>
                  <input
                    type="number"
                    step="any"
                    value={gasInput}
                    onChange={(e) => { setGasInput(e.target.value); setMassInput(''); setMolInput(''); }}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                  />
                </div>
              </div>

              {stoichResult && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
                  <div className="bg-[#1B263B] text-white rounded-xl p-3">
                    <div className="text-slate-300 font-bold">Số mol (n)</div>
                    <div className="text-lg font-black text-amber-300 tabular-nums">{stoichResult.n} mol</div>
                  </div>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                    <div className="text-emerald-800 font-bold">Khối lượng (m = n × M)</div>
                    <div className="text-lg font-black text-emerald-950 tabular-nums">
                      {stoichResult.m !== null ? `${stoichResult.m} g` : '—'}
                    </div>
                  </div>
                  <div className="bg-sky-50 border border-sky-200 rounded-xl p-3">
                    <div className="text-sky-800 font-bold">Thể tích khí đkc (V = n × 24,79)</div>
                    <div className="text-lg font-black text-sky-950 tabular-nums">{stoichResult.V} L</div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-2.5">
                <div className="font-black text-[#1B263B] text-sm">2. Nồng độ mol (C<sub>M</sub> = n / V<sub>dd</sub>)</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-500">Thể tích V<sub>dd</sub> (Lít)</label>
                    <input
                      type="number"
                      step="any"
                      value={solVolL}
                      onChange={(e) => setSolVolL(e.target.value)}
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-500">Nồng độ C<sub>M</sub> (mol/L)</label>
                    <input
                      type="number"
                      step="any"
                      value={solCm}
                      onChange={(e) => setSolCm(e.target.value)}
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                    />
                  </div>
                </div>
                <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-2.5 font-extrabold text-indigo-950">
                  Số mol chất tan n = C<sub>M</sub> × V = <span className="text-[#E84A27]">{cmMoles ?? '—'} mol</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs space-y-2.5">
                <div className="font-black text-[#1B263B] text-sm">3. Nồng độ phần trăm (C% = m_ct / m_dd × 100%)</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-500">Khối lượng chất tan (g)</label>
                    <input
                      type="number"
                      step="any"
                      value={solMassSolute}
                      onChange={(e) => setSolMassSolute(e.target.value)}
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-500">Khối lượng dung dịch (g)</label>
                    <input
                      type="number"
                      step="any"
                      value={solMassTotal}
                      onChange={(e) => setSolMassTotal(e.target.value)}
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
                    />
                  </div>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 font-extrabold text-amber-950">
                  Nồng độ dung dịch C% = <span className="text-[#E84A27]">{cPercent !== null ? `${String(cPercent).replace('.', ',')}%` : '—'}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ModalShell>
  );
}
