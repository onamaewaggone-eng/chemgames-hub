import React, { useState, useEffect, useMemo, useRef } from 'react';
import ModalShell from './shared/ModalShell';
import ChemText from './shared/ChemText';
import { Button } from './shared/UiKit';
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
import KHO_DATA from '../data/kho/kho.json';
import { taoMuc, timKiem } from '../data/kho/timKiem';
import { GAMES } from '../data/constants';
import { getGameDisplayShort } from '../data/curriculum';

// Tạo mục tìm kiếm đúng 1 lần duy nhất ở mức module
export const KHO_MUC = taoMuc(KHO_DATA);

const GRADE_OPTIONS = [
  { id: 0, label: 'Tất cả' },
  { id: 7, label: 'Lớp 7' },
  { id: 8, label: 'Lớp 8' },
  { id: 9, label: 'Lớp 9' },
  { id: 10, label: 'Lớp 10' },
];

const GAME_BY_ID = Object.fromEntries(GAMES.map((g) => [g.id, g]));
const PAGE_SIZE = 60;

function formatLessonHeading(b) {
  if (!b) return '';
  if (b.bai === 'Mở đầu') return `Mở đầu. ${b.ten}`;
  return `${b.bai}. ${b.ten}`;
}

function getFriendlyGameLabel(gameId, grade) {
  const g = GAME_BY_ID[gameId];
  if (!g) return gameId;
  const short = getGameDisplayShort(g, 0, String(grade));
  return short || g.title;
}

function KhoBody({
  initialGrade = 0,
  lockGrade = false,
  onPractice = null,
  presentationMode = false,
  autoFocusSearch = true,
}) {
  const normalizedInitial = [7, 8, 9, 10].includes(Number(initialGrade)) ? Number(initialGrade) : 0;
  const [grade, setGrade] = useState(normalizedInitial);
  const [rawQuery, setRawQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeTab, setActiveTab] = useState('bai'); // 'bai' | 'congThuc' | 'bay'
  const [expandedLessonIds, setExpandedLessonIds] = useState(() => new Set());
  const [openSolutions, setOpenSolutions] = useState(() => new Set());
  const [openPracticeMenuId, setOpenPracticeMenuId] = useState(null);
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

  const effectiveGrade = lockGrade && normalizedInitial ? normalizedInitial : grade;
  const isSearching = debouncedQuery.trim().length > 0;

  const searchResults = useMemo(() => {
    const raw = timKiem(KHO_MUC, debouncedQuery, effectiveGrade);
    const bai = [];
    const congThuc = [];
    const bay = [];
    for (const r of raw) {
      if (r.loai === 'bai') bai.push(r);
      else if (r.loai === 'congThuc') congThuc.push(r);
      else if (r.loai === 'bay') bay.push(r);
    }
    return { bai, congThuc, bay, total: raw.length };
  }, [debouncedQuery, effectiveGrade]);

  // Khi đang tìm kiếm, nếu tab hiện tại 0 kết quả thì tự chuyển sang tab đầu tiên có kết quả
  useEffect(() => {
    if (!isSearching) return;
    const counts = {
      bai: searchResults.bai.length,
      congThuc: searchResults.congThuc.length,
      bay: searchResults.bay.length,
    };
    if (counts[activeTab] === 0 && searchResults.total > 0) {
      if (counts.bai > 0) setActiveTab('bai');
      else if (counts.congThuc > 0) setActiveTab('congThuc');
      else if (counts.bay > 0) setActiveTab('bay');
    }
  }, [isSearching, searchResults, activeTab]);

  const toggleLesson = (id) => {
    setExpandedLessonIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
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
    setTimeout(() => {
      lessonNodeRefs.current[lessonObj.id]?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  // Nhóm bài học theo lớp -> chương (cho tab Bài học khi không tìm hoặc đang tìm)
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

  // Nhóm công thức theo bài khi không tìm kiếm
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

  const visibleTraps = searchResults.bay.slice(0, visibleLimit);

  const activeListLength =
    activeTab === 'bai'
      ? searchResults.bai.length
      : activeTab === 'congThuc'
        ? searchResults.congThuc.length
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
          placeholder="Tìm bài, công thức, bẫy..."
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

      {/* 2. Hàng chọn lớp (chỉ Lớp 7..10, không có Lớp 11, 12) */}
      {!lockGrade && (
        <div className="flex flex-wrap items-center gap-1.5" data-testid="kho-grade-filter">
          {GRADE_OPTIONS.map((opt) => {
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

      {/* 3. Ba tab kèm số lượng */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2" role="tablist">
        {[
          { id: 'bai', label: 'Bài học', count: searchResults.bai.length },
          { id: 'congThuc', label: 'Công thức', count: searchResults.congThuc.length },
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
              className={`min-h-[44px] px-4 py-2 rounded-xl text-[14px] sm:text-[15px] font-bold border transition cursor-pointer inline-flex items-center gap-2 ${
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
                      const showMultiPractice = openPracticeMenuId === b.id;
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
                                <span>{b.ghiNho.length} ý chính</span>
                                {b.congThuc.length > 0 && <span>· {b.congThuc.length} công thức</span>}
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
                            <div
                              data-testid={`kho-lesson-content-${b.id}`}
                              className="px-4 pb-4 pt-2 border-t border-slate-100 space-y-4 bg-[#F8FAFC]/60"
                            >
                              {/* Ghi nhớ */}
                              {b.ghiNho.length > 0 && (
                                <div className="space-y-1.5">
                                  <div className="text-[14px] font-extrabold text-[#1D4ED8] flex items-center gap-1.5">
                                    <BookOpen className="w-4 h-4 shrink-0" />
                                    <span>Ghi nhớ</span>
                                  </div>
                                  <ul className="list-disc pl-5 space-y-1 text-[#1B263B] leading-relaxed max-w-[75ch]">
                                    {b.ghiNho.map((line, i) => (
                                      <li key={i} className="break-words">
                                        <ChemText text={line} />
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {/* Công thức */}
                              {b.congThuc.length > 0 && (
                                <div className="space-y-2">
                                  <div className="text-[14px] font-extrabold text-[#1B263B] flex items-center gap-1.5">
                                    <Sparkles className="w-4 h-4 text-[#C93C1B] shrink-0" />
                                    <span>Công thức</span>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    {b.congThuc.map((ct, i) => (
                                      <div
                                        key={i}
                                        className="bg-white rounded-xl border border-slate-200 p-3 space-y-1"
                                      >
                                        <div className="text-[13px] font-bold text-[#475569]">{ct[0]}</div>
                                        <div className="text-[16px] sm:text-[17px] font-extrabold text-[#1B263B] break-words">
                                          <ChemText text={ct[1]} />
                                        </div>
                                        {ct[2] && (
                                          <div className="text-[13px] text-[#475569] break-words">
                                            <ChemText text={ct[2]} />
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Ví dụ (lời giải ẩn sau nút "Xem lời giải") */}
                              {b.viDu.length > 0 && (
                                <div className="space-y-2">
                                  <div className="text-[14px] font-extrabold text-[#1B263B]">Ví dụ</div>
                                  <div className="space-y-2">
                                    {b.viDu.map((vd, i) => {
                                      const solKey = `${b.id}_vd_${i}`;
                                      const shown = openSolutions.has(solKey);
                                      return (
                                        <div
                                          key={i}
                                          className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2"
                                        >
                                          <div className="font-semibold text-[#1B263B] break-words">
                                            <ChemText text={vd[0]} />
                                          </div>
                                          <div>
                                            <button
                                              type="button"
                                              data-testid={`kho-sol-btn-${b.id}-${i}`}
                                              onClick={() => toggleSolution(solKey)}
                                              className="min-h-[44px] px-3.5 py-1.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[14px] font-bold text-[#1B263B] inline-flex items-center gap-1.5 cursor-pointer"
                                            >
                                              <Eye className="w-4 h-4" />
                                              <span>{shown ? 'Ẩn lời giải' : 'Xem lời giải'}</span>
                                            </button>
                                          </div>
                                          {shown && (
                                            <div
                                              data-testid={`kho-sol-body-${b.id}-${i}`}
                                              className="rounded-xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2.5 text-[#1B263B] leading-relaxed break-words"
                                            >
                                              <ChemText text={vd[1]} />
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}

                              {/* Bẫy hay gặp */}
                              {b.bay.length > 0 && (
                                <div className="space-y-2">
                                  <div className="text-[14px] font-extrabold text-[#92400E] flex items-center gap-1.5">
                                    <AlertTriangle className="w-4 h-4 shrink-0" />
                                    <span>Bẫy hay gặp</span>
                                  </div>
                                  <div className="space-y-2">
                                    {b.bay.map((trap, i) => (
                                      <div
                                        key={i}
                                        className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                                      >
                                        <div className="px-3.5 py-2 bg-[#FEF2F2] text-[#B91C1C] flex items-start gap-2">
                                          <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                          <span className="break-words">
                                            <strong>Sai:</strong> <ChemText text={trap[0]} />
                                          </span>
                                        </div>
                                        <div className="px-3.5 py-2 bg-[#ECFDF5] text-[#047857] flex items-start gap-2 border-t border-slate-100">
                                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                                          <span className="break-words">
                                            <strong>Đúng:</strong> <ChemText text={trap[1]} />
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Nút Luyện bài này */}
                              {onPractice && Array.isArray(b.tro) && b.tro.length > 0 && (
                                <div className="pt-2 border-t border-slate-200 space-y-2">
                                  {b.tro.length === 1 ? (
                                    <Button
                                      variant="primary"
                                      size="md"
                                      data-testid={`kho-practice-btn-${b.id}`}
                                      onClick={() =>
                                        onPractice({ grade: b.lop, gameId: b.tro[0], lessonId: b.id, bai: b.bai, chuong: b.chuong })
                                      }
                                      rightIcon={<ArrowRight className="w-4 h-4" />}
                                    >
                                      Luyện bài này ({getFriendlyGameLabel(b.tro[0], b.lop)})
                                    </Button>
                                  ) : (
                                    <div className="space-y-2">
                                      <Button
                                        variant="primary"
                                        size="md"
                                        data-testid={`kho-practice-btn-${b.id}`}
                                        onClick={() =>
                                          setOpenPracticeMenuId((prev) => (prev === b.id ? null : b.id))
                                        }
                                        rightIcon={<ArrowRight className="w-4 h-4" />}
                                      >
                                        Luyện bài này ({b.tro.length} trò)
                                      </Button>
                                      {showMultiPractice && (
                                        <div className="flex flex-wrap gap-2">
                                          {b.tro.map((gId) => (
                                            <button
                                              key={gId}
                                              type="button"
                                              data-testid={`kho-practice-game-${b.id}-${gId}`}
                                              onClick={() =>
                                                onPractice({ grade: b.lop, gameId: gId, lessonId: b.id, bai: b.bai, chuong: b.chuong })
                                              }
                                              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white hover:bg-[#1B263B] hover:text-white text-[#1B263B] border-2 border-[#1B263B] text-[14px] font-bold transition cursor-pointer"
                                            >
                                              {getFriendlyGameLabel(gId, b.lop)}
                                            </button>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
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
            <div className="space-y-4" data-testid="kho-panel-congThuc">
              {groupedFormulas ? (
                groupedFormulas.map((grp) => (
                  <div key={grp.bai.id} className="space-y-2">
                    <button
                      type="button"
                      onClick={() => jumpToLesson(grp.bai)}
                      className="text-[13px] font-extrabold text-[#1D4ED8] hover:underline cursor-pointer px-1 text-left"
                    >
                      Lớp {grp.bai.lop} · {formatLessonHeading(grp.bai)}
                    </button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {grp.items.map((entry) => {
                        const ct = entry.bai.congThuc[entry.i];
                        return (
                          <div
                            key={`${entry.bai.id}_ct_${entry.i}`}
                            data-testid="kho-formula-card"
                            className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5 shadow-2xs"
                          >
                            <div className="text-[14px] font-bold text-[#475569]">{ct[0]}</div>
                            <div className="text-[18px] font-extrabold text-[#1B263B] break-words leading-snug">
                              <ChemText text={ct[1]} />
                            </div>
                            {ct[2] && (
                              <div className="text-[13.5px] text-[#475569] break-words">
                                <ChemText text={ct[2]} />
                              </div>
                            )}
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() => jumpToLesson(entry.bai)}
                                className="min-h-[36px] text-[13px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
                              >
                                Lớp {entry.bai.lop} · {entry.bai.bai} →
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {visibleFormulas.map((entry) => {
                    const ct = entry.bai.congThuc[entry.i];
                    return (
                      <div
                        key={`${entry.bai.id}_ct_${entry.i}`}
                        data-testid="kho-formula-card"
                        className="bg-white rounded-2xl border border-slate-200 p-4 space-y-1.5 shadow-2xs"
                      >
                        <div className="text-[14px] font-bold text-[#475569]">{ct[0]}</div>
                        <div className="text-[18px] font-extrabold text-[#1B263B] break-words leading-snug">
                          <ChemText text={ct[1]} />
                        </div>
                        {ct[2] && (
                          <div className="text-[13.5px] text-[#475569] break-words">
                            <ChemText text={ct[2]} />
                          </div>
                        )}
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => jumpToLesson(entry.bai)}
                            className="min-h-[36px] text-[13px] font-bold text-[#1D4ED8] hover:underline cursor-pointer"
                          >
                            Lớp {entry.bai.lop} · {entry.bai.bai} ({entry.bai.ten}) →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: BẪY HAY GẶP */}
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
                        <strong>Sai:</strong> <ChemText text={trap[0]} />
                      </span>
                    </div>
                    <div className="px-4 py-2.5 bg-[#ECFDF5] text-[#047857] flex items-start gap-2 border-t border-slate-100">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span className="break-words">
                        <strong>Đúng:</strong> <ChemText text={trap[1]} />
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
}) {
  if (inline) {
    return (
      <div className="bg-[#F4F6F9] rounded-2xl p-3 sm:p-4 border border-slate-200">
        <KhoBody
          initialGrade={initialGrade}
          lockGrade={lockGrade}
          onPractice={onPractice}
          presentationMode={presentationMode}
          autoFocusSearch={false}
        />
      </div>
    );
  }

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Kho kiến thức Hóa học (Lớp 7–10)"
      subtitle="53 bài học · 141 công thức · 82 bẫy hay gặp — Tra cứu nhanh không mất câu đang làm"
      maxWidthClass="max-w-5xl"
      testId="kho-kien-thuc-modal"
    >
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#F4F6F9]">
        <KhoBody
          initialGrade={initialGrade}
          lockGrade={lockGrade}
          onPractice={onPractice}
          presentationMode={presentationMode}
          autoFocusSearch
        />
      </div>
    </ModalShell>
  );
}
