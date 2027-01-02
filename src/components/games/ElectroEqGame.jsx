import React, { useState, useEffect, useMemo } from 'react';
import { Check, ArrowRight, Eye } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { duocXemDapAn, coTheHienBayHayNham } from '../../utils/xemDapAn';
import { playSound, useGameTimer, getShuffledOptionsBySeed } from '../../utils/helpers';
import { useIsStudentView, useTeacherSessionInfo } from '../../utils/worksheetContext';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../config/features';
import { veGalvani } from '../../data/kho/hinhMinhHoa';

/**
 * Phát hiện lỗi sai nhận thức (misconceptions) theo từng chế độ trong ElectroEqGame:
 * Le Chatelier (xúc tác/chất rắn), Brønsted–Lowry & pH (×2 H⁺, 14−pOH), Pin Galvani, Điện phân, Phức chất.
 */
export function detectElectroEqMisconception(item, state = {}) {
  if (!item) return null;
  const {
    shiftPick, abQ1, abQ2,
    galAnode, galCathode, galFlow, galEPin,
    elCat, elAn,
    cxCentral, cxLigand, cxGeom,
  } = state;

  if (item.mode === 'lechatelier' && shiftPick && shiftPick !== item.correctShift) {
    const act = String(item.action || '');
    if (/xúc tác|chất rắn|than rắn|C\(s\)/i.test(act)) {
      return 'Chất xúc tác và chất rắn nguyên chất (C(s), CaCO₃(s)...) KHÔNG xuất hiện trong Kc nên KHÔNG làm chuyển dịch cân bằng.';
    }
    if (/áp suất|thể tích|nén bình|giãn bình/i.test(act)) {
      if (item.correctShift === 'none') {
        return 'Quy tắc áp suất: Tăng P đẩy cân bằng về phía ít số mol khí hơn; khi tổng số mol khí hai vế bằng nhau (Δn = 0) thì áp suất KHÔNG làm chuyển dịch cân bằng.';
      }
      return 'Quy tắc áp suất: Tăng P đẩy cân bằng về phía có TỔNG SỐ MOL KHÍ ÍT HƠN (không tính chất rắn/lỏng nguyên chất).';
    }
    if (/nồng độ|lấy dư|hút bớt|thêm|bớt/i.test(act)) {
      return 'Quy tắc nồng độ: Thêm chất nào cân bằng dịch theo chiều LÀM GIẢM chất đó (và ngược lại khi lấy bớt chất).';
    }
    const actNoConstT = act.replace(/nhiệt độ không đổi/gi, '');
    if (/nhiệt|đun nóng|làm lạnh|nước nóng|nước đá/i.test(actNoConstT)) {
      return 'Quy tắc Le Chatelier với nhiệt độ: Tăng T đẩy cân bằng theo chiều THU nhiệt (ΔᵣH > 0); Giảm T đẩy theo chiều TỎA nhiệt (ΔᵣH < 0).';
    }
    if (item.correctShift === 'none') {
      return 'Chất xúc tác và chất rắn nguyên chất KHÔNG làm chuyển dịch cân bằng.';
    }
    return 'Khi thêm chất nào vào hệ, cân bằng dịch chuyển theo chiều LÀM GIẢM chất đó.';
  }

  if (item.mode === 'acidbase') {
    if (abQ1 !== null && abQ1 !== item.q1Ans) {
      if (/H₂SO₄|Ba\(OH\)₂|Ca\(OH\)₂/i.test(item.equation || '')) {
        return 'Bẫy nấc điện li: H₂SO₄ phân li 2 ion H⁺ (và Ba(OH)₂ tạo 2 ion OH⁻) nên phải nhân 2 trước khi tính pH.';
      }
      return 'Theo Brønsted–Lowry: Acid là chất/ion NHƯỜNG proton H⁺, còn Base là chất/ion NHẬN proton H⁺.';
    }
    if (abQ2 !== null && abQ2 !== item.q2Ans) {
      const hintAll = (item.stepByStepHint || []).join(' ');
      if (/pOH|14\s*[-−]/i.test(hintAll)) {
        return 'Coi chừng nhầm pOH thành pH. Dung dịch có môi trường kiềm (dư OH⁻) luôn phải lấy pH = 14 − pOH.';
      }
      if (/pha loãng/i.test(item.title || '')) {
        return 'Thang pH là thang logarit thập phân: pha loãng acid mạnh 10 lần làm pH tăng đúng 1 đơn vị (tiến dần về 7).';
      }
      return 'Hãy đối chiếu lại giá trị pH đặc trưng của môi trường (acid pH < 7, trung tính pH = 7, kiềm pH > 7).';
    }
  }

  if (item.mode === 'galvanic') {
    if (galAnode === item.correctCathode || galCathode === item.correctAnode) {
      return 'Ngược cực Pin Galvani. Cặp oxi hóa–khử có thế điện cực chuẩn E° NHỎ hơn luôn là CỰC ÂM – Anode (-) (xảy ra oxi hóa); E° lớn hơn là CỰC DƯƠNG – Cathode (+).';
    }
    if (galFlow && galFlow !== item.correctFlow) {
      return 'Dòng electron ở mạch ngoài luôn di chuyển từ cực âm ANODE (-) sang cực dương CATHODE (+).';
    }
    if (galEPin && galEPin !== item.correctEPin) {
      return 'Lỗi tính E°pin = E°(+) − E°(−): nhớ lấy thế cực dương trừ thế cực âm (trừ số âm thành phép CỘNG, E°pin luôn dương và KHÔNG nhân hệ số cân bằng).';
    }
  }

  if (item.mode === 'electrolysis') {
    if (/nóng chảy/i.test(item.title || '') && elCat && elCat !== item.correctCathode) {
      return 'Đây là điện phân NÓNG CHẢY (không có nước) nên cation kim loại mạnh (Na⁺, Al³⁺) bị khử trực tiếp thành kim loại ở Cathode (-).';
    }
    if (elCat && elCat !== item.correctCathode) {
      return 'Quy tắc tại Cathode (-): Cation kim loại sau Al (Cu²⁺, Ag⁺) bị khử trước; cation nhóm IA/IIA/Al³⁺ không điện phân trong nước nên H₂O bị khử sinh H₂↑ + OH⁻.';
    }
    if (elAn && elAn !== item.correctAnode) {
      return 'Quy tắc tại Anode (+): Ion Cl⁻, Br⁻ nhường e dễ hơn H₂O để tạo Cl₂/Br₂; anion gốc acid có oxygen (SO₄²⁻, NO₃⁻) không bị điện phân nên H₂O nhường e sinh O₂↑ + H⁺.';
    }
  }

  if (item.mode === 'complex') {
    if (cxCentral && cxCentral !== item.correctCentral) {
      return 'Nguyên tử trung tâm nằm đầu trong ngoặc vuông [...] là cation kim loại chuyển tiếp (nhớ cân bằng điện tích với các phối tử âm để xác định đúng số oxi hóa).';
    }
    if (cxLigand && cxLigand !== item.correctLigand) {
      return 'Phối tử (Ligand) là toàn bộ các phân tử/anion liên kết cho–nhận bên TRONG ngoặc vuông [...] quanh nguyên tử trung tâm.';
    }
    if (cxGeom && cxGeom !== item.correctGeom) {
      return 'Phân biệt hình học phức chất chuẩn KNTT: số phối trí 2 → Đường thẳng; 4 → Tứ diện (phổ biến với Cl⁻) hoặc Vuông phẳng (Pt²⁺); 6 → Bát diện.';
    }
  }

  return null;
}

/* ---------- GAME 11: MÔ PHỎNG CÂN BẰNG (11) & PIN ĐIỆN – ĐIỆN PHÂN – PHỨC CHẤT (12) ---------- */
export default function ElectroEqGame({ items, onScore, soundEnabled, teacherMode, isTeacher = false, globalStreak, onResetFilter, gradeFilter = 'all' }) {
  const isStudentView = useIsStudentView();
  const teacherSession = useTeacherSessionInfo();
  const {
    filteredItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const [idx, setIdx] = useState(0);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(300);

  // Interactive states per mode
  const [shiftPick, setShiftPick] = useState(null);
  const [abQ1, setAbQ1] = useState(null);
  const [abQ2, setAbQ2] = useState(null);
  const [galAnode, setGalAnode] = useState('');
  const [galCathode, setGalCathode] = useState('');
  const [galFlow, setGalFlow] = useState('');
  const [galEPin, setGalEPin] = useState('');
  const [elCat, setElCat] = useState('');
  const [elAn, setElAn] = useState('');
  const [cxCentral, setCxCentral] = useState('');
  const [cxLigand, setCxLigand] = useState('');
  const [cxGeom, setCxGeom] = useState('');
  const [feedback, setFeedback] = useState(null);

  const resetLocal = () => {
    setShiftPick(null); setAbQ1(null); setAbQ2(null);
    setGalAnode(''); setGalCathode(''); setGalFlow(''); setGalEPin('');
    setElCat(''); setElAn('');
    setCxCentral(''); setCxLigand(''); setCxGeom('');
    setFeedback(null);
  };

  const baiLam = useLuuBaiLam('electro_eq', filteredItems);

  const filterKey = useMemo(() => filteredItems.map((it) => it.id).join('|'), [filteredItems]);
  const prevFilterKeyRef = React.useRef(null);
  useEffect(() => {
    const isInitial = prevFilterKeyRef.current === null;
    prevFilterKeyRef.current = filterKey;
    setIdx(isInitial ? baiLam.savedInitialIndex : 0);
  }, [filterKey]);

  const safeIdx = filteredItems.length > 0 ? Math.min(idx, filteredItems.length - 1) : 0;
  const item = filteredItems[safeIdx];
  const currentItemId = item?.id || '';

  const hydratedItemIdRef = React.useRef('');

  useEffect(() => {
    if (!currentItemId) return;
    baiLam.setLastPosition(currentItemId, safeIdx);
    const saved = baiLam.getSaved(currentItemId);
    if (saved) {
      setShiftPick(saved.shiftPick ?? null);
      setAbQ1(saved.abQ1 ?? null);
      setAbQ2(saved.abQ2 ?? null);
      setGalAnode(saved.galAnode ?? '');
      setGalCathode(saved.galCathode ?? '');
      setGalFlow(saved.galFlow ?? '');
      setGalEPin(saved.galEPin ?? '');
      setElCat(saved.elCat ?? '');
      setElAn(saved.elAn ?? '');
      setCxCentral(saved.cxCentral ?? '');
      setCxLigand(saved.cxLigand ?? '');
      setCxGeom(saved.cxGeom ?? '');
      setFeedback(saved.feedback ?? null);
    } else {
      resetLocal();
    }
    hydratedItemIdRef.current = currentItemId;
  }, [currentItemId]);

  useEffect(() => {
    if (!currentItemId || hydratedItemIdRef.current !== currentItemId) return;
    const hasDraft =
      shiftPick !== null || abQ1 !== null || abQ2 !== null ||
      Boolean(galAnode || galCathode || galFlow || galEPin) ||
      Boolean(elCat || elAn) ||
      Boolean(cxCentral || cxLigand || cxGeom) ||
      Boolean(feedback);
    if (!hasDraft && !baiLam.getSaved(currentItemId)) return;
    const result = feedback && !feedback.incomplete ? (feedback.ok ? 'dung' : 'sai') : null;
    baiLam.recordState(currentItemId, {
      shiftPick, abQ1, abQ2,
      galAnode, galCathode, galFlow, galEPin,
      elCat, elAn,
      cxCentral, cxLigand, cxGeom,
      feedback,
      result,
    });
  }, [
    currentItemId,
    shiftPick, abQ1, abQ2,
    galAnode, galCathode, galFlow, galEPin,
    elCat, elAn,
    cxCentral, cxLigand, cxGeom,
    feedback,
  ]);

  const shuffledLists = useMemo(() => {
    if (!item) return {};
    return {
      q1Options: item.q1Options ? getShuffledOptionsBySeed(item.q1Options, `${item.id}_q1`, item.q1Ans ?? 0) : [],
      q2Options: item.q2Options ? getShuffledOptionsBySeed(item.q2Options, `${item.id}_q2`, item.q2Ans ?? 0) : [],
      ePinOptions: item.ePinOptions ? getShuffledOptionsBySeed(item.ePinOptions, `${item.id}_epin`, item.ePinOptions.indexOf(item.correctEPin)) : [],
      cathodeOptions: item.cathodeOptions ? getShuffledOptionsBySeed(item.cathodeOptions, `${item.id}_cat`, item.cathodeOptions.indexOf(item.correctCathode)) : [],
      anodeOptions: item.anodeOptions ? getShuffledOptionsBySeed(item.anodeOptions, `${item.id}_an`, item.anodeOptions.indexOf(item.correctAnode)) : [],
      centralOptions: item.centralOptions ? getShuffledOptionsBySeed(item.centralOptions, `${item.id}_cen`, item.centralOptions.indexOf(item.correctCentral)) : [],
      ligandOptions: item.ligandOptions ? getShuffledOptionsBySeed(item.ligandOptions, `${item.id}_lig`, item.ligandOptions.indexOf(item.correctLigand)) : [],
      geomOptions: item.geomOptions ? getShuffledOptionsBySeed(item.geomOptions, `${item.id}_geom`, item.geomOptions.indexOf(item.correctGeom)) : [],
    };
  }, [item]);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const jump = (i) => {
    const nextIdx = Math.max(0, Math.min(Number(i) || 0, Math.max(0, filteredItems.length - 1)));
    setIdx(nextIdx);
  };

  const handleRedoCurrent = () => {
    if (item?.id) baiLam.clearState(item.id);
    resetLocal();
  };

  const handleCheck = () => {
    const isIncomplete =
      (item.mode === 'lechatelier' && shiftPick === null) ||
      (item.mode === 'acidbase' && (abQ1 === null || abQ2 === null)) ||
      (item.mode === 'galvanic' && (!galAnode || !galCathode || !galFlow || !galEPin)) ||
      (item.mode === 'electrolysis' && (!elCat || !elAn)) ||
      (item.mode === 'complex' && (!cxCentral || !cxLigand || !cxGeom));

    if (isIncomplete) {
      playSound('wrong', soundEnabled);
      setFeedback({
        ok: false,
        incomplete: true,
        msg: 'Vui lòng chọn đầy đủ các phương án trả lời trước khi bấm Kiểm tra.',
      });
      return;
    }

    let ok = false;
    if (item.mode === 'lechatelier') {
      ok = shiftPick === item.correctShift;
    } else if (item.mode === 'acidbase') {
      ok = abQ1 === item.q1Ans && abQ2 === item.q2Ans;
    } else if (item.mode === 'galvanic') {
      ok = galAnode === item.correctAnode && galCathode === item.correctCathode && galFlow === item.correctFlow && galEPin === item.correctEPin;
    } else if (item.mode === 'electrolysis') {
      ok = elCat === item.correctCathode && elAn === item.correctAnode;
    } else if (item.mode === 'complex') {
      ok = cxCentral === item.correctCentral && cxLigand === item.correctLigand && cxGeom === item.correctGeom;
    }

    if (ok) {
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(item.id);
      if (!alreadyScored) {
        setScoredIds(prev => new Set(prev).add(item.id));
        if (FEATURES.scoring) {
          setLocalScore(s => s + 20);
        }
      }
      onScore(alreadyScored ? 0 : 20, true, { id: item.id, topic: item.title, title: item.title });
      const fb = {
        ok: true,
        msg: alreadyScored
          ? `✓ Đúng – Chính xác.${formatAlreadyScoredNote()}`
          : `✓ Đúng – Chính xác.${formatPointsSuffix(20)}`,
      };
      setFeedback(fb);
      baiLam.recordState(item.id, {
        shiftPick, abQ1, abQ2, galAnode, galCathode, galFlow, galEPin, elCat, elAn, cxCentral, cxLigand, cxGeom,
        feedback: fb,
        result: 'dung',
      });
    } else {
      playSound('wrong', soundEnabled);
      const misconception = detectElectroEqMisconception(item, {
        shiftPick, abQ1, abQ2,
        galAnode, galCathode, galFlow, galEPin,
        elCat, elAn,
        cxCentral, cxLigand, cxGeom,
      });
      onScore(0, false, { id: item.id, topic: item.title, title: item.title, misconception });
      const fb = {
        ok: false,
        misconception,
        msg: '✗ Sai – Có ít nhất 1 lựa chọn chưa đúng, hãy xem giải thích bên dưới.',
      };
      setFeedback(fb);
      baiLam.recordState(item.id, {
        shiftPick, abQ1, abQ2, galAnode, galCathode, galFlow, galEPin, elCat, elAn, cxCentral, cxLigand, cxGeom,
        feedback: fb,
        result: 'sai',
      });
    }
  };

  const showSample = () => {
    if (item.mode === 'lechatelier') setShiftPick(item.correctShift);
    else if (item.mode === 'acidbase') { setAbQ1(item.q1Ans); setAbQ2(item.q2Ans); }
    else if (item.mode === 'galvanic') { setGalAnode(item.correctAnode); setGalCathode(item.correctCathode); setGalFlow(item.correctFlow); setGalEPin(item.correctEPin); }
    else if (item.mode === 'electrolysis') { setElCat(item.correctCathode); setElAn(item.correctAnode); }
    else if (item.mode === 'complex') { setCxCentral(item.correctCentral); setCxLigand(item.correctLigand); setCxGeom(item.correctGeom); }
    setFeedback({ ok: true, msg: 'Đã hiển thị đáp án mẫu trực quan.' });
    playSound('snap', soundEnabled);
  };

  const modeLabelMap = {
    lechatelier: 'Lớp 11 • Chuyển dịch cân bằng Le Chatelier',
    acidbase: 'Lớp 11 • Brønsted–Lowry & Tính pH',
    galvanic: 'Lớp 12 • Pin điện hóa (Galvani)',
    electrolysis: 'Lớp 12 • Điện phân',
    complex: 'Lớp 12 • Phức chất',
  };

  const isSubmitted = Boolean(feedback && !feedback.incomplete);
  const laGiaoVien = !isStudentView;
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: Boolean(isSubmitted && feedback?.ok) });
  const canRevealVisual = Boolean(isSubmitted && canViewAnswer);
  const displayedShift = canRevealVisual ? item?.correctShift : null;
  const beamAngle = displayedShift === 'forward' ? 11 : displayedShift === 'reverse' ? -11 : 0;
  const isGrade11View =
    String(gradeFilter) === '11' ||
    (filteredItems.length > 0 && filteredItems.every((x) => Number(x.grade) === 11));
  const isGrade12View =
    String(gradeFilter) === '12' ||
    (filteredItems.length > 0 && filteredItems.every((x) => Number(x.grade) === 12));
  const gameDisplayName = isGrade11View
    ? 'Luyện nhanh cân bằng'
    : isGrade12View
      ? 'Luyện nhanh pin, điện phân, phức chất'
      : 'Cân bằng & Pin – Điện phân';

  // Đổi chỗ hai điện cực ở đúng một nửa số câu pin Galvani (đáp án không đổi)
  const galvanicOrder =
    item?.mode === 'galvanic'
      ? filteredItems.filter((x) => x.mode === 'galvanic').findIndex((x) => x.id === item.id)
      : -1;
  const swapGalvanic = galvanicOrder >= 0 && galvanicOrder % 2 === 1;
  const leftPair = item?.mode === 'galvanic' ? (swapGalvanic ? item.pairB : item.pairA) : null;
  const rightPair = item?.mode === 'galvanic' ? (swapGalvanic ? item.pairA : item.pairB) : null;
  const shouldHideTitle = Boolean(item && (Number(item.grade) === 11 || Number(item.grade) === 12) && !isSubmitted);

  return (
    <div className="space-y-4">
      <GameHUD
        label={item ? modeLabelMap[item.mode] : gameDisplayName}
        title={filteredItems.length ? `Bài #${safeIdx + 1} / ${filteredItems.length}` : '0 bài'}
        subtitle={
          item
            ? shouldHideTitle
              ? `Câu ${safeIdx + 1}`
              : item.title
            : 'Chọn bài học'
        }
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          filteredItems.length > 0 && (
            <div className="flex gap-1.5">
              <select value={safeIdx} onChange={(e) => jump(Number(e.target.value))} className="bg-white/15 text-white text-xs font-bold rounded-xl px-2.5 py-1.5 border border-white/20 outline-none cursor-pointer max-w-[200px]">
                {filteredItems.map((it, i) => (
                  <option key={it.id} value={i} className="text-slate-900">
                    {(Number(it.grade) === 11 || Number(it.grade) === 12) && !teacherMode ? `Câu ${i + 1}` : `#${i + 1} [L${it.grade}] ${it.title}`}
                  </option>
                ))}
              </select>
              <button onClick={() => jump((safeIdx + 1) % filteredItems.length)} className="bg-[#E84A27] text-white p-2 rounded-xl cursor-pointer"><ArrowRight className="w-4 h-4" /></button>
            </div>
          )
        }
      />

      <CurriculumFilterBar {...filterProps} />

      <QuickCustomQuestionBar
        gameId="electro_eq"
        gameTitle={gameDisplayName}
        teacherMode={teacherMode}
        isTeacher={isTeacher}
        onScore={onScore}
        soundEnabled={soundEnabled}
      />

      {!item ? (
        <EmptyFilterState onReset={resetCurriculumFilter} />
      ) : (
        <>
          <TeacherPanel
            enabled={teacherMode}
            items={filteredItems}
            currentIndex={safeIdx}
            onSelectIndex={jump}
            currentItem={item}
            studentAnswered={isSubmitted}
            hide3D={Number(item.grade) === 12 && !isSubmitted}
            closedLabel={shouldHideTitle ? `Câu ${safeIdx + 1}` : null}
          />

      {/* MODE 1: LE CHATELIER (LỚP 11) */}
      {item.mode === 'lechatelier' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="text-center space-y-1.5">
            <div className="text-xl sm:text-2xl font-black text-[#1B263B]">{item.equation}</div>
            <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full text-xs font-extrabold text-amber-900">
              <span>{item.enthalpy}</span>
            </div>
            <div className="text-sm font-bold text-[#E84A27] pt-1">Tác động: {item.action}</div>
          </div>

          {/* Thanh cân nghiêng SVG trực quan */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center">
            <svg viewBox="0 0 360 135" className="w-full max-w-md h-auto">
              {/* Đế cân */}
              <polygon points="180,55 152,122 208,122" fill="#1B263B" />
              <rect x="132" y="120" width="96" height="8" rx="4" fill="#334155" />
              {/* Thanh cân xoay theo đáp án đúng SAU khi nộp bài (trước khi nộp luôn thăng bằng = 0°) */}
              <g
                data-testid="electro-balance-beam"
                data-angle={beamAngle}
                transform={`rotate(${beamAngle} 180 58)`}
                style={{ transition: 'transform 0.35s ease' }}
              >
                <line x1="48" y1="58" x2="312" y2="58" stroke="#E84A27" strokeWidth="6" strokeLinecap="round" />
                <circle cx="180" cy="58" r="8" fill="#FDE047" stroke="#1B263B" strokeWidth="2.5" />
                {/* Đĩa trái (Chất đầu / Nghịch) */}
                <line x1="65" y1="58" x2="65" y2="82" stroke="#64748B" strokeWidth="2" />
                <rect x="26" y="82" width="78" height="24" rx="8" fill={displayedShift === 'reverse' ? '#DBEAFE' : '#FFFFFF'} stroke={displayedShift === 'reverse' ? '#2563EB' : '#94A3B8'} strokeWidth="2" />
                <text x="65" y="98" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">← NGHỊCH</text>
                {/* Đĩa phải (Sản phẩm / Thuận) */}
                <line x1="295" y1="58" x2="295" y2="82" stroke="#64748B" strokeWidth="2" />
                <rect x="256" y="82" width="78" height="24" rx="8" fill={displayedShift === 'forward' ? '#DCFCE7' : '#FFFFFF'} stroke={displayedShift === 'forward' ? '#16A34A' : '#94A3B8'} strokeWidth="2" />
                <text x="295" y="98" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">THUẬN →</text>
              </g>
            </svg>
            <div className="text-xs font-bold text-slate-500">
              {!canRevealVisual
                ? 'Chọn chiều chuyển dịch bên dưới rồi bấm Nộp bài để kiểm tra.'
                : displayedShift === 'forward'
                  ? 'Đáp án đúng: Cân bằng chuyển dịch theo chiều THUẬN (→)'
                  : displayedShift === 'reverse'
                    ? 'Đáp án đúng: Cân bằng chuyển dịch theo chiều NGHỊCH (←)'
                    : 'Đáp án đúng: Thanh cân thăng bằng – KHÔNG chuyển dịch (⇌)'}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {[
              { id: 'reverse', label: '← Chiều nghịch' },
              { id: 'none', label: '⇌ Không chuyển dịch' },
              { id: 'forward', label: 'Chiều thuận →' },
            ].map(o => (
              <button key={o.id} onClick={() => { setShiftPick(o.id); setFeedback(null); playSound('click', soundEnabled); }} className={`p-3.5 rounded-2xl border-2 font-extrabold text-sm cursor-pointer transition ${shiftPick === o.id ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 hover:bg-white text-[#1B263B] border-slate-200'}`}>
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* MODE 2: ACID-BASE & PH (LỚP 11) */}
      {item.mode === 'acidbase' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="bg-[#1B263B] text-white rounded-2xl p-4 text-center text-lg sm:text-xl font-black">{item.equation}</div>
          {/* Thang pH trực quan — chỉ hiện mũi tên và số pH sau khi nộp bài */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] font-bold text-slate-500">
              <span>pH = 0 (Acid mạnh)</span><span>pH = 7 (Trung tính)</span><span>pH = 14 (Base mạnh)</span>
            </div>
            {canRevealVisual && typeof item.phValue === 'number' && Number.isFinite(item.phValue) && (
              <div className="relative h-8 w-full" data-testid="electro-ph-pointer">
                <div
                  className="absolute bottom-0 -translate-x-1/2 flex flex-col items-center leading-none"
                  style={{ left: `${((Math.max(0, Math.min(14, item.phValue)) + 0.5) / 15) * 100}%` }}
                >
                  <span className="px-2 py-0.5 rounded-md bg-[#1B263B] text-white text-[11px] font-extrabold whitespace-nowrap shadow-xs">
                    pH = {String(item.phValue).replace('.', ',')}
                  </span>
                  <span className="text-[#C93C1B] text-xs font-black -mt-0.5" aria-hidden="true">▼</span>
                </div>
              </div>
            )}
            <div className="h-5 rounded-full overflow-hidden flex border border-slate-200 relative">
              {['#DC2626','#EA580C','#F97316','#F59E0B','#EAB308','#84CC16','#22C55E','#10B981','#14B8A6','#06B6D4','#0EA5E9','#3B82F6','#6366F1','#7C3AED','#6B21A8'].map((hex, k) => (
                <div key={k} style={{ backgroundColor: hex }} className="flex-1 flex items-center justify-center text-[9px] font-black text-white/90">{k}</div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <div className="text-xs font-extrabold text-slate-600 mb-2">1. {item.q1Label}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {shuffledLists.q1Options.map((opt) => (
                  <button key={opt.origIdx} onClick={() => { setAbQ1(opt.origIdx); setFeedback(null); }} className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-bold text-left cursor-pointer ${abQ1 === opt.origIdx ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{opt.text}</button>
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-600 mb-2">2. {item.q2Label}</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {shuffledLists.q2Options.map((opt) => (
                  <button key={opt.origIdx} onClick={() => { setAbQ2(opt.origIdx); setFeedback(null); }} className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-bold text-left cursor-pointer ${abQ2 === opt.origIdx ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{opt.text}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: PIN GALVANI (LỚP 12) */}
      {item.mode === 'galvanic' && leftPair && rightPair && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="flex flex-wrap justify-center gap-3">
            <span className="px-3.5 py-1.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 font-extrabold text-sm">{leftPair.label}</span>
            <span className="px-3.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-extrabold text-sm">{rightPair.label}</span>
          </div>

          {/* Sơ đồ Pin Galvani SVG (veGalvani): mũi tên e⁻ và E°pin chỉ hiện sau khi nộp bài */}
          <div className="bg-white border border-slate-200 rounded-2xl p-3 flex justify-center">
            <div
              className="w-full max-w-[640px]"
              data-testid="electro-galvani-svg"
              data-left-metal={leftPair.metal}
              data-right-metal={rightPair.metal}
              data-swapped={swapGalvanic ? 'true' : 'false'}
              dangerouslySetInnerHTML={{
                __html: veGalvani(
                  leftPair,
                  rightPair,
                  canRevealVisual ? item.correctEPin : '? V',
                  canRevealVisual ? item.correctFlow : '',
                ),
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">1. Cực âm – Anode (-) (nơi oxi hóa):</div>
              <div className="flex gap-2">
                {[leftPair.metal, rightPair.metal].map(m => (
                  <button key={m} onClick={() => { setGalAnode(m); setFeedback(null); }} className={`flex-1 py-2.5 rounded-xl border-2 font-extrabold text-sm cursor-pointer ${galAnode === m ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{m}</button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">2. Cực dương – Cathode (+) (nơi khử):</div>
              <div className="flex gap-2">
                {[leftPair.metal, rightPair.metal].map(m => (
                  <button key={m} onClick={() => { setGalCathode(m); setFeedback(null); }} className={`flex-1 py-2.5 rounded-xl border-2 font-extrabold text-sm cursor-pointer ${galCathode === m ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{m}</button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">3. Chiều dòng electron ở mạch ngoài:</div>
              <div className="flex gap-2">
                {[`${leftPair.metal} → ${rightPair.metal}`, `${rightPair.metal} → ${leftPair.metal}`].map(fl => (
                  <button key={fl} onClick={() => { setGalFlow(fl); setFeedback(null); }} className={`flex-1 py-2.5 rounded-xl border-2 font-extrabold text-sm cursor-pointer ${galFlow === fl ? 'bg-[#E84A27] text-white border-[#E84A27]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{fl}</button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="text-xs font-extrabold text-slate-600">4. Sức điện động chuẩn E°pin:</div>
              <div className="grid grid-cols-2 gap-1.5">
                {shuffledLists.ePinOptions.map(({ text: ev }) => (
                  <button key={ev} onClick={() => { setGalEPin(ev); setFeedback(null); }} className={`py-2 rounded-xl border-2 font-extrabold text-xs cursor-pointer ${galEPin === ev ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-800'}`}>{ev}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 4: ĐIỆN PHÂN (LỚP 12) */}
      {item.mode === 'electrolysis' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="bg-[#1B263B] text-white rounded-2xl p-4 text-center">
            <div className="text-xs uppercase text-amber-300 font-bold">Bình điện phân</div>
            <div className="text-base sm:text-lg font-black mt-0.5">{item.system}</div>
          </div>

          {!isStudentView && teacherSession?.onNavigateFromKho && (
            <div className="flex justify-end">
              <button
                type="button"
                data-testid="electro-open-dien-phan-btn"
                onClick={() => {
                  playSound('click', soundEnabled);
                  teacherSession.onNavigateFromKho({
                    grade: 12,
                    gameId: 'dien_phan',
                    subTab: 'sim_0',
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#1B263B] text-xs font-bold cursor-pointer transition min-h-[44px]"
              >
                <span>Xem bình điện phân chạy</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-blue-50/70 border-2 border-blue-200 rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-black uppercase text-blue-900">Cực âm – Cathode (-) (Quá trình khử)</div>
              <div className="space-y-2">
                {shuffledLists.cathodeOptions.map(({ text: opt }) => (
                  <button key={opt} onClick={() => { setElCat(opt); setFeedback(null); }} className={`w-full p-3 rounded-xl border-2 text-left text-xs sm:text-sm font-bold cursor-pointer ${elCat === opt ? 'bg-blue-700 text-white border-blue-700' : 'bg-white border-blue-200 text-slate-800'}`}>{opt}</button>
                ))}
              </div>
            </div>
            <div className="bg-red-50/70 border-2 border-red-200 rounded-2xl p-4 space-y-2.5">
              <div className="text-xs font-black uppercase text-red-900">Cực dương – Anode (+) (Quá trình oxi hóa)</div>
              <div className="space-y-2">
                {shuffledLists.anodeOptions.map(({ text: opt }) => (
                  <button key={opt} onClick={() => { setElAn(opt); setFeedback(null); }} className={`w-full p-3 rounded-xl border-2 text-left text-xs sm:text-sm font-bold cursor-pointer ${elAn === opt ? 'bg-red-600 text-white border-red-600' : 'bg-white border-red-200 text-slate-800'}`}>{opt}</button>
                ))}
              </div>
            </div>
          </div>

          {feedback?.ok && (
            <div className="text-center font-extrabold text-sm text-[#1B263B] bg-slate-100 rounded-xl p-2.5">
              Phương trình điện phân: {item.overallEq}
            </div>
          )}
        </div>
      )}

      {/* MODE 5: PHỨC CHẤT (LỚP 12) */}
      {item.mode === 'complex' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center min-h-[160px]">
              {!canRevealVisual ? (
                <div data-testid="electro-complex-formula-only" className="text-center space-y-2 py-6">
                  <div className="text-xs font-bold uppercase tracking-wide text-slate-500">Công thức phức chất</div>
                  <div className="text-2xl sm:text-3xl font-black text-[#1B263B]">{item.formula}</div>
                </div>
              ) : (
                <div data-testid="electro-complex-diagram" className="w-full flex flex-col items-center">
                  <svg viewBox="0 0 240 190" className="w-full max-w-[230px] h-auto">
                    {item.shape === 'octahedral' ? (
                      <g>
                        {[[120,25],[120,165],[45,75],[195,75],[55,125],[185,125]].map(([lx, ly], k) => {
                          const lbl = item.ligandLabels?.[k] || 'H₂O';
                          const isAmmonia = lbl === 'NH₃';
                          return (
                            <g key={k}>
                              <line x1={lx} y1={ly} x2={120} y2={95} stroke={isAmmonia ? '#4338CA' : '#2563EB'} strokeWidth="2.5" strokeDasharray={k >= 2 && k <= 3 ? '4 3' : undefined} />
                              <circle cx={lx} cy={ly} r={16} fill={isAmmonia ? '#E0E7FF' : '#DBEAFE'} stroke={isAmmonia ? '#4338CA' : '#2563EB'} strokeWidth="1.8" />
                              <text x={lx} y={ly + 4} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={isAmmonia ? '#312E81' : '#1E3A8A'}>{lbl}</text>
                            </g>
                          );
                        })}
                        <circle cx="120" cy="95" r="22" fill={item.colorHex} />
                        <text x="120" y="100" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">{item.centerLabel || 'Cu²⁺'}</text>
                      </g>
                    ) : item.shape === 'tetrahedral' ? (
                      <g>
                        {[[120,26],[46,136],[194,136],[152,158]].map(([lx, ly], k) => (
                          <g key={k}>
                            <line x1={lx} y1={ly} x2={120} y2={98} stroke="#1D4ED8" strokeWidth={k === 3 ? '2' : '3'} strokeDasharray={k === 3 ? '4 3' : undefined} />
                            <circle cx={lx} cy={ly} r={17} fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
                            <text x={lx} y={ly + 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#166534">Cl⁻</text>
                          </g>
                        ))}
                        <circle cx="120" cy="98" r="22" fill={item.colorHex} />
                        <text x="120" y="103" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">Co²⁺</text>
                        <text x="120" y="183" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#E84A27">Góc tứ diện ≈ 109,5°</text>
                      </g>
                    ) : item.shape === 'square_planar' ? (
                      <g>
                        <polygon points="56,52 184,52 184,138 56,138" fill="#F5F3FF" stroke="#C4B5FD" strokeWidth="1.5" strokeDasharray="4 4" />
                        {[[56,52,'NH₃','#DBEAFE','#2563EB','#1E3A8A'],[184,52,'NH₃','#DBEAFE','#2563EB','#1E3A8A'],[56,138,'Cl⁻','#DCFCE7','#16A34A','#166534'],[184,138,'Cl⁻','#DCFCE7','#16A34A','#166534']].map(([lx, ly, lbl, fl, st, tx], k) => (
                          <g key={k}>
                            <line x1={lx} y1={ly} x2={120} y2={95} stroke="#7C3AED" strokeWidth="2.8" />
                            <circle cx={lx} cy={ly} r={18} fill={fl} stroke={st} strokeWidth="2" />
                            <text x={lx} y={ly + 4} textAnchor="middle" fontSize="10" fontWeight="800" fill={tx}>{lbl}</text>
                          </g>
                        ))}
                        <circle cx="120" cy="95" r="22" fill={item.colorHex} />
                        <text x="120" y="100" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">Pt²⁺</text>
                        <text x="120" y="180" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#E84A27">Đồng phẳng · Góc 90°</text>
                      </g>
                    ) : (
                      <g>
                        <line x1="50" y1="95" x2="190" y2="95" stroke="#475569" strokeWidth="3.5" />
                        <circle cx="48" cy="95" r="20" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                        <text x="48" y="99" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1E3A8A">NH₃</text>
                        <circle cx="192" cy="95" r="20" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                        <text x="192" y="99" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1E3A8A">NH₃</text>
                        <circle cx="120" cy="95" r="23" fill={item.colorHex} />
                        <text x="120" y="100" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fff">Ag⁺</text>
                        <text x="120" y="150" textAnchor="middle" fontSize="11" fontWeight="800" fill="#E84A27">Góc liên kết: 180°</text>
                      </g>
                    )}
                  </svg>
                  <div className="text-lg font-black text-[#1B263B]">{item.formula}</div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7 space-y-3.5">
              <div>
                <div className="text-xs font-extrabold text-slate-500 uppercase mb-1.5">1. Nguyên tử trung tâm</div>
                <div className="flex flex-wrap gap-2">
                  {shuffledLists.centralOptions.map(({ text: o }) => (
                    <button key={o} onClick={() => { setCxCentral(o); setFeedback(null); }} className={`px-4 py-2 rounded-xl border-2 text-sm font-extrabold cursor-pointer ${cxCentral === o ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{o}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-500 uppercase mb-1.5">2. Phối tử (Ligand)</div>
                <div className="flex flex-wrap gap-2">
                  {shuffledLists.ligandOptions.map(({ text: o }) => (
                    <button key={o} onClick={() => { setCxLigand(o); setFeedback(null); }} className={`px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold cursor-pointer ${cxLigand === o ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{o}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-extrabold text-slate-500 uppercase mb-1.5">3. Dạng hình học phức chất</div>
                <div className="flex flex-wrap gap-2">
                  {shuffledLists.geomOptions.map(({ text: o }) => (
                    <button key={o} onClick={() => { setCxGeom(o); setFeedback(null); }} className={`px-3.5 py-2 rounded-xl border-2 text-xs font-extrabold cursor-pointer ${cxGeom === o ? 'bg-[#1B263B] text-white border-[#1B263B]' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{o}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Thanh nút điều khiển chung cho Game 11 */}
      <div className="flex flex-wrap gap-2">
        <button type="button" data-testid="electro-check-btn" onClick={handleCheck} className="bg-[#E84A27] text-white font-bold px-6 py-2.5 rounded-xl cursor-pointer flex items-center gap-2"><Check className="w-4 h-4" /> Nộp bài</button>
        <button type="button" onClick={handleRedoCurrent} className="bg-white border border-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-xl cursor-pointer">Làm lại</button>
        {!isStudentView && (
        <button type="button" onClick={showSample} className="bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5"><Eye className="w-4 h-4" /> Đáp án mẫu</button>
        )}
      </div>

      <ThanhCau
        index={safeIdx}
        total={filteredItems.length}
        statuses={baiLam.statuses}
        onChangeIndex={jump}
        canRedo={Boolean(feedback && !feedback.incomplete)}
        onRedo={handleRedoCurrent}
        soundEnabled={soundEnabled}
      />

      {feedback && (
        <div
          data-testid="electro-feedback"
          className={`rounded-2xl p-4 border text-sm space-y-1.5 ${
            feedback.incomplete
              ? 'bg-amber-50 border-amber-300 text-amber-900'
              : feedback.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
          }`}
        >
          <div className="font-bold">
            {feedback.incomplete || feedback.ok || canViewAnswer
              ? feedback.msg
              : 'Chưa đúng, em chọn lại nhé'}
          </div>
          {!feedback.incomplete && !feedback.ok && feedback.misconception && (canViewAnswer || coTheHienBayHayNham(feedback.misconception, item, { laGiaoVien })) && (
            <div className="bg-amber-50 border border-amber-300 text-amber-950 rounded-xl px-3 py-2 text-xs font-semibold leading-relaxed">
              {feedback.misconception}
            </div>
          )}
          {!feedback.incomplete && canViewAnswer && item.coreExplanation && (
            <div className="text-xs"><b>Giải thích bản chất:</b> {item.coreExplanation}</div>
          )}
        </div>
      )}
        </>
      )}

      <QuickGuideCard
        steps={
          isGrade11View
            ? [
                'Câu Le Chatelier: chọn chiều chuyển dịch theo tác động (nhiệt độ, áp suất, nồng độ, xúc tác, chất rắn) rồi bấm Nộp bài để xem đòn cân nghiêng theo đáp án đúng.',
                'Câu Acid – Base & pH: áp dụng thuyết Brønsted – Lowry và công thức pH = −lg[H⁺]; sau khi nộp bài, mũi tên chỉ đúng giá trị pH trên thang 0–14.',
              ]
            : isGrade12View
              ? [
                  'Câu Pin Galvani: so sánh thế điện cực chuẩn E° để chọn cực âm (anode), cực dương (cathode), chiều dòng electron và tính E°pin; sau khi nộp bài hình sẽ hiện mũi tên dòng electron và hiệu điện thế.',
                  'Câu Điện phân: chọn quá trình xảy ra ở cathode (cực âm) và anode (cực dương) cho điện phân nóng chảy hoặc dung dịch.',
                  'Câu Phức chất: đọc công thức để xác định nguyên tử trung tâm, phối tử và dạng hình học; hình cấu trúc không gian hiện sau khi nộp bài.',
                ]
              : [
                  'Ở Lớp 11: Dự đoán chiều chuyển dịch Le Chatelier (T, P, xúc tác) và thang màu pH 0–14.',
                  'Ở Lớp 12: Xác định cực Anode (-)/Cathode (+), chiều dòng electron và tính E°pin; luyện điện phân NaCl/CuSO₄/Al₂O₃ và hình học phức chất.',
                ]
        }
      />
    </div>
  );
}

