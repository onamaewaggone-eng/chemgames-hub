import React, { useState } from 'react';
import { Check, RotateCcw, Eye, CheckCircle2, AlertTriangle, HelpCircle } from '../Icons';
import { playSound } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { duocXemDapAn } from '../../utils/xemDapAn';
import ODapSo from '../shared/ODapSo';
import { chamDapSo } from '../../utils/dapSo';

function parseNum(raw) {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : Number.NaN;
  const cleaned = String(raw || '').trim().replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.');
  if (!cleaned || !/^[+-]?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return Number.NaN;
  return Number(cleaned);
}

const EX1_TUBES = [
  { id: 'NaF', label: 'Ống 1: dd NaF', correct: 'Không có hiện tượng (AgF tan)', badge: 'AgF tan', eq: 'Không tạo kết tủa', color: 'bg-sky-50 border-sky-200 text-sky-900' },
  { id: 'NaCl', label: 'Ống 2: dd NaCl', correct: 'Kết tủa trắng sữa (AgCl↓)', badge: 'AgCl↓ trắng', eq: 'Ag⁺ + Cl⁻ → AgCl↓', color: 'bg-slate-50 border-slate-300 text-slate-900' },
  { id: 'NaBr', label: 'Ống 3: dd NaBr', correct: 'Kết tủa vàng nhạt (AgBr↓)', badge: 'AgBr↓ vàng nhạt', eq: 'Ag⁺ + Br⁻ → AgBr↓', color: 'bg-yellow-50 border-yellow-300 text-yellow-900' },
  { id: 'NaI', label: 'Ống 4: dd NaI', correct: 'Kết tủa vàng đậm (AgI↓)', badge: 'AgI↓ vàng đậm', eq: 'Ag⁺ + I⁻ → AgI↓', color: 'bg-amber-50 border-amber-400 text-amber-950' },
];

const EX1_PHENOM_POOL = [
  'Không có hiện tượng (AgF tan)',
  'Kết tủa trắng sữa (AgCl↓)',
  'Kết tủa vàng nhạt (AgBr↓)',
  'Kết tủa vàng đậm (AgI↓)',
];

const EX1_REAGENTS = [
  { id: 'AgNO3', label: 'Dung dịch AgNO₃', ok: true, msg: 'Chuẩn. Chỉ cần duy nhất dd AgNO₃ đã tạo 4 hiện tượng khác biệt rõ rệt cho cả 4 ion F⁻, Cl⁻, Br⁻, I⁻.' },
  { id: 'Cl2', label: 'Nước Cl₂ + Hexane', ok: false, msg: 'Chưa đủ: Nước Cl₂ chỉ phân biệt được Br⁻ (da cam) và I⁻ (tím), không phân biệt được NaF với NaCl.' },
  { id: 'litmus', label: 'Giấy quỳ tím', ok: false, msg: 'Không phân biệt được: cả 4 dung dịch muối halide này đều không cho 4 màu khác nhau trên quỳ tím.' },
  { id: 'H2SO4', label: 'Dung dịch H₂SO₄ loãng', ok: false, msg: 'Không phân biệt được: H₂SO₄ loãng không tạo kết tủa hay khí khác nhau với 4 dung dịch trên.' },
];

/**
 * CHẶNG 2 — QUY TRÌNH GIẢI & THỰC HÀNH TỪNG BƯỚC (CHƯƠNG 7 HALOGEN)
 */
export function HalogenStepsPanel({ soundEnabled = true, onGoStage }) {
  const isStudentView = useIsStudentView();
  const laGiaoVien = !isStudentView;
  const [exTab, setExTab] = useState(1); // 1 | 2

  // State Ví dụ 1 (Nhận biết 4 dd NaF, NaCl, NaBr, NaI)
  const [ex1Reagent, setEx1Reagent] = useState('');
  const [ex1Map, setEx1Map] = useState({});
  const [ex1Checked, setEx1Checked] = useState(false);

  // State Ví dụ 2A (Tăng giảm khối lượng Cl₂ + 2NaBr)
  const [ex2aInput, setEx2aInput] = useState('');
  const [ex2aStatus, setEx2aStatus] = useState(null); // null | 'ok' | 'wrong'
  const [ex2aShowSol, setEx2aShowSol] = useState(false);

  // State Ví dụ 2B (Hiệu suất H₂ + Cl₂ → 2HCl)
  const [ex2bInput, setEx2bInput] = useState('');
  const [ex2bStatus, setEx2bStatus] = useState(null);
  const [ex2bShowSol, setEx2bShowSol] = useState(false);

  const selectedReagentObj = EX1_REAGENTS.find((r) => r.id === ex1Reagent);
  const ex1AllCorrect =
    ex1Reagent === 'AgNO3' && EX1_TUBES.every((t) => ex1Map[t.id] === t.correct);

  const checkEx1 = () => {
    setEx1Checked(true);
    playSound(ex1AllCorrect ? 'correct' : 'wrong', soundEnabled);
  };

  const fillEx1Sample = () => {
    setEx1Reagent('AgNO3');
    const next = {};
    EX1_TUBES.forEach((t) => {
      next[t.id] = t.correct;
    });
    setEx1Map(next);
    setEx1Checked(true);
    playSound('snap', soundEnabled);
  };

  const checkEx2a = () => {
    const ok = chamDapSo(ex2aInput, 0.05, 0.002);
    setEx2aStatus(ok ? 'ok' : 'wrong');
    if (ok) setEx2aShowSol(true);
    playSound(ok ? 'correct' : 'wrong', soundEnabled);
  };

  const checkEx2b = () => {
    const ok = chamDapSo(ex2bInput, 3.2, 0.05);
    setEx2bStatus(ok ? 'ok' : 'wrong');
    if (ok) setEx2bShowSol(true);
    playSound(ok ? 'correct' : 'wrong', soundEnabled);
  };

  return (
    <div data-testid="ch7-steps-panel" className="px-4 pb-5 pt-4 space-y-4 text-sm">
      {/* Header Chặng 2 */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#E84A27]">
            Chặng 2 · Quy trình giải &amp; Thực hành từng bước · Chương 7
          </div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]">
            Lộ trình 3 bước xử lí bài nhận biết &amp; bài toán Halogen không bị nhầm
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {onGoStage && (
            <>
              <button
                type="button"
                onClick={() => {
                  playSound('click', soundEnabled);
                  onGoStage('halogen_theory');
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 bg-slate-50 text-[#1B263B] hover:border-[#E84A27] cursor-pointer"
              >
                ← Chặng 1: Lý thuyết
              </button>
              <button
                type="button"
                data-testid="ch7-goto-traps-btn"
                onClick={() => {
                  playSound('click', soundEnabled);
                  onGoStage('halogen_traps');
                }}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#1B263B] text-white hover:bg-[#273856] cursor-pointer"
              >
                Sang Chặng 3: 4 Bẫy hay gặp →
              </button>
            </>
          )}
        </div>
      </div>

      {/* Khung quy trình 3 bước */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {[
          {
            n: 'Bước 1',
            title: 'Xác định đúng loại chất & trạng thái',
            desc: 'Phân biệt đơn chất (X₂), acid (HX), muối dung dịch (X⁻) hay muối rắn (+ H₂SO₄ đặc) để tránh viết nhầm phản ứng.',
          },
          {
            n: 'Bước 2',
            title: 'Quét nhanh 4 ngoại lệ / bẫy',
            desc: 'Kiểm tra F₂ gặp H₂O, AgF tan, HF ăn mòn SiO₂, Fe + I₂ chỉ lên FeI₂ và muối NaBr/NaI + H₂SO₄ đặc bị oxi hóa.',
          },
          {
            n: 'Bước 3',
            title: 'Lập PT & tính bằng ΔM / hiệu suất',
            desc: 'Bài đẩy halogen dùng tăng giảm khối lượng ΔM; bài H₂ + Cl₂ phải so sánh chất hết trước khi nhân H%.',
          },
        ].map((st) => (
          <div key={st.n} className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
            <span className="inline-block px-2 py-0.5 rounded-md bg-[#1B263B] text-amber-300 text-xs font-black">
              {st.n}
            </span>
            <div className="font-extrabold text-[#1B263B] text-sm">{st.title}</div>
            <p className="text-[13.5px] text-slate-600 leading-relaxed">{st.desc}</p>
          </div>
        ))}
      </div>

      {/* Chọn 2 ví dụ tương tác */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          data-testid="ch7-ex-tab-1"
          onClick={() => {
            setExTab(1);
            playSound('click', soundEnabled);
          }}
          className={`px-4 py-2.5 rounded-xl border-2 text-left cursor-pointer transition ${
            exTab === 1
              ? 'bg-[#E84A27] text-white border-[#E84A27]'
              : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
          }`}
        >
          <div className="text-sm font-extrabold">Ví dụ 1 · Nhận biết 4 dd muối halide bằng 1 thuốc thử</div>
          <div className={`text-xs ${exTab === 1 ? 'text-orange-100' : 'text-slate-500'}`}>
            NaF, NaCl, NaBr, NaI → chọn AgNO₃ &amp; ghép hiện tượng từng ống
          </div>
        </button>

        <button
          type="button"
          data-testid="ch7-ex-tab-2"
          onClick={() => {
            setExTab(2);
            playSound('click', soundEnabled);
          }}
          className={`px-4 py-2.5 rounded-xl border-2 text-left cursor-pointer transition ${
            exTab === 2
              ? 'bg-[#E84A27] text-white border-[#E84A27]'
              : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
          }`}
        >
          <div className="text-sm font-extrabold">Ví dụ 2 · Bài toán tăng giảm khối lượng &amp; Hiệu suất</div>
          <div className={`text-xs ${exTab === 2 ? 'text-orange-100' : 'text-slate-500'}`}>
            Cl₂ + 2NaBr (ΔM = 89 g/mol) &amp; H₂ + Cl₂ → 2HCl (H = 80%)
          </div>
        </button>
      </div>

      {/* ==================== VÍ DỤ 1 ==================== */}
      {exTab === 1 && (
        <div data-testid="ch7-ex1-area" className="bg-slate-50/70 rounded-2xl border border-slate-200 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[15px] font-black text-[#1B263B]">
              Đề bài: Có 4 lọ mất nhãn đựng riêng biệt 4 dung dịch NaF, NaCl, NaBr, NaI. Chỉ dùng 1 thuốc thử để nhận biết cả 4 dung dịch.
            </div>
            {laGiaoVien && (
            <button
              type="button"
              onClick={fillEx1Sample}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-pointer flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" /> Điền mẫu
            </button>
            )}
          </div>

          {/* Bước 1: Chọn thuốc thử */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase text-slate-500">
              Bước 1 · Chọn 1 thuốc thử duy nhất:
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              {EX1_REAGENTS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  data-testid={`ch7-ex1-reagent-${r.id}`}
                  onClick={() => {
                    setEx1Reagent(r.id);
                    setEx1Checked(false);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-2.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold cursor-pointer transition ${
                    ex1Reagent === r.id
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
            {selectedReagentObj && (
              <div
                className={`rounded-xl px-3.5 py-2 border text-[13.5px] font-semibold ${
                  selectedReagentObj.ok
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                }`}
              >
                {selectedReagentObj.msg}
              </div>
            )}
          </div>

          {/* Bước 2: Ghép hiện tượng 4 ống */}
          <div className="space-y-2">
            <div className="text-xs font-extrabold uppercase text-slate-500">
              Bước 2 · Ghép hiện tượng quan sát được khi nhỏ dd AgNO₃ vào từng ống:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {EX1_TUBES.map((t) => {
                const chosen = ex1Map[t.id] || '';
                const isOk = ex1Checked && chosen === t.correct;
                const isBad = ex1Checked && chosen !== t.correct;
                return (
                  <div key={t.id} className={`rounded-xl border p-3 space-y-2 ${t.color}`}>
                    <div className="font-black text-sm">{t.label}</div>
                    <select
                      aria-label={t.label}
                      value={chosen}
                      onChange={(e) => {
                        setEx1Map((prev) => ({ ...prev, [t.id]: e.target.value }));
                        setEx1Checked(false);
                      }}
                      className={`w-full rounded-xl px-2.5 py-2 text-xs font-bold border-2 bg-white text-[#1B263B] outline-none cursor-pointer ${
                        isOk
                          ? 'border-emerald-500'
                          : isBad
                            ? 'border-red-400'
                            : 'border-slate-200 focus:border-[#E84A27]'
                      }`}
                    >
                      <option value="">-- Chọn hiện tượng --</option>
                      {EX1_PHENOM_POOL.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                    {ex1Checked && (
                      <div className="text-xs font-mono font-bold bg-white/80 rounded-lg px-2 py-1 border border-slate-200 text-[#1B263B]">
                        {t.eq}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={checkEx1}
              className="bg-[#E84A27] text-white font-bold px-4 py-2 rounded-xl text-xs sm:text-sm cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" /> Kiểm tra nhận biết
            </button>
            <button
              type="button"
              onClick={() => {
                setEx1Reagent('');
                setEx1Map({});
                setEx1Checked(false);
              }}
              className="bg-white border border-slate-200 text-slate-700 font-semibold px-3.5 py-2 rounded-xl text-xs sm:text-sm cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Làm lại
            </button>
          </div>

          {ex1Checked && (
            <div
              className={`rounded-xl p-3 border text-sm font-semibold ${
                ex1AllCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-red-50 border-red-300 text-red-900'
              }`}
            >
              {ex1AllCorrect
                ? '✓ Chính xác hoàn toàn. Thứ tự màu kết tủa đậm dần theo chiều đi xuống nhóm VIIA: AgF tan · AgCl↓ trắng · AgBr↓ vàng nhạt · AgI↓ vàng đậm.'
                : '✗ Chưa khớp hết – hãy kiểm tra lại thuốc thử AgNO₃ và màu sắc kết tủa của từng ống nghiệm.'}
            </div>
          )}
        </div>
      )}

      {/* ==================== VÍ DỤ 2 ==================== */}
      {exTab === 2 && (
        <div data-testid="ch7-ex2-area" className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* 2A: Tăng giảm khối lượng */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <span className="inline-block px-2.5 py-0.5 rounded-lg bg-orange-50 text-[#E84A27] border border-orange-200 text-xs font-extrabold">
              Ví dụ 2A · Tăng giảm khối lượng đẩy Halogen
            </span>
            <p className="font-bold text-[#1B263B] leading-relaxed">
              Sục khí Cl₂ vào dung dịch chứa NaBr dư. Sau phản ứng hoàn toàn, cô cạn dung dịch thu được muối khan có khối lượng <b>giảm 4,45 g</b> so với ban đầu. Tính số mol Cl₂ đã phản ứng (Br = 80; Cl = 35,5).
            </p>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-[13.5px] text-slate-700">
              <div>
                <b>Bước 1:</b> <span className="font-mono font-bold text-[#1B263B]">Cl₂ + 2NaBr → 2NaCl + Br₂</span>
              </div>
              <div>
                <b>Bước 2:</b> Cứ 1 mol Cl₂ phản ứng thay 2 ion Br⁻ (2 × 80) bằng 2 ion Cl⁻ (2 × 35,5) ⇒ khối lượng muối giảm <span className="font-mono font-bold text-[#E84A27]">ΔM = 2 × (80 − 35,5) = 89 g/mol</span>.
              </div>
              <div>
                <b>Bước 3:</b> Tính <span className="font-mono font-bold">n(Cl₂) = Δm / ΔM</span>.
              </div>
            </div>

            <div className="space-y-2">
              <ODapSo
                value={ex2aInput}
                onChange={(nextVal) => {
                  setEx2aInput(nextVal);
                  setEx2aStatus(null);
                }}
                onSubmit={checkEx2a}
                dap={0.05}
                donVi="mol"
                trangThai={ex2aStatus === 'ok' ? 'dung' : ex2aStatus === 'wrong' ? 'sai' : ''}
                testId="ch7-ex2a-input"
              />
              <p className="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="ch7-ex2a-check"
                  disabled={!String(ex2aInput || '').trim()}
                  onClick={checkEx2a}
                  className="bg-[#E84A27] text-white font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Kiểm tra
                </button>
                {laGiaoVien && (
                <button
                  type="button"
                  onClick={() => setEx2aShowSol((v) => !v)}
                  className="bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold px-3 py-2 rounded-xl text-xs cursor-pointer flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" /> {ex2aShowSol ? 'Ẩn lời giải' : 'Xem lời giải'}
                </button>
                )}
              </div>
            </div>

            {ex2aStatus === 'ok' && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs sm:text-sm font-bold text-emerald-900">
                ✓ Chính xác. n(Cl₂) = 4,45 / 89 = 0,05 mol.
              </div>
            )}
            {ex2aStatus === 'wrong' && (
              <div className="rounded-xl bg-red-50 border border-red-300 px-3 py-2 text-xs sm:text-sm font-bold text-red-900">
                {laGiaoVien
                  ? '✗ Chưa đúng – chú ý 1 mol Cl₂ đổi 2 mol X⁻ nên ΔM = 2 × (80 − 35,5) = 89 g/mol.'
                  : 'Chưa đúng, em sửa rồi nộp lại nhé'}
              </div>
            )}
            {ex2aShowSol && duocXemDapAn({ laGiaoVien, daDung: ex2aStatus === 'ok' }) && (
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 text-[13.5px] text-emerald-950 leading-relaxed">
                <b>Lời giải chuẩn:</b> n(Cl₂) = Δm / ΔM = 4,45 / 89 = <b>0,05 mol</b>. (Mẹo nhớ nhanh: bài toán tăng giảm khối lượng cho phép tìm thẳng số mol Cl₂ mà không cần biết lượng NaBr ban đầu)
              </div>
            )}
          </div>

          {/* 2B: Hiệu suất H2 + Cl2 -> 2HCl */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <span className="inline-block px-2.5 py-0.5 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 text-xs font-extrabold">
              Ví dụ 2B · Tính hiệu suất phản ứng H₂ + Cl₂
            </span>
            <p className="font-bold text-[#1B263B] leading-relaxed">
              Cho hỗn hợp gồm <b>2,0 mol H₂</b> và <b>3,0 mol Cl₂</b> vào bình kín rồi chiếu sáng. Biết hiệu suất phản ứng đạt <b>H = 80%</b>. Tính số mol khí HCl thu được sau phản ứng.
            </p>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-[13.5px] text-slate-700">
              <div>
                <b>Bước 1:</b> <span className="font-mono font-bold text-[#1B263B]">H₂ + Cl₂ → 2HCl</span> (tỉ lệ 1 : 1 : 2).
              </div>
              <div>
                <b>Bước 2:</b> So sánh <span className="font-mono font-bold">2,0 / 1 &lt; 3,0 / 1</span> ⇒ <b>H₂ là chất thiếu</b> (tính hiệu suất theo H₂, Cl₂ dư).
              </div>
              <div>
                <b>Bước 3:</b> Tính <span className="font-mono font-bold">n(H₂ pư) = 2,0 × 80%</span> rồi nhân 2 ra n(HCl).
              </div>
            </div>

            <div className="space-y-2">
              <ODapSo
                value={ex2bInput}
                onChange={(nextVal) => {
                  setEx2bInput(nextVal);
                  setEx2bStatus(null);
                }}
                onSubmit={checkEx2b}
                dap={3.2}
                donVi="mol"
                trangThai={ex2bStatus === 'ok' ? 'dung' : ex2bStatus === 'wrong' ? 'sai' : ''}
                testId="ch7-ex2b-input"
              />
              <p className="text-xs text-slate-500">Dùng dấu phẩy cho số thập phân, ví dụ 1,5</p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-testid="ch7-ex2b-check"
                  disabled={!String(ex2bInput || '').trim()}
                  onClick={checkEx2b}
                  className="bg-[#E84A27] text-white font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Kiểm tra
                </button>
                {laGiaoVien && (
                <button
                  type="button"
                  onClick={() => setEx2bShowSol((v) => !v)}
                  className="bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold px-3 py-2 rounded-xl text-xs cursor-pointer flex items-center gap-1"
                >
                  <HelpCircle className="w-3.5 h-3.5" /> {ex2bShowSol ? 'Ẩn lời giải' : 'Xem lời giải'}
                </button>
                )}
              </div>
            </div>

            {ex2bStatus === 'ok' && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs sm:text-sm font-bold text-emerald-900">
                ✓ Chính xác. n(H₂ pư) = 1,6 mol ⇒ n(HCl) = 2 × 1,6 = 3,2 mol.
              </div>
            )}
            {ex2bStatus === 'wrong' && (
              <div className="rounded-xl bg-red-50 border border-red-300 px-3 py-2 text-xs sm:text-sm font-bold text-red-900">
                {laGiaoVien
                  ? '✗ Chưa đúng – nhớ tính hiệu suất theo chất thiếu là H₂ (2,0 mol), không tính theo Cl₂ dư.'
                  : 'Chưa đúng, em sửa rồi nộp lại nhé'}
              </div>
            )}
            {ex2bShowSol && duocXemDapAn({ laGiaoVien, daDung: ex2bStatus === 'ok' }) && (
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 text-[13.5px] text-emerald-950 leading-relaxed">
                <b>Lời giải chuẩn:</b> n(H₂ pư) = 2,0 × 80% = 1,6 mol ⇒ n(HCl) = 2 × 1,6 = <b>3,2 mol</b>. (Bẫy hay sai: lấy 3,0 mol Cl₂ × 80% × 2 = 4,8 mol sẽ sai vì H₂ chỉ có 2,0 mol)
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const CLASSIC_HALOGEN_TRAPS = [
  {
    id: 1,
    neutralTitle: 'Thử thách Bẫy 1 · Sục khí F₂ vào dung dịch NaCl',
    trapName: 'Bẫy 1 · Tưởng F₂ đẩy được Cl₂ ra khỏi dung dịch muối NaCl',
    prompt: 'Khi dẫn khí F₂ vào dung dịch NaCl loãng ở nhiệt độ thường, hiện tượng và sản phẩm chính xảy ra là gì?',
    options: [
      'F₂ đẩy Cl₂ ra khỏi dung dịch: F₂ + 2NaCl → 2NaF + Cl₂↑ (khí vàng lục).',
      'F₂ phản ứng mãnh liệt ngay với nước giải phóng khí O₂ không màu: 2F₂ + 2H₂O → 4HF + O₂↑.',
      'Không xảy ra phản ứng vì NaCl là muối bền.',
    ],
    ans: 1,
    wrongBelief: 'Áp dụng máy móc quy tắc "halogen mạnh đẩy halogen yếu" trong nước cho F₂.',
    coreTruth: 'F₂ có tính oxi hóa quá mạnh nên oxi hóa ngay H₂O trong dung dịch (2F₂ + 2H₂O → 4HF + O₂↑), KHÔNG đẩy được Cl₂, Br₂, I₂ ra khỏi dung dịch muối.',
    equation: '2F₂ + 2H₂O → 4HF + O₂↑',
  },
  {
    id: 2,
    neutralTitle: 'Thử thách Bẫy 2 · Độ mạnh acid của HF & khả năng ăn mòn thủy tinh',
    trapName: 'Bẫy 2 · Tưởng HF là acid mạnh nhất vì ăn mòn được thủy tinh',
    prompt: 'Nhận định nào sau đây đúng về dung dịch hydrofluoric acid (HF)?',
    options: [
      'HF là acid mạnh nhất trong dãy HX vì ăn mòn được cả thủy tinh (SiO₂).',
      'HF là acid yếu nhất trong dãy HX, ăn mòn thủy tinh do phản ứng riêng với SiO₂ tạo SiF₄↑.',
      'HF không phân li trong nước nên không tác dụng được với base như NaOH.',
    ],
    ans: 1,
    wrongBelief: 'Nhầm khả năng ăn mòn thủy tinh với độ mạnh của acid trong dung dịch nước.',
    coreTruth: 'Liên kết H–F ngắn và rất bền (Eb = 565 kJ/mol) kèm liên kết hydrogen nên HF khó tách H⁺ → là acid yếu nhất dãy (HF < HCl < HBr < HI). Khả năng ăn mòn thủy tinh là tính chất hóa học riêng với SiO₂.',
    equation: 'SiO₂ + 4HF → SiF₄↑ + 2H₂O',
  },
  {
    id: 3,
    neutralTitle: 'Thử thách Bẫy 3 · Điều chế khí HBr và HI từ muối rắn + H₂SO₄ đặc',
    trapName: 'Bẫy 3 · Dùng H₂SO₄ đặc + NaBr / NaI rắn để điều chế HBr / HI',
    prompt: 'Vì sao KHÔNG dùng phương pháp sulfate (NaBr hoặc NaI rắn + H₂SO₄ đặc, đun nóng) để điều chế khí HBr, HI tinh khiết?',
    options: [
      'Vì NaBr và NaI không tác dụng với H₂SO₄ đặc.',
      'Vì HBr, HI tạo ra bị H₂SO₄ đặc oxi hóa ngay thành Br₂ (kèm SO₂) và I₂ (kèm H₂S); phải thay bằng H₃PO₄ đặc.',
      'Vì HBr và HI bị kết tủa lại dưới đáy bình không bay hơi được.',
    ],
    ans: 1,
    wrongBelief: 'Tưởng muối halide nào tác dụng với H₂SO₄ đặc cũng chỉ xảy ra phản ứng trao đổi sinh HX giống NaCl.',
    coreTruth: 'Tính khử tăng mạnh từ Cl⁻ < Br⁻ < I⁻. H₂SO₄ đặc có tính oxi hóa mạnh nên oxi hóa Br⁻ → Br₂ (và S⁺⁶ → SO₂) và I⁻ → I₂ (và S⁺⁶ → H₂S). Muốn điều chế HBr, HI phải dùng acid không oxi hóa như H₃PO₄ đặc.',
    equation: '2NaBr + 2H₂SO₄ đặc → Na₂SO₄ + Br₂↑ + SO₂↑ + 2H₂O',
  },
  {
    id: 4,
    neutralTitle: 'Thử thách Bẫy 4 · Thứ tự 2 bình rửa khí khi điều chế Cl₂ khô',
    trapName: 'Bẫy 4 · Đảo ngược thứ tự bình NaCl bão hòa và bình H₂SO₄ đặc',
    prompt: 'Trong thí nghiệm điều chế khí Cl₂ khô từ MnO₂ + HCl đặc, khí thoát ra cần đi qua 2 bình rửa khí theo thứ tự nào?',
    options: [
      'Bình 1: H₂SO₄ đặc (hút nước) trước → Bình 2: dd NaCl bão hòa (giữ HCl) sau.',
      'Bình 1: dd NaCl bão hòa (giữ HCl) trước → Bình 2: H₂SO₄ đặc (hút hơi nước) sau.',
      'Bình 1: dd NaOH đặc trước → Bình 2: H₂SO₄ đặc sau.',
    ],
    ans: 1,
    wrongBelief: 'Cho khí qua H₂SO₄ đặc làm khô trước rồi mới sục vào dung dịch NaCl bão hòa (làm khí Cl₂ lại bị ướt hơi nước lần nữa).',
    coreTruth: 'Bắt buộc dẫn qua dd NaCl bão hòa TRƯỚC để giữ khí HCl (đồng thời hạn chế Cl₂ tan), sau đó mới dẫn qua H₂SO₄ đặc để hút sạch toàn bộ hơi nước thu được Cl₂ khô.',
    equation: 'Cl₂ (lẫn HCl, H₂O) → [dd NaCl bão hòa: giữ HCl] → [H₂SO₄ đặc: giữ H₂O] → Cl₂ khô',
  },
];

/**
 * CHẶNG 3 — CÁC DẠNG BÀI & 4 BẪY KINH ĐIỂN HAY GẶP (TƯƠNG TÁC)
 */
export function HalogenTrapsPanel({ soundEnabled = true, onGoStage }) {
  const [picked, setPicked] = useState({});
  const [revealed, setRevealed] = useState({});

  const passedCount = CLASSIC_HALOGEN_TRAPS.filter((t) => picked[t.id] === t.ans).length;

  const choose = (trap, optIdx) => {
    setPicked((prev) => ({ ...prev, [trap.id]: optIdx }));
    setRevealed((prev) => ({ ...prev, [trap.id]: true }));
    playSound(optIdx === trap.ans ? 'correct' : 'wrong', soundEnabled);
  };

  const revealAll = () => {
    const next = {};
    CLASSIC_HALOGEN_TRAPS.forEach((t) => {
      next[t.id] = true;
    });
    setRevealed(next);
    playSound('click', soundEnabled);
  };

  const resetAll = () => {
    setPicked({});
    setRevealed({});
    playSound('click', soundEnabled);
  };

  return (
    <div data-testid="ch7-traps-panel" className="px-4 pb-5 pt-4 space-y-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <div className="text-xs font-extrabold uppercase tracking-wider text-[#E84A27]">
            Chặng 3 · 4 Bẫy hay gặp Chương 7 (Nhóm Halogen &amp; Muối Halide)
          </div>
          <div className="text-[15px] sm:text-base font-black text-[#1B263B]">
            Chọn nhanh đáp án A / B / C để tự kiểm tra xem bạn có mắc lỗi hay gặp không
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold">
            Vượt qua: {passedCount}/4 bẫy
          </span>
          <button
            type="button"
            onClick={revealAll}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 cursor-pointer flex items-center gap-1"
          >
            <Eye className="w-3.5 h-3.5" /> Hiện tất cả bản chất
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 cursor-pointer flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Làm lại
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
        {CLASSIC_HALOGEN_TRAPS.map((trap) => {
          const isOpen = Boolean(revealed[trap.id]);
          const choice = picked[trap.id];
          const isRight = choice === trap.ans;
          return (
            <div
              key={trap.id}
              data-testid={`ch7-trap-card-${trap.id}`}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs flex flex-col"
            >
              <div className="bg-[#1B263B] text-white px-4 py-2.5 flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-extrabold">
                  {isOpen ? trap.trapName : trap.neutralTitle}
                </span>
                {!isOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      setRevealed((prev) => ({ ...prev, [trap.id]: true }));
                      playSound('click', soundEnabled);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#E84A27] text-white text-[11px] font-bold cursor-pointer shrink-0"
                  >
                    Xem bản chất
                  </button>
                )}
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <p className="font-bold text-[#1B263B] leading-relaxed">{trap.prompt}</p>
                  <div className="space-y-2">
                    {trap.options.map((opt, idx) => {
                      const letter = ['A', 'B', 'C'][idx];
                      const isSel = choice === idx;
                      const isCorrectOpt = idx === trap.ans;
                      let btnCls = 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#E84A27]';
                      let badgeCls = 'bg-slate-200 text-slate-700';
                      if (isOpen) {
                        if (isCorrectOpt) {
                          btnCls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                          badgeCls = 'bg-emerald-600 text-white';
                        } else if (isSel) {
                          btnCls = 'bg-red-50 border-red-400 text-red-900';
                          badgeCls = 'bg-red-600 text-white';
                        } else {
                          btnCls = 'bg-slate-50 border-slate-200 text-slate-400';
                        }
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          data-testid={`ch7-trap-${trap.id}-opt-${idx}`}
                          onClick={() => choose(trap, idx)}
                          className={`w-full text-left px-3 py-2.5 rounded-xl border-2 text-[13.5px] font-semibold flex items-start gap-2.5 cursor-pointer transition ${btnCls}`}
                        >
                          <span className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${badgeCls}`}>
                            {letter}
                          </span>
                          <span className="leading-relaxed">{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-2 pt-2 border-t border-slate-100 text-[13.5px]">
                    {choice !== undefined && (
                      <div
                        className={`rounded-xl px-3 py-2 font-bold flex items-center gap-2 ${
                          isRight
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-red-50 text-red-800 border border-red-200'
                        }`}
                      >
                        {isRight ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                        <span>{isRight ? 'Đúng. Bạn không mắc lỗi này.' : 'Chưa đúng. Đọc phần giải thích bên dưới.'}</span>
                      </div>
                    )}
                    <div className="rounded-xl bg-red-50/70 border border-red-200 px-3 py-2 text-red-950">
                      <b>✗ Ngộ nhận hay mắc:</b> {trap.wrongBelief}
                    </div>
                    <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 px-3 py-2 text-emerald-950 space-y-1">
                      <div>
                        <b>✓ Bản chất đúng:</b> {trap.coreTruth}
                      </div>
                      <div className="font-mono font-bold text-[#1B263B] bg-white/80 rounded-lg px-2.5 py-1 border border-emerald-200">
                        {trap.equation}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {onGoStage && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              playSound('click', soundEnabled);
              onGoStage('halogen_steps');
            }}
            className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border border-slate-200 bg-slate-50 text-[#1B263B] hover:border-[#E84A27] cursor-pointer"
          >
            ← Quay lại Chặng 2: Quy trình giải
          </button>
          <button
            type="button"
            data-testid="ch7-goto-practice-btn"
            onClick={() => {
              playSound('click', soundEnabled);
              onGoStage('halogen_practice');
            }}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#E84A27] text-white hover:bg-[#cf3f1f] cursor-pointer"
          >
            Sang Chặng 4: Luyện bài tập Chương 7 →
          </button>
        </div>
      )}
    </div>
  );
}
