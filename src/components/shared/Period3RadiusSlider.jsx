import React, { useState } from 'react';
import { Sliders, ChevronDown } from '../Icons';
import { PERIOD3_RADIUS_DATA, PERIOD3_RADIUS_NOTE } from '../../data/interactiveSlidersData';
import { playSound } from '../../utils/helpers';
import { useIsNarrowViewport } from '../../utils/useIsNarrowViewport';
import { AtomBall, ChemSvgLabel, useSvgUid } from './ChemSvgPrimitives';
import { CHEM_INK } from '../../config/chemVisualPalette';
import { HinhChuKi3Svg } from './Grade10TheoryDiagrams';
import Period3CompoundsPanel from './Period3CompoundsPanel';
import GroupTrendsSlider from './GroupTrendsSlider';
import PeriodicQuickDrills from './PeriodicQuickDrills';

const HUB_TABS = [
  { id: 'radius', label: '1. Bán kính & χ' },
  { id: 'oxide', label: '2. Oxide cao nhất' },
  { id: 'hydroxide', label: '3. Hydroxide cao nhất' },
  { id: 'hydride', label: '4. HC khí với H' },
  { id: 'groups', label: '5. Nhóm A (IA/IIA/VIIA/VIA)' },
  { id: 'drills', label: '6. Luyện bẫy nhanh (16 câu)' },
];

function formatComma(val) {
  return String(val).replace('.', ',');
}

function getDotsOnCircle(cx, cy, r, count, offsetDeg = -90) {
  const pts = [];
  for (let i = 0; i < count; i += 1) {
    const rad = ((offsetDeg + (360 / count) * i) * Math.PI) / 180;
    pts.push({
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    });
  }
  return pts;
}

const NUCLEUS_COLORS = ['#F59E0B', '#EA580C', '#E84A27', '#DC2626', '#B91C1C', '#991B1B', '#1B263B'];

/**
 * Thanh trượt tương tác Chương 2 (Mục 4 — Bảng tuần hoàn):
 * So sánh Chu kì 3 (Na → Cl): cùng 3 lớp electron nhưng bán kính co nhỏ khi Z tăng.
 */
const Period3RadiusSlider = React.memo(function Period3RadiusSlider({
  soundEnabled = false,
  defaultExpanded = false,
  initialTab = 'radius',
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [selectedZ, setSelectedZ] = useState(11);
  const isNarrow = useIsNarrowViewport();
  const arrowMarkerId = useSvgUid('p3pull');

  if (!expanded) {
    return (
      <div
        data-testid="period3-radius-slider-card"
        className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
      >
        <button
          type="button"
          data-testid="period3-radius-slider-toggle"
          onClick={() => {
            setExpanded(true);
            playSound('click', soundEnabled);
          }}
          className="w-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-50 transition"
        >
          <span className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#1B263B]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-[#E84A27] border border-orange-200 text-[11px] font-extrabold shrink-0">
              <Sliders className="w-3 h-3" /> Hub Thanh trượt &amp; Bẫy Hóa 10
            </span>
            <span>Chu kì 3 · Oxide · Hydroxide · HC khí · Nhóm A</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#E84A27] shrink-0">
            <span>Mở Hub 6 chuyên đề</span>
            <ChevronDown className="w-3.5 h-3.5 transition-transform" />
          </span>
        </button>
      </div>
    );
  }

  const elIdx = Math.max(0, PERIOD3_RADIUS_DATA.findIndex((item) => item.z === selectedZ));
  const current = PERIOD3_RADIUS_DATA[elIdx] || PERIOD3_RADIUS_DATA[0];
  const naRef = PERIOD3_RADIUS_DATA[0];

  // Vòng Bohr (tỉ lệ bán kính mượt theo radiusPm)
  const r1 = isNarrow ? 24 : 26;
  const r2 = isNarrow ? 43 : 46;
  const r3Max = isNarrow ? 74 : 80;
  const r3Min = isNarrow ? 54 : 58;
  const radiusNorm = (current.radiusPm - 79) / (190 - 79);
  const r3 = Math.round((r3Min + radiusNorm * (r3Max - r3Min)) * 10) / 10;

  const cx = isNarrow ? 170 : 136;
  const cy = isNarrow ? 90 : 94;

  const kDots = getDotsOnCircle(cx, cy, r1, 2, -90);
  const lDots = getDotsOnCircle(cx, cy, r2, 8, -90);
  const mDots = getDotsOnCircle(cx, cy, r3, current.outerElectrons, -90);

  const pullRatio = (current.z - 11) / 6; // 0 (Na) → 1 (Cl)
  const arrowStrokeW = +(1.5 + pullRatio * 1.8).toFixed(2);
  const arrowOpacity = +(0.45 + pullRatio * 0.5).toFixed(2);
  const nucleusFill = NUCLEUS_COLORS[elIdx] || '#C93C1B';

  // Tỉ lệ phần trăm cho 2 thanh chỉ số ngược chiều
  const radiusPct = Math.round((current.radiusPm / 190) * 100);
  const enPct = Math.round((current.en / 3.2) * 100);

  // So sánh kích thước cầu hai nguyên tử theo ĐÚNG MỘT TỈ LỆ bán kính (px/pm)
  const cmpRefR = isNarrow ? 48 : 44;
  const cmpCurR = Math.round((current.radiusPm / naRef.radiusPm) * cmpRefR * 10) / 10;

  const pullAngles = [45, 135, 225, 315];

  return (
    <div
      data-testid="period3-radius-slider-card"
      className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
    >
      <button
        type="button"
        data-testid="period3-radius-slider-toggle"
        onClick={() => {
          setExpanded((v) => !v);
          playSound('click', soundEnabled);
        }}
        className="w-full px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-left cursor-pointer hover:bg-slate-50 transition"
      >
        <span className="flex flex-wrap items-center gap-2 text-xs font-extrabold text-[#1B263B]">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-50 text-[#E84A27] border border-orange-200 text-[11px] font-extrabold shrink-0">
            <Sliders className="w-3 h-3" /> Hub Thanh trượt &amp; Bẫy Hóa 10
          </span>
          <span>Chu kì 3 · Oxide · Hydroxide · HC khí · Nhóm A</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#E84A27] shrink-0">
          <span>Thu gọn</span>
          <ChevronDown className="w-3.5 h-3.5 transition-transform rotate-180" />
        </span>
      </button>

      {expanded && (
        <div
          data-testid="period3-radius-slider-body"
          className="px-4 pb-4 pt-3 border-t border-slate-200 bg-[#F4F6F9] space-y-3"
        >
          {/* Thanh 6 sub-tab gọn gàng của Hub Chương 2 */}
          <div className="flex flex-wrap gap-1.5" data-testid="p3-hub-tabs">
            {HUB_TABS.map((t) => {
              const active = t.id === activeTab;
              return (
                <button
                  key={t.id}
                  type="button"
                  data-testid={`p3-hub-tab-${t.id}`}
                  onClick={() => {
                    setActiveTab(t.id);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer transition ${
                    active
                      ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                      : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'oxide' && (
            <Period3CompoundsPanel
              mode="oxide"
              selectedZ={selectedZ}
              onSelectZ={setSelectedZ}
              soundEnabled={soundEnabled}
            />
          )}

          {activeTab === 'hydroxide' && (
            <Period3CompoundsPanel
              mode="hydroxide"
              selectedZ={selectedZ}
              onSelectZ={setSelectedZ}
              soundEnabled={soundEnabled}
            />
          )}

          {activeTab === 'hydride' && (
            <Period3CompoundsPanel
              mode="hydride"
              selectedZ={selectedZ}
              onSelectZ={setSelectedZ}
              soundEnabled={soundEnabled}
            />
          )}

          {activeTab === 'groups' && <GroupTrendsSlider soundEnabled={soundEnabled} />}

          {activeTab === 'drills' && <PeriodicQuickDrills soundEnabled={soundEnabled} />}

          {activeTab === 'radius' && (
            <div className="space-y-3" data-testid="p3-tab-radius-panel">
          {/* Thanh chọn nhanh Na → Cl + Slider Z = 11 → 17 */}
          <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {PERIOD3_RADIUS_DATA.map((el) => {
                  const active = el.z === current.z;
                  return (
                    <button
                      key={el.symbol}
                      type="button"
                      data-testid={`p3-pill-${el.symbol}`}
                      onClick={() => {
                        setSelectedZ(el.z);
                        playSound('click', soundEnabled);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border cursor-pointer transition ${
                        active
                          ? 'bg-[#1B263B] text-white border-[#1B263B]'
                          : 'bg-slate-50 text-[#1B263B] border-slate-200 hover:border-[#E84A27]'
                      }`}
                    >
                      {el.symbol} <span className="text-[10px] opacity-80">({el.z})</span>
                    </button>
                  );
                })}
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-extrabold text-[#1B263B]">
                <span>
                  {current.symbol} — {current.name} (Nhóm {current.group})
                </span>
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-extrabold text-slate-600 shrink-0">Na (Z=11)</span>
              <input
                type="range"
                min={11}
                max={17}
                step={1}
                value={current.z}
                aria-label="Thanh trượt nguyên tố Chu kì 3 từ Na đến Cl"
                data-testid="p3-range-input"
                onChange={(e) => setSelectedZ(Number(e.target.value))}
                className="flex-1 accent-[#E84A27] cursor-pointer"
              />
              <span className="text-[11px] font-extrabold text-slate-600 shrink-0">Cl (Z=17)</span>
            </div>
          </div>

          {/* Mô phỏng SVG động (hinhChuKi3 chuẩn hinh-mau-3.js) + 2 thanh chỉ số chạy ngược chiều */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-7 bg-white rounded-2xl p-3 border border-[#CBD5E1] flex justify-center">
              <HinhChuKi3Svg
                symbol={current.symbol}
                z={current.z}
                shells={current.config.split(',').map((s) => Number(s.trim()))}
                radiusPm={current.radiusPm}
                testId="p3-bohr-svg"
                className="w-full max-w-[480px] h-auto block select-none"
              />
            </div>

            {/* 2 thanh chỉ số chạy ngược chiều + thông số cấu hình */}
            <div className="lg:col-span-5 space-y-2.5">
              <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-[#1B263B]">Bán kính nguyên tử r (↓)</span>
                  <span className="font-mono font-black text-[#E84A27]" data-testid="p3-radius-value">
                    {current.radiusPm} pm
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#E84A27] transition-all duration-200"
                    style={{ width: `${radiusPct}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-600 font-medium">
                  Giảm liên tục từ 190 pm (Na) xuống 79 pm (Cl)
                </div>
              </div>

              <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-[#1B263B]">Độ âm điện χ &amp; lực hút hạt nhân (↑)</span>
                  <span className="font-mono font-black text-[#1B263B]" data-testid="p3-en-value">
                    χ = {formatComma(current.en)}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1B263B] transition-all duration-200"
                    style={{ width: `${enPct}%` }}
                  />
                </div>
                <div className="text-[11px] text-slate-600 font-medium">
                  Điện tích hạt nhân +{current.z} · {current.typeNote}
                </div>
              </div>

              <div className="bg-white rounded-xl p-2.5 border border-slate-200 text-xs text-slate-700 space-y-0.5">
                <div>
                  <span className="font-bold text-[#1B263B]">Cấu hình e:</span>{' '}
                  <span className="font-mono font-bold text-[#1B263B]">{current.subshellConfig}</span> (lớp: {current.config})
                </div>
                <div className="text-[11px] text-slate-500">{PERIOD3_RADIUS_NOTE}</div>
              </div>
            </div>
          </div>

          {/* Pill kết luận HTML ngoài SVG */}
          <div
            data-testid="p3-conclusion-pill"
            className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950 font-semibold leading-relaxed"
          >
            <b className="text-[#1B263B]">💡 Phá ngộ nhận &quot;nhiều e hơn phải to hơn&quot;:</b> Từ Na đến Cl đều có{' '}
            <b>đúng 3 lớp electron (K, L, M)</b>, nhưng điện tích hạt nhân tăng từ <b>+11 lên +17</b> nên lực hút hạt nhân kéo lớp vỏ ngoài co chặt lại → bán kính nguyên tử <b>giảm dần</b> (190 → 79 pm) còn độ âm điện <b>tăng dần</b> (0,93 → 3,16).
          </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default Period3RadiusSlider;
