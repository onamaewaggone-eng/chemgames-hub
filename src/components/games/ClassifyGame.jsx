import React, { useState, useMemo, useRef } from 'react';
import { ArrowRight, Check, RotateCcw } from '../Icons';
import { GameHUD, EmptyFilterState } from '../SharedUI';
import CardDragDropBoard from '../shared/CardDragDropBoard';
import ChemText from '../shared/ChemText';
import {
  GRADE8_CLASSIFY_LEVELS,
  GRADE8_PH_SAMPLES,
  buildGrade8ClassifyRound,
  validatePhPlacement,
  getIndicatorColorsForPh,
} from '../../data/classifyData';
import { playSound, useGameTimer } from '../../utils/helpers';
import { useIsStudentView } from '../../utils/worksheetContext';
import { StudentStickyActionBar } from '../shared/StudentMinimalUI';
import ThanhCau from '../shared/ThanhCau';
import { useLuuBaiLam } from '../../utils/luuBaiLam';
import { duocXemDapAn } from '../../utils/xemDapAn';
import { Button, Card, Tabs, FeedbackBanner } from '../shared/UiKit';

const PH_GRADIENT =
  'linear-gradient(90deg, #DC2626 0%, #EA580C 14%, #F59E0B 28%, #84CC16 42%, #22C55E 50%, #06B6D4 64%, #2563EB 78%, #7C3AED 92%, #581C87 100%)';

function PhScalePanel({ soundEnabled, onScore }) {
  const isStudentView = useIsStudentView();
  const [selectedId, setSelectedId] = useState(GRADE8_PH_SAMPLES[0].id);
  const [placements, setPlacements] = useState({}); // { [sampleId]: number }
  const [previewPh, setPreviewPh] = useState(7.0);
  const [submitted, setSubmitted] = useState(false);
  const barRef = useRef(null);

  const placedCount = Object.keys(placements).length;
  const activeSample = GRADE8_PH_SAMPLES.find((s) => s.id === selectedId) || GRADE8_PH_SAMPLES[0];

  const computePhFromClientX = (clientX) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return 7;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(ratio * 140) / 10;
  };

  const placeSampleAt = (sampleId, phVal) => {
    if (submitted) return;
    const clamped = Math.max(0, Math.min(14, Math.round(Number(phVal) * 10) / 10));
    setPlacements((prev) => ({ ...prev, [sampleId]: clamped }));
    setPreviewPh(clamped);
    playSound('click', soundEnabled);
    // Tự chọn mẫu kế tiếp chưa đặt
    const nextUnplaced = GRADE8_PH_SAMPLES.find((s) => s.id !== sampleId && placements[s.id] === undefined);
    if (nextUnplaced) setSelectedId(nextUnplaced.id);
  };

  const handleBarClick = (e) => {
    if (submitted || !selectedId) return;
    const ph = computePhFromClientX(e.clientX);
    placeSampleAt(selectedId, ph);
  };

  const handleDropOnBar = (e) => {
    e.preventDefault();
    if (submitted) return;
    const sid = e.dataTransfer?.getData('text/plain') || selectedId;
    if (!sid) return;
    const ph = computePhFromClientX(e.clientX);
    placeSampleAt(sid, ph);
  };

  const results = useMemo(() => {
    const map = {};
    let right = 0;
    for (const s of GRADE8_PH_SAMPLES) {
      const p = placements[s.id];
      const v = p !== undefined ? validatePhPlacement(s, p) : { ok: false };
      map[s.id] = v;
      if (v.ok) right += 1;
    }
    return { map, right };
  }, [placements]);

  const handleCheck = () => {
    if (placedCount === 0) {
      playSound('wrong', soundEnabled);
      return;
    }
    setSubmitted(true);
    const allOk = results.right === GRADE8_PH_SAMPLES.length;
    if (allOk) {
      playSound('correct', soundEnabled);
      onScore?.(20, true, { id: 'cls_8_ph_scale', topic: 'Thang pH', title: 'Thang pH 0–14' });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: 'cls_8_ph_scale', topic: 'Thang pH', title: 'Thang pH 0–14' });
    }
  };

  const indicators = getIndicatorColorsForPh(previewPh);

  return (
    <Card padding="md" className="space-y-4" data-testid="classify-ph-panel">
      <div className="space-y-1">
        <h3 className="chem-question-text text-[#1B263B]">
          Kéo hoặc chọn từng mẫu thực tế rồi đặt lên Thang pH (0 – 14)
        </h3>
        <p className="text-[14px] text-[#475569]">
          Đã đặt <span className="font-extrabold text-[#1B263B]">{placedCount}/{GRADE8_PH_SAMPLES.length}</span> mẫu.
          Ghi chú: <span className="font-semibold">Giá trị pH trong thực tế thay đổi tùy mẫu</span>.
        </p>
      </div>

      {/* Khay 12 mẫu */}
      <div className="flex flex-wrap gap-2 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-3">
        {GRADE8_PH_SAMPLES.map((s) => {
          const placed = placements[s.id];
          const isSel = selectedId === s.id;
          const res = results.map[s.id];
          const cls = submitted
            ? res?.ok
              ? 'bg-[#ECFDF5] border-[#047857] text-[#047857]'
              : 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
            : isSel
              ? 'bg-[#1B263B] border-[#1B263B] text-white'
              : placed !== undefined
                ? 'bg-[#EFF6FF] border-blue-300 text-[#1D4ED8]'
                : 'bg-white border-slate-300 text-[#1B263B] hover:border-[#1B263B]';
          return (
            <button
              key={s.id}
              type="button"
              draggable={!submitted}
              data-testid={`ph-sample-${s.id}`}
              onDragStart={(e) => {
                setSelectedId(s.id);
                e.dataTransfer?.setData('text/plain', s.id);
              }}
              onClick={() => {
                setSelectedId(s.id);
                if (placed !== undefined) setPreviewPh(placed);
                playSound('click', soundEnabled);
              }}
              className={`min-h-[44px] px-3 py-1.5 rounded-xl border-2 text-[13.5px] font-bold cursor-pointer transition ${cls}`}
            >
              {s.name}
              {placed !== undefined && (
                <span className="ml-1.5 font-extrabold">
                  (pH {String(placed).replace('.', ',')})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Thanh màu thang pH 0 -> 14 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-[13px] font-bold">
          <span className="text-[#B91C1C]">Acid (pH &lt; 7)</span>
          <span className="text-[#047857]">Trung tính (pH = 7)</span>
          <span className="text-[#1D4ED8]">Base (pH &gt; 7)</span>
        </div>

        <div
          ref={barRef}
          data-testid="ph-scale-bar"
          onClick={handleBarClick}
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropOnBar}
          style={{ background: PH_GRADIENT }}
          className="relative h-14 rounded-2xl border-2 border-slate-300 cursor-crosshair select-none"
        >
          {/* Vạch mốc 7 nổi bật */}
          <div
            style={{ left: '50%' }}
            className="absolute top-0 bottom-0 w-1 -ml-0.5 bg-white shadow-sm pointer-events-none"
          />

          {/* Các chấm mẫu đã đặt */}
          {GRADE8_PH_SAMPLES.map((s) => {
            const p = placements[s.id];
            if (p === undefined) return null;
            const leftPct = (p / 14) * 100;
            const res = results.map[s.id];
            return (
              <div
                key={s.id}
                title={`${s.name}: pH ${p}`}
                style={{ left: `${leftPct}%` }}
                className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-md pointer-events-none ${
                  submitted ? (res?.ok ? 'bg-[#047857]' : 'bg-[#B91C1C]') : 'bg-[#1B263B]'
                }`}
              />
            );
          })}
        </div>

        {/* Số mốc 0..14 */}
        <div className="grid grid-cols-15 text-center text-[12px] font-bold text-[#475569]" style={{ gridTemplateColumns: 'repeat(15, minmax(0, 1fr))' }}>
          {Array.from({ length: 15 }, (_, n) => (
            <span key={n} className={n === 7 ? 'text-[#047857] font-extrabold' : ''}>
              {n}
            </span>
          ))}
        </div>

        {/* Thanh trượt phụ chính xác cho điện thoại */}
        {!submitted && activeSample && (
          <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <span className="text-[13px] font-bold text-[#1B263B]">
              Đặt nhanh <span className="text-[#1D4ED8]">{activeSample.name}</span>:
            </span>
            <input
              type="range"
              min="0"
              max="14"
              step="0.5"
              value={previewPh}
              data-testid="ph-quick-slider"
              onChange={(e) => setPreviewPh(Number(e.target.value))}
              className="flex-1 min-w-[120px] accent-[#1B263B]"
            />
            <span className="text-[14px] font-extrabold text-[#1B263B] tabular-nums w-16 text-right">
              pH {String(previewPh).replace('.', ',')}
            </span>
            <Button
              variant="secondary"
              size="sm"
              data-testid="ph-place-btn"
              onClick={() => placeSampleAt(activeSample.id, previewPh)}
            >
              Đặt mốc này
            </Button>
          </div>
        )}
      </div>

      {/* Dải màu quỳ tím & phenolphthalein theo mục 5.3 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" data-testid="ph-indicator-strip">
        <div
          style={{ backgroundColor: indicators.litmus.bg, borderColor: indicators.litmus.border, color: indicators.litmus.text }}
          className="rounded-xl border-2 px-3.5 py-2.5 flex items-center gap-3"
        >
          <span
            style={{ backgroundColor: indicators.litmus.swatch }}
            className="w-6 h-6 rounded-full border border-slate-400 shrink-0"
          />
          <div>
            <div className="text-[14px] font-extrabold">{indicators.litmus.label} (tại pH {String(previewPh).replace('.', ',')})</div>
            <div className="text-[12px] opacity-85">Đỏ khi pH &lt; 5 · Tím từ 5–8 · Xanh khi pH &gt; 8</div>
          </div>
        </div>
        <div
          style={{ backgroundColor: indicators.pheno.bg, borderColor: indicators.pheno.border, color: indicators.pheno.text }}
          className="rounded-xl border-2 px-3.5 py-2.5 flex items-center gap-3"
        >
          <span
            style={{ backgroundColor: indicators.pheno.swatch }}
            className="w-6 h-6 rounded-full border border-slate-400 shrink-0"
          />
          <div>
            <div className="text-[14px] font-extrabold">{indicators.pheno.label}</div>
            <div className="text-[12px] opacity-85">Không màu khi pH &lt; 8,2 · Hồng khi pH ≥ 8,2</div>
          </div>
        </div>
      </div>

      <StudentStickyActionBar isStudentView={isStudentView && !submitted} className="flex flex-wrap items-center gap-2 pt-1">
        {!submitted ? (
          <Button
            variant="primary"
            size="md"
            data-testid="ph-check-btn"
            onClick={handleCheck}
            leftIcon={<Check className="w-4 h-4" />}
          >
            Kiểm tra thang pH
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              setPlacements({});
              setSubmitted(false);
              setSelectedId(GRADE8_PH_SAMPLES[0].id);
            }}
            leftIcon={<RotateCcw className="w-4 h-4" />}
          >
            Làm lại
          </Button>
        )}
      </StudentStickyActionBar>

      {submitted && (() => {
        const canViewPhAnswer = duocXemDapAn({
          laGiaoVien: !isStudentView,
          daDung: results.right === GRADE8_PH_SAMPLES.length,
        });
        return (
        <FeedbackBanner
          tone={results.right === GRADE8_PH_SAMPLES.length ? 'ok' : 'bad'}
          title={`Đúng ${results.right} / ${GRADE8_PH_SAMPLES.length} mẫu`}
          testId="ph-feedback"
        >
          {canViewPhAnswer ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[13.5px]">
            {GRADE8_PH_SAMPLES.map((s) => {
              const r = results.map[s.id];
              const rangeStr =
                s.min === s.max
                  ? `pH ${String(s.min).replace('.', ',')}`
                  : `pH ${String(s.min).replace('.', ',')} – ${String(s.max).replace('.', ',')}`;
              return (
                <div key={s.id} className={r?.ok ? 'text-[#047857]' : 'text-[#B91C1C]'}>
                  {r?.ok ? '✓' : '✗'} <strong>{s.name}</strong>: chuẩn {rangeStr}
                  {placements[s.id] !== undefined ? ` (đặt ${String(placements[s.id]).replace('.', ',')})` : ' (chưa đặt)'}
                </div>
              );
            })}
          </div>
          ) : (
            <p className="text-[13.5px]">Chưa đúng hết, em bấm Làm lại rồi đặt lại các mẫu viền đỏ nhé.</p>
          )}
        </FeedbackBanner>
        );
      })()}
    </Card>
  );
}

export default function ClassifyGame({
  items,
  onScore,
  soundEnabled = true,
  globalStreak = 0,
  onResetFilter,
  gradeFilter = 'all',
}) {
  const isStudentView = useIsStudentView();
  const isGrade9Only =
    String(gradeFilter) === '9' ||
    (Array.isArray(items) && items.length > 0 && items.every((it) => it.grade === 9));

  // Grade 8 state
  const [g8Tab, setG8Tab] = useState('sort'); // 'sort' | 'ph'
  const [g8Level, setG8Level] = useState('easy'); // 'easy' | 'medium' | 'hard'
  const [roundIdx, setRoundIdx] = useState(0);

  // Grade 9 set index (hỗ trợ sẵn cho Lớp 9 Phần 5)
  const g9Sets = useMemo(
    () => (Array.isArray(items) ? items.filter((it) => it.grade === 9 && Array.isArray(it.baskets)) : []),
    [items],
  );
  const [g9Idx, setG9Idx] = useState(0);

  const [placedMap, setPlacedMap] = useState({}); // { [cardId]: basketId }
  const [submitted, setSubmitted] = useState(false);
  const timer = useGameTimer(240);

  const activeRound = useMemo(() => {
    if (isGrade9Only && g9Sets.length > 0) {
      const set = g9Sets[g9Idx % g9Sets.length];
      return {
        id: set.id,
        title: set.title,
        baskets: set.baskets,
        cards: set.cards,
      };
    }
    const r = buildGrade8ClassifyRound(g8Level, roundIdx);
    return {
      id: `${GRADE8_CLASSIFY_LEVELS[g8Level]?.id}_r${roundIdx}`,
      title: GRADE8_CLASSIFY_LEVELS[g8Level]?.label,
      baskets: r.baskets,
      cards: r.cards,
    };
  }, [isGrade9Only, g9Sets, g9Idx, g8Level, roundIdx]);

  const g9ListForStore = useMemo(
    () => (isGrade9Only ? g9Sets : [{ id: `${GRADE8_CLASSIFY_LEVELS[g8Level]?.id}_r0` }, { id: `${GRADE8_CLASSIFY_LEVELS[g8Level]?.id}_r1` }, { id: `${GRADE8_CLASSIFY_LEVELS[g8Level]?.id}_r2` }]),
    [isGrade9Only, g9Sets, g8Level],
  );
  const baiLam = useLuuBaiLam(`classify_${isGrade9Only ? 'g9' : g8Level}`, g9ListForStore);

  React.useEffect(() => {
    if (!activeRound?.id) return;
    const saved = baiLam.getSaved(activeRound.id);
    if (saved) {
      setPlacedMap(saved.placedMap || {});
      setSubmitted(Boolean(saved.submitted));
    } else {
      setPlacedMap({});
      setSubmitted(false);
    }
  }, [activeRound?.id]);

  if (!items || items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const resetSort = () => {
    if (activeRound?.id) baiLam.clearState(activeRound.id);
    setPlacedMap({});
    setSubmitted(false);
  };

  const handlePlace = (cardId, zoneId) => {
    setPlacedMap((prev) => ({ ...prev, [cardId]: zoneId }));
    playSound('click', soundEnabled);
  };

  const handleRemove = (cardId) => {
    setPlacedMap((prev) => {
      const next = { ...prev };
      delete next[cardId];
      return next;
    });
    playSound('click', soundEnabled);
  };

  const trayCards = activeRound.cards.filter((c) => !placedMap[c.id]);
  const correctCount = activeRound.cards.filter((c) => placedMap[c.id] === c.basketId).length;
  const allPlaced = trayCards.length === 0;
  const canViewSortAnswer = duocXemDapAn({
    laGiaoVien: !isStudentView,
    daDung: Boolean(submitted && correctCount === activeRound.cards.length),
  });
  const isSortLocked = Boolean(submitted && (correctCount === activeRound.cards.length || !isStudentView));

  const zones = activeRound.baskets.map((b) => ({
    id: b.id,
    title: b.title,
    cards: activeRound.cards
      .filter((c) => placedMap[c.id] === b.id)
      .map((c) => ({
        id: c.id,
        label: c.label,
        status: submitted ? (c.basketId === b.id ? 'ok' : 'bad') : undefined,
        reason: canViewSortAnswer ? c.reason : undefined,
      })),
  }));

  const handleCheckSort = () => {
    if (!allPlaced) {
      playSound('wrong', soundEnabled);
      return;
    }
    setSubmitted(true);
    const allRight = correctCount === activeRound.cards.length;
    baiLam.recordState(activeRound.id, {
      placedMap: { ...placedMap },
      submitted: true,
      result: allRight ? 'dung' : 'sai',
    });
    if (allRight) {
      playSound('correct', soundEnabled);
      onScore?.(15, true, { id: activeRound.id, topic: 'Phân loại chất', title: activeRound.title });
    } else {
      playSound('wrong', soundEnabled);
      onScore?.(0, false, { id: activeRound.id, topic: 'Phân loại chất', title: activeRound.title });
    }
  };

  return (
    <div className="space-y-4" data-testid="classify-game">
      <GameHUD
        label={isGrade9Only ? 'Lớp 9 • Phân loại hợp chất vô cơ & hữu cơ' : 'Lớp 8 • Phân loại chất & Thang pH'}
        title={isGrade9Only ? activeRound.title : g8Tab === 'ph' ? 'Thang pH (0–14)' : activeRound.title}
        subtitle={isGrade9Only ? `Bộ #${(g9Idx % Math.max(1, g9Sets.length)) + 1} / ${g9Sets.length}` : 'Kéo thả hoặc chạm để xếp vào đúng giỏ'}
        timer={timer}
        score={0}
        streak={globalStreak}
      />

      {/* Thanh chọn chế độ: Lớp 8 có Phân loại + Thang pH; Lớp 9 chỉ có các bộ lớp 9 (ẩn Thang pH và giỏ lớp 8) */}
      {!isGrade9Only ? (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs">
          <Tabs
            value={g8Tab}
            onChange={(next) => {
              setG8Tab(next);
              resetSort();
              playSound('click', soundEnabled);
            }}
            items={[
              { id: 'sort', label: 'Phân loại chất', testId: 'classify-tab-sort' },
              { id: 'ph', label: 'Thang pH (0–14)', testId: 'classify-tab-ph' },
            ]}
          />
          {g8Tab === 'sort' && (
            <div className="flex flex-wrap gap-1.5" data-testid="classify-level-tabs">
              {[
                { id: 'easy', label: 'Dễ' },
                { id: 'medium', label: 'Vừa' },
                { id: 'hard', label: 'Khó' },
              ].map((lv) => (
                <button
                  key={lv.id}
                  type="button"
                  data-testid={`classify-level-${lv.id}`}
                  onClick={() => {
                    setG8Level(lv.id);
                    setRoundIdx(0);
                    resetSort();
                    playSound('click', soundEnabled);
                  }}
                  className={`min-h-[38px] px-3.5 rounded-xl text-[13px] font-extrabold border cursor-pointer transition ${
                    g8Level === lv.id
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {lv.label}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5 bg-white rounded-2xl p-2.5 border border-slate-200 shadow-xs" data-testid="classify-g9-sets">
          {g9Sets.map((s, i) => (
            <button
              key={s.id}
              type="button"
              data-testid={`classify-g9-set-${i}`}
              onClick={() => {
                setG9Idx(i);
                resetSort();
                playSound('click', soundEnabled);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-[13px] font-extrabold border cursor-pointer transition ${
                g9Idx === i
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:bg-slate-100'
              }`}
            >
              {s.shortTitle || s.title}
            </button>
          ))}
        </div>
      )}

      {!isGrade9Only && g8Tab === 'ph' ? (
        <PhScalePanel soundEnabled={soundEnabled} onScore={onScore} />
      ) : (
        <Card padding="md" className="space-y-4">
          <div className="space-y-1">
            <h3 className="chem-question-text text-[#1B263B]">
              Xếp {activeRound.cards.length} chất sau vào đúng giỏ phân loại ({activeRound.title})
            </h3>
            <p className="text-[14px] text-[#475569]">
              Kéo thả thẻ vào giỏ, hoặc chạm chọn thẻ rồi chạm vào giỏ tương ứng.
            </p>
          </div>

          <CardDragDropBoard
            trayCards={trayCards}
            zones={zones}
            onPlaceCard={(cid, zid) => {
              if (!isSortLocked && submitted) setSubmitted(false);
              handlePlace(cid, zid);
            }}
            onRemoveCard={(cid) => {
              if (!isSortLocked && submitted) setSubmitted(false);
              handleRemove(cid);
            }}
            locked={isSortLocked}
            trayTitle={`Còn ${trayCards.length} thẻ chưa xếp:`}
            testIdPrefix="classify"
          />

          <StudentStickyActionBar isStudentView={isStudentView && !isSortLocked} className="flex flex-wrap items-center gap-2 pt-1">
            {!isSortLocked && (
              <Button
                variant="primary"
                size="md"
                disabled={!allPlaced}
                data-testid="classify-check-btn"
                onClick={handleCheckSort}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Kiểm tra ({activeRound.cards.length - trayCards.length}/{activeRound.cards.length})
              </Button>
            )}
          </StudentStickyActionBar>

          <ThanhCau
            index={isGrade9Only ? (g9Idx % Math.max(1, g9Sets.length)) : (roundIdx % g9ListForStore.length)}
            total={g9ListForStore.length}
            statuses={baiLam.statuses}
            onChangeIndex={(nextIdx) => {
              if (isGrade9Only) setG9Idx(nextIdx);
              else setRoundIdx(nextIdx);
            }}
            canRedo={submitted}
            onRedo={resetSort}
            soundEnabled={soundEnabled}
          />

          {submitted && (
            <FeedbackBanner
              tone={correctCount === activeRound.cards.length ? 'ok' : 'bad'}
              title={
                correctCount === activeRound.cards.length
                  ? `Chính xác cả ${activeRound.cards.length}/${activeRound.cards.length} thẻ.`
                  : canViewSortAnswer
                    ? `Đúng ${correctCount}/${activeRound.cards.length} thẻ – Xem lí do ngay dưới các thẻ đỏ`
                    : `Đúng ${correctCount} trên ${activeRound.cards.length} thẻ`
              }
              testId="classify-feedback"
            >
              <p>
                {correctCount === activeRound.cards.length
                  ? 'Bạn đã phân loại chính xác toàn bộ các chất trong lượt này.'
                  : canViewSortAnswer
                    ? 'Các thẻ viền đỏ đang ở nhầm giỏ; đọc lí do một dòng ngay bên dưới mỗi thẻ để ghi nhớ.'
                    : 'Các thẻ viền đỏ đang ở nhầm giỏ, em gỡ ra xếp lại rồi kiểm tra nhé.'}
              </p>
            </FeedbackBanner>
          )}
        </Card>
      )}
    </div>
  );
}
