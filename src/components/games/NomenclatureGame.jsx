import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Check, ArrowRight, Eye, Filter, Volume2, Trash2, X, Plus, Minus, RotateCcw,
  BookOpen, Lightbulb, AlertTriangle, GraduationCap, Sparkles, LayoutGrid,
} from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD } from '../SharedUI';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import { StructureView, StructureZoomModal, speakEnglish } from '../shared/StructureView';
import { playSound, useGameTimer, getChapterLabel } from '../../utils/helpers';
import { DATA_NOMENCLATURE, NOMENCLATURE_GROUPS } from '../../data/nomenclatureData';
import { sortItemsByCurriculum, getLessonOrder } from '../../data/curriculum';
import { useReportWorksheetItems, useIsStudentView, usePhamVi, useTeacherSessionInfo } from '../../utils/worksheetContext';
import { duocXemPhamVi } from '../../utils/phamVi';
import KhungToanManHinh, { NutToanManHinh } from '../shared/KhungToanManHinh';
import { useStudentTheoryState, renderStudentTheoryDrawer, StudentStickyActionBar, formatShortChapterLabel } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam, loadBaiLam, saveQuestionState } from '../../utils/luuBaiLam';
import { duocXemDapAn, coTheHienBayHayNham } from '../../utils/xemDapAn';
import { FEATURES, formatPointsSuffix, formatAlreadyScoredNote } from '../../config/features';
import ChemText from '../shared/ChemText';
import { Button, FeedbackBanner, HintBox } from '../shared/UiKit';
import {
  NOMENCLATURE_LESSONS,
  LESSON_GRADES,
  CARBON_PREFIXES,
} from '../../data/nomenclatureLessons';
import DanhPhapLearnContent, {
  DANH_PHAP_BY_ID,
  DANH_PHAP_MO_RONG_SET,
  DanhPhapChatCard,
} from './DanhPhapLearnSection';
import { hinhCauTao, theGhep } from '../../data/danhPhap/danhPhap';
import DANH_PHAP_12 from '../../data/kho/danhPhap12.json';
import { ganLyThuyet } from '../../data/kho/hocTab';
import '../../data/kho/nguonLyThuyet';
import { DomMountHost } from './HocTabGame';
import Grade7NomenclaturePanel from './Grade7NomenclaturePanel';

const PLAY_MODES = [
  { id: 'chips', label: 'Ghép thẻ' },
  { id: 'type', label: 'Gõ tên' },
  { id: 'draw', label: 'Vẽ công thức cấu tạo' },
  { id: 'match', label: 'Ghép cặp' },
];

const VALENCE_MAP = { C: 4, N: 3, O: 2 };

function normalizeName(str) {
  return (str || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/α/g, 'alpha')
    .replace(/β/g, 'beta');
}

function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function hashSeed(str) {
  let h = 17;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h = (h * 31 + s.charCodeAt(i)) % 233280;
  }
  return h;
}

/**
 * Tìm dãy thẻ con tạo nên đáp án chuẩn (để đảm bảo trộn không bao giờ ra đúng thứ tự đáp án).
 */
function findAnswerChipSeq(chips, answer) {
  const target = normalizeName(answer);
  if (!target || !Array.isArray(chips) || chips.length < 2) return [];
  const used = new Array(chips.length).fill(false);
  const path = [];
  const dfs = (built) => {
    const normBuilt = normalizeName(built);
    if (normBuilt === target) return true;
    if (normBuilt.length >= target.length) return false;
    for (let i = 0; i < chips.length; i += 1) {
      if (used[i]) continue;
      const next = built + chips[i];
      const normNext = normalizeName(next);
      if (target.startsWith(normNext)) {
        used[i] = true;
        path.push(chips[i]);
        if (dfs(next)) return true;
        path.pop();
        used[i] = false;
      }
    }
    return false;
  };
  return dfs('') ? path : [];
}

/**
 * Mục 12: Trộn thẻ cho kiểu "Ghép thẻ".
 * - Chất có trong danhPhap.json dùng theGhep(ten, nhieu, index + 1).
 * - Chất khác (mở rộng, lớp 11, lớp 12) trộn chips hiện có và bảo đảm không ra đúng thứ tự đáp án.
 */
export function getShuffledChipsForItem(item, index = 0) {
  if (!item) return [];
  const dp = DANH_PHAP_BY_ID[item.id];
  if (dp) {
    return theGhep(dp.ten, dp.nhieu || [], index + 1);
  }
  const raw = Array.isArray(item.chips) ? [...item.chips] : [];
  if (raw.length < 2) return raw;
  const answerSeq = findAnswerChipSeq(raw, item.answer);
  const ds = [...raw];
  let v = ((index + 1) * 9301 + hashSeed(item.id) + 49297) % 233280;
  for (let lan = 0; lan < 25; lan += 1) {
    for (let i = ds.length - 1; i > 0; i -= 1) {
      v = (v * 9301 + 49297) % 233280;
      const j = v % (i + 1);
      [ds[i], ds[j]] = [ds[j], ds[i]];
    }
    if (answerSeq.length >= 2) {
      const vt = answerSeq.map((tok) => ds.indexOf(tok));
      if (vt.some((pos, i) => i > 0 && pos < vt[i - 1])) break;
    } else if (ds.some((tok, i) => tok !== raw[i])) {
      break;
    }
  }
  return ds;
}

/* ---------- CHẾ ĐỘ HỌC: LỚP 7–10 DÙNG DANH PHÁP MỚI, LỚP 11–12 GIỮ BẢN CŨ ---------- */
export function LearnRulesPanel({
  activeLessonId,
  onSelectLesson,
  allTopicIds = [],
  items = [],
  onPracticeLesson,
  onCustomizeLesson,
  onResetFilter,
  onZoomItem,
  onGradeChange,
  onPracticeGrade7,
  soundEnabled = true,
  allowedGrades = [7, 8, 9, 10, 11, 12],
}) {
  const phamVi = usePhamVi();
  const [largeCards, setLargeCards] = useState(false);

  const visibleLessonGrades = useMemo(
    () =>
      LESSON_GRADES.filter(
        (g) => allowedGrades.includes(g.grade) && duocXemPhamVi(phamVi, { grade: g.grade }),
      ),
    [allowedGrades, phamVi],
  );

  const itemById = useMemo(() => {
    const map = {};
    DATA_NOMENCLATURE.forEach(it => { map[it.id] = it; });
    return map;
  }, []);

  const parsedGradeFromId = useMemo(() => {
    if (activeLessonId === 'les_7') return 7;
    if (activeLessonId === 'les_8') return 8;
    if (activeLessonId === 'les_9') return 9;
    if (activeLessonId === 'les_10') return 10;
    const found = NOMENCLATURE_LESSONS.find(l => l.id === activeLessonId);
    return found ? found.grade : null;
  }, [activeLessonId]);

  const fallbackGrade = visibleLessonGrades[0]?.grade ?? 8;
  const selectedGrade =
    parsedGradeFromId && visibleLessonGrades.some((g) => g.grade === parsedGradeFromId)
      ? parsedGradeFromId
      : fallbackGrade;

  const isNewLearnGrade = selectedGrade >= 7 && selectedGrade <= 10;

  const fallbackLesson = NOMENCLATURE_LESSONS.find(l => l.grade === selectedGrade)
    || NOMENCLATURE_LESSONS.find(l => allowedGrades.includes(l.grade))
    || NOMENCLATURE_LESSONS[0];
  const candidateLesson = NOMENCLATURE_LESSONS.find(l => l.id === activeLessonId) || fallbackLesson;
  const lesson = candidateLesson.grade === selectedGrade ? candidateLesson : fallbackLesson;

  const subLessonsOfGrade = useMemo(
    () => (isNewLearnGrade ? [] : NOMENCLATURE_LESSONS.filter(l => l.grade === selectedGrade)),
    [isNewLearnGrade, selectedGrade]
  );

  const gradeTopicIds = useMemo(() => {
    if (selectedGrade === 7) return [];
    const matched = NOMENCLATURE_LESSONS.filter(l => l.grade === selectedGrade).flatMap(l => l.topicIds || []);
    return isNewLearnGrade ? matched : (lesson?.topicIds || []);
  }, [selectedGrade, isNewLearnGrade, lesson]);

  const matchedTopicIds = gradeTopicIds.filter(id => allTopicIds.includes(id));
  const matchedCount = selectedGrade === 7
    ? items.filter(it => it.grade === 7).length
    : items.filter(it => matchedTopicIds.includes(it.topicId)).length;

  const handleSelectGradeTab = (gradeNum) => {
    if (gradeNum >= 7 && gradeNum <= 10) {
      onSelectLesson(`les_${gradeNum}`);
      playSound('click', soundEnabled);
      return;
    }
    const firstOfGrade = NOMENCLATURE_LESSONS.find(l => l.grade === gradeNum);
    if (firstOfGrade) {
      onSelectLesson(firstOfGrade.id);
      playSound('click', soundEnabled);
    }
  };

  return (
    <div className="space-y-4">
      {/* Hàng 1: Nút chọn Lớp 7–12 (chỉ còn 1 khối thì bỏ hẳn hàng nút chọn khối) */}
      {(visibleLessonGrades.length > 1 || !isNewLearnGrade) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {visibleLessonGrades.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5" data-testid="nom-learn-grade-tabs">
              {visibleLessonGrades.map(g => {
                const isAct = selectedGrade === g.grade;
                return (
                  <button
                    key={g.grade}
                    type="button"
                    data-testid={`nom-learn-grade-${g.grade}`}
                    onClick={() => handleSelectGradeTab(g.grade)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-[13px] sm:text-[14px] font-extrabold transition cursor-pointer border ${
                      isAct
                        ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                        : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          )}

          {!isNewLearnGrade && (
            <button
              type="button"
              onClick={() => { setLargeCards(v => !v); playSound('click', soundEnabled); }}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1.5 transition ${
                largeCards
                  ? 'bg-[#C93C1B] text-white border-[#C93C1B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-50'
              }`}
              title="Chuyển kích thước thẻ CTCT giữa 2 cột gọn và 1 cột phóng lớn"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              {largeCards ? 'Đang phóng lớn (1 cột)' : 'Phóng lớn CTCT (1 cột)'}
            </button>
          )}
        </div>
      )}

      {/* Hàng 2 (chỉ cho Hóa 11, Hóa 12) */}
      {subLessonsOfGrade.length > 1 && (
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-xl">
          {subLessonsOfGrade.map(sub => {
            const isSubAct = sub.id === lesson.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => { onSelectLesson(sub.id); playSound('click', soundEnabled); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  isSubAct ? 'bg-white text-[#C93C1B] shadow-xs' : 'text-slate-600 hover:text-[#1B263B]'
                }`}
              >
                {sub.subLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Nội dung bài học: Lớp 7–10 dùng bộ dữ liệu danhPhap.json mới; Lớp 11–12 giữ bản cũ */}
      {isNewLearnGrade ? (
        <DanhPhapLearnContent
          grade={selectedGrade}
          onZoomSvg={onZoomItem}
          soundEnabled={soundEnabled}
        />
      ) : (
        <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-5">
          <div>
            <h3 className="text-base sm:text-lg font-black text-[#1B263B]">{lesson.title}</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">{lesson.summary} (Bấm trực tiếp vào hình CTCT bất kỳ để phóng to / thu nhỏ.)</p>
          </div>

          {/* Bảng 10 tiền tố mạch Carbon */}
          {lesson.showCarbonTable && (
            <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-[#1B263B] uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C93C1B]" /> Bảng 10 tiền tố số nguyên tử Carbon (1C → 10C)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {CARBON_PREFIXES.map(cp => (
                  <button
                    key={cp.c}
                    type="button"
                    onClick={() => speakEnglish(cp.ex)}
                    title={`Bấm nghe phát âm mẫu: ${cp.ex}`}
                    className="bg-amber-50/70 hover:bg-amber-100 border border-amber-200 rounded-lg px-2.5 py-1.5 text-xs flex items-center justify-between cursor-pointer"
                  >
                    <span className="font-black text-[#C93C1B]">{cp.c}C</span>
                    <span className="font-extrabold text-[#1B263B]">{cp.pre}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Từng khối: CÁCH ĐẶT TÊN + NGAY DƯỚI LÀ CTCT KÈM TÊN & LOA */}
          <div className="space-y-4">
            {lesson.rules.map((rule, rIdx) => (
              <div key={rIdx} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3.5 shadow-2xs">
                <div className="space-y-2">
                  <div className="text-sm font-black text-indigo-800 flex items-center gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>{rule.title}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {rule.parts.map((part, pIdx) => (
                      <span key={pIdx} className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-[#1B263B] text-white">
                        {part}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rule.note}</p>
                </div>

                <div className={`pt-3 border-t border-slate-100 grid grid-cols-1 ${largeCards ? '' : 'md:grid-cols-2'} gap-3`}>
                  {rule.examples.map((ex, eIdx) => {
                    const structItem = itemById[ex.itemId];
                    const openZoom = () => onZoomItem({
                      item: structItem,
                      name: ex.name,
                      altName: ex.altName,
                      breakdown: ex.breakdown,
                      showSol: true,
                      revealAnswer: true,
                    });

                    return (
                      <div
                        key={eIdx}
                        className="bg-slate-50/80 border border-slate-200 rounded-xl p-3 flex flex-col justify-between gap-2.5"
                      >
                        {/* Khung CTCT có nút phóng to & bấm vào để zoom */}
                        <div
                          onClick={openZoom}
                          title="Bấm để phóng to / thu nhỏ CTCT"
                          className="relative group bg-white rounded-lg border border-slate-100 hover:border-[#C93C1B] px-2 py-2 flex items-center justify-center min-h-[96px] cursor-zoom-in transition"
                        >
                          <StructureView item={structItem} showSol={true} compact={!largeCards} />
                          <span className="absolute top-1.5 right-1.5 bg-slate-100/90 group-hover:bg-[#C93C1B] group-hover:text-white text-slate-600 text-[13px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1 transition">
                            <Plus className="w-3 h-3" /> Phóng to
                          </span>
                        </div>

                        {/* Tên minh họa + nút Loa ngay bên phải */}
                        <div className="flex items-start justify-between gap-2 pt-0.5">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-sm sm:text-base font-black text-[#C93C1B] break-words">{ex.name}</span>
                              {ex.altName && (
                                <button
                                  type="button"
                                  onClick={() => speakEnglish(ex.altName)}
                                  title={`Bấm nghe tên thường: ${ex.altName}`}
                                  className="text-[13px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 px-2 py-0.5 rounded-md cursor-pointer inline-flex items-center gap-1"
                                >
                                  {ex.altName}
                                  <Volume2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                            <div className="text-xs text-slate-600 mt-1 leading-snug">{ex.breakdown}</div>
                          </div>

                          <button
                            type="button"
                            onClick={() => speakEnglish(ex.name)}
                            className="p-2 rounded-xl bg-white hover:bg-[#1B263B] hover:text-white text-[#1B263B] border border-slate-200 shadow-2xs shrink-0 transition cursor-pointer"
                            title={`Nghe phát âm: ${ex.name}`}
                            aria-label={`Nghe phát âm tiếng Anh: ${ex.name}`}
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Lỗi hay gặp */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-1.5">
            <div className="text-xs font-extrabold text-amber-900 uppercase flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-700" /> Lưu ý tránh sai ở {LESSON_GRADES.find(g => g.grade === lesson.grade)?.label}
            </div>
            <ul className="text-xs text-amber-950 space-y-1 list-disc list-inside leading-relaxed">
              {lesson.traps.map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* Thanh hành động chuyển thẳng sang luyện tập / thi */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {selectedGrade === 7 ? (
          onPracticeGrade7 ? (
            <button
              type="button"
              onClick={onPracticeGrade7}
              className="bg-[#C93C1B] hover:bg-[#AE3215] text-white font-extrabold text-sm px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2 shadow-xs"
            >
              Vào luyện tập Lớp 7 ({matchedCount || 63} mục) <ArrowRight className="w-4 h-4" />
            </button>
          ) : onGradeChange ? (
            <button
              type="button"
              onClick={() => onGradeChange('7')}
              className="bg-[#C93C1B] hover:bg-[#AE3215] text-white font-extrabold text-sm px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2 shadow-xs"
            >
              Mở bài luyện tập Lớp 7 <ArrowRight className="w-4 h-4" />
            </button>
          ) : null
        ) : matchedCount > 0 ? (
          <>
            <button
              type="button"
              onClick={() => onPracticeLesson?.(matchedTopicIds)}
              className="bg-[#C93C1B] hover:bg-[#AE3215] text-white font-extrabold text-sm px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2 shadow-xs"
            >
              Vào thi ngay phần này ({matchedCount} chất) <ArrowRight className="w-4 h-4" />
            </button>
            {onCustomizeLesson && (
              <button
                type="button"
                onClick={() => onCustomizeLesson(matchedTopicIds)}
                className="bg-white hover:bg-slate-50 text-[#1B263B] font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-300 cursor-pointer flex items-center gap-1.5"
              >
                <Filter className="w-4 h-4" /> Chọn kiểu chơi cho phần này
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 bg-slate-100 px-3.5 py-2.5 rounded-xl w-full justify-between">
            <span>Khối lớp đang lọc ở thanh bên không chứa bài thi của Lớp {selectedGrade}.</span>
            {onGradeChange ? (
              <button
                type="button"
                onClick={() => onGradeChange(String(selectedGrade))}
                className="bg-[#1B263B] text-white font-bold px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Chuyển sang Lớp {selectedGrade}
              </button>
            ) : onResetFilter ? (
              <button
                type="button"
                onClick={onResetFilter}
                className="bg-[#1B263B] text-white font-bold px-3 py-1.5 rounded-lg cursor-pointer"
              >
                Mở tất cả khối lớp
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- CHẾ ĐỘ 3: VẼ CÔNG THỨC CẤU TẠO (KHUNG TỰ ĐIỀN H) ---------- */
function MiniDrawBoard({ item, onResult, soundEnabled }) {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selId, setSelId] = useState(null);

  useEffect(() => { setNodes([]); setEdges([]); setSelId(null); }, [item.id]);

  const addAtom = (el) => {
    const idx = nodes.length;
    const x = 90 + (idx % 5) * 85;
    const y = 75 + Math.floor(idx / 5) * 75;
    setNodes(prev => [...prev, { id: `n_${Date.now()}_${idx}`, el, x, y }]);
    playSound('click', soundEnabled);
  };

  const handleAtomClick = (id) => {
    if (!selId) { setSelId(id); return; }
    if (selId === id) { setSelId(null); return; }
    const existing = edges.find(e => (e.from === selId && e.to === id) || (e.from === id && e.to === selId));
    if (existing) {
      if (existing.order < 3) {
        setEdges(prev => prev.map(e => e.id === existing.id ? { ...e, order: e.order + 1 } : e));
      } else {
        setEdges(prev => prev.filter(e => e.id !== existing.id));
      }
    } else {
      setEdges(prev => [...prev, { id: `e_${Date.now()}`, from: selId, to: id, order: 1 }]);
    }
    setSelId(null);
    playSound('snap', soundEnabled);
  };

  const getBondSum = (id) => edges.filter(e => e.from === id || e.to === id).reduce((s, e) => s + e.order, 0);

  const checkDraw = () => {
    const spec = item.drawSpec;
    if (!spec) return;
    const counts = { C: 0, O: 0, N: 0 };
    let totalH = 0;
    for (const n of nodes) {
      counts[n.el] = (counts[n.el] || 0) + 1;
      const used = getBondSum(n.id);
      if (used > VALENCE_MAP[n.el]) {
        onResult(false, `Nguyên tử ${n.el} đang vượt quá hóa trị ${VALENCE_MAP[n.el]}!`);
        return;
      }
      totalH += (VALENCE_MAP[n.el] - used);
    }
    const dbl = edges.filter(e => e.order === 2).length;
    const trp = edges.filter(e => e.order === 3).length;
    const okCount = counts.C === (spec.C || 0) && counts.O === (spec.O || 0) && counts.N === (spec.N || 0) && totalH === (spec.H || 0);
    const okDbl = spec.doubleBonds === undefined || dbl === spec.doubleBonds;
    const okTrp = spec.tripleBonds === undefined || trp === spec.tripleBonds;

    if (okCount && okDbl && okTrp) {
      onResult(true, `Chính xác CTCT của "${item.answer}" (${item.formula}). (+25 điểm)`);
    } else {
      onResult(false, `Chưa khớp công thức ${item.formula} (hiện có C:${counts.C}, H:${totalH}, O:${counts.O}, N:${counts.N}).`);
    }
  };

  return (
    <div className="space-y-3">
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 flex items-center justify-center gap-2.5">
        <div className="text-center">
          <div className="text-xs font-bold text-indigo-600 uppercase">Đọc tên &amp; Vẽ công thức khung (tự điền H)</div>
          <div className="text-xl font-black text-[#1B263B] mt-0.5">{item.answer}</div>
        </div>
        <button
          type="button"
          onClick={() => speakEnglish(item.answer)}
          className="p-2 rounded-xl bg-white hover:bg-[#1B263B] hover:text-white text-[#1B263B] border border-indigo-200 cursor-pointer"
          title="Nghe phát âm"
          aria-label={`Nghe phát âm: ${item.answer}`}
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {['C', 'O', 'N'].map(el => (
          <button key={el} onClick={() => addAtom(el)} className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 font-extrabold text-xs text-[#1B263B] flex items-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Thêm {el}
          </button>
        ))}
        <button onClick={() => { setNodes([]); setEdges([]); setSelId(null); }} className="ml-auto px-3 py-1.5 rounded-xl bg-red-50 text-red-600 border border-red-200 font-bold text-xs flex items-center gap-1 cursor-pointer">
          <Trash2 className="w-3.5 h-3.5" /> Xóa bảng
        </button>
      </div>

      <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-2">
        <svg viewBox="0 0 510 210" className="w-full h-auto">
          {edges.map(e => {
            const a = nodes.find(n => n.id === e.from), b = nodes.find(n => n.id === e.to);
            if (!a || !b) return null;
            const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, px = (-dy / len) * 4, py = (dx / len) * 4;
            return (
              <g key={e.id}>
                {e.order === 1 && <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1B263B" strokeWidth="3" />}
                {e.order === 2 && (<><line x1={a.x + px} y1={a.y + py} x2={b.x + px} y2={b.y + py} stroke="#1B263B" strokeWidth="2.8" /><line x1={a.x - px} y1={a.y - py} x2={b.x - px} y2={b.y - py} stroke="#1B263B" strokeWidth="2.8" /></>)}
                {e.order === 3 && (<><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1B263B" strokeWidth="2.5" /><line x1={a.x + px * 1.4} y1={a.y + py * 1.4} x2={b.x + px * 1.4} y2={b.y + py * 1.4} stroke="#1B263B" strokeWidth="2.5" /><line x1={a.x - px * 1.4} y1={a.y - py * 1.4} x2={b.x - px * 1.4} y2={b.y - py * 1.4} stroke="#1B263B" strokeWidth="2.5" /></>)}
              </g>
            );
          })}
          {nodes.map(n => {
            const hCount = Math.max(0, VALENCE_MAP[n.el] - getBondSum(n.id));
            const label = hCount > 0 ? `${n.el}H${hCount > 1 ? hCount : ''}` : n.el;
            const isSel = selId === n.id;
            return (
              <g key={n.id} onClick={() => handleAtomClick(n.id)} className="cursor-pointer">
                <circle cx={n.x} cy={n.y} r="22" fill={isSel ? '#FFF7ED' : '#FFFFFF'} stroke={isSel ? '#E84A27' : '#1B263B'} strokeWidth={isSel ? 3 : 2} />
                <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">{label}</text>
              </g>
            );
          })}
          {nodes.length === 0 && (
            <text x="255" y="110" textAnchor="middle" fontSize="13" fill="#94A3B8" fontWeight="600">
              Bấm "Thêm C / O / N" rồi nhấp lần lượt 2 nguyên tử để nối đơn → đôi → ba
            </text>
          )}
        </svg>
      </div>

      <button onClick={checkDraw} className="bg-[#C93C1B] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2">
        <Check className="w-4 h-4" /> Kiểm tra CTCT
      </button>
    </div>
  );
}

/* ---------- CHẾ ĐỘ 4: GHÉP CẶP CÔNG THỨC ↔ TÊN ---------- */
function MatchBoard({ pool, onPairScore, soundEnabled }) {
  const [round, setRound] = useState(0);
  const [selLeft, setSelLeft] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongFlash, setWrongFlash] = useState(null);

  const poolKey = useMemo(() => pool.map(it => it.id).join('|'), [pool]);
  const poolRef = useRef(pool);
  poolRef.current = pool;

  useEffect(() => {
    setMatchedIds([]);
    setSelLeft(null);
    setRound(0);
  }, [poolKey]);

  const pairItems = useMemo(() => {
    const src = poolRef.current;
    return shuffleArr(src).slice(0, Math.min(4, src.length));
  }, [poolKey, round]);
  const rightItems = useMemo(() => shuffleArr(pairItems), [pairItems]);

  const handleRightClick = (rItem) => {
    if (!selLeft || matchedIds.includes(rItem.id)) return;
    if (selLeft === rItem.id) {
      playSound('correct', soundEnabled);
      setMatchedIds(prev => [...prev, rItem.id]);
      setSelLeft(null);
      onPairScore(10, true, rItem.id);
    } else {
      playSound('wrong', soundEnabled);
      setWrongFlash(rItem.id);
      onPairScore(0, false, rItem.id);
      setTimeout(() => setWrongFlash(null), 500);
    }
  };

  const done = pairItems.length > 0 && matchedIds.length === pairItems.length;

  return (
    <div className="space-y-4">
      <div className="text-xs font-bold text-slate-500">Chọn 1 công thức bên trái, sau đó bấm tên đúng tương ứng bên phải{FEATURES.scoring ? ' (+10 điểm/cặp)' : ''}:</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2.5">
          {pairItems.map(it => {
            const isDone = matchedIds.includes(it.id);
            const isSel = selLeft === it.id;
            return (
              <button
                key={it.id}
                disabled={isDone}
                onClick={() => { setSelLeft(it.id); playSound('click', soundEnabled); }}
                className={`w-full p-3.5 rounded-xl border-2 text-left font-extrabold text-sm transition cursor-pointer ${
                  isDone ? 'bg-emerald-50 border-emerald-300 text-emerald-700 opacity-60'
                    : isSel ? 'bg-orange-50 border-[#C93C1B] text-[#C93C1B]'
                      : 'bg-white border-slate-200 hover:border-slate-400 text-[#1B263B]'
                }`}
              >
                {it.formula || it.title}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {rightItems.map(it => {
            const isDone = matchedIds.includes(it.id);
            const isWrong = wrongFlash === it.id;
            return (
              <div
                key={it.id}
                className={`w-full rounded-xl border-2 flex items-center justify-between gap-2 transition ${
                  isDone ? 'bg-emerald-50 border-emerald-300 text-emerald-700 opacity-60'
                    : isWrong ? 'bg-red-50 border-red-400 text-red-700'
                      : 'bg-slate-50 border-slate-200 hover:border-[#1B263B] text-[#1B263B]'
                }`}
              >
                <button
                  disabled={isDone}
                  onClick={() => handleRightClick(it)}
                  className="flex-1 p-3.5 text-left font-bold text-sm cursor-pointer"
                >
                  {it.answer}
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglish(it.answer)}
                  className="mr-2 p-2 rounded-lg hover:bg-white text-slate-600 cursor-pointer shrink-0"
                  title="Nghe phát âm"
                  aria-label={`Nghe phát âm: ${it.answer}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {done && (
        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
          <span className="text-sm font-bold text-emerald-800">Đúng. Bạn đã ghép đúng trọn bộ lượt này.</span>
          <button
            onClick={() => { setMatchedIds([]); setSelLeft(null); setRound(r => r + 1); }}
            className="bg-[#1B263B] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1.5"
          >
            Lượt mới <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- COMPONENT CHÍNH: GAME 5 DANH PHÁP HÓA HỌC (LỚP 7 RIÊNG) ---------- */
export default function NomenclatureGame(props) {
  const isGrade7Only =
    String(props.gradeFilter) === '7' ||
    (Array.isArray(props.items) && props.items.length > 0 && props.items.every((it) => it.grade === 7));
  if (isGrade7Only) {
    return <Grade7NomenclaturePanel {...props} LearnRulesPanelComponent={LearnRulesPanel} />;
  }
  return <NomenclatureGameInner {...props} />;
}

function NomenclatureGameInner({
  items, onScore, soundEnabled, teacherMode, isTeacher = false, globalStreak, onResetFilter, onBackHome, onGradeChange, gradeFilter = 'all', lockedGrade = null, allowedGrades = [7, 8, 9, 10, 11, 12], onTheoryViewChange,
}) {
  const availableGroups = useMemo(() => {
    const topicSet = new Set(items.map(i => i.topicId));
    return NOMENCLATURE_GROUPS
      .map(g => ({
        ...g,
        topics: g.topics
          .filter(t => topicSet.has(t.id))
          .sort((a, b) => getLessonOrder(a.id) - getLessonOrder(b.id)),
      }))
      .filter(g => g.topics.length > 0);
  }, [items]);

  const allTopicIds = useMemo(() => availableGroups.flatMap(g => g.topics.map(t => t.id)), [availableGroups]);

  const defaultLessonForGrade = useMemo(() => {
    const gNum = Number(gradeFilter);
    if (gNum >= 7 && gNum <= 10) return `les_${gNum}`;
    const match = NOMENCLATURE_LESSONS.find(l => l.grade === gNum);
    if (match) return match.id;
    const firstAllowed = allowedGrades[0];
    if (firstAllowed >= 7 && firstAllowed <= 10) return `les_${firstAllowed}`;
    return NOMENCLATURE_LESSONS[0].id;
  }, [gradeFilter, allowedGrades]);

  const isStudentView = useIsStudentView();
  const studentTheoryState = useStudentTheoryState();
  const [showSetup, setShowSetup] = useState(() => !isStudentView);
  const isGrade12Selected = String(gradeFilter) === '12' || String(lockedGrade) === '12';
  const [setupTab, setSetupTab] = useState(() => (isGrade12Selected ? 'rules12' : 'learn'));
  const mountDanhPhap12Fn = useMemo(() => (el) => ganLyThuyet(el, DANH_PHAP_12), []);

  useEffect(() => {
    if (isGrade12Selected) {
      setSetupTab((prev) => (prev === 'quiz' ? prev : 'rules12'));
    } else {
      setSetupTab((prev) => (prev === 'rules12' ? 'learn' : prev));
    }
  }, [isGrade12Selected]);
  const [theoryFullscreen, setTheoryFullscreen] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState(defaultLessonForGrade);
  const [selectedModes, setSelectedModes] = useState(['chips', 'type', 'draw', 'match']);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [zoomData, setZoomData] = useState(null);
  const [quizZoom, setQuizZoom] = useState(100);

  const modeDropdownRef = useRef(null);
  const topicDropdownRef = useRef(null);

  const teacherSession = useTeacherSessionInfo();
  const nomRoomCode = teacherSession?.roomCode || 'local';
  const [idx, setIdx] = useState(0);
  const [activeMode, setActiveMode] = useState(() => {
    const savedMode = loadBaiLam(nomRoomCode, 'nomenclature_meta').byId?.mode?.activeMode;
    return PLAY_MODES.some((m) => m.id === savedMode) ? savedMode : 'chips';
  });
  const [selectedChipIndices, setSelectedChipIndices] = useState([]);
  const [typed, setTyped] = useState('');
  const [showSol, setShowSol] = useState(false);
  const [res, setRes] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const [scoredMatchIds, setScoredMatchIds] = useState(() => new Set());

  useEffect(() => {
    saveQuestionState(nomRoomCode, 'nomenclature_meta', 'mode', { activeMode });
  }, [nomRoomCode, activeMode]);

  const timer = useGameTimer(600);
  const { setRunning: setTimerRunning } = timer;

  useEffect(() => {
    setTimerRunning(!showSetup && !zoomData);
  }, [showSetup, zoomData, setTimerRunning]);

  useEffect(() => {
    const isLearnView = Boolean(showSetup && (setupTab === 'learn' || setupTab === 'rules12'));
    onTheoryViewChange?.(isLearnView);
    return () => onTheoryViewChange?.(false);
  }, [showSetup, setupTab, onTheoryViewChange]);

  // Đóng dropdown lọc tự động khi click ra ngoài hoặc bấm Esc
  useEffect(() => {
    if (!openDropdown) return;
    const handleClickOutside = (e) => {
      const inMode = modeDropdownRef.current && modeDropdownRef.current.contains(e.target);
      const inTopic = topicDropdownRef.current && topicDropdownRef.current.contains(e.target);
      if (!inMode && !inTopic) setOpenDropdown(null);
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openDropdown]);

  const allTopicsKey = useMemo(() => allTopicIds.join(','), [allTopicIds]);
  const prevAllTopicsKeyRef = useRef(null);

  useEffect(() => {
    const isInitial = prevAllTopicsKeyRef.current === null;
    prevAllTopicsKeyRef.current = allTopicsKey;
    setSelectedTopics(prev => {
      const valid = prev.filter(id => allTopicIds.includes(id));
      return valid.length === 0 ? allTopicIds : valid;
    });
    if (!isInitial) {
      setIdx(0);
      setSelectedChipIndices([]);
      setTyped('');
      setShowSol(false);
      setRes(null);
    }
  }, [allTopicsKey]);

  const effectiveSelectedTopics = useMemo(() => {
    const valid = selectedTopics.filter(id => allTopicIds.includes(id));
    return valid.length > 0 ? valid : allTopicIds;
  }, [selectedTopics, allTopicIds]);

  const hasDrawableInSelection = useMemo(
    () => items.some(it => effectiveSelectedTopics.includes(it.topicId) && Boolean(it.drawSpec)),
    [items, effectiveSelectedTopics],
  );

  const visiblePlayModes = useMemo(
    () => PLAY_MODES.filter(m => m.id !== 'draw' || hasDrawableInSelection),
    [hasDrawableInSelection],
  );

  useEffect(() => {
    if (!hasDrawableInSelection && activeMode === 'draw') {
      setActiveMode('chips');
    }
  }, [hasDrawableInSelection, activeMode]);

  const prevDefaultLessonRef = useRef(null);
  useEffect(() => {
    const isInitial = prevDefaultLessonRef.current === null;
    prevDefaultLessonRef.current = defaultLessonForGrade;
    setActiveLessonId(defaultLessonForGrade);
    if (!isInitial) {
      setIdx(0);
      setSelectedChipIndices([]);
      setTyped('');
      setShowSol(false);
      setRes(null);
    }
  }, [defaultLessonForGrade]);

  const filteredPool = useMemo(() => {
    const base = sortItemsByCurriculum(items.filter(it => effectiveSelectedTopics.includes(it.topicId)));
    if (activeMode === 'draw') {
      return base.filter(it => Boolean(it.drawSpec));
    }
    return base;
  }, [items, effectiveSelectedTopics, activeMode]);

  const baiLam = useLuuBaiLam('nomenclature', filteredPool);

  useReportWorksheetItems(filteredPool);

  const safeIdx = filteredPool.length > 0 ? Math.min(idx, filteredPool.length - 1) : 0;
  const qForHydrate = filteredPool[safeIdx];
  const currentQId = qForHydrate?.id || '';
  const prevNomPoolKeyRef = useRef(null);
  const nomPoolKey = useMemo(() => filteredPool.map((it) => it.id).join('|'), [filteredPool]);

  useEffect(() => {
    const isInitial = prevNomPoolKeyRef.current === null;
    prevNomPoolKeyRef.current = nomPoolKey;
    if (isInitial && baiLam.savedInitialIndex > 0) {
      setIdx(baiLam.savedInitialIndex);
    }
  }, [nomPoolKey]);

  const hydratedQIdRef = useRef('');
  useEffect(() => {
    if (!currentQId) return;
    baiLam.setLastPosition(currentQId, safeIdx);
    const saved = baiLam.getSaved(currentQId);
    if (saved) {
      setSelectedChipIndices(Array.isArray(saved.selectedChipIndices) ? saved.selectedChipIndices : []);
      setTyped(saved.typed ?? '');
      setShowSol(Boolean(saved.showSol));
      setRes(saved.res ?? null);
    } else {
      setSelectedChipIndices([]);
      setTyped('');
      setShowSol(false);
      setRes(null);
    }
    hydratedQIdRef.current = currentQId;
  }, [currentQId]);

  useEffect(() => {
    if (!currentQId || hydratedQIdRef.current !== currentQId) return;
    const hasDraft = selectedChipIndices.length > 0 || Boolean(typed) || showSol || Boolean(res);
    if (!hasDraft && !baiLam.getSaved(currentQId)) return;
    const result = res ? (res.ok ? 'dung' : 'sai') : null;
    baiLam.recordState(currentQId, {
      selectedChipIndices: [...selectedChipIndices],
      typed,
      showSol,
      res,
      result,
    });
  }, [currentQId, selectedChipIndices, typed, showSol, res]);

  if (items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const toggleMode = (id) => {
    setSelectedModes(prev => prev.includes(id) ? (prev.length > 1 ? prev.filter(x => x !== id) : prev) : [...prev, id]);
  };

  const toggleTopic = (id) => {
    setSelectedTopics(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleGradeGroup = (group) => {
    const ids = group.topics.map(t => t.id);
    const allChecked = ids.every(id => selectedTopics.includes(id));
    if (allChecked) {
      setSelectedTopics(prev => prev.filter(id => !ids.includes(id)));
    } else {
      setSelectedTopics(prev => Array.from(new Set([...prev, ...ids])));
    }
  };

  const startPlay = (overrideTopics = null) => {
    const chosenTopics = overrideTopics && overrideTopics.length > 0
      ? overrideTopics
      : (selectedTopics.length > 0 ? selectedTopics : allTopicIds);
    const chosenHasDrawable = items.some(it => chosenTopics.includes(it.topicId) && Boolean(it.drawSpec));
    const allowedModeIds = PLAY_MODES
      .filter(m => m.id !== 'draw' || chosenHasDrawable)
      .map(m => m.id);
    const validChosenModes = selectedModes.filter(id => allowedModeIds.includes(id));
    setSelectedTopics(chosenTopics);
    setActiveMode(validChosenModes[0] || 'chips');
    setIdx(0);
    setSelectedChipIndices([]);
    setTyped('');
    setShowSol(false);
    setRes(null);
    timer.reset();
    setOpenDropdown(null);
    setShowSetup(false);
    playSound('click', soundEnabled);
  };

  const openLearnForCurrentItem = (item) => {
    if (item && item.grade >= 7 && item.grade <= 10) {
      setActiveLessonId(`les_${item.grade}`);
    } else {
      const match = NOMENCLATURE_LESSONS.find(l => l.topicIds.includes(item?.topicId));
      if (match) setActiveLessonId(match.id);
    }
    setSetupTab('learn');
    setShowSetup(true);
    playSound('click', soundEnabled);
  };

  const effectiveSelectedModes = selectedModes.filter(id => visiblePlayModes.some(m => m.id === id));
  const modeSummary = effectiveSelectedModes.length === visiblePlayModes.length || effectiveSelectedModes.length === 0
    ? 'Tất cả'
    : visiblePlayModes.filter(m => effectiveSelectedModes.includes(m.id)).map(m => m.label).join(', ');
  const topicSummary = selectedTopics.length === allTopicIds.length
    ? 'Tất cả'
    : `Đã chọn ${selectedTopics.length}/${allTopicIds.length} phần`;

  const q = filteredPool[safeIdx];
  const dpChat = q ? DANH_PHAP_BY_ID[q.id] : null;
  const isInorganicQuestion = Boolean(q && q.renderType === 'formula' && !dpChat?.hinh);
  const hasNewOrganicSvg = Boolean(dpChat?.hinh);
  const isExtensionItem = Boolean(q && (q.isExtension || DANH_PHAP_MO_RONG_SET.has(q.id)));

  const availableChips = useMemo(
    () => (q ? getShuffledChipsForItem(q, safeIdx) : []),
    [q, safeIdx],
  );

  const guess = activeMode === 'chips'
    ? selectedChipIndices.map(i => availableChips[i] ?? '').join('')
    : typed;

  const jump = (i) => {
    const clamped = Math.max(0, Math.min(Number(i) || 0, Math.max(0, filteredPool.length - 1)));
    setIdx(clamped);
  };

  const handleRetry = () => {
    if (q?.id) baiLam.clearState(q.id);
    setSelectedChipIndices([]);
    setTyped('');
    setRes(null);
    setShowSol(false);
    playSound('click', soundEnabled);
  };

  const handleCheck = () => {
    if (!q) return;
    const laGiaoVien = !isStudentView;
    const normGuess = normalizeName(guess);
    const validList = [q.answer, ...(q.altAnswers || [])].map(normalizeName);
    if (validList.includes(normGuess)) {
      playSound('correct', soundEnabled);
      const alreadyScored = scoredIds.has(q.id);
      if (!alreadyScored) {
        setScoredIds(prev => new Set(prev).add(q.id));
        if (FEATURES.scoring) {
          setLocalScore(s => s + 20);
        }
      }
      onScore(alreadyScored ? 0 : 20, true, { id: q.id, topic: q.title, title: q.title });
      const nextRes = {
        ok: true,
        msg: alreadyScored
          ? `Chính xác. Tên chuẩn: "${q.answer}".${formatAlreadyScoredNote()}`
          : `Chính xác. Tên chuẩn: "${q.answer}".${formatPointsSuffix(20)}`,
      };
      setRes(nextRes);
      setShowSol(true);
      baiLam.recordState(q.id, {
        selectedChipIndices: [...selectedChipIndices],
        typed,
        res: nextRes,
        showSol: true,
        result: 'dung',
      });
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false, {
        id: q.id,
        topic: q.title,
        title: q.title,
        answerSignature: `nom:${activeMode}:${normGuess}`,
      });
      const matchedMisconception = (q.misconceptions || []).find(
        (m) => normalizeName(m.pattern) === normGuess
      );
      const safeMatchedFeedback =
        matchedMisconception &&
        (laGiaoVien || coTheHienBayHayNham(matchedMisconception.feedback, q, { laGiaoVien }))
          ? matchedMisconception.feedback
          : null;
      const nextRes = {
        ok: false,
        msg: safeMatchedFeedback
          ? safeMatchedFeedback
          : laGiaoVien
            ? `Chưa đúng (bạn nhập: "${guess || '...'}"). Hãy kiểm tra lại.`
            : 'Chưa đúng, em sửa rồi nộp lại nhé',
      };
      setRes(nextRes);
      const nextShowSol = Boolean(laGiaoVien && showSol);
      if (!laGiaoVien) {
        setShowSol(false);
      }
      baiLam.recordState(q.id, {
        selectedChipIndices: [...selectedChipIndices],
        typed,
        res: nextRes,
        showSol: nextShowSol,
        result: 'sai',
      });
    }
  };
  const laGiaoVien = !isStudentView;
  const canViewAnswer = duocXemDapAn({ laGiaoVien, daDung: Boolean(res?.ok) });

  const studentTheory = renderStudentTheoryDrawer({
    state: studentTheoryState,
    soundEnabled,
    tabs: [
      {
        id: 'learn',
        label: 'Quy tắc đặt tên',
        render: ({ close }) => (
          <LearnRulesPanel
            activeLessonId={activeLessonId}
            onSelectLesson={setActiveLessonId}
            allTopicIds={allTopicIds}
            items={items}
            soundEnabled={soundEnabled}
            allowedGrades={lockedGrade !== null ? [Number(lockedGrade)] : allowedGrades}
            onResetFilter={onResetFilter}
            onZoomItem={(d) => { setZoomData(d); playSound('click', soundEnabled); }}
            onPracticeLesson={() => close()}
            onCustomizeLesson={() => close()}
          />
        ),
      },
    ],
  });

  const studentNomLine = filteredPool.length > 0 && q
    ? `Câu ${safeIdx + 1}/${filteredPool.length} · ${formatShortChapterLabel(getChapterLabel(q.grade, q.chapterId)) || 'Danh pháp'}`
    : 'Danh pháp hóa học';

  return (
    <div className="space-y-4">
      <QuickCustomQuestionBar
        gameId="nomenclature"
        gameTitle="Danh pháp hóa học"
        teacherMode={teacherMode}
        isTeacher={isTeacher}
        onScore={onScore}
        soundEnabled={soundEnabled}
      />

      {showSetup ? (
        <div className="max-w-4xl mx-auto bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-lg space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1B263B]">Danh pháp hóa học</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Học cách gọi tên theo từng lớp, nghe phát âm, rồi luyện tập.
              </p>
            </div>
            {onBackHome && (
              <button onClick={onBackHome} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3.5 py-2 rounded-xl cursor-pointer">
                Quay lại Hub
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1.5 rounded-2xl">
            <div className={`grid ${isGrade12Selected ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2'} gap-2 flex-1 min-w-[260px]`}>
              {isGrade12Selected && (
                <button
                  type="button"
                  data-testid="nom-tab-rules-12"
                  onClick={() => { setSetupTab('rules12'); setOpenDropdown(null); playSound('click', soundEnabled); }}
                  className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                    setupTab === 'rules12' ? 'bg-white text-[#1B263B] shadow-xs' : 'text-slate-600 hover:text-[#1B263B]'
                  }`}
                >
                  <BookOpen className="w-4 h-4 text-[#C93C1B]" /> Quy tắc gọi tên
                </button>
              )}
              <button
                type="button"
                onClick={() => { setSetupTab('learn'); setOpenDropdown(null); playSound('click', soundEnabled); }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                  setupTab === 'learn' ? 'bg-white text-[#1B263B] shadow-xs' : 'text-slate-600 hover:text-[#1B263B]'
                }`}
              >
                <BookOpen className="w-4 h-4 text-[#C93C1B]" /> {isGrade12Selected ? 'Thẻ chất lớp 12' : '1. Học quy tắc đặt tên'}
              </button>
              <button
                type="button"
                onClick={() => { setSetupTab('quiz'); setTheoryFullscreen(false); setOpenDropdown(null); playSound('click', soundEnabled); }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                  setupTab === 'quiz' ? 'bg-white text-[#1B263B] shadow-xs' : 'text-slate-600 hover:text-[#1B263B]'
                }`}
              >
                <GraduationCap className="w-4 h-4 text-[#C93C1B]" /> {isGrade12Selected ? `Lọc & Vào thi (${items.length} chất)` : `2. Lọc & Vào thi (${items.length} chất)`}
              </button>
            </div>
            {(setupTab === 'learn' || setupTab === 'rules12') && (
              <NutToanManHinh
                onClick={() => setTheoryFullscreen(true)}
                tone="light"
                teacherMode={teacherMode}
                isTeacher={isTeacher}
                testId="nom-fullscreen-btn"
              />
            )}
          </div>

          {setupTab === 'rules12' && isGrade12Selected ? (
            <KhungToanManHinh
              isOpen={theoryFullscreen}
              onOpenChange={setTheoryFullscreen}
              title="Danh pháp lớp 12 · Quy tắc gọi tên"
              testId="nom-fullscreen-frame"
            >
              <DomMountHost
                mountKey="nom-rules-12"
                mountFn={mountDanhPhap12Fn}
                testId="nom-grade12-rules-host"
              />
            </KhungToanManHinh>
          ) : setupTab === 'learn' ? (
            <KhungToanManHinh
              isOpen={theoryFullscreen}
              onOpenChange={setTheoryFullscreen}
              title="Danh pháp hóa học · Học quy tắc đặt tên"
              testId="nom-fullscreen-frame"
            >
              <LearnRulesPanel
                activeLessonId={activeLessonId}
                onSelectLesson={setActiveLessonId}
                allTopicIds={allTopicIds}
                items={items}
                soundEnabled={soundEnabled}
                allowedGrades={lockedGrade !== null ? [Number(lockedGrade)] : allowedGrades}
                onResetFilter={onResetFilter}
                onGradeChange={onGradeChange}
                onZoomItem={(d) => { setZoomData(d); playSound('click', soundEnabled); }}
                onPracticeLesson={(topicIds) => {
                  setTheoryFullscreen(false);
                  startPlay(topicIds);
                }}
                onCustomizeLesson={(topicIds) => {
                  setTheoryFullscreen(false);
                  setSelectedTopics(topicIds);
                  setSetupTab('quiz');
                  playSound('click', soundEnabled);
                }}
              />
            </KhungToanManHinh>
          ) : (
            <div className="space-y-5 max-w-xl">
              <div ref={modeDropdownRef} className="space-y-1.5 relative">
                <label className="text-xs font-extrabold text-[#1B263B]">Kiểu chơi <span className="font-normal text-slate-500">(chọn được nhiều)</span></label>
                <button
                  type="button"
                  onClick={() => setOpenDropdown(o => o === 'modes' ? null : 'modes')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-left text-sm font-semibold text-slate-800 flex items-center justify-between cursor-pointer hover:border-[#1B263B]"
                >
                  <span className="truncate">{modeSummary}</span>
                  <span className="text-slate-400 text-xs">{openDropdown === 'modes' ? '▲' : '▼'}</span>
                </button>

                {openDropdown === 'modes' && (
                  <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-2xl shadow-xl p-2 space-y-1">
                    {visiblePlayModes.map(m => (
                      <label key={m.id} className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 cursor-pointer text-sm font-semibold text-slate-800">
                        <input type="checkbox" checked={selectedModes.includes(m.id)} onChange={() => toggleMode(m.id)} className="w-4 h-4 accent-blue-600 rounded" />
                        <span>{m.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div ref={topicDropdownRef} className="space-y-1.5 relative">
                <label className="text-xs font-extrabold text-[#1B263B]">Phần <span className="font-normal text-slate-500">(chọn được nhiều)</span></label>
                <button
                  type="button"
                  onClick={() => setOpenDropdown(o => o === 'topics' ? null : 'topics')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-left text-sm font-semibold text-slate-800 flex items-center justify-between cursor-pointer hover:border-[#1B263B]"
                >
                  <span className="truncate">{topicSummary}</span>
                  <span className="text-slate-400 text-xs">{openDropdown === 'topics' ? '▲' : '▼'}</span>
                </button>

                {openDropdown === 'topics' && (
                  <div className="absolute z-30 mt-1 w-full max-h-72 overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-xl p-3 space-y-3">
                    {availableGroups.map(group => {
                      const groupIds = group.topics.map(t => t.id);
                      const allChecked = groupIds.every(id => selectedTopics.includes(id));
                      return (
                        <div key={group.grade} className="space-y-1">
                          <label className="flex items-center gap-2.5 px-2 py-1 rounded-lg hover:bg-slate-50 cursor-pointer text-sm font-extrabold text-[#1B263B]">
                            <input type="checkbox" checked={allChecked} onChange={() => toggleGradeGroup(group)} className="w-4 h-4 accent-blue-600 rounded" />
                            <span>{group.label}</span>
                          </label>
                          <div className="pl-6 space-y-1">
                            {group.topics.map(t => (
                              <label key={t.id} className="flex items-center gap-2.5 px-2 py-1 rounded-lg hover:bg-slate-50 cursor-pointer text-sm text-slate-700">
                                <input type="checkbox" checked={selectedTopics.includes(t.id)} onChange={() => toggleTopic(t.id)} className="w-4 h-4 accent-blue-600 rounded" />
                                <span>{t.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <li><b>Ghép thẻ:</b> bấm chọn các mảnh theo đúng thứ tự (có mảnh thừa gây nhiễu).</li>
                <li><b>Gõ tên:</b> gõ tiếng Anh, chấp nhận cả tên thay thế IUPAC lẫn tên thường SGK.</li>
                <li><b>Ghép cặp:</b> nối công thức với tên đúng{FEATURES.scoring ? ' (+10 điểm/cặp)' : ''}.</li>
                {hasDrawableInSelection && (
                  <li><b>Vẽ công thức cấu tạo:</b> đọc tên, vẽ công thức khung tự động điền H.</li>
                )}
              </ul>

              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={() => startPlay()}
                  disabled={selectedTopics.length === 0}
                  className="bg-[#C93C1B] hover:bg-[#AE3215] disabled:opacity-40 text-white font-extrabold px-6 py-2.5 rounded-xl cursor-pointer shadow-xs"
                >
                  Bắt đầu ({items.filter(it => selectedTopics.includes(it.topicId)).length} chất)
                </button>
                <button
                  type="button"
                  onClick={() => setSetupTab('learn')}
                  className="bg-white hover:bg-slate-50 text-slate-700 font-bold px-4 py-2.5 rounded-xl border border-slate-300 cursor-pointer"
                >
                  Xem lại quy tắc
                </button>
              </div>
            </div>
          )}
        </div>
      ) : !q ? (
        <EmptyFilterState onReset={() => { setSetupTab('quiz'); setShowSetup(true); }} />
      ) : (
        <>
          <GameHUD
            studentLine={studentNomLine}
            studentTheoryButton={studentTheory?.button}
            label={`Lớp ${q.grade} • ${getChapterLabel(q.grade, q.chapterId)}`}
        title={activeMode === 'match' ? `Ghép cặp (${filteredPool.length} chất)` : `Chất #${safeIdx + 1} / ${filteredPool.length}`}
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          <div className="flex flex-wrap gap-1.5">
            {(visiblePlayModes.filter(m => selectedModes.includes(m.id)).length > 0
              ? visiblePlayModes.filter(m => selectedModes.includes(m.id))
              : visiblePlayModes
            ).map(m => (
              <button
                key={m.id}
                data-testid={`nom-mode-btn-${m.id}`}
                onClick={() => { setActiveMode(m.id); setSelectedChipIndices([]); setTyped(''); setRes(null); setShowSol(false); playSound('click', soundEnabled); }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${activeMode === m.id ? 'bg-[#C93C1B] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'}`}
              >
                {m.label}
              </button>
            ))}
            <button
              onClick={() => openLearnForCurrentItem(q)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-400 text-white cursor-pointer flex items-center gap-1"
              title="Mở bài học quy tắc của lớp này"
            >
              <BookOpen className="w-3.5 h-3.5" /> Quy tắc
            </button>
            <button
              onClick={() => { setSetupTab('quiz'); setShowSetup(true); }}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-400 text-[#1B263B] cursor-pointer flex items-center gap-1"
              title="Chọn lại Kiểu chơi & Phần"
            >
              <Filter className="w-3.5 h-3.5" /> Lọc
            </button>
          </div>
        }
      />

      <TeacherPanel
        enabled={teacherMode}
        items={filteredPool}
        currentIndex={safeIdx}
        onSelectIndex={jump}
        currentItem={q}
        studentAnswered={Boolean(res || showSol)}
        closedLabel={(Number(q?.grade) === 11 || Number(q?.grade) === 12) && !res && !showSol ? `Câu ${safeIdx + 1}` : null}
      />

      {isStudentView && (
        <div className="flex flex-wrap gap-1.5" data-testid="nom-student-mode-bar">
          {visiblePlayModes.map(m => (
            <button
              key={m.id}
              type="button"
              data-testid={`nom-mode-btn-${m.id}`}
              onClick={() => {
                setActiveMode(m.id);
                setSelectedChipIndices([]);
                setTyped('');
                setRes(null);
                setShowSol(false);
                playSound('click', soundEnabled);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[13px] font-bold border transition cursor-pointer ${
                activeMode === m.id
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-50'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      )}

      {isStudentView && studentTheory?.panel}

      {activeMode === 'match' ? (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <MatchBoard
            pool={filteredPool}
            soundEnabled={soundEnabled}
            onPairScore={(pts, ok, itemId) => {
              const matchedItem = itemId ? filteredPool.find(p => p.id === itemId) : null;
              const pairMeta = itemId ? { id: `match:${itemId}`, topic: matchedItem?.title || q.title, title: matchedItem?.title || q.title } : null;
              if (ok) {
                if (itemId && !scoredMatchIds.has(itemId)) {
                  setScoredMatchIds(prev => new Set(prev).add(itemId));
                  if (FEATURES.scoring) {
                    setLocalScore(s => s + pts);
                  }
                  onScore(pts, true, pairMeta);
                }
              } else {
                onScore(pts, false, pairMeta);
              }
            }}
          />
        </div>
      ) : activeMode === 'draw' ? (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
          {q.drawSpec ? (
            <MiniDrawBoard
              item={q}
              soundEnabled={soundEnabled}
              onResult={(ok, msg) => {
                const drawKey = `draw:${q.id}`;
                playSound(ok ? 'correct' : 'wrong', soundEnabled);
                if (ok) {
                  const alreadyScored = scoredIds.has(drawKey);
                  if (!alreadyScored) {
                    setScoredIds(prev => new Set(prev).add(drawKey));
                    if (FEATURES.scoring) {
                      setLocalScore(s => s + 25);
                    }
                    onScore(25, true, { id: drawKey, topic: q.title, title: q.title });
                  }
                  setShowSol(true);
                  setRes({
                    ok,
                    msg: alreadyScored
                      ? `${msg.replace(' (+25 điểm)', '')}${formatAlreadyScoredNote()}`
                      : `${msg.replace(' (+25 điểm)', '')}${formatPointsSuffix(25)}`,
                  });
                } else {
                  onScore(0, false, { id: drawKey, topic: q.title, title: q.title });
                  setRes({ ok, msg });
                }
              }}
            />
          ) : (
            <div className="text-sm text-slate-600 p-4 bg-slate-50 rounded-xl">
              Chất này (vô cơ / vòng thơm / Haworth) không dùng chế độ vẽ khung. Hãy bấm <b>Câu tiếp</b> hoặc chuyển sang chế độ <b>Ghép thẻ / Gõ tên</b>.
            </div>
          )}
          <div className="flex justify-end">
            <button onClick={() => jump((safeIdx + 1) % filteredPool.length)} className="bg-[#1B263B] text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
              Câu tiếp <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {res && <div className={`p-3.5 rounded-xl border text-sm font-semibold ${res.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>{res.msg}</div>}
          {res && !res.ok && q.misconception && (canViewAnswer || coTheHienBayHayNham(q.misconception, q, { laGiaoVien })) && (
            <div data-testid="nomenclature-misconception" className="p-3.5 rounded-xl bg-amber-50 border-2 border-amber-300 text-sm text-amber-950 flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <b className="text-amber-800">Bẫy hay sai:</b> {q.misconception}
              </div>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-2">
            {isExtensionItem && (
              <div className="flex items-center">
                <span
                  data-testid="nom-extension-badge"
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-bold bg-[#FFFBEB] text-[#92400E] border border-amber-200"
                >
                  Mở rộng
                </span>
              </div>
            )}

            {isInorganicQuestion ? (
              <div
                data-testid="nom-inorganic-formula"
                className="py-5 text-center text-[44px] leading-tight font-extrabold text-[#1B263B] break-words"
              >
                <ChemText text={q.formula} />
              </div>
            ) : (
              <>
                {/* Thanh thu phóng nhanh ngay trên khung CTCT lúc làm bài */}
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => { setQuizZoom(z => Math.max(75, z - 25)); playSound('click', soundEnabled); }}
                    disabled={quizZoom <= 75}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer"
                    title="Thu nhỏ CTCT"
                    aria-label="Thu nhỏ công thức cấu tạo"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { setQuizZoom(100); playSound('click', soundEnabled); }}
                    className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[13px] font-extrabold text-slate-700 tabular-nums cursor-pointer"
                    title="Đặt lại 100%"
                    aria-label="Đặt lại thu phóng công thức 100%"
                  >
                    {quizZoom}%
                  </button>
                  <button
                    type="button"
                    onClick={() => { setQuizZoom(z => Math.min(175, z + 25)); playSound('click', soundEnabled); }}
                    disabled={quizZoom >= 175}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer"
                    title="Phóng to CTCT"
                    aria-label="Phóng to công thức cấu tạo"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoomData(
                        hasNewOrganicSvg
                          ? {
                              svgHtml: hinhCauTao(dpChat.hinh),
                              formula: q.formula,
                              name: q.answer,
                              altName: q.altAnswers?.[0],
                              breakdown: dpChat.giai,
                              revealAnswer: Boolean(canViewAnswer && (res || showSol)),
                            }
                          : {
                              item: q,
                              name: q.answer,
                              altName: q.altAnswers?.[0],
                              breakdown: q.coreExplanation,
                              showSol: Boolean(canViewAnswer && showSol),
                              revealAnswer: Boolean(canViewAnswer && showSol),
                            },
                      );
                      playSound('click', soundEnabled);
                    }}
                    className="ml-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[13px] font-extrabold cursor-pointer flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Toàn màn hình
                  </button>
                </div>

                <div className="overflow-auto">
                  <div
                    style={{ width: `${quizZoom}%` }}
                    className="mx-auto transition-all duration-150 cursor-zoom-in"
                    onClick={() => {
                      setZoomData(
                        hasNewOrganicSvg
                          ? {
                              svgHtml: hinhCauTao(dpChat.hinh),
                              formula: q.formula,
                              name: q.answer,
                              altName: q.altAnswers?.[0],
                              breakdown: dpChat.giai,
                              revealAnswer: Boolean(canViewAnswer && (res || showSol)),
                            }
                          : {
                              item: q,
                              name: q.answer,
                              altName: q.altAnswers?.[0],
                              breakdown: q.coreExplanation,
                              showSol: Boolean(canViewAnswer && showSol),
                              revealAnswer: Boolean(canViewAnswer && showSol),
                            },
                      );
                      playSound('click', soundEnabled);
                    }}
                    title="Bấm để phóng to toàn màn hình"
                  >
                    {hasNewOrganicSvg ? (
                      <div
                        data-testid="nom-organic-svg"
                        className="dp-khung px-2 [&_svg_line]:!stroke-[#1B263B] [&_svg_text]:!fill-[#1B263B]"
                        dangerouslySetInnerHTML={{ __html: hinhCauTao(dpChat.hinh) }}
                      />
                    ) : (
                      <StructureView item={q} showSol={showSol} fullWidth={quizZoom > 100} />
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            {activeMode === 'chips' ? (
              <>
                <div
                  data-testid="nom-chip-tray"
                  className="min-h-[48px] bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-2 flex flex-wrap gap-1.5 items-center"
                >
                  {selectedChipIndices.length === 0 ? (
                    <span className="text-xs text-slate-400 px-2">Bấm thẻ bên dưới để ghép tên chuẩn...</span>
                  ) : selectedChipIndices.map((chipIdx, pos) => (
                    <button
                      key={`${chipIdx}_${pos}`}
                      type="button"
                      data-testid={`nom-picked-chip-${pos}`}
                      onClick={() => {
                        setSelectedChipIndices(p => p.filter((_, j) => j !== pos));
                        playSound('click', soundEnabled);
                      }}
                      className="bg-[#1B263B] hover:bg-red-600 text-white font-bold text-sm px-3 py-1.5 rounded-lg cursor-pointer"
                      title="Bấm để gỡ thẻ này ra"
                    >
                      {availableChips[chipIdx]}
                    </button>
                  ))}
                  {selectedChipIndices.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedChipIndices([])}
                      className="ml-auto text-xs text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                      title="Xóa hết"
                      aria-label="Xóa toàn bộ thẻ đã ghép"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div data-testid="nom-chip-bank" className="flex flex-wrap gap-2">
                  {availableChips.map((c, i) => {
                    const isUsed = selectedChipIndices.includes(i);
                    return (
                      <button
                        key={`${q.id}_chip_${i}`}
                        type="button"
                        disabled={isUsed}
                        data-testid={`nom-bank-chip-${i}`}
                        onClick={() => {
                          if (isUsed) return;
                          setSelectedChipIndices(p => [...p, i]);
                          playSound('click', soundEnabled);
                        }}
                        className={`font-bold text-sm px-3.5 py-2 rounded-xl border transition ${
                          isUsed
                            ? 'bg-slate-100 text-slate-400 border-slate-200 opacity-40 cursor-not-allowed'
                            : 'bg-slate-100 hover:bg-slate-200 text-[#1B263B] border-slate-200 cursor-pointer'
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <input
                type="text"
                data-testid="nom-type-input"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleCheck(); }}
                placeholder="Nhập tên hóa học bằng tiếng Anh..."
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#C93C1B] outline-none font-bold text-[#1B263B]"
              />
            )}

            <StudentStickyActionBar isStudentView={isStudentView} className="flex flex-wrap gap-2">
              <Button
                variant={res ? 'secondary' : 'primary'}
                size="md"
                data-testid="nomenclature-check-btn"
                onClick={handleCheck}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Kiểm tra
              </Button>
              {res && !res.ok && (
                <Button
                  variant="secondary"
                  size="md"
                  data-testid="nomenclature-retry-btn"
                  onClick={handleRetry}
                  leftIcon={<RotateCcw className="w-4 h-4" />}
                >
                  Làm lại
                </Button>
              )}
              {!isStudentView && (
                <Button variant="theory" size="md" onClick={() => setShowSol(s => !s)} leftIcon={<Eye className="w-4 h-4" />}>
                  {isInorganicQuestion ? 'Đáp án' : 'Đáp án & Đánh số'}
                </Button>
              )}
              {canViewAnswer && (res || showSol) && (
                <Button variant="secondary" size="md" onClick={() => speakEnglish(q.answer)} leftIcon={<Volume2 className="w-4 h-4" />} title="Nghe phát âm tiếng Anh">
                  Đọc tên
                </Button>
              )}
            </StudentStickyActionBar>

            <ThanhCau
              index={safeIdx}
              total={filteredPool.length}
              statuses={baiLam.statuses}
              onChangeIndex={jump}
              canRedo={Boolean(res)}
              onRedo={handleRetry}
              soundEnabled={soundEnabled}
            />

            {res && (
              <FeedbackBanner
                tone={res.ok ? 'ok' : 'bad'}
                testId="nomenclature-feedback"
                title={res.ok ? `✓ Đúng – ${res.msg}` : canViewAnswer ? `✗ Sai — ${res.msg}` : res.msg}
              />
            )}
            {res && !res.ok && q.misconception && (canViewAnswer || coTheHienBayHayNham(q.misconception, q, { laGiaoVien })) && (
              <HintBox testId="nomenclature-misconception" title="Bẫy hay sai">
                <ChemText text={q.misconception} />
              </HintBox>
            )}
            {canViewAnswer && (res || showSol) && (
              dpChat ? (
                <DanhPhapChatCard
                  chat={dpChat}
                  onZoomSvg={(d) => { setZoomData(d); playSound('click', soundEnabled); }}
                  soundEnabled={soundEnabled}
                  isMoRong={isExtensionItem}
                />
              ) : showSol ? (
                <HintBox title={`Đáp án: ${q.answer}`}>
                  {q.altAnswers?.length > 0 && <span className="text-[#92400E]"> (hoặc: {q.altAnswers.join(', ')})</span>}
                  {' — '}<ChemText text={q.coreExplanation} />
                </HintBox>
              ) : null
            )}
          </div>
        </>
      )}
        </>
      )}

      <StructureZoomModal data={zoomData} onClose={() => setZoomData(null)} soundEnabled={soundEnabled} />
    </div>
  );
}