// ==================== DỮ LIỆU TRÒ "CÓ PHẢN ỨNG KHÔNG?" (KHTN 8 & 9) ====================
import lop8PhanUng from './lop8/phanung.json';
import lop9PhanUng from './lop9/phanung.json';
import { getGrade9ChapterByLessonNum } from './grade9DrillExtra';

export const REACT_TYPE_META = {
  ket_tua: { id: 'ket_tua', label: 'Có kết tủa', short: 'Kết tủa' },
  khi: { id: 'khi', label: 'Có khí', short: 'Có khí' },
  muoi_nuoc: { id: 'muoi_nuoc', label: 'Tạo muối và nước', short: 'Muối & nước' },
  kim_loai: { id: 'kim_loai', label: 'Kim loại mới bám ra', short: 'Kim loại bám' },
  doi_mau: { id: 'doi_mau', label: 'Đổi màu', short: 'Đổi màu' },
  mui_thom: { id: 'mui_thom', label: 'Tạo chất có mùi thơm', short: 'Mùi thơm' },
  khong: { id: 'khong', label: 'Không phản ứng', short: 'Không PƯ' },
};

export const ACTIVITY_SERIES_LIST = [
  'K', 'Na', 'Ca', 'Mg', 'Al', 'Zn', 'Fe', 'Pb', '(H)', 'Cu', 'Ag', 'Au',
];

export const SOLUBILITY_TABLE_LINES = [
  'Muối sodium, potassium, ammonium, nitrate: tan.',
  'Muối chloride: tan, trừ AgCl; PbCl₂ ít tan.',
  'Muối sulfate: tan, trừ BaSO₄, PbSO₄; CaSO₄, Ag₂SO₄ ít tan.',
  'Muối carbonate, sulfite, phosphate: không tan, trừ muối của sodium, potassium, ammonium.',
  'Hydroxide: không tan, trừ NaOH, KOH, Ba(OH)₂; Ca(OH)₂ ít tan.',
];

/**
 * Suy ra màu hiển thị ống nghiệm trước & sau khi trộn từ tên chất, loại phản ứng và hiện tượng.
 */
export function inferReactCheckVisuals({ substanceA, substanceB, kind, equation, phenom, explanation }) {
  const sA = String(substanceA || '');
  const sB = String(substanceB || '');
  const eq = String(equation || '');
  const ph = `${phenom || ''} ${explanation || ''}`;

  const tubeColorFor = (txt) => {
    if (/CuSO₄|CuCl₂|Cu\(NO₃\)₂/i.test(txt)) return { liquid: '#BFDBFE', solid: null, label: 'dd xanh' };
    if (/FeCl₃/i.test(txt)) return { liquid: '#FDE68A', solid: null, label: 'dd vàng nâu' };
    if (/FeSO₄/i.test(txt)) return { liquid: '#DCFCE7', solid: null, label: 'dd lục nhạt' };
    if (/Br₂|nước bromine/i.test(txt)) return { liquid: '#FDBA74', solid: null, label: 'dd nâu cam' };
    if (/I₂|iodine/i.test(txt)) return { liquid: '#D97706', solid: null, label: 'dd nâu vàng' };
    if (/Cu\(OH\)₂/i.test(txt)) return { liquid: '#F8FAFC', solid: '#3B82F6', label: 'rắn xanh' };
    if (/CuO/i.test(txt)) return { liquid: '#F8FAFC', solid: '#1E293B', label: 'bột đen' };
    if (/Fe₂O₃/i.test(txt)) return { liquid: '#F8FAFC', solid: '#9A3412', label: 'bột nâu đỏ' };
    if (/CaCO₃|Mg\(OH\)₂/i.test(txt)) return { liquid: '#F8FAFC', solid: '#FFFFFF', label: 'rắn trắng' };
    if (/^Cu\b/i.test(txt)) return { liquid: null, metal: '#C2410C', label: 'thanh đỏ' };
    if (/^Ag\b/i.test(txt)) return { liquid: null, metal: '#CBD5E1', label: 'thanh bạc' };
    if (/^Fe\b|^Zn\b|^Mg\b|^Al\b/i.test(txt)) return { liquid: null, metal: '#64748B', label: 'kim loại xám' };
    if (/^CO₂|^SO₂|^CO\b|khí/i.test(txt)) return { liquid: '#F1F5F9', gasIn: true, label: 'khí' };
    return { liquid: '#F1F5F9', solid: null, label: 'dd không màu' };
  };

  const tubeA = tubeColorFor(sA);
  const tubeB = tubeColorFor(sB);

  // Trạng thái sau phản ứng
  const after = {
    liquid: '#F1F5F9',
    precip: null,
    gas: false,
    metalStrip: null,
    metalCoating: null,
    mirror: false,
    esterLayer: false,
  };

  if (kind === 'khong') {
    after.liquid = tubeA.liquid || tubeB.liquid || '#F1F5F9';
    after.precip = tubeA.solid || tubeB.solid || null;
    after.metalStrip = tubeA.metal || tubeB.metal || null;
    return { tubeA, tubeB, after };
  }

  if (kind === 'ket_tua') {
    if (/Cu\(OH\)₂/i.test(eq) || /kết tủa xanh/i.test(ph)) {
      after.precip = '#3B82F6';
      after.liquid = '#EFF6FF';
    } else if (/Fe\(OH\)₃/i.test(eq) || /nâu đỏ/i.test(ph)) {
      after.precip = '#92400E';
      after.liquid = '#FEF3C7';
    } else {
      after.precip = '#FFFFFF';
      after.liquid = '#F8FAFC';
    }
  } else if (kind === 'khi') {
    after.gas = true;
    after.liquid = /FeSO₄|FeCl₂/i.test(eq) ? '#DCFCE7' : '#F1F5F9';
  } else if (kind === 'muoi_nuoc') {
    if (/CuSO₄|CuCl₂|màu xanh/i.test(eq + ' ' + ph)) after.liquid = '#BFDBFE';
    else if (/FeCl₃|vàng nâu/i.test(eq + ' ' + ph)) after.liquid = '#FDE68A';
    else after.liquid = '#F1F5F9';
  } else if (kind === 'kim_loai') {
    if (/tráng bạc|lớp bạc/i.test(ph) && !/^Cu\b|^Fe\b|^Zn\b/i.test(sA)) {
      after.mirror = true;
      after.liquid = '#F8FAFC';
    } else {
      after.metalStrip = tubeA.metal || '#64748B';
      if (/Cu\b.*bám|đỏ bám|→.*\bCu\b/i.test(ph + ' ' + eq)) {
        after.metalCoating = '#C2410C';
        after.liquid = '#DCFCE7';
      } else if (/Ag\b|xám bạc/i.test(ph + ' ' + eq)) {
        after.metalCoating = '#E2E8F0';
        after.liquid = '#BFDBFE';
      } else {
        after.metalCoating = '#64748B';
        after.liquid = '#F1F5F9';
      }
    }
  } else if (kind === 'doi_mau') {
    if (/xanh tím/i.test(ph)) after.liquid = '#312E81';
    else if (/mất màu|Br₂|bromine|ethylene|propylene/i.test(`${sA} ${sB} ${eq} ${ph}`)) after.liquid = '#F8FAFC';
    else if (/hóa đỏ/i.test(ph)) after.liquid = '#FECACA';
    else if (/hóa xanh/i.test(ph)) after.liquid = '#BFDBFE';
    else after.liquid = '#F8FAFC';
  } else if (kind === 'mui_thom') {
    after.liquid = '#F8FAFC';
    after.esterLayer = true;
  }

  return { tubeA, tubeB, after };
}

export function convertCompactReactCheckRows(rows = [], { grade, chapterByLesson }) {
  return (rows || []).map((row) => {
    const [id, substanceA, substanceB, kind, equation, explanation, lesson] = row;
    const chapterId = typeof chapterByLesson === 'function' ? chapterByLesson(lesson) : chapterByLesson[lesson] || '';
    const reacts = kind !== 'khong';
    return {
      id,
      gameId: 'react_check',
      grade,
      chapterId,
      lesson,
      difficulty: reacts ? 2 : 1,
      substanceA,
      substanceB,
      kind,
      reacts,
      equation: String(equation || ''),
      explanation: String(explanation || ''),
      title: `${substanceA} + ${substanceB}`,
      stepByStepHint: [
        'Kiểm tra xem hai chất có thỏa điều kiện phản ứng (tạo kết tủa, khí, nước, kim loại đứng trước đẩy kim loại đứng sau...).',
        'Có thể mở "Dãy hoạt động hóa học" hoặc "Bảng tính tan" để đối chiếu.',
      ],
      coreExplanation: equation ? `${equation}. ${explanation}` : explanation,
    };
  });
}

export const DATA_REACT_CHECK_GRADE_8 = convertCompactReactCheckRows(lop8PhanUng, {
  grade: 8,
  chapterByLesson: () => 'k8_c2',
});

export const DATA_REACT_CHECK_GRADE_9 = convertCompactReactCheckRows(lop9PhanUng, {
  grade: 9,
  chapterByLesson: (les) => getGrade9ChapterByLessonNum(String(les).replace('k9_b', '')),
});
