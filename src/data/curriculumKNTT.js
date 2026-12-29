// ==================== KHUNG CHƯƠNG TRÌNH CHUẨN SGK KẾT NỐI TRI THỨC VỚI CUỘC SỐNG (GDPT 2018) ====================
// Nguồn chân lý duy nhất cho hệ thống cây Khối lớp -> Chương -> Bài học (chapters & lessons)

export const CURRICULUM_TREE = {
  7: {
    grade: 7,
    label: 'KHTN 7',
    chapters: [
      {
        id: 'k7_c1',
        code: 'Chương I',
        label: 'Ch. I: Nguyên tử. Sơ lược về bảng tuần hoàn các nguyên tố hóa học',
        title: 'Nguyên tử. Sơ lược về bảng tuần hoàn các nguyên tố hóa học',
        lessons: [
          { id: 'k7_b2', code: 'Bài 2', title: 'Nguyên tử' },
          { id: 'k7_b3', code: 'Bài 3', title: 'Nguyên tố hóa học' },
          { id: 'k7_b4', code: 'Bài 4', title: 'Sơ lược về bảng tuần hoàn các nguyên tố hóa học' },
        ],
      },
      {
        id: 'k7_c2',
        code: 'Chương II',
        label: 'Ch. II: Phân tử. Liên kết hóa học',
        title: 'Phân tử. Liên kết hóa học',
        lessons: [
          { id: 'k7_b5', code: 'Bài 5', title: 'Phân tử. Đơn chất. Hợp chất' },
          { id: 'k7_b6', code: 'Bài 6', title: 'Giới thiệu về liên kết hóa học' },
          { id: 'k7_b7', code: 'Bài 7', title: 'Hóa trị và công thức hóa học' },
        ],
      },
    ],
  },

  8: {
    grade: 8,
    label: 'KHTN 8',
    chapters: [
      {
        id: 'k8_c1',
        code: 'Chương I',
        label: 'Ch. I: Phản ứng hóa học',
        title: 'Phản ứng hóa học',
        lessons: [
          { id: 'k8_b1', code: 'Bài 1', title: 'Sử dụng một số hóa chất, thiết bị cơ bản trong phòng thí nghiệm' },
          { id: 'k8_b2', code: 'Bài 2', title: 'Phản ứng hóa học' },
          { id: 'k8_b3', code: 'Bài 3', title: 'Mol và tỉ khối chất khí' },
          { id: 'k8_b4', code: 'Bài 4', title: 'Dung dịch và nồng độ' },
          { id: 'k8_b5', code: 'Bài 5', title: 'Định luật bảo toàn khối lượng và phương trình hóa học' },
          { id: 'k8_b6', code: 'Bài 6', title: 'Tính theo phương trình hóa học' },
          { id: 'k8_b7', code: 'Bài 7', title: 'Tốc độ phản ứng và chất xúc tác' },
        ],
      },
      {
        id: 'k8_c2',
        code: 'Chương II',
        label: 'Ch. II: Acid – Base – pH – Oxide – Muối',
        title: 'Một số hợp chất thông dụng',
        lessons: [
          { id: 'k8_b8', code: 'Bài 8', title: 'Acid' },
          { id: 'k8_b9', code: 'Bài 9', title: 'Base. Thang pH' },
          { id: 'k8_b10', code: 'Bài 10', title: 'Oxide' },
          { id: 'k8_b11', code: 'Bài 11', title: 'Muối' },
          { id: 'k8_b12', code: 'Bài 12', title: 'Phân bón hóa học' },
        ],
      },
    ],
  },

  9: {
    grade: 9,
    label: 'KHTN 9',
    chapters: [
      {
        id: 'k9_c6',
        code: 'Chương VI',
        label: 'Ch. VI: Kim loại & Phi kim',
        title: 'Kim loại. Sự khác nhau cơ bản giữa phi kim và kim loại',
        lessons: [
          { id: 'k9_b18', code: 'Bài 18', title: 'Tính chất chung của kim loại' },
          { id: 'k9_b19', code: 'Bài 19', title: 'Dãy hoạt động hóa học' },
          { id: 'k9_b20', code: 'Bài 20', title: 'Tách kim loại và việc sử dụng hợp kim' },
          { id: 'k9_b21', code: 'Bài 21', title: 'Sự khác nhau cơ bản giữa phi kim và kim loại' },
        ],
      },
      {
        id: 'k9_c7',
        code: 'Chương VII',
        label: 'Ch. VII: Hợp chất hữu cơ. Hydrocarbon & Nguồn nhiên liệu',
        title: 'Hợp chất hữu cơ. Hydrocarbon và nguồn nhiên liệu',
        lessons: [
          { id: 'k9_b22', code: 'Bài 22', title: 'Giới thiệu về hợp chất hữu cơ', isOrganic: true },
          { id: 'k9_b23', code: 'Bài 23', title: 'Alkane', isOrganic: true },
          { id: 'k9_b24', code: 'Bài 24', title: 'Alkene', isOrganic: true },
          { id: 'k9_b25', code: 'Bài 25', title: 'Nguồn nhiên liệu', isOrganic: true },
        ],
      },
      {
        id: 'k9_c8',
        code: 'Chương VIII',
        label: 'Ch. VIII: Ethylic alcohol & Acetic acid',
        title: 'Ethylic alcohol và acetic acid',
        lessons: [
          { id: 'k9_b26', code: 'Bài 26', title: 'Ethylic alcohol', isOrganic: true },
          { id: 'k9_b27', code: 'Bài 27', title: 'Acetic acid', isOrganic: true },
        ],
      },
      {
        id: 'k9_c9',
        code: 'Chương IX',
        label: 'Ch. IX: Lipid – Carbohydrate – Protein – Polymer',
        title: 'Lipid. Carbohydrate. Protein. Polymer',
        lessons: [
          { id: 'k9_b28', code: 'Bài 28', title: 'Lipid', isOrganic: true },
          { id: 'k9_b29', code: 'Bài 29', title: 'Carbohydrate. Glucose và saccharose', isOrganic: true },
          { id: 'k9_b30', code: 'Bài 30', title: 'Tinh bột và cellulose', isOrganic: true },
          { id: 'k9_b31', code: 'Bài 31', title: 'Protein', isOrganic: true },
          { id: 'k9_b32', code: 'Bài 32', title: 'Polymer', isOrganic: true },
        ],
      },
      {
        id: 'k9_c10',
        code: 'Chương X',
        label: 'Ch. X: Khai thác tài nguyên từ vỏ Trái Đất',
        title: 'Khai thác tài nguyên từ vỏ Trái Đất',
        lessons: [
          { id: 'k9_b33', code: 'Bài 33', title: 'Sơ lược về hóa học vỏ Trái Đất và khai thác tài nguyên' },
          { id: 'k9_b34', code: 'Bài 34', title: 'Khai thác đá vôi. Công nghiệp silicate' },
          { id: 'k9_b35', code: 'Bài 35', title: 'Khai thác nhiên liệu hóa thạch. Nguồn carbon. Chu trình carbon và sự ấm lên toàn cầu' },
        ],
      },
    ],
  },

  10: {
    grade: 10,
    label: 'Hóa 10',
    chapters: [
      {
        id: 'k10_c0',
        code: 'Mở đầu',
        label: 'Mở đầu',
        title: 'Nhập môn Hóa học',
        lessons: [],
      },
      {
        id: 'k10_c1',
        code: 'Chương 1',
        label: 'Ch. 1: Cấu tạo nguyên tử',
        title: 'Cấu tạo nguyên tử',
        lessons: [],
      },
      {
        id: 'k10_c2',
        code: 'Chương 2',
        label: 'Ch. 2: Bảng tuần hoàn',
        title: 'Bảng tuần hoàn các nguyên tố hóa học và định luật tuần hoàn',
        lessons: [],
      },
      {
        id: 'k10_c3',
        code: 'Chương 3',
        label: 'Ch. 3: Liên kết hóa học',
        title: 'Liên kết hóa học',
        lessons: [
          { id: 'k10_b8', code: 'Bài 10', title: 'Quy tắc octet' },
          { id: 'k10_b9', code: 'Bài 11', title: 'Liên kết ion' },
          { id: 'k10_b10', code: 'Bài 12', title: 'Liên kết cộng hóa trị' },
          { id: 'k10_b11', code: 'Bài 13', title: 'Liên kết hydrogen và tương tác van der Waals' },
          { id: 'k10_b12', code: 'Bài 14', title: 'Ôn tập chương 3' },
        ],
      },
      {
        id: 'k10_c4',
        code: 'Chương 4',
        label: 'Ch. 4: Phản ứng oxi hóa – khử',
        title: 'Phản ứng oxi hóa – khử',
        lessons: [],
      },
      {
        id: 'k10_c5',
        code: 'Chương 5',
        label: 'Ch. 5: Năng lượng hóa học',
        title: 'Năng lượng hóa học',
        lessons: [],
      },
      {
        id: 'k10_c6',
        code: 'Chương 6',
        label: 'Ch. 6: Tốc độ phản ứng',
        title: 'Tốc độ phản ứng hóa học',
        lessons: [],
      },
      {
        id: 'k10_c7',
        code: 'Chương 7',
        label: 'Ch. 7: Nhóm Halogen',
        title: 'Nguyên tố nhóm VIIA – Halogen',
        lessons: [],
      },
      {
        id: 'k10_cd1',
        code: 'Chuyên đề 1',
        label: '[Chuyên đề] Lai hóa & Hình học phân tử',
        title: 'Cơ sở hóa học – Liên kết & Lai hóa',
        lessons: [
          { id: 'k10_cd1_b1', code: 'Bài 1', title: 'Liên kết hóa học (Thuyết lai hóa & VSEPR)' },
          { id: 'k10_cd1_b2', code: 'Bài 2', title: 'Phản ứng hạt nhân' },
          { id: 'k10_cd1_b3', code: 'Bài 3', title: 'Năng lượng hoạt hóa của phản ứng hóa học' },
          { id: 'k10_cd1_b4', code: 'Bài 4', title: 'Entropy và biến thiên năng lượng tự do Gibbs' },
        ],
      },
    ],
  },

  11: {
    grade: 11,
    label: 'Hóa 11',
    chapters: [
      {
        id: 'k11_c1',
        code: 'Chương 1',
        label: 'Ch. 1: Cân bằng hóa học',
        title: 'Cân bằng hóa học',
        lessons: [
          { id: 'k11_b1', code: 'Bài 1', title: 'Khái niệm về cân bằng hóa học' },
          { id: 'k11_b2', code: 'Bài 2', title: 'Cân bằng trong dung dịch nước' },
          { id: 'k11_b3', code: 'Bài 3', title: 'Ôn tập chương 1' },
        ],
      },
      {
        id: 'k11_c2',
        code: 'Chương 2',
        label: 'Ch. 2: Nitrogen – Sulfur',
        title: 'Nitrogen – Sulfur',
        lessons: [
          { id: 'k11_b4', code: 'Bài 4', title: 'Nitrogen' },
          { id: 'k11_b5', code: 'Bài 5', title: 'Ammonia. Muối ammonium' },
          { id: 'k11_b6', code: 'Bài 6', title: 'Một số hợp chất của nitrogen với oxygen' },
          { id: 'k11_b7', code: 'Bài 7', title: 'Sulfur và sulfur dioxide' },
          { id: 'k11_b8', code: 'Bài 8', title: 'Sulfuric acid và muối sulfate' },
          { id: 'k11_b9', code: 'Bài 9', title: 'Ôn tập chương 2' },
        ],
      },
      {
        id: 'k11_c3',
        code: 'Chương 3',
        label: 'Ch. 3: Đại cương hóa học hữu cơ',
        title: 'Đại cương về hóa học hữu cơ',
        lessons: [
          { id: 'k11_b10', code: 'Bài 10', title: 'Hợp chất hữu cơ và hóa học hữu cơ', isOrganic: true },
          { id: 'k11_b11', code: 'Bài 11', title: 'Phương pháp tách biệt và tinh chế hợp chất hữu cơ', isOrganic: true },
          { id: 'k11_b12', code: 'Bài 12', title: 'Công thức phân tử hợp chất hữu cơ', isOrganic: true },
          { id: 'k11_b13', code: 'Bài 13', title: 'Cấu tạo hóa học hợp chất hữu cơ', isOrganic: true },
          { id: 'k11_b14', code: 'Bài 14', title: 'Ôn tập chương 3', isOrganic: true },
        ],
      },
      {
        id: 'k11_c4',
        code: 'Chương 4',
        label: 'Ch. 4: Hydrocarbon',
        title: 'Hydrocarbon',
        lessons: [
          { id: 'k11_b15', code: 'Bài 15', title: 'Alkane', isOrganic: true },
          { id: 'k11_b16', code: 'Bài 16', title: 'Hydrocarbon không no', isOrganic: true },
          { id: 'k11_b17', code: 'Bài 17', title: 'Arene (Hydrocarbon thơm)', isOrganic: true },
          { id: 'k11_b18', code: 'Bài 18', title: 'Ôn tập chương 4', isOrganic: true },
        ],
      },
      {
        id: 'k11_c5',
        code: 'Chương 5',
        label: 'Ch. 5: Dẫn xuất halogen – Alcohol – Phenol',
        title: 'Dẫn xuất halogen – Alcohol – Phenol',
        lessons: [
          { id: 'k11_b19', code: 'Bài 19', title: 'Dẫn xuất halogen', isOrganic: true },
          { id: 'k11_b20', code: 'Bài 20', title: 'Alcohol', isOrganic: true },
          { id: 'k11_b21', code: 'Bài 21', title: 'Phenol', isOrganic: true },
          { id: 'k11_b22', code: 'Bài 22', title: 'Ôn tập chương 5', isOrganic: true },
        ],
      },
      {
        id: 'k11_c6',
        code: 'Chương 6',
        label: 'Ch. 6: Hợp chất carbonyl – Carboxylic acid',
        title: 'Hợp chất carbonyl – Carboxylic acid',
        lessons: [
          { id: 'k11_b23', code: 'Bài 23', title: 'Hợp chất carbonyl', isOrganic: true },
          { id: 'k11_b24', code: 'Bài 24', title: 'Carboxylic acid', isOrganic: true },
          { id: 'k11_b25', code: 'Bài 25', title: 'Ôn tập chương 6', isOrganic: true },
        ],
      },
    ],
  },

  12: {
    grade: 12,
    label: 'Hóa 12',
    chapters: [
      {
        id: 'k12_c1',
        code: 'Chương 1',
        label: 'Ch. 1: Ester – Lipid',
        title: 'Ester – Lipid',
        lessons: [
          { id: 'k12_b1', code: 'Bài 1', title: 'Ester - Lipid', isOrganic: true },
          { id: 'k12_b2', code: 'Bài 2', title: 'Xà phòng và chất giặt rửa', isOrganic: true },
          { id: 'k12_b3', code: 'Bài 3', title: 'Ôn tập chương 1', isOrganic: true },
        ],
      },
      {
        id: 'k12_c2',
        code: 'Chương 2',
        label: 'Ch. 2: Carbohydrate',
        title: 'Carbohydrate',
        lessons: [
          { id: 'k12_b4', code: 'Bài 4', title: 'Giới thiệu về carbohydrate. Glucose và fructose', isOrganic: true },
          { id: 'k12_b5', code: 'Bài 5', title: 'Saccharose và maltose', isOrganic: true },
          { id: 'k12_b6', code: 'Bài 6', title: 'Tinh bột và cellulose', isOrganic: true },
          { id: 'k12_b7', code: 'Bài 7', title: 'Ôn tập chương 2', isOrganic: true },
        ],
      },
      {
        id: 'k12_c3',
        code: 'Chương 3',
        label: 'Ch. 3: Hợp chất chứa nitrogen',
        title: 'Hợp chất chứa nitrogen',
        lessons: [
          { id: 'k12_b8', code: 'Bài 8', title: 'Amine', isOrganic: true },
          { id: 'k12_b9', code: 'Bài 9', title: 'Amino acid và peptide', isOrganic: true },
          { id: 'k12_b10', code: 'Bài 10', title: 'Protein và enzyme', isOrganic: true },
          { id: 'k12_b11', code: 'Bài 11', title: 'Ôn tập chương 3', isOrganic: true },
        ],
      },
      {
        id: 'k12_c4',
        code: 'Chương 4',
        label: 'Ch. 4: Polymer',
        title: 'Polymer',
        lessons: [
          { id: 'k12_b12', code: 'Bài 12', title: 'Đại cương về polymer', isOrganic: true },
          { id: 'k12_b13', code: 'Bài 13', title: 'Vật liệu polymer', isOrganic: true },
          { id: 'k12_b14', code: 'Bài 14', title: 'Ôn tập chương 4', isOrganic: true },
        ],
      },
      {
        id: 'k12_c5',
        code: 'Chương 5',
        label: 'Ch. 5: Pin điện và điện phân',
        title: 'Pin điện và điện phân',
        lessons: [
          { id: 'k12_b15', code: 'Bài 15', title: 'Thế điện cực và nguồn điện hoá học', isOrganic: false },
          { id: 'k12_b16', code: 'Bài 16', title: 'Điện phân', isOrganic: false },
        ],
      },
      {
        id: 'k12_c6',
        code: 'Chương 6',
        label: 'Ch. 6: Đại cương về kim loại',
        title: 'Đại cương về kim loại',
        lessons: [
          { id: 'k12_b18', code: 'Bài 18', title: 'Cấu tạo và liên kết trong tinh thể kim loại', isOrganic: false },
          { id: 'k12_b19', code: 'Bài 19', title: 'Tính chất vật lí và hoá học của kim loại', isOrganic: false },
          { id: 'k12_b20', code: 'Bài 20', title: 'Kim loại trong tự nhiên và phương pháp tách kim loại', isOrganic: false },
          { id: 'k12_b21', code: 'Bài 21', title: 'Hợp kim', isOrganic: false },
          { id: 'k12_b22', code: 'Bài 22', title: 'Sự ăn mòn kim loại', isOrganic: false },
        ],
      },
      {
        id: 'k12_c7',
        code: 'Chương 7',
        label: 'Ch. 7: Nguyên tố nhóm IA và nhóm IIA',
        title: 'Nguyên tố nhóm IA và nhóm IIA',
        lessons: [
          { id: 'k12_b24', code: 'Bài 24', title: 'Nguyên tố nhóm IA', isOrganic: false },
          { id: 'k12_b25', code: 'Bài 25', title: 'Nguyên tố nhóm IIA', isOrganic: false },
        ],
      },
      {
        id: 'k12_c8',
        code: 'Chương 8',
        label: 'Ch. 8: Kim loại chuyển tiếp dãy 1 & Phức chất',
        title: 'Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất',
        lessons: [
          { id: 'k12_b27', code: 'Bài 27', title: 'Đại cương về kim loại chuyển tiếp dãy thứ nhất', isOrganic: false },
          { id: 'k12_b28', code: 'Bài 28', title: 'Sơ lược về phức chất', isOrganic: false },
          { id: 'k12_b29', code: 'Bài 29', title: 'Một số tính chất và ứng dụng của phức chất', isOrganic: false },
        ],
      },
    ],
  },
};

export function getChaptersByGrade(grade) {
  const g = CURRICULUM_TREE[Number(grade)];
  return g ? g.chapters : [];
}

export function getLessonsByGrade(grade, { organicOnly = false } = {}) {
  const chapters = getChaptersByGrade(grade);
  const out = [];
  chapters.forEach(ch => {
    (ch.lessons || []).forEach(les => {
      if (organicOnly && !les.isOrganic) return;
      out.push({
        ...les,
        grade: Number(grade),
        chapterId: ch.id,
        chapterLabel: ch.label,
        fullLabel: `${les.code}: ${les.title}`,
      });
    });
  });
  return out;
}

export function findLessonById(lessonId) {
  if (!lessonId) return null;
  for (const gradeKey of Object.keys(CURRICULUM_TREE)) {
    for (const ch of CURRICULUM_TREE[gradeKey].chapters) {
      const hit = (ch.lessons || []).find(l => l.id === lessonId);
      if (hit) {
        return {
          ...hit,
          grade: Number(gradeKey),
          chapterId: ch.id,
          chapterLabel: ch.label,
          fullLabel: `${hit.code}: ${hit.title}`,
        };
      }
    }
  }
  return null;
}
