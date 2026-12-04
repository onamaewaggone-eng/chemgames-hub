import React, { useState, useMemo, useCallback, useEffect, Suspense, lazy } from 'react';
import {
  Home, Volume2, VolumeX, Trophy, Flame, Menu, X, Sparkles,
  ArrowRight, Atom, Filter, GraduationCap,
} from './components/Icons';
import { ALL_DATA, GAMES, GRADE_FILTERS, findLessonById } from './data';
import { playSound } from './utils/helpers';
import ErrorBoundary from './components/ErrorBoundary';

// Lazy load 11 trò chơi để giảm kích thước bundle khởi đầu
const LewisGame = lazy(() => import('./components/games/LewisGame'));
const BalanceGame = lazy(() => import('./components/games/BalanceGame'));
const IRGame = lazy(() => import('./components/games/IRGame'));
const IsomerGame = lazy(() => import('./components/games/IsomerGame'));
const NomenclatureGame = lazy(() => import('./components/games/NomenclatureGame'));
const HybridizationGame = lazy(() => import('./components/games/HybridizationGame'));
const BingoGame = lazy(() => import('./components/games/BingoGame'));
const DrillGame = lazy(() => import('./components/games/DrillGame'));
const OrbitalGame = lazy(() => import('./components/games/OrbitalGame'));
const LabGame = lazy(() => import('./components/games/LabGame'));
const ElectroEqGame = lazy(() => import('./components/games/ElectroEqGame'));

function getInitialParam(key, fallback, allowed) {
  if (typeof window === 'undefined') return fallback;
  const val = new URLSearchParams(window.location.search).get(key);
  if (!val) return fallback;
  if (allowed && !allowed.includes(val)) return fallback;
  return val;
}

function GameLoadingFallback({ title }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center shadow-xs space-y-3 my-4">
      <div className="w-10 h-10 mx-auto rounded-full border-4 border-slate-200 border-t-[#E84A27] animate-spin" />
      <div className="text-sm font-extrabold text-[#1B263B]">
        Đang tải mô-đun {title || 'trò chơi'}...
      </div>
      <div className="text-xs text-slate-500">Vui lòng chờ trong giây lát</div>
    </div>
  );
}

/* ---------- APP SHELL & HUB DASHBOARD ---------- */
export default function App({ initialAccess = null }) {
  // Cấu hình phân quyền khối lớp chuẩn bị sẵn cho Auth (mặc định mở tất cả các lớp 8–12)
  const [userAccess] = useState(() => ({
    role: initialAccess?.role ?? 'teacher',
    lockedGrade: initialAccess?.lockedGrade ?? null,
    allowedGrades: Array.isArray(initialAccess?.allowedGrades) && initialAccess.allowedGrades.length > 0
      ? initialAccess.allowedGrades.map(Number)
      : [8, 9, 10, 11, 12],
  }));

  const lockedGradeNum = userAccess.lockedGrade !== null && userAccess.lockedGrade !== undefined
    ? Number(userAccess.lockedGrade)
    : null;

  const effectiveAllowedGrades = useMemo(
    () => (lockedGradeNum !== null ? [lockedGradeNum] : userAccess.allowedGrades),
    [lockedGradeNum, userAccess.allowedGrades]
  );

  const visibleGradeFilters = useMemo(() => {
    const allowedStrs = effectiveAllowedGrades.map(String);
    if (lockedGradeNum !== null) {
      return GRADE_FILTERS.filter(gf => gf.id === String(lockedGradeNum));
    }
    return GRADE_FILTERS.filter(gf => (
      gf.id === 'all' ? effectiveAllowedGrades.length > 1 : allowedStrs.includes(gf.id)
    ));
  }, [lockedGradeNum, effectiveAllowedGrades]);

  const [activeGame, setActiveGame] = useState(() => getInitialParam('game', 'home', ['home', ...GAMES.map(g => g.id)]));

  const [gradeFilter, setGradeFilter] = useState(() => {
    if (lockedGradeNum !== null) return String(lockedGradeNum);
    const allowedTokens = [
      ...(effectiveAllowedGrades.length > 1 ? ['all'] : []),
      ...effectiveAllowedGrades.map(String),
    ];
    return getInitialParam('grade', effectiveAllowedGrades.length > 1 ? 'all' : String(effectiveAllowedGrades[0]), allowedTokens);
  });

  const [lessonFilter, setLessonFilter] = useState(() => {
    const raw = getInitialParam('lesson', 'all');
    if (raw === 'all') return 'all';
    const les = findLessonById(raw);
    if (!les) return 'all';
    if (lockedGradeNum !== null && les.grade !== lockedGradeNum) return 'all';
    if (!effectiveAllowedGrades.includes(les.grade)) return 'all';
    return raw;
  });

  const [teacherMode, setTeacherMode] = useState(() => getInitialParam('teacher', '0', ['0', '1']) === '1');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [totalScore, setTotalScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [gameRetryKey, setGameRetryKey] = useState(0);

  // Sync URL (?grade=...&game=...&lesson=...) bằng history.replaceState
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);

    if (activeGame && activeGame !== 'home') params.set('game', activeGame);
    else params.delete('game');

    if (lockedGradeNum !== null) {
      params.set('grade', String(lockedGradeNum));
    } else if (gradeFilter && gradeFilter !== 'all') {
      params.set('grade', gradeFilter);
    } else {
      params.delete('grade');
    }

    if (lessonFilter && lessonFilter !== 'all') params.set('lesson', lessonFilter);
    else params.delete('lesson');

    if (teacherMode) params.set('teacher', '1');
    else params.delete('teacher');

    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash || ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [activeGame, gradeFilter, lessonFilter, teacherMode, lockedGradeNum]);

  // Học liệu hợp lệ theo phân quyền (lockedGrade / allowedGrades)
  const allowedItems = useMemo(() => {
    return ALL_DATA.filter(item => (
      lockedGradeNum !== null
        ? item.grade === lockedGradeNum
        : effectiveAllowedGrades.includes(item.grade)
    ));
  }, [lockedGradeNum, effectiveAllowedGrades]);

  // Nếu đang mở URL có ?game= không thuộc lớp được phép thì tự đưa về home
  useEffect(() => {
    if (activeGame === 'home') return;
    const hasAny = allowedItems.some(item => item.gameId === activeGame);
    if (!hasAny) setActiveGame('home');
  }, [activeGame, allowedItems]);

  const filteredByGame = useMemo(() => {
    const map = {};
    GAMES.forEach(g => {
      map[g.id] = allowedItems.filter(item => {
        if (item.gameId !== g.id) return false;
        if (lockedGradeNum !== null) return item.grade === lockedGradeNum;
        if (gradeFilter !== 'all' && String(item.grade) !== gradeFilter) return false;
        return true;
      });
    });
    return map;
  }, [allowedItems, gradeFilter, lockedGradeNum]);

  const handleGradeChange = (g) => {
    if (lockedGradeNum !== null && g !== String(lockedGradeNum)) return;
    setGradeFilter(g);
    setLessonFilter('all');
    if (activeGame !== 'home') {
      const hasAny = allowedItems.some(item => item.gameId === activeGame && (g === 'all' || String(item.grade) === g));
      if (!hasAny) {
        setActiveGame('home');
      }
    }
    playSound('click', soundEnabled);
  };

  const handleLessonChange = useCallback((nextLesson) => {
    setLessonFilter(nextLesson || 'all');
  }, []);

  const handleScore = useCallback((pts, isCorrect) => {
    if (isCorrect) {
      setTotalScore(s => s + pts);
      setStreak(st => st + 1);
    } else {
      setStreak(0);
    }
  }, []);

  const gameCounts = useMemo(() => {
    const map = {};
    GAMES.forEach(g => { map[g.id] = (filteredByGame[g.id] || []).length; });
    return map;
  }, [filteredByGame]);

  // Tự động ẩn các game có 0 bài khi chọn riêng 1 khối lớp hoặc bị khóa lớp
  const visibleGames = useMemo(() => {
    if (lockedGradeNum === null && gradeFilter === 'all') return GAMES;
    return GAMES.filter(g => (gameCounts[g.id] || 0) > 0);
  }, [gradeFilter, gameCounts, lockedGradeNum]);

  const currentGameMeta = GAMES.find(g => g.id === activeGame);

  // Tên hiển thị động cho Game 11 theo khối lớp đang chọn
  const getGameShortLabel = (g) => {
    if (g.id === 'electro_eq') {
      if (gradeFilter === '11') return '11. Cân bằng & pH';
      if (gradeFilter === '12') return '11. Pin, Điện phân & Phức';
      return '11. Cân bằng & Pin';
    }
    return g.short;
  };

  const getGameTitle = (g) => {
    if (!g) return '';
    if (g.id === 'electro_eq') {
      if (gradeFilter === '11') return 'Cân bằng & pH';
      if (gradeFilter === '12') return 'Pin, Điện phân & Phức';
      return 'Cân bằng & Pin – Điện phân';
    }
    return g.title;
  };

  const getGradeLabel = (g) => {
    if (g === '8') return 'THCS 8';
    if (g === '9') return 'THCS 9';
    return `Lớp ${g}`;
  };

  const resetFilters = useCallback(() => {
    if (lockedGradeNum !== null) {
      setGradeFilter(String(lockedGradeNum));
    } else {
      setGradeFilter(effectiveAllowedGrades.length > 1 ? 'all' : String(effectiveAllowedGrades[0]));
    }
    setLessonFilter('all');
  }, [lockedGradeNum, effectiveAllowedGrades]);

  const commonGameProps = {
    onScore: handleScore,
    soundEnabled,
    teacherMode,
    globalStreak: streak,
    onResetFilter: resetFilters,
    lockedGrade: lockedGradeNum,
    allowedGrades: effectiveAllowedGrades,
    gradeFilter,
    onGradeChange: handleGradeChange,
    lessonFilter,
    onLessonChange: handleLessonChange,
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <button
          onClick={() => { setActiveGame('home'); setMobileMenuOpen(false); }}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-[#E84A27] flex items-center justify-center shadow-sm shrink-0">
            <Atom className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-black text-base tracking-tight text-white leading-none">ChemGames Hub</div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] font-extrabold bg-amber-400 text-[#1B263B] px-1.5 py-0.5 rounded">Bản v4.9 (Full KNTT 8–12)</span>
            </div>
          </div>
        </button>
        <button onClick={() => setMobileMenuOpen(false)} className="lg:hidden p-1.5 text-slate-300 hover:text-white cursor-pointer">
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Bộ lọc Khối lớp trên Sidebar (ẩn nút Tất cả và các lớp khác khi lockedGrade !== null) */}
      <div className="p-3 border-b border-white/10 space-y-2 bg-white/[0.03]">
        <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
          <span className="flex items-center gap-1.5"><Filter className="w-3 h-3" /> {lockedGradeNum !== null ? 'Khối lớp cố định' : 'Chọn khối lớp'}</span>
          {lockedGradeNum !== null && (
            <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9px]">Đã khóa</span>
          )}
        </div>
        <div className={`grid ${visibleGradeFilters.length === 1 ? 'grid-cols-1' : 'grid-cols-3'} gap-1`}>
          {visibleGradeFilters.map(gf => (
            <button
              key={gf.id}
              onClick={() => handleGradeChange(gf.id)}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                gradeFilter === gf.id
                  ? 'bg-[#E84A27] text-white shadow-xs'
                  : 'bg-white/10 text-slate-300 hover:bg-white/15'
              }`}
            >
              {gf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Danh sách điều hướng */}
      <nav className="flex-1 overflow-y-auto p-2.5 space-y-1">
        <button
          onClick={() => { setActiveGame('home'); setMobileMenuOpen(false); }}
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeGame === 'home' ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
          }`}
        >
          <Home className="w-4 h-4 shrink-0" />
          <span>Trang chủ Hub</span>
        </button>

        <div className="pt-2 pb-1 px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
          {gradeFilter === 'all' ? `${visibleGames.length} Trò chơi tương tác` : `Trò chơi ${getGradeLabel(gradeFilter)} (${visibleGames.length})`}
        </div>

        {visibleGames.map(g => {
          const Icon = g.icon;
          const count = gameCounts[g.id] || 0;
          const isActive = activeGame === g.id;
          return (
            <button
              key={g.id}
              onClick={() => { setActiveGame(g.id); setMobileMenuOpen(false); playSound('click', soundEnabled); }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                isActive
                  ? 'bg-[#E84A27] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{getGameShortLabel(g)}</span>
                {g.badgeTag && (
                  <span className={`text-[9px] px-1 py-0.5 rounded font-extrabold shrink-0 ${
                    isActive ? 'bg-white/20 text-white' : 'bg-amber-400/20 text-amber-300'
                  }`}>
                    CĐ
                  </span>
                )}
              </div>
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums shrink-0 ${
                isActive ? 'bg-white/25 text-white' : 'bg-white/10 text-amber-300'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between">
        <span>GDPT 2018 · KNTT</span>
        <span className="text-slate-300 font-bold">{allowedItems.length} học liệu</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:block w-72 bg-[#1B263B] text-white shrink-0 sticky top-0 h-screen shadow-xl">
        {renderSidebarContent()}
      </aside>

      {/* Sidebar Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-[#1B263B] text-white h-full shadow-2xl">{renderSidebarContent()}</div>
          <div className="flex-1 bg-slate-900/50 backdrop-blur-[1px]" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 rounded-xl bg-slate-100 text-[#1B263B] cursor-pointer">
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-sm sm:text-base text-[#1B263B] truncate">
                  {activeGame === 'home' ? 'ChemGames Hub — Trung tâm Trò chơi Hóa học' : getGameTitle(currentGameMeta)}
                </h1>
                {currentGameMeta?.badgeTag && (
                  <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md border border-amber-200">
                    {currentGameMeta.badgeTag}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 font-semibold hidden sm:block">
                {gradeFilter === 'all'
                  ? 'Đang xem tất cả các khối lớp (KHTN 8–9 & Hóa 10–11–12 • 11 trò chơi)'
                  : `Đang lọc: ${getGradeLabel(gradeFilter)} (${visibleGames.length} trò chơi khả dụng${lockedGradeNum !== null ? ' · Khóa lớp' : ''})`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Nút bật/tắt Teacher Mode */}
            <button
              onClick={() => { setTeacherMode(t => !t); playSound('click', soundEnabled); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer flex items-center gap-1.5 ${
                teacherMode
                  ? 'bg-amber-400 border-amber-500 text-[#1B263B] shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-400'
              }`}
              title="Bật chế độ Giáo viên để nhảy bài nhanh, xem gợi ý từng bước và giải thích bản chất"
            >
              <GraduationCap className="w-4 h-4" />
              <span className="hidden sm:inline">Chế độ GV:</span>
              <span>{teacherMode ? 'BẬT' : 'TẮT'}</span>
            </button>

            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 px-2.5 py-1.5 rounded-xl text-xs font-extrabold">
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              <span className="tabular-nums">{totalScore}</span>
            </div>

            <div className="flex items-center gap-1 bg-orange-50 border border-orange-200 text-[#E84A27] px-2.5 py-1.5 rounded-xl text-xs font-extrabold">
              <Flame className="w-3.5 h-3.5" />
              <span className="tabular-nums">{streak}</span>
            </div>

            <button
              onClick={() => setSoundEnabled(s => !s)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>
          </div>
        </header>

        {/* Workspace */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {activeGame === 'home' && (
            <div className="space-y-6">
              {/* Hero Banner */}
              <div className="bg-[#1B263B] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
                <div className="relative z-10 max-w-3xl space-y-3">
                  <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1 rounded-full text-xs font-bold text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" /> Bản v4.9 (Full KNTT 8–12) • {visibleGames.length} Trò chơi GDPT 2018 – Kết nối tri thức
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                    Học Hóa học 8–12 qua 11 trò chơi tương tác trực quan
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {lockedGradeNum !== null
                      ? `Tài khoản đang mở chế độ riêng cho ${getGradeLabel(String(lockedGradeNum))}. `
                      : 'Chọn khối lớp bên dưới để lọc nhanh học liệu (các game không thuộc lớp sẽ tự động ẩn). '}
                    Bật <b className="text-amber-300">Chế độ Giáo viên</b> trên thanh tiêu đề để nhảy nhanh bất kỳ bài nào kèm Gợi ý từng bước và Giải thích bản chất.
                  </p>
                </div>
              </div>

              {/* Bộ lọc Khối lớp trên Trang chủ (tự ẩn Tất cả & lớp ngoài quyền khi lockedGrade != null) */}
              {visibleGradeFilters.length > 1 && (
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-slate-500 uppercase mr-1">Khối lớp:</span>
                  {visibleGradeFilters.map(gf => (
                    <button
                      key={gf.id}
                      onClick={() => handleGradeChange(gf.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                        gradeFilter === gf.id
                          ? 'bg-[#1B263B] text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {gf.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Lưới các trò chơi khả dụng */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {visibleGames.map(g => {
                  const Icon = g.icon;
                  const count = gameCounts[g.id] || 0;
                  return (
                    <div
                      key={g.id}
                      onClick={() => { setActiveGame(g.id); playSound('click', soundEnabled); }}
                      className="bg-white rounded-2xl p-5 border-2 border-slate-200 hover:border-[#E84A27] hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-4 shadow-xs"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="w-11 h-11 rounded-2xl bg-[#1B263B] text-white flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {count} bài
                            </span>
                            {g.badgeTag && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-100 text-amber-800">
                                {g.badgeTag}
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-[11px] font-bold text-[#E84A27] uppercase">{g.levelTag}</div>
                          <h3 className="font-extrabold text-base text-[#1B263B] mt-0.5">{g.num}. {getGameTitle(g)}</h3>
                          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{g.desc}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-extrabold text-[#1B263B]">
                        <span>Vào chơi ngay</span>
                        <ArrowRight className="w-4 h-4 text-[#E84A27]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeGame !== 'home' && (
            <ErrorBoundary
              key={`${activeGame}_${gameRetryKey}`}
              resetKey={`${activeGame}_${gameRetryKey}`}
              label={getGameTitle(currentGameMeta)}
              onReset={() => setGameRetryKey(k => k + 1)}
              onBackHome={() => setActiveGame('home')}
            >
              <Suspense fallback={<GameLoadingFallback title={getGameTitle(currentGameMeta)} />}>
                {activeGame === 'lewis' && (
                  <LewisGame items={filteredByGame.lewis} {...commonGameProps} />
                )}
                {activeGame === 'balance' && (
                  <BalanceGame
                    items={filteredByGame.balance}
                    allAllowedItems={allowedItems.filter(it => it.gameId === 'balance')}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'ir' && (
                  <IRGame items={filteredByGame.ir} {...commonGameProps} />
                )}
                {activeGame === 'isomer' && (
                  <IsomerGame items={filteredByGame.isomer} {...commonGameProps} />
                )}
                {activeGame === 'nomenclature' && (
                  <NomenclatureGame
                    items={filteredByGame.nomenclature}
                    onBackHome={() => setActiveGame('home')}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'hybridization' && (
                  <HybridizationGame items={filteredByGame.hybridization} {...commonGameProps} />
                )}
                {activeGame === 'bingo' && (
                  <BingoGame items={filteredByGame.bingo} {...commonGameProps} />
                )}
                {activeGame === 'drill' && (
                  <DrillGame items={filteredByGame.drill} {...commonGameProps} />
                )}
                {activeGame === 'orbital' && (
                  <OrbitalGame items={filteredByGame.orbital} {...commonGameProps} />
                )}
                {activeGame === 'lab' && (
                  <LabGame items={filteredByGame.lab} {...commonGameProps} />
                )}
                {activeGame === 'electro_eq' && (
                  <ElectroEqGame items={filteredByGame.electro_eq} {...commonGameProps} />
                )}
              </Suspense>
            </ErrorBoundary>
          )}
        </main>
      </div>
    </div>
  );
}
