import React from 'react';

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
      <line x1="106" y1="64" x2="148" y2="64" stroke="#10B981" strokeWidth="3" strokeDasharray="4 4" />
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
      <line x1="128" y1="38" x2="62" y2="28" stroke="#E84A27" strokeWidth="2.5" strokeDasharray="3 4" />
      <line x1="292" y1="38" x2="358" y2="28" stroke="#E84A27" strokeWidth="2.5" strokeDasharray="3 4" />
      <line x1="210" y1="78" x2="145" y2="126" stroke="#E84A27" strokeWidth="2.5" strokeDasharray="3 4" />
      <line x1="210" y1="78" x2="275" y2="126" stroke="#E84A27" strokeWidth="2.5" strokeDasharray="3 4" />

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
        <line x1="168" y1="40" x2="244" y2="40" stroke="#E84A27" strokeWidth="3.2" strokeDasharray="3 5" />
        <line x1="218" y1="108" x2="294" y2="108" stroke="#E84A27" strokeWidth="3.2" strokeDasharray="3 5" />
        <rect x="172" y="64" width="116" height="20" rx="10" fill="#FFF7ED" stroke="#E84A27" strokeWidth="1.3" />
        <text x="230" y="77.5" textAnchor="middle" fontSize="9" fontWeight="900" fill="#C2410C">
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
        viewBox="0 0 460 148"
        data-testid="svg-glycol-intramol"
        className="w-full h-auto bg-white rounded-xl border border-emerald-200"
      >
        {/* Khung mạch C gập lại trong cùng 1 phân tử */}
        <line x1="162" y1="36" x2="298" y2="36" stroke="#1B263B" strokeWidth="3" />
        <line x1="162" y1="36" x2="146" y2="88" stroke="#1B263B" strokeWidth="3" />
        <line x1="298" y1="36" x2="314" y2="88" stroke="#1B263B" strokeWidth="3" />
        <line x1="146" y1="88" x2="104" y2="104" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="314" y1="88" x2="262" y2="88" stroke="#1B263B" strokeWidth="2.8" />

        {/* 2 nhóm CH₂ */}
        <rect x="138" y="22" width="48" height="26" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
        <text x="162" y="39" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">CH₂</text>
        <rect x="274" y="22" width="48" height="26" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
        <text x="298" y="39" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#78350F">CH₂</text>

        {/* 2 nhóm -OH gập hướng vào nhau tạo cầu nội phân tử */}
        <circle cx="146" cy="88" r="14" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.8" />
        <text x="146" y="92" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <text x="146" y="114" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">δ⁻</text>
        <circle cx="96" cy="108" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="96" y="112" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>

        <circle cx="314" cy="88" r="14" fill="#FEE2E2" stroke="#DC263B" strokeWidth="1.8" />
        <text x="314" y="92" textAnchor="middle" fontSize="12" fontWeight="900" fill="#991B1B">O</text>
        <circle cx="252" cy="88" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
        <text x="252" y="92" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
        <text x="252" y="71" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0369A1">δ⁺</text>

        {/* Cầu nội phân tử O···H */}
        <line x1="164" y1="88" x2="238" y2="88" stroke="#10B981" strokeWidth="3.4" strokeDasharray="3 5" />
        <text x="201" y="74" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#047857">
          Cầu nội phân tử (···)
        </text>
        <text x="230" y="137" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#334155">
          Khép vòng ngay bên trong 1 phân tử HO–CH₂–CH₂–OH · Vẫn tạo nhiều liên kết liên phân tử (t°s = 197 °C)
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
      <line x1="166" y1="38" x2="294" y2="38" stroke="#E84A27" strokeWidth="3" strokeDasharray="3 5" />
      <line x1="166" y1="50" x2="294" y2="50" stroke="#E84A27" strokeWidth="3" strokeDasharray="3 5" />
      <rect x="180" y="15" width="100" height="17" rx="8.5" fill="#FFF7ED" stroke="#E84A27" strokeWidth="1" />
      <text x="230" y="27" textAnchor="middle" fontSize="9" fontWeight="900" fill="#C2410C">2 liên kết hydrogen</text>

      {/* Cặp G - C (3 liên kết hydrogen) */}
      <line x1="68" y1="98" x2="108" y2="98" stroke="#1B263B" strokeWidth="2.5" />
      <line x1="352" y1="98" x2="392" y2="98" stroke="#1B263B" strokeWidth="2.5" />
      <rect x="108" y="82" width="54" height="32" rx="10" fill="#DCFCE7" stroke="#16A34A" strokeWidth="1.8" />
      <text x="135" y="103" textAnchor="middle" fontSize="14" fontWeight="900" fill="#166534">G</text>
      <rect x="298" y="82" width="54" height="32" rx="10" fill="#FCE7F3" stroke="#DB2777" strokeWidth="1.8" />
      <text x="325" y="103" textAnchor="middle" fontSize="14" fontWeight="900" fill="#9D174D">C</text>
      <line x1="166" y1="88" x2="294" y2="88" stroke="#0284C7" strokeWidth="3" strokeDasharray="3 5" />
      <line x1="166" y1="98" x2="294" y2="98" stroke="#0284C7" strokeWidth="3" strokeDasharray="3 5" />
      <line x1="166" y1="108" x2="294" y2="108" stroke="#0284C7" strokeWidth="3" strokeDasharray="3 5" />
      <rect x="180" y="118" width="100" height="17" rx="8.5" fill="#EFF6FF" stroke="#0284C7" strokeWidth="1" />
      <text x="230" y="130" textAnchor="middle" fontSize="9" fontWeight="900" fill="#0369A1">3 liên kết hydrogen</text>
    </svg>
  );
}

const ETHANOL_PAIR_SPEC = {
  best: {
    donor: 'water',
    acceptor: 'alcohol',
    badge: '✓ Bền nhất: H(nước, δ⁺ lớn)···O(ethanol, δ⁻ lớn)',
    badgeFill: '#ECFDF5',
    badgeStroke: '#10B981',
    badgeText: '#047857',
    dotColor: '#10B981',
  },
  ww: {
    donor: 'water',
    acceptor: 'water',
    badge: '• Bền nhì: H(nước)···O(nước) (mạng 4 LK H → 100 °C)',
    badgeFill: '#EFF6FF',
    badgeStroke: '#0284C7',
    badgeText: '#0369A1',
    dotColor: '#0284C7',
  },
  weakest: {
    donor: 'alcohol',
    acceptor: 'water',
    badge: '• Trung bình yếu: H(ethanol, δ⁺ nhỏ)···O(nước, δ⁻ vừa)',
    badgeFill: '#F5F3FF',
    badgeStroke: '#7C3AED',
    badgeText: '#5B21B6',
    dotColor: '#7C3AED',
  },
  cc: {
    donor: 'alcohol',
    acceptor: 'alcohol',
    badge: '✕ Kém bền nhất: O(ethanol)···H(ethanol) (cản trở –C₂H₅)',
    badgeFill: '#FFF1F2',
    badgeStroke: '#F43F5E',
    badgeText: '#BE123C',
    dotColor: '#F43F5E',
  },
};

/**
 * CTCT SVG cho từng kiểu trong 4 kiểu liên kết hydrogen của dung dịch C₂H₅OH / H₂O.
 * Hiển thị rõ mũi tên đẩy electron –C₂H₅ → O và cặp δ⁺ / δ⁻ hai đầu dấu ···.
 */
export function EthanolWaterPairSvg({ pairId }) {
  const spec = ETHANOL_PAIR_SPEC[pairId] || ETHANOL_PAIR_SPEC.best;
  const donorIsAlc = spec.donor === 'alcohol';
  const acceptorIsAlc = spec.acceptor === 'alcohol';

  return (
    <svg
      viewBox="0 0 460 138"
      data-testid={`svg-c2h5oh-pair-${pairId}`}
      className="w-full h-auto bg-white rounded-xl border border-indigo-200"
    >
      {/* Phân tử cho H linh động (bên trái) */}
      {donorIsAlc ? (
        <g>
          <rect x="14" y="64" width="54" height="26" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
          <text x="41" y="81" textAnchor="middle" fontSize="11" fontWeight="900" fill="#78350F">–C₂H₅</text>
          {/* Mũi tên đẩy electron về phía O */}
          <line x1="70" y1="77" x2="104" y2="77" stroke="#D97706" strokeWidth="2.8" />
          <polygon points="103,72 112,77 103,82" fill="#D97706" />
          <text x="89" y="66" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#B45309">đẩy e</text>
        </g>
      ) : (
        <g>
          <line x1="76" y1="108" x2="122" y2="77" stroke="#1B263B" strokeWidth="2.8" />
          <circle cx="68" cy="112" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.6" />
          <text x="68" y="116" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
        </g>
      )}
      <line x1="138" y1="77" x2="174" y2="77" stroke="#1B263B" strokeWidth="3" />
      <circle cx="126" cy="77" r="15" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
      <text x="126" y="82" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#991B1B">O</text>
      <circle cx="182" cy="77" r="12" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.8" />
      <text x="182" y="81" textAnchor="middle" fontSize="11" fontWeight="900" fill="#1B263B">H</text>
      <text x="182" y="59" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0369A1">
        {donorIsAlc ? 'δ⁺ nhỏ' : 'δ⁺ lớn'}
      </text>

      {/* Dấu ··· nối 2 phân tử */}
      <line x1="198" y1="77" x2="278" y2="77" stroke={spec.dotColor} strokeWidth="3.8" strokeDasharray="3 6" />

      {/* Nhãn tổng kết độ bền phía trên dấu ba chấm */}
      <rect x="130" y="12" width="200" height="22" rx="11" fill={spec.badgeFill} stroke={spec.badgeStroke} strokeWidth="1.4" />
      <text x="230" y="26.5" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={spec.badgeText}>
        {spec.badge}
      </text>

      {/* Phân tử nhận LK hydrogen (bên phải) */}
      <circle cx="298" cy="77" r="15" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
      <text x="298" y="82" textAnchor="middle" fontSize="12.5" fontWeight="900" fill="#991B1B">O</text>
      <text x="298" y="56" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#DC2626">
        {acceptorIsAlc ? 'δ⁻ giàu e' : 'δ⁻ vừa'}
      </text>
      {acceptorIsAlc ? (
        <g>
          {/* Đẩy electron từ C₂H₅ bên phải sang O */}
          <line x1="364" y1="77" x2="322" y2="77" stroke="#D97706" strokeWidth="2.8" />
          <polygon points="324,72 315,77 324,82" fill="#D97706" />
          <text x="342" y="66" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#B45309">đẩy e</text>
          <rect x="366" y="64" width="56" height="26" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.6" />
          <text x="394" y="81" textAnchor="middle" fontSize="11" fontWeight="900" fill="#78350F">–C₂H₅</text>
          <line x1="298" y1="92" x2="298" y2="112" stroke="#1B263B" strokeWidth="2.4" />
          <text x="298" y="124" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
        </g>
      ) : (
        <g>
          <line x1="312" y1="70" x2="346" y2="56" stroke="#1B263B" strokeWidth="2.8" />
          <line x1="312" y1="86" x2="346" y2="104" stroke="#1B263B" strokeWidth="2.8" />
          <circle cx="356" cy="54" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.6" />
          <text x="356" y="58" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
          <circle cx="356" cy="108" r="11" fill="#F8FAFC" stroke="#1B263B" strokeWidth="1.6" />
          <text x="356" y="112" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#1B263B">H</text>
        </g>
      )}
    </svg>
  );
}

/**
 * CTCT SVG so sánh pentane mạch thẳng (t°s = 36 °C) nhiều điểm tiếp xúc ~~~
 * với neopentane dạng hình cầu (t°s = 9,5 °C) chỉ có 2 điểm tiếp xúc giữa các nhóm CH₃.
 */
export function PentaneVsNeopentaneSvg() {
  const pentaneNodes = [
    [50, 44],
    [88, 32],
    [126, 44],
    [164, 32],
    [202, 44],
  ];
  const renderNeopentaneMol = (cx, cy, prefix) => {
    const branches = [
      [cx - 28, cy - 26],
      [cx - 28, cy + 26],
      [cx + 28, cy - 26],
      [cx + 28, cy + 26],
    ];
    return (
      <g key={prefix}>
        {branches.map(([bx, by], idx) => (
          <line key={idx} x1={cx} y1={cy} x2={bx} y2={by} stroke="#1B263B" strokeWidth="2.2" />
        ))}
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
              fill="#FFFBEB"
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
      viewBox="0 0 520 150"
      data-testid="svg-pentane-neopentane"
      className="w-full h-auto bg-white rounded-xl border border-slate-200"
    >
      {/* Trái: Pentane mạch thẳng, 5 tiếp xúc */}
      <text x="126" y="18" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#047857">
        Pentane mạch thẳng · t°s = 36 °C (nhiều tiếp xúc)
      </text>
      <polyline
        fill="none"
        stroke="#1B263B"
        strokeWidth="3"
        points={pentaneNodes.map(([x, y]) => `${x},${y}`).join(' ')}
      />
      <polyline
        fill="none"
        stroke="#1B263B"
        strokeWidth="3"
        points={pentaneNodes.map(([x, y]) => `${x},${y + 56}`).join(' ')}
      />
      {pentaneNodes.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="7" fill="#D1FAE5" stroke="#059669" strokeWidth="1.6" />
          <circle cx={x} cy={y + 56} r="7" fill="#D1FAE5" stroke="#059669" strokeWidth="1.6" />
          <path
            d={`M ${x} ${y + 10} Q ${x - 4} ${y + 21} ${x + 3} ${y + 31} T ${x} ${y + 46}`}
            fill="none"
            stroke="#E84A27"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
        </g>
      ))}
      <text x="126" y="136" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#475569">
        5 vị trí tiếp xúc ~~~ dọc mạch C₅H₁₂
      </text>

      <line x1="260" y1="10" x2="260" y2="140" stroke="#E2E8F0" strokeWidth="1.5" strokeDasharray="4 3" />

      {/* Phải: 2 phân tử Neopentane chữ X cạnh nhau, 2 điểm tiếp xúc ~~~ giữa các nhóm CH₃ */}
      <text x="394" y="18" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#B45309">
        Neopentane dạng cầu · t°s = 9,5 °C (ít tiếp xúc)
      </text>
      {renderNeopentaneMol(322, 75, 'neo1')}
      {renderNeopentaneMol(466, 75, 'neo2')}

      {/* 2 nét lượn sóng ~~~ nối giữa 2 cặp nhóm CH₃ đối diện nhau */}
      <path
        d="M 369 49 Q 375.25 42 381.5 49 T 394 49 T 406.5 49 T 419 49"
        fill="none"
        stroke="#E84A27"
        strokeWidth="2.4"
        strokeDasharray="4 2.2"
      />
      <path
        d="M 369 101 Q 375.25 94 381.5 101 T 394 101 T 406.5 101 T 419 101"
        fill="none"
        stroke="#E84A27"
        strokeWidth="2.4"
        strokeDasharray="4 2.2"
      />
      <rect x="369" y="66.5" width="50" height="17" rx="8.5" fill="#FFF7ED" stroke="#FDBA74" strokeWidth="1" />
      <text x="394" y="78" textAnchor="middle" fontSize="8" fontWeight="900" fill="#C2410C">
        2 tiếp xúc
      </text>

      <text x="394" y="136" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#475569">
        Chỉ có 2 điểm tiếp xúc ~~~ giữa các nhóm CH₃
      </text>
    </svg>
  );
}

/**
 * CTCT SVG cho 2 bẫy nâng cao tương tác van der Waals:
 * - Bẫy 1: CCl₄ (80e, không cực, 76,8 °C) > CHCl₃ (64e, phân cực, 61,2 °C)
 * - Bẫy 2: CH₃F (18e, phân cực, -78,3 °C) > C₂H₆ (18e, không cực, -89 °C)
 */
export function VanDerWaalsTrapsSvg() {
  return (
    <svg
      viewBox="0 0 460 132"
      data-testid="svg-vdw-traps"
      className="w-full h-auto bg-white rounded-xl border border-amber-200"
    >
      {/* Bẫy 1: CCl₄ vs CHCl₃ */}
      <rect x="8" y="8" width="214" height="116" rx="12" fill="#FFFBEB" stroke="#FCD34D" strokeWidth="1.4" />
      <text x="115" y="26" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#92400E">
        Bẫy 1: CCl₄ (80e) &gt; CHCl₃ (64e)
      </text>
      <circle cx="58" cy="68" r="24" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
      <text x="58" y="68" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#166534">CCl₄</text>
      <text x="58" y="81" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#166534">Không cực</text>
      <text x="58" y="108" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#E84A27">76,8 °C</text>

      <text x="112" y="72" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1B263B">&gt;</text>

      <circle cx="168" cy="68" r="21" fill="#E0F2FE" stroke="#0284C7" strokeWidth="2" />
      <text x="168" y="68" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0369A1">CHCl₃</text>
      <text x="168" y="81" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0369A1">Phân cực</text>
      <text x="168" y="108" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#475569">61,2 °C</text>

      {/* Bẫy 2: CH₃F vs C₂H₆ */}
      <rect x="238" y="8" width="214" height="116" rx="12" fill="#F0F9FF" stroke="#7DD3FC" strokeWidth="1.4" />
      <text x="345" y="26" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#0369A1">
        Bẫy 2 (cùng 18e): CH₃F &gt; C₂H₆
      </text>
      <rect x="252" y="48" width="70" height="36" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.8" />
      <text x="287" y="64" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#1D4ED8">CH₃–F</text>
      <text x="287" y="77" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#DC2626">δ⁺ / δ⁻ (Cực)</text>
      <text x="287" y="108" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#E84A27">−78,3 °C</text>

      <text x="342" y="72" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1B263B">&gt;</text>

      <rect x="364" y="48" width="74" height="36" rx="10" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.8" />
      <text x="401" y="64" textAnchor="middle" fontSize="10.5" fontWeight="900" fill="#334155">CH₃–CH₃</text>
      <text x="401" y="77" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#64748B">Không cực</text>
      <text x="401" y="108" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#475569">−89,0 °C</text>
    </svg>
  );
}
