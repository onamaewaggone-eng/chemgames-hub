import React, { useState, useMemo, useEffect, useCallback, useContext, useRef } from 'react';
import { Filter, BookOpen, Layers, RotateCcw, ChevronDown } from './Icons';
import { getLessonMeta, sortItemsByCurriculum } from '../data/curriculum';
import { filterVisibleItems } from '../data';
import { useReportWorksheetItems, useIsStudentView, TeacherSessionContext } from '../utils/worksheetContext';

export const DIFFICULTY_BUCKETS = [
  { id: 'all', label: 'Tất cả độ khó', match: () => true },
  { id: 'basic', label: 'Cơ bản (1–2)', match: (d) => d <= 2 },
  { id: 'apply', label: 'Vận dụng (3)', match: (d) => d === 3 },
  { id: 'advanced', label: 'Nâng cao (4–5)', match: (d) => d >= 4 },
];

/**
 * Nhóm danh sách câu hỏi theo Bài học / Chủ đề đúng thứ tự tiến trình SGK KNTT (không sắp ABC).
 */
export function computeCurriculumGroups(items) {
  const sorted = sortItemsByCurriculum(filterVisibleItems(items));
  const map = new Map();
  for (const it of sorted) {
    const meta = getLessonMeta(it);
    if (!map.has(meta.key)) {
      map.set(meta.key, {
        key: meta.key,
        label: meta.label,
        order: meta.order,
        grade: meta.grade,
        chapterId: meta.chapterId || '',
        chapterLabel: meta.chapterLabel || meta.label,
        chapterOrder: meta.chapterOrder || meta.order,
        count: 0,
      });
    }
    map.get(meta.key).count += 1;
  }
  return Array.from(map.values()).sort((a, b) => a.order - b.order);
}

/**
 * Nhóm các bài học/chủ đề thành các Chương SGK KNTT đúng tiến trình (Ch. 1 → Ch. 7...).
 */
export function computeChapterGroups(groups) {
  const map = new Map();
  for (const grp of groups || []) {
    const chId = grp.chapterId || grp.key;
    if (!map.has(chId)) {
      map.set(chId, {
        chapterId: chId,
        label: grp.chapterLabel || grp.label,
        order: grp.chapterOrder ?? grp.order,
        grade: grp.grade,
        lessonKeys: [],
        count: 0,
      });
    }
    const entry = map.get(chId);
    entry.lessonKeys.push(grp.key);
    entry.count += grp.count || 0;
  }
  return Array.from(map.values()).sort((a, b) => a.order - b.order);
}

/**
 * Giữ lại các lựa chọn bài học còn hợp lệ khi dữ liệu thay đổi cùng khối lớp;
 * chỉ trả về mảng rỗng (= Tất cả bài) nếu toàn bộ lựa chọn cũ không còn tồn tại (ví dụ đổi khối lớp).
 */
export function reconcileSelectedLessons(prevKeys, validKeys) {
  if (!Array.isArray(prevKeys) || prevKeys.length === 0) return [];
  const validSet = validKeys instanceof Set ? validKeys : new Set(validKeys || []);
  const next = prevKeys.filter((k) => validSet.has(k));
  if (next.length === prevKeys.length && next.every((v, i) => v === prevKeys[i])) {
    return prevKeys;
  }
  return next;
}

/**
 * Lọc danh sách đã sắp xếp theo bài học (multi-select) và độ khó.
 */
export function filterItemsBySelection(items, { selectedLessons = [], diffBucket = 'all', preserveOrder = false } = {}) {
  const visible = filterVisibleItems(items);
  const sorted = preserveOrder ? visible : sortItemsByCurriculum(visible);
  const activeLessons = Array.isArray(selectedLessons) ? selectedLessons : [];
  const lessonSet = activeLessons.length > 0 ? new Set(activeLessons) : null;
  const bucket = DIFFICULTY_BUCKETS.find((b) => b.id === diffBucket) || DIFFICULTY_BUCKETS[0];

  return sorted.filter((it) => {
    if (lessonSet) {
      const meta = getLessonMeta(it);
      if (!lessonSet.has(meta.key)) return false;
    }
    if (diffBucket !== 'all') {
      const diff = Number(it?.difficulty) || 2;
      if (!bucket.match(diff)) return false;
    }
    return true;
  });
}

/**
 * Hook quản lý lọc bài học chuẩn SGK KNTT 8–12 (multi-select + độ khó) cho mọi trò chơi.
 */
export function useCurriculumFilter(items, { gradeFilter = 'all', reportWorksheet = true, preserveOrder = false } = {}) {
  const teacherSession = useContext(TeacherSessionContext);
  const [selectedLessons, setSelectedLessons] = useState([]);
  const [diffBucket, setDiffBucket] = useState('all');
  const appliedKhoTsRef = useRef(0);

  const sortedItems = useMemo(
    () => (preserveOrder ? filterVisibleItems(items) : sortItemsByCurriculum(filterVisibleItems(items))),
    [items, preserveOrder],
  );
  const groups = useMemo(() => computeCurriculumGroups(sortedItems), [sortedItems]);
  const chapterGroups = useMemo(() => computeChapterGroups(groups), [groups]);

  const validGroupKeys = useMemo(() => groups.map((g) => g.key), [groups]);

  // Bảo toàn lựa chọn bài học khi items re-render cùng khối lớp; reset sạch khi đổi gradeFilter khiến lựa chọn hết hợp lệ
  useEffect(() => {
    setSelectedLessons((prev) => reconcileSelectedLessons(prev, validGroupKeys));
  }, [gradeFilter, validGroupKeys]);

  // Nếu người dùng bấm "Luyện bài này" từ Kho kiến thức, tự động lọc đúng bài hoặc chương tương ứng
  useEffect(() => {
    const target = teacherSession?.pendingKhoTarget;
    if (!target || !target.ts || target.ts <= appliedKhoTsRef.current) return;
    if (groups.length === 0) return;
    if (target.grade && gradeFilter !== 'all' && String(gradeFilter) !== String(target.grade)) return;

    // 1. Khớp trực tiếp theo lessonId (k7_b2, k8_b4, k9_b18...)
    const direct = groups.filter((g) => g.key === target.lessonId);
    if (direct.length > 0) {
      appliedKhoTsRef.current = target.ts;
      setSelectedLessons(direct.map((g) => g.key));
      setDiffBucket('all');
      return;
    }

    // 2. Khớp theo tên bài (ví dụ Lớp 10 Chương 3: Bài 10 -> k10_b8)
    if (target.bai) {
      const baiRegex = new RegExp(`(^|\\s|·)${target.bai.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\b|:|\\.)`, 'i');
      const byBai = groups.filter((g) => Number(g.grade) === Number(target.grade) && baiRegex.test(g.label || ''));
      if (byBai.length > 0) {
        appliedKhoTsRef.current = target.ts;
        setSelectedLessons(byBai.map((g) => g.key));
        setDiffBucket('all');
        return;
      }
    }

    // 3. Khớp theo chương (ví dụ Lớp 10 Chương 1 -> k10_c1, Mở đầu -> k10_c0)
    let targetChapterId = null;
    if (Number(target.grade) === 10 && target.chuong) {
      if (/mở đầu/i.test(target.chuong)) targetChapterId = 'k10_c0';
      else {
        const m = String(target.chuong).match(/(\d+)/);
        if (m) targetChapterId = `k10_c${m[1]}`;
      }
    }
    if (targetChapterId) {
      const chGrp = chapterGroups.find((c) => c.chapterId === targetChapterId);
      if (chGrp && chGrp.lessonKeys.length > 0) {
        appliedKhoTsRef.current = target.ts;
        setSelectedLessons(chGrp.lessonKeys);
        setDiffBucket('all');
        return;
      }
    }
    appliedKhoTsRef.current = target.ts;
  }, [teacherSession?.pendingKhoTarget, groups, chapterGroups, gradeFilter]);

  // Đếm độ khó trên tập đang lọc bài học để học sinh thấy chính xác số câu từng mức
  const lessonOnlyItems = useMemo(
    () => filterItemsBySelection(sortedItems, { selectedLessons, diffBucket: 'all', preserveOrder }),
    [sortedItems, selectedLessons, preserveOrder],
  );

  const diffCounts = useMemo(() => {
    const counts = { all: lessonOnlyItems.length, basic: 0, apply: 0, advanced: 0 };
    lessonOnlyItems.forEach((it) => {
      const d = Number(it?.difficulty) || 2;
      if (d <= 2) counts.basic += 1;
      else if (d === 3) counts.apply += 1;
      else counts.advanced += 1;
    });
    return counts;
  }, [lessonOnlyItems]);

  const availableBuckets = useMemo(
    () => DIFFICULTY_BUCKETS.filter((b) => b.id !== 'all' && diffCounts[b.id] > 0),
    [diffCounts],
  );

  const hasMultipleDifficulties = availableBuckets.length > 1;

  useEffect(() => {
    if (diffBucket !== 'all' && diffCounts[diffBucket] === 0 && !hasMultipleDifficulties) {
      setDiffBucket('all');
    }
  }, [diffBucket, diffCounts, hasMultipleDifficulties]);

  const filteredItems = useMemo(
    () => filterItemsBySelection(sortedItems, { selectedLessons, diffBucket, preserveOrder }),
    [sortedItems, selectedLessons, diffBucket, preserveOrder],
  );

  useReportWorksheetItems(reportWorksheet ? filteredItems : undefined);

  const toggleLesson = useCallback((key) => {
    setSelectedLessons((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  }, []);

  const toggleChapter = useCallback((lessonKeys = []) => {
    const keys = Array.isArray(lessonKeys) ? lessonKeys : [];
    if (keys.length === 0) return;
    setSelectedLessons((prev) => {
      const allActive = keys.every((k) => prev.includes(k));
      if (allActive) {
        return prev.filter((k) => !keys.includes(k));
      }
      const next = [...prev];
      keys.forEach((k) => {
        if (!next.includes(k)) next.push(k);
      });
      return next;
    });
  }, []);

  const selectAllLessons = useCallback(() => {
    setSelectedLessons([]);
  }, []);

  const resetCurriculumFilter = useCallback(() => {
    setSelectedLessons([]);
    setDiffBucket('all');
  }, []);

  const showGradePrefix = useMemo(() => {
    const gSet = new Set(groups.map((g) => g.grade));
    return gradeFilter === 'all' && gSet.size > 1;
  }, [groups, gradeFilter]);

  return {
    sortedItems,
    filteredItems,
    groups,
    chapterGroups,
    selectedLessons,
    isAllLessons: selectedLessons.length === 0,
    toggleLesson,
    toggleChapter,
    selectAllLessons,
    diffBucket,
    setDiffBucket,
    diffCounts,
    hasMultipleDifficulties,
    showGradePrefix,
    resetCurriculumFilter,
    filterProps: {
      groups,
      chapterGroups,
      totalCount: sortedItems.length,
      filteredCount: filteredItems.length,
      selectedLessons,
      onToggleLesson: toggleLesson,
      onToggleChapter: toggleChapter,
      onSelectAllLessons: selectAllLessons,
      diffBucket,
      onSelectDiff: setDiffBucket,
      diffCounts,
      hasMultipleDifficulties,
      showGradePrefix,
      onReset: resetCurriculumFilter,
    },
  };
}

/**
 * Thanh lọc Bài học & Độ khó chuẩn SGK KNTT 8–12 dùng chung cho các trò chơi ChemGames Hub.
 */
export default function CurriculumFilterBar({
  groups = [],
  chapterGroups = null,
  totalCount = 0,
  filteredCount = 0,
  selectedLessons = [],
  onToggleLesson,
  onToggleChapter,
  onSelectAllLessons,
  diffBucket = 'all',
  onSelectDiff,
  diffCounts = {},
  hasMultipleDifficulties = false,
  showGradePrefix = false,
  onReset,
  title = 'Bài học (SGK KNTT)',
  showDifficulty = true,
  defaultOpen = false,
  className = '',
}) {
  const isStudentView = useIsStudentView();
  const [expanded, setExpanded] = useState(Boolean(defaultOpen));
  const resolvedChapters = useMemo(
    () => (Array.isArray(chapterGroups) && chapterGroups.length > 0 ? chapterGroups : computeChapterGroups(groups)),
    [chapterGroups, groups],
  );
  const showChapterRow = resolvedChapters.length > 1;
  const multiLessonChapterIds = useMemo(() => {
    const set = new Set();
    resolvedChapters.forEach((ch) => {
      if ((ch.lessonKeys || []).length > 1) set.add(ch.chapterId);
    });
    return set;
  }, [resolvedChapters]);
  const visibleSubLessons = useMemo(() => {
    if (!showChapterRow) return groups;
    return groups.filter((g) => multiLessonChapterIds.has(g.chapterId || g.key));
  }, [showChapterRow, groups, multiLessonChapterIds]);
  const showLessonRow = (!showChapterRow && groups.length > 1) || (showChapterRow && visibleSubLessons.length > 1);
  const showDiffRow = showDifficulty && hasMultipleDifficulties;

  if (isStudentView) return null;
  if (!showChapterRow && !showLessonRow && !showDiffRow) return null;

  const isFiltered = selectedLessons.length > 0 || diffBucket !== 'all';
  const diffSummary = DIFFICULTY_BUCKETS.find((b) => b.id === diffBucket)?.label || 'Tất cả độ khó';
  const chapterSummary = (() => {
    if (selectedLessons.length === 0) return 'Tất cả chương';
    if (selectedLessons.length === 1) {
      const found = groups.find((g) => g.key === selectedLessons[0]);
      return found?.label || '1 bài học';
    }
    const matchedChs = resolvedChapters.filter(
      (ch) => ch.lessonKeys?.length > 0 && ch.lessonKeys.every((k) => selectedLessons.includes(k)),
    );
    if (matchedChs.length === 1 && matchedChs[0].lessonKeys.length === selectedLessons.length) {
      return matchedChs[0].label;
    }
    return `${selectedLessons.length} bài học`;
  })();

  return (
    <div
      data-testid="curriculum-filter-bar"
      className={`bg-white rounded-2xl px-3 py-2 border border-slate-200 shadow-xs space-y-2 ${className}`}
    >
      <div
        data-testid="curriculum-filter-summary"
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#1B263B] min-w-0">
          <BookOpen className="w-4 h-4 text-slate-600 shrink-0" />
          <span className="truncate">
            Đang lọc: <b>{chapterSummary}</b>
            {showDiffRow ? ` · ${diffSummary}` : ''} ({filteredCount} câu)
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isFiltered && onReset && (
            <button
              type="button"
              data-testid="curriculum-filter-reset"
              onClick={onReset}
              className="text-xs sm:text-[13px] font-semibold text-slate-700 hover:text-[#1B263B] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
            </button>
          )}
          <button
            type="button"
            data-testid="curriculum-filter-toggle-btn"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
            className={`px-3 py-1 rounded-xl text-xs sm:text-[13px] font-bold border flex items-center gap-1.5 cursor-pointer transition ${
              expanded
                ? 'bg-[#1B263B] text-white border-[#1B263B]'
                : 'bg-slate-50 hover:bg-slate-100 text-[#1B263B] border-slate-300'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{expanded ? 'Thu gọn lọc' : 'Đổi bộ lọc'}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      <div
        data-testid="curriculum-filter-panel"
        hidden={!expanded}
        className={expanded ? 'space-y-2 pt-2 border-t border-slate-100' : 'hidden'}
      >
        {showChapterRow && (
          <div className="flex flex-wrap items-center gap-1.5" data-testid="curriculum-chapter-chips">
            <span className="text-xs font-semibold text-slate-500 mr-0.5">
              Chương:
            </span>
            <button
              type="button"
              data-testid="curriculum-lesson-all"
              onClick={onSelectAllLessons}
              className={`px-3 py-1.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                selectedLessons.length === 0
                  ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Tất cả bài ({totalCount})
            </button>
            {resolvedChapters.map((ch) => {
              const keys = ch.lessonKeys || [];
              const allActive = keys.length > 0 && keys.every((k) => selectedLessons.includes(k));
              const partialActive = !allActive && keys.some((k) => selectedLessons.includes(k));
              const chLabel = showGradePrefix ? `[L${ch.grade}] ${ch.label}` : ch.label;
              const handleClick = () => {
                if (onToggleChapter) {
                  onToggleChapter(keys);
                } else if (keys[0] && onToggleLesson) {
                  onToggleLesson(keys[0]);
                }
              };
              return (
                <button
                  key={ch.chapterId}
                  type="button"
                  data-testid={`curriculum-chapter-chip-${ch.chapterId}`}
                  onClick={handleClick}
                  title="Bấm để lọc cả chương (có thể chọn nhiều chương)"
                  className={`px-3 py-1.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                    allActive
                      ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                      : partialActive
                        ? 'bg-slate-100 text-[#1B263B] border-[#1B263B]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {chLabel} ({ch.count})
                </button>
              );
            })}
          </div>
        )}

        {showLessonRow && (
          <div
            className={`flex flex-wrap items-center gap-1.5 ${showChapterRow ? 'pt-2 border-t border-slate-100' : ''}`}
            data-testid="curriculum-lesson-chips"
          >
            {!showChapterRow ? (
              <button
                type="button"
                data-testid="curriculum-lesson-all"
                onClick={onSelectAllLessons}
                className={`px-3 py-1.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                  selectedLessons.length === 0
                    ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Tất cả bài ({totalCount})
              </button>
            ) : (
              <span className="text-xs font-semibold text-slate-500 mr-0.5">
                Bài chi tiết:
              </span>
            )}
            {visibleSubLessons.map((grp) => {
              const active = selectedLessons.includes(grp.key);
              const chipLabel = showGradePrefix ? `[L${grp.grade}] ${grp.label}` : grp.label;
              return (
                <button
                  key={grp.key}
                  type="button"
                  data-testid={`curriculum-lesson-chip-${grp.key}`}
                  onClick={() => onToggleLesson(grp.key)}
                  title="Bấm để lọc (có thể chọn nhiều bài cùng lúc)"
                  className={`px-3 py-1.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {chipLabel} ({grp.count})
                </button>
              );
            })}
          </div>
        )}

        {showDiffRow && (
          <div
            className={`flex flex-wrap items-center gap-1.5 ${showChapterRow || showLessonRow ? 'pt-2 border-t border-slate-100' : ''}`}
            data-testid="curriculum-diff-pills"
          >
            <span className="text-xs font-semibold text-slate-500 mr-1 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-500" /> Độ khó:
            </span>
            {DIFFICULTY_BUCKETS.map((b) => {
              const count = diffCounts[b.id] ?? 0;
              if (b.id !== 'all' && count === 0) return null;
              const active = diffBucket === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  data-testid={`curriculum-diff-pill-${b.id}`}
                  onClick={() => onSelectDiff(b.id)}
                  className={`px-2.5 py-1 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                    active
                      ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {b.label} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
