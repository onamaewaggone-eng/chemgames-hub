import React, { useState, useMemo, useCallback } from 'react';
import {
  Home, Volume2, VolumeX, Trophy, Flame, Menu, X, Sparkles,
  ArrowRight, Atom, Filter, GraduationCap,
} from './components/Icons';
import { ALL_DATA, GAMES, GRADE_FILTERS } from './data';
import { playSound } from './utils/helpers';
import LewisGame from './components/games/LewisGame';
import BalanceGame from './components/games/BalanceGame';
import IRGame from './components/games/IRGame';
import IsomerGame from './components/games/IsomerGame';
import NomenclatureGame from './components/games/NomenclatureGame';
import HybridizationGame from './components/games/HybridizationGame';
import BingoGame from './components/games/BingoGame';
import DrillGame from './components/games/DrillGame';
import OrbitalGame from './components/games/OrbitalGame';
import LabGame from './components/games/LabGame';
import ElectroEqGame from './components/games/ElectroEqGame';

function getInitialParam(key, fallback, allowed) {
  if (typeof window === 'undefined') return fallback;
  const val = new URLSearchParams(window.location.search).get(key);
  if (!val) return fallback;
  if (allowed && !allowed.includes(val)) return fallback;
  return val;
}

/* ---------- APP SHELL & HUB DASHBOARD ---------- */
export default function App() {
  const [activeGame, setActiveGame] = useState(() => getInitialParam('game', 'home', ['home', ...GAMES.map(g => g.id)]));
  const [gradeFilter, setGradeFilter] = useState(() => getInitialParam('grade', 'all', ['all', '8', '9', '10', '11', '12']));
  const [teacherMode, setTeacherMode] = useState(() => getInitialParam('teacher', '0', ['0', '1']) === '1');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [totalScore, setTotalScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getFilteredItems = useCallback((gameId, gradeOverride) => {
    const gVal = gradeOverride ?? gradeFilter;
    return ALL_DATA.filter(item => {
      if (item.gameId !== gameId) return false;
      if (gVal !== 'all' && String(item.grade) !== gVal) return false;
      return true;
    });
  }, [gradeFilter]);

  const handleGradeChange = (g) => {
    setGradeFilter(g);
    if (activeGame !== 'home' && getFilteredItems(activeGame, g).length === 0) {
      setActiveGame('home');
    }
    playSound('click', soundEnabled);
  };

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
    GAMES.forEach(g => { map[g.id] = getFilteredItems(g.id).length; });
    return map;
  }, [getFilteredItems]);

  // Tự động ẩn các game có 0 bài khi chọn riêng 1 khối lớp (8, 9, 10, 11 hoặc 12)
  const visibleGames = useMemo(() => {
    if (gradeFilter === 'all') return GAMES;
    return GAMES.filter(g => (gameCounts[g.id] || 0) > 0);
  }, [gradeFilter, gameCounts]);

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

  const resetFilters = () => {
    setGradeFilter('all');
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

      {/* Bộ lọc 6 nút Khối lớp trên Sidebar */}
      <div className="p-3 border-b border-white/10 space-y-2 bg-white/[0.03]">
        <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
          <Filter className="w-3 h-3" /> Chọn khối lớp
        </div>
        <div className="grid grid-cols-3 gap-1">
          {GRADE_FILTERS.map(gf => (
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
        <span className="text-slate-300 font-bold">{ALL_DATA.length} học liệu</span>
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
                  : `Đang lọc: ${getGradeLabel(gradeFilter)} (${visibleGames.length} trò chơi khả dụng)`}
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
                    <Sparkles className="w-3.5 h-3.5" /> Bản v4.9 (Full KNTT 8–12) • 11 Trò chơi GDPT 2018 – Kết nối tri thức
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                    Học Hóa học 8–12 qua 11 trò chơi tương tác trực quan
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Chọn khối lớp bên dưới để lọc nhanh học liệu (các game không thuộc lớp sẽ tự động ẩn). Bật <b className="text-amber-300">Chế độ Giáo viên</b> trên thanh tiêu đề để nhảy nhanh bất kỳ bài nào kèm Gợi ý từng bước và Giải thích bản chất.
                  </p>
                </div>
              </div>

              {/* Bộ lọc 6 nút gọn gàng trên Trang chủ */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-slate-500 uppercase mr-1">Khối lớp:</span>
                {GRADE_FILTERS.map(gf => (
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

          {activeGame === 'lewis' && (
            <LewisGame items={getFilteredItems('lewis')} onScore={handleScore} soundEnabled={soundEnabled} teacherMode={teacherMode} globalStreak={streak} onResetFilter={resetFilters} />
          )}
          {activeGame === 'balance' && (
            <BalanceGame items={getFilteredItems('balance')} onScore={handleScore} soundEnabled={soundEnabled} teacherMode={teacherMode} globalStreak={streak} onResetFilter={resetFilters} />
          )}
          {activeGame === 'ir' && (
            <IRGame items={getFilteredItems('ir')} onScore={handleScore} soundEnabled={soundEnabled} teacherMode={teacherMode} globalStreak={streak} onResetFilter={resetFilters} />
          )}
          {activeGame === 'isomer' && (
            <IsomerGame items={getFilteredItems('isomer')} onScore={handleScore} soundEnabled={soundEnabled} teacherMode={teacherMode} globalStreak={streak} onResetFilter={resetFilters} />
          )}
          {activeGame === 'nomenclature' && (
            <NomenclatureGame
              items={getFilteredItems('nomenclature')}
              onScore={handleScore}
              soundEnabled={soundEnabled}
              teacherMode={teacherMode}
              globalStreak={streak}
              onResetFilter={resetFilters}
              onBackHome={() => setActiveGame('home')}
              gradeFilter={gradeFilter}
            />
          )}
          {activeGame === 'hybridization' && (
            <HybridizationGame items={getFilteredItems('hybridization')} onScore={handleScore} soundEnabled={soundEnabled} teacherMode={teacherMode} globalStreak={streak} onResetFilter={resetFilters} />
          )}
          {activeGame === 'bingo' && (
            <BingoGame items={getFilteredItems('bingo')} onScore={handleScore} soundEnabled={soundEnabled} teacherMode={teacherMode} globalStreak={streak} onResetFilter={resetFilters} />
          )}
          {activeGame === 'drill' && (
            <DrillGame items={getFilteredItems('drill')} onScore={handleScore} soundEnabled={soundEnabled} teacherMode={teacherMode} globalStreak={streak} onResetFilter={resetFilters} />
          )}
          {activeGame === 'orbital' && (
            <OrbitalGame items={getFilteredItems('orbital')} onScore={handleScore} soundEnabled={soundEnabled} teacherMode={teacherMode} globalStreak={streak} onResetFilter={resetFilters} />
          )}
          {activeGame === 'lab' && (
            <LabGame items={getFilteredItems('lab')} onScore={handleScore} soundEnabled={soundEnabled} teacherMode={teacherMode} globalStreak={streak} onResetFilter={resetFilters} />
          )}
          {activeGame === 'electro_eq' && (
            <ElectroEqGame items={getFilteredItems('electro_eq')} onScore={handleScore} soundEnabled={soundEnabled} teacherMode={teacherMode} globalStreak={streak} onResetFilter={resetFilters} />
          )}
        </main>
      </div>
    </div>
  );
}