import { DATA_BALANCE_GRADE_8 } from './balancingData';
import { DATA_DRILL_GRADE_8_NEW } from './grade8DrillExtra';
import { DATA_REACT_CHECK_GRADE_8 } from './reactCheckData';
import { DATA_CLASSIFY_GRADE_8 } from './classifyData';
import {
  DATA_THERMO_GRADE_8,
  DATA_VALENCE_GRADE_8,
  DATA_BINGO_GRADE_8,
} from './grade8ReusedData';
import lop8NhanBiet from './lop8/nhanbiet.json';
import { convertCompactLabRows } from '../utils/grade789Converters';

export const DATA_LAB_GRADE_8_EXTRA = convertCompactLabRows(lop8NhanBiet, {
  grade: 8,
  chapterByLesson: () => 'k8_c2',
});

// ==================== MODULE 3: DATA_GRADE_8 (KHTN 8 KNTT) ====================
const RAW_DATA_GRADE_8 = [
  // Balance (6 PT — Chương II: Acid – Base – pH – Oxide – Muối)
  ...DATA_BALANCE_GRADE_8,

  // 140 câu trắc nghiệm KHTN 8 mới (Bài 1 – Bài 12)
  ...DATA_DRILL_GRADE_8_NEW,

  // 34 cặp Có phản ứng không? (KHTN 8)
  ...DATA_REACT_CHECK_GRADE_8,

  // Phân loại chất (3 mức) & Thang pH (KHTN 8)
  ...DATA_CLASSIFY_GRADE_8,

  // Tốc độ phản ứng, Ghép hóa trị (31 chất), Bingo 24 chất (KHTN 8)
  ...DATA_THERMO_GRADE_8,
  ...DATA_VALENCE_GRADE_8,
  ...DATA_BINGO_GRADE_8,

  // Drill (6 câu KHTN 8: Độ tan S, Thang pH đất & Phân bón hóa học)
  {
    id: 'drl_8_1', gameId: 'drill', grade: 8, chapterId: 'k8_c1', lesson: 'k8_b4', title: 'Độ tan (S) của chất rắn và chất khí trong nước',
    topic: 'Ch. I: Độ tan S',
    q: 'Độ tan S (gam/100 g nước) của đa số chất rắn và chất khí thay đổi như thế nào khi TĂNG nhiệt độ (ở áp suất không đổi)?',
    options: [
      'Độ tan chất rắn thường tăng; độ tan chất khí luôn GIẢM khi tăng nhiệt độ',
      'Cả chất rắn và chất khí đều tăng độ tan khi tăng nhiệt độ',
      'Độ tan chất rắn giảm; độ tan chất khí tăng mạnh khi đun nóng',
      'Nhiệt độ không ảnh hưởng tới độ tan của bất kỳ chất nào',
    ],
    ans: 0,
    stepByStepHint: [
      'Đường tan nhanh hơn trong nước nóng (độ tan chất rắn đa số tăng khi t° tăng).',
      'Đun nước gần sôi thấy nhiều bọt khí thoát ra khỏi thành nồi vì độ tan chất khí giảm khi tăng nhiệt độ.',
    ],
    coreExplanation: 'Khác với phần lớn muối/đường tan nhiều hơn khi đun nóng, các chất khí (O₂, CO₂...) giảm độ tan khi nhiệt độ tăng và chỉ tăng độ tan khi tăng áp suất khí (như đóng chai nước ngọt có gas).',
  },
  {
    id: 'drl_8_2', gameId: 'drill', grade: 8, chapterId: 'k8_c1', lesson: 'k8_b4', title: 'Mối liên hệ giữa Độ tan S và Nồng độ C% bão hòa',
    topic: 'Ch. I: Độ tan S & Kết tinh',
    q: 'Ở 20 °C, độ tan của muối ăn NaCl trong nước là S = 36 g (trên 100 g H₂O). Nồng độ phần trăm C% của dung dịch NaCl bão hòa ở nhiệt độ này được tính theo công thức nào?',
    options: [
      'C% = [36 / (100 + 36)] × 100% ≈ 26,47%',
      'C% = (36 / 100) × 100% = 36%',
      'C% = [100 / (100 + 36)] × 100% ≈ 73,53%',
      'C% = (36 / 136) × 10% ≈ 2,65%',
    ],
    ans: 0,
    stepByStepHint: [
      'Trong 100 g nước hòa tan tối đa S = 36 g NaCl ⇒ tổng khối lượng dung dịch là m_dd = 100 + 36 = 136 g.',
      'Áp dụng công thức C% = (m_ct / m_dd) × 100% = (36 / 136) × 100% ≈ 26,47%.',
    ],
    coreExplanation: 'Công thức tổng quát quy đổi giữa độ tan S và nồng độ phần trăm dung dịch bão hòa: C% = [S / (100 + S)] × 100%, luôn nhỏ hơn S do mẫu số là (100 + S).',
  },
  {
    id: 'drl_8_3', gameId: 'drill', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b12', title: 'Phân loại & Vai trò của Phân bón hóa học (N–P–K)',
    topic: 'Bài 12: Phân bón hóa học',
    q: 'Trên bao phân hỗn hợp ghi ký hiệu "NPK 16-16-8". Các con số này biểu thị tỉ lệ phần trăm khối lượng của ba thành phần dinh dưỡng nào theo thứ tự?',
    options: [
      '%N (Nitrogen) – %P₂O₅ (Phosphorus) – %K₂O (Potassium)',
      '%Na (Sodium) – %P (Phosphorus) – %K (Potassium)',
      '%NO₃⁻ – %PO₄³⁻ – %KOH',
      '%N – %S – %Ca',
    ],
    ans: 0,
    stepByStepHint: [
      'N là nguyên tố đạm (giúp cây phát triển thân, lá), P quy về P₂O₅ là lân (phát triển rễ, ra hoa), K quy về K₂O là kali (tổng hợp tinh bột, tăng sức chống chịu).',
      'Ký hiệu 16-16-8 nghĩa là có 16% N, 16% P₂O₅ và 8% K₂O.',
    ],
    coreExplanation: 'Theo quy ước quốc tế trong nông nghiệp và SGK KHTN 8 (KNTT), độ dinh dưỡng của phân đạm đánh giá theo %N, phân lân theo %P₂O₅ và phân kali theo %K₂O.',
  },
  {
    id: 'drl_8_4', gameId: 'drill', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b12', title: 'Tránh thất thoát đạm khi bón phân Ammonium',
    topic: 'Bài 12: Phân bón hóa học',
    q: 'Vì sao KHÔNG nên trộn chung phân đạm ammonium như (NH₄)₂SO₄, NH₄Cl với vôi bột (CaO / Ca(OH)₂) hoặc tro bếp (chứa K₂CO₃) để bón cho cây trồng?',
    options: [
      'Môi trường kiềm phản ứng với ion NH₄⁺ giải phóng khí NH₃ mùi khai, làm mất hết đạm',
      'Vôi bột làm phân đạm bốc cháy dữ dội',
      'Tạo acid mạnh làm cháy rễ cây ngay lập tức',
      'Biến phân đạm thành phân kali không tan',
    ],
    ans: 0,
    stepByStepHint: [
      'CaO + H₂O → Ca(OH)₂ tạo môi trường base (chứa OH⁻).',
      'NH₄⁺ + OH⁻ → NH₃↑ + H₂O: khí ammonia bay hơi khiến cây không hấp thụ được nitrogen.',
    ],
    coreExplanation: 'Phản ứng trao đổi ion NH₄⁺ + OH⁻ → NH₃↑ + H₂O làm thất thoát đạm nhanh chóng; ngoài ra tính kiềm mạnh làm kết tủa các muối calcium phosphate kém tan.',
  },
  {
    id: 'drl_8_5', gameId: 'drill', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b12', title: 'Phân đạm Urea ((NH₂)₂CO) có hàm lượng N cao nhất',
    topic: 'Bài 12: Phân bón hóa học',
    q: 'Trong các loại phân đạm rắn phổ biến sau: urea (NH₂)₂CO (M = 60), ammonium nitrate NH₄NO₃ (M = 80), ammonium sulfate (NH₄)₂SO₄ (M = 132), phân nào có hàm lượng %N cao nhất?',
    options: [
      'Urea (NH₂)₂CO (chiếm ~46,67% N)',
      'Ammonium nitrate NH₄NO₃ (chiếm 35% N)',
      'Ammonium sulfate (NH₄)₂SO₄ (chiếm ~21,2% N)',
      'Cả ba có hàm lượng N bằng nhau',
    ],
    ans: 0,
    stepByStepHint: [
      'Mỗi phân tử (NH₂)₂CO có 2 nguyên tử N (2 × 14 = 28 g/mol) trên tổng M = 60 g/mol.',
      '%N(urea) = (28 / 60) × 100% ≈ 46,67%, cao hơn NH₄NO₃ (28/80 = 35%) và (NH₄)₂SO₄ (28/132 ≈ 21,2%).',
    ],
    coreExplanation: 'Urea có hàm lượng đạm rất cao (~46%) và trong đất chuyển hóa tạo ammonium carbonate dễ tiêu hóa, được sử dụng rộng rãi nhất trong nông nghiệp.',
  },
  {
    id: 'drl_8_6', gameId: 'drill', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', title: 'Cải tạo đất chua bằng vôi bột (Thang pH)',
    topic: 'Bài 9: Base & Thang pH',
    q: 'Đo pH một mẫu đất ruộng thấy pH = 4,5 (đất chua). Người nông dân thường rải chất nào lên ruộng để khử chua (nâng pH đất về gần trung tính)?',
    options: [
      'Vôi bột (CaO hoặc Ca(OH)₂ / CaCO₃)',
      'Phân đạm ammonium sulfate (NH₄)₂SO₄',
      'Nước muối NaCl bão hòa',
      'Giấm ăn (CH₃COOH)',
    ],
    ans: 0,
    stepByStepHint: [
      'Đất chua có pH < 7 do dư nhiều ion H⁺ (acid tự do trong đất).',
      'Vôi sống CaO tạo Ca(OH)₂ có tính base sẽ trung hòa lượng acid dư, đưa pH lên mức phù hợp (~6–7).',
    ],
    coreExplanation: 'Bón vôi là ứng dụng thực tế quan trọng của phản ứng trung hòa acid–base trong KHTN 8 (vì vôi bột CaO/Ca(OH)₂ rẻ tiền, dễ rải và cung cấp thêm Ca²⁺ cho đất).',
  },
  {
    id: 'drl_8_7', gameId: 'drill', grade: 8, chapterId: 'k8_c1', lesson: 'k8_b2', difficulty: 1,
    title: 'Phân biệt Biến đổi vật lý và Biến đổi hóa học',
    topic: 'Ch. I: Biến đổi vật lý & Hóa học',
    q: 'Quá trình nào sau đây thuộc loại BIẾN ĐỔI HÓA HỌC (có tạo ra chất mới)?',
    options: [
      'Cồn cháy trong không khí tạo khí CO₂ và hơi nước',
      'Hòa tan muối ăn NaCl vào nước tạo dung dịch nước muối',
      'Nước lỏng bay hơi thành hơi nước khi đun sôi ở 100 °C',
      'Uốn cong thanh sắt thành hình chữ U',
    ],
    ans: 0,
    misconception: 'Hòa tan muối, bốc hơi hay đổi hình dạng chỉ là thay đổi trạng thái/hình thức (biến đổi vật lý), chất ban đầu vẫn giữ nguyên công thức!',
    stepByStepHint: [
      'Biến đổi vật lý: không sinh ra chất mới (chỉ đổi thể rắn/lỏng/khí hoặc kích thước).',
      'Biến đổi hóa học: có chất mới sinh ra với tính chất khác chất ban đầu (như phản ứng cháy).',
    ],
    coreExplanation: 'Dấu hiệu bản chất nhất của biến đổi hóa học là sự hình thành chất mới có thành phần và tính chất hóa học khác hẳn chất ban đầu.',
  },
  {
    id: 'drl_8_8', gameId: 'drill', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b10', difficulty: 2,
    title: 'Phân loại Oxide: Oxide trung tính & Oxide lưỡng tính',
    topic: 'Bài 10: Phân loại Oxide',
    q: 'Nhóm nào sau đây gồm toàn các OXIDE TRUNG TÍNH (không tác dụng với dung dịch acid, base thông thường)?',
    options: [
      'CO và NO',
      'Al₂O₃ và ZnO',
      'CO₂ và SO₂',
      'CaO và Fe₂O₃',
    ],
    ans: 0,
    misconception: 'Rất nhiều bạn nhầm Al₂O₃, ZnO (oxide lưỡng tính) hoặc CO₂, NO₂ (oxide acid) là oxide trung tính! Chỉ CO, NO là oxide trung tính (không tạo muối).',
    stepByStepHint: [
      'Oxide trung tính (còn gọi oxide không tạo muối) phổ biến trong KHTN 8 là CO và NO.',
      'Al₂O₃, ZnO là oxide lưỡng tính (tác dụng được với cả acid mạnh và base mạnh).',
    ],
    coreExplanation: 'KNTT KHTN 8 chia 4 loại oxide: oxide base (CaO, Fe₂O₃), oxide acid (CO₂, SO₂), oxide lưỡng tính (Al₂O₃, ZnO) và oxide trung tính (CO, NO).',
  },
  {
    id: 'drl_8_9', gameId: 'drill', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', difficulty: 2,
    title: 'Phân biệt Base tan (Kiềm) và Base không tan',
    topic: 'Bài 9: Base & Kiềm',
    q: 'Base nào dưới đây là BASE KHÔNG TAN nên KHÔNG làm đổi màu giấy quỳ tím sang xanh?',
    options: [
      'Cu(OH)₂ và Fe(OH)₃',
      'NaOH và KOH',
      'Ba(OH)₂ và Ca(OH)₂',
      'LiOH và KOH',
    ],
    ans: 0,
    misconception: 'Không phải mọi base đều làm xanh quỳ tím! Chỉ base tan trong nước (kiềm: NaOH, KOH, Ba(OH)₂, Ca(OH)₂) mới làm quỳ hóa xanh và phenolphthalein hóa hồng.',
    stepByStepHint: [
      'Nhớ 4 kiềm (base tan) hay gặp ở lớp 8: KOH, NaOH, Ba(OH)₂, Ca(OH)₂.',
      'Cu(OH)₂ (rắn xanh lam) và Fe(OH)₃ (rắn nâu đỏ) không tan trong nước.',
    ],
    coreExplanation: 'Base tan trong nước được gọi là kiềm, phân li ra ion OH⁻ tự do làm đổi màu chất chỉ thị; base không tan bị nhiệt phân hủy thành oxide và hơi nước.',
  },
  {
    id: 'drl_8_10', gameId: 'drill', grade: 8, chapterId: 'k8_c1', lesson: 'k8_b5', difficulty: 3,
    title: 'Bẫy Định luật Bảo toàn khối lượng (BTKL) khi có khí bay ra',
    topic: 'Ch. I: Bảo toàn khối lượng',
    q: 'Nung 50 g đá vôi CaCO₃ trong bình hở tới khi phản ứng xảy ra hoàn toàn (CaCO₃ —t°→ CaO + CO₂↑) thấy còn lại 28 g chất rắn CaO. Khối lượng khí CO₂ thoát ra ngoài là bao nhiêu gam?',
    options: ['22 g', '78 g', '28 g', '44 g'],
    ans: 0,
    misconception: 'Không được nói BTKL sai khi bình hở nhẹ đi! Tổng m(CaO) + m(CO₂) vẫn luôn bằng m(CaCO₃), nên m(CO₂) = 50 − 28 = 22 g.',
    stepByStepHint: [
      'Theo ĐLBTKL: m(CaCO₃) = m(CaO rắn) + m(CO₂ khí thoát ra).',
      'Suy ra m(CO₂) = 50 − 28 = 22 g.',
    ],
    coreExplanation: 'Khi hệ phản ứng để hở, chất khí thoát ra khỏi cân làm khối lượng cân giảm đi đúng bằng khối lượng khí sinh ra, định luật BTKL vẫn đúng tuyệt đối.',
  },

  // Lab (2 bài cũ + 5 bài mới KHTN 8 KNTT)
  ...DATA_LAB_GRADE_8_EXTRA,
  {
    id: 'lab_8_1', gameId: 'lab', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b12', title: 'Phân biệt 3 loại phân bón: (NH₄)₂SO₄, NH₄Cl và KCl',
    prompt: 'Phân biệt 3 mẫu phân bón hóa học mất nhãn: Đạm sulfate (NH₄)₂SO₄, Đạm chloride NH₄Cl và Phân kali KCl.',
    reagents: ['Dung dịch Ba(OH)₂ đun nhẹ', 'Quỳ tím khô', 'Nước cất (H₂O)', 'Dung dịch NaCl'],
    correctReagent: 'Dung dịch Ba(OH)₂ đun nhẹ',
    tubes: [
      { substance: '(NH₄)₂SO₄', correctPhenom: 'Vừa có ↓ trắng BaSO₄, vừa có khí mùi khai NH₃↑', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: true, mirror: false, badge: '↓ Trắng + ↑ NH₃' } },
      { substance: 'NH₄Cl', correctPhenom: 'Chỉ có khí mùi khai NH₃↑ (không kết tủa)', visual: { liquid: '#E0F2FE', precip: null, gas: true, mirror: false, badge: '↑ Khí NH₃' } },
      { substance: 'KCl', correctPhenom: 'Không kết tủa, không có khí mùi khai thoát ra', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không hiện tượng' } },
    ],
    phenomPool: [
      'Vừa có ↓ trắng BaSO₄, vừa có khí mùi khai NH₃↑',
      'Chỉ có khí mùi khai NH₃↑ (không kết tủa)',
      'Không kết tủa, không có khí mùi khai thoát ra',
      'Tạo kết tủa xanh lam Cu(OH)₂',
    ],
    stepByStepHint: [
      'Cần thuốc thử chứa đồng thời ion OH⁻ (tạo khí NH₃↑ khi gặp phân đạm NH₄⁺) và ion Ba²⁺ (tạo kết tủa trắng BaSO₄ khi gặp gốc sulfate SO₄²⁻).',
      'Dung dịch Ba(OH)₂ phân biệt trọn vẹn cả 3 mẫu phân bón chỉ trong 1 lần thử.',
    ],
    coreExplanation: 'Ion OH⁻ nhận biết nhóm ammonium (NH₄⁺ + OH⁻ → NH₃↑ + H₂O) phân biệt phân đạm với phân kali KCl; còn Ba²⁺ giúp tách riêng phân chứa gốc sulfate (BaSO₄↓ trắng).',
  },
  {
    id: 'lab_8_2', gameId: 'lab', grade: 8, chapterId: 'k8_c2', lesson: 'k8_b9', title: 'Phân biệt dung dịch Acid, Base và Muối ăn (KHTN 8)',
    prompt: 'Phân biệt 3 dung dịch thông dụng trong phòng thí nghiệm: HCl loãng, Nước vôi trong Ca(OH)₂ và Nước muối NaCl.',
    reagents: ['Quỳ tím', 'Dung dịch NaCl', 'Nước cất', 'Đá vôi CaCO₃'],
    correctReagent: 'Quỳ tím',
    tubes: [
      { substance: 'HCl loãng', correctPhenom: 'Làm quỳ tím hóa đỏ', visual: { liquid: '#FECACA', precip: null, gas: false, mirror: false, badge: 'Đỏ (pH < 7)' } },
      { substance: 'Ca(OH)₂', correctPhenom: 'Làm quỳ tím hóa xanh', visual: { liquid: '#BFDBFE', precip: null, gas: false, mirror: false, badge: 'Xanh (pH > 7)' } },
      { substance: 'NaCl', correctPhenom: 'Quỳ tím giữ nguyên màu tím', visual: { liquid: '#EDE9FE', precip: null, gas: false, mirror: false, badge: 'Trung tính (pH = 7)' } },
    ],
    phenomPool: ['Làm quỳ tím hóa đỏ', 'Làm quỳ tím hóa xanh', 'Quỳ tím giữ nguyên màu tím', 'Tạo kết tủa trắng'],
    stepByStepHint: [
      'Xác định pH từng dung dịch: acid HCl có pH < 7; base Ca(OH)₂ có pH > 7; muối NaCl có pH = 7.',
      'Giấy quỳ tím đổi đỏ trong acid, xanh trong base và không đổi màu trong dung dịch trung tính.',
    ],
    coreExplanation: 'Chất chỉ thị acid–base (quỳ tím) là công cụ chuẩn trong KHTN 8 KNTT giúp nhận biết nhanh dung dịch acid (đỏ), base (xanh) và muối trung tính.',
  },
];

export const DATA_GRADE_8 = RAW_DATA_GRADE_8.map((it) => ({
  ...it,
  difficulty: Number.isInteger(it.difficulty)
    ? it.difficulty
    : it.gameId === 'lab'
      ? 2
      : it.id === 'drl_8_3' || it.id === 'drl_8_5'
        ? 3
        : it.id === 'drl_8_2'
          ? 2
          : 1,
}));
