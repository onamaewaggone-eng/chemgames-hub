import KHO_11 from './kho/kho11.json';
import DANH_PHAP_11 from './kho/danhPhap11.json';
import TRO_11 from './kho/tro11.json';
import KHO_12 from './kho/kho12.json';
import TRO_12 from './kho/tro12.json';
import { chuThuong } from './kho/congThuc';
import { so } from './kho/moPhong11';
import { chuyenPhoCu } from './kho/phoIRMS';
import { CURRICULUM_TREE } from './curriculumKNTT';

export const GRADE_11_TAB_GAME_IDS = Object.freeze([
  'can_bang',
  'ph_chuan_do',
  'nito_luu_huynh',
  'ctpt_tach',
  'danh_phap_hc',
  'hydrocarbon',
  'alcohol_phenol',
  'carbonyl_acid',
]);

export const GRADE_12_TAB_GAME_IDS = Object.freeze([
  'ester_lipid',
  'carbohydrate',
  'amine_protein',
  'polymer',
  'pin_dien',
  'dien_phan',
  'kim_loai',
  'nhom_ia_iia',
  'phuc_chat',
]);

export const ALL_TAB_GAME_IDS = Object.freeze([
  ...GRADE_11_TAB_GAME_IDS,
  ...GRADE_12_TAB_GAME_IDS,
]);

export const GRADE_11_TAB_CONFIG = Object.freeze({
  can_bang: {
    id: 'can_bang',
    num: 22,
    title: 'Cân bằng hoá học',
    short: '22. Cân bằng hoá học',
    lessonIds: ['k11_b1'],
    useDanhPhapJson: false,
    desc: 'Lý thuyết, quy trình bảng 3 dòng, bẫy Le Chatelier, bài tập và mô phỏng buồng phản ứng cân bằng hoá học (Bài 1).',
  },
  ph_chuan_do: {
    id: 'ph_chuan_do',
    num: 23,
    title: 'pH & Chuẩn độ',
    short: '23. pH & Chuẩn độ',
    lessonIds: ['k11_b2'],
    useDanhPhapJson: false,
    desc: 'Sự điện li, thuyết Brønsted – Lowry, tính pH, bài tập và mô phỏng chuẩn độ acid – base, pha loãng dung dịch (Bài 2).',
  },
  nito_luu_huynh: {
    id: 'nito_luu_huynh',
    num: 24,
    title: 'Nitrogen – Sulfur',
    short: '24. Nitrogen – Sulfur',
    lessonIds: ['k11_b4', 'k11_b5', 'k11_b6', 'k11_b7', 'k11_b8'],
    useDanhPhapJson: false,
    desc: 'Tổng hợp kiến thức, bảo toàn electron, hiệu suất và mô phỏng kim loại tác dụng với acid (Bài 4–8).',
  },
  ctpt_tach: {
    id: 'ctpt_tach',
    num: 25,
    title: 'Công thức & Tách chất',
    short: '25. Công thức & Tách chất',
    lessonIds: ['k11_b10', 'k11_b11', 'k11_b12', 'k11_b13'],
    useDanhPhapJson: false,
    desc: 'Nhóm chức, phổ IR/MS, lập CTPT, phương pháp tách chất và mô phỏng tìm công thức, tách hỗn hợp (Bài 10–13).',
  },
  danh_phap_hc: {
    id: 'danh_phap_hc',
    num: 26,
    title: 'Danh pháp & Đồng phân',
    short: '26. Danh pháp & Đồng phân',
    lessonIds: [],
    useDanhPhapJson: true,
    desc: '9 phần quy tắc danh pháp và đồng phân hữu cơ lớp 11 cùng 4 mô phỏng: Gọi tên từng bước, Vẽ theo tên, Tìm đủ đồng phân và Bảng tên cần nhớ.',
  },
  hydrocarbon: {
    id: 'hydrocarbon',
    num: 27,
    title: 'Hydrocarbon',
    short: '27. Hydrocarbon',
    lessonIds: ['k11_b15', 'k11_b16', 'k11_b17'],
    useDanhPhapJson: false,
    desc: 'Alkane, alkene, alkyne, arene: quy tắc Markovnikov, thế vòng thơm, bài tập và mô phỏng đoán sản phẩm chính (Bài 15–17).',
  },
  alcohol_phenol: {
    id: 'alcohol_phenol',
    num: 28,
    title: 'Halogen – Alcohol – Phenol',
    short: '28. Halogen – Alcohol – Phenol',
    lessonIds: ['k11_b19', 'k11_b20', 'k11_b21'],
    useDanhPhapJson: false,
    desc: 'Dẫn xuất halogen, alcohol, phenol: quy tắc Zaitsev, sơ đồ chuyển hoá, nhiệt độ sôi và đoán sản phẩm (Bài 19–21).',
  },
  carbonyl_acid: {
    id: 'carbonyl_acid',
    num: 29,
    title: 'Carbonyl – Carboxylic acid',
    short: '29. Carbonyl – Carboxylic acid',
    lessonIds: ['k11_b23', 'k11_b24'],
    useDanhPhapJson: false,
    desc: 'Aldehyde, ketone, carboxylic acid: tráng bạc, iodoform, ester hoá, đoán sản phẩm, nhiệt độ sôi và lọ mất nhãn (Bài 23–24).',
  },
});

export const GRADE_12_TAB_CONFIG = Object.freeze({
  ester_lipid: {
    id: 'ester_lipid',
    grade: 12,
    num: 30,
    title: 'Ester – Lipid',
    short: '30. Ester – Lipid',
    lessonIds: ['k12_b1', 'k12_b2'],
    useDanhPhapJson: false,
  },
  carbohydrate: {
    id: 'carbohydrate',
    grade: 12,
    num: 31,
    title: 'Carbohydrate',
    short: '31. Carbohydrate',
    lessonIds: ['k12_b4', 'k12_b5', 'k12_b6'],
    useDanhPhapJson: false,
  },
  amine_protein: {
    id: 'amine_protein',
    grade: 12,
    num: 32,
    title: 'Amine – Amino acid – Protein',
    short: '32. Amine – Amino acid – Protein',
    lessonIds: ['k12_b8', 'k12_b9', 'k12_b10'],
    useDanhPhapJson: false,
  },
  polymer: {
    id: 'polymer',
    grade: 12,
    num: 33,
    title: 'Polymer',
    short: '33. Polymer',
    lessonIds: ['k12_b12', 'k12_b13'],
    useDanhPhapJson: false,
  },
  pin_dien: {
    id: 'pin_dien',
    grade: 12,
    num: 34,
    title: 'Pin điện hoá',
    short: '34. Pin điện hoá',
    lessonIds: ['k12_b15'],
    useDanhPhapJson: false,
  },
  dien_phan: {
    id: 'dien_phan',
    grade: 12,
    num: 35,
    title: 'Điện phân',
    short: '35. Điện phân',
    lessonIds: ['k12_b16'],
    useDanhPhapJson: false,
  },
  kim_loai: {
    id: 'kim_loai',
    grade: 12,
    num: 36,
    title: 'Đại cương kim loại',
    short: '36. Đại cương kim loại',
    lessonIds: ['k12_b18', 'k12_b19', 'k12_b20', 'k12_b21', 'k12_b22'],
    useDanhPhapJson: false,
  },
  nhom_ia_iia: {
    id: 'nhom_ia_iia',
    grade: 12,
    num: 37,
    title: 'Nhóm IA, IIA',
    short: '37. Nhóm IA, IIA',
    lessonIds: ['k12_b24', 'k12_b25'],
    useDanhPhapJson: false,
  },
  phuc_chat: {
    id: 'phuc_chat',
    grade: 12,
    num: 38,
    title: 'Kim loại chuyển tiếp & Phức chất',
    short: '38. Kim loại chuyển tiếp & Phức chất',
    lessonIds: ['k12_b27', 'k12_b28', 'k12_b29'],
    useDanhPhapJson: false,
  },
});

const LESSON_TO_CHAPTER_11 = {};
const LESSON_TITLE_11 = {};
for (const ch of CURRICULUM_TREE[11]?.chapters || []) {
  for (const les of ch.lessons || []) {
    LESSON_TO_CHAPTER_11[les.id] = ch.id;
    LESSON_TITLE_11[les.id] = `${les.code}: ${les.title}`;
  }
}

const LESSON_TO_CHAPTER_12 = {};
const LESSON_TITLE_12 = {};
for (const ch of CURRICULUM_TREE[12]?.chapters || []) {
  for (const les of ch.lessons || []) {
    LESSON_TO_CHAPTER_12[les.id] = ch.id;
    LESSON_TITLE_12[les.id] = `${les.code}: ${les.title}`;
  }
}

export function getGrade11TabLessons(gameId) {
  const cfg11 = GRADE_11_TAB_CONFIG[gameId];
  if (cfg11) {
    if (cfg11.useDanhPhapJson) return DANH_PHAP_11;
    const set = new Set(cfg11.lessonIds);
    return KHO_11.filter((b) => set.has(b.id));
  }
  const cfg12 = GRADE_12_TAB_CONFIG[gameId];
  if (cfg12) {
    const set = new Set(cfg12.lessonIds);
    return KHO_12.filter((b) => set.has(b.id));
  }
  return [];
}

export function getGrade11TabMeta(gameId) {
  return GRADE_11_TAB_CONFIG[gameId] || GRADE_12_TAB_CONFIG[gameId] || null;
}

export function getGrade11TabTroData(gameId) {
  return TRO_11[gameId] || TRO_12[gameId] || { baiTap: [], quyTrinh: [], bay: [] };
}

export const getHocTabLessons = getGrade11TabLessons;
export const getHocTabMeta = getGrade11TabMeta;
export const getHocTabTroData = getGrade11TabTroData;

function summarizeStepsPlain(buoc = []) {
  if (!Array.isArray(buoc) || buoc.length === 0) return '';
  return buoc
    .map((b, i) => {
      const hoi = chuThuong(b.hoi || '');
      const val = `${so(b.dap, 4)}${b.dv ? ` ${chuThuong(b.dv)}` : ''}`;
      return `Bước ${i + 1} (${hoi}): ${val}`;
    })
    .join(' · ');
}

/**
 * Chuyển một câu trong tro11.json sang cấu trúc câu hỏi dùng chung của ChemGames Hub.
 * Không sửa dữ liệu gốc trong tro11.json; lưu giữ chuỗi gốc (raw*) để hiển thị qua veDong.
 */
export function convertTro11Question(raw, gameId, { grade = 11 } = {}) {
  const is12 = Number(grade) === 12;
  const chapterId = is12
    ? LESSON_TO_CHAPTER_12[raw.bai] || 'k12_c1'
    : LESSON_TO_CHAPTER_11[raw.bai] || 'k11_c1';
  const topicName = is12 ? LESSON_TITLE_12[raw.bai] || '' : LESSON_TITLE_11[raw.bai] || '';
  const plainDe = chuThuong(raw.de || '');
  const isAdvanced = /^\s*Nâng cao/i.test(plainDe);
  const base = {
    id: raw.id,
    gameId,
    grade: is12 ? 12 : 11,
    chapterId,
    lesson: raw.bai,
    topicName,
    difficulty: Number(raw.muc) || 1,
    sortAtEnd: isAdvanced,
    title: plainDe,
    question: plainDe,
    rawQuestion: raw.de || '',
    hinh: raw.hinh || null,
    pb: Array.isArray(raw.pb) ? raw.pb : null,
    misconception: raw.bay ? chuThuong(raw.bay) : '',
    rawMisconception: raw.bay || '',
  };

  if (raw.kieu === 'tn') {
    const rawOpts = Array.isArray(raw.ds) ? raw.ds : [];
    return {
      ...base,
      mode: 'choice',
      options: rawOpts.map((s) => chuThuong(s)),
      rawOptions: rawOpts,
      ans: Number(raw.dap) || 0,
      stepByStepHint: [],
      rawHintSteps: [],
      coreExplanation: chuThuong(raw.giai || ''),
      rawExplanation: raw.giai || '',
    };
  }

  if (raw.kieu === 'ds') {
    const ids = ['a', 'b', 'c', 'd'];
    const rawY = Array.isArray(raw.y) ? raw.y : [];
    const rawDap = Array.isArray(raw.dap) ? raw.dap : [];
    return {
      ...base,
      mode: 'true_false',
      statements: rawY.map((txt, idx) => ({
        id: ids[idx] || String.fromCharCode(97 + idx),
        text: chuThuong(txt),
        rawText: txt,
        isTrue: Boolean(rawDap[idx]),
        explain: '',
      })),
      stepByStepHint: [],
      rawHintSteps: [],
      coreExplanation: chuThuong(raw.giai || ''),
      rawExplanation: raw.giai || '',
    };
  }

  // kieu === 'tl'
  const steps = Array.isArray(raw.buoc) ? raw.buoc : [];
  return {
    ...base,
    mode: 'short_answer',
    answer: Number(raw.dap),
    unit: raw.dv ? chuThuong(raw.dv) : '',
    rawUnit: raw.dv || '',
    tolerance: typeof raw.sai === 'number' && Number.isFinite(raw.sai) ? raw.sai : 0.01,
    steps,
    stepByStepHint: steps.map((b, i) => `Bước ${i + 1}: ${chuThuong(b.hoi || '')}`),
    rawHintSteps: steps.map((b, i) => `Bước ${i + 1}: ${b.hoi || ''}`),
    coreExplanation: raw.giai ? chuThuong(raw.giai) : summarizeStepsPlain(steps),
    rawExplanation: raw.giai || '',
  };
}

export function convertTro12Question(raw, gameId) {
  return convertTro11Question(raw, gameId, { grade: 12 });
}

export const DATA_GRADE_11_TAB = GRADE_11_TAB_GAME_IDS.flatMap((gameId) => {
  const list = TRO_11[gameId]?.baiTap || [];
  return list.map((raw) => convertTro11Question(raw, gameId));
});

export const DATA_GRADE_12_TAB = GRADE_12_TAB_GAME_IDS.flatMap((gameId) => {
  const list = TRO_12[gameId]?.baiTap || [];
  return list.map((raw) => convertTro12Question(raw, gameId));
});

export const DATA_IR_11_NEW = (TRO_11.ir?.baiTap || []).map((raw) => convertTro11Question(raw, 'ir'));

/**
 * Chuyển một câu phổ IR cũ (ir_11_* hoặc ir_12_*) qua chuyenPhoCu(c) của phoIRMS.js.
 * Giữ nguyên id, grade, chapterId, lesson và lưu legacyPeaks/teacherLabel để chỉ hiện tên chất trong ô chọn câu GV
 * và chỉ hiện danh sách peak sau khi đã nộp bài.
 */
export function convertLegacyIRQuestion(raw) {
  if (!raw || !Array.isArray(raw.peaks)) return raw;
  const c = chuyenPhoCu(raw);
  const plainDe = chuThuong(c.de || '');
  return {
    id: raw.id,
    gameId: 'ir',
    grade: Number(raw.grade) || 11,
    chapterId: raw.chapterId || c.chuong || (Number(raw.grade) === 12 ? 'k12_c1' : 'k11_c3'),
    lesson: raw.lesson || c.bai || '',
    topicName: Number(raw.grade) === 12 ? 'Phổ IR & MS (Lớp 12)' : 'Phổ IR & MS (Lớp 11)',
    difficulty: Number(raw.difficulty) || c.muc || 2,
    title: plainDe,
    teacherLabel: raw.title || raw.name || plainDe,
    question: plainDe,
    rawQuestion: c.de || '',
    hinh: c.hinh || null,
    pb: null,
    mode: 'choice',
    options: (c.ds || []).map((s) => chuThuong(s)),
    rawOptions: c.ds || [],
    ans: c.dap >= 0 ? c.dap : 0,
    stepByStepHint: Array.isArray(raw.stepByStepHint) ? raw.stepByStepHint : [],
    rawHintSteps: Array.isArray(raw.stepByStepHint) ? raw.stepByStepHint : [],
    coreExplanation: c.giai || raw.coreExplanation || '',
    rawExplanation: c.giai || raw.coreExplanation || '',
    misconception: '',
    rawMisconception: '',
    isLegacyIR: true,
    legacyPeaks: raw.peaks,
    legacyMs: raw.ms,
  };
}
