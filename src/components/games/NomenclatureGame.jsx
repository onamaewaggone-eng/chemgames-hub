import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Check, ArrowRight, Eye, Filter, Volume2, Trash2, X, Plus, Minus, RotateCcw,
  BookOpen, Lightbulb, AlertTriangle, GraduationCap, Sparkles, LayoutGrid,
} from '../Icons';
import { TeacherPanel, EmptyFilterState, GameHUD, QuickGuideCard } from '../SharedUI';
import { playSound, useGameTimer, getChapterLabel } from '../../utils/helpers';
import { DATA_NOMENCLATURE, NOMENCLATURE_GROUPS } from '../../data/nomenclatureData';
import {
  NOMENCLATURE_LESSONS,
  LESSON_GRADES,
  CARBON_PREFIXES,
} from '../../data/nomenclatureLessons';

const PLAY_MODES = [
  { id: 'chips', label: 'Kéo thả ghép tên' },
  { id: 'type', label: 'Gõ tên' },
  { id: 'draw', label: 'Vẽ công thức cấu tạo' },
  { id: 'match', label: 'Ghép cặp' },
];

const VALENCE_MAP = { C: 4, N: 3, O: 2 };

function normalizeName(str) {
  return (str || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/α/g, 'alpha')
    .replace(/β/g, 'beta');
}

/* ---------- CHUẨN HÓA TÊN HÓA HỌC ĐỂ ĐỌC PHÁT ÂM TIẾNG ANH CHUẨN ---------- */
function formatChemicalForSpeech(raw) {
  if (!raw) return '';
  let s = String(raw).trim();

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

function speakEnglish(text) {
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

function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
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
          <text x="377" y="107" textAnchor="middle" fontSize="14" fontWeight="900" fill="#DC2626">OH</text>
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
function StructureView({ item, showSol, compact = false, fullWidth = false }) {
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
function StructureZoomModal({ data, onClose, soundEnabled }) {
  const [zoom, setZoom] = useState(115);
  const [showSol, setShowSol] = useState(Boolean(data?.showSol));

  useEffect(() => {
    setZoom(115);
    setShowSol(Boolean(data?.showSol));
  }, [data]);

  useEffect(() => {
    if (!data) return;
    const handleEsc = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [data, onClose]);

  if (!data || !data.item) return null;
  const { item, name, altName, breakdown, revealAnswer = true } = data;

  const changeZoom = (delta) => {
    setZoom(z => Math.max(75, Math.min(225, z + delta)));
    playSound('click', soundEnabled);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Thanh công cụ Zoom */}
        <div className="px-4 sm:px-5 py-3 bg-[#1B263B] text-white flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs sm:text-sm font-extrabold">
            Xem phóng to công thức cấu tạo {revealAnswer && item.formula ? `· ${item.formula}` : ''}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => changeZoom(-25)}
              disabled={zoom <= 75}
              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40 cursor-pointer"
              title="Thu nhỏ (-25%)"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => { setZoom(100); playSound('click', soundEnabled); }}
              className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-extrabold tabular-nums cursor-pointer flex items-center gap-1"
              title="Đặt lại 100%"
            >
              {zoom}% <RotateCcw className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => changeZoom(25)}
              disabled={zoom >= 225}
              className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 disabled:opacity-40 cursor-pointer"
              title="Phóng to (+25%)"
            >
              <Plus className="w-4 h-4" />
            </button>

            {revealAnswer && (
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
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Vùng hiển thị CTCT có thể kéo cuộn khi zoom lớn */}
        <div className="flex-1 overflow-auto bg-slate-50 p-4 sm:p-6 flex items-center justify-center min-h-[260px]">
          <div
            style={{ width: `${zoom}%` }}
            className="mx-auto bg-white rounded-2xl border border-slate-200 p-4 shadow-xs transition-all duration-150 shrink-0"
          >
            <StructureView item={item} showSol={showSol} fullWidth={true} />
          </div>
        </div>

        {/* Chân trang: Tên chuẩn + Tên thường + Loa (chỉ hiện khi được phép lộ đáp án) */}
        {revealAnswer && (
          <div className="px-5 py-3.5 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-lg sm:text-xl font-black text-[#E84A27]">{name || item.answer}</span>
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
              onClick={() => speakEnglish(name || item.answer)}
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

/* ---------- CHẾ ĐỘ HỌC: CHIA RIÊNG TỪNG LỚP 8–12 & GOM QUY TẮC + CTCT + TÊN + LOA ---------- */
function LearnRulesPanel({
  activeLessonId, onSelectLesson, allTopicIds, items, onPracticeLesson, onCustomizeLesson, onResetFilter, onZoomItem, soundEnabled,
}) {
  const [largeCards, setLargeCards] = useState(false);

  const itemById = useMemo(() => {
    const map = {};
    DATA_NOMENCLATURE.forEach(it => { map[it.id] = it; });
    return map;
  }, []);

  const lesson = NOMENCLATURE_LESSONS.find(l => l.id === activeLessonId) || NOMENCLATURE_LESSONS[0];
  const subLessonsOfGrade = useMemo(
    () => NOMENCLATURE_LESSONS.filter(l => l.grade === lesson.grade),
    [lesson.grade]
  );

  const matchedTopicIds = lesson.topicIds.filter(id => allTopicIds.includes(id));
  const matchedCount = items.filter(it => matchedTopicIds.includes(it.topicId)).length;

  const handleSelectGradeTab = (gradeNum) => {
    const firstOfGrade = NOMENCLATURE_LESSONS.find(l => l.grade === gradeNum);
    if (firstOfGrade) {
      onSelectLesson(firstOfGrade.id);
      playSound('click', soundEnabled);
    }
  };

  return (
    <div className="space-y-4">
      {/* Hàng 1: 5 nút chọn Lớp riêng biệt + Nút chuyển cỡ CTCT (2 cột / 1 cột lớn) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {LESSON_GRADES.map(g => {
            const isAct = lesson.grade === g.grade;
            return (
              <button
                key={g.grade}
                type="button"
                onClick={() => handleSelectGradeTab(g.grade)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer border ${
                  isAct
                    ? 'bg-[#1B263B] text-white border-[#1B263B] shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => { setLargeCards(v => !v); playSound('click', soundEnabled); }}
          className={`px-3 py-2 rounded-xl text-xs font-extrabold border cursor-pointer flex items-center gap-1.5 transition ${
            largeCards
              ? 'bg-[#E84A27] text-white border-[#E84A27]'
              : 'bg-white text-[#1B263B] border-slate-300 hover:bg-slate-50'
          }`}
          title="Chuyển kích thước thẻ CTCT giữa 2 cột gọn và 1 cột phóng lớn"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          {largeCards ? 'Đang phóng lớn (1 cột)' : 'Phóng lớn CTCT (1 cột)'}
        </button>
      </div>

      {/* Hàng 2 (nếu lớp có 2 phần con như Hóa 11, Hóa 12) */}
      {subLessonsOfGrade.length > 1 && (
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1.5 rounded-xl">
          {subLessonsOfGrade.map(sub => {
            const isSubAct = sub.id === lesson.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => { onSelectLesson(sub.id); playSound('click', soundEnabled); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  isSubAct ? 'bg-white text-[#E84A27] shadow-xs' : 'text-slate-600 hover:text-[#1B263B]'
                }`}
              >
                {sub.subLabel}
              </button>
            );
          })}
        </div>
      )}

      {/* Nội dung bài học */}
      <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-5">
        <div>
          <h3 className="text-base sm:text-lg font-black text-[#1B263B]">{lesson.title}</h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">{lesson.summary} (Bấm trực tiếp vào hình CTCT bất kỳ để phóng to / thu nhỏ.)</p>
        </div>

        {/* Bảng 10 tiền tố mạch Carbon */}
        {lesson.showCarbonTable && (
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2">
            <div className="text-xs font-extrabold text-[#1B263B] uppercase flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#E84A27]" /> Bảng 10 tiền tố số nguyên tử Carbon (1C → 10C)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {CARBON_PREFIXES.map(cp => (
                <button
                  key={cp.c}
                  type="button"
                  onClick={() => speakEnglish(cp.ex)}
                  title={`Bấm nghe phát âm mẫu: ${cp.ex}`}
                  className="bg-amber-50/70 hover:bg-amber-100 border border-amber-200 rounded-lg px-2.5 py-1.5 text-xs flex items-center justify-between cursor-pointer"
                >
                  <span className="font-black text-[#E84A27]">{cp.c}C</span>
                  <span className="font-extrabold text-[#1B263B]">{cp.pre}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Từng khối: CÁCH ĐẶT TÊN + NGAY DƯỚI LÀ CTCT KÈM TÊN & LOA */}
        <div className="space-y-4">
          {lesson.rules.map((rule, rIdx) => (
            <div key={rIdx} className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3.5 shadow-2xs">
              <div className="space-y-2">
                <div className="text-sm font-black text-indigo-800 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>{rule.title}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {rule.parts.map((part, pIdx) => (
                    <span key={pIdx} className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-[#1B263B] text-white">
                      {part}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{rule.note}</p>
              </div>

              <div className={`pt-3 border-t border-slate-100 grid grid-cols-1 ${largeCards ? '' : 'md:grid-cols-2'} gap-3`}>
                {rule.examples.map((ex, eIdx) => {
                  const structItem = itemById[ex.itemId];
                  const openZoom = () => onZoomItem({
                    item: structItem,
                    name: ex.name,
                    altName: ex.altName,
                    breakdown: ex.breakdown,
                    showSol: true,
                    revealAnswer: true,
                  });

                  return (
                    <div
                      key={eIdx}
                      className="bg-slate-50/80 border border-slate-200 rounded-xl p-3 flex flex-col justify-between gap-2.5"
                    >
                      {/* Khung CTCT có nút phóng to & bấm vào để zoom */}
                      <div
                        onClick={openZoom}
                        title="Bấm để phóng to / thu nhỏ CTCT"
                        className="relative group bg-white rounded-lg border border-slate-100 hover:border-[#E84A27] px-2 py-2 flex items-center justify-center min-h-[96px] cursor-zoom-in transition"
                      >
                        <StructureView item={structItem} showSol={true} compact={!largeCards} />
                        <span className="absolute top-1.5 right-1.5 bg-slate-100/90 group-hover:bg-[#E84A27] group-hover:text-white text-slate-600 text-[10px] font-extrabold px-2 py-0.5 rounded-md flex items-center gap-1 transition">
                          <Plus className="w-3 h-3" /> Phóng to
                        </span>
                      </div>

                      {/* Tên minh họa + nút Loa ngay bên phải */}
                      <div className="flex items-start justify-between gap-2 pt-0.5">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm sm:text-base font-black text-[#E84A27] break-words">{ex.name}</span>
                            {ex.altName && (
                              <button
                                type="button"
                                onClick={() => speakEnglish(ex.altName)}
                                title={`Bấm nghe tên thường: ${ex.altName}`}
                                className="text-[11px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 px-2 py-0.5 rounded-md cursor-pointer inline-flex items-center gap-1"
                              >
                                {ex.altName}
                                <Volume2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <div className="text-xs text-slate-600 mt-1 leading-snug">{ex.breakdown}</div>
                        </div>

                        <button
                          type="button"
                          onClick={() => speakEnglish(ex.name)}
                          className="p-2 rounded-xl bg-white hover:bg-[#1B263B] hover:text-white text-[#1B263B] border border-slate-200 shadow-2xs shrink-0 transition cursor-pointer"
                          title={`Nghe phát âm: ${ex.name}`}
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Lỗi hay gặp */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-1.5">
          <div className="text-xs font-extrabold text-amber-900 uppercase flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-700" /> Lưu ý tránh sai ở {LESSON_GRADES.find(g => g.grade === lesson.grade)?.label}
          </div>
          <ul className="text-xs text-amber-950 space-y-1 list-disc list-inside leading-relaxed">
            {lesson.traps.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </div>
      </div>

      {/* Thanh hành động chuyển thẳng sang thi */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {matchedCount > 0 ? (
          <>
            <button
              type="button"
              onClick={() => onPracticeLesson(matchedTopicIds)}
              className="bg-[#E84A27] hover:bg-[#d13f1e] text-white font-extrabold text-sm px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2 shadow-xs"
            >
              Vào thi ngay phần này ({matchedCount} chất) <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onCustomizeLesson(matchedTopicIds)}
              className="bg-white hover:bg-slate-50 text-[#1B263B] font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-slate-300 cursor-pointer flex items-center gap-1.5"
            >
              <Filter className="w-4 h-4" /> Chọn kiểu chơi cho phần này
            </button>
          </>
        ) : (
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 bg-slate-100 px-3.5 py-2.5 rounded-xl w-full justify-between">
            <span>Khối lớp đang lọc ở thanh bên không chứa bài thi của lớp này.</span>
            <button
              type="button"
              onClick={onResetFilter}
              className="bg-[#1B263B] text-white font-bold px-3 py-1.5 rounded-lg cursor-pointer"
            >
              Mở tất cả khối lớp
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- CHẾ ĐỘ 3: VẼ CÔNG THỨC CẤU TẠO (KHUNG TỰ ĐIỀN H) ---------- */
function MiniDrawBoard({ item, onResult, soundEnabled }) {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [selId, setSelId] = useState(null);

  useEffect(() => { setNodes([]); setEdges([]); setSelId(null); }, [item.id]);

  const addAtom = (el) => {
    const idx = nodes.length;
    const x = 90 + (idx % 5) * 85;
    const y = 75 + Math.floor(idx / 5) * 75;
    setNodes(prev => [...prev, { id: `n_${Date.now()}_${idx}`, el, x, y }]);
    playSound('click', soundEnabled);
  };

  const handleAtomClick = (id) => {
    if (!selId) { setSelId(id); return; }
    if (selId === id) { setSelId(null); return; }
    const existing = edges.find(e => (e.from === selId && e.to === id) || (e.from === id && e.to === selId));
    if (existing) {
      if (existing.order < 3) {
        setEdges(prev => prev.map(e => e.id === existing.id ? { ...e, order: e.order + 1 } : e));
      } else {
        setEdges(prev => prev.filter(e => e.id !== existing.id));
      }
    } else {
      setEdges(prev => [...prev, { id: `e_${Date.now()}`, from: selId, to: id, order: 1 }]);
    }
    setSelId(null);
    playSound('snap', soundEnabled);
  };

  const getBondSum = (id) => edges.filter(e => e.from === id || e.to === id).reduce((s, e) => s + e.order, 0);

  const checkDraw = () => {
    const spec = item.drawSpec;
    if (!spec) return;
    const counts = { C: 0, O: 0, N: 0 };
    let totalH = 0;
    for (const n of nodes) {
      counts[n.el] = (counts[n.el] || 0) + 1;
      const used = getBondSum(n.id);
      if (used > VALENCE_MAP[n.el]) {
        onResult(false, `Nguyên tử ${n.el} đang vượt quá hóa trị ${VALENCE_MAP[n.el]}!`);
        return;
      }
      totalH += (VALENCE_MAP[n.el] - used);
    }
    const dbl = edges.filter(e => e.order === 2).length;
    const trp = edges.filter(e => e.order === 3).length;
    const okCount = counts.C === (spec.C || 0) && counts.O === (spec.O || 0) && counts.N === (spec.N || 0) && totalH === (spec.H || 0);
    const okDbl = spec.doubleBonds === undefined || dbl === spec.doubleBonds;
    const okTrp = spec.tripleBonds === undefined || trp === spec.tripleBonds;

    if (okCount && okDbl && okTrp) {
      onResult(true, `Chính xác CTCT của "${item.answer}" (${item.formula})! (+25 điểm)`);
    } else {
      onResult(false, `Chưa khớp công thức ${item.formula} (hiện có C:${counts.C}, H:${totalH}, O:${counts.O}, N:${counts.N}).`);
    }
  };

  return (
    <div className="space-y-3">
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 flex items-center justify-center gap-2.5">
        <div className="text-center">
          <div className="text-xs font-bold text-indigo-600 uppercase">Đọc tên &amp; Vẽ công thức khung (tự điền H)</div>
          <div className="text-xl font-black text-[#1B263B] mt-0.5">{item.answer}</div>
        </div>
        <button
          type="button"
          onClick={() => speakEnglish(item.answer)}
          className="p-2 rounded-xl bg-white hover:bg-[#1B263B] hover:text-white text-[#1B263B] border border-indigo-200 cursor-pointer"
          title="Nghe phát âm"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {['C', 'O', 'N'].map(el => (
          <button key={el} onClick={() => addAtom(el)} className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-300 font-extrabold text-xs text-[#1B263B] flex items-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Thêm {el}
          </button>
        ))}
        <button onClick={() => { setNodes([]); setEdges([]); setSelId(null); }} className="ml-auto px-3 py-1.5 rounded-xl bg-red-50 text-red-600 border border-red-200 font-bold text-xs flex items-center gap-1 cursor-pointer">
          <Trash2 className="w-3.5 h-3.5" /> Xóa bảng
        </button>
      </div>

      <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl p-2">
        <svg viewBox="0 0 510 210" className="w-full h-auto">
          {edges.map(e => {
            const a = nodes.find(n => n.id === e.from), b = nodes.find(n => n.id === e.to);
            if (!a || !b) return null;
            const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, px = (-dy / len) * 4, py = (dx / len) * 4;
            return (
              <g key={e.id}>
                {e.order === 1 && <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1B263B" strokeWidth="3" />}
                {e.order === 2 && (<><line x1={a.x + px} y1={a.y + py} x2={b.x + px} y2={b.y + py} stroke="#1B263B" strokeWidth="2.8" /><line x1={a.x - px} y1={a.y - py} x2={b.x - px} y2={b.y - py} stroke="#1B263B" strokeWidth="2.8" /></>)}
                {e.order === 3 && (<><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#1B263B" strokeWidth="2.5" /><line x1={a.x + px * 1.4} y1={a.y + py * 1.4} x2={b.x + px * 1.4} y2={b.y + py * 1.4} stroke="#1B263B" strokeWidth="2.5" /><line x1={a.x - px * 1.4} y1={a.y - py * 1.4} x2={b.x - px * 1.4} y2={b.y - py * 1.4} stroke="#1B263B" strokeWidth="2.5" /></>)}
              </g>
            );
          })}
          {nodes.map(n => {
            const hCount = Math.max(0, VALENCE_MAP[n.el] - getBondSum(n.id));
            const label = hCount > 0 ? `${n.el}H${hCount > 1 ? hCount : ''}` : n.el;
            const isSel = selId === n.id;
            return (
              <g key={n.id} onClick={() => handleAtomClick(n.id)} className="cursor-pointer">
                <circle cx={n.x} cy={n.y} r="22" fill={isSel ? '#FFF7ED' : '#FFFFFF'} stroke={isSel ? '#E84A27' : '#1B263B'} strokeWidth={isSel ? 3 : 2} />
                <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1B263B">{label}</text>
              </g>
            );
          })}
          {nodes.length === 0 && (
            <text x="255" y="110" textAnchor="middle" fontSize="13" fill="#94A3B8" fontWeight="600">
              Bấm "Thêm C / O / N" rồi nhấp lần lượt 2 nguyên tử để nối đơn → đôi → ba
            </text>
          )}
        </svg>
      </div>

      <button onClick={checkDraw} className="bg-[#E84A27] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2">
        <Check className="w-4 h-4" /> Kiểm tra CTCT
      </button>
    </div>
  );
}

/* ---------- CHẾ ĐỘ 4: GHÉP CẶP CÔNG THỨC ↔ TÊN ---------- */
function MatchBoard({ pool, onPairScore, soundEnabled }) {
  const [round, setRound] = useState(0);
  const [selLeft, setSelLeft] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongFlash, setWrongFlash] = useState(null);

  useEffect(() => {
    setMatchedIds([]);
    setSelLeft(null);
    setRound(0);
  }, [pool]);

  const pairItems = useMemo(() => shuffleArr(pool).slice(0, Math.min(4, pool.length)), [pool, round]);
  const rightItems = useMemo(() => shuffleArr(pairItems), [pairItems]);

  const handleRightClick = (rItem) => {
    if (!selLeft || matchedIds.includes(rItem.id)) return;
    if (selLeft === rItem.id) {
      playSound('correct', soundEnabled);
      setMatchedIds(prev => [...prev, rItem.id]);
      setSelLeft(null);
      onPairScore(10, true);
    } else {
      playSound('wrong', soundEnabled);
      setWrongFlash(rItem.id);
      onPairScore(0, false);
      setTimeout(() => setWrongFlash(null), 500);
    }
  };

  const done = pairItems.length > 0 && matchedIds.length === pairItems.length;

  return (
    <div className="space-y-4">
      <div className="text-xs font-bold text-slate-500">Chọn 1 công thức bên trái, sau đó bấm tên đúng tương ứng bên phải (+10 điểm/cặp):</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2.5">
          {pairItems.map(it => {
            const isDone = matchedIds.includes(it.id);
            const isSel = selLeft === it.id;
            return (
              <button
                key={it.id}
                disabled={isDone}
                onClick={() => { setSelLeft(it.id); playSound('click', soundEnabled); }}
                className={`w-full p-3.5 rounded-xl border-2 text-left font-extrabold text-sm transition cursor-pointer ${
                  isDone ? 'bg-emerald-50 border-emerald-300 text-emerald-700 opacity-60'
                    : isSel ? 'bg-orange-50 border-[#E84A27] text-[#E84A27]'
                      : 'bg-white border-slate-200 hover:border-slate-400 text-[#1B263B]'
                }`}
              >
                {it.formula || it.title}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {rightItems.map(it => {
            const isDone = matchedIds.includes(it.id);
            const isWrong = wrongFlash === it.id;
            return (
              <div
                key={it.id}
                className={`w-full rounded-xl border-2 flex items-center justify-between gap-2 transition ${
                  isDone ? 'bg-emerald-50 border-emerald-300 text-emerald-700 opacity-60'
                    : isWrong ? 'bg-red-50 border-red-400 text-red-700'
                      : 'bg-slate-50 border-slate-200 hover:border-[#1B263B] text-[#1B263B]'
                }`}
              >
                <button
                  disabled={isDone}
                  onClick={() => handleRightClick(it)}
                  className="flex-1 p-3.5 text-left font-bold text-sm cursor-pointer"
                >
                  {it.answer}
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglish(it.answer)}
                  className="mr-2 p-2 rounded-lg hover:bg-white text-slate-600 cursor-pointer shrink-0"
                  title="Nghe phát âm"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {done && (
        <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
          <span className="text-sm font-bold text-emerald-800">Xuất sắc! Bạn đã ghép đúng trọn bộ lượt này.</span>
          <button
            onClick={() => { setMatchedIds([]); setSelLeft(null); setRound(r => r + 1); }}
            className="bg-[#1B263B] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1.5"
          >
            Lượt mới <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- COMPONENT CHÍNH: GAME 5 DANH PHÁP HÓA HỌC ---------- */
export default function NomenclatureGame({
  items, onScore, soundEnabled, teacherMode, globalStreak, onResetFilter, onBackHome, gradeFilter = 'all',
}) {
  const availableGroups = useMemo(() => {
    const topicSet = new Set(items.map(i => i.topicId));
    return NOMENCLATURE_GROUPS
      .map(g => ({ ...g, topics: g.topics.filter(t => topicSet.has(t.id)) }))
      .filter(g => g.topics.length > 0);
  }, [items]);

  const allTopicIds = useMemo(() => availableGroups.flatMap(g => g.topics.map(t => t.id)), [availableGroups]);

  const defaultLessonForGrade = useMemo(() => {
    const gNum = Number(gradeFilter);
    const match = NOMENCLATURE_LESSONS.find(l => l.grade === gNum);
    return match ? match.id : NOMENCLATURE_LESSONS[0].id;
  }, [gradeFilter]);

  const [showSetup, setShowSetup] = useState(true);
  const [setupTab, setSetupTab] = useState('learn');
  const [activeLessonId, setActiveLessonId] = useState(defaultLessonForGrade);
  const [selectedModes, setSelectedModes] = useState(['chips', 'type', 'draw', 'match']);
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [zoomData, setZoomData] = useState(null);
  const [quizZoom, setQuizZoom] = useState(100);

  const modeDropdownRef = useRef(null);
  const topicDropdownRef = useRef(null);

  const [idx, setIdx] = useState(0);
  const [activeMode, setActiveMode] = useState('chips');
  const [chips, setChips] = useState([]);
  const [typed, setTyped] = useState('');
  const [showSol, setShowSol] = useState(false);
  const [res, setRes] = useState(null);
  const [localScore, setLocalScore] = useState(0);

  const timer = useGameTimer(600);

  useEffect(() => {
    timer.setRunning(!showSetup && !zoomData);
  }, [showSetup, zoomData]);

  // Đóng dropdown lọc tự động khi click ra ngoài hoặc bấm Esc
  useEffect(() => {
    if (!openDropdown) return;
    const handleClickOutside = (e) => {
      const inMode = modeDropdownRef.current && modeDropdownRef.current.contains(e.target);
      const inTopic = topicDropdownRef.current && topicDropdownRef.current.contains(e.target);
      if (!inMode && !inTopic) setOpenDropdown(null);
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [openDropdown]);

  useEffect(() => {
    setSelectedTopics(allTopicIds);
    setActiveLessonId(defaultLessonForGrade);
    setIdx(0);
    setChips([]);
    setTyped('');
    setShowSol(false);
    setRes(null);
  }, [allTopicIds.join(','), defaultLessonForGrade]);

  const filteredPool = useMemo(() => {
    const base = items.filter(it => selectedTopics.includes(it.topicId));
    if (activeMode === 'draw') {
      const drawable = base.filter(it => Boolean(it.drawSpec));
      return drawable.length > 0 ? drawable : base;
    }
    return base;
  }, [items, selectedTopics, activeMode]);

  if (items.length === 0) return <EmptyFilterState onReset={onResetFilter} />;

  const toggleMode = (id) => {
    setSelectedModes(prev => prev.includes(id) ? (prev.length > 1 ? prev.filter(x => x !== id) : prev) : [...prev, id]);
  };

  const toggleTopic = (id) => {
    setSelectedTopics(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleGradeGroup = (group) => {
    const ids = group.topics.map(t => t.id);
    const allChecked = ids.every(id => selectedTopics.includes(id));
    if (allChecked) {
      setSelectedTopics(prev => prev.filter(id => !ids.includes(id)));
    } else {
      setSelectedTopics(prev => Array.from(new Set([...prev, ...ids])));
    }
  };

  const startPlay = (overrideTopics = null) => {
    const chosenTopics = overrideTopics && overrideTopics.length > 0
      ? overrideTopics
      : (selectedTopics.length > 0 ? selectedTopics : allTopicIds);
    setSelectedTopics(chosenTopics);
    setActiveMode(selectedModes[0] || 'chips');
    setIdx(0);
    setChips([]);
    setTyped('');
    setShowSol(false);
    setRes(null);
    timer.reset();
    setOpenDropdown(null);
    setShowSetup(false);
    playSound('click', soundEnabled);
  };

  const openLearnForCurrentItem = (item) => {
    const match = NOMENCLATURE_LESSONS.find(l => l.topicIds.includes(item?.topicId));
    if (match) setActiveLessonId(match.id);
    setSetupTab('learn');
    setShowSetup(true);
    playSound('click', soundEnabled);
  };

  if (showSetup) {
    const modeSummary = selectedModes.length === PLAY_MODES.length
      ? 'Tất cả'
      : PLAY_MODES.filter(m => selectedModes.includes(m.id)).map(m => m.label).join(', ');
    const topicSummary = selectedTopics.length === allTopicIds.length
      ? 'Tất cả'
      : `Đã chọn ${selectedTopics.length}/${allTopicIds.length} phần`;

    return (
      <>
        <div className="max-w-4xl mx-auto bg-white rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-lg space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#1B263B]">Game 5 – Danh pháp hóa học</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Học quy tắc kèm CTCT minh họa riêng cho từng lớp 8–12, nghe phát âm chuẩn rồi chuyển sang luyện tập / thi (10 phút · SGK KNTT).
              </p>
            </div>
            {onBackHome && (
              <button onClick={onBackHome} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3.5 py-2 rounded-xl cursor-pointer">
                Quay lại Hub
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1.5 rounded-2xl">
            <button
              type="button"
              onClick={() => { setSetupTab('learn'); setOpenDropdown(null); playSound('click', soundEnabled); }}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                setupTab === 'learn' ? 'bg-white text-[#1B263B] shadow-xs' : 'text-slate-600 hover:text-[#1B263B]'
              }`}
            >
              <BookOpen className="w-4 h-4 text-[#E84A27]" /> 1. Học quy tắc đặt tên
            </button>
            <button
              type="button"
              onClick={() => { setSetupTab('quiz'); setOpenDropdown(null); playSound('click', soundEnabled); }}
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                setupTab === 'quiz' ? 'bg-white text-[#1B263B] shadow-xs' : 'text-slate-600 hover:text-[#1B263B]'
              }`}
            >
              <GraduationCap className="w-4 h-4 text-[#E84A27]" /> 2. Lọc &amp; Vào thi ({items.length} chất)
            </button>
          </div>

          {setupTab === 'learn' ? (
            <LearnRulesPanel
              activeLessonId={activeLessonId}
              onSelectLesson={setActiveLessonId}
              allTopicIds={allTopicIds}
              items={items}
              soundEnabled={soundEnabled}
              onResetFilter={onResetFilter}
              onZoomItem={(d) => { setZoomData(d); playSound('click', soundEnabled); }}
              onPracticeLesson={(topicIds) => startPlay(topicIds)}
              onCustomizeLesson={(topicIds) => {
                setSelectedTopics(topicIds);
                setSetupTab('quiz');
                playSound('click', soundEnabled);
              }}
            />
          ) : (
            <div className="space-y-5 max-w-xl">
              <div ref={modeDropdownRef} className="space-y-1.5 relative">
                <label className="text-xs font-extrabold text-[#1B263B]">Kiểu chơi <span className="font-normal text-slate-500">(chọn được nhiều)</span></label>
                <button
                  type="button"
                  onClick={() => setOpenDropdown(o => o === 'modes' ? null : 'modes')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-left text-sm font-semibold text-slate-800 flex items-center justify-between cursor-pointer hover:border-[#1B263B]"
                >
                  <span className="truncate">{modeSummary}</span>
                  <span className="text-slate-400 text-xs">{openDropdown === 'modes' ? '▲' : '▼'}</span>
                </button>

                {openDropdown === 'modes' && (
                  <div className="absolute z-30 mt-1 w-full bg-white border border-slate-200 rounded-2xl shadow-xl p-2 space-y-1">
                    {PLAY_MODES.map(m => (
                      <label key={m.id} className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-50 cursor-pointer text-sm font-semibold text-slate-800">
                        <input type="checkbox" checked={selectedModes.includes(m.id)} onChange={() => toggleMode(m.id)} className="w-4 h-4 accent-blue-600 rounded" />
                        <span>{m.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div ref={topicDropdownRef} className="space-y-1.5 relative">
                <label className="text-xs font-extrabold text-[#1B263B]">Phần <span className="font-normal text-slate-500">(chọn được nhiều)</span></label>
                <button
                  type="button"
                  onClick={() => setOpenDropdown(o => o === 'topics' ? null : 'topics')}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-left text-sm font-semibold text-slate-800 flex items-center justify-between cursor-pointer hover:border-[#1B263B]"
                >
                  <span className="truncate">{topicSummary}</span>
                  <span className="text-slate-400 text-xs">{openDropdown === 'topics' ? '▲' : '▼'}</span>
                </button>

                {openDropdown === 'topics' && (
                  <div className="absolute z-30 mt-1 w-full max-h-72 overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-xl p-3 space-y-3">
                    {availableGroups.map(group => {
                      const groupIds = group.topics.map(t => t.id);
                      const allChecked = groupIds.every(id => selectedTopics.includes(id));
                      return (
                        <div key={group.grade} className="space-y-1">
                          <label className="flex items-center gap-2.5 px-2 py-1 rounded-lg hover:bg-slate-50 cursor-pointer text-sm font-extrabold text-[#1B263B]">
                            <input type="checkbox" checked={allChecked} onChange={() => toggleGradeGroup(group)} className="w-4 h-4 accent-blue-600 rounded" />
                            <span>{group.label}</span>
                          </label>
                          <div className="pl-6 space-y-1">
                            {group.topics.map(t => (
                              <label key={t.id} className="flex items-center gap-2.5 px-2 py-1 rounded-lg hover:bg-slate-50 cursor-pointer text-sm text-slate-700">
                                <input type="checkbox" checked={selectedTopics.includes(t.id)} onChange={() => toggleTopic(t.id)} className="w-4 h-4 accent-blue-600 rounded" />
                                <span>{t.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside bg-slate-50 rounded-2xl p-4 border border-slate-100">
                <li><b>Kéo thả ghép tên:</b> bấm chọn các mảnh theo đúng thứ tự (có mảnh thừa gây nhiễu).</li>
                <li><b>Gõ tên:</b> gõ tiếng Anh, chấp nhận cả tên thay thế IUPAC lẫn tên thường SGK.</li>
                <li><b>Ghép cặp:</b> nối công thức với tên đúng (+10 điểm/cặp).</li>
                <li><b>Vẽ CTCT:</b> đọc tên, vẽ công thức khung tự điền H như Game 4.</li>
              </ul>

              <div className="flex items-center gap-3 pt-1">
                <button
                  onClick={() => startPlay()}
                  disabled={selectedTopics.length === 0}
                  className="bg-[#E84A27] hover:bg-[#d13f1e] disabled:opacity-40 text-white font-extrabold px-6 py-2.5 rounded-xl cursor-pointer shadow-xs"
                >
                  Bắt đầu ({items.filter(it => selectedTopics.includes(it.topicId)).length} chất)
                </button>
                <button
                  type="button"
                  onClick={() => setSetupTab('learn')}
                  className="bg-white hover:bg-slate-50 text-slate-700 font-bold px-4 py-2.5 rounded-xl border border-slate-300 cursor-pointer"
                >
                  Xem lại quy tắc
                </button>
              </div>
            </div>
          )}
        </div>

        <StructureZoomModal data={zoomData} onClose={() => setZoomData(null)} soundEnabled={soundEnabled} />
      </>
    );
  }

  const q = filteredPool[idx % Math.max(1, filteredPool.length)];
  if (!q) return <EmptyFilterState onReset={() => { setSetupTab('quiz'); setShowSetup(true); }} />;

  const guess = activeMode === 'chips' ? chips.join('') : typed;
  const jump = (i) => { setIdx(i); setChips([]); setTyped(''); setShowSol(false); setRes(null); };

  const handleCheck = () => {
    const normGuess = normalizeName(guess);
    const validList = [q.answer, ...(q.altAnswers || [])].map(normalizeName);
    if (validList.includes(normGuess)) {
      playSound('correct', soundEnabled);
      setLocalScore(s => s + 20);
      onScore(20, true);
      setRes({ ok: true, msg: `Chính xác! Tên chuẩn: "${q.answer}". (+20 điểm)` });
      setShowSol(true);
    } else {
      playSound('wrong', soundEnabled);
      onScore(0, false);
      setRes({ ok: false, msg: `Chưa đúng (bạn nhập: "${guess || '...'}"). Hãy kiểm tra lại!` });
    }
  };

  return (
    <div className="space-y-4">
      <GameHUD
        label={`Lớp ${q.grade} • ${getChapterLabel(q.grade, q.chapterId)}`}
        title={activeMode === 'match' ? `Ghép cặp (${filteredPool.length} chất)` : `Chất #${(idx % filteredPool.length) + 1} / ${filteredPool.length}`}
        timer={timer} score={localScore} streak={globalStreak}
        selector={
          <div className="flex flex-wrap gap-1.5">
            {PLAY_MODES.filter(m => selectedModes.includes(m.id)).map(m => (
              <button
                key={m.id}
                onClick={() => { setActiveMode(m.id); setRes(null); setShowSol(false); playSound('click', soundEnabled); }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${activeMode === m.id ? 'bg-[#E84A27] text-white' : 'bg-white/15 text-slate-200 hover:bg-white/25'}`}
              >
                {m.label}
              </button>
            ))}
            <button
              onClick={() => openLearnForCurrentItem(q)}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-400 text-white cursor-pointer flex items-center gap-1"
              title="Mở bài học quy tắc của lớp này"
            >
              <BookOpen className="w-3.5 h-3.5" /> Quy tắc
            </button>
            <button
              onClick={() => { setSetupTab('quiz'); setShowSetup(true); }}
              className="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-400 text-[#1B263B] cursor-pointer flex items-center gap-1"
              title="Chọn lại Kiểu chơi & Phần"
            >
              <Filter className="w-3.5 h-3.5" /> Lọc
            </button>
          </div>
        }
      />

      <TeacherPanel enabled={teacherMode} items={filteredPool} currentIndex={idx % filteredPool.length} onSelectIndex={jump} currentItem={q} />

      {activeMode === 'match' ? (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <MatchBoard
            pool={filteredPool}
            soundEnabled={soundEnabled}
            onPairScore={(pts, ok) => { if (ok) setLocalScore(s => s + pts); onScore(pts, ok); }}
          />
        </div>
      ) : activeMode === 'draw' ? (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
          {q.drawSpec ? (
            <MiniDrawBoard
              item={q}
              soundEnabled={soundEnabled}
              onResult={(ok, msg) => {
                playSound(ok ? 'correct' : 'wrong', soundEnabled);
                if (ok) { setLocalScore(s => s + 25); onScore(25, true); setShowSol(true); } else { onScore(0, false); }
                setRes({ ok, msg });
              }}
            />
          ) : (
            <div className="text-sm text-slate-600 p-4 bg-slate-50 rounded-xl">
              Chất này (vô cơ / vòng thơm / Haworth) không dùng chế độ vẽ khung. Hãy bấm <b>Câu tiếp</b> hoặc chuyển sang chế độ <b>Ghép thẻ / Gõ tên</b>.
            </div>
          )}
          <div className="flex justify-end">
            <button onClick={() => jump((idx + 1) % filteredPool.length)} className="bg-[#1B263B] text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
              Câu tiếp <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          {res && <div className={`p-3.5 rounded-xl border text-sm font-semibold ${res.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>{res.msg}</div>}
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-2">
            {/* Thanh thu phóng nhanh ngay trên khung CTCT lúc làm bài */}
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => { setQuizZoom(z => Math.max(75, z - 25)); playSound('click', soundEnabled); }}
                disabled={quizZoom <= 75}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer"
                title="Thu nhỏ CTCT"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => { setQuizZoom(100); playSound('click', soundEnabled); }}
                className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-extrabold text-slate-700 tabular-nums cursor-pointer"
                title="Đặt lại 100%"
              >
                {quizZoom}%
              </button>
              <button
                type="button"
                onClick={() => { setQuizZoom(z => Math.min(175, z + 25)); playSound('click', soundEnabled); }}
                disabled={quizZoom >= 175}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 cursor-pointer"
                title="Phóng to CTCT"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomData({
                    item: q,
                    name: q.answer,
                    altName: q.altAnswers?.[0],
                    breakdown: q.coreExplanation,
                    showSol,
                    revealAnswer: showSol,
                  });
                  playSound('click', soundEnabled);
                }}
                className="ml-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-extrabold cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Toàn màn hình
              </button>
            </div>

            <div className="overflow-auto">
              <div
                style={{ width: `${quizZoom}%` }}
                className="mx-auto transition-all duration-150 cursor-zoom-in"
                onClick={() => {
                  setZoomData({
                    item: q,
                    name: q.answer,
                    altName: q.altAnswers?.[0],
                    breakdown: q.coreExplanation,
                    showSol,
                    revealAnswer: showSol,
                  });
                  playSound('click', soundEnabled);
                }}
                title="Bấm để phóng to toàn màn hình"
              >
                <StructureView item={q} showSol={showSol} fullWidth={quizZoom > 100} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
            {activeMode === 'chips' ? (
              <>
                <div className="min-h-[48px] bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-2 flex flex-wrap gap-1.5 items-center">
                  {chips.length === 0 ? (
                    <span className="text-xs text-slate-400 px-2">Bấm thẻ bên dưới để ghép tên chuẩn...</span>
                  ) : chips.map((c, i) => (
                    <button key={i} onClick={() => setChips(p => p.filter((_, j) => j !== i))} className="bg-[#1B263B] hover:bg-red-600 text-white font-bold text-sm px-3 py-1.5 rounded-lg cursor-pointer">
                      {c}
                    </button>
                  ))}
                  {chips.length > 0 && (
                    <button onClick={() => setChips([])} className="ml-auto text-xs text-slate-400 hover:text-red-500 p-1 cursor-pointer" title="Xóa hết">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {(q.chips || []).map((c, i) => (
                    <button key={i} onClick={() => { setChips(p => [...p, c]); playSound('click', soundEnabled); }} className="bg-slate-100 hover:bg-slate-200 text-[#1B263B] font-bold text-sm px-3.5 py-2 rounded-xl border border-slate-200 cursor-pointer">
                      {c}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <input
                type="text"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleCheck(); }}
                placeholder="Nhập tên IUPAC hoặc tên thường (ví dụ: iron(III) oxide, o-xylene, cis-but-2-ene)..."
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E84A27] outline-none font-bold text-[#1B263B]"
              />
            )}

            <div className="flex flex-wrap gap-2">
              <button onClick={handleCheck} className="bg-[#E84A27] text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-2">
                <Check className="w-4 h-4" /> Kiểm tra
              </button>
              <button onClick={() => setShowSol(s => !s)} className="bg-indigo-50 text-indigo-700 font-semibold px-4 py-2.5 rounded-xl border border-indigo-200 cursor-pointer flex items-center gap-1.5">
                <Eye className="w-4 h-4" /> Đáp án &amp; Đánh số
              </button>
              <button onClick={() => speakEnglish(q.answer)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 cursor-pointer flex items-center gap-1.5" title="Nghe phát âm tiếng Anh">
                <Volume2 className="w-4 h-4" /> Đọc tên
              </button>
              <button onClick={() => jump((idx + 1) % filteredPool.length)} className="ml-auto bg-[#1B263B] text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5">
                Câu tiếp <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {res && <div className={`p-3.5 rounded-xl border text-sm font-semibold ${res.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>{res.msg}</div>}
            {showSol && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-950 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <b>Đáp án: {q.answer}</b>
                  {q.altAnswers?.length > 0 && <span className="text-amber-800"> (hoặc: {q.altAnswers.join(', ')})</span>}
                  {' — '}{q.coreExplanation}
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <QuickGuideCard steps={[
        'Bấm vào hình CTCT hoặc nút +/- để phóng to / thu nhỏ sắc nét ở cả phần Học quy tắc lẫn phần Vào thi.',
        'Bấm nút "Quy tắc" màu tím bất cứ lúc nào để mở lại bài giảng kèm loa phát âm của đúng lớp đang làm.'
      ]} />

      <StructureZoomModal data={zoomData} onClose={() => setZoomData(null)} soundEnabled={soundEnabled} />
    </div>
  );
}