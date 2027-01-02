import React, { useMemo, useState } from 'react';
import ModalShell from './shared/ModalShell';
import {
  PERIODIC_QUICK_ELEMENTS,
  PERIODIC_CATEGORY_META,
  PERIODIC_GROUP_HEADERS,
  searchPeriodicElements,
} from '../data/periodicTableData';

const PERIODS = [1, 2, 3, 4, 5, 6];

export default function PeriodicTableModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [activeZ, setActiveZ] = useState(26); // Mặc định hiển thị Fe để thấy đầy đủ trường kim loại chuyển tiếp

  const matchingElements = useMemo(
    () => searchPeriodicElements(query, categoryFilter),
    [query, categoryFilter],
  );

  const matchingZSet = useMemo(
    () => new Set(matchingElements.map((el) => el.z)),
    [matchingElements],
  );

  const cellMap = useMemo(() => {
    const map = new Map();
    PERIODIC_QUICK_ELEMENTS.forEach((el) => {
      map.set(`${el.period}-${el.col}`, el);
    });
    return map;
  }, []);

  const activeElement = useMemo(() => {
    const byId = PERIODIC_QUICK_ELEMENTS.find((el) => el.z === activeZ);
    if (byId && (!query.trim() && categoryFilter === 'all')) return byId;
    if (byId && matchingZSet.has(byId.z)) return byId;
    return matchingElements[0] || byId || PERIODIC_QUICK_ELEMENTS[0];
  }, [activeZ, query, categoryFilter, matchingZSet, matchingElements]);

  const activeCatMeta = PERIODIC_CATEGORY_META[activeElement?.category || 'metal'];

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      title="Bảng tuần hoàn tra cứu nhanh (Chu kì 1–6)"
      subtitle="Bấm hoặc di chuột vào nguyên tố bất kỳ – không làm mất tiến độ câu hỏi đang làm"
      maxWidthClass="max-w-6xl"
      testId="periodic-table-modal"
    >
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-3.5 sm:p-5 space-y-4 bg-[#F4F6F9]">
        {/* Thanh tìm kiếm & lọc nhóm */}
        <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              data-testid="pt-modal-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm nhanh theo tên (Sắt, Oxi), kí hiệu (Fe, Cl) hoặc số hiệu Z (26)..."
              className="w-full px-3.5 py-2 rounded-xl border-2 border-slate-200 focus:border-[#E84A27] outline-none text-xs sm:text-sm font-bold text-[#1B263B]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-xl border cursor-pointer transition ${
                categoryFilter === 'all'
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Tất cả ({PERIODIC_QUICK_ELEMENTS.length})
            </button>
            {Object.values(PERIODIC_CATEGORY_META).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-xl border cursor-pointer transition ${
                  categoryFilter === cat.id
                    ? `${cat.badgeCls} ring-2 ring-[#1B263B]/20`
                    : `${cat.badgeCls} opacity-80 hover:opacity-100`
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Thẻ chi tiết nguyên tố đang chọn / di chuột */}
        {activeElement && (
          <div
            data-testid="pt-detail-card"
            className="bg-white rounded-2xl p-3.5 sm:p-4 border-2 border-[#1B263B]/15 shadow-xs grid grid-cols-1 md:grid-cols-12 gap-3 items-center"
          >
            <div className="md:col-span-4 flex items-center gap-3">
              <div className={`w-16 h-16 rounded-2xl border-2 flex flex-col items-center justify-center shrink-0 ${activeCatMeta.cellCls}`}>
                <span className="text-[10px] font-black leading-none">{activeElement.z}</span>
                <span className="text-2xl font-black leading-tight">{activeElement.symbol}</span>
                <span className="text-[9px] font-bold leading-none">{activeElement.atomicMass}</span>
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${activeCatMeta.badgeCls}`}>
                    {activeCatMeta.label}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-extrabold">
                    CK {activeElement.period} · Nhóm {activeElement.group}
                  </span>
                </div>
                <div className="text-sm sm:text-base font-black text-[#1B263B] truncate">
                  {activeElement.name}
                </div>
                <div className="text-xs font-bold text-slate-500">
                  Z = <b className="text-[#E84A27]">{activeElement.z}</b> · Nguyên tử khối TB: <b className="text-[#1B263B]">{activeElement.atomicMass}</b>
                </div>
              </div>
            </div>

            <div className="md:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                <div className="text-[10px] font-extrabold uppercase text-slate-400">Cấu hình electron</div>
                <div className="font-black text-[#1B263B] mt-0.5 break-words">{activeElement.electronConfig}</div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                <div className="text-[10px] font-extrabold uppercase text-slate-400">Độ âm điện (Pauling)</div>
                <div className="font-black text-indigo-700 mt-0.5">
                  {activeElement.electronegativity !== null
                    ? activeElement.electronegativity.toFixed(2).replace('.', ',')
                    : '– (Khí hiếm)'}
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                <div className="text-[10px] font-extrabold uppercase text-slate-400">Số oxi hóa phổ biến</div>
                <div className="font-black text-[#E84A27] mt-0.5 break-words">{activeElement.oxidationStates}</div>
              </div>
            </div>
          </div>
        )}

        {/* Lưới 18 cột (cuộn ngang mượt trên màn hình hẹp < 390px) */}
        <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-2xs overflow-x-auto">
          <div className="min-w-[740px] space-y-1">
            {/* Tiêu đề 18 cột nhóm */}
            <div
              className="grid gap-1 text-center text-[10px] font-extrabold text-slate-400 pb-1"
              style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
            >
              {PERIODIC_GROUP_HEADERS.map((g, idx) => (
                <div key={`${g}_${idx}`}>{g}</div>
              ))}
            </div>

            {PERIODS.map((period) => (
              <div
                key={period}
                className="grid gap-1"
                style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
              >
                {Array.from({ length: 18 }, (_, i) => i + 1).map((col) => {
                  const el = cellMap.get(`${period}-${col}`);
                  if (!el) {
                    return <div key={`${period}-${col}`} className="h-12" />;
                  }
                  const cat = PERIODIC_CATEGORY_META[el.category] || PERIODIC_CATEGORY_META.metal;
                  const isMatch = matchingZSet.has(el.z);
                  const isSelected = activeElement?.z === el.z;
                  return (
                    <button
                      key={el.z}
                      type="button"
                      data-testid={`pt-cell-${el.symbol}`}
                      onClick={() => setActiveZ(el.z)}
                      onMouseEnter={() => setActiveZ(el.z)}
                      onFocus={() => setActiveZ(el.z)}
                      title={`${el.z} · ${el.symbol} (${el.name})`}
                      className={`h-12 rounded-lg border text-center flex flex-col items-center justify-center px-0.5 cursor-pointer transition ${
                        isSelected ? cat.activeCls : cat.cellCls
                      } ${!isMatch ? 'opacity-25' : ''}`}
                    >
                      <span className="text-[9px] font-bold leading-none opacity-75">{el.z}</span>
                      <span className="text-xs font-black leading-tight">{el.symbol}</span>
                      <span className="text-[8px] font-semibold leading-none truncate w-full opacity-80">
                        {el.atomicMass}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}
