import React, { useState } from 'react';
import { playSound } from '../../utils/helpers';

/**
 * Sơ đồ tương tác bản chất lực van der Waals (đầu Mục 2):
 * - Gạt [Cân bằng (đối xứng) ↔ Xô lệch tức thời]
 * - Đổi ví dụ [Lưỡng cực chung | So sánh He vs Xe]
 * - Quy chuẩn màu: TÍM-LAM (#4F46E5 / #6366F1) + "Vùng tiếp xúc" + δ⁻ tạm ↔ δ⁺ tạm (0% chấm đỏ)
 */
export function VanDerWaalsNatureInteractiveSvg({ soundEnabled = true }) {
  const [cloudState, setCloudState] = useState('shifted'); // 'balanced' | 'shifted'
  const [exampleMode, setExampleMode] = useState('general'); // 'general' | 'he_xe'

  const isShifted = cloudState === 'shifted';

  return (
    <div className="space-y-2" data-testid="vdw-nature-interactive">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'balanced', label: '⚖ Cân bằng (đối xứng)' },
            { id: 'shifted', label: '⚡ Xô lệch tức thời' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              data-testid={`vdw-nature-state-${opt.id}`}
              onClick={() => {
                setCloudState(opt.id);
                playSound('click', soundEnabled);
              }}
              className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                cloudState === opt.id
                  ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'general', label: 'Lưỡng cực chung' },
            { id: 'he_xe', label: 'So sánh He vs Xe' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              data-testid={`vdw-nature-mode-${m.id}`}
              onClick={() => {
                setExampleMode(m.id);
                playSound('click', soundEnabled);
              }}
              className={`px-2 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition ${
                exampleMode === m.id
                  ? 'bg-[#1B263B] text-white border-[#1B263B]'
                  : 'bg-white text-[#1B263B] border-slate-200 hover:border-[#1B263B]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {exampleMode === 'general' ? (
        <svg viewBox="0 0 380 132" className="w-full h-auto bg-white rounded-xl border border-indigo-200" data-testid="svg-vdw-nature-general">
          <defs>
            <linearGradient id="vdw-dipole-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#DBEAFE" />
              <stop offset="52%" stopColor="#EEF2FF" />
              <stop offset="100%" stopColor="#FECACA" />
            </linearGradient>
          </defs>

          {isShifted ? (
            <>
              {/* Dải mờ Vùng tiếp xúc */}
              <rect x="148" y="30" width="84" height="58" rx="14" fill="#EEF2FF" fillOpacity="0.85" stroke="#C7D2FE" strokeWidth="1" strokeDasharray="3 2" />
              <text x="190" y="23" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4338CA">
                Vùng tiếp xúc (~~~)
              </text>

              {/* 3 tia sóng hút vdW xanh dương mảnh */}
              {[44, 59, 74].map((yPos, idx) => (
                <path
                  key={idx}
                  d={`M 150 ${yPos} Q 160 ${yPos - 5} 170 ${yPos} T 190 ${yPos} T 210 ${yPos} T 230 ${yPos}`}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ))}

              {/* Phân tử 1 lệch phải tạo lưỡng cực tạm thời */}
              <path
                d="M 32 59 C 32 38, 66 28, 108 26 C 140 25, 152 40, 152 59 C 152 78, 140 93, 108 92 C 66 90, 32 80, 32 59 Z"
                fill="url(#vdw-dipole-grad)"
                stroke="#6366F1"
                strokeWidth="2"
              />
              <circle cx="80" cy="59" r="4" fill="#1B263B" />
              <text x="54" y="63" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">δ⁺ tạm</text>
              <text x="128" y="63" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2636">δ⁻ tạm</text>
              <text x="92" y="114" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1B263B">
                Lưỡng cực tạm thời
              </text>

              {/* Phân tử 2 cảm ứng lệch theo */}
              <path
                d="M 228 59 C 228 38, 262 28, 304 26 C 336 25, 348 40, 348 59 C 348 78, 336 93, 304 92 C 262 90, 228 80, 228 59 Z"
                fill="url(#vdw-dipole-grad)"
                stroke="#6366F1"
                strokeWidth="2"
              />
              <circle cx="276" cy="59" r="4" fill="#1B263B" />
              <text x="250" y="63" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">δ⁺ tạm</text>
              <text x="324" y="63" textAnchor="middle" fontSize="11" fontWeight="800" fill="#DC2636">δ⁻ tạm</text>
              <text x="288" y="114" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4338CA">
                Lưỡng cực cảm ứng
              </text>
            </>
          ) : (
            <>
              <ellipse cx="95" cy="58" rx="52" ry="30" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
              <circle cx="95" cy="58" r="4.5" fill="#1B263B" />
              <text x="95" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
                Mây e đối xứng (δ = 0)
              </text>

              <text x="190" y="62" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#94A3B8">
                chưa hút
              </text>

              <ellipse cx="285" cy="58" rx="52" ry="30" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
              <circle cx="285" cy="58" r="4.5" fill="#1B263B" />
              <text x="285" y="106" textAnchor="middle" fontSize="10" fontWeight="700" fill="#475569">
                Mây e đối xứng (δ = 0)
              </text>
            </>
          )}
        </svg>
      ) : (
        <svg viewBox="0 0 380 132" className="w-full h-auto bg-white rounded-xl border border-indigo-200" data-testid="svg-vdw-nature-hexe">
          <defs>
            <linearGradient id="vdw-xe-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#DBEAFE" />
              <stop offset="50%" stopColor="#E0E7FF" />
              <stop offset="100%" stopColor="#FECACA" />
            </linearGradient>
          </defs>

          {/* Trái: He – He (2e, vỏ nhỏ chặt) */}
          <text x="86" y="18" textAnchor="middle" fontSize="10" fontWeight="800" fill="#475569">
            He (2e) · Vỏ nhỏ chặt (−269 °C)
          </text>
          <circle cx="52" cy="60" r="18" fill={isShifted ? '#EEF2FF' : '#F1F5F9'} stroke="#6366F1" strokeWidth="1.6" />
          <text x="52" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">He</text>
          <path d="M 73 60 Q 79 57 85 60 T 97 60" fill="none" stroke="#2563EB" strokeWidth="2" strokeOpacity={isShifted ? '0.9' : '0.35'} />
          <circle cx="118" cy="60" r="18" fill={isShifted ? '#EEF2FF' : '#F1F5F9'} stroke="#6366F1" strokeWidth="1.6" />
          <text x="118" y="64" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">He</text>
          <text x="86" y="102" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#64748B">
            Khó lệch e · 1 tia yếu
          </text>

          <line x1="170" y1="12" x2="170" y2="120" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 3" />

          {/* Phải: Xe – Xe (54e, vỏ to phồng mềm) */}
          <text x="275" y="18" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4338CA">
            Xe (54e) · Vỏ to mềm (−108 °C)
          </text>
          <rect x="252" y="31" width="46" height="58" rx="10" fill="#EEF2FF" stroke="#C7D2FE" strokeWidth="1" />
          {[39, 52, 65, 78].map((yp, i) => (
            <path
              key={i}
              d={`M 254 ${yp} Q 261 ${yp - 4} 268 ${yp} T 282 ${yp} T 296 ${yp}`}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2"
              strokeOpacity={isShifted ? '1' : '0.45'}
            />
          ))}
          <ellipse cx="222" cy="60" rx="34" ry="26" fill={isShifted ? 'url(#vdw-xe-grad)' : '#E0E7FF'} stroke="#4F46E5" strokeWidth="2" />
          <text x="222" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">Xe</text>
          <ellipse cx="328" cy="60" rx="34" ry="26" fill={isShifted ? 'url(#vdw-xe-grad)' : '#E0E7FF'} stroke="#4F46E5" strokeWidth="2" />
          <text x="328" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">Xe</text>
          {isShifted && (
            <>
              <text x="242" y="96" textAnchor="middle" fontSize="9" fontWeight="800" fill="#DC2636">δ⁻ tạm</text>
              <text x="308" y="96" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1D4ED8">δ⁺ tạm</text>
            </>
          )}
          <text x="275" y="118" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1D4ED8">
            Dễ xô lệch mây e · Nhiều tia hút vdW
          </text>
        </svg>
      )}
    </div>
  );
}

/**
 * Sơ đồ so sánh bán kính nguyên tử N (2 lớp e, r = 75 pm) vs Cl (3 lớp e, r = 100 pm)
 * giải thích vì sao χ(Cl) = 3,16 > χ(N) = 3,04 nhưng HCl KHÔNG tạo liên kết hydrogen.
 */
export function HclTrapRadiusSvg() {
  return (
    <svg
      viewBox="0 0 460 142"
      data-testid="svg-hcl-trap-radius"
      className="w-full h-auto bg-white rounded-xl border border-amber-200"
    >
      {/* N (2 lớp e, r = 75 pm) */}
      <circle cx="80" cy="64" r="24" fill="#DBEAFE" fillOpacity="0.65" stroke="#2563EB" strokeWidth="2.2" />
      <circle cx="80" cy="64" r="13" fill="#EFF6FF" stroke="#3B82F6" strokeWidth="1.2" strokeDasharray="3 2" />
      <text x="80" y="69" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1D4ED8">N</text>
      <text x="80" y="26" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1E40AF">
        N (2 lớp e · r = 75 pm)
      </text>
      <text x="80" y="102" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1D4ED8">
        δ⁻ tập trung đậm đặc
      </text>

      {/* Cặp e trên N hút mạnh H(δ⁺) */}
      <line x1="106" y1="64" x2="148" y2="64" stroke="#DC2626" strokeWidth="4" strokeDasharray="4 4" />
      <circle cx="164" cy="64" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="164" y="68" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
      <text x="164" y="45" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#E84A27">δ⁺</text>
      <text x="122" y="124" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#047857">
        ✓ NH₃ (−33,4 °C): Tạo liên kết hydrogen
      </text>

      {/* Vách ngăn */}
      <line x1="226" y1="14" x2="226" y2="128" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 3" />

      {/* Cl (3 lớp e, r = 100 pm) */}
      <circle cx="304" cy="64" r="35" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" strokeDasharray="5 3" />
      <circle cx="304" cy="64" r="24" fill="none" stroke="#94A3B8" strokeWidth="1.2" />
      <circle cx="304" cy="64" r="13" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.1" />
      <text x="304" y="69" textAnchor="middle" fontSize="14" fontWeight="900" fill="#334155">Cl</text>
      <text x="304" y="20" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#334155">
        Cl (3 lớp e · r = 100 pm)
      </text>
      <text x="304" y="108" textAnchor="middle" fontSize="9" fontWeight="700" fill="#64748B">
        Vỏ rộng → δ⁻ bị loãng
      </text>

      <line x1="342" y1="64" x2="386" y2="64" stroke="#CBD5E1" strokeWidth="2.5" strokeDasharray="3 4" />
      <text x="364" y="68" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">✕</text>
      <circle cx="404" cy="64" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="404" y="68" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
      <text x="404" y="45" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#E84A27">δ⁺</text>
      <text x="348" y="124" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#B91C1C">
        ✕ HCl (−85 °C): KHÔNG tạo liên kết hydrogen
      </text>
    </svg>
  );
}

/**
 * Sơ đồ mạng 4 liên kết hydrogen quanh 1 phân tử H₂O.
 */
export function WaterTetrahedralSvg() {
  return (
    <svg viewBox="0 0 420 155" data-testid="svg-h2o-tetrahedral" className="w-full max-w-[420px] mx-auto h-auto">
      <line x1="210" y1="78" x2="128" y2="38" stroke="#1B263B" strokeWidth="2.5" />
      <line x1="210" y1="78" x2="292" y2="38" stroke="#1B263B" strokeWidth="2.5" />
      <line x1="128" y1="38" x2="62" y2="28" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="292" y1="38" x2="358" y2="28" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="210" y1="78" x2="145" y2="126" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="210" y1="78" x2="275" y2="126" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />

      <circle cx="210" cy="78" r="19" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
      <text x="210" y="83" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O (δ⁻)</text>
      <circle cx="128" cy="38" r="13" fill="#F1F5F9" stroke="#1B263B" strokeWidth="1.8" />
      <text x="128" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">Hδ⁺</text>
      <circle cx="292" cy="38" r="13" fill="#F1F5F9" stroke="#1B263B" strokeWidth="1.8" />
      <text x="292" y="42" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1B263B">Hδ⁺</text>

      <rect x="12" y="12" width="52" height="28" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
      <text x="38" y="30" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">O(H₂O)</text>
      <rect x="356" y="12" width="52" height="28" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
      <text x="382" y="30" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">O(H₂O)</text>
      <rect x="92" y="114" width="60" height="28" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
      <text x="122" y="132" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">H(H₂O)</text>
      <rect x="268" y="114" width="60" height="28" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
      <text x="298" y="132" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1D4ED8">H(H₂O)</text>
    </svg>
  );
}

/**
 * CTCT SVG minh họa 3 ví dụ Liên phân tử vs Nội phân tử:
 * - 'dimer': Dimer CH₃COOH vòng 8 cạnh qua 2 cầu O–H···O=C
 * - 'glycol': Ethylene glycol HO–CH₂–CH₂–OH tạo cầu nội phân tử O–H···O
 * - 'dna': Cặp A=T (2 LK hydrogen) và G≡C (3 LK hydrogen)
 */
export function StructureExampleSvg({ kind }) {
  if (kind === 'dimer') {
    return (
      <svg
        viewBox="0 0 460 148"
        data-testid="svg-ch3cooh-dimer"
        className="w-full h-auto bg-white rounded-xl border border-sky-200"
      >
        {/* Phân tử 1 (trái) */}
        <line x1="48" y1="74" x2="96" y2="74" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="96" y1="71" x2="142" y2="39" stroke="#1B263B" strokeWidth="2.4" />
        <line x1="101" y1="76" x2="147" y2="44" stroke="#1B263B" strokeWidth="2.4" />
        <line x1="98" y1="74" x2="146" y2="108" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="158" y1="108" x2="196" y2="108" stroke="#1B263B" strokeWidth="2.8" />

        <rect x="14" y="61" width="42" height="26" rx="8" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.5" />
        <text x="35" y="78" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">CH₃</text>
        <circle cx="98" cy="74" r="13" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.8" />
        <text x="98" y="78" textAnchor="middle" fontSize="12" fontWeight="900" fill="#78350F">C</text>
        <circle cx="150" cy="40" r="13" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="150" y="44" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <text x="150" y="21" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">δ⁻</text>
        <circle cx="150" cy="108" r="13" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="150" y="112" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <circle cx="204" cy="108" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="204" y="112" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
        <text x="204" y="128" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0369A1">δ⁺</text>

        {/* 2 cầu liên kết hydrogen O–H···O=C khép vòng 8 cạnh */}
        <line x1="168" y1="40" x2="244" y2="40" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
        <line x1="218" y1="108" x2="294" y2="108" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
        <rect x="172" y="64" width="116" height="20" rx="10" fill="#FEF2F2" stroke="#DC2626" strokeWidth="1.3" />
        <text x="230" y="77.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B91C1C">
          Vòng 8 cạnh · 2 cầu ···
        </text>

        {/* Phân tử 2 (phải, xoay ngược đối xứng) */}
        <line x1="268" y1="40" x2="302" y2="40" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="318" y1="40" x2="362" y2="74" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="313" y1="104" x2="359" y2="72" stroke="#1B263B" strokeWidth="2.4" />
        <line x1="318" y1="109" x2="364" y2="77" stroke="#1B263B" strokeWidth="2.4" />
        <line x1="362" y1="74" x2="410" y2="74" stroke="#1B263B" strokeWidth="2.8" />

        <circle cx="256" cy="40" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="256" y="44" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
        <text x="256" y="23" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0369A1">δ⁺</text>
        <circle cx="310" cy="40" r="13" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="310" y="44" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <circle cx="310" cy="108" r="13" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="310" y="112" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <text x="310" y="132" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">δ⁻</text>
        <circle cx="362" cy="74" r="13" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.8" />
        <text x="362" y="78" textAnchor="middle" fontSize="12" fontWeight="900" fill="#78350F">C</text>
        <rect x="404" y="61" width="42" height="26" rx="8" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.5" />
        <text x="425" y="78" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">CH₃</text>
      </svg>
    );
  }

  if (kind === 'glycol') {
    return (
      <svg
        viewBox="0 0 460 124"
        data-testid="svg-glycol-intramol"
        className="w-full h-auto bg-white rounded-xl border border-emerald-200"
      >
        {/* Khung mạch C gập lại trong cùng 1 phân tử */}
        <line x1="162" y1="32" x2="298" y2="32" stroke="#1B263B" strokeWidth="3" />
        <line x1="162" y1="32" x2="146" y2="84" stroke="#1B263B" strokeWidth="3" />
        <line x1="298" y1="32" x2="314" y2="84" stroke="#1B263B" strokeWidth="3" />
        <line x1="146" y1="84" x2="104" y2="100" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="314" y1="84" x2="262" y2="84" stroke="#1B263B" strokeWidth="2.8" />

        {/* 2 nhóm CH₂ */}
        <rect x="138" y="18" width="48" height="26" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
        <text x="162" y="35" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">CH₂</text>
        <rect x="274" y="18" width="48" height="26" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
        <text x="298" y="35" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">CH₂</text>

        {/* 2 nhóm -OH gập hướng vào nhau tạo cầu nội phân tử */}
        <circle cx="146" cy="84" r="14" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="146" y="88" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <text x="146" y="111" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">δ⁻</text>
        <circle cx="96" cy="104" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="96" y="108" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>

        <circle cx="314" cy="84" r="14" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="314" y="88" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <circle cx="252" cy="84" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="252" y="88" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
        <text x="252" y="111" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0369A1">δ⁺</text>

        {/* Cầu nội phân tử O···H (đỏ đậm chuẩn LK Hydrogen, tách hẳn khỏi δ⁺) */}
        <line x1="164" y1="84" x2="238" y2="84" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
        <text x="201" y="68" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#B91C1C">
          Cầu nội phân tử (···)
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 460 142"
      data-testid="svg-dna-pairs"
      className="w-full h-auto bg-white rounded-xl border border-indigo-200"
    >
      {/* Hai mạch khung xoắn kép trái - phải */}
      <line x1="68" y1="16" x2="68" y2="126" stroke="#1B263B" strokeWidth="5" strokeLinecap="round" />
      <line x1="392" y1="16" x2="392" y2="126" stroke="#1B263B" strokeWidth="5" strokeLinecap="round" />
      <text x="40" y="74" textAnchor="middle" fontSize="10" fontWeight="900" fill="#475569">Mạch 1</text>
      <text x="420" y="74" textAnchor="middle" fontSize="10" fontWeight="900" fill="#475569">Mạch 2</text>

      {/* Cặp A - T (2 liên kết hydrogen) */}
      <line x1="68" y1="44" x2="108" y2="44" stroke="#1B263B" strokeWidth="2.5" />
      <line x1="352" y1="44" x2="392" y2="44" stroke="#1B263B" strokeWidth="2.5" />
      <rect x="108" y="28" width="54" height="32" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.8" />
      <text x="135" y="49" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1D4ED8">A</text>
      <rect x="298" y="28" width="54" height="32" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.8" />
      <text x="325" y="49" textAnchor="middle" fontSize="14" fontWeight="900" fill="#B45309">T</text>
      <line x1="166" y1="38" x2="294" y2="38" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="166" y1="50" x2="294" y2="50" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <rect x="180" y="15" width="100" height="17" rx="8.5" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="1" />
      <text x="230" y="27" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B91C1C">2 liên kết hydrogen</text>

      {/* Cặp G - C (3 liên kết hydrogen) */}
      <line x1="68" y1="98" x2="108" y2="98" stroke="#1B263B" strokeWidth="2.5" />
      <line x1="352" y1="98" x2="392" y2="98" stroke="#1B263B" strokeWidth="2.5" />
      <rect x="108" y="82" width="54" height="32" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1.8" />
      <text x="135" y="103" textAnchor="middle" fontSize="14" fontWeight="900" fill="#166534">G</text>
      <rect x="298" y="82" width="54" height="32" rx="10" fill="#FCE7F3" stroke="#DB2777" strokeWidth="1.8" />
      <text x="325" y="103" textAnchor="middle" fontSize="14" fontWeight="900" fill="#9D174D">C</text>
      <line x1="166" y1="88" x2="294" y2="88" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="166" y1="98" x2="294" y2="98" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <line x1="166" y1="108" x2="294" y2="108" stroke="#DC2626" strokeWidth="4" strokeDasharray="3 5" />
      <rect x="180" y="118" width="100" height="17" rx="8.5" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="1" />
      <text x="230" y="130" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B91C1C">3 liên kết hydrogen</text>
    </svg>
  );
}

const ETHANOL_PAIR_SPEC = {
  best: {
    acceptor: 'alcohol',
    donor: 'water',
    badge: '✓ Bền nhất: O(ethanol, δ⁻ lớn nhất) ··· H(nước, δ⁺ lớn nhất)',
    pillCls: 'bg-emerald-50 border-emerald-300 text-emerald-800',
    accDelta: 'δ⁻ lớn nhất (O ethanol)',
    donDelta: 'δ⁺ lớn nhất (H nước)',
    noteUnder: null,
  },
  ww: {
    acceptor: 'water',
    donor: 'water',
    badge: '• Bền nhì: O(nước) ··· H(nước) (mạng 4 LK H → 100 °C)',
    pillCls: 'bg-sky-50 border-sky-300 text-sky-900',
    accDelta: 'δ⁻ vừa (O nước)',
    donDelta: 'δ⁺ lớn (H nước)',
    noteUnder: null,
  },
  cc: {
    acceptor: 'alcohol',
    donor: 'alcohol',
    badge: '• Trung bình yếu: O(ethanol) ··· H(ethanol) (cản trở –C₂H₅)',
    pillCls: 'bg-amber-50 border-amber-300 text-amber-900',
    accDelta: 'δ⁻ lớn (O ethanol)',
    donDelta: 'δ⁺ nhỏ (H ethanol)',
    noteUnder: 'cản trở không gian gốc –C₂H₅',
  },
  weakest: {
    acceptor: 'water',
    donor: 'alcohol',
    badge: '✕ Kém bền nhất: O(nước, δ⁻ vừa) ··· H(ethanol, δ⁺ nhỏ nhất)',
    pillCls: 'bg-rose-50 border-rose-300 text-rose-800',
    accDelta: 'δ⁻ vừa (O nước)',
    donDelta: 'δ⁺ nhỏ nhất (H ethanol)',
    noteUnder: 'lực hút tĩnh điện yếu nhất',
  },
};

/**
 * CTCT SVG cho từng kiểu trong 4 kiểu liên kết hydrogen của dung dịch C₂H₅OH / H₂O.
 * Trái = nguyên tử O nhận LK H, Phải = H–O cho LK H (khớp 100% chiều đọc O(...) ··· H(...)).
 * Tiêu đề đặt ở thẻ pill HTML tự co giãn bên ngoài SVG để không bao giờ tràn khung.
 */
export function EthanolWaterPairSvg({ pairId }) {
  const spec = ETHANOL_PAIR_SPEC[pairId] || ETHANOL_PAIR_SPEC.best;
  const acceptorIsAlc = spec.acceptor === 'alcohol';
  const donorIsAlc = spec.donor === 'alcohol';

  return (
    <div className="space-y-2">
      <div className="flex justify-center">
        <span
          data-testid={`pill-c2h5oh-pair-${pairId}`}
          className={`inline-flex items-center rounded-full border px-3.5 py-1 text-xs sm:text-sm font-bold text-center ${spec.pillCls}`}
        >
          {spec.badge}
        </span>
      </div>
      <svg
        viewBox="0 0 500 112"
        data-testid={`svg-c2h5oh-pair-${pairId}`}
        className="w-full max-w-2xl mx-auto h-auto bg-white rounded-xl border border-indigo-200"
      >
        {/* Bên trái: Nguyên tử O nhận liên kết Hydrogen */}
        {acceptorIsAlc ? (
          <g>
            <rect x="14" y="42" width="60" height="28" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
            <text x="44" y="60" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">C₂H₅–</text>
            <line x1="76" y1="56" x2="114" y2="56" stroke="#D97706" strokeWidth="2.8" />
            <polygon points="112,51 122,56 112,61" fill="#D97706" />
            <text x="97" y="44" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B45309">đẩy e</text>
            <line x1="140" y1="70" x2="140" y2="92" stroke="#1B263B" strokeWidth="2.4" />
            <text x="140" y="105" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#334155">H</text>
          </g>
        ) : (
          <g>
            <line x1="92" y1="34" x2="126" y2="50" stroke="#1B263B" strokeWidth="2.6" />
            <line x1="92" y1="80" x2="126" y2="62" stroke="#1B263B" strokeWidth="2.6" />
            <circle cx="82" cy="30" r="11" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
            <text x="82" y="34" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
            <circle cx="82" cy="84" r="11" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
            <text x="82" y="88" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
          </g>
        )}

        <circle cx="140" cy="56" r="16" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
        <text x="140" y="61" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>
        <circle cx="161" cy="51" r="2.8" fill="#DC2626" />
        <circle cx="161" cy="61" r="2.8" fill="#DC2626" />
        <text x="140" y="29" textAnchor="middle" fontSize="10" fontWeight="900" fill="#DC2626">
          {spec.accDelta}
        </text>

        {/* Cầu Liên kết Hydrogen ··· luôn đỏ đậm chuẩn hệ thống */}
        <line
          x1="170"
          y1="56"
          x2="286"
          y2="56"
          stroke="#DC2626"
          strokeWidth="4.5"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />
        {spec.noteUnder && (
          <text x="228" y="82" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B45309">
            {spec.noteUnder}
          </text>
        )}

        {/* Bên phải: Nguyên tử H(δ⁺) linh động cho liên kết Hydrogen */}
        <circle cx="304" cy="56" r="12.5" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="304" y="60.5" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1B263B">H</text>
        <text x="304" y="32" textAnchor="middle" fontSize="10" fontWeight="900" fill="#1D4ED8">
          {spec.donDelta}
        </text>

        <line x1="317" y1="56" x2="352" y2="56" stroke="#1B263B" strokeWidth="2.8" />
        <circle cx="368" cy="56" r="16" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
        <text x="368" y="61" textAnchor="middle" fontSize="13" fontWeight="900" fill="#991B1B">O</text>

        {donorIsAlc ? (
          <g>
            <line x1="424" y1="56" x2="388" y2="56" stroke="#D97706" strokeWidth="2.8" />
            <polygon points="390,51 381,56 390,61" fill="#D97706" />
            <text x="406" y="44" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B45309">đẩy e</text>
            <rect x="426" y="42" width="60" height="28" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
            <text x="456" y="60" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">–C₂H₅</text>
          </g>
        ) : (
          <g>
            <line x1="382" y1="62" x2="418" y2="84" stroke="#1B263B" strokeWidth="2.6" />
            <circle cx="428" cy="88" r="11" fill="#F8FAFC" stroke="#64748B" strokeWidth="1.6" />
            <text x="428" y="92" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
          </g>
        )}
      </svg>
    </div>
  );
}

/**
 * CTCT SVG so sánh Pentane mạch thẳng (t°s = 36,1 °C) nhiều điểm tiếp xúc ~~~
 * với Neopentane dạng hình cầu (t°s = 9,5 °C) chỉ có 2 điểm tiếp xúc giữa các nhóm CH₃.
 * Đồng bộ quy ước màu tím-lam (#4F46E5 / #6366F1) cho tương tác van der Waals.
 */
export function PentaneVsNeopentaneSvg() {
  const pentaneNodes = [
    [42, 46, 'CH₃'],
    [84, 34, 'CH₂'],
    [126, 46, 'CH₂'],
    [168, 34, 'CH₂'],
    [210, 46, 'CH₃'],
  ];

  const trimLine = (x1, y1, r1, x2, y2, r2) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    return { x1: x1 + ux * r1, y1: y1 + uy * r1, x2: x2 - ux * r2, y2: y2 - uy * r2 };
  };

  const renderNeopentaneMol = (cx, cy, prefix) => {
    const branches = [
      [cx - 28, cy - 25],
      [cx - 28, cy + 25],
      [cx + 28, cy - 25],
      [cx + 28, cy + 25],
    ];
    return (
      <g key={prefix}>
        {/* Vỏ cầu bán trong suốt */}
        <circle
          cx={cx}
          cy={cy}
          r="46"
          fill="#EEF2FF"
          fillOpacity="0.6"
          stroke="#6366F1"
          strokeWidth="1.6"
          strokeDasharray="4 3"
        />
        {branches.map(([bx, by], idx) => {
          const seg = trimLine(cx, cy, 9.5, bx, by, 12);
          return <line key={idx} x1={seg.x1} y1={seg.y1} x2={seg.x2} y2={seg.y2} stroke="#1B263B" strokeWidth="2.2" />;
        })}
        <circle cx={cx} cy={cy} r="9.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.7" />
        <text x={cx} y={cy + 3.5} textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#78350F">
          C
        </text>
        {branches.map(([bx, by], idx) => (
          <g key={idx}>
            <rect
              x={bx - 15}
              y={by - 8.5}
              width="30"
              height="17"
              rx="5"
              fill="#FFFFFF"
              stroke="#D97706"
              strokeWidth="1.4"
            />
            <text x={bx} y={by + 3.3} textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#78350F">
              CH₃
            </text>
          </g>
        ))}
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 536 164"
      data-testid="svg-pentane-neopentane"
      className="w-full h-auto bg-white rounded-xl border border-indigo-200"
    >
      {/* Trái: Pentane mạch thẳng, vỏ viên nang song song + vùng tiếp xúc rộng */}
      <text x="126" y="17" textAnchor="middle" fontSize="9" fontWeight="900" fill="#4338CA">
        Pentane mạch thẳng · t°s = 36,1 °C (tiếp xúc rộng)
      </text>

      {/* Vùng sáng tiếp xúc rộng giữa 2 viên nang */}
      <rect x="26" y="54" width="200" height="44" rx="12" fill="#E0E7FF" fillOpacity="0.6" />
      {/* 2 vỏ viên nang bao quanh 2 mạch Pentane */}
      <rect x="20" y="22" width="212" height="36" rx="18" fill="#EEF2FF" fillOpacity="0.82" stroke="#6366F1" strokeWidth="1.6" />
      <rect x="20" y="94" width="212" height="36" rx="18" fill="#EEF2FF" fillOpacity="0.82" stroke="#6366F1" strokeWidth="1.6" />

      {/* 5 tia sóng xanh dương mảnh ~~~ nối giữa 2 mạch */}
      {pentaneNodes.map(([x, y], i) => (
        <path
          key={`wave_${i}`}
          d={`M ${x} ${y + 12} Q ${x - 4} ${y + 26} ${x + 3} ${y + 39} T ${x} ${y + 56}`}
          fill="none"
          stroke="#2563EB"
          strokeWidth="2"
          strokeDasharray="3 2"
        />
      ))}
      <rect x="40" y="67" width="172" height="17" rx="8.5" fill="#FFFFFF" stroke="#6366F1" strokeWidth="1" />
      <text x="126" y="79" textAnchor="middle" fontSize="8" fontWeight="800" fill="#4338CA">
        Vùng tiếp xúc rộng · 5 tia ~~~
      </text>

      {/* Khung liên kết rút gọn + Nhãn CH₃, CH₂ rõ ràng */}
      {pentaneNodes.slice(0, -1).map(([x1, y1], i) => {
        const [x2, y2] = pentaneNodes[i + 1];
        const topSeg = trimLine(x1, y1, 13, x2, y2, 13);
        const botSeg = trimLine(x1, y1 + 72, 13, x2, y2 + 72, 13);
        return (
          <g key={`pseg_${i}`}>
            <line x1={topSeg.x1} y1={topSeg.y1} x2={topSeg.x2} y2={topSeg.y2} stroke="#1B263B" strokeWidth="2.4" />
            <line x1={botSeg.x1} y1={botSeg.y1} x2={botSeg.x2} y2={botSeg.y2} stroke="#1B263B" strokeWidth="2.4" />
          </g>
        );
      })}
      {pentaneNodes.map(([x, y, lbl], i) => (
        <g key={`pnode_${i}`}>
          <rect x={x - 14.5} y={y - 8.5} width="29" height="17" rx="6" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="1.4" />
          <text x={x} y={y + 3.2} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1B263B">{lbl}</text>
          <rect x={x - 14.5} y={y + 72 - 8.5} width="29" height="17" rx="6" fill="#FFFFFF" stroke="#4F46E5" strokeWidth="1.4" />
          <text x={x} y={y + 72 + 3.2} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#1B263B">{lbl}</text>
        </g>
      ))}
      <text x="126" y="151" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#4338CA">
        5 vị trí tiếp xúc ~~~ dọc mạch C₅H₁₂ (tiếp xúc rộng)
      </text>

      <line x1="264" y1="10" x2="264" y2="154" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 3" />

      {/* Phải: 2 phân tử Neopentane hình cầu, chỉ chạm hẹp */}
      <text x="400" y="17" textAnchor="middle" fontSize="9" fontWeight="900" fill="#B45309">
        Neopentane dạng cầu · t°s = 9,5 °C (ít tiếp xúc)
      </text>
      {renderNeopentaneMol(326, 80, 'neo1')}
      {renderNeopentaneMol(474, 80, 'neo2')}

      {/* 2 tia sóng xanh dương mảnh nối khe hẹp giữa 2 vỏ cầu */}
      <path
        d="M 372 55 Q 379 49 386 55 T 400 55 T 414 55 T 428 55"
        fill="none"
        stroke="#2563EB"
        strokeWidth="2"
        strokeDasharray="4 2"
      />
      <path
        d="M 372 105 Q 379 99 386 105 T 400 105 T 414 105 T 428 105"
        fill="none"
        stroke="#2563EB"
        strokeWidth="2"
        strokeDasharray="4 2"
      />
      <rect x="373" y="71.5" width="54" height="17" rx="8.5" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1" />
      <text x="400" y="83" textAnchor="middle" fontSize="8" fontWeight="900" fill="#4338CA">
        2 tiếp xúc
      </text>

      <text x="400" y="151" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#475569">
        Chỉ có 2 điểm tiếp xúc ~~~ giữa các nhóm CH₃
      </text>
    </svg>
  );
}

/**
 * CTCT SVG cho 2 bẫy nâng cao tương tác van der Waals (sửa đúng 74e & 58e, không tràn vòng tròn):
 * - Bẫy 1: CCl₄ (74e, KHÔNG phân cực, 76,8 °C) > CHCl₃ (58e, Phân cực, 61,2 °C)
 * - Bẫy 2: CH₃F (18e, Phân cực, −78,3 °C) > C₂H₆ (18e, KHÔNG phân cực, −89,0 °C)
 */
export function VanDerWaalsTrapsSvg() {
  return (
    <svg
      viewBox="0 0 500 156"
      data-testid="svg-vdw-traps"
      className="w-full h-auto bg-white rounded-xl border border-amber-200"
    >
      <defs>
        <linearGradient id="trap-ch3f-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#DBEAFE" />
          <stop offset="50%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#FECACA" />
        </linearGradient>
      </defs>

      {/* Bẫy 1: CCl₄ (74e) > CHCl₃ (58e) */}
      <rect x="8" y="8" width="236" height="140" rx="12" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="1.4" />
      <text x="126" y="25" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#92400E">
        Bẫy 1: CCl₄ (74e) &gt; CHCl₃ (58e)
      </text>

      {/* Mây CCl₄ to hơn hẳn */}
      <rect x="20" y="38" width="96" height="44" rx="22" fill="#EEF2FF" stroke="#4F46E5" strokeWidth="2" />
      <text x="68" y="57" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1B263B">CCl₄</text>
      <text x="68" y="72" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4338CA">74e · M = 154</text>
      <rect x="19" y="88" width="98" height="20" rx="10" fill="#FFFFFF" stroke="#0D9488" strokeWidth="1.2" />
      <text x="68" y="101.5" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#0F766E">KHÔNG phân cực</text>
      <text x="68" y="128" textAnchor="middle" fontSize="11" fontWeight="900" fill="#E84A27">76,8 °C</text>

      <text x="130" y="66" textAnchor="middle" fontSize="16" fontWeight="900" fill="#1B263B">&gt;</text>

      {/* Mây CHCl₃ nhỏ hơn */}
      <rect x="148" y="42" width="84" height="36" rx="18" fill="url(#trap-ch3f-grad)" stroke="#0284C7" strokeWidth="1.8" />
      <text x="190" y="58" textAnchor="middle" fontSize="12" fontWeight="900" fill="#0369A1">CHCl₃</text>
      <text x="190" y="71" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1E40AF">58e · M = 119,5</text>
      <rect x="154" y="88" width="72" height="20" rx="10" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.2" />
      <text x="190" y="101.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#0369A1">Phân cực</text>
      <text x="190" y="128" textAnchor="middle" fontSize="11" fontWeight="900" fill="#475569">61,2 °C</text>

      {/* Bẫy 2: Cùng 18e: CH₃F > C₂H₆ */}
      <rect x="256" y="8" width="236" height="140" rx="12" fill="#F0F9FF" stroke="#7DD3FC" strokeWidth="1.4" />
      <text x="374" y="25" textAnchor="middle" fontSize="9.8" fontWeight="900" fill="#0369A1">
        Bẫy 2 (cùng 18e): CH₃F &gt; C₂H₆
      </text>

      {/* Mây CH₃–F phân cực rõ xanh -> đỏ */}
      <rect x="268" y="40" width="90" height="40" rx="20" fill="url(#trap-ch3f-grad)" stroke="#2563EB" strokeWidth="1.8" />
      <text x="313" y="58" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1B263B">CH₃–F</text>
      <text x="292" y="72" textAnchor="middle" fontSize="9" fontWeight="800" fill="#1D4ED8">δ⁺</text>
      <text x="336" y="72" textAnchor="middle" fontSize="9" fontWeight="800" fill="#DC2626">δ⁻</text>
      <rect x="277" y="88" width="72" height="20" rx="10" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.2" />
      <text x="313" y="101.5" textAnchor="middle" fontSize="9" fontWeight="800" fill="#B91C1C">Phân cực</text>
      <text x="313" y="128" textAnchor="middle" fontSize="11" fontWeight="900" fill="#E84A27">−78,3 °C</text>

      <text x="372" y="66" textAnchor="middle" fontSize="16" fontWeight="900" fill="#1B263B">&gt;</text>

      {/* Mây CH₃–CH₃ xám trung hòa */}
      <rect x="386" y="40" width="94" height="40" rx="20" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
      <text x="433" y="58" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#334155">CH₃–CH₃</text>
      <text x="433" y="72" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748B">18e · cân đối</text>
      <rect x="384" y="88" width="98" height="20" rx="10" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.2" />
      <text x="433" y="101.5" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#334155">KHÔNG phân cực</text>
      <text x="433" y="128" textAnchor="middle" fontSize="11" fontWeight="900" fill="#475569">−89,0 °C</text>
    </svg>
  );
}
