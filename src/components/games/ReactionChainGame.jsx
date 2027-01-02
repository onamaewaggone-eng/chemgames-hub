import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ArrowRight, Check, RotateCcw, X } from '../Icons';
import { GameHUD, TeacherPanel, EmptyFilterState } from '../SharedUI';
import CurriculumFilterBar, { useCurriculumFilter } from '../CurriculumFilterBar';
import ChemText from '../shared/ChemText';
import {
  buildChainTrayCards,
  evaluateChainSlots,
} from '../../data/reactionChainData';
import { playSound, useGameTimer } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { StudentStickyActionBar } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { Button, Card, Tabs, FeedbackBanner } from '../shared/UiKit';

export default function ReactionChainGame({
  items,
  onScore,
  soundEnabled = true,
  teacherMode = false,
  globalStreak = 0,
  onResetFilter,
  gradeFilter = 'all',
}) {
  const isStudentView = useIsStudentView();
  const { filteredItems, filterProps } = useCurriculumFilter(items, { gradeFilter });

  const [mode, setMode] = useState('easy'); // 'easy' | 'hard'
  const [idx, setIdx] = useState(0);
  const [placedBySlot, setPlacedBySlot] = useState({}); // { [slotIdx]: cardId }
  const [lockedSlots, setLockedSlots] = useState({}); // { [slotIdx]: true }
  const [wrongFlashSlots, setWrongFlashSlots] = useState({}); // { [slotIdx]: true }
  const [wrongCounts, setWrongCounts] = useState({}); // { [slotIdx]: number }
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [dragCardId, setDragCardId] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [checkCount, setCheckCount] = useState(0);

  const returnTimerRef = useRef(null);
  const timer = useGameTimer(300);

  useEffect(() => {
    return () => {
      if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    };
  }, []);

  const pool = filteredItems.length > 0 ? filteredItems : (items || []);
  const baiLam = useLuuBaiLam('reaction_chain', pool);
  const safeIdx = Math.min(idx, Math.max(0, pool.length - 1));
  const chain = pool[safeIdx] || pool[0];
  const currentChainId = chain?.id || '';

  useEffect(() => {
    if (!currentChainId) return;
    baiLam.setLastPosition(currentChainId, safeIdx);
    const saved = baiLam.getSaved(currentChainId);
    if (saved) {
      setPlacedBySlot(saved.placedBySlot || {});
      setLockedSlots(saved.lockedSlots || {});
      setWrongFlashSlots({});
      setWrongCounts(saved.wrongCounts || {});
      setSelectedCardId(null);
      setDragCardId(null);
      setCompleted(Boolean(saved.completed));
      setCheckCount(saved.checkCount ?? 0);
    } else {
      setPlacedBySlot({});
      setLockedSlots({});
      setWrongFlashSlots({});
      setWrongCounts({});
      setSelectedCardId(null);
      setDragCardId(null);
      setCompleted(false);
      setCheckCount(0);
    }
  }, [currentChainId]);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const allCards = useMemo(() => buildChainTrayCards(chain), [chain]);
  const cardById = useMemo(
    () => Object.fromEntries(allCards.map((c) => [c.id, c])),
    [allCards],
  );

  const resetChain = () => {
    if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    if (chain?.id) baiLam.clearState(chain.id);
    setPlacedBySlot({});
    setLockedSlots({});
    setWrongFlashSlots({});
    setWrongCounts({});
    setSelectedCardId(null);
    setDragCardId(null);
    setCompleted(false);
    setCheckCount(0);
  };

  const jump = (nextIdx) => {
    const clamped = Math.max(0, Math.min(Number(nextIdx) || 0, Math.max(0, pool.length - 1)));
    setIdx(clamped);
    playSound('click', soundEnabled);
  };

  const usedCardIds = new Set(Object.values(placedBySlot).filter(Boolean));
  const trayCards = allCards.filter((c) => !usedCardIds.has(c.id));

  const placeCardIntoSlot = (cardId, slotIdx) => {
    if (completed || lockedSlots[slotIdx] || !cardId) return;
    setPlacedBySlot((prev) => {
      const next = { ...prev };
      // Gỡ cardId khỏi ô cũ (nếu chưa khóa)
      for (const [k, v] of Object.entries(next)) {
        if (v === cardId && !lockedSlots[Number(k)]) {
          delete next[k];
        }
      }
      next[slotIdx] = cardId;
      return next;
    });
    setWrongFlashSlots((prev) => {
      if (!prev[slotIdx]) return prev;
      const next = { ...prev };
      delete next[slotIdx];
      return next;
    });
    setSelectedCardId(null);
    setDragCardId(null);
    playSound('click', soundEnabled);
  };

  const placeCardIntoFirstEmptySlot = (cardId) => {
    if (completed || !cardId) return;
    for (let slotIdx = 1; slotIdx < chain.substances.length; slotIdx += 1) {
      if (!lockedSlots[slotIdx] && !placedBySlot[slotIdx]) {
        placeCardIntoSlot(cardId, slotIdx);
        return;
      }
    }
    setSelectedCardId((prev) => (prev === cardId ? null : cardId));
    playSound('click', soundEnabled);
  };
  const removeCardFromSlot = (slotIdx) => {
    if (completed || lockedSlots[slotIdx]) return;
    setPlacedBySlot((prev) => {
      const next = { ...prev };
      delete next[slotIdx];
      return next;
    });
    playSound('click', soundEnabled);
  };

  const handleCheck = () => {
    const { results, allCorrect } = evaluateChainSlots(chain, placedBySlot, cardById);
    setCheckCount((c) => c + 1);

    const nextLocked = { ...lockedSlots };
    const nextWrongFlash = {};
    const nextWrongCounts = { ...wrongCounts };
    const wrongSlotsToReturn = [];

    for (let slotIdx = 1; slotIdx < chain.substances.length; slotIdx += 1) {
      if (nextLocked[slotIdx]) continue;
      if (results[slotIdx]?.ok) {
        nextLocked[slotIdx] = true;
      } else if (results[slotIdx]?.filled) {
        nextWrongFlash[slotIdx] = true;
        nextWrongCounts[slotIdx] = (nextWrongCounts[slotIdx] || 0) + 1;
        wrongSlotsToReturn.push(slotIdx);
      }
    }

    setLockedSlots(nextLocked);
    setWrongFlashSlots(nextWrongFlash);
    setWrongCounts(nextWrongCounts);

    if (allCorrect) {
      setCompleted(true);
      baiLam.recordState(chain.id, {
        placedBySlot: { ...placedBySlot },
        lockedSlots: nextLocked,
        wrongCounts: nextWrongCounts,
        completed: true,
        checkCount: checkCount + 1,
        result: 'dung',
      });
      playSound('correct', soundEnabled);
      onScore?.(20, true, { id: chain.id, topic: 'Chuỗi chuyển hóa', title: chain.title });
    } else {
      baiLam.recordState(chain.id, {
        placedBySlot: { ...placedBySlot },
        lockedSlots: nextLocked,
        wrongCounts: nextWrongCounts,
        completed: false,
        checkCount: checkCount + 1,
        result: 'sai',
      });
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: chain.id, topic: 'Chuỗi chuyển hóa', title: chain.title });
      if (wrongSlotsToReturn.length > 0) {
        if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
        returnTimerRef.current = setTimeout(() => {
          setPlacedBySlot((prev) => {
            const next = { ...prev };
            for (const s of wrongSlotsToReturn) {
              delete next[s];
            }
            return next;
          });
          setWrongFlashSlots({});
        }, 1000);
      }
    }
  };

  const handleTeacherSample = () => {
    if (returnTimerRef.current) clearTimeout(returnTimerRef.current);
    const used = new Set();
    const placed = {};
    const locked = {};
    for (let slotIdx = 1; slotIdx < chain.substances.length; slotIdx += 1) {
      const target = chain.substances[slotIdx];
      const match = allCards.find((c) => c.formula === target && !used.has(c.id));
      if (match) {
        used.add(match.id);
        placed[slotIdx] = match.id;
        locked[slotIdx] = true;
      }
    }
    setPlacedBySlot(placed);
    setLockedSlots(locked);
    setWrongFlashSlots({});
    setCompleted(true);
    playSound('snap', soundEnabled);
  };

  const filledCount = Object.keys(placedBySlot).length;
  const totalMissing = chain.substances.length - 1;

  return (
    <div className="space-y-4" data-testid="reaction-chain-game">
      <GameHUD
        label={`Lớp 9 • Chuỗi chuyển hóa (#${safeIdx + 1} / ${pool.length})`}
        title={completed ? chain.title : `Chuỗi #${safeIdx + 1} / ${pool.length}`}
        subtitle={`Mức ${mode === 'easy' ? 'Dễ (hiện điều kiện)' : 'Khó (ẩn điều kiện)'}`}
        timer={timer}
        score={0}
        streak={globalStreak}
      />

      <CurriculumFilterBar {...filterProps} title="Lọc chuỗi chuyển hóa theo chương / bài" />

      <div className="bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2">
        <Tabs
          value={mode}
          onChange={(next) => {
            setMode(next);
            resetChain();
            playSound('click', soundEnabled);
          }}
          items={[
            { id: 'easy', label: 'Mức Dễ (hiện điều kiện)', testId: 'chain-mode-easy' },
            { id: 'hard', label: 'Mức Khó (ẩn điều kiện ?)', testId: 'chain-mode-hard' },
          ]}
        />
        <span className="text-[13px] font-bold text-[#475569]">
          Đã điền {filledCount}/{totalMissing} ô
        </span>
      </div>

      <TeacherPanel
        enabled={teacherMode}
        items={pool}
        currentIndex={safeIdx}
        onSelectIndex={jump}
        currentItem={chain}
        studentAnswered={completed}
        hideTitleUntilAnswered
      />

      <Card padding="md" className="space-y-4 pb-6">
        <div className="space-y-1">
          <h3 className="chem-question-text text-[#1B263B]" data-testid="chain-title">
            {completed
              ? `Hoàn thành chuỗi chuyển hóa: ${chain.title}`
              : `Hoàn thành chuỗi chuyển hóa #${safeIdx + 1}`}
          </h3>
          <p className="text-[14px] text-[#475569]">
            Chất đầu tiên đã cho sẵn. Bấm thẻ ở khay để điền vào ô trống đầu tiên (hoặc kéo thả vào ô), bấm vào ô đã điền để trả thẻ về khay.
          </p>
        </div>

        {/* Sơ đồ chuỗi: xếp dọc trên 390px; ở 1366px chuỗi <= 5 chất vừa 1 hàng, > 5 chia 2 hàng cân */}
        <div
          data-testid="chain-slots-container"
          className={`bg-[#F8FAFC] border border-slate-200 rounded-2xl p-3 sm:p-4 flex flex-col md:flex-row items-center justify-center gap-1.5 sm:gap-2 ${
            chain.substances.length <= 5 ? 'md:flex-nowrap' : 'md:flex-wrap'
          }`}
        >
          {chain.substances.map((sub, slotIdx) => {
            const isFirst = slotIdx === 0;
            const arrow = slotIdx > 0 ? chain.arrows[slotIdx - 1] : null;
            const placedCard = placedBySlot[slotIdx] ? cardById[placedBySlot[slotIdx]] : null;
            const isLocked = Boolean(lockedSlots[slotIdx]);
            const isWrong = Boolean(wrongFlashSlots[slotIdx]);
            const showCondition =
              mode === 'easy' ||
              completed ||
              isLocked ||
              (wrongCounts[slotIdx] || 0) >= 2 ||
              (mode === 'hard' && checkCount > 0 && isWrong);

            return (
              <React.Fragment key={`slot-${slotIdx}`}>
                {arrow && (
                  <div
                    className="flex flex-col items-center justify-center px-1 py-0.5 text-center shrink-0"
                    data-testid={`chain-arrow-${slotIdx}`}
                  >
                    <span
                      className={`text-[11.5px] font-bold px-1.5 py-0.5 rounded-lg border mb-0.5 max-w-[112px] leading-tight ${
                        showCondition
                          ? 'bg-[#FFFBEB] border-amber-300 text-[#92400E]'
                          : 'bg-slate-100 border-slate-300 text-[#475569]'
                      }`}
                    >
                      {showCondition ? <ChemText text={arrow.condition} /> : '?'}
                    </span>
                    <span className="md:hidden text-lg font-extrabold text-[#1B263B] leading-none">↓</span>
                    <span className="hidden md:inline text-lg font-extrabold text-[#1B263B] leading-none">→</span>
                  </div>
                )}

                {isFirst ? (
                  <div
                    data-testid="chain-slot-0"
                    className="min-h-[48px] min-w-[76px] px-3 py-2 rounded-2xl bg-[#1B263B] text-white font-extrabold text-[15px] flex items-center justify-center whitespace-nowrap shadow-xs shrink-0"
                  >
                    <ChemText text={sub} />
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div
                      data-testid={`chain-slot-${slotIdx}`}
                      onDragOver={(e) => {
                        if (!completed && !isLocked) e.preventDefault();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const cid = e.dataTransfer?.getData('text/plain') || dragCardId;
                        if (cid) placeCardIntoSlot(cid, slotIdx);
                      }}
                      onClick={() => {
                        if (completed || isLocked) return;
                        if (selectedCardId) {
                          placeCardIntoSlot(selectedCardId, slotIdx);
                        } else if (placedCard) {
                          removeCardFromSlot(slotIdx);
                        }
                      }}
                      className={`min-h-[48px] min-w-[84px] px-2.5 py-1.5 rounded-2xl border-2 flex items-center justify-center gap-1 transition ${
                        isLocked
                          ? 'bg-[#ECFDF5] border-[#047857] text-[#047857]'
                          : isWrong
                            ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                            : placedCard
                              ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1B263B] cursor-pointer hover:bg-blue-100/70'
                              : selectedCardId
                                ? 'bg-white border-[#C93C1B] border-dashed cursor-pointer hover:bg-orange-50/40'
                                : 'bg-white border-slate-300 border-dashed text-slate-400'
                      }`}
                    >
                      {placedCard ? (
                        <>
                          <span className="font-extrabold text-[15px] whitespace-nowrap">
                            <ChemText text={placedCard.formula} />
                          </span>
                          {!isLocked && !completed && (
                            <button
                              type="button"
                              aria-label={`Bỏ chất khỏi ô ${slotIdx + 1}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                removeCardFromSlot(slotIdx);
                              }}
                              className="p-1 rounded-lg hover:bg-white/80 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </>
                      ) : (
                        <span className="text-[13px] font-bold">Ô #{slotIdx + 1}</span>
                      )}
                    </div>

                    {/* Gợi ý sau lần sai thứ 2: điều kiện mũi tên đi vào ô đó */}
                    {!isLocked && (wrongCounts[slotIdx] || 0) >= 2 && arrow && (
                      <div
                        data-testid={`chain-hint-${slotIdx}`}
                        className="text-[12px] font-bold text-[#92400E] bg-[#FFFBEB] border border-amber-200 rounded-lg px-2 py-0.5 text-center max-w-[180px]"
                      >
                        Gợi ý: <ChemText text={arrow.condition} />
                      </div>
                    )}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Khay thẻ chất: luôn nằm gọn trong luồng trang để không đè lên thanh nút Kiểm tra trên 390px */}
        {!completed && (
          <div
            data-testid="chain-tray"
            className="rounded-2xl border-2 border-slate-300 bg-white p-3 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13px] font-bold text-[#475569]">
                Khay thẻ chất (gồm các chất cần điền và thẻ nhiễu):
              </span>
              {selectedCardId && (
                <span className="text-[12.5px] font-extrabold text-[#C93C1B]">
                  Đã chọn thẻ – bấm vào ô trống để đặt
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {trayCards.map((card) => {
                const isSel = selectedCardId === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    draggable
                    data-testid={`chain-card-${card.id}`}
                    data-formula={card.formula}
                    onDragStart={(e) => {
                      setDragCardId(card.id);
                      e.dataTransfer?.setData('text/plain', card.id);
                    }}
                    onDragEnd={() => setDragCardId(null)}
                    onClick={() => {
                      placeCardIntoFirstEmptySlot(card.id);
                    }}
                    className={`min-h-[44px] px-3.5 py-2 rounded-xl border-2 text-[15px] font-extrabold whitespace-nowrap cursor-pointer transition select-none ${
                      isSel
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-slate-50 text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
                    }`}
                  >
                    <ChemText text={card.formula} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Thanh nút hành động */}
        <StudentStickyActionBar isStudentView={isStudentView && !completed} className="flex flex-wrap items-center gap-2 pt-1">
          {!completed && (
            <Button
              variant="primary"
              size="md"
              disabled={filledCount === 0}
              data-testid="chain-check-btn"
              onClick={handleCheck}
              leftIcon={<Check className="w-4 h-4" />}
            >
              Kiểm tra
            </Button>
          )}
          <Button
            variant="secondary"
            size="md"
            data-testid="chain-reset-btn"
            onClick={() => {
              resetChain();
              playSound('click', soundEnabled);
            }}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Làm lại
          </Button>
          {teacherMode && !isStudentView && !completed && (
            <Button variant="amber" size="md" data-testid="chain-sample-btn" onClick={handleTeacherSample}>
              Đáp án mẫu
            </Button>
          )}
        </StudentStickyActionBar>

        <ThanhCau
          index={safeIdx}
          total={pool.length}
          statuses={baiLam.statuses}
          onChangeIndex={jump}
          canRedo={completed || checkCount > 0}
          onRedo={resetChain}
          soundEnabled={soundEnabled}
        />

        {/* Khi hoàn thành: hiện đủ phương trình dưới từng mũi tên */}
        {completed && (
          <FeedbackBanner
            tone="ok"
            title={`Hoàn thành chuỗi: ${chain.title}!`}
            testId="chain-completed-panel"
          >
            <div className="space-y-2 pt-1">
              {chain.arrows.map((ar, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-white border border-emerald-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[#1B263B]"
                >
                  <span className="font-extrabold text-[15px]">
                    ({i + 1}) <ChemText text={ar.equation} />
                  </span>
                  <span className="text-[13px] font-semibold text-[#92400E] bg-[#FFFBEB] px-2 py-0.5 rounded-lg border border-amber-200">
                    <ChemText text={ar.condition} />
                  </span>
                </div>
              ))}
            </div>
          </FeedbackBanner>
        )}
      </Card>
    </div>
  );
}
