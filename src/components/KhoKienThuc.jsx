import React, { useState, useEffect, useMemo, useRef } from 'react';
import ModalShell from './shared/ModalShell';
import { Button } from './shared/UiKit';
import { NutToanManHinh, ThanhToanManHinh, useToanManHinh } from './shared/KhungToanManHinh';
import {
  BookOpen,
  Search,
  X,
  ChevronDown,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Eye,
} from './Icons';
import { KHO_ALL_DAY_DU } from '../data/kho/nguonLyThuyet';
import YLyThuyet from '../data/kho/YLyThuyet';
import { taoMuc, timKiem } from '../data/kho/timKiem';
import { veThe, veDong } from '../data/kho/congThuc';
import { GAMES, ALL_TAB_GAME_IDS } from '../data';
import { getGameDisplayShort } from '../data/curriculum';
import { usePhamVi } from '../utils/worksheetContext';
import { duocXemPhamVi } from '../utils/phamVi';

// Gộp toàn bộ bài lớp 7 đến 12 đã qua themY(bai, lienKet) để ý mới có trong lý thuyết, tìm kiếm và số đếm
export const KHO_ALL_DATA = KHO_ALL_DAY_DU;

// Tạo mục tìm kiếm và thống kê đúng 1 lần duy nhất ở mức module
export const KHO_MUC = taoMuc(KHO_ALL_DATA);

export const KHO_COUNTS = {
  bai: KHO_ALL_DATA.length,
  congThuc: KHO_ALL_DATA.reduce((s, b) => s + (b.congThuc?.length || 0), 0),
  baiTap: KHO_ALL_DATA.reduce((s, b) => s + (b.baiTap?.length || 0), 0),
  bay: KHO_ALL_DATA.reduce((s, b) => s + (b.bay?.length || 0), 0),
};

const GRADE_OPTIONS = [
  { id: 0, label: 'Tất cả' },
  { id: 7, label: 'Lớp 7' },
  { id: 8, label: 'Lớp 8' },
  { id: 9, label: 'Lớp 9' },
  { id: 10, label: 'Lớp 10' },
  { id: 11, label: 'Lớp 11' },
  { id: 12, label: 'Lớp 12' },
];

const GAME_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]));
const PAGE_SIZE = 60;

function formatLessonHeading(b) {
  if (!b) return '';
  if (b.bai === 'Mở đầu') return `Mở đầu. ${b.ten}`;
  return `${b.bai}. ${b.ten}`;
}

function getFriendlyGameLabel(gameId, grade) {
  if (gameId === 'chat_du') return 'Chất hết, chất dư';
  const g = GAME_BY_ID[gameId];
  if (!g) return gameId;
  const short = getGameDisplayShort(g, 0, String(grade));
  return short || g.title;
}

/**
 * Hiển thị một dòng văn bản của Kho kiến thức qua veDong (chuyển $...$ và chỉ số dưới/trên).
 * CHỈ dùng cho dữ liệu tĩnh có sẵn trong mã nguồn (không dùng cho dữ liệu người dùng nhập).
 */
export function KhoLine({ text, className = '' }) {
  return (
    <span
      className={`ct-chu ${className}`}
      dangerouslySetInnerHTML={{ __html: veDong(String(text ?? '')) }}
    />
  );
}

/**
 * Một thẻ công thức dùng chuẩn veThe(c) và .ct-the từ congThuc.js / congThuc.css.
 */
export function KhoFormulaCard({ formula, lesson = null, onJumpLesson = null }) {
  return (
    <div className="ct-the flex flex-col justify-between" data-testid="kho-formula-card">
      <div dangerouslySetInnerHTML={{ __html: veThe(formula) }} />
      {lesson && onJumpLesson && (
        <div className="pt-2.5 mt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onJumpLesson(lesson)}
            className="min-h-[36px] text-[13px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
          >
            Lớp {lesson.lop} · {lesson.bai} →
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Một thẻ bài tập điển hình với nút "Xem lời giải" / "Ẩn lời giải".
 */
function KhoExerciseCard({
  exercise,
  solKey,
  shown,
  onToggle,
  lesson = null,
  onJumpLesson = null,
  btnTestId = null,
  bodyTestId = null,
}) {
  return (
    <div
      data-testid="kho-exercise-card"
      className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 space-y-2.5 shadow-2xs"
    >
      <div className="text-[13px] font-extrabold uppercase tracking-wide text-[#1D4ED8]">
        <KhoLine text={exercise.dang} />
      </div>
      <div className="font-semibold text-[#1B263B] leading-relaxed break-words max-w-[75ch]">
        <KhoLine text={exercise.de} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          data-testid={btnTestId || undefined}
          onClick={() => onToggle(solKey)}
          className="min-h-[44px] px-3.5 py-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[14px] font-bold text-[#1B263B] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-4 h-4 shrink-0" />
          <span>{shown ? 'Ẩn lời giải' : 'Xem lời giải'}</span>
        </button>
        {lesson && onJumpLesson && (
          <button
            type="button"
            onClick={() => onJumpLesson(lesson)}
            className="min-h-[36px] text-[13px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
          >
            Lớp {lesson.lop} · {lesson.bai} →
          </button>
        )}
      </div>

      {shown && (
        <div
          data-testid={bodyTestId || undefined}
          className="space-y-2.5 pt-2 border-t border-slate-100"
        >
          {Array.isArray(exercise.giai) && exercise.giai.length > 0 && (
            <ol className="list-decimal pl-5 space-y-1.5 text-[#1B263B] leading-relaxed max-w-[75ch]">
              {exercise.giai.map((stepLine, sIdx) => (
                <li key={sIdx} className="break-words">
                  <KhoLine text={stepLine} />
                </li>
              ))}
            </ol>
          )}
          {exercise.dapSo && (
            <div className="rounded-xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2.5 text-[#1B263B] font-semibold leading-relaxed break-words">
              <strong className="text-[#1D4ED8]">Đáp số:</strong>{' '}
              <KhoLine text={exercise.dapSo} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Nội dung mở ra của 1 bài học — dùng CHUNG cho Kho kiến thức và tab Lý thuyết trong Trọng tâm (Lớp 7–10).
 * Thứ tự cố định có đánh số lại tự động khi vắng mục Công thức hoặc Luyện tập trực quan:
 *   1. Kiến thức
 *   2. Công thức (ẩn nếu không có)
 *   3. Bài tập điển hình
 *   4. Bẫy hay gặp
 *   5. Luyện tập trực quan (ẩn nếu không có) + nút phụ "Làm câu hỏi của bài"
 */
export function KhoLessonDetail({ lesson, openSolutions, onToggleSolution, onPractice }) {
  let sectionNo = 0;
  const nextNo = () => {
    sectionNo += 1;
    return sectionNo;
  };

  const hasKnowledge = Array.isArray(lesson.ghiNho) && lesson.ghiNho.length > 0;
  const hasFormulas = Array.isArray(lesson.congThuc) && lesson.congThuc.length > 0;
  const hasExercises = Array.isArray(lesson.baiTap) && lesson.baiTap.length > 0;
  const hasTraps = Array.isArray(lesson.bay) && lesson.bay.length > 0;
  const hasVisuals = Array.isArray(lesson.trucQuan) && lesson.trucQuan.length > 0;

  const numKnowledge = hasKnowledge ? nextNo() : 0;
  const numFormulas = hasFormulas ? nextNo() : 0;
  const numExercises = hasExercises ? nextNo() : 0;
  const numTraps = hasTraps ? nextNo() : 0;
  const numVisuals = hasVisuals ? nextNo() : 0;

  const resolveSubTab = (gId, desc = '') => {
    const d = String(desc || '').toLowerCase();
    if (gId === 'ir') {
      if (d.includes('hai phổ')) return 'sim_2';
      if (d.includes('peak') || d.includes('ms') || d.includes('ion phân tử')) return 'sim_1';
      return 'sim_0';
    }
    if (!ALL_TAB_GAME_IDS.includes(gId)) return '';
    if (gId === 'danh_phap_hc') {
      if (d.includes('đồng phân')) return 'sim_2';
      if (d.includes('bảng tên')) return 'sim_3';
      return 'sim_0';
    }
    if (gId === 'ctpt_tach') {
      if (d.includes('dụng cụ')) return 'sim_2';
      if (d.includes('tách chất')) return 'sim_1';
      return 'sim_0';
    }
    if (gId === 'ph_chuan_do') {
      if (d.includes('kmno')) return 'sim_2';
      if (d.includes('pha loãng')) return 'sim_1';
      return 'sim_0';
    }
    if (gId === 'alcohol_phenol') {
      if (d.includes('sơ đồ')) return 'sim_2';
      if (d.includes('nhiệt độ sôi')) return 'sim_1';
      return 'sim_0';
    }
    if (gId === 'carbonyl_acid') {
      if (d.includes('thuốc thử') || d.includes('mất nhãn')) return 'sim_2';
      if (d.includes('nhiệt độ sôi')) return 'sim_1';
      return 'sim_0';
    }
    if (gId === 'ester_lipid') {
      if (d.includes('chất béo')) return 'sim_2';
      if (d.includes('xà phòng')) return 'sim_3';
      if (d.includes('thuỷ phân') && !d.includes('ghép')) return 'sim_1';
      return 'sim_0';
    }
    if (gId === 'carbohydrate') {
      if (d.includes('thuốc thử') || d.includes('mất nhãn')) return 'sim_1';
      if (d.includes('nối') || d.includes('polysaccharide')) return 'sim_2';
      return 'sim_0';
    }
    if (gId === 'amine_protein') {
      if (d.includes('peptide')) return 'sim_1';
      if (d.includes('cấu trúc')) return 'sim_2';
      if (d.includes('biến tính')) return 'sim_3';
      if (d.includes('thuốc thử') || d.includes('mất nhãn')) return 'sim_4';
      return 'sim_0';
    }
    if (gId === 'polymer') {
      if (d.includes('lưu hoá')) return 'sim_1';
      if (d.includes('xếp')) return 'sim_2';
      return 'sim_0';
    }
    if (gId === 'pin_dien') {
      if (d.includes('dãy điện hoá') || d.includes('phản ứng')) return 'sim_1';
      return 'sim_0';
    }
    if (gId === 'dien_phan') {
      if (d.includes('thứ tự')) return 'sim_1';
      if (d.includes('nhôm') || d.includes('mạ')) return 'sim_2';
      return 'sim_0';
    }
    if (gId === 'kim_loai') {
      if (d.includes('nhúng') || d.includes('muối')) return 'sim_1';
      if (d.includes('tách')) return 'sim_2';
      if (d.includes('ăn mòn') || d.includes('mòn')) return 'sim_3';
      return 'sim_0';
    }
    if (gId === 'nhom_ia_iia') {
      if (d.includes('nước cứng')) return 'sim_2';
      if (d.includes('nước vôi') || d.includes('co₂')) return 'sim_3';
      if (d.includes('solvay')) return 'sim_4';
      if (d.includes('mất nhãn')) return 'sim_5';
      if (d.includes('nước')) return 'sim_1';
      return 'sim_0';
    }
    if (gId === 'phuc_chat') {
      if (d.includes('đổi phối tử')) return 'sim_1';
      if (d.includes('3d') || d.includes('electron')) return 'sim_2';
      if (d.includes('chuẩn độ')) return 'sim_3';
      if (d.includes('mất nhãn')) return 'sim_4';
      return 'sim_0';
    }
    return 'sim_0';
  };

  const triggerGame = (gId, desc = '') => {
    if (!onPractice) return;
    if (gId === 'chat_du') {
      onPractice({
        grade: lesson.lop,
        gameId: 'mole',
        mode: 'chat_du',
        lessonId: lesson.id,
        bai: lesson.bai,
        chuong: lesson.chuong,
      });
      return;
    }
    onPractice({
      grade: lesson.lop,
      gameId: gId,
      subTab: resolveSubTab(gId, desc),
      lessonId: lesson.id,
      bai: lesson.bai,
      chuong: lesson.chuong,
    });
  };

  return (
    <div
      data-testid={`kho-lesson-content-${lesson.id}`}
      className="px-3.5 sm:px-4 pb-4 pt-3 border-t border-slate-100 space-y-5 bg-[#F8FAFC]/70"
    >
      {/* 1. Kiến thức */}
      {hasKnowledge && (
        <section className="space-y-2" data-testid={`kho-sec-knowledge-${lesson.id}`}>
          <h4 className="text-[15px] font-extrabold text-[#1D4ED8] flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>{numKnowledge}. Kiến thức</span>
          </h4>
          <YLyThuyet
            key={lesson.id}
            bai={lesson}
            onChoi={
              onPractice
                ? (gId) => {
                    const found = (lesson.trucQuan || []).find(([id]) => id === gId);
                    triggerGame(gId, found ? found[1] : '');
                  }
                : null
            }
          />
        </section>
      )}

      {/* 2. Công thức */}
      {hasFormulas && (
        <section className="space-y-2.5" data-testid={`kho-sec-formulas-${lesson.id}`}>
          <h4 className="text-[15px] font-extrabold text-[#1B263B] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#C93C1B] shrink-0" />
            <span>{numFormulas}. Công thức</span>
          </h4>
          <div className="ct-luoi">
            {lesson.congThuc.map((c, i) => (
              <KhoFormulaCard key={i} formula={c} />
            ))}
          </div>
        </section>
      )}

      {/* 3. Bài tập điển hình */}
      {hasExercises && (
        <section className="space-y-2.5" data-testid={`kho-sec-exercises-${lesson.id}`}>
          <h4 className="text-[15px] font-extrabold text-[#1B263B]">
            {numExercises}. Bài tập điển hình
          </h4>
          <div className="space-y-2.5">
            {lesson.baiTap.map((ex, i) => {
              const solKey = `${lesson.id}_bt_${i}`;
              return (
                <KhoExerciseCard
                  key={i}
                  exercise={ex}
                  solKey={solKey}
                  shown={openSolutions.has(solKey)}
                  onToggle={onToggleSolution}
                  btnTestId={`kho-sol-btn-${lesson.id}-${i}`}
                  bodyTestId={`kho-sol-body-${lesson.id}-${i}`}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Bẫy hay gặp */}
      {hasTraps && (
        <section className="space-y-2" data-testid={`kho-sec-traps-${lesson.id}`}>
          <h4 className="text-[15px] font-extrabold text-[#92400E] flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{numTraps}. Bẫy hay gặp</span>
          </h4>
          <div className="space-y-2">
            {lesson.bay.map((trap, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <div className="px-3.5 py-2 bg-[#FEF2F2] text-[#B91C1C] flex items-start gap-2">
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="break-words">
                    <strong>Sai:</strong> <KhoLine text={trap[0]} />
                  </span>
                </div>
                <div className="px-3.5 py-2 bg-[#ECFDF5] text-[#047857] flex items-start gap-2 border-t border-slate-100">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="break-words">
                    <strong>Đúng:</strong> <KhoLine text={trap[1]} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Luyện tập trực quan */}
      {hasVisuals && (
        <section className="space-y-2" data-testid={`kho-sec-visuals-${lesson.id}`}>
          <h4 className="text-[15px] font-extrabold text-[#1B263B]">
            {numVisuals}. Luyện tập trực quan
          </h4>
          <div className="space-y-2">
            {lesson.trucQuan.map(([gId, desc], i) => (
              <div
                key={`${gId}_${i}`}
                className="bg-white rounded-xl border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="text-[14.5px] text-[#1B263B] font-medium leading-snug break-words">
                  <KhoLine text={desc} />
                </div>
                {onPractice && (
                  <Button
                    variant="primary"
                    size="md"
                    data-testid={`kho-visual-btn-${lesson.id}-${gId}`}
                    onClick={() => triggerGame(gId, desc)}
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                    className="shrink-0 whitespace-nowrap"
                  >
                    {getFriendlyGameLabel(gId, lesson.lop)}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Nút phụ cuối bài: Làm câu hỏi của bài (mở Trọng tâm lọc đúng bài) */}
      {onPractice && (
        <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="md"
            data-testid={`kho-practice-drill-btn-${lesson.id}`}
            onClick={() => triggerGame('drill')}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Làm câu hỏi của bài
          </Button>
        </div>
      )}
    </div>
  );
}

function KhoBody({
  initialGrade = 0,
  lockGrade = false,
  onPractice = null,
  presentationMode = false,
  autoFocusSearch = true,
  navControlRef = null,
  onNavMetaChange = null,
  scrollContainerRef = null,
}) {
  const phamVi = usePhamVi();
  const normalizedInitial = !phamVi.allAllowed
    ? phamVi.gradeNum
    : [7, 8, 9, 10, 11, 12].includes(Number(initialGrade))
      ? Number(initialGrade)
      : 0;
  const scopedMuc = useMemo(() => {
    if (phamVi.allAllowed) return KHO_MUC;
    const allowedLessons = KHO_ALL_DATA.filter((b) =>
      duocXemPhamVi(phamVi, { grade: b.lop, chuong: b.chuong }),
    );
    return taoMuc(allowedLessons);
  }, [phamVi]);
  const visibleGradeOptions = useMemo(() => {
    if (phamVi.allAllowed) return GRADE_OPTIONS;
    return GRADE_OPTIONS.filter((opt) => opt.id !== 0 && duocXemPhamVi(phamVi, { grade: opt.id }));
  }, [phamVi]);
  const [grade, setGrade] = useState(normalizedInitial);
  const [rawQuery, setRawQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeTab, setActiveTab] = useState('bai'); // 'bai' | 'congThuc' | 'baiTap' | 'bay'
  const [expandedLessonIds, setExpandedLessonIds] = useState(() => new Set());
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [openSolutions, setOpenSolutions] = useState(() => new Set());
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const searchInputRef = useRef(null);
  const lessonNodeRefs = useRef({});

  useEffect(() => {
    setGrade(normalizedInitial);
  }, [normalizedInitial]);

  // Tự focus ô tìm kiếm trên máy tính (>= 768px)
  useEffect(() => {
    if (!autoFocusSearch) return undefined;
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      const id = setTimeout(() => {
        searchInputRef.current?.focus?.();
      }, 40);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [autoFocusSearch]);

  // Chờ 100 ms khi gõ
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(rawQuery);
      setVisibleLimit(PAGE_SIZE);
    }, 100);
    return () => clearTimeout(t);
  }, [rawQuery]);

  const effectiveGrade = !phamVi.allAllowed
    ? phamVi.gradeNum
    : lockGrade && normalizedInitial
      ? normalizedInitial
      : grade;
  const isSearching = debouncedQuery.trim().length > 0;

  const searchResults = useMemo(() => {
    const raw = timKiem(scopedMuc, debouncedQuery, effectiveGrade);
    const bai = [];
    const congThuc = [];
    const baiTap = [];
    const bay = [];
    for (const r of raw) {
      if (r.loai === 'bai') bai.push(r);
      else if (r.loai === 'congThuc') congThuc.push(r);
      else if (r.loai === 'baiTap') baiTap.push(r);
      else if (r.loai === 'bay') bay.push(r);
    }
    return { bai, congThuc, baiTap, bay, total: raw.length };
  }, [scopedMuc, debouncedQuery, effectiveGrade]);

  // Khi đang tìm kiếm, nếu tab hiện tại 0 kết quả thì tự chuyển sang tab đầu tiên có kết quả
  useEffect(() => {
    if (!isSearching) return;
    const counts = {
      bai: searchResults.bai.length,
      congThuc: searchResults.congThuc.length,
      baiTap: searchResults.baiTap.length,
      bay: searchResults.bay.length,
    };
    if (counts[activeTab] === 0 && searchResults.total > 0) {
      if (counts.bai > 0) setActiveTab('bai');
      else if (counts.congThuc > 0) setActiveTab('congThuc');
      else if (counts.baiTap > 0) setActiveTab('baiTap');
      else if (counts.bay > 0) setActiveTab('bay');
    }
  }, [isSearching, searchResults, activeTab]);

  const toggleLesson = (id) => {
    setExpandedLessonIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        setActiveLessonId((cur) => (cur === id ? ([...next][next.size - 1] || null) : cur));
      } else {
        next.add(id);
        setActiveLessonId(id);
      }
      return next;
    });
  };

  const toggleSolution = (key) => {
    setOpenSolutions((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const scrollLessonToTop = (lessonId) => {
    setTimeout(() => {
      const node = lessonNodeRefs.current[lessonId];
      const scroller = scrollContainerRef?.current;
      if (node && scroller && typeof scroller.scrollTo === 'function') {
        const nodeRect = node.getBoundingClientRect();
        const scrollerRect = scroller.getBoundingClientRect();
        const nextTop = Math.max(0, scroller.scrollTop + (nodeRect.top - scrollerRect.top) - 12);
        scroller.scrollTo({ top: nextTop, behavior: 'auto' });
      } else {
        node?.scrollIntoView?.({ behavior: 'auto', block: 'start' });
      }
    }, 30);
  };

  const jumpToLesson = (lessonObj) => {
    if (!lessonObj) return;
    if (!lockGrade && effectiveGrade !== 0 && effectiveGrade !== lessonObj.lop) {
      setGrade(lessonObj.lop);
    }
    setActiveTab('bai');
    setRawQuery('');
    setDebouncedQuery('');
    setExpandedLessonIds((prev) => {
      const next = new Set(prev);
      next.add(lessonObj.id);
      return next;
    });
    setActiveLessonId(lessonObj.id);
    setTimeout(() => {
      lessonNodeRefs.current[lessonObj.id]?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const lessonList = useMemo(() => searchResults.bai.map((entry) => entry.bai), [searchResults.bai]);
  const currentLessonIdx = useMemo(() => {
    if (activeLessonId) {
      const idx = lessonList.findIndex((b) => b.id === activeLessonId);
      if (idx >= 0) return idx;
    }
    const firstExpandedIdx = lessonList.findIndex((b) => expandedLessonIds.has(b.id));
    return firstExpandedIdx;
  }, [lessonList, activeLessonId, expandedLessonIds]);

  const openOnlyLessonAt = (targetIdx) => {
    const target = lessonList[targetIdx];
    if (!target) return;
    setActiveTab('bai');
    if (targetIdx >= visibleLimit) {
      setVisibleLimit(targetIdx + PAGE_SIZE);
    }
    setExpandedLessonIds(new Set([target.id]));
    setActiveLessonId(target.id);
    scrollLessonToTop(target.id);
  };

  if (navControlRef) {
    navControlRef.current = {
      goPrev: () => {
        if (currentLessonIdx > 0) openOnlyLessonAt(currentLessonIdx - 1);
      },
      goNext: () => {
        if (lessonList.length === 0) return;
        const nextIdx = currentLessonIdx < 0 ? 0 : Math.min(lessonList.length - 1, currentLessonIdx + 1);
        openOnlyLessonAt(nextIdx);
      },
    };
  }

  useEffect(() => {
    if (typeof onNavMetaChange !== 'function') return;
    const curLesson = currentLessonIdx >= 0 ? lessonList[currentLessonIdx] : null;
    const defaultTitle = lockGrade && normalizedInitial
      ? `Lý thuyết lớp ${normalizedInitial}`
      : 'Kho kiến thức Hóa học';
    onNavMetaChange({
      title: curLesson ? `Lớp ${curLesson.lop} · ${formatLessonHeading(curLesson)}` : defaultTitle,
      hasLessonNav: lessonList.length > 0,
      hasPrev: currentLessonIdx > 0,
      hasNext: lessonList.length > 0 && (currentLessonIdx < 0 || currentLessonIdx < lessonList.length - 1),
    });
  }, [currentLessonIdx, lessonList, lockGrade, normalizedInitial, onNavMetaChange]);

  const visibleBaiEntries = searchResults.bai.slice(0, visibleLimit);
  const groupedLessons = useMemo(() => {
    const groups = [];
    const map = new Map();
    for (const entry of visibleBaiEntries) {
      const b = entry.bai;
      const key = `${b.lop}__${b.chuong}`;
      if (!map.has(key)) {
        const grp = { key, lop: b.lop, chuong: b.chuong, items: [] };
        map.set(key, grp);
        groups.push(grp);
      }
      map.get(key).items.push(entry);
    }
    return groups;
  }, [visibleBaiEntries]);

  const visibleFormulas = searchResults.congThuc.slice(0, visibleLimit);
  const groupedFormulas = useMemo(() => {
    if (isSearching) return null;
    const groups = [];
    const map = new Map();
    for (const entry of visibleFormulas) {
      const b = entry.bai;
      if (!map.has(b.id)) {
        const grp = { bai: b, items: [] };
        map.set(b.id, grp);
        groups.push(grp);
      }
      map.get(b.id).items.push(entry);
    }
    return groups;
  }, [visibleFormulas, isSearching]);

  const visibleExercises = searchResults.baiTap.slice(0, visibleLimit);
  const visibleTraps = searchResults.bay.slice(0, visibleLimit);

  const activeListLength =
    activeTab === 'bai'
      ? searchResults.bai.length
      : activeTab === 'congThuc'
        ? searchResults.congThuc.length
        : activeTab === 'baiTap'
          ? searchResults.baiTap.length
          : searchResults.bay.length;

  const textScaleCls = presentationMode ? 'text-[17px] sm:text-[18px]' : 'text-[15px] sm:text-[16px]';

  return (
    <div className={`space-y-4 ${textScaleCls}`} data-testid="kho-kien-thuc-body">
      {/* 1. Ô tìm kiếm lớn */}
      <div className="relative flex items-center">
        <Search className="w-5 h-5 text-slate-400 absolute left-3.5 pointer-events-none" />
        <input
          ref={searchInputRef}
          type="text"
          value={rawQuery}
          onChange={(e) => setRawQuery(e.target.value)}
          data-testid="kho-search-input"
          placeholder="Tìm bài, công thức, bài tập, bẫy..."
          aria-label="Tìm kiếm trong Kho kiến thức"
          className="w-full min-h-[48px] pl-11 pr-11 py-2.5 rounded-2xl bg-white border-2 border-slate-300 focus:border-[#C93C1B] outline-none font-semibold text-[16px] text-[#1B263B] shadow-2xs"
        />
        {rawQuery && (
          <button
            type="button"
            data-testid="kho-search-clear"
            onClick={() => {
              setRawQuery('');
              setDebouncedQuery('');
              searchInputRef.current?.focus?.();
            }}
            aria-label="Xóa từ khóa tìm kiếm"
            className="absolute right-2 min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:text-[#1B263B] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 2. Hàng chọn lớp (Tất cả và Lớp 7 đến 12; ẩn hẳn nếu chỉ còn 1 khối trong phạm vi) */}
      {!lockGrade && visibleGradeOptions.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5" data-testid="kho-grade-filter">
          {visibleGradeOptions.map((opt) => {
            const active = effectiveGrade === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-testid={`kho-grade-${opt.id}`}
                onClick={() => {
                  setGrade(opt.id);
                  setVisibleLimit(PAGE_SIZE);
                }}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-[14px] font-bold border transition cursor-pointer ${
                  active
                    ? 'bg-[#1B263B] text-white border-[#1B263B]'
                    : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {/* 3. Bốn tab kèm số lượng: Bài học, Công thức, Bài tập, Bẫy hay gặp */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2" role="tablist">
        {[
          { id: 'bai', label: 'Bài học', count: searchResults.bai.length },
          { id: 'congThuc', label: 'Công thức', count: searchResults.congThuc.length },
          { id: 'baiTap', label: 'Bài tập', count: searchResults.baiTap.length },
          { id: 'bay', label: 'Bẫy hay gặp', count: searchResults.bay.length },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-testid={`kho-tab-${tab.id}`}
              onClick={() => {
                setActiveTab(tab.id);
                setVisibleLimit(PAGE_SIZE);
              }}
              className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-[14px] sm:text-[15px] font-bold border transition cursor-pointer inline-flex items-center gap-2 ${
                active
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-lg text-[13px] font-extrabold tabular-nums ${
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#475569]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Trạng thái không có kết quả */}
      {searchResults.total === 0 ? (
        <div
          data-testid="kho-empty-state"
          className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-[#475569] font-semibold"
        >
          Không tìm thấy. Thử từ ngắn hơn, ví dụ: nồng độ.
        </div>
      ) : (
        <>
          {/* TAB 1: BÀI HỌC */}
          {activeTab === 'bai' && (
            <div className="space-y-4" data-testid="kho-panel-bai">
              {groupedLessons.map((grp) => (
                <div key={grp.key} className="space-y-2">
                  <div className="text-[13px] font-extrabold uppercase tracking-wider text-[#475569] px-1">
                    Lớp {grp.lop} · {grp.chuong}
                  </div>
                  <div className="space-y-2">
                    {grp.items.map(({ bai: b }) => {
                      const isOpen = expandedLessonIds.has(b.id);
                      return (
                        <div
                          key={b.id}
                          ref={(el) => { lessonNodeRefs.current[b.id] = el; }}
                          data-testid={`kho-lesson-${b.id}`}
                          className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden"
                        >
                          <button
                            type="button"
                            data-testid={`kho-lesson-toggle-${b.id}`}
                            aria-expanded={isOpen}
                            onClick={() => toggleLesson(b.id)}
                            className="w-full min-h-[48px] px-4 py-3 text-left flex items-center justify-between gap-3 hover:bg-slate-50 transition cursor-pointer"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-[#1B263B] leading-snug break-words">
                                {formatLessonHeading(b)}
                              </div>
                              <div className="text-[13px] text-[#475569] mt-0.5 flex flex-wrap gap-2">
                                <span>{b.ghiNho.length} ý kiến thức</span>
                                {b.congThuc.length > 0 && <span>· {b.congThuc.length} công thức</span>}
                                {b.baiTap.length > 0 && <span>· {b.baiTap.length} bài tập</span>}
                                {b.bay.length > 0 && <span>· {b.bay.length} bẫy</span>}
                              </div>
                            </div>
                            <ChevronDown
                              className={`w-5 h-5 text-slate-500 shrink-0 transition-transform ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>

                          {isOpen && (
                            <KhoLessonDetail
                              lesson={b}
                              openSolutions={openSolutions}
                              onToggleSolution={toggleSolution}
                              onPractice={onPractice}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: CÔNG THỨC */}
          {activeTab === 'congThuc' && (
            <div className="space-y-5" data-testid="kho-panel-congThuc">
              {groupedFormulas ? (
                groupedFormulas.map((grp) => (
                  <div key={grp.bai.id} className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => jumpToLesson(grp.bai)}
                      className="text-[14px] font-extrabold text-[#1D4ED8] hover:underline cursor-pointer px-1 text-left"
                    >
                      Lớp {grp.bai.lop} · {formatLessonHeading(grp.bai)}
                    </button>
                    <div className="ct-luoi">
                      {grp.items.map((entry) => (
                        <KhoFormulaCard
                          key={`${entry.bai.id}_ct_${entry.i}`}
                          formula={entry.bai.congThuc[entry.i]}
                          lesson={entry.bai}
                          onJumpLesson={jumpToLesson}
                        />
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="ct-luoi">
                  {visibleFormulas.map((entry) => (
                    <KhoFormulaCard
                      key={`${entry.bai.id}_ct_${entry.i}`}
                      formula={entry.bai.congThuc[entry.i]}
                      lesson={entry.bai}
                      onJumpLesson={jumpToLesson}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: BÀI TẬP ĐIỂN HÌNH */}
          {activeTab === 'baiTap' && (
            <div className="space-y-3" data-testid="kho-panel-baiTap">
              {visibleExercises.map((entry) => {
                const ex = entry.bai.baiTap[entry.i];
                const solKey = `tab_bt_${entry.bai.id}_${entry.i}`;
                return (
                  <KhoExerciseCard
                    key={solKey}
                    exercise={ex}
                    solKey={solKey}
                    shown={openSolutions.has(solKey)}
                    onToggle={toggleSolution}
                    lesson={entry.bai}
                    onJumpLesson={jumpToLesson}
                  />
                );
              })}
            </div>
          )}

          {/* TAB 4: BẪY HAY GẶP */}
          {activeTab === 'bay' && (
            <div className="space-y-2.5" data-testid="kho-panel-bay">
              {visibleTraps.map((entry) => {
                const trap = entry.bai.bay[entry.i];
                return (
                  <div
                    key={`${entry.bai.id}_bay_${entry.i}`}
                    data-testid="kho-trap-card"
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs"
                  >
                    <div className="px-4 py-2.5 bg-[#FEF2F2] text-[#B91C1C] flex items-start gap-2">
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="break-words">
                        <strong>Sai:</strong> <KhoLine text={trap[0]} />
                      </span>
                    </div>
                    <div className="px-4 py-2.5 bg-[#ECFDF5] text-[#047857] flex items-start gap-2 border-t border-slate-100">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="break-words">
                        <strong>Đúng:</strong> <KhoLine text={trap[1]} />
                      </span>
                    </div>
                    <div className="px-4 py-2 bg-white border-t border-slate-100 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => jumpToLesson(entry.bai)}
                        className="min-h-[36px] text-[13px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
                      >
                        Lớp {entry.bai.lop} · {formatLessonHeading(entry.bai)} →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Phân trang: tối đa 60 kết quả / lần */}
          {activeListLength > visibleLimit && (
            <div className="flex justify-center pt-2">
              <Button
                variant="secondary"
                size="md"
                data-testid="kho-load-more-btn"
                onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
              >
                Xem thêm ({activeListLength - visibleLimit} mục nữa)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function KhoKienThuc({
  open = true,
  onClose,
  initialGrade = 0,
  lockGrade = false,
  inline = false,
  onPractice = null,
  presentationMode = false,
  navControlRef = null,
  onNavMetaChange = null,
  scrollContainerRef = null,
}) {
  const modalScrollRef = useRef(null);
  const modalNavRef = useRef({ goPrev: () => {}, goNext: () => {} });
  const [modalNavMeta, setModalNavMeta] = useState({
    title: 'Kho kiến thức Hóa học',
    hasLessonNav: true,
    hasPrev: false,
    hasNext: true,
  });

  const {
    isFullscreen,
    zoomLevel,
    setZoomLevel,
    enterFullscreen,
    exitFullscreen,
    annotateEnabled,
    canUseAnnotate,
    onToggleAnnotate,
  } = useToanManHinh({
    scrollRef: modalScrollRef,
  });

  const handleCloseModal = () => {
    if (isFullscreen) exitFullscreen();
    onClose?.();
  };

  if (inline) {
    return (
      <div className="bg-[#F4F6F9] rounded-2xl p-3 sm:p-4 border border-slate-200">
        <KhoBody
          initialGrade={initialGrade}
          lockGrade={lockGrade}
          onPractice={onPractice}
          presentationMode={presentationMode}
          autoFocusSearch={false}
          navControlRef={navControlRef}
          onNavMetaChange={onNavMetaChange}
          scrollContainerRef={scrollContainerRef}
        />
      </div>
    );
  }

  return (
    <ModalShell
      open={open}
      onClose={handleCloseModal}
      title="Kho kiến thức Hóa học (Lớp 7 đến 12)"
      subtitle={`${KHO_COUNTS.bai} bài học · ${KHO_COUNTS.congThuc} công thức · ${KHO_COUNTS.baiTap} bài tập · ${KHO_COUNTS.bay} bẫy hay gặp – Tra cứu nhanh không mất câu đang làm`}
      maxWidthClass="max-w-5xl"
      testId="kho-kien-thuc-modal"
      fullscreen={isFullscreen}
      zIndexClass="z-50"
      headerActions={
        <NutToanManHinh
          onClick={enterFullscreen}
          tone="dark"
          testId="kho-fullscreen-btn"
        />
      }
    >
      {isFullscreen && (
        <ThanhToanManHinh
          title={modalNavMeta.title}
          zoomLevel={zoomLevel}
          onZoomChange={setZoomLevel}
          hasLessonNav={modalNavMeta.hasLessonNav}
          hasPrevLesson={modalNavMeta.hasPrev}
          hasNextLesson={modalNavMeta.hasNext}
          onPrevLesson={() => modalNavRef.current?.goPrev?.()}
          onNextLesson={() => modalNavRef.current?.goNext?.()}
          onExit={exitFullscreen}
          annotateEnabled={annotateEnabled}
          canUseAnnotate={canUseAnnotate}
          onToggleAnnotate={onToggleAnnotate}
        />
      )}
      <div
        ref={modalScrollRef}
        data-testid="kho-kien-thuc-scroll"
        className="khung-tmh-scroll flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-4 sm:p-5 bg-[#F4F6F9]"
      >
        <div
          data-testid="kho-kien-thuc-content"
          data-zoom={isFullscreen ? String(zoomLevel) : '100'}
          className={isFullscreen ? 'khung-tmh-content w-full max-w-none' : ''}
        >
          <KhoBody
            initialGrade={initialGrade}
            lockGrade={lockGrade}
            onPractice={onPractice}
            presentationMode={presentationMode}
            autoFocusSearch
            navControlRef={modalNavRef}
            onNavMetaChange={setModalNavMeta}
            scrollContainerRef={modalScrollRef}
          />
        </div>
      </div>
    </ModalShell>
  );
}
