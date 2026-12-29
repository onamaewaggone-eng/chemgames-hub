import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Trophy, RotateCcw, Users, CheckCircle2 } from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import QuickCustomQuestionBar from '../shared/QuickCustomQuestionBar';
import { playSound, useGameTimer } from '../../utils/helpers';
import { FEATURES, formatPointsSuffix } from '../../config/features';
import ChemText from '../shared/ChemText';
import { Button } from '../shared/UiKit';

/* ---------- GAME 7: BINGO 4.0 ---------- */
function checkBingoWin(marked) {
  const lines = [[0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15],[0,4,8,12],[1,5,9,13],[2,6,10,14],[3,7,11,15],[0,5,10,15],[3,6,9,12]];
  return lines.find(l => l.every(i => marked.includes(i))) || null;
}

export default function BingoGame({ items, onScore, soundEnabled, teacherMode, isTeacher = false, globalStreak, onResetFilter, gradeFilter = 'all' }) {
  const {
    filteredItems,
    resetCurriculumFilter,
    filterProps,
  } = useCurriculumFilter(items, { gradeFilter });

  const [deckIdx, setDeckIdx] = useState(0);
  const [mode, setMode] = useState('solo');
  const [roomCode] = useState(() => `CH${Math.floor(1000 + Math.random() * 9000)}`);
  const [copied, setCopied] = useState(false);
  const [board, setBoard] = useState([]);
  const [clues, setClues] = useState([]);
  const [step, setStep] = useState(0);
  const [marked, setMarked] = useState([]);
  const [lastMatched, setLastMatched] = useState(null);
  const [wrong, setWrong] = useState(null);
  const [winLine, setWinLine] = useState(null);
  const [localScore, setLocalScore] = useState(0);
  const [scoredIds, setScoredIds] = useState(() => new Set());
  const timer = useGameTimer(180);

  const filterKey = useMemo(() => filteredItems.map((it) => it.id).join('|'), [filteredItems]);
  useEffect(() => { setDeckIdx(0); }, [filterKey]);

  const safeDeckIdx = filteredItems.length > 0 ? Math.min(deckIdx, filteredItems.length - 1) : 0;
  const deck = filteredItems[safeDeckIdx];

  const newGame = useCallback((d) => {
    if (!d) return;
    const arr = [...d.cards].sort(() => Math.random() - 0.5).slice(0, 16);
    setBoard([...arr].sort(() => Math.random() - 0.5));
    setClues([...arr].sort(() => Math.random() - 0.5));
    setStep(0); setMarked([]); setLastMatched(null); setWinLine(null); setWrong(null);
  }, []);

  useEffect(() => { newGame(deck); }, [deck?.id, newGame]);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const cur = clues[step];
  const handleCell = (item, i) => {
    if (winLine || marked.includes(i) || !cur) return;
    if (item.c === cur.c) {
      const nxt = [...marked, i]; setMarked(nxt);
      setLastMatched(item);
      const w = checkBingoWin(nxt);
      const cellKey = `${deck.id}::${item.c}`;
      const bingoKey = `${deck.id}::bingo`;
      if (w) {
        setWinLine(w);
        playSound('bingo', soundEnabled);
        if (!scoredIds.has(bingoKey)) {
          setScoredIds(prev => {
            const next = new Set(prev);
            next.add(cellKey);
            next.add(bingoKey);
            return next;
          });
          if (FEATURES.scoring) {
            setLocalScore(s => s + 50);
          }
          onScore(50, true, { id: cellKey, topic: cur.c, title: cur.c });
        }
      } else {
        playSound('correct', soundEnabled);
        if (!scoredIds.has(cellKey)) {
          setScoredIds(prev => new Set(prev).add(cellKey));
          if (FEATURES.scoring) {
            setLocalScore(s => s + 10);
          }
          onScore(10, true, { id: cellKey, topic: cur.c, title: cur.c });
        }
        setStep(s => s + 1);
      }
    } else {
      playSound('wrong', soundEnabled); onScore(0, false, { id: `${deck.id}::${cur.c}`, topic: cur.c, title: cur.c });
      setWrong(i); setTimeout(() => setWrong(null), 350);
    }
  };

  return (
    <div className="space-y-4">
      <GameHUD
        label={deck ? `Bingo 4.0 • Lớp ${deck.grade}` : 'Bingo 4.0'}
        title={winLine ? '🎉 BINGO!' : `Manh mối #${step + 1}`}
        subtitle={`${marked.length}/16 ô`}
        studentLine={deck ? `Manh mối ${step + 1}/16 · Lớp ${deck.grade}` : 'Bingo 4.0'}
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          filteredItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 min-w-0 max-w-full w-full sm:w-auto">
              <select
                value={safeDeckIdx}
                onChange={(e) => setDeckIdx(Number(e.target.value))}
                className="bg-white/15 text-white text-xs font-bold rounded-xl px-2.5 py-1.5 border border-white/20 outline-none cursor-pointer min-w-0 max-w-full flex-1 sm:flex-none sm:max-w-[260px] truncate"
              >
                {filteredItems.map((d, i) => <option key={d.id} value={i} className="text-slate-900">{d.title}</option>)}
              </select>
              <button onClick={() => setMode(m => m === 'solo' ? 'room' : 'solo')} className="bg-[#C93C1B] text-white text-xs font-bold px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1 shrink-0">
                <Users className="w-3.5 h-3.5" /> {mode === 'solo' ? 'Phòng lớp' : 'Solo'}
              </button>
            </div>
          )
        }
      />

      <CurriculumFilterBar {...filterProps} title="Bộ thẻ theo lớp (SGK KNTT)" />

      <QuickCustomQuestionBar
        gameId="bingo"
        gameTitle="Bingo 4.0"
        teacherMode={teacherMode}
        isTeacher={isTeacher}
        onScore={onScore}
        soundEnabled={soundEnabled}
      />

      {!deck ? (
        <EmptyFilterState onReset={resetCurriculumFilter} />
      ) : (
        <>
          <TeacherPanel enabled={teacherMode} items={filteredItems} currentIndex={safeDeckIdx} onSelectIndex={setDeckIdx} currentItem={deck} />

      {mode === 'room' && (
        <div className="bg-indigo-950 text-white rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
              <div className="text-[13px] uppercase text-indigo-300 font-bold">Mã phòng lớp</div>
              <div className="text-lg font-black tracking-widest text-amber-300">{roomCode}</div>
            </div>
            <div className="text-xs text-indigo-100">
              <div className="font-bold">Chế độ Phòng đấu lớp học (Sẵn sàng)</div>
              <div className="opacity-80">Giáo viên đọc manh mối trên màn chiếu — Học sinh bấm nhanh thẻ 4×4.</div>
            </div>
          </div>
          <button onClick={() => newGame(deck)} className="bg-[#C93C1B] hover:bg-[#AE3215] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer">
            Trộn bảng mới
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
        {!winLine && cur ? (
          <div className="bg-[#1B263B] text-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[13px] uppercase tracking-wider text-amber-300 font-bold">Manh mối hiện tại ({step + 1}/16)</div>
              <div data-testid="bingo-clue-text" className="text-[18px] sm:text-[20px] font-semibold leading-[1.5] mt-0.5">
                <ChemText text={String(cur.q || '').replace(/\s*—\s*[^—]+$/, '.')} />
              </div>
            </div>
            <button
              type="button"
              onClick={() => { setStep(s => (s + 1) % clues.length); playSound('click', soundEnabled); }}
              className="min-h-[44px] bg-white/15 hover:bg-white/25 text-white text-[15px] font-semibold px-4 py-2 rounded-xl shrink-0 cursor-pointer"
            >
              Đổi manh mối
            </button>
          </div>
        ) : winLine ? (
          <div className="bg-[#ECFDF5] border-2 border-[#047857] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-[#047857]">
              <Trophy className="w-7 h-7 text-amber-500 shrink-0" />
              <div>
                <div className="font-bold text-base">CHÚC MỪNG BINGO!{formatPointsSuffix(50)}</div>
                <div className="text-[15px]">Bạn đã hoàn thành 1 hàng 4 ô liên tiếp cực nhanh!</div>
              </div>
            </div>
            <Button variant="primary" size="md" onClick={() => newGame(deck)} leftIcon={<RotateCcw className="w-4 h-4" />}>
              Chơi ván mới
            </Button>
          </div>
        ) : null}

        {lastMatched && !winLine && (
          <div
            data-testid="bingo-last-matched"
            className="rounded-xl bg-[#ECFDF5] border border-emerald-200 px-3.5 py-2 text-[14px] font-bold text-[#047857] flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Đúng: <ChemText text={lastMatched.c} />
              {lastMatched.name ? ` — ${lastMatched.name}` : ''}
            </span>
          </div>
        )}

        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {board.map((item, i) => {
            const isM = marked.includes(i);
            const isW = winLine?.includes(i);
            const isErr = wrong === i;
            return (
              <button
                key={`${item.c}_${i}`}
                type="button"
                onClick={() => handleCell(item, i)}
                className={`min-h-[68px] sm:min-h-[82px] p-2 rounded-2xl border-2 font-medium text-[15px] sm:text-[17px] transition flex flex-col items-center justify-center text-center cursor-pointer select-none ${
                  isW
                    ? 'bg-amber-400 border-amber-600 text-[#1B263B] scale-[1.02] shadow-md'
                    : isM
                    ? 'bg-[#047857] border-[#047857] text-white shadow-xs'
                    : isErr
                    ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                    : 'bg-slate-50 hover:bg-white hover:border-[#1B263B] border-slate-200 text-[#1B263B]'
                }`}
              >
                <span><ChemText text={item.c} /></span>
                {isM && <CheckCircle2 className="w-4 h-4 mt-1 opacity-90" />}
              </button>
            );
          })}
        </div>

        <div className="flex justify-end">
          <Button variant="secondary" size="md" onClick={() => newGame(deck)} leftIcon={<RotateCcw className="w-4 h-4" />}>
            Trộn lại bảng 4×4
          </Button>
        </div>
      </div>
        </>
      )}

      <QuickGuideCard steps={[
        'Đọc manh mối trên thanh xanh đậm và chọn đúng ô hóa chất/khái niệm tương ứng trên bảng 4×4.',
        `Đánh dấu đủ 4 ô thẳng hàng (ngang, dọc hoặc chéo) để nổ BINGO${FEATURES.scoring ? ' và nhận thưởng +50 điểm' : ''}!`
      ]} />
    </div>
  );
}

