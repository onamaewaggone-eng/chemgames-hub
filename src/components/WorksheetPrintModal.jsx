import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import ModalShell from './shared/ModalShell';
import { Printer } from './Icons';
import { veDe } from '../data/kho/phoIRMS';

const LETTERS = ['A', 'B', 'C', 'D'];
const COUNT_OPTIONS = [
  { id: '5', label: '5 câu', limit: 5 },
  { id: '10', label: '10 câu', limit: 10 },
  { id: '15', label: '15 câu', limit: 15 },
  { id: 'all', label: 'Tất cả', limit: Infinity },
];

/**
 * Chuẩn hóa nội dung từng item thuộc bất kỳ 1 trong 15 trò chơi sang định dạng phiếu bài tập A4 (Unicode chuẩn).
 */
export function formatWorksheetQuestion(item) {
  if (!item) {
    return {
      id: 'unknown',
      title: 'Câu hỏi',
      gradeLabel: '',
      promptText: '',
      choices: [],
      workLinesCount: 2,
      answerText: '',
      explanationText: '',
    };
  }

  const gradeLabel = item.grade ? `Lớp ${item.grade}` : '';
  let promptText = item.q || item.question || item.prompt || item.desc || item.title || '';
  let choices = [];
  let workLinesCount = 2;
  let answerText = '';

  if (item.gameId === 'balance') {
    const lhs = (item.reactants || []).map((r) => r.f).join(' + ');
    const rhs = (item.products || []).map((p) => p.f).join(' + ');
    promptText = `Cân bằng phương trình hóa học sau${item.isRedox ? ' (bằng phương pháp thăng bằng electron)' : ''}: ${lhs} → ${rhs}`;
    const coeffs = item.answerCoeffs || [];
    const rLen = (item.reactants || []).length;
    const balL = (item.reactants || []).map((r, i) => `${coeffs[i] > 1 ? `${coeffs[i]} ` : ''}${r.f}`).join(' + ');
    const balR = (item.products || []).map((p, i) => `${coeffs[rLen + i] > 1 ? `${coeffs[rLen + i]} ` : ''}${p.f}`).join(' + ');
    answerText = `${balL} → ${balR}`;
    workLinesCount = item.isRedox ? 4 : 2;
  } else if (item.gameId === 'drill') {
    if (item.mode === 'true_false') {
      const stmts = Array.isArray(item.statements) ? item.statements : [];
      choices = stmts.map((st) => `${st.id}) ${st.text}`);
      answerText = stmts.map((st) => `${st.id.toUpperCase()}: ${st.isTrue ? 'Đúng' : 'Sai'}`).join(' · ');
      workLinesCount = 2;
    } else {
      choices = Array.isArray(item.options) ? item.options : [];
      const ansIdx = Number.isInteger(item.ans) ? item.ans : 0;
      answerText = choices[ansIdx] ? `${LETTERS[ansIdx]}. ${choices[ansIdx]}` : '';
      workLinesCount = 1;
    }
  } else if (item.gameId === 'mole') {
    choices = Array.isArray(item.options) ? item.options : [];
    const idx = Number.isInteger(item.correctIndex) ? item.correctIndex : 0;
    if (item.answer !== undefined && item.answer !== null) {
      answerText = `${String(item.answer).replace('.', ',')}${item.unit ? ` ${item.unit}` : ''}${choices[idx] ? ` (${choices[idx]})` : ''}`;
    } else {
      answerText = choices[idx] ? `${LETTERS[idx]}. ${choices[idx]}` : '';
    }
    workLinesCount = 4;
  } else if (item.gameId === 'metal') {
    if (item.mode === 'order') {
      promptText = `${item.question} (Các yếu tố: ${(item.sequenceItems || []).join(', ')})`;
      answerText = Array.isArray(item.answer) ? item.answer.join(' → ') : String(item.answer || '');
      workLinesCount = 2;
    } else {
      if (item.chainDisplay) {
        promptText = `${item.question} | Sơ đồ: ${item.chainDisplay}`;
      }
      choices = Array.isArray(item.options) ? item.options : [];
      const idx = Number.isInteger(item.correctIndex) ? item.correctIndex : 0;
      answerText = item.answer || choices[idx] || '';
      workLinesCount = 1;
    }
  } else if (item.gameId === 'periodic_trend') {
    promptText = `${item.question} (Nguyên tố: ${(item.elements || []).join(', ')})`;
    const sep = item.direction === 'desc' ? ' > ' : ' < ';
    answerText = Array.isArray(item.answer) ? item.answer.join(sep) : '';
    workLinesCount = 2;
  } else if (item.gameId === 'nomenclature') {
    const extra = item.altAnswers?.length ? ` (hoặc: ${item.altAnswers.join(', ')})` : '';
    promptText = `Gọi tên hóa học chuẩn IUPAC cho chất sau: ${item.formula || item.title}`;
    answerText = `${item.answer || item.name || ''}${extra}`;
    workLinesCount = 1;
  } else if (item.gameId === 'lewis') {
    promptText = `Viết công thức electron, công thức Lewis và công thức cấu tạo (CTCT) của: ${item.formula || ''} (${item.name || item.title})`;
    answerText = item.polarityLabel || item.notebookMeta?.summaryNote || item.formula || '';
    workLinesCount = 3;
  } else if (item.gameId === 'isomer') {
    promptText = `${item.desc || item.title} (${item.formula || ''}${item.target > 1 ? ` · Tìm đủ ${item.target} đồng phân` : ''})`;
    answerText = `${item.substanceName || item.title} (${item.formula || ''})`;
    workLinesCount = item.target >= 3 ? 4 : 3;
  } else if (item.gameId === 'ir' && Array.isArray(item.peaks)) {
    const peakList = (item.peaks || []).map((p) => `${p.wn} cm⁻¹ (${p.label})`).join('; ');
    promptText = `Dựa vào phổ MS có đỉnh ion phân tử M⁺ = ${item.ms} và các mũi hấp thụ IR chính [${peakList}], xác định hợp chất tương ứng:`;
    choices = Array.isArray(item.options) ? item.options : [];
    answerText = item.name || '';
    workLinesCount = 1;
  } else if (item.gameId === 'ir' || item.hinh || item.pb || item.rawQuestion) {
    promptText = item.question || item.title;
    if (item.mode === 'choice') {
      choices = Array.isArray(item.options) ? item.options : [];
      const ansIdx = Number.isInteger(item.ans) ? item.ans : 0;
      answerText = choices[ansIdx] ? `${LETTERS[ansIdx]}. ${choices[ansIdx]}` : '';
      workLinesCount = 1;
    } else if (item.mode === 'true_false') {
      choices = (item.statements || []).map((st) => `${st.id}) ${st.text}`);
      answerText = (item.statements || []).map((st) => `${st.id}) ${st.isTrue ? 'Đúng' : 'Sai'}`).join(' | ');
      workLinesCount = 1;
    } else if (item.mode === 'short_answer') {
      answerText = `${String(item.answer).replace('.', ',')}${item.unit ? ` ${item.unit}` : ''}`;
      workLinesCount = 2;
    }
  } else if (item.gameId === 'hybridization') {
    promptText = item.prompt || item.title;
    if (item.mode === 'blender') {
      answerText = `${item.reqS} AO s + ${item.reqP} AO p → ${item.targetHyb} (${item.targetGeom}, góc ${item.targetAngle})`;
    } else if (item.mode === 'collision') {
      answerText = `${item.reqBond === 'sigma' ? 'Liên kết σ (xen phủ trục)' : 'Liên kết π (xen phủ bên)'}`;
    } else if (item.mode === 'sigmapi') {
      answerText = `${item.sigma} liên kết σ và ${item.pi} liên kết π`;
    } else if (item.mode === 'vsepr') {
      answerText = `${item.hyb} • ${item.geom} • ${item.bonds}`;
    }
    workLinesCount = 2;
  } else if (item.gameId === 'orbital') {
    if (item.subTab === 'ao') {
      const charge = Number(item.charge) || 0;
      if (charge !== 0) {
        const ionAction = charge > 0 ? `Cation: nhường ${charge}e` : `Anion: nhận ${Math.abs(charge)}e`;
        const outerPrompt = item.dElectrons !== undefined
          ? 'số electron ở phân lớp ngoài cùng (3d)'
          : 'số electron lớp ngoài cùng';
        promptText = `Viết cấu hình electron, phân bố vào ô lượng tử của ion ${item.symbol} (${item.name}, Z = ${item.z}, ${ionAction}) và cho biết ${outerPrompt}, số electron độc thân.`;
        const outerAnsText = item.dElectrons !== undefined
          ? `${item.dElectrons}e phân lớp 3d (${item.outerE}e lớp ngoài cùng)`
          : `${item.outerE}e lớp ngoài cùng`;
        answerText = `${item.configText}${item.fullConfigText ? ` (${item.fullConfigText})` : ''} · ${outerAnsText} · ${item.unpairedE}e độc thân`;
      } else {
        promptText = `Viết cấu hình electron, phân bố vào ô lượng tử và cho biết số electron lớp ngoài cùng, số electron độc thân của ${item.name} (${item.symbol}, Z = ${item.z}).`;
        answerText = `${item.configText} · ${item.outerE}e ngoài cùng · ${item.unpairedE}e độc thân`;
      }
      workLinesCount = 3;
    } else {
      promptText = `${item.prompt} (Dãy: ${(item.pool || []).join(', ')})`;
      answerText = Array.isArray(item.correctOrder) ? item.correctOrder.join(' < ') : '';
      workLinesCount = 2;
    }
  } else if (item.gameId === 'lab') {
    choices = Array.isArray(item.reagents) ? item.reagents : [];
    const tubeDesc = (item.tubes || []).map((t) => `${t.substance}: ${t.correctPhenom}`).join(' | ');
    promptText = `${item.prompt} Chọn thuốc thử phù hợp và nêu hiện tượng ở mỗi ống nghiệm:`;
    answerText = `Thuốc thử: ${item.correctReagent}. Hiện tượng: ${tubeDesc}`;
    workLinesCount = 3;
  } else if (item.gameId === 'electro_eq') {
    if (item.mode === 'lechatelier') {
      promptText = `Xét cân bằng ${item.equation} (${item.enthalpy || ''}). Khi ${item.action}, cân bằng chuyển dịch theo chiều nào? Giải thích.`;
      answerText = item.correctShift === 'forward' ? 'Chiều thuận' : item.correctShift === 'reverse' ? 'Chiều nghịch' : 'Không chuyển dịch';
    } else if (item.mode === 'acidbase') {
      promptText = `${item.title}: ${item.equation}. ${item.q1Label || ''} ${item.q2Label || ''}`;
      answerText = `${item.q1Options?.[item.q1Ans] || ''} | ${item.q2Options?.[item.q2Ans] || ''}`;
    } else if (item.mode === 'galvanic') {
      promptText = `Pin điện hóa tạo bởi ${item.pairA?.label || ''} và ${item.pairB?.label || ''}. Xác định Anode (-), Cathode (+), chiều dòng e⁻ và E°pin.`;
      answerText = `Anode (-): ${item.correctAnode}, Cathode (+): ${item.correctCathode}, Dòng e⁻: ${item.correctFlow}, E°pin = ${item.correctEPin}`;
    } else if (item.mode === 'electrolysis') {
      promptText = `Viết bán phản ứng ở các điện cực và phương trình điện phân cho hệ: ${item.system}.`;
      answerText = `Cathode (-): ${item.correctCathode}; Anode (+): ${item.correctAnode} | ${item.overallEq || ''}`;
    } else if (item.mode === 'complex') {
      promptText = `Xác định nguyên tử trung tâm, phối tử và dạng hình học của phức chất ${item.formula}.`;
      answerText = `Trung tâm: ${item.correctCentral}; Phối tử: ${item.correctLigand}; Hình học: ${item.correctGeom}`;
    }
    workLinesCount = 3;
  } else if (item.gameId === 'bingo') {
    const pairs = (item.cards || []).slice(0, 8).map((c) => `${c.c} (${c.q})`).join(' · ');
    promptText = `${item.title}: Nêu định nghĩa hoặc công thức tương ứng cho các thẻ khái niệm trọng tâm.`;
    answerText = pairs;
    workLinesCount = 4;
  } else if (item.gameId === 'intermolecular' || item.gameId === 'thermo_kinetics') {
    if (item.mode === 'order') {
      promptText = `${item.question} (Các chất: ${(item.substances || []).join(', ')})`;
      const bpSummary = (item.xrayData || []).map((x) => `${x.sym}: ${x.value}`).join(', ');
      answerText = `${(item.answer || []).join(' < ')}${bpSummary ? ` (${bpSummary})` : ''}`;
      workLinesCount = 2;
    } else if (item.mode === 'choice') {
      promptText = item.question || item.title;
      choices = Array.isArray(item.options) ? item.options : [];
      const ansIdx = Number.isInteger(item.ans) ? item.ans : 0;
      answerText = choices[ansIdx] ? `${LETTERS[ansIdx]}. ${choices[ansIdx]}` : '';
      workLinesCount = 1;
    } else if (item.mode === 'true_false') {
      promptText = item.question || item.title;
      choices = (item.statements || []).map((st) => `${st.id}) ${st.text}`);
      answerText = (item.statements || []).map((st) => `${st.id}) ${st.isTrue ? 'Đúng' : 'Sai'}`).join(' | ');
      workLinesCount = 1;
    } else if (item.mode === 'short_answer') {
      promptText = item.question || item.title;
      answerText = `${String(item.answer).replace('.', ',')}${item.unit ? ` ${item.unit}` : ''}`;
      workLinesCount = 2;
    }
  }

  const promptHtml =
    item.hinh || item.pb
      ? veDe({
          de: item.rawQuestion || promptText,
          pb: item.pb,
          hinh: item.hinh,
        })
      : '';

  return {
    id: item.id,
    title: item.title || '',
    gradeLabel,
    promptText,
    promptHtml,
    choices,
    workLinesCount,
    answerText: answerText || item.coreExplanation || '',
    explanationText: item.coreExplanation || '',
  };
}

function WorksheetSheetDocument({
  title,
  gradeText,
  questions,
  includeLines,
  includeAnswers,
  isPrintDom = false,
}) {
  return (
    <div className={isPrintDom ? 'p-2 text-slate-900' : 'p-6 sm:p-8 bg-white rounded-2xl border border-slate-200 shadow-xs text-slate-900'}>
      {/* Tiêu đề trang A4 */}
      <div className="border-b-2 border-[#1B263B] pb-3 mb-4 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2 text-[11px] font-bold text-slate-600 uppercase">
          <span>ChemGames Hub v5.0 · Chuẩn GDPT 2018 (KNTT 7–12)</span>
          <span>Số lượng: {questions.length} câu hỏi</span>
        </div>
        <h1 className="text-lg sm:text-xl font-black text-[#1B263B] uppercase tracking-tight text-center">
          PHIẾU BÀI TẬP HÓA HỌC — {title}{gradeText ? ` · ${gradeText}` : ''}
        </h1>
        <div className="grid grid-cols-2 gap-4 pt-1 text-xs font-semibold text-slate-700">
          <div>Họ và tên: ........................................................................</div>
          <div>Lớp: ...................... Điểm: .................</div>
        </div>
      </div>

      {/* Danh sách câu hỏi */}
      <div className="space-y-4">
        {questions.map((q, index) => (
          <div key={q.id || index} className="worksheet-print-item pb-2 border-b border-slate-100 last:border-b-0">
            <div className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed">
              <span className="font-black text-[#1B263B]">Câu {index + 1}</span>
              {q.gradeLabel && (
                <span className="text-[11px] font-bold text-slate-500 ml-1">({q.gradeLabel})</span>
              )}
              : {q.promptHtml ? (
                <div
                  className="font-semibold ir-de-host mt-1"
                  dangerouslySetInnerHTML={{ __html: q.promptHtml }}
                />
              ) : (
                <span className="font-semibold">{q.promptText}</span>
              )}
            </div>

            {q.choices.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 pl-4 mt-1.5 text-xs text-slate-800">
                {q.choices.map((opt, cIdx) => (
                  <div key={cIdx}>
                    <b className="text-[#1B263B]">{LETTERS[cIdx] || `${cIdx + 1}`}.</b> {opt}
                  </div>
                ))}
              </div>
            )}

            {includeLines && (
              <div className="mt-2 space-y-3 pl-2">
                {Array.from({ length: q.workLinesCount }).map((_, lIdx) => (
                  <div key={lIdx} className="border-b border-dashed border-slate-300 h-4" />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Phần Đáp án & Giải thích nếu được giáo viên tick chọn */}
      {includeAnswers && questions.length > 0 && (
        <div className="mt-6 pt-4 border-t-2 border-[#1B263B] space-y-2.5">
          <h2 className="text-sm font-black uppercase text-[#E84A27] tracking-wide">
            ĐÁP ÁN &amp; GIẢI THÍCH CHI TIẾT (DÀNH CHO GIÁO VIÊN)
          </h2>
          <div className="space-y-2">
            {questions.map((q, index) => (
              <div key={`ans_${q.id || index}`} className="worksheet-print-item text-xs text-slate-800 leading-relaxed bg-slate-50 rounded-lg p-2 border border-slate-200">
                <div>
                  <b className="text-[#1B263B]">Câu {index + 1}:</b> <span className="font-bold text-emerald-800">{q.answerText}</span>
                </div>
                {q.explanationText && (
                  <div className="text-[11px] text-slate-600 mt-0.5">
                    <b>Bản chất:</b> {q.explanationText}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chân trang bản quyền */}
      <div className="mt-6 pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] font-semibold text-slate-500">
        <span>Tài liệu luyện tập chuẩn SGK Kết nối tri thức</span>
        <span>design by: <b className="text-slate-700">CongTien99</b></span>
      </div>
    </div>
  );
}

export default function WorksheetPrintModal({
  open,
  onClose,
  items = [],
  gameTitle = 'Trò chơi Hóa học',
  gradeLabel = '',
}) {
  const [countOption, setCountOption] = useState('10');
  const [includeLines, setIncludeLines] = useState(true);
  const [includeAnswers, setIncludeAnswers] = useState(false);

  const selectedLimit = COUNT_OPTIONS.find((o) => o.id === countOption)?.limit ?? 10;

  const formattedQuestions = useMemo(() => {
    const slice = Number.isFinite(selectedLimit) ? items.slice(0, selectedLimit) : items;
    return slice.map(formatWorksheetQuestion);
  }, [items, selectedLimit]);

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  const printPortal =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div id="chem-worksheet-print-root">
            <WorksheetSheetDocument
              title={gameTitle}
              gradeText={gradeLabel}
              questions={formattedQuestions}
              includeLines={includeLines}
              includeAnswers={includeAnswers}
              isPrintDom={true}
            />
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <ModalShell
        open={open}
        onClose={onClose}
        title={`🖨️ Xuất phiếu bài tập — ${gameTitle}`}
        subtitle={`Đang lấy từ ${items.length} câu theo bộ lọc hiện tại${gradeLabel ? ` · ${gradeLabel}` : ''}`}
        maxWidthClass="max-w-4xl"
        testId="worksheet-print-modal"
      >
        <div className="px-4 sm:px-5 py-3 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-extrabold text-slate-600 mr-1">Số câu:</span>
            {COUNT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setCountOption(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  countOption === opt.id
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {opt.id === 'all' ? `Tất cả (${items.length})` : opt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#1B263B]">
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeLines}
                onChange={(e) => setIncludeLines(e.target.checked)}
                className="w-4 h-4 rounded accent-[#E84A27] cursor-pointer"
              />
              <span>Chừa dòng làm bài</span>
            </label>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeAnswers}
                onChange={(e) => setIncludeAnswers(e.target.checked)}
                className="w-4 h-4 rounded accent-[#E84A27] cursor-pointer"
              />
              <span>Kèm đáp án &amp; giải thích chi tiết</span>
            </label>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#F4F6F9]">
          {formattedQuestions.length === 0 ? (
            <div className="bg-white rounded-2xl border-2 border-dashed border-slate-300 p-8 text-center text-sm font-bold text-slate-600">
              Không có câu hỏi nào trong bộ lọc hiện tại để xuất phiếu. Hãy điều chỉnh lại bộ lọc bài học.
            </div>
          ) : (
            <WorksheetSheetDocument
              title={gameTitle}
              gradeText={gradeLabel}
              questions={formattedQuestions}
              includeLines={includeLines}
              includeAnswers={includeAnswers}
              isPrintDom={false}
            />
          )}
        </div>

        <div className="px-4 sm:px-5 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="text-[11px] font-semibold text-slate-500">
            Mẹo: Trong hộp thoại In, chọn đích lưu <b>Lưu dưới dạng PDF</b> (khổ A4) để gửi file cho học sinh.
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="button"
              data-testid="trigger-print-pdf-btn"
              onClick={handlePrint}
              disabled={formattedQuestions.length === 0}
              className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-[#d13f1e] disabled:opacity-45 text-white text-xs font-extrabold cursor-pointer flex items-center gap-1.5 shadow-xs"
            >
              <Printer className="w-4 h-4" /> In / Lưu PDF
            </button>
          </div>
        </div>
      </ModalShell>
      {printPortal}
    </>
  );
}
