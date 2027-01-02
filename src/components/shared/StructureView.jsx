import React, { useState, useEffect, useId, useRef } from 'react';
import { Eye, Volume2, Plus, Minus, RotateCcw, X } from '../Icons';
import { useAccessibleModal } from './ModalShell';
import { playSound } from '../../utils/helpers';

/* ---------- CHUẨN HÓA TÊN HÓA HỌC ĐỂ ĐỌC PHÁT ÂM TIẾNG ANH CHUẨN ---------- */
const SUBSCRIPT_MAP = {
  '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
  '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
};

export function formatChemicalForSpeech(raw) {
  if (!raw) return '';
  let s = String(raw)
    .trim()
    .replace(/[₀-₉]/g, ch => SUBSCRIPT_MAP[ch] ?? ch);

  const romanMap = [
    ['(VII)', ' seven '],
    ['(VI)', ' six '],
    ['(V)', ' five '],
    ['(IV)', ' four '],
    ['(III)', ' three '],
    ['(II)', ' two '],
    ['(I)', ' one '],
  ];
  for (const [roman, word] of romanMap) {
    s = s.replace(new RegExp(roman.replace(/[()]/g, '\\$&'), 'gi'), word);
  }

  s = s
    .replace(/α-/g, 'alpha ')
    .replace(/β-/g, 'beta ')
    .replace(/α/g, 'alpha ')
    .replace(/β/g, 'beta ')
    .replace(/(^|\s)o-/gi, '$1ortho ')
    .replace(/(^|\s)m-/gi, '$1meta ')
    .replace(/(^|\s)p-/gi, '$1para ')
    .replace(/(^|\s)sec-/gi, '$1sec ')
    .replace(/(^|\s)tert-/gi, '$1tert ')
    .replace(/[()]/g, ' ')
    .replace(/(\d),(\d)/g, '$1, $2')
    .replace(/(\d),(\d)/g, '$1, $2')
    .replace(/N,N/g, 'N, N')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return s;
}

export function speakEnglish(text) {
  if (typeof window === 'undefined' || !window.speechSynthesis || !text) return;
  try {
    const spoken = formatChemicalForSpeech(text);
    if (!spoken) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = 'en-US';
    utter.rate = 0.88;
    const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    const enVoice = voices.find(v => v.lang === 'en-US') || voices.find(v => v.lang && v.lang.startsWith('en'));
    if (enVoice) utter.voice = enVoice;
    setTimeout(() => {
      try {
        window.speechSynthesis.speak(utter);
      } catch { /* ignore */ }
    }, 35);
  } catch { /* ignore */ }
}

function flatHexPoints(cx, cy, r = 44) {
  const dx = r * 0.5;
  const dy = r * 0.866;
  return `${cx + r},${cy} ${cx + dx},${cy + dy} ${cx - dx},${cy + dy} ${cx - r},${cy} ${cx - dx},${cy - dy} ${cx + dx},${cy - dy}`;
}

function pointyHexPoints(cx, cy, r = 48) {
  const dx = r * 0.866;
  const dy = r * 0.5;
  return `${cx},${cy - r} ${cx + dx},${cy - dy} ${cx + dx},${cy + dy} ${cx},${cy + r} ${cx - dx},${cy + dy} ${cx - dx},${cy - dy}`;
}

/* ---------- VẼ ĐỒNG PHÂN HÌNH HỌC CIS- / TRANS- ---------- */
function GeomSVG({ geomType, showSol, compact = false, fullWidth = false }) {
  const isCis = geomType === 'cis_but2ene';
  const svgClass = fullWidth ? 'w-full h-auto' : `w-full mx-auto h-auto ${compact ? 'max-h-[155px]' : 'max-w-xl'}`;
  return (
    <svg viewBox="0 0 510 190" className={svgClass}>
      {showSol && (
        <line x1="95" y1="95" x2="415" y2="95" stroke="#E84A27" strokeWidth="1.5" strokeDasharray="6 4" />
      )}
      <line x1="215" y1="90" x2="295" y2="90" stroke="#1B263B" strokeWidth="3.2" />
      <line x1="215" y1="100" x2="295" y2="100" stroke="#1B263B" strokeWidth="3.2" />

      <line x1="215" y1="95" x2="155" y2="48" stroke="#E84A27" strokeWidth="3" />
      <line x1="215" y1="95" x2="155" y2="142" stroke="#94A3B8" strokeWidth="2.5" />

      <line x1="295" y1="95" x2="355" y2="48" stroke={isCis ? '#E84A27' : '#94A3B8'} strokeWidth={isCis ? 3 : 2.5} />
      <line x1="295" y1="95" x2="355" y2="142" stroke={isCis ? '#94A3B8' : '#E84A27'} strokeWidth={isCis ? 2.5 : 3} />

      <circle cx="215" cy="95" r="18" fill="#FFF7ED" stroke="#1B263B" strokeWidth="2.2" />
      <text x="215" y="100" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">C</text>
      <circle cx="295" cy="95" r="18" fill="#FFF7ED" stroke="#1B263B" strokeWidth="2.2" />
      <text x="295" y="100" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">C</text>

      <rect x="112" y="28" width="52" height="30" rx="10" fill="#FFF7ED" stroke="#E84A27" strokeWidth="2" />
      <text x="138" y="48" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#C2410C">CH₃</text>
      <circle cx="144" cy="148" r="15" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
      <text x="144" y="153" textAnchor="middle" fontSize="13" fontWeight="800" fill="#64748B">H</text>

      {isCis ? (
        <>
          <rect x="346" y="28" width="52" height="30" rx="10" fill="#FFF7ED" stroke="#E84A27" strokeWidth="2" />
          <text x="372" y="48" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#C2410C">CH₃</text>
          <circle cx="366" cy="148" r="15" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
          <text x="366" y="153" textAnchor="middle" fontSize="13" fontWeight="800" fill="#64748B">H</text>
        </>
      ) : (
        <>
          <circle cx="366" cy="42" r="15" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
          <text x="366" y="47" textAnchor="middle" fontSize="13" fontWeight="800" fill="#64748B">H</text>
          <rect x="346" y="132" width="52" height="30" rx="10" fill="#FFF7ED" stroke="#E84A27" strokeWidth="2" />
          <text x="372" y="152" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#C2410C">CH₃</text>
        </>
      )}

      {showSol && !compact && (
        <text x="255" y="180" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#E84A27">
          {isCis ? 'Hai nhóm –CH₃ nằm CÙNG PHÍA → cis-' : 'Hai nhóm –CH₃ nằm KHÁC PHÍA (chéo) → trans-'}
        </text>
      )}
    </svg>
  );
}

/* ---------- VẼ VÒNG CYCLOALKANE & FULL DẪN XUẤT BENZENE ---------- */
function RingSVG({ ringType, showSol, compact = false, fullWidth = false }) {
  const svgClass = fullWidth ? 'w-full h-auto' : `w-full mx-auto h-auto ${compact ? 'max-h-[155px]' : 'max-w-xl'}`;

  if (ringType === 'cyclo3') {
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <polygon points="255,34 318,144 192,144" fill="#FFF7ED" stroke="#1B263B" strokeWidth="3.5" strokeLinejoin="round" />
        <text x="255" y="170" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748B">Vòng no 3 cạnh (C₃H₆)</text>
      </svg>
    );
  }
  if (ringType === 'cyclo4') {
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <polygon points="205,42 305,42 305,142 205,142" fill="#FFF7ED" stroke="#1B263B" strokeWidth="3.5" strokeLinejoin="round" />
        <text x="255" y="170" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748B">Vòng no 4 cạnh (C₄H₈)</text>
      </svg>
    );
  }
  if (ringType === 'cyclo5') {
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <polygon points="255,28 318,74 294,146 216,146 192,74" fill="#FFF7ED" stroke="#1B263B" strokeWidth="3.5" strokeLinejoin="round" />
        <text x="255" y="172" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748B">Vòng no 5 cạnh (C₅H₁₀)</text>
      </svg>
    );
  }
  if (ringType === 'cyclo6') {
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <polygon points={pointyHexPoints(255, 92, 52)} fill="#FFF7ED" stroke="#1B263B" strokeWidth="3.5" strokeLinejoin="round" />
        <text x="255" y="172" textAnchor="middle" fontSize="12" fontWeight="700" fill="#64748B">Vòng no 6 cạnh (C₆H₁₂)</text>
      </svg>
    );
  }
  if (ringType === 'benzene') {
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <polygon points={pointyHexPoints(255, 95, 52)} fill="#FFF7ED" stroke="#1B263B" strokeWidth="3.2" strokeLinejoin="round" />
        <circle cx="255" cy="95" r="32" fill="none" stroke="#E84A27" strokeWidth="2.5" strokeDasharray="6 3" />
      </svg>
    );
  }
  if (ringType === 'naphthalene') {
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <polygon points={pointyHexPoints(213, 95, 48)} fill="#FFF7ED" stroke="#1B263B" strokeWidth="3.2" strokeLinejoin="round" />
        <polygon points={pointyHexPoints(297, 95, 48)} fill="#FFF7ED" stroke="#1B263B" strokeWidth="3.2" strokeLinejoin="round" />
        <circle cx="213" cy="95" r="27" fill="none" stroke="#E84A27" strokeWidth="2.3" strokeDasharray="5 3" />
        <circle cx="297" cy="95" r="27" fill="none" stroke="#E84A27" strokeWidth="2.3" strokeDasharray="5 3" />
      </svg>
    );
  }
  if (ringType === 'o_xylene' || ringType === 'm_xylene' || ringType === 'p_xylene') {
    const numPts = [
      { n: '1', x: 255, y: 60 },
      { n: '2', x: 286, y: 78 },
      { n: '3', x: 286, y: 112 },
      { n: '4', x: 255, y: 130 },
    ];
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <polygon points={pointyHexPoints(255, 95, 48)} fill="#FFF7ED" stroke="#1B263B" strokeWidth="3.2" strokeLinejoin="round" />
        <circle cx="255" cy="95" r="26" fill="none" stroke="#E84A27" strokeWidth="2.2" strokeDasharray="5 3" />
        <line x1="255" y1="47" x2="255" y2="23" stroke="#1B263B" strokeWidth="3" />
        <text x="255" y="16" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">CH₃</text>

        {ringType === 'o_xylene' && (
          <g>
            <line x1="297" y1="71" x2="325" y2="55" stroke="#1B263B" strokeWidth="3" />
            <text x="348" y="55" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">CH₃</text>
          </g>
        )}
        {ringType === 'm_xylene' && (
          <g>
            <line x1="297" y1="119" x2="325" y2="135" stroke="#1B263B" strokeWidth="3" />
            <text x="348" y="146" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">CH₃</text>
          </g>
        )}
        {ringType === 'p_xylene' && (
          <g>
            <line x1="255" y1="143" x2="255" y2="165" stroke="#1B263B" strokeWidth="3" />
            <text x="255" y="182" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">CH₃</text>
          </g>
        )}

        {showSol && numPts.map(p => (
          <g key={p.n} transform={`translate(${p.x}, ${p.y})`}>
            <circle r="8.5" fill="#E84A27" />
            <text y="3.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">{p.n}</text>
          </g>
        ))}
      </svg>
    );
  }
  if (ringType === 'phenyl_acetate') {
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <line x1="80" y1="112" x2="165" y2="112" stroke="#1B263B" strokeWidth="3" />
        <line x1="161" y1="112" x2="161" y2="54" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="169" y1="112" x2="169" y2="54" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="165" y1="112" x2="255" y2="112" stroke="#1B263B" strokeWidth="3" />
        <line x1="255" y1="112" x2="334" y2="112" stroke="#E84A27" strokeWidth="3.2" />

        <rect x="52" y="96" width="52" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="78" y="117" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">CH₃</text>
        <rect x="145" y="96" width="40" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="165" y="117" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">C</text>
        <rect x="145" y="28" width="40" height="30" rx="10" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="1.5" />
        <text x="165" y="48" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#DC2626">O</text>
        <rect x="235" y="96" width="40" height="32" rx="10" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="1.5" />
        <text x="255" y="117" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#DC2626">O</text>

        <polygon points={flatHexPoints(378, 112, 44)} fill="#FFF7ED" stroke="#1B263B" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="378" cy="112" r="25" fill="none" stroke="#E84A27" strokeWidth="2.2" strokeDasharray="5 3" />
      </svg>
    );
  }
  if (ringType === 'benzyl_acetate') {
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <line x1="56" y1="112" x2="130" y2="112" stroke="#1B263B" strokeWidth="3" />
        <line x1="126" y1="112" x2="126" y2="54" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="134" y1="112" x2="134" y2="54" stroke="#1B263B" strokeWidth="2.8" />
        <line x1="130" y1="112" x2="210" y2="112" stroke="#1B263B" strokeWidth="3" />
        <line x1="210" y1="112" x2="295" y2="112" stroke="#1B263B" strokeWidth="3" />
        <line x1="295" y1="112" x2="372" y2="112" stroke="#E84A27" strokeWidth="3.2" />

        <rect x="30" y="96" width="48" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="54" y="117" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">CH₃</text>
        <rect x="112" y="96" width="36" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
        <text x="130" y="117" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">C</text>
        <rect x="112" y="28" width="36" height="30" rx="10" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="1.5" />
        <text x="130" y="48" textAnchor="middle" fontSize="13" fontWeight="900" fill="#DC2626">O</text>
        <rect x="192" y="96" width="36" height="32" rx="10" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="1.5" />
        <text x="210" y="117" textAnchor="middle" fontSize="13" fontWeight="900" fill="#DC2626">O</text>
        <rect x="270" y="96" width="50" height="32" rx="10" fill={showSol ? '#FFF7ED' : '#fff'} stroke={showSol ? '#E84A27' : '#CBD5E1'} strokeWidth={showSol ? 2.2 : 1.5} />
        <text x="295" y="117" textAnchor="middle" fontSize="13" fontWeight="900" fill={showSol ? '#C2410C' : '#1B263B'}>CH₂</text>

        <polygon points={flatHexPoints(414, 112, 42)} fill="#FFF7ED" stroke="#1B263B" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="414" cy="112" r="24" fill="none" stroke="#E84A27" strokeWidth="2.2" strokeDasharray="5 3" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 510 190" className={svgClass}>
      <polygon points={flatHexPoints(175, 102, 44)} fill="#FFF7ED" stroke="#1B263B" strokeWidth="3" strokeLinejoin="round" />
      <circle cx="175" cy="102" r="25" fill="none" stroke="#E84A27" strokeWidth="2.2" strokeDasharray="5 3" />
      <line x1="219" y1="102" x2="275" y2="102" stroke="#1B263B" strokeWidth="3" />

      {ringType === 'toluene' && (
        <g>
          <rect x="268" y="86" width="54" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="295" y="107" textAnchor="middle" fontSize="14" fontWeight="800" fill="#1B263B">CH₃</text>
        </g>
      )}
      {ringType === 'phenol' && (
        <g>
          <rect x="268" y="86" width="50" height="32" rx="10" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="1.5" />
          <text x="293" y="107" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">OH</text>
        </g>
      )}
      {ringType === 'aniline' && (
        <g>
          <rect x="268" y="86" width="54" height="32" rx="10" fill="#DBEAFE" stroke="#93C5FD" strokeWidth="1.5" />
          <text x="295" y="107" textAnchor="middle" fontSize="14" fontWeight="900" fill="#2563EB">NH₂</text>
        </g>
      )}
      {ringType === 'chlorobenzene' && (
        <g>
          <rect x="268" y="86" width="46" height="32" rx="10" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="1.5" />
          <text x="291" y="107" textAnchor="middle" fontSize="14" fontWeight="900" fill="#16A34A">Cl</text>
        </g>
      )}
      {ringType === 'ethylbenzene' && (
        <g>
          <line x1="295" y1="102" x2="375" y2="102" stroke="#1B263B" strokeWidth="3" />
          <rect x="268" y="86" width="54" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="295" y="107" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">CH₂</text>
          <rect x="352" y="86" width="54" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="379" y="107" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">CH₃</text>
        </g>
      )}
      {ringType === 'benzyl_alcohol' && (
        <g>
          <line x1="295" y1="102" x2="375" y2="102" stroke="#1B263B" strokeWidth="3" />
          <rect x="268" y="86" width="54" height="32" rx="10" fill={showSol ? '#FFF7ED' : '#fff'} stroke={showSol ? '#E84A27' : '#CBD5E1'} strokeWidth={showSol ? 2.2 : 1.5} />
          <text x="295" y="107" textAnchor="middle" fontSize="13.5" fontWeight="900" fill={showSol ? '#C2410C' : '#1B263B'}>CH₂</text>
          <rect x="352" y="86" width="50" height="32" rx="10" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="1.5" />
          <text x="377" y="107" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2636">OH</text>
        </g>
      )}
      {ringType === 'styrene' && (
        <g>
          <line x1="295" y1="98" x2="375" y2="98" stroke="#1B263B" strokeWidth="2.8" />
          <line x1="295" y1="106" x2="375" y2="106" stroke="#1B263B" strokeWidth="2.8" />
          <rect x="268" y="86" width="50" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="293" y="107" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">CH</text>
          <rect x="354" y="86" width="54" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="381" y="107" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">CH₂</text>
        </g>
      )}
      {ringType === 'cumene' && (
        <g>
          <line x1="292" y1="102" x2="365" y2="54" stroke="#1B263B" strokeWidth="3" />
          <line x1="292" y1="102" x2="365" y2="150" stroke="#1B263B" strokeWidth="3" />
          <rect x="268" y="86" width="48" height="32" rx="10" fill={showSol ? '#FFF7ED' : '#fff'} stroke={showSol ? '#E84A27' : '#CBD5E1'} strokeWidth={showSol ? 2.2 : 1.5} />
          <text x="292" y="107" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#1B263B">CH</text>
          <rect x="348" y="36" width="54" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="375" y="57" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">CH₃</text>
          <rect x="348" y="136" width="54" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="375" y="157" textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1B263B">CH₃</text>
        </g>
      )}
      {ringType === 'benzaldehyde' && (
        <g>
          <line x1="286" y1="102" x2="286" y2="46" stroke="#1B263B" strokeWidth="2.8" />
          <line x1="294" y1="102" x2="294" y2="46" stroke="#1B263B" strokeWidth="2.8" />
          <line x1="290" y1="102" x2="365" y2="102" stroke="#1B263B" strokeWidth="3" />
          <rect x="270" y="86" width="40" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="290" y="107" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">C</text>
          <rect x="270" y="22" width="40" height="30" rx="10" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="1.5" />
          <text x="290" y="42" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">O</text>
          <rect x="350" y="86" width="40" height="32" rx="10" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="370" y="107" textAnchor="middle" fontSize="14" fontWeight="800" fill="#475569">H</text>
        </g>
      )}
      {ringType === 'benzoic_acid' && (
        <g>
          <line x1="286" y1="102" x2="286" y2="46" stroke="#1B263B" strokeWidth="2.8" />
          <line x1="294" y1="102" x2="294" y2="46" stroke="#1B263B" strokeWidth="2.8" />
          <line x1="290" y1="102" x2="368" y2="102" stroke="#1B263B" strokeWidth="3" />
          <rect x="270" y="86" width="40" height="32" rx="10" fill="#fff" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="290" y="107" textAnchor="middle" fontSize="14" fontWeight="900" fill="#1B263B">C</text>
          <rect x="270" y="22" width="40" height="30" rx="10" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="1.5" />
          <text x="290" y="42" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">O</text>
          <rect x="352" y="86" width="50" height="32" rx="10" fill="#FEE2E2" stroke="#FCA5A5" strokeWidth="1.5" />
          <text x="377" y="107" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">OH</text>
        </g>
      )}
    </svg>
  );
}

/* ---------- VẼ VÒNG HAWORTH CARBOHYDRATE NHƯ SGK KNTT ---------- */
function HaworthSVG({ haworthType, compact = false, fullWidth = false }) {
  const svgClass = fullWidth ? 'w-full h-auto' : `w-full mx-auto h-auto ${compact ? 'max-h-[155px]' : 'max-w-xl'}`;

  if (haworthType === 'alpha_glucose' || haworthType === 'beta_glucose') {
    const isAlpha = haworthType === 'alpha_glucose';
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <polygon points="180,95 215,58 295,58 330,95 295,132 215,132" fill="#FFF7ED" stroke="#1B263B" strokeWidth="3" />
        <rect x="279" y="45" width="32" height="24" rx="6" fill="#FEE2E2" />
        <text x="295" y="62" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">O</text>
        <line x1="215" y1="58" x2="215" y2="26" stroke="#1B263B" strokeWidth="2.5" />
        <text x="215" y="20" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">CH₂OH</text>
        <line x1="330" y1="95" x2="330" y2={isAlpha ? 132 : 58} stroke="#E84A27" strokeWidth="3" />
        <text x="330" y={isAlpha ? 148 : 50} textAnchor="middle" fontSize="13" fontWeight="900" fill="#E84A27">OH (C1)</text>
        <line x1="295" y1="132" x2="295" y2="160" stroke="#1B263B" strokeWidth="2" />
        <text x="295" y="175" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">OH</text>
        <line x1="215" y1="132" x2="215" y2="104" stroke="#1B263B" strokeWidth="2" />
        <text x="215" y="99" textAnchor="middle" fontSize="11" fontWeight="700" fill="#475569">OH</text>
        <line x1="180" y1="95" x2="180" y2="130" stroke="#1B263B" strokeWidth="2" />
        <text x="180" y="146" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">OH</text>
      </svg>
    );
  }
  if (haworthType === 'beta_fructose') {
    return (
      <svg viewBox="0 0 510 190" className={svgClass}>
        <polygon points="255,48 325,92 298,142 212,142 185,92" fill="#FFF7ED" stroke="#1B263B" strokeWidth="3" />
        <rect x="239" y="34" width="32" height="24" rx="6" fill="#FEE2E2" />
        <text x="255" y="51" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">O</text>
        <line x1="185" y1="92" x2="185" y2="54" stroke="#1B263B" strokeWidth="2.5" />
        <text x="185" y="45" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">HOH₂C</text>
        <line x1="325" y1="92" x2="325" y2="56" stroke="#E84A27" strokeWidth="3" />
        <text x="325" y="47" textAnchor="middle" fontSize="13" fontWeight="900" fill="#E84A27">OH (C2)</text>
        <line x1="325" y1="92" x2="325" y2="130" stroke="#1B263B" strokeWidth="2.5" />
        <text x="325" y="146" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1B263B">CH₂OH</text>
        <text x="255" y="172" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#64748B">Vòng 5 cạnh (Furanose)</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 510 190" className={svgClass}>
      <polygon points="75,92 105,58 175,58 205,92 175,126 105,126" fill="#FFF7ED" stroke="#1B263B" strokeWidth="2.8" />
      <rect x="160" y="46" width="28" height="22" rx="6" fill="#FEE2E2" />
      <text x="174" y="62" textAnchor="middle" fontSize="13" fontWeight="900" fill="#DC2626">O</text>
      <text x="140" y="150" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#475569">α-glucose (6 cạnh)</text>
      <polyline points="205,92 255,112 305,92" fill="none" stroke="#E84A27" strokeWidth="3" />
      <circle cx="255" cy="112" r="13" fill="#FEE2E2" stroke="#E84A27" strokeWidth="2" />
      <text x="255" y="117" textAnchor="middle" fontSize="12" fontWeight="900" fill="#DC2626">O</text>
      <polygon points="365,52 425,92 402,136 328,136 305,92" fill="#EFF6FF" stroke="#1B263B" strokeWidth="2.8" />
      <rect x="351" y="39" width="28" height="22" rx="6" fill="#FEE2E2" />
      <text x="365" y="55" textAnchor="middle" fontSize="13" fontWeight="900" fill="#DC2626">O</text>
      <text x="365" y="155" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#475569">β-fructose (5 cạnh)</text>
    </svg>
  );
}

/* ---------- HIỂN THỊ CÔNG THỨC TỔNG HỢP ---------- */
export function StructureView({ item, showSol, compact = false, fullWidth = false }) {
  if (!item) return null;
  if (item.renderType === 'geom') return <GeomSVG geomType={item.geomType} showSol={showSol} compact={compact} fullWidth={fullWidth} />;
  if (item.renderType === 'ring') return <RingSVG ringType={item.ringType} showSol={showSol} compact={compact} fullWidth={fullWidth} />;
  if (item.renderType === 'haworth') return <HaworthSVG haworthType={item.haworthType} compact={compact} fullWidth={fullWidth} />;
  if (item.renderType === 'formula' || !item.nodes) {
    return (
      <div className={compact ? 'py-4 px-2 text-center' : 'py-8 text-center'}>
        <div className={`inline-block bg-slate-50 border border-slate-200 rounded-xl ${compact ? 'px-4 py-2.5' : 'px-8 py-5 border-2 rounded-2xl'}`}>
          <div className={`${fullWidth ? 'text-3xl sm:text-5xl' : compact ? 'text-lg sm:text-xl' : 'text-2xl sm:text-4xl'} font-black text-[#1B263B] tracking-wide`}>
            {item.formula || item.title}
          </div>
        </div>
      </div>
    );
  }

  return (
    <svg viewBox="0 0 510 185" className={fullWidth ? 'w-full h-auto' : `w-full mx-auto h-auto ${compact ? 'max-h-[155px]' : 'max-w-xl'}`}>
      {(item.bonds || []).map(([a, b, order], i) => {
        const n1 = item.nodes.find(n => n.id === a), n2 = item.nodes.find(n => n.id === b);
        if (!n1 || !n2) return null;
        const isMain = showSol && n1.m && n2.m, stroke = isMain ? '#E84A27' : '#1B263B';
        const dx = n2.x - n1.x, dy = n2.y - n1.y, len = Math.hypot(dx, dy) || 1, px = (-dy / len) * 4, py = (dx / len) * 4;
        return (
          <g key={i}>
            {order === 1 && <line x1={n1.x} y1={n1.y} x2={n2.x} y2={n2.y} stroke={stroke} strokeWidth={isMain ? 4 : 3} />}
            {order === 2 && (<><line x1={n1.x + px} y1={n1.y + py} x2={n2.x + px} y2={n2.y + py} stroke={stroke} strokeWidth={3} /><line x1={n1.x - px} y1={n1.y - py} x2={n2.x - px} y2={n2.y - py} stroke={stroke} strokeWidth={3} /></>)}
            {order === 3 && (<><line x1={n1.x} y1={n1.y} x2={n2.x} y2={n2.y} stroke={stroke} strokeWidth={2.5} /><line x1={n1.x + px * 1.4} y1={n1.y + py * 1.4} x2={n2.x + px * 1.4} y2={n2.y + py * 1.4} stroke={stroke} strokeWidth={2.5} /><line x1={n1.x - px * 1.4} y1={n1.y - py * 1.4} x2={n2.x - px * 1.4} y2={n2.y - py * 1.4} stroke={stroke} strokeWidth={2.5} /></>)}
          </g>
        );
      })}
      {(item.nodes || []).map(n => (
        <g key={n.id}>
          <rect x={n.x - 27} y={n.y - 16} width={54} height={32} rx={10} fill={showSol && n.m ? '#FFF7ED' : '#FFFFFF'} stroke={showSol && n.m ? '#E84A27' : '#CBD5E1'} strokeWidth={showSol && n.m ? 2.5 : 1.5} />
          <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill={showSol && n.m ? '#C2410C' : '#1B263B'}>{n.l}</text>
          {showSol && n.c && (<g transform={`translate(${n.x}, ${n.y + 27})`}><circle r={9.5} fill="#E84A27" /><text y={3.5} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fff">{n.c}</text></g>)}
        </g>
      ))}
    </svg>
  );
}

/* ---------- CỬA SỔ PHÓNG TO / THU NHỎ CTCT (LIGHTBOX ZOOM) ---------- */
export function StructureZoomModal({ data, onClose, soundEnabled }) {
  const [zoom, setZoom] = useState(115);
  const [showSol, setShowSol] = useState(Boolean(data?.showSol));
  const modalRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    setZoom(115);
    setShowSol(Boolean(data?.showSol));
  }, [data]);

  const isOpen = Boolean(data && (data.item || data.svgHtml));
  useAccessibleModal({ open: isOpen, onClose, containerRef: modalRef });

  if (!isOpen) return null;
  const { item, svgHtml, formula, name, altName, breakdown, revealAnswer = true } = data;
  const displayFormula = formula || item?.formula || '';
  const displayName = name || item?.answer || '';

  const changeZoom = (delta) => {
    setZoom(z => Math.max(75, Math.min(225, z + delta)));
    playSound('click', soundEnabled);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl modal-max-h flex flex-col overflow-hidden outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-5 py-3 bg-[#1B263B] text-white flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div id={titleId} className="text-xs sm:text-sm font-extrabold">
            Xem phóng to công thức cấu tạo {revealAnswer && displayFormula ? `· ${displayFormula}` : ''}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => changeZoom(-25)}
              disabled={zoom <= 75}
              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40 cursor-pointer"
              title="Thu nhỏ (-25%)"
              aria-label="Thu nhỏ công thức cấu tạo (-25%)"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => { setZoom(100); playSound('click', soundEnabled); }}
              className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-extrabold tabular-nums cursor-pointer flex items-center gap-1"
              title="Đặt lại 100%"
              aria-label="Đặt lại mức thu phóng 100%"
            >
              {zoom}% <RotateCcw className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => changeZoom(25)}
              disabled={zoom >= 225}
              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40 cursor-pointer"
              title="Phóng to (+25%)"
              aria-label="Phóng to công thức cấu tạo (+25%)"
            >
              <Plus className="w-4 h-4" />
            </button>

            {revealAnswer && !svgHtml && (
              <button
                type="button"
                onClick={() => { setShowSol(s => !s); playSound('click', soundEnabled); }}
                className={`ml-1 px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer flex items-center gap-1 ${
                  showSol ? 'bg-[#E84A27] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'
                }`}
              >
                <Eye className="w-3.5 h-3.5" /> Đánh số
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="ml-1 p-1.5 rounded-lg bg-white/15 hover:bg-red-500 text-white cursor-pointer"
              title="Đóng (Esc)"
              aria-label="Đóng cửa sổ phóng to công thức cấu tạo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-auto overscroll-contain bg-slate-50 p-4 sm:p-6 flex items-center justify-center">
          <div
            style={{ width: `${zoom}%` }}
            className="mx-auto bg-white rounded-2xl border border-slate-200 p-4 shadow-xs transition-all duration-150 shrink-0"
          >
            {svgHtml ? (
              <div
                className={`w-full flex items-center justify-center [&_.dp-hinh]:max-h-[420px] [&_.dp-hinh]:max-w-none [&_.dp-hinh]:w-full ${
                  revealAnswer ? '' : '[&_svg_line]:!stroke-[#1B263B] [&_svg_text]:!fill-[#1B263B]'
                }`}
                dangerouslySetInnerHTML={{ __html: svgHtml }}
              />
            ) : (
              <StructureView item={item} showSol={showSol} fullWidth={true} />
            )}
          </div>
        </div>

        {revealAnswer && (
          <div className="px-5 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg sm:text-xl font-black text-[#E84A27]">{displayName}</span>
                {altName && (
                  <button
                    type="button"
                    onClick={() => speakEnglish(altName)}
                    className="text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 px-2.5 py-1 rounded-lg cursor-pointer inline-flex items-center gap-1"
                  >
                    {altName} <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              {breakdown && <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{breakdown}</p>}
            </div>

            <button
              type="button"
              onClick={() => speakEnglish(displayName)}
              className="bg-[#1B263B] hover:bg-[#E84A27] text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1.5 shrink-0 transition"
            >
              <Volume2 className="w-4 h-4" /> Nghe phát âm
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default StructureView;
