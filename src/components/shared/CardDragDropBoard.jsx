import React, { useState } from 'react';
import ChemText from './ChemText';
import { X } from '../Icons';

/**
 * Khung kéo thả thẻ dùng chung cho Lớp 8 (Phân loại chất) và Lớp 9 (Chuỗi chuyển hóa).
 * Hỗ trợ cả kéo thả HTML5 (máy tính) và chạm thẻ -> chạm ô/giỏ (điện thoại & bàn phím).
 */
export default function CardDragDropBoard({
  trayCards = [], // [{ id, label, subLabel?, disabled? }]
  zones = [], // [{ id, title, subtitle?, cards: [{ id, label, status?: 'ok'|'bad', reason? }], maxCards? }]
  onPlaceCard, // (cardId, zoneId) => void
  onRemoveCard, // (cardId, zoneId) => void
  locked = false,
  trayTitle = 'Chọn hoặc kéo thẻ vào đúng vị trí:',
  zonesClassName = 'grid grid-cols-1 sm:grid-cols-2 gap-3',
  stickyTrayOnMobile = false,
  testIdPrefix = 'dnd',
}) {
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [dragCardId, setDragCardId] = useState(null);
  const [dragOverZone, setDragOverZone] = useState(null);

  const handleZoneActivate = (zoneId) => {
    if (locked || !selectedCardId) return;
    onPlaceCard?.(selectedCardId, zoneId);
    setSelectedCardId(null);
  };

  const handleDropOnZone = (zoneId, e) => {
    e.preventDefault();
    setDragOverZone(null);
    if (locked) return;
    const droppedId = e.dataTransfer?.getData('text/plain') || dragCardId;
    if (droppedId) {
      onPlaceCard?.(droppedId, zoneId);
    }
    setDragCardId(null);
    setSelectedCardId(null);
  };

  const trayBox = (
    <div
      data-testid={`${testIdPrefix}-tray`}
      className={`rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3 space-y-2 ${
        stickyTrayOnMobile ? 'sticky bottom-2 z-20 shadow-md sm:static sm:shadow-none' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[13px] font-bold text-[#475569]">{trayTitle}</span>
        {selectedCardId && !locked && (
          <span className="text-[12px] font-bold text-[#C93C1B]">
            Đang chọn thẻ — bấm vào ô đích để đặt
          </span>
        )}
      </div>

      {trayCards.length === 0 ? (
        <div className="text-[13px] text-[#047857] font-semibold py-1">
          Đã xếp hết tất cả các thẻ. Hãy bấm Kiểm tra!
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {trayCards.map((card) => {
            const isSel = selectedCardId === card.id;
            return (
              <button
                key={card.id}
                type="button"
                disabled={locked || card.disabled}
                draggable={!locked && !card.disabled}
                data-testid={`${testIdPrefix}-card-${card.id}`}
                onDragStart={(e) => {
                  setDragCardId(card.id);
                  e.dataTransfer?.setData('text/plain', card.id);
                }}
                onDragEnd={() => {
                  setDragCardId(null);
                  setDragOverZone(null);
                }}
                onClick={() => {
                  if (locked) return;
                  setSelectedCardId((prev) => (prev === card.id ? null : card.id));
                }}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl border-2 text-[15px] font-extrabold whitespace-nowrap cursor-pointer transition select-none ${
                  isSel
                    ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-sm'
                    : 'bg-white text-[#1B263B] border-slate-300 hover:border-[#1B263B]'
                }`}
              >
                <ChemText text={card.label} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-3" data-testid={`${testIdPrefix}-board`}>
      {!stickyTrayOnMobile && trayBox}

      <div className={zonesClassName}>
        {zones.map((zone) => {
          const isOver = dragOverZone === zone.id;
          const canTap = !locked && Boolean(selectedCardId);
          return (
            <div
              key={zone.id}
              data-testid={`${testIdPrefix}-zone-${zone.id}`}
              onDragOver={(e) => {
                if (locked) return;
                e.preventDefault();
                setDragOverZone(zone.id);
              }}
              onDragLeave={() => setDragOverZone((prev) => (prev === zone.id ? null : prev))}
              onDrop={(e) => handleDropOnZone(zone.id, e)}
              onClick={() => handleZoneActivate(zone.id)}
              className={`rounded-2xl border-2 p-3 min-h-[104px] transition flex flex-col gap-2 ${
                isOver
                  ? 'bg-[#EFF6FF] border-[#1D4ED8] border-dashed'
                  : canTap
                    ? 'bg-white border-[#1B263B]/50 border-dashed cursor-pointer hover:bg-slate-50'
                    : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2 border-b border-slate-100 pb-1.5">
                <div className="text-[15px] font-extrabold text-[#1B263B]">
                  <ChemText text={zone.title} />
                </div>
                {zone.subtitle && (
                  <span className="text-[12px] font-semibold text-[#475569]">{zone.subtitle}</span>
                )}
              </div>

              {zone.cards.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-[13px] text-slate-400 font-medium py-2">
                  {canTap ? 'Bấm vào đây để thả thẻ' : 'Kéo hoặc chọn thẻ đặt vào đây'}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {zone.cards.map((c) => {
                    const cls =
                      c.status === 'ok'
                        ? 'bg-[#ECFDF5] border-[#047857] text-[#047857]'
                        : c.status === 'bad'
                          ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                          : 'bg-[#EFF6FF] border-blue-300 text-[#1B263B]';
                    return (
                      <div key={c.id} className="w-full sm:w-auto flex flex-col gap-1">
                        <div
                          className={`inline-flex items-center justify-between gap-1.5 min-h-[40px] px-3 py-1 rounded-xl border-2 text-[14px] font-extrabold whitespace-nowrap ${cls}`}
                        >
                          <span>
                            <ChemText text={c.label} />
                          </span>
                          {!locked && (
                            <button
                              type="button"
                              aria-label={`Bỏ thẻ ${c.label}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                onRemoveCard?.(c.id, zone.id);
                              }}
                              className="p-1 rounded-lg hover:bg-white/70 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        {c.status === 'bad' && c.reason && (
                          <div className="text-[12.5px] font-semibold text-[#B91C1C] leading-snug max-w-[260px]">
                            <ChemText text={c.reason} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {stickyTrayOnMobile && trayBox}
    </div>
  );
}
