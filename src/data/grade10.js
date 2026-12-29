import { DATA_LEWIS } from './lewisData';
import { DATA_HYBRIDIZATION } from './hybridizationData';
import { DATA_BALANCE_GRADE_10 } from './balancingData';

// ==================== MODULE 3: DATA_GRADE_10 ====================
const RAW_DATA_GRADE_10 = [
  // Lewis (53 phân tử/ion/muối — Ch. 3 Liên kết hóa học KNTT)
  ...DATA_LEWIS,
  // Balance (14 PT — 12 Oxi hóa – khử Ch. 4 & Ch. 7 + 2 Thường Ch. 7)
  ...DATA_BALANCE_GRADE_10,
  // Hybridization & Overlap (51 bài — chuẩn hóa trong hybridizationData.js)
  ...DATA_HYBRIDIZATION,
  // Bingo (1 bộ lớp 10)
  {
    id: 'bng_10_1', gameId: 'bingo', grade: 10, chapterId: 'k10_c7', title: 'Bộ Bingo Hóa 10 (16 ô)',
    stepByStepHint: [
      'Liên kết nhanh các khái niệm: cấu tạo nguyên tử, quy tắc octet và dấu ΔᵣH°₂₉₈.',
      'Nhớ trạng thái và màu sắc đặc trưng của nhóm Halogen (F₂, Cl₂, Br₂, I₂).'
    ],
    coreExplanation: 'Củng cố toàn diện 4 trụ cột Hóa 10 (KNTT): Hạt cơ bản & AO, Liên kết hóa học, Biến thiên enthalpy (ΔᵣH°₂₉₈) và Đơn chất – hợp chất Halogen.',
    cards: [
      { c: 'Proton', q: 'Hạt mang điện tích dương (+1) trong hạt nhân.' }, { c: 'Neutron', q: 'Hạt không mang điện trong hạt nhân.' },
      { c: 'Electron', q: 'Hạt mang điện âm (-1) chuyển động ở vỏ nguyên tử.' }, { c: 'Orbital s', q: 'AO có dạng hình cầu đối xứng.' },
      { c: 'Orbital p', q: 'AO có dạng hình số 8 nổi.' }, { c: 'Octet', q: 'Xu hướng đạt 8e lớp ngoài cùng bền vững.' },
      { c: 'Liên kết ion', q: 'Tạo bởi lực hút tĩnh điện giữa các ion trái dấu.' }, { c: 'Cho–nhận →', q: 'Cặp e dùng chung chỉ do 1 nguyên tử đóng góp.' },
      { c: 'Hydrogen', q: 'Liên kết yếu làm nước có nhiệt độ sôi cao bất thường.' }, { c: 'F₂', q: 'Halogen có độ âm điện lớn nhất, tính oxi hóa mạnh nhất.' },
      { c: 'Cl₂', q: 'Khí màu vàng lục dùng khử trùng nước.' }, { c: 'Br₂', q: 'Halogen ở thể lỏng, màu nâu đỏ.' },
      { c: 'I₂', q: 'Chất rắn tím đen, dễ thăng hoa, làm xanh hồ tinh bột.' }, { c: 'HF', q: 'Dung dịch ăn mòn được thủy tinh (SiO₂).' },
      { c: 'ΔᵣH°₂₉₈ < 0', q: 'Dấu hiệu của phản ứng tỏa nhiệt.' }, { c: 'ΔᵣH°₂₉₈ > 0', q: 'Dấu hiệu của phản ứng thu nhiệt.' },
    ],
  },
  // Drill (25 câu tốc độ & Đúng/Sai — Phủ kín 7 chương, đậm Năng lượng & Tốc độ)
  {
    id: 'drl_10_1', gameId: 'drill', grade: 10, chapterId: 'k10_c4', title: 'Số oxi hóa Mn trong KMnO₄',
    topic: 'Số oxi hóa',
    q: 'Số oxi hóa của nguyên tố Mn trong hợp chất KMnO₄ là bao nhiêu?',
    options: ['+2', '+4', '+6', '+7'], ans: 3,
    stepByStepHint: [
      'Đặt số oxi hóa K = +1, O = -2, Mn = x.',
      'Giải phương trình (+1) + x + 4(-2) = 0 ⇒ x = +7.'
    ],
    coreExplanation: 'Tổng số oxi hóa của các nguyên tử trong phân tử trung hòa bằng 0. Mn đạt mức +7 cao nhất nên KMnO₄ chỉ có tính oxi hóa mạnh.'
  },
  {
    id: 'drl_10_2', gameId: 'drill', grade: 10, chapterId: 'k10_c4', title: 'Số oxi hóa Cr trong K₂Cr₂O₇',
    topic: 'Số oxi hóa',
    q: 'Số oxi hóa của nguyên tố Cr trong hợp chất K₂Cr₂O₇ là bao nhiêu?',
    options: ['+3', '+5', '+6', '+7'], ans: 2,
    stepByStepHint: [
      'Đặt K = +1, O = -2, Cr = x.',
      'Giải 2(+1) + 2x + 7(-2) = 0 ⇒ 2x = +12 ⇒ x = +6.'
    ],
    coreExplanation: 'Trong môi trường acid, Cr⁺⁶ trong K₂Cr₂O₇ là chất oxi hóa mạnh, dễ bị khử xuống Cr³⁺ (màu xanh lục).'
  },
  {
    id: 'drl_10_3', gameId: 'drill', grade: 10, chapterId: 'k10_c4', title: 'Bẫy số oxi hóa trong NH₄NO₃',
    topic: 'Số oxi hóa (Hay nhầm!)',
    q: 'Số oxi hóa của hai nguyên tử N trong muối NH₄NO₃ lần lượt là bao nhiêu?',
    options: ['-3 và +5', '+1 và +1', '-3 và +3', '+3 và +5'], ans: 0,
    stepByStepHint: [
      'Tách muối thành 2 ion riêng biệt: NH₄⁺ và NO₃⁻.',
      'Trong NH₄⁺: x + 4(+1) = +1 ⇒ x = -3; trong NO₃⁻: y + 3(-2) = -1 ⇒ y = +5.'
    ],
    coreExplanation: 'Hai nguyên tử N nằm ở hai ion có môi trường liên kết khác hẳn nhau (N–H vs N–O) nên phải tính riêng từng ion, không lấy giá trị trung bình +1.'
  },
  {
    id: 'drl_10_4', gameId: 'drill', grade: 10, chapterId: 'k10_c7', title: 'Cl₂ + NaOH (Tự oxi hóa – khử)',
    topic: 'Halogen & Oxi hóa – khử',
    q: 'Trong phản ứng Cl₂ + 2NaOH → NaCl + NaClO + H₂O, khí Cl₂ đóng vai trò gì?',
    options: ['Chỉ là chất oxi hóa', 'Chỉ là chất khử', 'Vừa là chất oxi hóa, vừa là chất khử', 'Chất tạo môi trường'], ans: 2,
    stepByStepHint: [
      'Xác định số oxi hóa Cl trước (0) và sau (-1 trong NaCl, +1 trong NaClO).',
      'Số oxi hóa vừa tăng vừa giảm ⇒ Cl₂ vừa là chất khử vừa là chất oxi hóa.'
    ],
    coreExplanation: 'Đơn chất Cl₂ có số oxi hóa trung gian (0), trong môi trường kiềm bị phân li tạo nước Javel (NaCl + NaClO) có tính tẩy màu sát khuẩn.'
  },
  {
    id: 'drl_10_5', gameId: 'drill', grade: 10, chapterId: 'k10_c1', title: 'Nguyên tử khối trung bình của Cl',
    topic: 'Ch. 1: Đồng vị',
    q: 'Chlorine có hai đồng vị bền: ³⁵₁₇Cl (chiếm 75%) và ³⁷₁₇Cl (chiếm 25%). Nguyên tử khối trung bình của Cl là:',
    options: ['35,5', '36,0', '35,25', '36,5'], ans: 0,
    stepByStepHint: [
      'Áp dụng công thức Ā = (35×75 + 37×25) / 100.',
      'Tính nhanh: 35 + 2×0,25 = 35,5.'
    ],
    coreExplanation: 'Nguyên tử khối trung bình là trung bình cộng có trọng số theo phần trăm số nguyên tử của các đồng vị bền trong tự nhiên.'
  },
  {
    id: 'drl_10_6', gameId: 'drill', grade: 10, chapterId: 'k10_c1', title: 'Cấu hình electron của ion Fe²⁺',
    topic: 'Ch. 1: Cấu hình e ion',
    q: 'Fe có Z = 26 ([Ar] 3d⁶ 4s²). Cấu hình electron của ion Fe²⁺ là gì?',
    options: ['[Ar] 3d⁶', '[Ar] 3d⁴ 4s²', '[Ar] 3d⁵ 4s¹', '[Ar] 3d⁵'], ans: 0,
    stepByStepHint: [
      'Khi tạo cation, nguyên tử luôn nhường electron từ lớp ngoài cùng (n lớn nhất) trước.',
      'Fe nhường 2e ở phân lớp 4s² trước → Fe²⁺ còn [Ar] 3d⁶.'
    ],
    coreExplanation: 'Lớp ngoài cùng của Fe là lớp 4 (4s²) nằm xa hạt nhân hơn lớp 3d nên khi bị oxi hóa, electron ở 4s tách ra trước tiên.'
  },
  {
    id: 'drl_10_7', gameId: 'drill', grade: 10, chapterId: 'k10_c2', title: 'Xác định vị trí nguyên tố trong BTH',
    topic: 'Ch. 2: Bảng tuần hoàn',
    q: 'Nguyên tố X có cấu hình electron 1s² 2s² 2p⁶ 3s² 3p⁴ (Z = 16). Vị trí của X trong bảng tuần hoàn là:',
    options: ['Chu kì 3, nhóm VIA', 'Chu kì 3, nhóm IVA', 'Chu kì 4, nhóm VIA', 'Chu kì 3, nhóm VIB'], ans: 0,
    stepByStepHint: [
      'Số lớp electron = 3 ⇒ Chu kì 3.',
      'Nguyên tố họ p có 2 + 4 = 6e lớp ngoài cùng ⇒ Nhóm VIA.'
    ],
    coreExplanation: 'Với nguyên tố nhóm A (họ s, p), số thứ tự chu kì bằng số lớp electron và số thứ tự nhóm A bằng đúng số electron lớp ngoài cùng.'
  },
  {
    id: 'drl_10_8', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b10', title: 'Phân loại liên kết theo hiệu độ âm điện',
    topic: 'Ch. 3: Liên kết hóa học',
    q: 'Cho độ âm điện: Na = 0,93; H = 2,20; Cl = 3,16. Hợp chất nào sau đây có liên kết ION?',
    options: ['NaCl (Δχ = 2,23 ≥ 1,7)', 'HCl (Δχ = 0,96)', 'Cl₂ (Δχ = 0)', 'H₂ (Δχ = 0)'], ans: 0,
    stepByStepHint: [
      'Tính hiệu độ âm điện Δχ = |χ_A - χ_B|.',
      'Quy ước KNTT: Δχ ≥ 1,7 là liên kết ion; 0,4 ≤ Δχ < 1,7 là CHT có cực; < 0,4 là CHT không cực.'
    ],
    coreExplanation: 'Chênh lệch độ âm điện quá lớn (Δχ = 2,23) khiến Na nhường hẳn 1e cho Cl tạo ion Na⁺ và Cl⁻ hút nhau bằng lực tĩnh điện mạnh.'
  },
  {
    id: 'drl_10_9', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b11', title: 'Ảnh hưởng của liên kết Hydrogen',
    topic: 'Ch. 3: Liên kết Hydrogen',
    q: 'Vì sao H₂O (M = 18) có nhiệt độ sôi (100 °C) cao hơn hẳn so với H₂S (M = 34, sôi ở -60 °C)?',
    options: ['Do giữa các phân tử H₂O tạo được liên kết hydrogen bền vững', 'Do H₂O có khối lượng phân tử lớn hơn H₂S', 'Do H₂O có liên kết ion', 'Do tương tác van der Waals của H₂O mạnh hơn H₂S'], ans: 0,
    stepByStepHint: [
      'Nguyên tử O có độ âm điện rất lớn và kích thước nhỏ nên H trong O–H tích điện dương lớn.',
      'Điều này tạo mạng lưới liên kết hydrogen liên phân tử (…O–H…O–H…) cần nhiều nhiệt để phá vỡ.'
    ],
    coreExplanation: 'Liên kết hydrogen hình thành giữa H linh động (gắn với F, O, N) và cặp e tự do của F, O, N phân tử khác làm tăng mạnh nhiệt độ sôi và độ tan trong nước.'
  },
  {
    id: 'drl_10_10', gameId: 'drill', grade: 10, chapterId: 'k10_c4', title: 'Bẫy số oxi hóa của O trong H₂O₂',
    topic: 'Ch. 4: Số oxi hóa',
    q: 'Số oxi hóa của nguyên tố oxygen trong hydrogen peroxide (H₂O₂) là bao nhiêu?',
    options: ['-1', '-2', '0', '+2'], ans: 0,
    stepByStepHint: [
      'H₂O₂ là hợp chất peroxide (cấu tạo H–O–O–H) — trường hợp ngoại lệ của O.',
      'Đặt H = +1, O = x ⇒ 2(+1) + 2x = 0 ⇒ x = -1.'
    ],
    coreExplanation: 'Do có liên kết O–O không phân cực giữa 2 nguyên tử O nên số oxi hóa của O trong H₂O₂ là -1 (trung gian giữa -2 và 0), khiến H₂O₂ vừa có tính oxi hóa vừa có tính khử.'
  },
  {
    id: 'drl_10_11', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Dấu ΔᵣH°₂₉₈: Phản ứng tỏa nhiệt / thu nhiệt',
    topic: 'Ch. 5: Năng lượng hóa học',
    q: 'Phản ứng đốt cháy cồn có ΔᵣH°₂₉₈ = -1367 kJ. Phát biểu nào sau đây ĐÚNG?',
    options: ['Phản ứng tỏa nhiệt, năng lượng chất đầu cao hơn sản phẩm', 'Phản ứng thu nhiệt, năng lượng chất đầu cao hơn sản phẩm', 'Phản ứng tỏa nhiệt, năng lượng sản phẩm cao hơn chất đầu', 'Phản ứng không trao đổi nhiệt'], ans: 0,
    stepByStepHint: [
      'ΔᵣH°₂₉₈ < 0 ⇒ Phản ứng tỏa nhiệt (giải phóng nhiệt ra môi trường).',
      'Vì ΔᵣH = H(sản phẩm) - H(chất đầu) < 0 ⇒ H(chất đầu) > H(sản phẩm).'
    ],
    coreExplanation: 'Trong phản ứng tỏa nhiệt (ΔᵣH°₂₉₈ < 0), hệ chuyển từ trạng thái năng lượng cao xuống trạng thái bền vững hơn có năng lượng thấp hơn và tỏa phần chênh lệch ra môi trường.'
  },
  {
    id: 'drl_10_12', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Enthalpy tạo thành chuẩn của đơn chất bền',
    topic: 'Ch. 5: Năng lượng hóa học',
    q: 'Giá trị enthalpy tạo thành chuẩn (ΔfH°₂₉₈) của đơn chất ở trạng thái bền nhất như O₂(g), N₂(g), C(graphite) bằng bao nhiêu?',
    options: ['0 kJ/mol', '-100 kJ/mol', '+100 kJ/mol', 'Bằng năng lượng liên kết E_b'], ans: 0,
    stepByStepHint: [
      'Nhớ quy ước chuẩn nhiệt động lực học quốc tế trong SGK Hóa 10 KNTT.',
      'ΔfH°₂₉₈ của mọi đơn chất ở dạng bền nhất tại 298 K, 1 bar đều quy ước bằng 0.'
    ],
    coreExplanation: 'Enthalpy tạo thành chuẩn đo nhiệt phản ứng tạo 1 mol chất từ các đơn chất bền nhất; do đó với chính đơn chất bền thì không có biến đổi nên ΔfH°₂₉₈ = 0.'
  },
  {
    id: 'drl_10_13', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo ΔfH°: Nung đá vôi',
    topic: 'Ch. 5: Tính ΔᵣH° theo ΔfH°',
    q: 'Cho ΔfH°₂₉₈ (kJ/mol): CaCO₃(s) = -1207; CaO(s) = -635; CO₂(g) = -393,5. Tính ΔᵣH°₂₉₈ của phản ứng CaCO₃(s) → CaO(s) + CO₂(g):',
    options: ['+178,5 kJ (thu nhiệt)', '-178,5 kJ (tỏa nhiệt)', '+2235,5 kJ (thu nhiệt)', '-2235,5 kJ (tỏa nhiệt)'], ans: 0,
    stepByStepHint: [
      'Công thức: ΔᵣH° = ΣΔfH°(sản phẩm) - ΣΔfH°(chất đầu).',
      'Thay số: [(-635) + (-393,5)] - (-1207) = -1028,5 + 1207 = +178,5 kJ.'
    ],
    coreExplanation: 'Luôn lấy TỔNG sản phẩm TRỪ chất đầu khi tính theo nhiệt tạo thành ΔfH°. Kết quả dương (+178,5 kJ) chứng tỏ nung đá vôi cần cung cấp nhiệt liên tục.'
  },
  {
    id: 'drl_10_14', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo ΔfH°: Đốt cháy CH₄',
    topic: 'Ch. 5: Tính ΔᵣH° theo ΔfH°',
    q: 'Cho ΔfH°₂₉₈ (kJ/mol): CH₄(g) = -74,6; CO₂(g) = -393,5; H₂O(l) = -285,8. Tính ΔᵣH°₂₉₈ của phản ứng CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l):',
    options: ['-890,5 kJ', '+890,5 kJ', '-604,7 kJ', '-965,1 kJ'], ans: 0,
    stepByStepHint: [
      'Nhớ ΔfH°₂₉₈ của O₂(g) = 0 và phải nhân hệ số 2 cho H₂O(l).',
      'ΔᵣH° = [-393,5 + 2×(-285,8)] - (-74,6) = -965,1 + 74,6 = -890,5 kJ.'
    ],
    coreExplanation: 'Đốt cháy 1 mol khí methane tỏa ra 890,5 kJ nhiệt lượng nên CH₄ là nhiên liệu sạch có năng suất tỏa nhiệt cao.'
  },
  {
    id: 'drl_10_15', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo E_b: H₂ + Cl₂ → 2HCl',
    topic: 'Ch. 5: Tính ΔᵣH° theo E_b',
    q: 'Cho năng lượng liên kết E_b (kJ/mol): H–H = 436; Cl–Cl = 243; H–Cl = 432. Tính ΔᵣH°₂₉₈ của phản ứng H₂(g) + Cl₂(g) → 2HCl(g):',
    options: ['-185 kJ', '+185 kJ', '+247 kJ', '-247 kJ'], ans: 0,
    stepByStepHint: [
      'Công thức theo năng lượng liên kết: ΔᵣH° = ΣE_b(chất đầu) - ΣE_b(sản phẩm).',
      'Thay số: (436 + 243) - 2×432 = 679 - 864 = -185 kJ.'
    ],
    coreExplanation: 'Ngược chiều với ΔfH°, khi tính theo E_b phải lấy TỔNG năng lượng phá vỡ (chất đầu) TRỪ năng lượng tỏa ra khi hình thành liên kết mới (sản phẩm).'
  },
  {
    id: 'drl_10_16', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo E_b: Tổng hợp NH₃',
    topic: 'Ch. 5: Tính ΔᵣH° theo E_b',
    q: 'Cho E_b (kJ/mol): N≡N = 945; H–H = 436; N–H = 391. Tính ΔᵣH°₂₉₈ của phản ứng N₂(g) + 3H₂(g) → 2NH₃(g):',
    options: ['-93 kJ', '+93 kJ', '-1080 kJ', '+990 kJ'], ans: 0,
    stepByStepHint: [
      'Chất đầu gồm 1 liên kết N≡N và 3 liên kết H–H: 945 + 3×436 = 2253 kJ.',
      '2 phân tử NH₃ chứa 2×3 = 6 liên kết N–H: 6×391 = 2346 kJ ⇒ ΔᵣH° = 2253 - 2346 = -93 kJ.'
    ],
    coreExplanation: 'Cẩn thận đếm đúng tổng số liên kết trong mỗi phân tử (1 phân tử NH₃ có 3 liên kết N–H nên 2 NH₃ có 6 liên kết N–H).'
  },
  {
    id: 'drl_10_17', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo E_b: 2H₂ + O₂ → 2H₂O(g)',
    topic: 'Ch. 5: Tính ΔᵣH° theo E_b',
    q: 'Cho E_b (kJ/mol): H–H = 436; O=O = 498; O–H = 464. Tính ΔᵣH°₂₉₈ của phản ứng 2H₂(g) + O₂(g) → 2H₂O(g):',
    options: ['-486 kJ', '+486 kJ', '-243 kJ', '+6 kJ'], ans: 0,
    stepByStepHint: [
      'Tổng E_b(chất đầu) = 2×436 + 498 = 1370 kJ.',
      '2 H₂O có 4 liên kết O–H ⇒ ΣE_b(sản phẩm) = 4×464 = 1856 kJ ⇒ ΔᵣH° = 1370 - 1856 = -486 kJ.'
    ],
    coreExplanation: 'Liên kết O–H trong H₂O rất bền khiến phản ứng tạo nước tỏa nhiệt cực lớn (-486 kJ), được dùng làm nhiên liệu tên lửa.'
  },
  {
    id: 'drl_10_18', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Đúng/Sai: Biến thiên Enthalpy',
    topic: 'Đúng / Sai — Năng lượng hóa học',
    q: 'Nhận định: "Nếu phản ứng thuận có ΔᵣH°₂₉₈ = -92 kJ thì phản ứng nghịch có ΔᵣH°₂₉₈ = +92 kJ; và phản ứng tỏa nhiệt thường xảy ra thuận lợi hơn thu nhiệt."',
    options: ['Đúng', 'Sai — Phản ứng nghịch cũng có ΔᵣH°₂₉₈ = -92 kJ', 'Sai — Phản ứng thu nhiệt luôn tự xảy ra ở nhiệt độ thường', 'Sai — Đảo chiều phản ứng làm ΔᵣH° bằng 0'], ans: 0,
    stepByStepHint: [
      'Đảo chiều phương trình nhiệt hóa học thì đổi dấu ΔᵣH°₂₉₈.',
      'Hệ có xu hướng tự diễn biến về trạng thái năng lượng thấp hơn (tỏa nhiệt).'
    ],
    coreExplanation: 'Enthalpy là hàm trạng thái nên đảo chiều phản ứng chỉ đảo dấu giá trị ΔᵣH°; phản ứng tỏa nhiệt giải phóng năng lượng nên thường thuận lợi về mặt năng lượng.'
  },
  {
    id: 'drl_10_19', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Định luật tác dụng khối lượng',
    topic: 'Ch. 6: Tốc độ phản ứng',
    q: 'Xét phản ứng đơn giản: 2NO(g) + O₂(g) → 2NO₂(g) có biểu thức tốc độ v = k·C(NO)²·C(O₂). Nếu tăng nồng độ NO lên 2 lần và giữ nguyên O₂ thì tốc độ phản ứng tăng bao nhiêu lần?',
    options: ['4 lần', '2 lần', '8 lần', 'Không đổi'], ans: 0,
    stepByStepHint: [
      'Thay C\'(NO) = 2·C(NO) vào biểu thức v = k·C(NO)²·C(O₂).',
      'v\' / v = 2² × 1 = 4 lần.'
    ],
    coreExplanation: 'Theo định luật tác dụng khối lượng cho phản ứng sơ cấp, tốc độ tỉ lệ thuận với tích nồng độ các chất tham gia với số mũ bằng hệ số tỉ lượng.'
  },
  {
    id: 'drl_10_20', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Quy tắc Van\'t Hoff (γ = 2, ΔT = 30 °C)',
    topic: 'Ch. 6: Hệ số Van\'t Hoff γ',
    q: 'Một phản ứng có hệ số nhiệt độ Van\'t Hoff γ = 2. Khi tăng nhiệt độ từ 20 °C lên 50 °C, tốc độ phản ứng tăng lên bao nhiêu lần?',
    options: ['8 lần', '6 lần', '4 lần', '16 lần'], ans: 0,
    stepByStepHint: [
      'Áp dụng công thức Van\'t Hoff: v₂ / v₁ = γ^((T₂ - T₁) / 10).',
      'Thay số: v₂ / v₁ = 2^((50 - 20)/10) = 2³ = 8 lần.'
    ],
    coreExplanation: 'Tăng nhiệt độ làm tăng động năng phân tử và số va chạm hiệu quả; với γ = 2, cứ tăng thêm 10 °C tốc độ phản ứng tăng gấp đôi theo cấp số nhân.'
  },
  {
    id: 'drl_10_21', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Quy tắc Van\'t Hoff (γ = 3, ΔT = 20 °C)',
    topic: 'Ch. 6: Hệ số Van\'t Hoff γ',
    q: 'Một phản ứng có hệ số nhiệt độ Van\'t Hoff γ = 3. Để tốc độ phản ứng tăng lên 9 lần, cần tăng nhiệt độ thêm bao nhiêu độ C?',
    options: ['Tăng thêm 20 °C', 'Tăng thêm 30 °C', 'Tăng thêm 10 °C', 'Tăng thêm 90 °C'], ans: 0,
    stepByStepHint: [
      'Ta có 3ⁿ = 9 = 3² (với n = ΔT / 10).',
      'Suy ra ΔT / 10 = 2 ⇒ ΔT = 20 °C.'
    ],
    coreExplanation: 'Mối quan hệ giữa tốc độ và nhiệt độ theo quy tắc Van\'t Hoff là hàm mũ (γⁿ với n = ΔT / 10), không phải tỉ lệ tuyến tính.'
  },
  {
    id: 'drl_10_22', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Tính tốc độ trung bình của phản ứng',
    topic: 'Ch. 6: Tốc độ trung bình',
    q: 'Cho phản ứng A → 2B. Sau 30 giây, nồng độ chất A giảm từ 0,8 M xuống còn 0,2 M. Tốc độ trung bình của phản ứng theo chất A trong khoảng thời gian này là:',
    options: ['0,02 M/s', '0,06 M/s', '0,20 M/s', '0,01 M/s'], ans: 0,
    stepByStepHint: [
      'Công thức tốc độ trung bình theo chất đầu A: v̄ = -ΔC_A / Δt.',
      'Thay số: v̄ = -(0,2 - 0,8) / 30 = 0,6 / 30 = 0,02 M/s.'
    ],
    coreExplanation: 'Tốc độ trung bình luôn mang giá trị dương, đo độ biến thiên nồng độ chất phản ứng (hoặc sản phẩm) chia cho hệ số tỉ lượng trong một đơn vị thời gian.'
  },
  {
    id: 'drl_10_23', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Các yếu tố ảnh hưởng đến tốc độ phản ứng',
    topic: 'Ch. 6: Tốc độ phản ứng',
    q: 'Khi chẻ nhỏ củi trước khi đốt hoặc đập nhỏ đá vôi trước khi nung, ta đã vận dụng yếu tố nào để làm tăng tốc độ phản ứng?',
    options: ['Tăng diện tích bề mặt tiếp xúc', 'Tăng áp suất', 'Thêm chất xúc tác', 'Giảm nhiệt độ'], ans: 0,
    stepByStepHint: [
      'Phản ứng dị thể giữa chất rắn và khí/lỏng chỉ xảy ra trên bề mặt chất rắn.',
      'Chia nhỏ chất rắn làm tăng tổng diện tích tiếp xúc giữa các chất phản ứng.'
    ],
    coreExplanation: 'Diện tích bề mặt tiếp xúc càng lớn thì số va chạm hiệu quả giữa các hạt chất phản ứng trong một đơn vị thời gian càng nhiều, giúp phản ứng nhanh hơn.'
  },
  {
    id: 'drl_10_24', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Đúng/Sai: Vai trò của chất xúc tác',
    topic: 'Đúng / Sai — Tốc độ phản ứng',
    q: 'Nhận định: "Chất xúc tác làm tăng tốc độ phản ứng bằng cách hạ thấp năng lượng hoạt hóa và KHÔNG bị tiêu hao sau phản ứng." Nhận định này:',
    options: ['Đúng', 'Sai — Chất xúc tác bị tiêu thụ hoàn toàn thành sản phẩm', 'Sai — Chất xúc tác làm tăng năng lượng hoạt hóa', 'Sai — Xúc tác chỉ có tác dụng với chất khí'], ans: 0,
    stepByStepHint: [
      'Nhớ định nghĩa chất xúc tác trong SGK Hóa 10 KNTT.',
      'Xúc tác mở ra con đường phản ứng mới có năng lượng hoạt hóa thấp hơn và được hoàn nguyên sau phản ứng.'
    ],
    coreExplanation: 'Hạ năng lượng hoạt hóa giúp nhiều phân tử đạt đủ năng lượng va chạm hiệu quả hơn ở cùng nhiệt độ, làm tăng mạnh tốc độ phản ứng mà khối lượng xúc tác vẫn bảo toàn.'
  },
  {
    id: 'drl_10_25', gameId: 'drill', grade: 10, chapterId: 'k10_c7', title: 'Tính khử của dãy ion Halide & HF',
    topic: 'Ch. 7: Nhóm VIIA (Halogen)',
    q: 'Thứ tự TĂNG DẦN tính khử của các ion halide (F⁻, Cl⁻, Br⁻, I⁻) là dãy nào sau đây?',
    options: ['F⁻ < Cl⁻ < Br⁻ < I⁻', 'I⁻ < Br⁻ < Cl⁻ < F⁻', 'Cl⁻ < F⁻ < Br⁻ < I⁻', 'F⁻ < Br⁻ < Cl⁻ < I⁻'], ans: 0,
    stepByStepHint: [
      'Đơn chất có tính oxi hóa giảm dần (F₂ > Cl₂ > Br₂ > I₂).',
      'Suy ra tính khử của ion halide tương ứng tăng dần từ F⁻ đến I⁻.'
    ],
    coreExplanation: 'Bán kính ion tăng nhanh từ F⁻ đến I⁻ làm lực hút hạt nhân với electron lớp ngoài cùng giảm mạnh, khiến ion I⁻ rất dễ nhường electron (tính khử mạnh nhất).'
  },
  {
    id: 'drl_10_26', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Ảnh hưởng đồng thời áp suất & nồng độ đến tốc độ v',
    topic: 'Ch. 6: Tốc độ phản ứng',
    q: 'Cho phản ứng đơn giản: 2SO₂(g) + O₂(g) → 2SO₃(g) có biểu thức tốc độ v = k·C(SO₂)²·C(O₂). Nếu nén hỗn hợp khí sao cho thể tích bình phản ứng GIẢM 2 lần (ở nhiệt độ không đổi), tốc độ phản ứng tăng bao nhiêu lần?',
    options: ['8 lần', '4 lần', '2 lần', '6 lần'], ans: 0,
    stepByStepHint: [
      'Khi thể tích bình giảm 2 lần (cùng số mol), nồng độ C = n/V của CẢ SO₂ và O₂ đều tăng 2 lần.',
      'Thay C\' = 2·C vào biểu thức tốc độ: v\' / v = 2² × 2 = 4 × 2 = 8 lần.',
    ],
    coreExplanation: 'Khi tăng áp suất hệ khí bằng cách thu hẹp thể tích, nồng độ tất cả các chất khí cùng tăng theo tỉ lệ nghịch với thể tích, làm tốc độ phản ứng tăng theo tổng bậc phản ứng (2 + 1 = 3).'
  },
  {
    id: 'drl_10_27', gameId: 'drill', grade: 10, chapterId: 'k10_c6', title: 'Định luật tác dụng khối lượng & Hệ số Van\'t Hoff γ',
    topic: 'Ch. 6: Hệ số Van\'t Hoff γ',
    q: 'Một phản ứng hóa học ở 25 °C kết thúc sau 40 phút. Biết hệ số nhiệt độ Van\'t Hoff γ = 2. Nếu thực hiện phản ứng đó ở 45 °C thì thời gian để phản ứng kết thúc là bao nhiêu phút?',
    options: ['10 phút', '20 phút', '5 phút', '160 phút'], ans: 0,
    stepByStepHint: [
      'Tăng nhiệt độ từ 25 °C lên 45 °C (ΔT = 20 °C) làm tốc độ phản ứng tăng: v₂ / v₁ = 2² = 4 lần.',
      'Tốc độ tăng 4 lần ⇒ thời gian kết thúc giảm 4 lần: t₂ = 40 / 4 = 10 phút.',
    ],
    coreExplanation: 'Thời gian phản ứng tỉ lệ NGHỊCH với tốc độ phản ứng (v càng nhanh thì thời gian phản ứng càng ngắn): t₂ = t₁ / γⁿ (với n = (T₂ − T₁) / 10).'
  },
  {
    id: 'drl_10_28', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b10', difficulty: 4,
    title: 'Ngoại lệ hiệu độ âm điện: AlCl₃ và HF',
    topic: 'Ch. 3: Bẫy Liên kết hóa học',
    q: 'Cho độ âm điện: Al (1,61), Cl (3,16), H (2,20), F (3,98). Nhận xét nào sau đây ĐÚNG về bản chất liên kết của AlCl₃ và HF?',
    options: [
      'Cả AlCl₃ (Δχ = 1,55 < 1,7) và HF (dù Δχ = 1,78 > 1,7) đều mang bản chất LIÊN KẾT CỘNG HÓA TRỊ phân cực',
      'HF có Δχ = 1,78 ≥ 1,7 nên HF là hợp chất ion rắn ở điều kiện thường',
      'AlCl₃ có liên kết ion thuần túy như NaCl',
      'Mọi hợp chất hai nguyên tố có phi kim với kim loại đều là liên kết ion 100%',
    ],
    ans: 0,
    misconception: 'Quy tắc Δχ = 1,7 chỉ mang tính kinh nghiệm tương đối! HF (chỉ gồm phi kim H–F, chất khí/lỏng) và AlCl₃ (Al³⁺ nhỏ hút mây e của Cl⁻, Δχ = 1,55, dễ thăng hoa ở 180 °C) đều là cộng hóa trị phân cực.',
    stepByStepHint: [
      'Với AlCl₃: Δχ = 3,16 − 1,61 = 1,55 < 1,7 ⇒ liên kết cộng hóa trị có cực.',
      'Với HF: cấu tạo bởi hai phi kim H và F, thực nghiệm chứng minh là phân tử cộng hóa trị phân cực mạnh.',
    ],
    coreExplanation: 'Không áp dụng máy móc mốc Δχ = 1,7 mà bỏ qua bản chất kim loại/phi kim và nhiệt độ nóng chảy – bay hơi thực nghiệm (NaCl nóng chảy 801 °C, còn AlCl₃ thăng hoa ngay 180 °C).',
  },
  {
    id: 'drl_10_29', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b11', difficulty: 3,
    title: 'Điều kiện tạo Liên kết Hydrogen vs Tương tác van der Waals',
    topic: 'Ch. 3: Hydrogen & van der Waals',
    q: 'Dãy phân tử nào sau đây TẤT CẢ đều có khả năng tạo LIÊN KẾT HYDROGEN giữa các phân tử cùng loại với nhau?',
    options: [
      'HF, H₂O, NH₃, CH₃OH',
      'HCl, H₂S, PH₃, CH₄',
      'CH₃COCH₃ (acetone), (C₂H₅)₂O, HCl',
      'H₂O, HF, HBr, CO₂',
    ],
    ans: 0,
    misconception: 'Đừng nhầm HCl, H₂S hay CH₃OCH₃ có liên kết Hydrogen với nhau! Phải có nguyên tử H gắn TRỰC TIẾP vào nguyên tử F, O hoặc N có cặp e tự do.',
    stepByStepHint: [
      'Kiểm tra xem trong phân tử có liên kết H–F, H–O hoặc H–N hay không.',
      'Acetone/ether chỉ có O nhưng không có H gắn trên O nên không tự tạo LK H giữa các phân tử cùng loại.',
    ],
    coreExplanation: 'Liên kết hydrogen liên phân tử đòi hỏi H linh động (đã gắn với F, O, N) hút cặp e tự do của F, O, N phân tử khác; còn HCl, H₂S, CH₄ chỉ tương tác với nhau bằng lực van der Waals.',
  },
  {
    id: 'drl_10_30', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c4', difficulty: 3,
    title: 'Ngoại lệ số oxi hóa: Hydride kim loại (NaH) và OF₂',
    topic: 'Ch. 4: Số oxi hóa ngoại lệ',
    q: 'Số oxi hóa của nguyên tố H trong CaH₂ (calcium hydride) và của nguyên tố O trong OF₂ lần lượt là bao nhiêu?',
    options: ['-1 và +2', '+1 và -2', '+1 và +2', '-1 và -2'],
    ans: 0,
    misconception: 'Cảnh giác thói quen luôn đặt H = +1 và O = -2! Trong hydride kim loại (NaH, CaH₂), kim loại đứng trước nên H mang -1; còn trong OF₂, F có độ âm điện lớn nhất (3,98 → luôn -1) nên O mang +2.',
    stepByStepHint: [
      'Trong CaH₂: Ca nhóm IIA luôn là +2 ⇒ (+2) + 2x = 0 ⇒ x = -1.',
      'Trong OF₂: F luôn có số oxi hóa -1 trong mọi hợp chất ⇒ y + 2(-1) = 0 ⇒ y = +2.',
    ],
    coreExplanation: 'Quy tắc gốc xác định số oxi hóa ưu tiên kim loại kiềm (+1), kiềm thổ (+2) và Fluorine (-1) trước khi gán H = +1, O = -2.',
  },
  {
    id: 'drl_10_31', gameId: 'drill', grade: 10, chapterId: 'k10_c4', difficulty: 3,
    title: 'Phân biệt "Chất khử" với "Quá trình khử" (Khử cho – O nhận)',
    topic: 'Ch. 4: Oxi hóa – Khử',
    q: 'Trong phản ứng Fe + CuSO₄ → FeSO₄ + Cu, phát biểu nào sau đây DIỄN ĐẠT ĐÚNG?',
    options: [
      'Fe là CHẤT KHỬ, xảy ra QUÁ TRÌNH OXI HÓA Fe thành Fe²⁺',
      'Fe là chất khử, xảy ra quá trình khử Fe thành Fe²⁺',
      'Cu²⁺ là chất oxi hóa, xảy ra quá trình oxi hóa Cu²⁺ thành Cu',
      'Fe là chất bị khử, Cu²⁺ là chất bị oxi hóa',
    ],
    ans: 0,
    misconception: 'Bẫy ngôn từ kinh điển: "Chất khử" thực hiện "Quá trình OXI HÓA" (bị oxi hóa); "Chất oxi hóa" thực hiện "Quá trình KHỬ" (bị khử) — luôn ngược tên giữa CHẤT và QUÁ TRÌNH!',
    stepByStepHint: [
      'Fe⁰ → Fe⁺² + 2e (nhường e, số oxi hóa tăng): Fe là CHẤT KHỬ (hay chất bị oxi hóa) → QUÁ TRÌNH OXI HÓA.',
      'Cu⁺² + 2e → Cu⁰ (nhận e, số oxi hóa giảm): Cu²⁺ là CHẤT OXI HÓA (chất bị khử) → QUÁ TRÌNH KHỬ.',
    ],
    coreExplanation: 'Ghi nhớ cặp đối xứng: Chất khử ⟷ bị oxi hóa ⟷ Quá trình oxi hóa; Chất oxi hóa ⟷ bị khử ⟷ Quá trình khử.',
  },
  {
    id: 'drl_10_32', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c7', difficulty: 4,
    title: 'Chiều ngược giữa Tính oxi hóa Halogen (F₂→I₂) và Lực acid HX',
    topic: 'Ch. 7: Bẫy nhóm VIIA (Halogen)',
    q: 'Nhận định nào ĐÚNG khi so sánh dãy đơn chất Halogen (F₂ → I₂) và dung dịch Hydrogen halide (HF → HI)?',
    options: [
      'Tính oxi hóa giảm dần (F₂ > Cl₂ > Br₂ > I₂), nhưng tính ACID của dung dịch HX lại TĂNG dần (HF yếu < HCl < HBr < HI); F₂ bốc cháy phản ứng mãnh liệt với H₂O',
      'Vì F₂ mạnh nhất nên dung dịch HF là acid mạnh nhất dãy HX',
      'Cả F₂ và I₂ đều đẩy được Cl⁻ ra khỏi dung dịch NaCl',
      'HF ăn mòn thủy tinh vì HF có lực acid mạnh nhất',
    ],
    ans: 0,
    misconception: 'Đừng suy luận sai kiểu "F mạnh nhất nên HF mạnh nhất"! Liên kết H–F quá bền (năng lượng liên kết lớn) nên HF rất khó phân li H⁺ (là acid YẾU), trái ngược hẳn chiều F₂ oxi hóa mãnh liệt nhất.',
    stepByStepHint: [
      'Trong nhóm VIIA từ trên xuống dưới: độ dài liên kết H–X tăng ⇒ H–X dễ đứt gãy tách H⁺ ⇒ tính acid tăng: HF < HCl < HBr < HI.',
      'F₂ oxi hóa ngay H₂O giải phóng O₂ (2F₂ + 2H₂O → 4HF + O₂) nên F₂ không đẩy Cl₂ trong dung dịch nước.',
    ],
    coreExplanation: 'Tính acid của dãy hydrohalic acid (HF yếu → HI rất mạnh) ngược chiều với tính oxi hóa của đơn chất (F₂ → I₂), phụ thuộc vào độ bền liên kết H–X.',
  },
  {
    id: 'drl_10_33', gameId: 'drill', grade: 10, chapterId: 'k10_c1', difficulty: 2,
    title: 'Phân biệt Số khối đồng vị (A) và Nguyên tử khối trung bình (Ā)',
    topic: 'Ch. 1: Đồng vị & Nguyên tử khối',
    q: 'Trong tự nhiên, nguyên tố Cu gồm hai đồng vị ⁶³Cu và ⁶⁵Cu, có nguyên tử khối trung bình Ā = 63,54. Phát biểu nào ĐÚNG?',
    options: [
      'Đồng vị ⁶³Cu chiếm phần trăm số nguyên tử lớn hơn (khoảng 73%); không có nguyên tử Cu riêng lẻ nào có khối lượng đúng bằng 63,54 u',
      'Mỗi nguyên tử đồng trong tự nhiên đều nặng chính xác 63,54 u',
      'Số neutron trong hạt nhân của ⁶³Cu và ⁶⁵Cu bằng nhau',
      'Hai đồng vị trên có số hiệu nguyên tử Z khác nhau nên tính chất hóa học khác hẳn nhau',
    ],
    ans: 0,
    misconception: 'Nguyên tử khối trung bình Ā = 63,54 là giá trị thống kê trọng số của hỗn hợp nhiều đồng vị, nằm lệch về phía đồng vị chiếm tỉ lệ lớn hơn (⁶³Cu).',
    stepByStepHint: [
      'Các đồng vị có CÙNG số proton Z (cùng tính chất hóa học) nhưng KHÁC số neutron N.',
      '63,54 gần 63 hơn 65 ⇒ % số nguyên tử ⁶³₂₉Cu = (65 − 63,54)/(65 − 63) × 100% = 73%.',
    ],
    coreExplanation: 'Số khối A = Z + N luôn là số nguyên cho từng nguyên tử đồng vị cụ thể; còn số lẻ trong bảng tuần hoàn là nguyên tử khối trung bình.',
  },
  {
    id: 'drl_10_34', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b8', difficulty: 3,
    title: 'Các phân tử ngoại lệ Quy tắc Octet (thiếu e, mở rộng e, lẻ e)',
    topic: 'Ch. 3: Quy tắc Octet',
    q: 'Phân tử nào sau đây ở trạng thái khí/bình thường KHÔNG phải là ngoại lệ của quy tắc Octet (tức nguyên tử trung tâm đạt đúng 8e)?',
    options: [
      'CH₄ (Carbon đạt đúng 8e xung quanh)',
      'BF₃ và BeH₂ (thiếu octet: B có 6e, Be có 4e)',
      'PCl₅ và SF₆ (mở rộng octet: P có 10e, S có 12e)',
      'NO và NO₂ (phân tử có số electron lẻ: N có 7e)',
    ],
    ans: 0,
    misconception: 'Không phải phân tử nào cũng đạt 8e! Nhóm ngoại lệ gồm: thiếu octet (BeH₂, BH₃, BF₃, AlCl₃), mở rộng octet ở chu kỳ ≥ 3 (PCl₅, SF₆) và phân tử lẻ e (NO, NO₂).',
    stepByStepHint: [
      'Trong CH₄: C góp 4e với 4 nguyên tử H đạt đúng 8e octet.',
      'BeH₂ (4e), BF₃/BH₃/AlCl₃ (6e) chưa đủ 8e; PCl₅ (10e), SF₆ (12e) vượt quá 8e; NO/NO₂ có tổng e lẻ.',
    ],
    coreExplanation: 'Quy tắc Octet đặc biệt chính xác với các nguyên tố phi kim chu kỳ 2 (C, N, O, F), còn với nguyên tử chu kỳ ≥ 3 (P, S) có phân lớp 3d trống nên mở rộng được > 8e.',
  },
  {
    id: 'drl_10_35', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b8', difficulty: 4,
    title: 'Đếm số nguyên tử đạt cấu hình khí hiếm Neon (Ne)',
    topic: 'Ch. 3: Quy tắc Octet',
    q: 'Cho các phân tử/hợp chất sau: Cl₂, H₂O, NaF, CH₄. Có bao nhiêu nguyên tử trong các chất trên đã đạt được cấu hình electron bền vững của khí hiếm Neon (1s² 2s² 2p⁶)?',
    options: [
      '4 nguyên tử (O trong H₂O; Na⁺ và F⁻ trong NaF; C trong CH₄)',
      '6 nguyên tử (tính cả 2 nguyên tử H trong H₂O)',
      '2 nguyên tử (chỉ Na⁺ và F⁻ trong NaF)',
      '5 nguyên tử (gồm cả Cl trong Cl₂)',
    ],
    ans: 0,
    misconception: 'Cảnh giác bẫy kép: H chỉ đạt cấu hình Helium (1s², 2e), còn Cl (chu kỳ 3) đạt cấu hình Argon ([Ar] 3s²3p⁶, 18e) — chỉ các nguyên tử gốc chu kỳ 2 (C, O, F) và cation mất lớp 3 (Na⁺) mới đạt Ne (10e)!',
    stepByStepHint: [
      'Cl₂: mỗi Cl có 18e ([Ar]) ⇒ không phải Ne.',
      'H₂O: 2 H đạt He (2e), 1 O đạt Ne (10e). NaF: Na⁺ (11−1=10e = Ne) và F⁻ (9+1=10e = Ne). CH₄: C đạt Ne (10e), 4 H đạt He.',
    ],
    coreExplanation: 'Xét từng nguyên tử thỏa mãn cấu hình 1s² 2s² 2p⁶ của Ne: 1 O (H₂O) + 1 Na⁺ (NaF) + 1 F⁻ (NaF) + 1 C (CH₄) = 4 nguyên tử.',
  },
  {
    id: 'drl_10_36', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b9', difficulty: 2,
    title: 'Cấu trúc mạng tinh thể lập phương tâm diện NaCl',
    topic: 'Ch. 3: Liên kết Ion & Tinh thể ion',
    q: 'Trong mạng tinh thể lập phương của muối ăn rắn NaCl, số lượng ion Cl⁻ gần nhất bao quanh mỗi ion Na⁺ (số phối trí) là bao nhiêu?',
    options: ['6 ion Cl⁻ (và mỗi Cl⁻ cũng được bao quanh bởi 6 ion Na⁺)', '1 ion Cl⁻ duy nhất', '4 ion Cl⁻ theo hình tứ diện', '2 ion Cl⁻ thẳng hàng'],
    ans: 0,
    misconception: 'Trong tinh thể rắn NaCl, KHÔNG tồn tại các phân tử NaCl tách rời từng đôi một mà là mạng tinh thể vô tận gồm các ion sắp xếp xen kẽ với tỉ lệ tối giản Na⁺ : Cl⁻ = 1 : 1.',
    stepByStepHint: [
      'Mỗi cation Na⁺ hút các anion Cl⁻ theo 6 hướng trong không gian 3 chiều (trên, dưới, trái, phải, trước, sau).',
      'Tương tự, xung quanh mỗi ion Cl⁻ cũng có 6 ion Na⁺ bao bọc đối xứng.',
    ],
    coreExplanation: 'Nhờ cấu trúc mạng lập phương gồm hàng tỉ ion trái dấu hút nhau mạnh theo mọi hướng (số phối trí 6 : 6), hợp chất ion bền vững, cứng và có nhiệt độ nóng chảy cao (801 °C).',
  },
  {
    id: 'drl_10_37', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b9', difficulty: 3,
    title: 'Vì sao tinh thể Ion CỨNG nhưng lại GIÒN (dễ vỡ)?',
    topic: 'Ch. 3: Liên kết Ion & Tinh thể ion',
    q: 'Vì sao tinh thể hợp chất ion (như NaCl rắn) rất cứng và khó nóng chảy, nhưng khi dùng búa gõ mạnh lại BỊ VỠ VỤN (giòn) chứ không dát mỏng được như kim loại?',
    options: [
      'Khi bị tác dụng lực cơ học mạnh, các lớp ion trượt lệch vị trí khiến các ion CÙNG DẤU tiến lại đối diện nhau và ĐẨY tĩnh điện làm nứt vỡ tinh thể',
      'Vì lực hút tĩnh điện giữa các ion rất yếu ở điều kiện thường',
      'Vì các phân tử NaCl bay hơi thành khí ngay khi va chạm nhẹ',
      'Vì electron tự do chạy hết ra bề mặt làm tinh thể mất liên kết',
    ],
    ans: 0,
    misconception: 'Đừng nhầm tinh thể ion mềm hay dễ uốn như kim loại! Khi bị trượt mạng: dương gặp dương, âm gặp âm sẽ đẩy nhau tức thì làm gãy tách tinh thể.',
    stepByStepHint: [
      'Trạng thái bình thường: mạng xếp xen kẽ + − + − tạo lực hút cực lớn (cứng, khó bay hơi).',
      'Khi búa đập làm lệch đi đúng 1 khoảng cách ion: hàng ion + trượt sang đối diện +, hàng − đối diện − → lực đẩy tĩnh điện xé nứt khối tinh thể.',
    ],
    coreExplanation: 'Tính giòn của tinh thể ion xuất phát từ bản chất định vị theo dấu điện tích: chỉ cần trượt lớp mạng là xuất hiện lực đẩy mạnh giữa các ion cùng dấu.',
  },
  {
    id: 'drl_10_38', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b9', difficulty: 5,
    title: 'So sánh nhiệt độ nóng chảy các hợp chất Ion (MgO, Na₂O, NaF, LiF, NaCl)',
    topic: 'Ch. 3: Liên kết Ion & Tinh thể ion',
    q: 'Cho các hợp chất ion sau: MgO, Na₂O, NaF, LiF, NaCl. Thứ tự GIẢM DẦN nhiệt độ nóng chảy nào phù hợp nhất với thực nghiệm và quy luật lực hút tĩnh điện?',
    options: [
      'MgO (2852 °C) > Na₂O (1132 °C) > NaF (993 °C) > LiF (845 °C) > NaCl (801 °C)',
      'NaCl > LiF > NaF > Na₂O > MgO',
      'MgO > NaCl > NaF > LiF > Na₂O',
      'NaF > MgO > NaCl > Na₂O > LiF',
    ],
    ans: 0,
    misconception: 'Không dựa vào phân tử khối M(NaCl) > M(NaF) để đoán NaCl nóng chảy cao hơn! Trong mạng tinh thể ion, lực hút tăng tỉ lệ thuận với điện tích ion (q₁·q₂) và tỉ lệ NGHỊCH với khoảng cách ion (r).',
    stepByStepHint: [
      'Xét tích điện tích |q₁·q₂|: MgO (2×2 = 4) > Na₂O (1×2 = 2) > NaF, LiF, NaCl (đều 1×1 = 1).',
      'Với nhóm 1:1 (NaF, NaCl): bán kính r(F⁻) < r(Cl⁻) ⇒ ion hút nhau gần hơn ⇒ t° nc(NaF = 993 °C) > NaCl (801 °C).',
    ],
    coreExplanation: 'Nhiệt độ nóng chảy tinh thể ion tăng mạnh theo độ lớn điện tích ion (MgO chứa Mg²⁺, O²⁻ cao nhất ~ 2852 °C) và tăng khi bán kính anion giảm.',
  },
  {
    id: 'drl_10_39', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b9', difficulty: 3,
    title: 'So sánh bán kính Nguyên tử vs Ion (O vs O²⁻, Na vs Na⁺)',
    topic: 'Ch. 3: Liên kết Ion & Tinh thể ion',
    q: 'So sánh bán kính hạt nào sau đây ĐÚNG khi chuyển từ nguyên tử trung hòa thành ion tương ứng?',
    options: [
      'r(O) < r(O²⁻) và r(Na) > r(Na⁺)',
      'r(O) > r(O²⁻) và r(Na) < r(Na⁺)',
      'r(O) = r(O²⁻) vì cùng số proton hạt nhân (Z = 8)',
      'r(Na⁺) > r(Na) vì mất bớt 1e làm lực đẩy mạnh hơn',
    ],
    ans: 0,
    misconception: 'Cảnh giác nhầm ion nào cũng bằng nguyên tử! Khi NHẬN thêm electron tạo anion (O → O²⁻), lực đẩy giữa các e tăng làm vỏ phình to ra; khi NHƯỜNG e tạo cation (Na → Na⁺), mất hẳn lớp ngoài cùng 3s¹ nên bán kính thu nhỏ mạnh.',
    stepByStepHint: [
      'Na (3 lớp: 1s²2s²2p⁶3s¹) nhường 1e → Na⁺ (còn 2 lớp: 1s²2s²2p⁶) ⇒ r(Na⁺) nhỏ hơn hẳn r(Na).',
      'O (8p, 8e) nhận thêm 2e → O²⁻ (8p, 10e): lực hút hạt nhân chia cho nhiều e hơn + lực đẩy giữa e tăng ⇒ r(O²⁻) > r(O).',
    ],
    coreExplanation: 'Quy tắc tổng quát: Bán kính Cation luôn NHỎ HƠN nguyên tử mẹ (Mⁿ⁺ < M); bán kính Anion luôn LỚN HƠN nguyên tử mẹ (Xᵐ⁻ > X).',
  },
  {
    id: 'drl_10_40', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b10', difficulty: 4,
    title: 'Phân biệt "Liên kết phân cực" vs "Phân tử phân cực"',
    topic: 'Ch. 3: Độ phân cực phân tử',
    q: 'Dãy phân tử nào sau đây đều có LIÊN KẾT CỘNG HÓA TRỊ PHÂN CỰC bên trong, nhưng toàn bộ PHÂN TỬ lại KHÔNG PHÂN CỰC nhờ cấu trúc hình học đối xứng?',
    options: [
      'CO₂, BF₃, CCl₄',
      'SO₂, NH₃, H₂O',
      'H₂O, CH₃Cl, HF',
      'NH₃, HCl, CO',
    ],
    ans: 0,
    misconception: 'Rất hay nhầm "có liên kết phân cực ⇒ phân tử chắc chắn phân cực"! Nếu các liên kết bố trí đối xứng tuyệt đối (thẳng O=C=O, tam giác đều BF₃, tứ diện đều CCl₄), tổng hợp vectơ lưỡng cực bằng 0.',
    stepByStepHint: [
      'CO₂ (thẳng 180°), BF₃ (tam giác đều 120°), CCl₄ (tứ diện đều 109,5°) có các vectơ phân cực triệt tiêu hoàn toàn nhau.',
      'Ngược lại, H₂O (chữ V), SO₂ (chữ V), NH₃ (chóp tam giác), CH₃Cl (tứ diện lệch do 1 Cl ≠ 3 H) không triệt tiêu ⇒ phân tử phân cực.',
    ],
    coreExplanation: 'Độ phân cực của PHÂN TỬ phụ thuộc cả hiệu độ âm điện của từng liên kết lẫn hình học không gian (VSEPR): đối xứng → không cực; bất đối xứng → phân cực.',
  },
  {
    id: 'drl_10_41', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b10', difficulty: 3,
    title: 'Độ tan SO₂ vs CO₂ & Tại sao nước ngọt có gas phải ướp lạnh?',
    topic: 'Ch. 3: Độ phân cực & Thực tế',
    q: 'Trong cùng điều kiện, khí SO₂ tan tốt hơn khí CO₂ trong nước; đồng thời các loại nước ngọt có gas (nạp khí CO₂) cần được ướp lạnh. Nhận xét nào ĐÚNG?',
    options: [
      'Phân tử SO₂ phân cực (dạng chữ V) nên dễ hòa tan vào dung môi phân cực H₂O hơn CO₂ (thẳng, không cực); độ tan của khí CO₂ TĂNG khi nhiệt độ GIẢM nên ướp lạnh giúp giữ gas tốt hơn',
      'Khí CO₂ phân cực mạnh hơn SO₂ nên dễ hòa tan hơn ở nhiệt độ cao',
      'Nước ngọt ướp lạnh làm đóng băng hoàn toàn lượng đường để tạo thêm khí O₂',
      'Khí CO₂ tan tốt nhất khi đun sôi nước ngọt lên trên 80 °C',
    ],
    ans: 0,
    misconception: 'Khác với nhiều chất rắn (tan tốt hơn khi đun nóng), độ tan của CHẤT KHÍ luôn GIẢM khi nhiệt độ TĂNG — khui chai nước ngọt ấm khiến CO₂ trào bọt mạnh mất gas.',
    stepByStepHint: [
      'Nước (H₂O) là dung môi phân cực ⇒ ưu tiên hòa tan phân tử phân cực như SO₂ (~11 g/100 g nước) hơn CO₂ không phân cực (~0,15 g/100 g nước).',
      'Giảm nhiệt độ (ướp lạnh) làm phân tử khí chuyển động chậm, tăng khả năng lưu giữ CO₂ hòa tan trong nước.',
    ],
    coreExplanation: 'SO₂ chữ V phân cực (kèm tạo dung dịch H₂SO₃) tan tốt hơn CO₂ thẳng không phân cực; ướp lạnh giảm chuyển động nhiệt giúp giữ khí CO₂ trong nước ngọt.',
  },
  {
    id: 'drl_10_42', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b10', difficulty: 3,
    title: 'Mối quan hệ giữa Bậc liên kết, Độ dài & Năng lượng liên kết (C–C, C=C, C≡C)',
    topic: 'Ch. 3: Độ dài & Năng lượng liên kết',
    q: 'Xét các liên kết giữa hai nguyên tử carbon gồm C–C (154 pm), C=C (134 pm) và C≡C (120 pm). Thứ tự TĂNG DẦN năng lượng liên kết (E_b, kJ/mol) nào ĐÚNG?',
    options: [
      'C–C (347 kJ/mol) < C=C (614 kJ/mol) < C≡C (839 kJ/mol)',
      'C≡C < C=C < C–C',
      'C=C < C–C < C≡C',
      'Ba liên kết đều có năng lượng bằng nhau vì cùng nối C với C',
    ],
    ans: 0,
    misconception: 'Đừng nhầm độ dài càng lớn thì liên kết càng bền! Cùng cặp nguyên tử, độ dài liên kết CÀNG NGẮN thì hai hạt nhân hút xen phủ electron càng chặt ⇒ năng lượng liên kết CÀNG LỚN (bền hơn).',
    stepByStepHint: [
      'Bậc liên kết tăng 1 → 2 → 3 kéo hai hạt nhân C lại gần nhau: độ dài giảm 154 → 134 → 120 pm.',
      'Để cắt đứt 1 nối đôi hoặc 1 nối ba cần phá vỡ cả liên kết σ và π ⇒ E_b tăng: C–C < C=C < C≡C.',
    ],
    coreExplanation: 'Độ dài liên kết và năng lượng liên kết tỉ lệ NGHỊCH khi xét cùng cặp nguyên tố: bậc liên kết tăng ⇒ liên kết ngắn lại và năng lượng phá vỡ liên kết tăng lên.',
  },
  {
    id: 'drl_10_43', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b10', difficulty: 3,
    title: 'Năng lượng & Độ dài liên kết Hydrogen halide (HF → HI)',
    topic: 'Ch. 3: Độ dài & Năng lượng liên kết',
    q: 'Trong dãy HF, HCl, HBr, HI, chiều biến đổi đúng về ĐỘ DÀI liên kết H–X và NĂNG LƯỢNG liên kết E_b(H–X) là:',
    options: [
      'Độ dài liên kết TĂNG dần (H–F < H–Cl < H–Br < H–I) và năng lượng liên kết GIẢM dần (H–F > H–Cl > H–Br > H–I)',
      'Cả độ dài liên kết và năng lượng liên kết đều TĂNG dần từ HF đến HI',
      'Độ dài liên kết GIẢM dần còn năng lượng liên kết TĂNG dần từ HF đến HI',
      'H–I ngắn nhất và bền nhất nên HI có tính acid yếu nhất',
    ],
    ans: 0,
    misconception: 'Liên kết H–F ngắn nhất (92 pm) và bền nhất (565 kJ/mol) nên trong dung dịch nước HF phân li kém nhất (acid YẾU), trái ngược hẳn HI dài nhất (161 pm, 297 kJ/mol) nên rất dễ nhường H⁺.',
    stepByStepHint: [
      'Từ F → I tăng dần số lớp electron ⇒ bán kính nguyên tử tăng ⇒ khoảng cách hạt nhân H–X tăng dần.',
      'Khoảng cách xa dần khiến vùng xen phủ orbital kém hiệu quả hơn ⇒ E_b giảm mạnh từ 565 xuống 297 kJ/mol.',
    ],
    coreExplanation: 'Sự giảm nhanh năng lượng liên kết từ H–F (565) → H–I (297 kJ/mol) theo chiều tăng độ dài liên kết là nguyên nhân chính khiến độ bền nhiệt giảm và tính acid tăng từ HF đến HI.',
  },
  {
    id: 'drl_10_44', gameId: 'drill', grade: 10, chapterId: 'k10_c3', lesson: 'k10_b10', difficulty: 5,
    title: 'Ngoại lệ Năng lượng liên kết F–F yếu hơn Cl–Cl',
    topic: 'Ch. 3: Độ dài & Năng lượng liên kết',
    q: 'Độ dài liên kết F–F (142 pm) ngắn hơn đáng kể so với Cl–Cl (199 pm), nhưng thực nghiệm lại đo được năng lượng liên kết F–F (159 kJ/mol) NHỎ HƠN Cl–Cl (243 kJ/mol). Giải thích nào ĐÚNG?',
    options: [
      'Bán kính F rất nhỏ nên hai nguyên tử F nằm quá sát nhau khiến 3 cặp electron tự do trên mỗi nguyên tử F ĐẨY NHAU MẠNH, làm giảm độ bền liên kết F–F',
      'Vì nguyên tử F có khối lượng mol nhỏ hơn Cl nên liên kết yếu hơn',
      'Vì trong phân tử Cl₂ có thêm 1 liên kết π giữa 2 nguyên tử Cl',
      'Vì Fluorine là kim loại yếu còn Chlorine là phi kim mạnh nhất',
    ],
    ans: 0,
    misconception: 'Ngoại lệ cực hay thi HSG/nâng cao! Cứ suy máy móc "ngắn hơn ⇒ bền hơn" sẽ chọn sai E_b(F–F) > E_b(Cl–Cl) — thực tế liên kết F–F yếu hơn Cl–Cl nhiều (góp phần giải thích F₂ phản ứng cực kì mãnh liệt)!',
    stepByStepHint: [
      'Mỗi nguyên tử halogen F, Cl đều còn tới 3 cặp electron hóa trị chưa tham gia liên kết.',
      'Vì F chỉ có 2 lớp e quá bé (d = 142 pm), đám mây e tự do hai bên ép sát gây lực đẩy tĩnh điện lớn, làm suy yếu liên kết F–F (còn Cl₂ có d = 199 pm và có thể tận dụng nhẹ orbital d trống giảm đẩy).',
    ],
    coreExplanation: 'Lực đẩy mạnh giữa các cặp electron hóa trị riêng ở khoảng cách liên kết ngắn (142 pm) làm E_b(F–F) = 159 kJ/mol yếu hơn E_b(Cl–Cl) = 243 kJ/mol.',
  },
  // Bổ sung 11 câu Drill trọng tâm & bẫy Chương 1, 2, 4 (Hóa 10 KNTT)
  {
    id: 'drl_10_45', gameId: 'drill', grade: 10, chapterId: 'k10_c1', difficulty: 2,
    title: 'Lịch sử khám phá hạt cơ bản & Bẫy đồng vị ¹₁H',
    topic: 'Ch. 1: Thành phần nguyên tử',
    q: 'Nhận định nào sau đây ĐÚNG về các nhà khoa học khám phá hạt cơ bản và thành phần hạt nhân nguyên tử nhẹ?',
    options: [
      'Thomson tìm ra electron (tia âm cực), Rutherford tìm ra hạt nhân (lá vàng), Chadwick tìm ra neutron; riêng nguyên tử đồng vị ¹₁H không có neutron',
      'Mọi nguyên tử của mọi nguyên tố đều bắt buộc phải chứa đủ cả 3 loại hạt proton, neutron và electron',
      'Thí nghiệm bắn hạt alpha qua lá vàng của Rutherford chứng minh nguyên tử là khối cầu đặc hoàn toàn',
      'J.J. Thomson tìm ra hạt neutron nhờ bắn hạt alpha vào tấm beryllium',
    ],
    ans: 0,
    misconception: 'Bẫy hay gặp: khẳng định mọi nguyên tử đều có đủ p, n, e là SAI vì đồng vị protium ¹₁H chỉ gồm 1 proton và 1 electron (N = 0)!',
    stepByStepHint: [
      'Thomson (1897, tia âm cực) → electron; Rutherford (1911, lá vàng) → hạt nhân & cấu tạo rỗng; Chadwick (1932) → neutron.',
      'Với đồng vị ¹₁H: số khối A = 1, Z = 1 ⇒ số neutron N = A − Z = 0.',
    ],
    coreExplanation: 'Nguyên tử hầu hết là khoảng không rỗng với hạt nhân rất nhỏ mang điện dương ở tâm; đồng vị ¹₁H là trường hợp duy nhất hạt nhân không chứa neutron.',
  },
  {
    id: 'drl_10_46', gameId: 'drill', grade: 10, chapterId: 'k10_c1', difficulty: 4,
    title: 'Đếm số loại phân tử CO₂ tạo từ đồng vị C và O',
    topic: 'Ch. 1: Đồng vị (Tổ hợp phân tử)',
    q: 'Trong tự nhiên, Carbon có 2 đồng vị (¹²₆C, ¹³₆C) và Oxygen có 3 đồng vị (¹⁶₈O, ¹⁷₈O, ¹⁸₈O). Có bao nhiêu loại phân tử CO₂ khác nhau về thành phần đồng vị được tạo thành?',
    options: ['12 loại phân tử', '18 loại phân tử', '6 loại phân tử', '9 loại phân tử'],
    ans: 0,
    misconception: 'Sai lầm phổ biến nhất là nhân 2 × 3 × 3 = 18 vì coi phân tử đối xứng O–C–O có 2 vị trí O trái–phải phân biệt (đếm lặp ¹⁶₈O–C–¹⁸₈O và ¹⁸₈O–C–¹⁶₈O)!',
    stepByStepHint: [
      'Cấu tạo O=C=O đối xứng nên cặp 2 nguyên tử oxygen không phân biệt thứ tự.',
      'Số cách chọn cặp O = C(3+2-1, 2) = 6 cặp: (16,16), (16,17), (16,18), (17,17), (17,18), (18,18) ⇒ 2 × 6 = 12 phân tử.',
    ],
    coreExplanation: 'Với 2 đồng vị C và 3 đồng vị O tạo O=C=O, mỗi đồng vị C ghép với 6 tổ hợp không phân biệt thứ tự của 2 nguyên tử O (3 cặp giống nhau + 3 cặp khác nhau) tạo đúng 2 × 6 = 12 phân tử.',
  },
  {
    id: 'drl_10_47', gameId: 'drill', grade: 10, chapterId: 'k10_c1', difficulty: 4,
    title: 'Từ tính của nguyên tử Cu và ion Cu⁺ ở trạng thái tự do',
    topic: 'Ch. 1: Cấu hình e & Từ tính',
    q: 'Xét nguyên tử Cu tự do (Z = 29, cấu hình [Ar] 3d¹⁰ 4s¹) và ion Cu⁺ tự do ([Ar] 3d¹⁰). Nhận định nào về từ tính là ĐÚNG?',
    options: [
      'Nguyên tử Cu có 1 electron độc thân nên thuận từ, còn ion Cu⁺ không có electron độc thân nên nghịch từ',
      'Nguyên tử Cu và ion Cu⁺ đều nghịch từ vì phân lớp 3d của cả hai đều đã có đủ 10 electron',
      'Nguyên tử Cu nghịch từ vì chỉ có 1 electron ở lớp ngoài cùng, còn ion Cu⁺ thì thuận từ',
      'Ion Cu⁺ thuận từ vì đã mất 1 electron ở phân lớp 3d nên còn lại 1 electron độc thân',
    ],
    ans: 0,
    misconception: 'Quên xét electron ở 4s¹ của Cu, hoặc tách nhầm electron từ 3d khi tạo ion Cu⁺.',
    stepByStepHint: [
      'Nguyên tử hoặc ion có electron độc thân thì thuận từ; mọi electron đều ghép đôi thì nghịch từ.',
      'Nguyên tử Cu ([Ar] 3d¹⁰ 4s¹) có 1 electron độc thân ở 4s. Khi tạo Cu⁺, electron 4s này tách ra nên không còn electron độc thân.',
    ],
    coreExplanation: 'Từ tính của nguyên tử, ion tự do phụ thuộc vào số electron độc thân. Lưu ý: kết luận này dùng cho nguyên tử Cu riêng lẻ. Kim loại đồng ở dạng khối là chất nghịch từ, vì các electron 4s đã tham gia liên kết kim loại.',
  },
  {
    id: 'drl_10_48', gameId: 'drill', grade: 10, chapterId: 'k10_c1', difficulty: 3,
    title: 'Đếm số hạt cơ bản trong ion đa nguyên tử SO₄²⁻',
    topic: 'Ch. 1: Hạt cơ bản trong Ion đa nguyên tử',
    q: 'Cho đồng vị ³²₁₆S và ¹⁶₈O. Tổng số hạt proton, neutron và electron trong ion sulfate SO₄²⁻ lần lượt là bao nhiêu?',
    options: ['48p, 48n, 50e', '48p, 48n, 46e', '48p, 48n, 48e', '50p, 48n, 50e'],
    ans: 0,
    misconception: 'Thấy điện tích 2− liền trừ đi 2 electron (48 - 2 = 46e) thay vì cộng thêm 2 electron (48 + 2 = 50e)!',
    stepByStepHint: [
      'Số proton p = Z(S) + 4×Z(O) = 16 + 4×8 = 48.',
      'Số neutron n = 16 + 4×8 = 48; do ion mang điện tích 2− nên nhận thêm 2e ⇒ e = 48 + 2 = 50.',
    ],
    coreExplanation: 'Trong ion đa nguyên tử Xᵃ⁻, số proton và neutron giữ nguyên bằng tổng hạt nhân các nguyên tử thành phần (48p, 48n), còn số electron = ΣZ + a = 50e.',
  },
  {
    id: 'drl_10_49', gameId: 'drill', grade: 10, chapterId: 'k10_c2', difficulty: 4,
    title: 'So sánh bán kính ion đẳng electron (10e) & quy luật R',
    topic: 'Ch. 2: Bán kính nguyên tử & Ion',
    q: 'Sắp xếp nào ĐÚNG theo chiều TĂNG DẦN bán kính của các ion đẳng electron (cùng có 10e) sau đây?',
    options: [
      'Al³⁺ < Mg²⁺ < Na⁺ < F⁻ < O²⁻ < N³⁻ (và cùng 1 nguyên tố luôn có R(cation) < R(nguyên tử) < R(anion))',
      'N³⁻ < O²⁻ < F⁻ < Na⁺ < Mg²⁺ < Al³⁺ (vì số hiệu Z tăng dần)',
      'Na⁺ < Mg²⁺ < Al³⁺ < N³⁻ < O²⁻ < F⁻',
      'F⁻ < O²⁻ < N³⁻ < Al³⁺ < Mg²⁺ < Na⁺',
    ],
    ans: 0,
    misconception: 'Thấy Z(Al) = 13 > Z(Na) = 11 lại tưởng ion Al³⁺ phình to hơn Na⁺! Thực tế cùng số lớp electron (10e), hạt nhân càng dương (Z lớn) kéo vỏ càng sát làm R càng NHỎ!',
    stepByStepHint: [
      'Các hạt ₁₃Al³⁺, ₁₂Mg²⁺, ₁₁Na⁺, ₉F⁻, ₈O²⁻, ₇N³⁻ đều có cấu hình 1s² 2s² 2p⁶ (10e).',
      'Cùng số e nên Z càng lớn ⇒ lực hút hạt nhân càng mạnh ⇒ bán kính co nhỏ nhất (Al³⁺ nhỏ nhất, N³⁻ lớn nhất).',
    ],
    coreExplanation: 'Trong dãy ion đẳng electron (cùng số e), bán kính giảm dần khi Z tăng; đồng thời với cùng nguyên tố: R(cation) < R(nguyên tử) < R(anion).',
  },
  {
    id: 'drl_10_50', gameId: 'drill', grade: 10, chapterId: 'k10_c2', difficulty: 2,
    title: 'Bẫy cấu tạo Bảng tuần hoàn hiện đại (Hàng, Cột, Nhóm)',
    topic: 'Ch. 2: Cấu tạo Bảng tuần hoàn',
    q: 'Bảng tuần hoàn các nguyên tố hóa học dạng dài (chuẩn IUPAC / SGK KNTT) gồm bao nhiêu chu kì, hàng ngang, cột và nhóm nguyên tố?',
    options: [
      '7 chu kì, 9 hàng ngang (7 chu kì + 2 hàng Lanthanide & Actinide), 18 cột dọc nhưng chỉ có 16 nhóm (8 nhóm A + 8 nhóm B)',
      '7 chu kì, 7 hàng ngang, 18 cột và 18 nhóm nguyên tố tương ứng',
      '7 chu kì, 8 hàng ngang, 16 cột và 16 nhóm nguyên tố',
      '7 chu kì, 9 hàng ngang, 16 cột và 18 nhóm nguyên tố',
    ],
    ans: 0,
    misconception: 'Rất hay đánh đồng 18 cột = 18 nhóm hoặc 7 chu kì = 7 hàng ngang! Nhớ 2 quy tắc: nhóm VIIIB chiếm tới 3 cột (8, 9, 10) nên 18 cột chỉ tạo 16 nhóm, còn 2 họ f tách riêng thành hàng 8 và 9.',
    stepByStepHint: [
      'Kiểm tra số nhóm: 8 nhóm A (IA–VIIIA) + 8 nhóm B (IB–VIIIB) = 16 nhóm.',
      'Kiểm tra số hàng: 7 hàng tương ứng 7 chu kì chính cộng thêm 2 hàng họ Lanthanide và Actinide bên dưới = 9 hàng ngang.',
    ],
    coreExplanation: 'Bảng tuần hoàn chuẩn có 7 chu kì (3 nhỏ + 4 lớn), 9 hàng ngang, 18 cột dọc và 16 nhóm nguyên tố (nhóm VIIIB gồm 3 cột).',
  },
  {
    id: 'drl_10_51', gameId: 'drill', grade: 10, chapterId: 'k10_c2', difficulty: 4,
    title: 'Bẫy phân loại khối nguyên tố Cr (3d⁵4s¹) và Cu (3d¹⁰4s¹)',
    topic: 'Ch. 2: Khối nguyên tố s, p, d, f',
    q: 'Nguyên tử Cr (Z = 24: [Ar] 3d⁵ 4s¹) và Cu (Z = 29: [Ar] 3d¹⁰ 4s¹) đều có cấu hình lớp ngoài cùng là 4s¹. Hai nguyên tố này thuộc khối và nhóm nào?',
    options: [
      'Đều là nguyên tố KHỐI d (kim loại chuyển tiếp: Cr ở nhóm VIB, Cu ở nhóm IB), KHÔNG phải khối s',
      'Đều thuộc khối s, nhóm IA vì cùng có 1 electron ở phân lớp ngoài cùng 4s¹ giống K',
      'Cr thuộc khối d nhóm VIB, còn Cu vì phân lớp 3d¹⁰ đã bão hòa nên chuyển sang khối s nhóm IA',
      'Đều thuộc khối p vì nằm ở chu kì 4 phía bên phải của K và Ca',
    ],
    ans: 0,
    misconception: 'Nhìn thấy tận cùng ghi ...4s¹ nên tưởng electron cuối cùng điền vào phân lớp s và xếp nhầm Cr, Cu vào khối s nhóm IA!',
    stepByStepHint: [
      'Loại khối nguyên tố (s, p, d, f) dựa vào phân lớp có MỨC NĂNG LƯỢNG CAO NHẤT (electron cuối cùng điền vào khi xây dựng lớp vỏ).',
      'Ở Cr và Cu, e cuối điền vào phân lớp 3d (chứ không phải 4s) nên thuộc khối d (nhóm B: Cr nhóm VIB, Cu nhóm IB).',
    ],
    coreExplanation: 'Nguyên tố khối d gồm các nguyên tố mà electron cuối cùng điền vào phân lớp d — vì vậy Cr (3d⁵4s¹) và Cu (3d¹⁰4s¹) đều thuộc khối d (nhóm B), không phải khối s.',
  },
  {
    id: 'drl_10_52', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c2', difficulty: 3,
    title: 'So sánh tính Acid–Base kết hợp chu kì và nhóm (Hydroxide)',
    topic: 'Ch. 2: Quy luật tính Acid – Base',
    q: 'Dãy nào sau đây sắp xếp ĐÚNG đồng thời theo chiều TĂNG DẦN tính acid (hàng 1) và TĂNG DẦN tính base (hàng 2) của các hydroxide cao nhất?',
    options: [
      'Tính acid: H₂SiO₃ < H₃PO₄ < H₂SO₄ < HClO₄  |  Tính base: Al(OH)₃ < Mg(OH)₂ < NaOH < KOH',
      'Tính acid: HClO₄ < H₂SO₄ < H₃PO₄ < H₂SiO₃  |  Tính base: KOH < NaOH < Mg(OH)₂ < Al(OH)₃',
      'Tính acid: H₂SiO₃ < H₃PO₄ < H₂SO₄ < HClO₄  |  Tính base: KOH < NaOH < Mg(OH)₂ < Al(OH)₃',
      'Tính acid: H₃PO₄ < H₂SiO₃ < H₂SO₄ < HClO₄  |  Tính base: Mg(OH)₂ < Al(OH)₃ < NaOH < KOH',
    ],
    ans: 0,
    misconception: 'Đảo ngược chiều giữa nhóm A (tính kim loại & tính base TĂNG từ trên xuống: NaOH < KOH) và chu kì (tính phi kim & tính acid TĂNG từ trái sang phải).',
    stepByStepHint: [
      'Trong chu kì 3 từ trái sang phải (Si → P → S → Cl): tính phi kim tăng nên tính acid tăng mạnh: H₂SiO₃ < H₃PO₄ < H₂SO₄ < HClO₄.',
      'Tính base của hydroxide giảm khi tính kim loại giảm (Al < Mg < Na trong chu kì 3) và tăng xuống dưới nhóm IA (NaOH < KOH).',
    ],
    coreExplanation: 'Khi đi từ trái sang phải trong một chu kì, tính kim loại/base giảm dần còn tính phi kim/acid tăng dần; trong một nhóm A từ trên xuống dưới thì ngược lại.',
  },
  {
    id: 'drl_10_53', gameId: 'drill', grade: 10, chapterId: 'k10_c4', difficulty: 4,
    title: 'Tỉ lệ HNO₃ / HCl đóng vai trò chất oxi hóa (khử) vs môi trường',
    topic: 'Ch. 4: Phân vai HNO₃ & HCl',
    q: 'Cho 2 phương trình: (1) 3Cu + 8HNO₃ → 3Cu(NO₃)₂ + 2NO + 4H₂O và (2) 2KMnO₄ + 16HCl → 2KCl + 2MnCl₂ + 5Cl₂ + 8H₂O. Nhận xét tỉ lệ nào ĐÚNG?',
    options: [
      'Ở (1), tỉ lệ số phân tử HNO₃ làm chất oxi hóa : môi trường = 2 : 6 (1 : 3); ở (2), tỉ lệ số phân tử HCl đóng vai trò chất khử chiếm 10/16 = 5/8 tổng lượng HCl',
      'Ở (1), toàn bộ 8 phân tử HNO₃ đều đóng vai trò chất oxi hóa; ở (2), chỉ 2/16 phân tử HCl đóng vai trò chất khử',
      'Ở (1), HNO₃ làm chất khử tạo khí NO; ở (2), HCl làm chất oxi hóa giải phóng Cl₂',
      'Ở (1), tỉ lệ oxi hóa : môi trường = 6 : 2; ở (2), tỉ lệ HCl khử = 3/8',
    ],
    ans: 0,
    misconception: 'Quên trừ lượng acid đã đi vào gốc muối NO₃⁻ hoặc Cl⁻ nên lấy toàn bộ hệ số acid làm số mol chất oxi hóa/khử!',
    stepByStepHint: [
      'Trong 8 HNO₃: 2 N⁺⁵ chuyển xuống 2 NO (chất oxi hóa); còn lại 6 NO₃⁻ tạo 3 Cu(NO₃)₂ (môi trường) ⇒ tỉ lệ 2 : 6.',
      'Trong 16 HCl: 10 Cl⁻¹ chuyển lên 5 Cl₂ (chất khử); 6 Cl⁻¹ giữ nguyên -1 trong KCl và MnCl₂ ⇒ tỉ lệ khử = 10/16 = 5/8.',
    ],
    coreExplanation: 'Để tính tỉ lệ acid tham gia oxi hóa–khử thực sự, chỉ đếm số nguyên tử N (hoặc Cl) có số oxi hóa thay đổi đi vào sản phẩm khử (NO) hoặc sản phẩm oxi hóa (Cl₂).',
  },
  {
    id: 'drl_10_54', gameId: 'drill', grade: 10, chapterId: 'k10_c4', difficulty: 4,
    title: 'Bẫy số oxi hóa ngoại lệ (NaH, OF₂, H₂O₂, FeS₂)',
    topic: 'Ch. 4: Số oxi hóa ngoại lệ',
    q: 'Bộ số oxi hóa nào ĐÚNG theo quy tắc GDPT 2018 cho H trong NaH/CaH₂, O trong OF₂, O trong H₂O₂/Na₂O₂, và (Fe, S) trong FeS₂?',
    options: [
      'H = -1 (trong NaH, CaH₂); O = +2 (trong OF₂); O = -1 (trong H₂O₂, Na₂O₂); Fe = +2 và S = -1 (trong FeS₂)',
      'H = +1 (trong mọi hợp chất); O = -2 (trong OF₂ và H₂O₂); Fe = +4 và S = -2 (trong FeS₂)',
      'H = -1 (trong NaH); O = -2 (trong OF₂); O = -1 (trong H₂O₂); Fe = +3 và S = -1 (trong FeS₂)',
      'H = +1 (trong CaH₂); O = +2 (trong OF₂); O = -2 (trong Na₂O₂); Fe = +2 và S = -2 (trong FeS₂)',
    ],
    ans: 0,
    misconception: 'Áp dụng máy móc "H luôn +1, O luôn -2" sẽ sai sạch cả 3 nhóm hydride (NaH), OF₂ (F có độ âm điện 3,98 > O), peroxide (H₂O₂) và muối disulfide FeS₂!',
    stepByStepHint: [
      'Trong hydride kim loại (NaH, CaH₂): kim loại IA/IIA là +1/+2 nên H = -1.',
      'Trong OF₂: F luôn là -1 ⇒ O = +2; trong peroxide (O–O): O = -1; trong FeS₂ chứa ion S₂²⁻ ⇒ Fe = +2, S = -1.',
    ],
    coreExplanation: 'Quy ước H = +1 và O = -2 có 4 ngoại lệ quan trọng nhất: hydride ion (H = -1), oxygen difluoride OF₂ (O = +2), peroxide H₂O₂/Na₂O₂ (O = -1) và pyrite FeS₂ (Fe = +2, S = -1).',
  },
  {
    id: 'drl_10_55', gameId: 'drill', grade: 10, chapterId: 'k10_c4', difficulty: 2,
    title: 'Phân loại nhanh phản ứng Oxi hóa – Khử (Thế vs Trao đổi)',
    topic: 'Ch. 4: Phân loại phản ứng',
    q: 'Kết luận tổng quát nào ĐÚNG khi nhận diện nhanh phản ứng oxi hóa – khử mà không cần tính hết mọi số oxi hóa?',
    options: [
      'Mọi phản ứng thế (đơn chất + hợp chất → đơn chất mới + hợp chất mới) LUÔN là phản ứng oxi hóa – khử; còn phản ứng trao đổi ion (acid + base, tạo AgCl, BaSO₄) KHÔNG BAO GIỜ là phản ứng oxi hóa – khử',
      'Mọi phản ứng phân hủy hoặc hóa hợp đều luôn luôn là phản ứng oxi hóa – khử',
      'Phản ứng trung hòa giữa acid và base luôn có sự thay đổi số oxi hóa của nguyên tử H và O',
      'Chỉ những phản ứng có sự tham gia của khí O₂ mới được coi là phản ứng oxi hóa – khử',
    ],
    ans: 0,
    misconception: 'Nhầm rằng phản ứng phân hủy (VD: CaCO₃ → CaO + CO₂) hay hóa hợp (CaO + H₂O → Ca(OH)₂) luôn là oxi hóa – khử — chỉ cần có đơn chất tham gia/tạo thành mới chắc chắn là oxi hóa – khử!',
    stepByStepHint: [
      'Trong đơn chất, số oxi hóa = 0; trong hợp chất, số oxi hóa thường ≠ 0 ⇒ hễ có đơn chất chuyển thành hợp chất (hay ngược lại, như phản ứng thế) thì chắc chắn có thay đổi số oxi hóa.',
      'Phản ứng trao đổi chỉ đổi chỗ các ion (số oxi hóa giữ nguyên) nên không bao giờ là oxi hóa – khử.',
    ],
    coreExplanation: 'Mẹo nhận diện nhanh 3 giây: có đơn chất tham gia hoặc tạo thành ⇒ phản ứng oxi hóa – khử (thế luôn đúng); trao đổi giữa các ion/chất điện li ⇒ không đổi số oxi hóa.',
  },
  {
    id: 'drl_10_68', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c4', difficulty: 4,
    title: 'Ngoại lệ số oxi hóa: KO₂, H₂O₂, OF₂, NaH, FeS₂',
    topic: 'Ch. 4: Số oxi hóa ngoại lệ',
    q: 'Theo chuẩn GDPT 2018 (dấu trước, số sau), dãy số oxi hóa nào sau đây ĐÚNG tương ứng của O trong KO₂, O trong OF₂, H trong NaH và S trong FeS₂?',
    options: [
      '−1/2, +2, −1, −1',
      '−2, −2, +1, −2',
      '−1, +2, −1, −2',
      '−1/2, −2, +1, −1',
    ],
    ans: 0,
    misconception: 'Gán máy móc O luôn bằng −2 (dù gặp KO₂, H₂O₂, OF₂) và H luôn bằng +1 (dù đứng với kim loại kiềm trong NaH).',
    stepByStepHint: [
      'K thuộc IA nên K = +1 ⇒ 1 + 2×x = 0 ⇒ O trong KO₂ là −1/2 (superoxide).',
      'F luôn có số oxi hóa −1 ⇒ OF₂ có x + 2(−1) = 0 ⇒ O = +2. Na = +1 ⇒ H trong NaH = −1.',
      'FeS₂ gồm ion Fe²⁺ và disulfur S₂²⁻ ⇒ Fe = +2, mỗi S = −1 (hoặc coi cả nhóm FeS₂ = 0 nhường 11e).',
    ],
    coreExplanation: '4 ngoại lệ số oxi hóa kinh điển Chương 4: O = −1/2 (KO₂), O = +2 (OF₂), O = −1 (H₂O₂), H = −1 (NaH), S = −1 (FeS₂).',
  },
  {
    id: 'drl_10_69', gameId: 'drill', grade: 10, chapterId: 'k10_c4', difficulty: 4,
    title: 'Tỉ lệ chất khử – môi trường (KMnO₄ + HCl) & Tự oxi hóa – khử (Cl₂ + NaOH nóng)',
    topic: 'Ch. 4: Cân bằng & Vai trò chất',
    q: 'Cho 2 phương trình: (1) aKMnO₄ + bHCl (đặc) → cKCl + dMnCl₂ + eCl₂ + fH₂O; (2) 3Cl₂ + 6NaOH (đun nóng) → 5NaCl + NaClO₃ + 3H₂O. Nhận xét nào sau đây ĐÚNG?',
    options: [
      'Ở (1), tỉ lệ số phân tử HCl đóng vai trò chất khử : môi trường là 10 : 6 (5 : 3) và tỉ lệ KMnO₄ : Cl₂ = 2 : 5; ở (2), tỉ lệ nguyên tử Cl bị khử : bị oxi hóa là 5 : 1',
      'Ở (1), toàn bộ 16 phân tử HCl đều đóng vai trò chất khử tạo thành 8 phân tử Cl₂',
      'Ở (2), khí Cl₂ chỉ đóng vai trò chất oxi hóa còn NaOH là chất khử',
      'Ở (1), tổng hệ số tối giản các chất là 32 và Mn⁺⁷ tăng số oxi hóa lên Mn⁺²',
    ],
    ans: 0,
    misconception: 'Đếm nhầm cả 16 phân tử HCl đều tham gia nhường e, quên mất 6 Cl⁻¹ đi vào 2 KCl + 2 MnCl₂ chỉ làm môi trường.',
    stepByStepHint: [
      'Cân bằng (1): 2 KMnO₄ + 16 HCl → 2 KCl + 2 MnCl₂ + 5 Cl₂ + 8 H₂O (10 HCl tạo 5 Cl₂ là chất khử, 6 HCl vào muối Cl⁻).',
      'Cân bằng (2): 5 Cl⁰ + 5×1e → 5 Cl⁻¹ (bị khử vào NaCl); 1 Cl⁰ → Cl⁺⁵ + 5e (bị oxi hóa vào NaClO₃) ⇒ 5 : 1.',
    ],
    coreExplanation: 'KMnO₄ + HCl đặc và Cl₂ + kiềm đặc nóng là hai phương trình bẫy bậc nhất Chương 4 về phân tách vai trò môi trường và tỉ lệ tự oxi hóa – khử.',
  },
  {
    id: 'drl_10_70', gameId: 'drill', grade: 10, chapterId: 'k10_c4', difficulty: 3,
    title: 'Thực tế Oxi hóa – Khử: Máy đo nồng độ cồn & Tái tạo O₂ tàu ngầm',
    topic: 'Ch. 4: Ứng dụng thực tế',
    q: 'Trong máy kiểm tra nồng độ cồn qua hơi thở dùng phản ứng: 3C₂H₅OH + K₂Cr₂O₇ + 4H₂SO₄ → 3CH₃CHO + Cr₂(SO₄)₃ + K₂SO₄ + 7H₂O. Phát biểu nào ĐÚNG?',
    options: [
      'Ethanol (C₂H₅OH) là chất khử làm K₂Cr₂O₇ (Cr⁺⁶, màu da cam) bị khử thành Cr³⁺ (màu xanh lục); cứ 3 mol C₂H₅OH phản ứng vừa đủ với 1 mol K₂Cr₂O₇',
      'K₂Cr₂O₇ đóng vai trò chất khử chuyển từ màu xanh lục sang màu da cam đặc trưng',
      'Nguyên tố C trong C₂H₅OH có số oxi hóa giảm từ −1 xuống −2 trong CH₃CHO',
      'Nếu thay thế hệ thống bằng KO₂ tái tạo khí O₂ tàu ngầm (4KO₂ + 2CO₂ → 2K₂CO₃ + 3O₂) thì CO₂ đóng vai trò chất oxi hóa',
    ],
    ans: 0,
    misconception: 'Nhầm chiều đổi màu từ xanh lục → da cam (đúng phải là da cam của Cr⁺⁶ → xanh lục của Cr³⁺) hoặc nhầm C₂H₅OH là chất oxi hóa.',
    stepByStepHint: [
      'Số oxi hóa trung bình của C tăng từ −2 (C₂H₅OH) lên −1 (CH₃CHO) ⇒ C₂H₅OH là chất khử.',
      'Cr⁺⁶ màu da cam nhận 3e xuống Cr⁺³ màu xanh lục ⇒ K₂Cr₂O₇ là chất oxi hóa.',
    ],
    coreExplanation: 'Sự chuyển màu rõ rệt da cam (Cr⁺⁶) → xanh lục (Cr³⁺) giúp nhận biết định tính và định lượng hơi cồn ethanol; còn trong 4KO₂ + 2CO₂ → 2K₂CO₃ + 3O₂, chính KO₂ tự oxi hóa – khử.',
  },
  // Bổ sung 4 câu Drill trọng tâm Chương 7 — Nguyên tố nhóm Halogen (Gói 10B)
  {
    id: 'drl_10_56', gameId: 'drill', grade: 10, chapterId: 'k10_c7', difficulty: 3,
    title: 'Chiều tính Acid HF → HI & Tính khử của ion Halide X⁻',
    topic: 'Ch. 7: Tính acid HX & Tính khử X⁻',
    q: 'Trong dãy dung dịch hydrohalic acid (HF, HCl, HBr, HI), nhận xét nào sau đây ĐÚNG về tính acid và tính khử?',
    options: [
      'Tính acid TĂNG DẦN (HF yếu < HCl < HBr < HI) do độ dài liên kết H–X tăng khiến H⁺ dễ phân li hơn; đồng thời tính khử của ion X⁻ cũng TĂNG DẦN (F⁻ < Cl⁻ < Br⁻ < I⁻)',
      'Vì Fluorine có độ âm điện lớn nhất (3,98) nên HF là hydrohalic acid mạnh nhất trong dãy',
      'Tính khử của Cl⁻ mạnh hơn I⁻ nên khí Cl₂ không oxi hóa được dung dịch KI',
      'Dung dịch HF hòa tan được SiO₂ nên HF mạnh hơn cả perchloric acid HClO₄',
    ],
    ans: 0,
    misconception: 'Lấy độ âm điện lớn của F (3,98) để suy ngược thành HF mạnh nhất! Thực tế liên kết H–F quá bền (565 kJ/mol) và tạo LK hydrogen nên HF là acid YẾU duy nhất trong dãy.',
    stepByStepHint: [
      'Từ F → I, bán kính nguyên tử tăng mạnh ⇒ độ dài liên kết H–X tăng, năng lượng liên kết giảm từ 565 kJ/mol (HF) xuống 297 kJ/mol (HI) ⇒ dễ tách H⁺ (tính acid tăng).',
      'Bán kính ion X⁻ tăng từ F⁻ → I⁻ khiến electron lớp ngoài cùng dễ bị tách ra hơn ⇒ tính khử tăng dần (F⁻ < Cl⁻ < Br⁻ < I⁻).',
    ],
    coreExplanation: 'Từ HF đến HI cả lực acid lẫn tính khử của ion halide đều TĂNG DẦN nhờ bán kính nguyên tử X tăng, làm yếu liên kết H–X và giảm lực giữ electron lớp ngoài của X⁻.',
  },
  {
    id: 'drl_10_57', gameId: 'drill', grade: 10, chapterId: 'k10_c7', difficulty: 2,
    title: 'Cl₂ + Kiềm nguội (Nước Javel) vs Kiềm nóng (KClO₃)',
    topic: 'Ch. 7: Phản ứng tự oxi hóa – khử Halogen',
    q: 'Khi dẫn khí Cl₂ vào dung dịch NaOH ở nhiệt độ thường và vào dung dịch KOH đun nóng (70–80 °C), số oxi hóa của nguyên tố Chlorine trong hai muối sản phẩm thu được lần lượt là bao nhiêu?',
    options: [
      'Ở nhiệt độ thường tạo NaCl (−1) và NaClO (+1); khi đun nóng tạo KCl (−1) và KClO₃ (+5)',
      'Cả ở nhiệt độ thường và khi đun nóng đều chỉ tạo sản phẩm −1 và +1',
      'Ở nhiệt độ thường tạo NaClO₃ (+5); khi đun nóng phân hủy ngược thành NaClO (+1)',
      'Ở nhiệt độ thường Cl₂ không phản ứng với dung dịch NaOH mà chỉ tan vật lí',
    ],
    ans: 0,
    misconception: 'Không phân biệt được điều kiện nhiệt độ tạo NaClO (Javel, +1) ở nhiệt độ thường và KClO₃ (+5, sản xuất diêm/pháo hoa) khi đun nóng.',
    stepByStepHint: [
      'Ở nhiệt độ thường: Cl₂ + 2NaOH → NaCl (−1) + NaClO (+1) + H₂O (nước Javel).',
      'Ở ~70–80 °C: 3Cl₂ + 6KOH → 5KCl (−1) + KClO₃ (+5) + 3H₂O.',
    ],
    coreExplanation: 'Phản ứng tự oxi hóa – khử của Cl₂ trong dung dịch kiềm phụ thuộc rõ rệt vào nhiệt độ: nhiệt độ thường cho Cl⁺¹ (NaClO), đun nóng cho Cl⁺⁵ bền hơn (KClO₃).',
  },
  {
    id: 'drl_10_58', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c7', difficulty: 4,
    title: 'Bẫy Halogen đẩy nhau: Vì sao F₂ không đẩy Cl₂ từ NaCl (aq)?',
    topic: 'Ch. 7: Tính oxi hóa Halogen',
    q: 'Quá trình thí nghiệm nào sau đây KHÔNG diễn ra theo đúng dự đoán đẩy halogen thông thường?',
    options: [
      'Sục khí F₂ vào dung dịch NaCl để điều chế khí Cl₂ (thực tế F₂ mãnh liệt đến mức oxi hóa ngay H₂O thành HF và khí O₂ trước)',
      'Sục khí Cl₂ qua dung dịch NaBr thu được dung dịch màu vàng cam/nâu đỏ của Br₂',
      'Cho tinh thể NaCl tác dụng với H₂SO₄ đặc đun nóng để điều chế khí HCl không màu',
      'Sục khí Cl₂ qua sữa vôi Ca(OH)₂ tạo calcium hypochlorite Ca(ClO)₂ (chất tẩy/sát trùng)',
    ],
    ans: 0,
    misconception: 'Thấy tính oxi hóa F₂ > Cl₂ > Br₂ > I₂ liền viết máy móc F₂ + 2NaCl → 2NaF + Cl₂ trong dung dịch nước!',
    stepByStepHint: [
      'Cl₂ đẩy được Br⁻/I⁻ và Br₂ đẩy được I⁻ trong dung dịch nước bình thường.',
      'Riêng F₂ có tính oxi hóa cực mạnh nên bốc cháy/oxi hóa ngay dung môi nước: 2F₂ + 2H₂O → 4HF + O₂.',
    ],
    coreExplanation: 'Quy tắc halogen mạnh đẩy ion halide yếu hơn chỉ áp dụng từ Cl₂ trở xuống; F₂ phản ứng trực tiếp với H₂O giải phóng O₂ chứ không đẩy được Cl₂ trong dung dịch.',
  },
  {
    id: 'drl_10_59', gameId: 'drill', grade: 10, chapterId: 'k10_c7', difficulty: 3,
    title: 'Ứng dụng & An toàn thực tiễn nhóm Halogen (HF, KIO₃, Javel)',
    topic: 'Ch. 7: Ứng dụng Halogen',
    q: 'Nhận định nào sau đây ĐÚNG khi liên hệ tính chất với ứng dụng thực tiễn của các chất thuộc nhóm Halogen?',
    options: [
      'Dung dịch HF ăn mòn được SiO₂ nên dùng để khắc chữ trên thủy tinh (đựng trong bình nhựa PTFE/PE); KIO₃ trộn vào muối ăn phòng bệnh bướu cổ; NaClO sát trùng/tẩy màu',
      'Nên bảo quản dung dịch HF đặc trong chai thủy tinh dày để giữ nguyên chất lượng lâu dài',
      'AgF kết tủa trắng dày đặc với AgNO₃ nên thường dùng muối NaF nhận biết ion Ag⁺',
      'Từ F₂ đến I₂ nhiệt độ sôi giảm dần vì độ âm điện giảm dần trong nhóm VIIA',
    ],
    ans: 0,
    misconception: 'Quên phương trình 4HF + SiO₂ → SiF₄ + 2H₂O nên đựng HF vào chai thủy tinh, hoặc nhớ nhầm nhiệt độ sôi F₂ → I₂ giảm dần (thực tế tăng dần -188 °C → 184,5 °C nhờ lực van der Waals)!',
    stepByStepHint: [
      'HF tác dụng đặc trưng với SiO₂ (thành phần chính thủy tinh): 4HF + SiO₂ → SiF₄↑ + 2H₂O.',
      'AgF tan trong nước; nhiệt độ sôi F₂ < Cl₂ < Br₂ < I₂ tăng theo khối lượng phân tử và số electron.',
    ],
    coreExplanation: 'Hiểu đúng phản ứng ăn mòn thủy tinh của HF, độ tan đặc biệt của AgF, tính sát trùng của NaClO và vai trò vi lượng iodine (KIO₃) giúp xử lý tốt các câu thực tiễn Hóa 10.',
  },
  {
    id: 'drl_10_71', gameId: 'drill', grade: 10, chapterId: 'k10_c7', difficulty: 4,
    title: 'Điều chế HX từ muối Halide + H₂SO₄ đặc (Bẫy HBr, HI)',
    topic: 'Ch. 7: Tính khử muối Halide & H₂SO₄ đặc',
    q: 'Trong phòng thí nghiệm, có thể điều chế khí HCl bằng cách cho NaCl tinh thể tác dụng với dung dịch H₂SO₄ đặc đun nóng, nhưng KHÔNG thể dùng cách tương tự để điều chế HBr hoặc HI tinh khiết từ NaBr, NaI. Nguyên nhân là gì?',
    options: [
      'Vì ion Br⁻ và I⁻ có tính khử đủ mạnh nên khử trực tiếp H₂SO₄ đặc (S⁺⁶) tạo khí SO₂ (kèm hơi nâu đỏ Br₂) hoặc H₂S/S (kèm hơi tím I₂), làm HBr và HI bị oxi hóa mất',
      'Vì NaBr và NaI hoàn toàn không phản ứng với dung dịch H₂SO₄ đặc ở mọi nhiệt độ',
      'Vì khí HBr và HI kết tủa rắn ngay trong bình cầu không bay hơi ra được',
      'Vì ion Cl⁻ có tính khử mạnh hơn Br⁻ và I⁻ nên NaCl dễ đẩy acid ra hơn',
    ],
    ans: 0,
    misconception: 'Viết máy móc 2NaI + H₂SO₄ (đặc) → Na₂SO₄ + 2HI tương tự NaCl mà quên tính khử tăng mạnh F⁻ < Cl⁻ < Br⁻ < I⁻.',
    stepByStepHint: [
      'HF và HCl hầu như không khử H₂SO₄ đặc nên chỉ xảy ra phản ứng trao đổi tạo khí HF↑ hoặc HCl↑.',
      'Từ HBr (khử S⁺⁶ → SO₂ + Br₂ nâu đỏ) đến HI (khử S⁺⁶ xuống tận S⁰↓ vàng và H₂S mùi trứng thối + I₂ tím), không thu được HBr/HI tinh khiết.',
    ],
    coreExplanation: 'Muối NaF và NaCl phản ứng trao đổi với H₂SO₄ đặc tạo HF/HCl; còn NaBr và NaI tham gia phản ứng oxi hóa – khử mạnh với H₂SO₄ đặc tạo Br₂/SO₂ hoặc I₂/H₂S.',
  },
  {
    id: 'drl_10_72', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c7', difficulty: 3,
    title: 'Thí nghiệm khóa K: Khí Cl₂ khô vs Cl₂ ẩm & Tách Halogen bằng Hexane',
    topic: 'Ch. 7: Thí nghiệm Halogen thực hành',
    q: 'Khi dẫn luồng khí Cl₂ đi qua ống hình trụ có khóa K ở giữa (bên trái đựng giấy màu ẩm, bên phải đặt bình H₂SO₄ đặc hút ẩm nối với mẩu giấy màu khô), kết quả nào ĐÚNG?',
    options: [
      'Mẩu giấy màu ẩm bị mất màu trắng nhanh chóng nhờ HClO sinh ra từ Cl₂ + H₂O, trong khi mẩu giấy màu khô bên phía H₂SO₄ đặc vẫn giữ nguyên màu ban đầu',
      'Cả hai mẩu giấy màu khô và ẩm đều bị mất màu ngay tức khắc do khí Cl₂ trực tiếp phá hủy thuốc nhuộm',
      'Mẩu giấy khô mất màu nhanh hơn vì H₂SO₄ đặc xúc tác cho Cl₂',
      'Cả hai mẩu giấy đều chỉ chuyển sang màu xanh lam giống hồ tinh bột',
    ],
    ans: 0,
    misconception: 'Tưởng khí Cl₂ tự bản thân nó làm mất màu giấy khô mà quên cơ chế tẩy màu là do HClO tạo ra khi Cl₂ gặp nước ẩm!',
    stepByStepHint: [
      'Dung dịch H₂SO₄ đặc hút sạch hơi nước nên sau bình này chỉ còn khí Cl₂ khô.',
      'Cl₂ khô không tạo được HClO nên không tẩy màu được giấy màu khô; ngược lại giấy ẩm có H₂O tạo cân bằng Cl₂ + H₂O ⇌ HCl + HClO (oxi hóa mạnh tẩy màu).',
    ],
    coreExplanation: 'Thí nghiệm khóa K chứng minh tác nhân tẩy trắng trong khí Cl₂ ẩm chính là hypochorous acid (HClO) có tính oxi hóa mạnh chứ không phải phân tử Cl₂ khô.',
  },
  // Bổ sung 4 câu Drill đặc trưng Chương 1 KNTT (NHIỆM VỤ 2)
  {
    id: 'drl_10_60', gameId: 'drill', grade: 10, chapterId: 'k10_c1', difficulty: 2,
    title: 'Đơn vị 1 amu, 3 đồng vị Hydrogen & Tính chất đồng vị',
    topic: 'Ch. 1: Đơn vị amu & Đồng vị',
    q: 'Nhận định nào sau đây ĐÚNG về đơn vị khối lượng nguyên tử (amu) và các đồng vị của cùng một nguyên tố hóa học (ví dụ ¹₁H, ²₁H, ³₁H)?',
    options: [
      '1 amu = 1/12 khối lượng ¹²₆C (≈ 1,6605 × 10⁻²⁷ kg); chỉ ¹₁H không có neutron (²₁H có 1n, ³₁H có 2n); các đồng vị giống nhau về tính chất hóa học nhưng khác nhau về tính chất vật lí',
      '1 amu = 1,6605 × 10⁻²⁴ kg; cả 3 đồng vị ¹₁H, ²₁H, ³₁H đều không chứa neutron trong hạt nhân',
      'Các đồng vị cùng nguyên tố có tính chất vật lí giống hệt nhau nhưng tính chất hóa học khác hẳn nhau',
      'Đồng vị ²₁H và ¹₁H có cùng số neutron nhưng khác số proton',
    ],
    ans: 0,
    misconception: 'Hay nhầm hệ số mũ 10⁻²⁷ kg với 10⁻²⁴ kg (1,6605 × 10⁻²⁴ là theo gam, không phải kilôgam!), hoặc nhầm ngược tính chất đồng vị: cùng vỏ electron nên giống nhau tính chất HÓA HỌC, khác số neutron ⇒ khác tính chất VẬT LÍ!',
    stepByStepHint: [
      'Quy đổi: 1 amu ≈ 1,6605 × 10⁻²⁴ g = 1,6605 × 10⁻²⁷ kg.',
      'Tính chất hóa học phụ thuộc cấu hình electron (giống nhau giữa các đồng vị), còn khối lượng, tỉ khối, t°s phụ thuộc khối lượng hạt nhân (A khác nhau).',
    ],
    coreExplanation: 'Đơn vị khối lượng nguyên tử 1 amu = 1/12 m(¹²₆C) ≈ 1,6605 × 10⁻²⁷ kg; đồng vị cùng nguyên tố có cùng Z (tính chất hóa học giống nhau) nhưng khác N (tính chất vật lí khác nhau).',
  },
  {
    id: 'drl_10_61', gameId: 'drill', grade: 10, chapterId: 'k10_c1', difficulty: 3,
    title: 'Phân biệt Trạng thái cơ bản, Kích thích & Vi phạm Pauli',
    topic: 'Ch. 1: Trạng thái electron & AO',
    q: 'Xét 3 cách biểu diễn cho nguyên tử có Z = 10 (Ne): (1) 1s² 2s² 2p⁶; (2) 1s² 2s² 2p⁵ 3s¹; (3) 1s² 2s³ 2p⁵. Kết luận nào ĐÚNG?',
    options: [
      '(1) là trạng thái cơ bản bền vững nhất; (2) là trạng thái kích thích (hợp lệ, không vi phạm Pauli); (3) là cấu hình viết SAI vì vi phạm nguyên lí Pauli',
      'Cả (2) và (3) đều là trạng thái kích thích hợp lệ của nguyên tử Ne',
      '(2) viết sai vì vi phạm quy tắc Pauli',
      '(3) là trạng thái cơ bản còn (1) là trạng thái bão hòa năng lượng cao',
    ],
    ans: 0,
    misconception: 'Thấy 2p⁵3s¹ chưa lấp đầy 2p liền vội kết luận viết SAI! Thực chất 2p⁵3s¹ hợp lệ ở trạng thái kích thích (e nhận năng lượng nhảy lên mức cao 3s); còn 2s³ nhồi 3 electron vào 1 ô s mới vi phạm nguyên lí Pauli!',
    stepByStepHint: [
      'Nguyên lí Pauli quy định mỗi orbital chứa tối đa 2 electron có chiều tự quay ngược nhau (1s tối đa 2e, 2s tối đa 2e, 2p tối đa 6e).',
      'Nguyên lí vững bền chỉ áp dụng cho trạng thái CƠ BẢN (thấp năng lượng nhất), còn trạng thái KÍCH THÍCH vẫn cho phép electron nhảy lên 3s¹.',
    ],
    coreExplanation: 'Cấu hình sai vật lí là cấu hình vi phạm nguyên lí Pauli (như 2s³, 2p⁷ hoặc 2 mũi tên ↑↑ trong 1 ô), khác hẳn trạng thái kích thích hợp lệ (1s²2s²2p⁵3s¹).',
  },
  {
    id: 'drl_10_62', gameId: 'drill', grade: 10, chapterId: 'k10_c1', difficulty: 4,
    title: 'Xác định số electron hóa trị của Ca, Cr, Mn',
    topic: 'Ch. 1: Electron hóa trị',
    q: 'Số electron hóa trị của các nguyên tử Ca (Z = 20: [Ar]4s²), Cr (Z = 24: [Ar]3d⁵4s¹) và Mn (Z = 25: [Ar]3d⁵4s²) lần lượt là:',
    options: [
      'Ca: 2; Cr: 6; Mn: 7',
      'Ca: 2; Cr: 1; Mn: 2',
      'Ca: 2; Cr: 5; Mn: 5',
      'Ca: 4; Cr: 6; Mn: 7',
    ],
    ans: 0,
    misconception: 'Áp dụng quy tắc "electron hóa trị = e lớp ngoài cùng" (chỉ đúng với nguyên tố họ s, p) cho nguyên tố chuyển tiếp họ d như Cr (chỉ tính 1e) hay Mn (chỉ tính 2e)!',
    stepByStepHint: [
      'Với nguyên tố nhóm A (họ s, p như Ca: [Ar]4s²): số e hóa trị = số e lớp ngoài cùng = 2.',
      'Với kim loại chuyển tiếp họ d có phân lớp (n−1)d CHƯA bão hòa (như Cr: 3d⁵4s¹ = 6e; Mn: 3d⁵4s² = 7e): cả e ở ns và (n−1)d đều là e hóa trị.',
    ],
    coreExplanation: 'Electron hóa trị là những electron có khả năng tham gia hình thành liên kết hóa học: gồm các e lớp ngoài cùng và các e ở phân lớp (n−1)d sát ngoài nếu phân lớp d đó chưa bão hòa (VD Cr có 6e hóa trị, Mn có 7e hóa trị).',
  },
  {
    id: 'drl_10_63', gameId: 'drill', grade: 10, chapterId: 'k10_c1', difficulty: 4,
    title: 'Tổng số hạt cơ bản trong phân tử FeS₂ & K₂O₂',
    topic: 'Ch. 1: Hạt cơ bản trong phân tử',
    q: 'Cho các đồng vị ⁵⁶₂₆Fe, ³²₁₆S, ³⁹₁₉K và ¹⁶₈O. Tổng số hạt proton (p), neutron (n) và electron (e) trong MỘT phân tử quặng pyrite FeS₂ lần lượt là bao nhiêu?',
    options: [
      '58p, 62n, 58e (tổng cộng 178 hạt, trong đó số hạt mang điện bằng 116)',
      '42p, 46n, 42e (chỉ tính 1 Fe + 1 S)',
      '58p, 58n, 58e (coi số neutron bằng số proton ở mọi nguyên tố)',
      '58p, 62n, 60e (tính nhầm sang ion S₂²⁻)',
    ],
    ans: 0,
    misconception: 'Quên nhân 2 với nguyên tử S trong công thức FeS₂, hoặc mặc định số neutron của Fe bằng 26 thay vì 56 − 26 = 30!',
    stepByStepHint: [
      'Nguyên tử ⁵⁶₂₆Fe có 26p, 30n, 26e; mỗi nguyên tử ³²₁₆S có 16p, 16n, 16e.',
      'Trong FeS₂ trung hòa: p = e = 26 + 2×16 = 58 hạt; n = 30 + 2×16 = 62 hạt ⇒ Tổng hạt = 58 + 62 + 58 = 178.',
    ],
    coreExplanation: 'Tổng mỗi loại hạt trong hợp chất AₓBᵧ bằng x·(hạt của A) + y·(hạt của B); trong phân tử trung hòa luôn có Σp = Σe.',
  },
  // Bổ sung 4 câu Drill đặc trưng Chương 2 KNTT (NHIỆM VỤ 2)
  {
    id: 'drl_10_64', gameId: 'drill', grade: 10, chapterId: 'k10_c2', difficulty: 4,
    title: 'Quy tắc Nhóm B (n−1)dˣnsʸ & Ngoại lệ vị trí He, H',
    topic: 'Ch. 2: Vị trí nhóm B & Ngoại lệ BTH',
    q: 'Áp dụng quy tắc xác định nhóm B cho nguyên tố chuyển tiếp có cấu hình electron hóa trị dạng (n−1)dˣnsʸ và ngoại lệ bảng tuần hoàn. Nhận định nào sau đây ĐÚNG?',
    options: [
      'Fe ([Ar]3d⁶4s², x+y = 8) và Ni ([Ar]3d⁸4s², x+y = 10) đều thuộc nhóm VIIIB; Cu (3d¹⁰4s¹, x+y = 11) thuộc nhóm IB; Zn (3d¹⁰4s², x+y = 12) thuộc nhóm IIB; còn He (1s²) là nguyên tố họ s nhưng xếp ở VIIIA',
      'Vì Ni có x + y = 10 nên Ni xếp ở nhóm XB; Zn xếp ở nhóm XIIB',
      'Cu ([Ar]3d¹⁰4s¹) thuộc nhóm IA còn He (1s²) thuộc nhóm IIA giống Mg',
      'Nguyên tố H có 1s¹ nên H là kim loại kiềm tiêu biểu thuộc nhóm IA',
    ],
    ans: 0,
    misconception: 'Lấy thẳng x+y = 10 hoặc 11, 12 làm số nhóm XB, XIB, XIIB hoặc nhìn He 1s² tưởng thuộc nhóm IIA! Nhớ chuẩn IUPAC/KNTT: x+y ∈ {8,9,10} đều gom vào VIIIB (3 cột); 11 là IB; 12 là IIB.',
    stepByStepHint: [
      'Với nguyên tố họ d ((n−1)dˣnsʸ): 3 ≤ x+y ≤ 7 ⇒ nhóm IIIB..VIIB; x+y = 8, 9, 10 ⇒ nhóm VIIIB (cột 8, 9, 10); x+y = 11 ⇒ IB; x+y = 12 ⇒ IIB.',
      'Helium (Z = 2: 1s²) có phân lớp ngoài cùng là s nhưng đã bão hòa 2e như khí hiếm nên xếp ở nhóm VIIIA; Hydrogen là phi kim xếp ở IA.',
    ],
    coreExplanation: 'Quy tắc (x + y) giúp xác định nhanh nhóm của mọi kim loại chuyển tiếp họ d: 8–9–10 thuộc 3 cột của VIIIB, 11 thuộc IB (Cu, Ag, Au), 12 thuộc IIB (Zn, Cd, Hg).',
  },
  {
    id: 'drl_10_65', gameId: 'drill', grade: 10, chapterId: 'k10_c2', difficulty: 4,
    title: 'So sánh bán kính dãy đẳng 18e (S²⁻, Cl⁻, Ar, K⁺, Ca²⁺)',
    topic: 'Ch. 2: Bán kính ion đẳng electron',
    q: 'Cho các hạt đều có 18 electron (cấu hình 1s²2s²2p⁶3s²3p⁶): ₁₆S²⁻, ₁₇Cl⁻, ₁₈Ar, ₁₉K⁺ và ₂₀Ca²⁺. Dãy sắp xếp ĐÚNG theo chiều GIẢM DẦN bán kính là:',
    options: [
      'S²⁻ > Cl⁻ > Ar > K⁺ > Ca²⁺ (tương tự với dãy 10e: N³⁻ > O²⁻ > F⁻ > Ne > Na⁺ > Mg²⁺ > Al³⁺)',
      'Ca²⁺ > K⁺ > Ar > Cl⁻ > S²⁻ (vì điện tích hạt nhân Z tăng dần)',
      'S²⁻ > Cl⁻ > K⁺ > Ca²⁺ > Ar',
      'Ar > Ca²⁺ > K⁺ > Cl⁻ > S²⁻',
    ],
    ans: 0,
    misconception: 'Thấy điện tích dương hạt nhân Z(Ca) = 20 > Z(S) = 16 lại tưởng Ca²⁺ lớn hơn S²⁻! Thực chất cùng số electron (3 lớp vỏ y hệt nhau), hạt nhân Z càng lớn kéo vỏ càng chặt nên bán kính càng NHỎ.',
    stepByStepHint: [
      'Kiểm tra tổng số electron: S²⁻ (16+2), Cl⁻ (17+1), Ar (18), K⁺ (19−1), Ca²⁺ (20−2) đều có 18 electron.',
      'Cùng số e ⇒ Z tăng từ 16 → 20 ⇒ lực hút tĩnh điện hạt nhân lên vỏ tăng mạnh ⇒ bán kính giảm đều: S²⁻ > Cl⁻ > Ar > K⁺ > Ca²⁺.',
    ],
    coreExplanation: 'Với mọi dãy ion và nguyên tử khí hiếm đẳng electron (10e hoặc 18e), bán kính giảm dần khi số hiệu nguyên tử Z tăng; cùng 1 nguyên tố luôn có r(cation) < r(nguyên tử) < r(anion).',
  },
  {
    id: 'drl_10_66', gameId: 'drill', grade: 10, chapterId: 'k10_c2', difficulty: 3,
    title: 'Bẫy Oxide / Hydroxide HÓA TRỊ CAO NHẤT của N, S, Cl',
    topic: 'Ch. 2: Công thức Oxide & Hydroxide cao nhất',
    q: 'Khi áp dụng định luật tuần hoàn để so sánh tính acid của oxide cao nhất và hydroxide cao nhất ứng với N (nhóm VA), S (nhóm VIA) và Cl (nhóm VIIA), cặp công thức nào ĐÚNG chuẩn?',
    options: [
      'N: N₂O₅ & HNO₃ (không phải HNO₂);  S: SO₃ & H₂SO₄ (không phải H₂SO₃);  Cl: Cl₂O₇ & HClO₄ (không phải HClO₃)',
      'N: NO₂ & HNO₂;  S: SO₂ & H₂SO₃;  Cl: Cl₂O₅ & HClO₃',
      'N: NH₃ & HNO₃;  S: H₂S & H₂SO₄;  Cl: HCl & HClO₄',
      'N: N₂O₅ & HNO₃;  S: SO₂ & H₂SO₃;  Cl: Cl₂O₇ & HCl',
    ],
    ans: 0,
    misconception: 'Hay chọn nhầm H₂SO₃ (S⁺⁴), HNO₂ (N⁺³) hay HClO₃ (Cl⁺⁵) — quy luật định luật tuần hoàn chỉ so sánh OXIDE CAO NHẤT & HYDROXIDE CAO NHẤT (số oxi hóa đúng bằng STT nhóm A: +5, +6, +7)!',
    stepByStepHint: [
      'Hóa trị cao nhất với oxygen bằng đúng STT nhóm A: N (VA) = +5, S (VIA) = +6, Cl (VIIA) = +7.',
      'Từ đó viết oxide R₂Oₙ và hydroxide cao nhất tương ứng: HNO₃ (+5), H₂SO₄ (+6), HClO₄ (+7).',
    ],
    coreExplanation: 'Quy luật biến thiên tuần hoàn tính acid chỉ áp dụng chặt chẽ cho oxide cao nhất và hydroxide ứng với hóa trị cao nhất (N⁺⁵: HNO₃; S⁺⁶: H₂SO₄; Cl⁺⁷: HClO₄).',
  },
  {
    id: 'drl_10_67', hidden: true, gameId: 'drill', grade: 10, chapterId: 'k10_c2', difficulty: 4,
    title: 'Ngoại lệ ngược chiều: Hydrohalic acid (HF→HI) vs Acid có oxygen',
    topic: 'Ch. 2: Quy luật tính Acid & Ngoại lệ VIIA',
    q: 'Trong nhóm VIIA từ trên xuống dưới (F → Cl → Br → I), so sánh chiều biến thiên tính acid của 2 dãy sau đây thế nào mới ĐÚNG?',
    options: [
      'Dãy dung dịch hydrohalic acid TĂNG DẦN (HF < HCl < HBr < HI), hoàn toàn NGƯỢC CHIỀU với dãy acid có oxygen cao nhất GIẢM DẦN (HClO₄ > HBrO₄ > HIO₄)',
      'Cả hai dãy đều giảm dần từ F xuống I vì độ âm điện giảm dần',
      'Cả hai dãy đều tăng dần từ F xuống I vì bán kính nguyên tử tăng dần',
      'HF là acid mạnh nhất trong cả hai dãy nhờ F có độ âm điện lớn nhất 3,98',
    ],
    ans: 0,
    misconception: 'Áp dụng máy móc "tính phi kim giảm xuống dưới ⇒ mọi acid đều yếu dần" nên kết luận sai HF mạnh nhất > HCl > HBr > HI!',
    stepByStepHint: [
      'Ở acid có oxygen HXO₄: X nối với O, độ âm điện X giảm từ Cl → Br → I khiến liên kết O–H bớt phân cực ⇒ tính acid GIẢM: HClO₄ > HBrO₄ > HIO₄.',
      'Ở hydrohalic acid HX: H nối trực tiếp với X, bán kính X tăng nhanh từ F → I làm độ bền liên kết H–X giảm mạnh từ 565 xuống 297 kJ/mol ⇒ dễ phân li H⁺ hơn ⇒ tính acid TĂNG: HF < HCl < HBr < HI.',
    ],
    coreExplanation: 'Khác với oxoacid cao nhất (HClO₄ > HBrO₄ > HIO₄ giảm dần theo quy luật tính phi kim), dung dịch HX có tính acid tăng dần HF (acid yếu) < HCl < HBr < HI do liên kết H–X dài và yếu dần.',
  },
  // ==================== BỔ SUNG 12 CÂU HÓA 10 MỚI (MỞ ĐẦU + CH. 1–4) ====================
  {
    id: "drl_10_73",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c0",
    difficulty: 1,
    mode: "choice",
    title: "Đối tượng nghiên cứu của hóa học",
    topic: "Mở đầu",
    q: "Đối tượng nghiên cứu của hóa học là gì?",
    options: [
      "Sự lớn lên, sinh sản và di truyền của các loài sinh vật",
      "Thành phần, cấu trúc, tính chất và sự biến đổi của chất",
      "Chuyển động của các hành tinh và sự hình thành thiên hà",
      "Sự phân bố dân cư, địa hình và khí hậu trên Trái Đất",
    ],
    ans: 1,
    stepByStepHint: [
      "Hóa học tập trung vào chất và sự biến đổi của chất.",
    ],
    coreExplanation: "Hóa học nghiên cứu thành phần, cấu trúc, tính chất, sự biến đổi của các đơn chất và hợp chất, cùng năng lượng đi kèm các quá trình biến đổi đó.",
    misconception: "Nhầm đối tượng của hóa học với đối tượng của sinh học hoặc địa lí.",
  },
  {
    id: "drl_10_74",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c0",
    difficulty: 2,
    mode: "choice",
    title: "Các bước nghiên cứu hóa học",
    topic: "Mở đầu",
    q: "Trình tự nào đúng với các bước của phương pháp nghiên cứu hóa học?",
    options: [
      "Nêu giả thuyết → Viết báo cáo → Xác định vấn đề → Thực hiện nghiên cứu",
      "Thực hiện nghiên cứu → Xác định vấn đề → Viết báo cáo → Nêu giả thuyết",
      "Xác định vấn đề → Nêu giả thuyết → Thực hiện nghiên cứu → Viết báo cáo",
      "Viết báo cáo → Nêu giả thuyết → Thực hiện nghiên cứu → Xác định vấn đề",
    ],
    ans: 2,
    stepByStepHint: [
      "Phải biết cần nghiên cứu điều gì trước khi nêu giả thuyết.",
      "Giả thuyết được kiểm chứng bằng nghiên cứu, sau đó mới báo cáo.",
    ],
    coreExplanation: "Bốn bước: xác định vấn đề nghiên cứu, nêu giả thuyết khoa học, thực hiện nghiên cứu, viết báo cáo và thảo luận kết quả.",
    misconception: "Làm thí nghiệm trước khi xác định vấn đề và nêu giả thuyết.",
  },
  {
    id: "drl_10_75",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c0",
    difficulty: 2,
    mode: "true_false",
    title: "Đúng/Sai: Phương pháp học tập và nghiên cứu hóa học",
    topic: "Mở đầu",
    q: "Đánh giá Đúng hoặc Sai cho mỗi nhận định về việc học tập và nghiên cứu hóa học:",
    statements: [
      {
        id: "a",
        text: "Học hóa học chỉ cần thuộc lí thuyết, không cần quan sát hay làm thí nghiệm.",
        isTrue: false,
        explain: "Sai. Hóa học là môn khoa học thực nghiệm, thí nghiệm giúp kiểm chứng và hiểu lí thuyết.",
      },
      {
        id: "b",
        text: "Quá trình cây xanh chuyển CO₂ và H₂O thành glucose và O₂ có sự biến đổi chất.",
        isTrue: true,
        explain: "Đúng. Có chất mới tạo thành nên đây là biến đổi hóa học.",
      },
      {
        id: "c",
        text: "Nghiên cứu lí thuyết, thực nghiệm và ứng dụng là các phương pháp nghiên cứu hóa học.",
        isTrue: true,
        explain: "Đúng. Ba phương pháp này thường được kết hợp với nhau.",
      },
      {
        id: "d",
        text: "Nước đá tan thành nước lỏng là quá trình tạo ra chất mới.",
        isTrue: false,
        explain: "Sai. Đây là biến đổi vật lí, chất vẫn là H₂O.",
      },
    ],
    stepByStepHint: [
      "Biến đổi hóa học luôn có chất mới tạo thành.",
    ],
    coreExplanation: "Học hóa học cần kết hợp lí thuyết, thực hành và liên hệ thực tế. Chỉ quá trình tạo chất mới là biến đổi hóa học.",
  },
  {
    id: "drl_10_76",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c1",
    difficulty: 2,
    mode: "true_false",
    title: "Đúng/Sai: Hai đồng vị của chlorine",
    topic: "Ch. 1: Cấu tạo nguyên tử",
    q: "Chlorine (Z = 17) trong tự nhiên có hai đồng vị bền là ³⁵₁₇Cl và ³⁷₁₇Cl, nguyên tử khối trung bình là 35,5 (coi nguyên tử khối bằng số khối).",
    statements: [
      {
        id: "a",
        text: "Phần trăm số nguyên tử của ³⁵₁₇Cl là 75%.",
        isTrue: true,
        explain: "Đúng. 35x + 37(1 − x) = 35,5 nên x = 0,75.",
      },
      {
        id: "b",
        text: "Nguyên tử ³⁷₁₇Cl có 18 neutron.",
        isTrue: false,
        explain: "Sai. N = 37 − 17 = 20.",
      },
      {
        id: "c",
        text: "Hai đồng vị có tính chất hóa học rất khác nhau vì khác số khối.",
        isTrue: false,
        explain: "Sai. Chúng có cùng số electron và cấu hình electron nên tính chất hóa học cơ bản giống nhau.",
      },
      {
        id: "d",
        text: "Hai đồng vị có cùng số proton trong hạt nhân.",
        isTrue: true,
        explain: "Đúng. Cả hai đều có 17 proton.",
      },
    ],
    stepByStepHint: [
      "Đồng vị: cùng Z, khác N.",
    ],
    coreExplanation: "Các đồng vị có cùng số proton, khác số neutron, nên tính chất hóa học cơ bản giống nhau.",
  },
  {
    id: "drl_10_77",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c1",
    difficulty: 3,
    mode: "true_false",
    title: "Đúng/Sai: Cấu hình electron của Fe và ion",
    topic: "Ch. 1: Cấu tạo nguyên tử",
    q: "Nguyên tử iron có Z = 26, cấu hình electron [Ar]3d⁶4s².",
    statements: [
      {
        id: "a",
        text: "Ion Fe³⁺ có 5 electron độc thân.",
        isTrue: true,
        explain: "Đúng. Fe³⁺ là [Ar]3d⁵, mỗi AO có 1 electron.",
      },
      {
        id: "b",
        text: "Nguyên tử Fe ở trạng thái cơ bản có 4 electron độc thân.",
        isTrue: true,
        explain: "Đúng. Phân lớp 3d⁶ có 1 AO ghép đôi và 4 AO có 1 electron.",
      },
      {
        id: "c",
        text: "Ion Fe²⁺ có cấu hình electron [Ar]3d⁴4s².",
        isTrue: false,
        explain: "Sai. Fe nhường 2 electron ở phân lớp 4s trước, Fe²⁺ là [Ar]3d⁶.",
      },
      {
        id: "d",
        text: "Lớp electron ngoài cùng của nguyên tử Fe là lớp thứ 4.",
        isTrue: true,
        explain: "Đúng. Lớp ngoài cùng chứa 2 electron 4s².",
      },
    ],
    stepByStepHint: [
      "Khi tạo ion, electron ở lớp ngoài cùng (4s) tách ra trước.",
    ],
    coreExplanation: "Electron điền vào 4s trước 3d, nhưng khi tạo cation thì electron 4s bị tách ra trước.",
  },
  {
    id: "drl_10_78",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c2",
    difficulty: 2,
    mode: "true_false",
    title: "Đúng/Sai: Từ vị trí suy ra tính chất của sulfur",
    topic: "Ch. 2: Bảng tuần hoàn",
    q: "Nguyên tố sulfur (S) ở ô số 16 của bảng tuần hoàn.",
    statements: [
      {
        id: "a",
        text: "Sulfur thuộc chu kì 3, nhóm VIA.",
        isTrue: true,
        explain: "Đúng. Cấu hình [Ne]3s²3p⁴ có 3 lớp electron, 6 electron lớp ngoài cùng.",
      },
      {
        id: "b",
        text: "Oxide ứng với hóa trị cao nhất của sulfur là SO₂.",
        isTrue: false,
        explain: "Sai. Hóa trị cao nhất là VI nên oxide là SO₃.",
      },
      {
        id: "c",
        text: "Tính phi kim của sulfur mạnh hơn chlorine.",
        isTrue: false,
        explain: "Sai. Trong một chu kì, tính phi kim tăng dần theo chiều tăng Z, nên Cl mạnh hơn S.",
      },
      {
        id: "d",
        text: "Hydroxide ứng với hóa trị cao nhất của sulfur là một acid mạnh.",
        isTrue: true,
        explain: "Đúng. Đó là H₂SO₄.",
      },
    ],
    stepByStepHint: [
      "Số lớp electron cho biết chu kì, số electron hóa trị cho biết nhóm.",
    ],
    coreExplanation: "Biết vị trí có thể suy ra cấu hình electron, hóa trị cao nhất và so sánh tính chất với nguyên tố lân cận.",
  },
  {
    id: "drl_10_79",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c2",
    difficulty: 2,
    mode: "true_false",
    title: "Đúng/Sai: Quy luật biến đổi trong chu kì 3",
    topic: "Ch. 2: Bảng tuần hoàn",
    q: "Xét các nguyên tố nhóm A trong chu kì 3, từ Na đến Cl.",
    statements: [
      {
        id: "a",
        text: "Tính acid của hydroxide cao nhất tăng dần từ Si đến Cl.",
        isTrue: true,
        explain: "Đúng. H₂SiO₃ < H₃PO₄ < H₂SO₄ < HClO₄.",
      },
      {
        id: "b",
        text: "Al(OH)₃ là base mạnh vì aluminium là kim loại.",
        isTrue: false,
        explain: "Sai. Al(OH)₃ là hydroxide lưỡng tính, không phải base mạnh.",
      },
      {
        id: "c",
        text: "Bán kính nguyên tử giảm dần.",
        isTrue: true,
        explain: "Đúng. Số lớp electron không đổi, điện tích hạt nhân tăng nên lực hút mạnh dần.",
      },
      {
        id: "d",
        text: "Độ âm điện giảm dần.",
        isTrue: false,
        explain: "Sai. Độ âm điện tăng dần từ 0,93 (Na) đến 3,16 (Cl).",
      },
    ],
    stepByStepHint: [
      "Cùng số lớp electron thì điện tích hạt nhân quyết định lực hút.",
    ],
    coreExplanation: "Trong một chu kì, bán kính giảm, độ âm điện và tính phi kim tăng, tính base của hydroxide giảm, tính acid tăng.",
  },
  {
    id: "drl_10_80",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c3",
    difficulty: 2,
    mode: "true_false",
    title: "Đúng/Sai: Sự tạo thành liên kết ion trong NaCl",
    topic: "Ch. 3: Liên kết hóa học",
    q: "Xét sự tạo thành liên kết trong sodium chloride (Na: Z = 11, Cl: Z = 17).",
    statements: [
      {
        id: "a",
        text: "Nguyên tử Cl nhận 1 electron tạo ion Cl⁻ có cấu hình electron của khí hiếm Ne.",
        isTrue: false,
        explain: "Sai. Cl⁻ có 18 electron, giống Ar.",
      },
      {
        id: "b",
        text: "Tinh thể NaCl rắn dẫn điện tốt.",
        isTrue: false,
        explain: "Sai. Trong tinh thể các ion bị giữ chặt. NaCl dẫn điện khi nóng chảy hoặc tan trong nước.",
      },
      {
        id: "c",
        text: "Liên kết ion được tạo thành bởi lực hút tĩnh điện giữa Na⁺ và Cl⁻.",
        isTrue: true,
        explain: "Đúng. Đó là lực hút giữa các ion mang điện tích trái dấu.",
      },
      {
        id: "d",
        text: "Nguyên tử Na nhường 1 electron tạo ion Na⁺ có cấu hình electron của khí hiếm Ne.",
        isTrue: true,
        explain: "Đúng. Na⁺: 1s²2s²2p⁶.",
      },
    ],
    stepByStepHint: [
      "Đếm số electron của ion rồi so với khí hiếm gần nhất.",
    ],
    coreExplanation: "Kim loại nhường electron, phi kim nhận electron để đạt cấu hình khí hiếm. Các ion trái dấu hút nhau tạo liên kết ion.",
  },
  {
    id: "drl_10_81",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c3",
    difficulty: 2,
    mode: "choice",
    title: "Dãy ion có cùng số electron",
    topic: "Ch. 3: Liên kết hóa học",
    q: "Dãy nào gồm các ion đều có 10 electron?",
    options: [
      "Na⁺, Cl⁻, Mg²⁺, O²⁻",
      "K⁺, Ca²⁺, Cl⁻, S²⁻",
      "O²⁻, F⁻, Na⁺, Mg²⁺",
      "Li⁺, F⁻, Al³⁺, S²⁻",
    ],
    ans: 2,
    stepByStepHint: [
      "Số electron của cation = Z − điện tích; của anion = Z + điện tích.",
    ],
    coreExplanation: "O²⁻ (8 + 2), F⁻ (9 + 1), Na⁺ (11 − 1), Mg²⁺ (12 − 2) đều có 10 electron, cấu hình 1s²2s²2p⁶.",
    misconception: "Cộng và trừ ngược: cation mất electron, anion nhận thêm electron.",
  },
  {
    id: "drl_10_82",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c3",
    difficulty: 3,
    mode: "choice",
    title: "Vì sao MgO nóng chảy cao hơn NaCl",
    topic: "Ch. 3: Liên kết hóa học",
    q: "Nhiệt độ nóng chảy của MgO (2852 °C) cao hơn nhiều so với NaCl (801 °C). Lí do chính là gì?",
    options: [
      "MgO tạo được liên kết hydrogen giữa các ion, còn NaCl thì không",
      "MgO có liên kết cộng hóa trị, còn NaCl có liên kết ion",
      "Khối lượng mol của MgO lớn hơn khối lượng mol của NaCl",
      "Ion Mg²⁺ và O²⁻ có điện tích lớn hơn nên hút nhau mạnh hơn",
    ],
    ans: 3,
    stepByStepHint: [
      "So sánh điện tích của các ion trong hai tinh thể.",
    ],
    coreExplanation: "Lực hút tĩnh điện tăng khi điện tích ion tăng và bán kính ion giảm. Mg²⁺, O²⁻ có điện tích gấp đôi và bán kính nhỏ hơn Na⁺, Cl⁻.",
    misconception: "Dùng khối lượng mol để giải thích, trong khi MgO (40) nhẹ hơn NaCl (58,5).",
  },
  {
    id: "drl_10_83",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c4",
    difficulty: 2,
    mode: "true_false",
    title: "Đúng/Sai: Vai trò các chất khi MnO₂ tác dụng với HCl đặc",
    topic: "Ch. 4: Phản ứng oxi hóa – khử",
    q: "Cho phản ứng: MnO₂ + 4HCl (đặc, đun nóng) → MnCl₂ + Cl₂ + 2H₂O.",
    statements: [
      {
        id: "a",
        text: "Tổng hệ số nguyên, tối giản của các chất trong phương trình là 9.",
        isTrue: true,
        explain: "Đúng. 1 + 4 + 1 + 1 + 2 = 9.",
      },
      {
        id: "b",
        text: "Mỗi nguyên tử Mn nhận 2 electron.",
        isTrue: true,
        explain: "Đúng. Mn⁺⁴ + 2e → Mn⁺².",
      },
      {
        id: "c",
        text: "Cả 4 phân tử HCl đều đóng vai trò chất khử.",
        isTrue: false,
        explain: "Sai. Chỉ 2 HCl bị oxi hóa thành Cl₂, 2 HCl còn lại tạo muối MnCl₂.",
      },
      {
        id: "d",
        text: "MnO₂ là chất oxi hóa.",
        isTrue: true,
        explain: "Đúng. Mn giảm số oxi hóa từ +4 xuống +2.",
      },
    ],
    stepByStepHint: [
      "Xác định số oxi hóa của Mn và Cl trước và sau phản ứng.",
    ],
    coreExplanation: "HCl vừa là chất khử, vừa là môi trường tạo muối.",
  },
  {
    id: "drl_10_84",
    gameId: "drill",
    grade: 10,
    chapterId: "k10_c4",
    difficulty: 3,
    mode: "true_false",
    title: "Đúng/Sai: Phản ứng khử Fe₂O₃ bằng CO",
    topic: "Ch. 4: Phản ứng oxi hóa – khử",
    q: "Trong lò cao xảy ra phản ứng: Fe₂O₃ + 3CO → 2Fe + 3CO₂ (ở nhiệt độ cao).",
    statements: [
      {
        id: "a",
        text: "CO là chất khử.",
        isTrue: true,
        explain: "Đúng. C tăng số oxi hóa từ +2 lên +4.",
      },
      {
        id: "b",
        text: "Khi khử hết 1 mol Fe₂O₃, có 6 mol electron được trao đổi.",
        isTrue: true,
        explain: "Đúng. 2 mol Fe⁺³ nhận 2 × 3 = 6 mol electron.",
      },
      {
        id: "c",
        text: "Quá trình Fe⁺³ → Fe⁰ là quá trình oxi hóa.",
        isTrue: false,
        explain: "Sai. Fe nhận electron nên đây là quá trình khử.",
      },
      {
        id: "d",
        text: "Khử hết 16 g Fe₂O₃ cần 2,479 L khí CO (đkc).",
        isTrue: false,
        explain: "Sai. 0,1 mol Fe₂O₃ cần 0,3 mol CO, tức 7,437 L.",
      },
    ],
    stepByStepHint: [
      "Chất khử nhường electron, số oxi hóa tăng.",
    ],
    coreExplanation: "Fe₂O₃ là chất oxi hóa, CO là chất khử. Tỉ lệ mol Fe₂O₃ : CO = 1 : 3.",
  },
  // Game 9: Vẽ Ô lượng tử (Tab A: 14 nguyên tố Z=6..29 gồm cả Cr, Cu) & Sắp xếp Quy luật BTH (Tab B: 8 bài)
  {
    id: 'orb_10_c', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Carbon (C · Z = 6)',
    symbol: 'C', name: 'Carbon', z: 6, configText: '1s² 2s² 2p²', outerE: 4, unpairedE: 2,
    stepByStepHint: [
      'Điền đủ 2e ghép đôi (↑↓) vào 1s và 2s (hết 4e).',
      'Còn 2e cuối điền vào 2 ô riêng biệt của phân lớp 2p (↑, ↑, trống) theo Quy tắc Hund.'
    ],
    coreExplanation: 'C (Z = 6) có cấu hình 1s² 2s² 2p²: 4 electron lớp ngoài cùng (lớp 2) và 2 electron độc thân ở phân lớp 2p, giải thích hóa trị và khả năng tạo liên kết cộng hóa trị của C.'
  },
  {
    id: 'orb_10_n', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Nitrogen (N · Z = 7)',
    symbol: 'N', name: 'Nitrogen', z: 7, configText: '1s² 2s² 2p³', outerE: 5, unpairedE: 3,
    stepByStepHint: [
      'Điền đầy 1s² (↑↓) và 2s² (↑↓), còn lại 3e cho phân lớp 2p.',
      'Theo Quy tắc Hund, đặt 3 mũi tên ↑ đơn lẻ vào cả 3 ô 2p để đạt số e độc thân tối đa.'
    ],
    coreExplanation: 'N (Z = 7) có phân lớp 2p³ bán bão hòa với 3 electron độc thân cùng chiều spin nên bền tương đối và tạo được 3 liên kết cộng hóa trị (như trong NH₃, N₂).'
  },
  {
    id: 'orb_10_o', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Oxygen (O · Z = 8)',
    symbol: 'O', name: 'Oxygen', z: 8, configText: '1s² 2s² 2p⁴', outerE: 6, unpairedE: 2,
    stepByStepHint: [
      'Điền đầy 1s² và 2s², còn 4e điền vào 3 ô của phân lớp 2p.',
      'Rải 3e độc thân (↑) vào 3 ô trước, sau đó ghép đôi e thứ 4 vào 1 ô → 1 ô ↑↓ và 2 ô ↑.'
    ],
    coreExplanation: 'O (Z = 8) có 6e lớp ngoài cùng (thiếu 2e để đạt octet) và 2e độc thân ở 2p nên thể hiện tính phi kim mạnh, độ âm điện lớn (3,44).'
  },
  {
    id: 'orb_10_f', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Fluorine (F · Z = 9)',
    symbol: 'F', name: 'Fluorine', z: 9, configText: '1s² 2s² 2p⁵', outerE: 7, unpairedE: 1,
    stepByStepHint: [
      'Điền đầy 1s² và 2s², còn 5e cho 3 ô của phân lớp 2p.',
      '2p⁵ gồm 2 ô ghép đôi (↑↓) và đúng 1 ô chứa electron độc thân (↑).'
    ],
    coreExplanation: 'F (Z = 9) thuộc nhóm VIIA (7e lớp ngoài cùng), chỉ còn 1e độc thân và bán kính nhỏ nên hút electron cực mạnh — phi kim mạnh nhất bảng tuần hoàn.'
  },
  {
    id: 'orb_10_ne', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Neon (Ne · Z = 10)',
    symbol: 'Ne', name: 'Neon (Khí hiếm)', z: 10, configText: '1s² 2s² 2p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Điền đầy hoàn toàn 1s² (2e), 2s² (2e) và cả 3 ô 2p⁶ (6e).',
      'Tất cả electron đều đã ghép đôi → 8e lớp ngoài cùng, 0e độc thân.'
    ],
    coreExplanation: 'Ne (Z = 10) có lớp vỏ ngoài cùng bão hòa bền vững 2s² 2p⁶ (octet) và không có electron độc thân nên trơ về mặt hóa học (khí hiếm nhóm VIIIA).'
  },
  {
    id: 'orb_10_na', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Sodium (Na · Z = 11)',
    symbol: 'Na', name: 'Sodium', z: 11, configText: '1s² 2s² 2p⁶ 3s¹', outerE: 1, unpairedE: 1,
    stepByStepHint: [
      'Điền kín lớp 1 (1s²) và lớp 2 (2s² 2p⁶) hết đúng 10e (cấu hình khí hiếm Ne).',
      'Electron thứ 11 điền đơn lẻ (↑) vào ô lượng tử 3s.'
    ],
    coreExplanation: 'Na (Z = 11) chỉ có 1e lớp ngoài cùng (3s¹) nằm xa hạt nhân và bị chắn mạnh nên rất dễ nhường 1e tạo cation Na⁺ bền vững — kim loại kiềm mạnh.'
  },
  {
    id: 'orb_10_mg', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Magnesium (Mg · Z = 12)',
    symbol: 'Mg', name: 'Magnesium', z: 12, configText: '1s² 2s² 2p⁶ 3s²', outerE: 2, unpairedE: 0,
    stepByStepHint: [
      'Điền kín lớp 1 và lớp 2 (10e).',
      '2e cuối cùng ghép đôi (↑↓) vào phân lớp 3s → 2e lớp ngoài cùng, 0e độc thân.'
    ],
    coreExplanation: 'Mg (Z = 12) thuộc nhóm IIA (kim loại kiềm thổ), có 2e ở phân lớp 3s² dễ nhường để đạt cấu hình bền khí hiếm Ne (tạo ion Mg²⁺).'
  },
  {
    id: 'orb_10_al', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Aluminium (Al · Z = 13)',
    symbol: 'Al', name: 'Aluminium', z: 13, configText: '1s² 2s² 2p⁶ 3s² 3p¹', outerE: 3, unpairedE: 1,
    stepByStepHint: [
      'Điền đầy 1s², 2s², 2p⁶, 3s² (12e).',
      'Electron thứ 13 điền đơn lẻ (↑) vào 1 ô của phân lớp 3p → 3e lớp ngoài cùng, 1e độc thân.'
    ],
    coreExplanation: 'Al (Z = 13) có cấu hình lớp ngoài cùng 3s² 3p¹ (3e hóa trị), dễ nhường 3e tạo cation Al³⁺ bền vững.'
  },
  {
    id: 'orb_10_p', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Phosphorus (P · Z = 15)',
    symbol: 'P', name: 'Phosphorus', z: 15, configText: '1s² 2s² 2p⁶ 3s² 3p³', outerE: 5, unpairedE: 3,
    stepByStepHint: [
      'Điền đầy 1s², 2s², 2p⁶, 3s² (12e).',
      'Còn 3e rải đều vào 3 ô của phân lớp 3p (↑, ↑, ↑) theo Quy tắc Hund.'
    ],
    coreExplanation: 'P (Z = 15) có cấu hình lớp ngoài cùng 3s² 3p³ (5e lớp ngoài cùng, 3e độc thân) tương tự N, thuộc nhóm VA nhưng có thêm phân lớp 3d trống.'
  },
  {
    id: 'orb_10_s', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Sulfur (S · Z = 16)',
    symbol: 'S', name: 'Sulfur', z: 16, configText: '1s² 2s² 2p⁶ 3s² 3p⁴', outerE: 6, unpairedE: 2,
    stepByStepHint: [
      'Điền đầy 1s², 2s², 2p⁶, 3s² (12e), còn 4e vào 3 ô phân lớp 3p.',
      'Phân lớp 3p⁴ gồm 1 ô ghép đôi (↑↓) và 2 ô chứa electron độc thân (↑).'
    ],
    coreExplanation: 'S (Z = 16) có 6e lớp ngoài cùng (nhóm VIA) và 2e độc thân ở trạng thái cơ bản; nhờ còn phân lớp 3d trống nên có thể đạt cộng hóa trị IV hoặc VI ở trạng thái kích thích.'
  },
  {
    id: 'orb_10_cl', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Chlorine (Cl · Z = 17)',
    symbol: 'Cl', name: 'Chlorine', z: 17, configText: '1s² 2s² 2p⁶ 3s² 3p⁵', outerE: 7, unpairedE: 1,
    stepByStepHint: [
      'Điền đầy 1s² → 3s² (12e), còn 5e cho 3 ô của phân lớp 3p.',
      '3p⁵ gồm 2 ô ghép đôi (↑↓) và 1 ô độc thân (↑) → 7e lớp ngoài cùng, 1e độc thân.'
    ],
    coreExplanation: 'Cl (Z = 17) thuộc nhóm VIIA (Halogen), chỉ thiếu 1 electron để đạt octet bền vững nên có độ âm điện lớn (3,16) và tính oxi hóa mạnh.'
  },
  {
    id: 'orb_10_k', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Potassium (K · Z = 19)',
    symbol: 'K', name: 'Potassium (Kali)', z: 19, configText: '[Ar] 4s¹', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹', outerE: 1, unpairedE: 1,
    stepByStepHint: [
      'Điền đầy 1s² → 3p⁶ (18e, lõi [Ar]).',
      'Theo mức năng lượng, electron thứ 19 điền vào 4s (n+l = 4) trước 3d (n+l = 5) → 4s¹ (1e lớp ngoài cùng, 1e độc thân).'
    ],
    coreExplanation: 'K (Z = 19) có cấu hình [Ar] 4s¹ vì phân lớp 4s có mức năng lượng thấp hơn 3d khi các AO còn trống. K thuộc chu kì 4, nhóm IA (kim loại kiềm mạnh).'
  },
  {
    id: 'orb_10_ca', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Calcium (Ca · Z = 20)',
    symbol: 'Ca', name: 'Calcium (Canxi)', z: 20, configText: '[Ar] 4s²', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s²', outerE: 2, unpairedE: 0,
    stepByStepHint: [
      'Điền kín 1s² → 3p⁶ (18e, lõi [Ar]).',
      '2e cuối ghép đôi (↑↓) vào phân lớp 4s → 4s² (2e lớp ngoài cùng, 0e độc thân).'
    ],
    coreExplanation: 'Ca (Z = 20) điền đầy 4s² trước khi bắt đầu điền vào 3d: [Ar] 4s² (2e lớp ngoài cùng, 0e độc thân, kim loại kiềm thổ nhóm IIA).'
  },
  {
    id: 'orb_10_sc', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Scandium (Sc · Z = 21)',
    symbol: 'Sc', name: 'Scandium (Nguyên tố d đầu tiên)', z: 21, configText: '[Ar] 3d¹ 4s²', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹ 4s²', outerE: 2, unpairedE: 1,
    stepByStepHint: [
      'Điền theo mức năng lượng: 1s² → 3p⁶ (18e) → 4s² (20e) → e thứ 21 bắt đầu vào phân lớp 3d (↑).',
      'Khi viết cấu hình theo lớp, chuyển 3d¹ về lớp 3: [Ar] 3d¹ 4s² ⇒ lớp ngoài cùng là lớp 4 (4s² → 2e, 1e độc thân ở 3d).'
    ],
    coreExplanation: 'Sc (Z = 21) là nguyên tố họ d đầu tiên: điền 4s² trước rồi mới sang 3d¹, nhưng khi viết cấu hình theo lớp phải xếp [Ar] 3d¹ 4s² (2e lớp ngoài cùng ở 4s², 1e độc thân ở 3d¹).'
  },
  {
    id: 'orb_10_cr', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Chromium (Cr · Z = 24 · Nâng cao)',
    symbol: 'Cr', name: 'Chromium (Bán bão hòa 3d⁵ 4s¹)', z: 24, configText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵ 4s¹', outerE: 1, unpairedE: 6,
    stepByStepHint: [
      'Ngoại lệ bán bão hòa bền: sau 3p⁶ (18e), thay vì 4s² 3d⁴, 1e từ 4s nhảy sang 3d để đạt 4s¹ 3d⁵!',
      'Đặt 1e (↑) ở ô 4s và 5e độc thân (↑) vào cả 5 ô 3d ⇒ 1e lớp ngoài cùng, 6e độc thân.'
    ],
    coreExplanation: 'Cr (Z = 24) có cấu hình đặc biệt [Ar] 3d⁵ 4s¹ vì phân lớp 3d⁵ bán bão hòa (cả 5 AO đều có 1e cùng chiều spin) có năng lượng thấp và bền vững hơn 3d⁴ 4s².'
  },
  {
    id: 'orb_10_mn', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Manganese (Mn · Z = 25)',
    symbol: 'Mn', name: 'Manganese (3d⁵ 4s²)', z: 25, configText: '[Ar] 3d⁵ 4s²', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵ 4s²', outerE: 2, unpairedE: 5,
    stepByStepHint: [
      'Điền đầy 1s² → 3p⁶ (18e) và 4s² (20e).',
      'Còn 5e rải đều vào 5 ô của phân lớp 3d (↑ | ↑ | ↑ | ↑ | ↑) theo Quy tắc Hund → 2e lớp ngoài cùng (4s²), 5e độc thân.'
    ],
    coreExplanation: 'Mn (Z = 25) có cấu hình [Ar] 3d⁵ 4s² với phân lớp 3d⁵ bán bão hòa và 4s² đầy; khi tạo ion Mn²⁺, Mn mất 2e ở 4s² trước để còn [Ar] 3d⁵ bền vững.'
  },
  {
    id: 'orb_10_fe', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Iron (Fe · Z = 26)',
    symbol: 'Fe', name: 'Iron (Sắt)', z: 26, configText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁶ 4s²', outerE: 2, unpairedE: 4,
    stepByStepHint: [
      'Điền đầy 1s² → 3p⁶ (18e), sau đó theo mức năng lượng phải điền đầy 4s² (↑↓) trước khi sang 3d!',
      'Còn 6e điền vào 5 ô 3d theo Quy tắc Hund: 1 ô ghép đôi (↑↓) và 4 ô độc thân (↑). Lớp ngoài cùng là lớp 4 (4s² → 2e).'
    ],
    coreExplanation: 'Fe (Z = 26) là nguyên tố họ d: mức năng lượng 4s thấp hơn 3d nên điền 4s² trước rồi 3d⁶ (4e độc thân); khi mất e sẽ nhường từ lớp ngoài cùng 4s² trước tạo Fe²⁺, rồi mất tiếp 1e ở 3d tạo Fe³⁺ (3d⁵ bán bão hòa).'
  },
  {
    id: 'orb_10_cu', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Copper (Cu · Z = 29 · Nâng cao)',
    symbol: 'Cu', name: 'Copper (Bão hòa 3d¹⁰ 4s¹)', z: 29, configText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s¹', outerE: 1, unpairedE: 1,
    stepByStepHint: [
      'Ngoại lệ bão hòa bền: sau 3p⁶ (18e), thay vì 4s² 3d⁹, 1e từ 4s chuyển sang 3d để đạt 4s¹ 3d¹⁰!',
      'Đặt 1e (↑) ở ô 4s và điền đầy cả 5 ô 3d (↑↓) ⇒ 1e lớp ngoài cùng, 1e độc thân.'
    ],
    coreExplanation: 'Cu (Z = 29) có cấu hình đặc biệt [Ar] 3d¹⁰ 4s¹ vì phân lớp 3d¹⁰ bão hòa hoàn toàn tạo trạng thái đối xứng cầu rất bền vững về mặt năng lượng.'
  },
  {
    id: 'orb_10_zn', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Zinc (Zn · Z = 30)',
    symbol: 'Zn', name: 'Zinc (Kẽm · 3d¹⁰ 4s²)', z: 30, configText: '[Ar] 3d¹⁰ 4s²', fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s²', outerE: 2, unpairedE: 0,
    stepByStepHint: [
      'Điền đầy 1s² → 3p⁶ (18e), 4s² (20e) và ghép đôi kín cả 5 ô của 3d¹⁰ (30e).',
      'Cấu hình theo lớp: [Ar] 3d¹⁰ 4s² ⇒ 2e lớp ngoài cùng (4s²), 0e độc thân.'
    ],
    coreExplanation: 'Zn (Z = 30) có cả 3d¹⁰ và 4s² đều bão hòa nên không có electron độc thân (nghịch từ); khi tạo Zn²⁺, Zn mất 2e ở 4s² trước để đạt cấu hình bền [Ar] 3d¹⁰.'
  },
  {
    id: 'orb_10_ge', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    title: 'Ô lượng tử: Germanium (Ge · Z = 32)',
    symbol: 'Ge', name: 'Germanium (4s → 3d → 4p)', z: 32,
    configText: '[Ar] 3d¹⁰ 4s² 4p²',
    fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p²',
    fillingOrderText: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p²',
    outerE: 4, unpairedE: 2,
    stepByStepHint: [
      'Điền theo mức năng lượng (Aufbau): 1s² 2s² 2p⁶ 3s² 3p⁶ (18e) → 4s² (20e) → 3d¹⁰ (30e) → còn 2e cuối vào phân lớp 4p.',
      'Theo Quy tắc Hund, đặt 2e cuối vào 2 ô riêng biệt của phân lớp 4p (↑ | ↑ | trống) → 2e độc thân.',
      'Khi viết cấu hình theo lớp, chuyển 3d¹⁰ vào lớp 3: [Ar] 3d¹⁰ 4s² 4p² ⇒ lớp ngoài cùng (lớp 4) có 2 + 2 = 4 electron.'
    ],
    coreExplanation: 'Ge (Z = 32) điền theo thứ tự năng lượng 4s² → 3d¹⁰ → 4p², nhưng khi viết cấu hình theo lớp phải gom 3d¹⁰ về lớp 3: [Ar] 3d¹⁰ 4s² 4p². Lớp ngoài cùng là lớp 4 gồm cả 4s² và 4p² (tổng 4e ngoài cùng, 2e độc thân ở 4p²).'
  },
  {
    id: 'orb_10_as', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    title: 'Ô lượng tử: Arsenic (As · Z = 33)',
    symbol: 'As', name: 'Arsenic (4p³ bán bão hòa)', z: 33,
    configText: '[Ar] 3d¹⁰ 4s² 4p³',
    fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p³',
    fillingOrderText: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p³',
    outerE: 5, unpairedE: 3,
    stepByStepHint: [
      'Điền theo mức năng lượng: 1s² → 3p⁶ (18e) → 4s² (20e) → 3d¹⁰ (30e) → còn 3e cuối vào 4p.',
      'Theo Quy tắc Hund, rải đều 3e vào 3 ô của 4p (↑ | ↑ | ↑) → 3e độc thân; lớp 4 ngoài cùng có 4s² + 4p³ = 5e.'
    ],
    coreExplanation: 'As (Z = 33) có cấu hình [Ar] 3d¹⁰ 4s² 4p³ (thuộc chu kì 4, nhóm VA tương tự N, P): lớp ngoài cùng n = 4 gồm 4s² và 4p³ (5e lớp ngoài cùng, 3e độc thân).'
  },
  {
    id: 'orb_10_br', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    title: 'Ô lượng tử: Bromine (Br · Z = 35)',
    symbol: 'Br', name: 'Bromine (Halogen chu kì 4)', z: 35,
    configText: '[Ar] 3d¹⁰ 4s² 4p⁵',
    fullConfigText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d¹⁰ 4s² 4p⁵',
    fillingOrderText: '1s² 2s² 2p⁶ 3s² 3p⁶ 4s² 3d¹⁰ 4p⁵',
    outerE: 7, unpairedE: 1,
    stepByStepHint: [
      'Điền kín 1s² → 3p⁶ (18e) → 4s² (20e) → 3d¹⁰ (30e) → còn 5e cho 3 ô phân lớp 4p.',
      '4p⁵ gồm 2 ô ghép đôi (↑↓) và 1 ô độc thân (↑) → lớp ngoài cùng (lớp 4) có 4s² + 4p⁵ = 7e, 1e độc thân.'
    ],
    coreExplanation: 'Br (Z = 35) có cấu hình [Ar] 3d¹⁰ 4s² 4p⁵ thuộc nhóm VIIA (Halogen): lớp ngoài cùng là lớp 4 có 7e (4s² 4p⁵) và 1e độc thân ở 4p, dễ nhận thêm 1e tạo Br⁻.'
  },
  // Tab A (Mở rộng Ion): 5 Cation nhóm A + 5 Anion nhóm A (Lớp 10, độ khó 2–3)
  {
    id: 'orb_10_ion_na_p', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    topicId: 'k10_ion_ao', topicName: 'Ch. 1: Cấu hình & Ô lượng tử Ion', difficulty: 2,
    title: 'Ô lượng tử Ion: Cation Sodium (Na⁺ · Z = 11)',
    symbol: 'Na⁺', name: 'Ion Sodium', z: 11, charge: 1, ionGroup: 'cation_a', targetElectrons: 10,
    configText: '1s² 2s² 2p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử Na (Z = 11) có 11e: 1s² 2s² 2p⁶ 3s¹.',
      'Để tạo cation Na⁺, Na nhường đi 1e ở phân lớp ngoài cùng 3s¹ → còn 10e (1s² 2s² 2p⁶).'
    ],
    coreExplanation: 'Na⁺ có 11 − 1 = 10 electron, đạt cấu hình bền vững của khí hiếm Neon (1s² 2s² 2p⁶) với 8e lớp ngoài cùng (lớp 2) và 0e độc thân.',
    misconception: 'Quên trừ 1e nhường đi của cation Na⁺ (điền nhầm 11e như nguyên tử Na trung hòa).'
  },
  {
    id: 'orb_10_ion_mg_2p', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    topicId: 'k10_ion_ao', topicName: 'Ch. 1: Cấu hình & Ô lượng tử Ion', difficulty: 2,
    title: 'Ô lượng tử Ion: Cation Magnesium (Mg²⁺ · Z = 12)',
    symbol: 'Mg²⁺', name: 'Ion Magnesium', z: 12, charge: 2, ionGroup: 'cation_a', targetElectrons: 10,
    configText: '1s² 2s² 2p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử Mg (Z = 12) có cấu hình 1s² 2s² 2p⁶ 3s².',
      'Tạo cation Mg²⁺ bằng cách nhường 2e lớp ngoài cùng (3s²) → còn 12 − 2 = 10e: 1s² 2s² 2p⁶.'
    ],
    coreExplanation: 'Ion Mg²⁺ có vỏ electron bền vững giống khí hiếm Ne (1s² 2s² 2p⁶), toàn bộ orbital đã ghép đôi (8e lớp ngoài cùng, 0e độc thân).',
    misconception: 'Quên nhường 2 electron khi tạo cation Mg²⁺.'
  },
  {
    id: 'orb_10_ion_al_3p', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    topicId: 'k10_ion_ao', topicName: 'Ch. 1: Cấu hình & Ô lượng tử Ion', difficulty: 2,
    title: 'Ô lượng tử Ion: Cation Aluminium (Al³⁺ · Z = 13)',
    symbol: 'Al³⁺', name: 'Ion Aluminium', z: 13, charge: 3, ionGroup: 'cation_a', targetElectrons: 10,
    configText: '1s² 2s² 2p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử Al (Z = 13) có cấu hình 1s² 2s² 2p⁶ 3s² 3p¹.',
      'Nhường hết 3e lớp ngoài cùng (3s² 3p¹) để tạo Al³⁺ → còn 13 − 3 = 10e: 1s² 2s² 2p⁶.'
    ],
    coreExplanation: 'Ba ion Na⁺, Mg²⁺, Al³⁺ cùng là hệ đẳng electron (10e) giống cấu hình khí hiếm Ne (1s² 2s² 2p⁶), có 8e ở lớp ngoài cùng n = 2.',
    misconception: 'Nhường thiếu electron (chỉ bỏ 3p¹ mà giữ lại 3s²) hoặc quên trừ 3e ở cation Al³⁺.'
  },
  {
    id: 'orb_10_ion_k_p', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    topicId: 'k10_ion_ao', topicName: 'Ch. 1: Cấu hình & Ô lượng tử Ion', difficulty: 2,
    title: 'Ô lượng tử Ion: Cation Potassium (K⁺ · Z = 19)',
    symbol: 'K⁺', name: 'Ion Potassium', z: 19, charge: 1, ionGroup: 'cation_a', targetElectrons: 18,
    configText: '1s² 2s² 2p⁶ 3s² 3p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử K (Z = 19) có cấu hình 1s² 2s² 2p⁶ 3s² 3p⁶ 4s¹.',
      'Nhường 1e ở phân lớp 4s¹ → K⁺ còn 18e: điền kín từ 1s² đến 3p⁶ (ô 4s để trống).'
    ],
    coreExplanation: 'K⁺ (18e) đạt cấu hình bền vững của khí hiếm Argon ([Ar] = 1s² 2s² 2p⁶ 3s² 3p⁶), có 8e ở lớp ngoài cùng n = 3 và 0e độc thân.',
    misconception: 'Điền nhầm 19e vào cả phân lớp 4s¹ như nguyên tử K trung hòa.'
  },
  {
    id: 'orb_10_ion_ca_2p', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    topicId: 'k10_ion_ao', topicName: 'Ch. 1: Cấu hình & Ô lượng tử Ion', difficulty: 2,
    title: 'Ô lượng tử Ion: Cation Calcium (Ca²⁺ · Z = 20)',
    symbol: 'Ca²⁺', name: 'Ion Calcium', z: 20, charge: 2, ionGroup: 'cation_a', targetElectrons: 18,
    configText: '1s² 2s² 2p⁶ 3s² 3p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử Ca (Z = 20) có cấu hình 1s² 2s² 2p⁶ 3s² 3p⁶ 4s².',
      'Khi tạo Ca²⁺, Ca nhường 2e ở 4s² → còn 20 − 2 = 18e (1s² 2s² 2p⁶ 3s² 3p⁶, để trống 4s).'
    ],
    coreExplanation: 'Ca²⁺ mất toàn bộ phân lớp 4s² nên lớp ngoài cùng trở thành lớp 3 (3s² 3p⁶ có 8e), đạt cấu hình bền vững khí hiếm Ar.',
    misconception: 'Quên bỏ 2e ở ô 4s khi tạo ion Ca²⁺.'
  },
  {
    id: 'orb_10_ion_f_m', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    topicId: 'k10_ion_ao', topicName: 'Ch. 1: Cấu hình & Ô lượng tử Ion', difficulty: 2,
    title: 'Ô lượng tử Ion: Anion Fluoride (F⁻ · Z = 9)',
    symbol: 'F⁻', name: 'Ion Fluoride', z: 9, charge: -1, ionGroup: 'anion_a', targetElectrons: 10,
    configText: '1s² 2s² 2p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử F (Z = 9) có 9e: 1s² 2s² 2p⁵ (thiếu 1e để đạt octet).',
      'F nhận thêm 1e vào ô độc thân còn lại ở phân lớp 2p → F⁻ có 9 + 1 = 10e (1s² 2s² 2p⁶).'
    ],
    coreExplanation: 'Khi nhận 1e tạo anion F⁻, phân lớp 2p⁵ ghép đủ cặp thành 2p⁶ bão hòa bền vững (8e lớp ngoài cùng, 0e độc thân).',
    misconception: 'Hiểu nhầm điện tích âm (−1) là trừ đi 1e thành 8e hoặc giữ nguyên 9e.'
  },
  {
    id: 'orb_10_ion_o_2m', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    topicId: 'k10_ion_ao', topicName: 'Ch. 1: Cấu hình & Ô lượng tử Ion', difficulty: 2,
    title: 'Ô lượng tử Ion: Anion Oxide (O²⁻ · Z = 8)',
    symbol: 'O²⁻', name: 'Ion Oxide', z: 8, charge: -2, ionGroup: 'anion_a', targetElectrons: 10,
    configText: '1s² 2s² 2p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử O (Z = 8) có cấu hình 1s² 2s² 2p⁴ (còn 2e độc thân ở 2p).',
      'Nhận thêm 2e lấp đầy phân lớp 2p → O²⁻ có 8 + 2 = 10e (1s² 2s² 2p⁶).'
    ],
    coreExplanation: 'Anion O²⁻ nhận thêm 2 electron vào phân lớp 2p để đạt cấu hình khí hiếm Ne bền vững (8e lớp ngoài cùng, không còn e độc thân).',
    misconception: 'Quên cộng thêm 2 electron nhận vào (chỉ điền 8e như nguyên tử O hoặc trừ nhầm thành 6e).'
  },
  {
    id: 'orb_10_ion_n_3m', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    topicId: 'k10_ion_ao', topicName: 'Ch. 1: Cấu hình & Ô lượng tử Ion', difficulty: 3,
    title: 'Ô lượng tử Ion: Anion Nitride (N³⁻ · Z = 7)',
    symbol: 'N³⁻', name: 'Ion Nitride', z: 7, charge: -3, ionGroup: 'anion_a', targetElectrons: 10,
    configText: '1s² 2s² 2p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử N (Z = 7) có 5e lớp ngoài cùng (2s² 2p³).',
      'N nhận thêm 3e vào phân lớp 2p để đạt octet → N³⁻ có 7 + 3 = 10e (1s² 2s² 2p⁶).'
    ],
    coreExplanation: 'Anion N³⁻ hoàn thiện phân lớp 2p³ thành 2p⁶ (10e giống Ne), nhờ đó có 8 electron lớp ngoài cùng và 0 electron độc thân.',
    misconception: 'Điền theo nguyên tử N trung hòa (7e) hoặc tính sai 7 − 3 = 4e.'
  },
  {
    id: 'orb_10_ion_cl_m', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    topicId: 'k10_ion_ao', topicName: 'Ch. 1: Cấu hình & Ô lượng tử Ion', difficulty: 2,
    title: 'Ô lượng tử Ion: Anion Chloride (Cl⁻ · Z = 17)',
    symbol: 'Cl⁻', name: 'Ion Chloride', z: 17, charge: -1, ionGroup: 'anion_a', targetElectrons: 18,
    configText: '1s² 2s² 2p⁶ 3s² 3p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử Cl (Z = 17) có cấu hình 1s² 2s² 2p⁶ 3s² 3p⁵.',
      'Nhận thêm 1e lấp đầy ô cuối của phân lớp 3p → Cl⁻ có 17 + 1 = 18e (1s² 2s² 2p⁶ 3s² 3p⁶).'
    ],
    coreExplanation: 'Anion Cl⁻ đạt cấu hình bão hòa khí hiếm Argon (3s² 3p⁶) với 8e lớp ngoài cùng n = 3 và 0 electron độc thân.',
    misconception: 'Quên cộng 1e nhận vào ở anion Cl⁻ (giữ nguyên 17e với 3p⁵).'
  },
  {
    id: 'orb_10_ion_s_2m', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1',
    topicId: 'k10_ion_ao', topicName: 'Ch. 1: Cấu hình & Ô lượng tử Ion', difficulty: 3,
    title: 'Ô lượng tử Ion: Anion Sulfide (S²⁻ · Z = 16)',
    symbol: 'S²⁻', name: 'Ion Sulfide', z: 16, charge: -2, ionGroup: 'anion_a', targetElectrons: 18,
    configText: '1s² 2s² 2p⁶ 3s² 3p⁶', outerE: 8, unpairedE: 0,
    stepByStepHint: [
      'Nguyên tử S (Z = 16) có cấu hình 1s² 2s² 2p⁶ 3s² 3p⁴ (có 2e độc thân ở 3p).',
      'Nhận thêm 2e vào 3p → S²⁻ có 16 + 2 = 18e (1s² 2s² 2p⁶ 3s² 3p⁶).'
    ],
    coreExplanation: 'S²⁻ nhận 2 electron để ghép đôi nốt 2 ô 3p, tạo vỏ 18e bền vững giống khí hiếm Ar (cũng đẳng electron với Cl⁻, K⁺, Ca²⁺).',
    misconception: 'Quên nhận 2e cho anion S²⁻ hoặc xếp nhầm electron sang 4s.'
  },
  // Tab B: 8 bài sắp xếp Quy luật Bảng tuần hoàn
  {
    id: 'trd_10_1', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c2', title: 'Quy luật BTH: Bán kính nguyên tử (Chu kì 2)',
    property: 'Bán kính nguyên tử TĂNG DẦN',
    prompt: 'Sắp xếp các nguyên tố chu kì 2 sau theo chiều BÁN KÍNH NGUYÊN TỬ TĂNG DẦN (từ nhỏ nhất → lớn nhất):',
    pool: ['C (Z=6)', 'N (Z=7)', 'O (Z=8)', 'F (Z=9)'],
    correctOrder: ['F (Z=9)', 'O (Z=8)', 'N (Z=7)', 'C (Z=6)'],
    stepByStepHint: [
      'Cả 4 nguyên tố C, N, O, F đều thuộc cùng chu kì 2 (có 2 lớp electron).',
      'Trong một chu kì, từ trái sang phải (Z tăng), điện tích hạt nhân tăng hút vỏ e chặt hơn ⇒ bán kính GIẢM dần.'
    ],
    coreExplanation: 'Cùng số lớp electron nhưng điện tích hạt nhân tăng từ C (+6) đến F (+9) làm lực hút tĩnh điện lên lớp vỏ tăng mạnh, kéo bán kính nguyên tử thu nhỏ dần (r_F < r_O < r_N < r_C).'
  },
  {
    id: 'trd_10_2', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c2', title: 'Quy luật BTH: Độ âm điện (Chu kì 3)',
    property: 'Độ âm điện TĂNG DẦN',
    prompt: 'Sắp xếp các nguyên tố chu kì 3 sau theo chiều ĐỘ ÂM ĐIỆN TĂNG DẦN:',
    pool: ['Cl (Z=17)', 'Na (Z=11)', 'Al (Z=13)', 'Mg (Z=12)'],
    correctOrder: ['Na (Z=11)', 'Mg (Z=12)', 'Al (Z=13)', 'Cl (Z=17)'],
    stepByStepHint: [
      'Xếp các nguyên tố theo thứ tự tăng dần số hiệu Z trong cùng chu kì 3: Na → Mg → Al → Cl.',
      'Trong một chu kì từ trái sang phải, độ âm điện TĂNG dần.'
    ],
    coreExplanation: 'Từ trái sang phải trong chu kì 3, bán kính nguyên tử giảm và điện tích hạt nhân tăng nên khả năng hút cặp electron liên kết (độ âm điện) tăng dần từ Na (0,93) đến Cl (3,16).'
  },
  {
    id: 'trd_10_3', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c2', title: 'Quy luật BTH: Tính kim loại tăng dần',
    property: 'Tính kim loại TĂNG DẦN',
    prompt: 'Sắp xếp các kim loại sau theo chiều TÍNH KIM LOẠI TĂNG DẦN:',
    pool: ['K (Z=19)', 'Al (Z=13)', 'Na (Z=11)', 'Mg (Z=12)'],
    correctOrder: ['Al (Z=13)', 'Mg (Z=12)', 'Na (Z=11)', 'K (Z=19)'],
    stepByStepHint: [
      'Trong chu kì 3 (Na, Mg, Al): đi từ trái sang phải tính kim loại giảm ⇒ Al < Mg < Na.',
      'Trong nhóm IA (Na, K): đi từ trên xuống dưới số lớp e tăng nên tính kim loại tăng ⇒ Na < K.'
    ],
    coreExplanation: 'Tính kim loại đặc trưng bởi khả năng nhường electron: bán kính càng lớn và số e lớp ngoài cùng càng ít thì càng dễ tách electron, nên Al < Mg < Na < K.'
  },
  {
    id: 'trd_10_4', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c2', title: 'Quy luật BTH: Tính phi kim tăng dần',
    property: 'Tính phi kim TĂNG DẦN',
    prompt: 'Sắp xếp các phi kim sau theo chiều TÍNH PHI KIM TĂNG DẦN:',
    pool: ['F (Z=9)', 'P (Z=15)', 'Cl (Z=17)', 'S (Z=16)'],
    correctOrder: ['P (Z=15)', 'S (Z=16)', 'Cl (Z=17)', 'F (Z=9)'],
    stepByStepHint: [
      'Trong chu kì 3: tính phi kim tăng từ trái sang phải ⇒ P < S < Cl.',
      'Trong nhóm VIIA: đi từ dưới lên trên bán kính nhỏ dần nên tính phi kim tăng ⇒ Cl < F.'
    ],
    coreExplanation: 'F có bán kính nhỏ nhất và độ âm điện lớn nhất (3,98) nên khả năng nhận electron (tính phi kim) vượt trội hơn Cl, S và P.'
  },
  {
    id: 'trd_10_5', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c2', title: 'Quy luật BTH: Bán kính nguyên tử (Nhóm IA)',
    property: 'Bán kính nguyên tử TĂNG DẦN (Nhóm IA)',
    prompt: 'Sắp xếp các nguyên tố kim loại kiềm nhóm IA theo chiều BÁN KÍNH NGUYÊN TỬ TĂNG DẦN:',
    pool: ['K (Z=19)', 'Li (Z=3)', 'Rb (Z=37)', 'Na (Z=11)'],
    correctOrder: ['Li (Z=3)', 'Na (Z=11)', 'K (Z=19)', 'Rb (Z=37)'],
    stepByStepHint: [
      'Cả 4 nguyên tố đều thuộc cùng nhóm IA (1e lớp ngoài cùng).',
      'Đi từ trên xuống dưới trong 1 nhóm A, số lớp electron tăng dần (2 → 3 → 4 → 5) ⇒ bán kính tăng mạnh.'
    ],
    coreExplanation: 'Trong cùng nhóm IA, việc tăng thêm các lớp vỏ electron mới làm khoảng cách từ hạt nhân đến electron ngoài cùng lớn dần: r_Li < r_Na < r_K < r_Rb.'
  },
  {
    id: 'trd_10_6', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c2', title: 'Quy luật BTH: Độ âm điện (Nhóm VIIA)',
    property: 'Độ âm điện TĂNG DẦN (Nhóm VIIA)',
    prompt: 'Sắp xếp các nguyên tố Halogen (nhóm VIIA) theo chiều ĐỘ ÂM ĐIỆN TĂNG DẦN:',
    pool: ['F (Z=9)', 'I (Z=53)', 'Cl (Z=17)', 'Br (Z=35)'],
    correctOrder: ['I (Z=53)', 'Br (Z=35)', 'Cl (Z=17)', 'F (Z=9)'],
    stepByStepHint: [
      'Trong một nhóm A đi từ trên xuống dưới (F → Cl → Br → I), bán kính tăng nên độ âm điện GIẢM dần.',
      'Đảo ngược lại để được chiều tăng dần: I < Br < Cl < F.'
    ],
    coreExplanation: 'Bán kính nguyên tử càng nhỏ thì hạt nhân hút cặp electron liên kết càng mạnh, nên độ âm điện giảm từ F (3,98) xuống I (2,66).'
  },
  {
    id: 'trd_10_7', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c2', title: 'Quy luật BTH: Tính acid hydroxide (Chu kì 3)',
    property: 'Tính acid của hydroxide TĂNG DẦN',
    prompt: 'Sắp xếp các hydroxide tương ứng hóa trị cao nhất ở chu kì 3 theo chiều TÍNH ACID TĂNG DẦN:',
    pool: ['H₂SO₄', 'H₂SiO₃', 'HClO₄', 'H₃PO₄'],
    correctOrder: ['H₂SiO₃', 'H₃PO₄', 'H₂SO₄', 'HClO₄'],
    stepByStepHint: [
      'Xếp theo thứ tự tăng dần Z của nguyên tố trung tâm trong chu kì 3: Si (14) → P (15) → S (16) → Cl (17).',
      'Đi từ trái sang phải trong chu kì, tính phi kim tăng ⇒ tính acid của hydroxide tăng dần.'
    ],
    coreExplanation: 'Từ Si đến Cl, độ âm điện và số oxi hóa cao nhất tăng từ +4 đến +7 làm liên kết O–H ngày càng phân cực mạnh, khiến tính acid tăng từ yếu (H₂SiO₃) đến cực mạnh (HClO₄).'
  },
  {
    id: 'trd_10_8', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c2', title: 'Quy luật BTH: Tính base của hydroxide',
    property: 'Tính base của hydroxide TĂNG DẦN',
    prompt: 'Sắp xếp các hydroxide sau theo chiều TÍNH BASE TĂNG DẦN:',
    pool: ['NaOH', 'Al(OH)₃', 'KOH', 'Mg(OH)₂'],
    correctOrder: ['Al(OH)₃', 'Mg(OH)₂', 'NaOH', 'KOH'],
    stepByStepHint: [
      'Tính base của hydroxide biến đổi cùng chiều với tính kim loại của nguyên tố tương ứng.',
      'Tính kim loại tăng theo thứ tự Al < Mg < Na < K ⇒ Al(OH)₃ < Mg(OH)₂ < NaOH < KOH.'
    ],
    coreExplanation: 'Kim loại càng mạnh (độ âm điện càng nhỏ) thì liên kết M–O càng phân cực ion, càng dễ phân li OH⁻ trong nước nên tính base tăng từ lưỡng tính Al(OH)₃ đến kiềm rất mạnh KOH.'
  },
  // Game 10: Phòng Lab Nhận biết & Thuốc thử (6 bài lớp 10)
  {
    id: 'lab_10_1', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Nhận biết Halide: NaF, NaCl, NaI',
    prompt: 'Phân biệt 3 dung dịch muối halide mất nhãn: NaF, NaCl và NaI.',
    reagents: ['Dung dịch AgNO₃', 'Quỳ tím', 'Dung dịch BaCl₂', 'Dung dịch NaOH'],
    correctReagent: 'Dung dịch AgNO₃',
    tubes: [
      { substance: 'NaF', correctPhenom: 'Không xuất hiện kết tủa (AgF tan)', visual: { liquid: '#EEF6FB', precip: null, gas: false, mirror: false, badge: 'Không ↓' } },
      { substance: 'NaCl', correctPhenom: 'Kết tủa trắng (AgCl)', visual: { liquid: '#EEF6FB', precip: '#FFFFFF', precipBorder: '#475569', darkBackdrop: true, gas: false, mirror: false, badge: '↓ Trắng' } },
      { substance: 'NaI', correctPhenom: 'Kết tủa vàng đậm (AgI)', visual: { liquid: '#EEF6FB', precip: '#EAB308', precipBorder: '#A16207', gas: false, mirror: false, badge: '↓ Vàng đậm' } },
    ],
    phenomPool: ['Không xuất hiện kết tủa (AgF tan)', 'Kết tủa trắng (AgCl)', 'Kết tủa vàng đậm (AgI)', 'Sủi bọt khí vàng lục'],
    stepByStepHint: [
      'Thuốc thử đặc trưng để phân biệt các ion halide (F⁻, Cl⁻, Br⁻, I⁻) là dung dịch AgNO₃.',
      'Ghi nhớ thang màu: AgF tan, AgCl trắng, AgBr vàng nhạt, AgI vàng đậm.'
    ],
    coreExplanation: 'Ion Ag⁺ tạo với Cl⁻, Br⁻, I⁻ các muối silver halide không tan có màu đậm dần từ trắng đến vàng đậm do độ phân cực ion tăng dần; riêng AgF tan tốt trong nước.'
  },
  {
    id: 'lab_10_2', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Nhận biết 3 muối: NaCl, NaBr, NaI',
    prompt: 'Phân biệt 3 dung dịch mất nhãn: NaCl, NaBr và NaI chỉ bằng 1 thuốc thử.',
    reagents: ['Dung dịch AgNO₃', 'Dung dịch HCl', 'Quỳ tím', 'Dung dịch NaOH'],
    correctReagent: 'Dung dịch AgNO₃',
    tubes: [
      { substance: 'NaCl', correctPhenom: 'Kết tủa trắng (AgCl)', visual: { liquid: '#EEF6FB', precip: '#FFFFFF', precipBorder: '#475569', darkBackdrop: true, gas: false, mirror: false, badge: '↓ Trắng' } },
      { substance: 'NaBr', correctPhenom: 'Kết tủa vàng nhạt (AgBr)', visual: { liquid: '#EEF6FB', precip: '#FEF08A', precipBorder: '#CA8A04', gas: false, mirror: false, badge: '↓ Vàng nhạt' } },
      { substance: 'NaI', correctPhenom: 'Kết tủa vàng đậm (AgI)', visual: { liquid: '#EEF6FB', precip: '#EAB308', precipBorder: '#A16207', gas: false, mirror: false, badge: '↓ Vàng đậm' } },
    ],
    phenomPool: ['Kết tủa trắng (AgCl)', 'Kết tủa vàng nhạt (AgBr)', 'Kết tủa vàng đậm (AgI)', 'Không có hiện tượng'],
    stepByStepHint: [
      'Dùng dung dịch AgNO₃ nhỏ vào cả 3 ống nghiệm.',
      'Quan sát sắc độ kết tủa tăng dần từ Cl⁻ (trắng) → Br⁻ (vàng nhạt) → I⁻ (vàng đậm).'
    ],
    coreExplanation: 'Kích thước anion halide tăng dần (Cl⁻ < Br⁻ < I⁻) làm đám mây electron dễ bị cation Ag⁺ làm biến dạng hơn, tăng tính cộng hóa trị và làm màu kết tủa đậm dần.'
  },
  {
    id: 'lab_10_3', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt Nước Cl₂ và Dung dịch HCl',
    prompt: 'Phân biệt 2 ống nghiệm đựng: Nước chlorine (Cl₂/H₂O) và dung dịch HCl loãng.',
    reagents: ['Dung dịch KI + hồ tinh bột', 'Dung dịch AgNO₃', 'Dung dịch BaCl₂', 'Đá vôi CaCO₃'],
    correctReagent: 'Dung dịch KI + hồ tinh bột',
    tubes: [
      { substance: 'Nước Cl₂', correctPhenom: 'Dung dịch chuyển màu xanh tím', visual: { liquid: '#3730A3', initialLiquid: '#ECFCCB', precip: null, gas: false, mirror: false, badge: 'Xanh tím (I₂)' } },
      { substance: 'HCl loãng', correctPhenom: 'Không chuyển màu xanh tím', visual: { liquid: '#EEF6FB', precip: null, gas: false, mirror: false, badge: 'Không đổi màu' } },
    ],
    phenomPool: ['Dung dịch chuyển màu xanh tím', 'Không chuyển màu xanh tím', 'Tạo kết tủa đỏ gạch', 'Có lớp bạc sáng bóng'],
    stepByStepHint: [
      'Cả nước Cl₂ và HCl đều có ion Cl⁻ nên AgNO₃ đều tạo kết tủa trắng AgCl.',
      'Dựa vào tính oxi hóa mạnh của Cl₂: đẩy được I₂ ra khỏi KI (Cl₂ + 2KI → 2KCl + I₂), làm xanh tím hồ tinh bột.'
    ],
    coreExplanation: 'Cl₂ có tính oxi hóa mạnh hơn I₂ nên oxi hóa được ion I⁻ thành đơn chất I₂ tự do, sau đó I₂ tác dụng với hồ tinh bột tạo màu xanh tím đặc trưng.'
  },
  {
    id: 'lab_10_4', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt Nước Br₂ và Dung dịch NaBr',
    prompt: 'Phân biệt 2 ống nghiệm đựng: Nước bromine (Br₂/H₂O) và dung dịch muối NaBr.',
    reagents: ['Dung dịch KI + hồ tinh bột', 'Dung dịch NaCl', 'Dung dịch BaCl₂', 'Nước cất'],
    correctReagent: 'Dung dịch KI + hồ tinh bột',
    tubes: [
      { substance: 'Nước Br₂', correctPhenom: 'Đẩy I₂ tạo màu xanh tím đặc trưng', visual: { liquid: '#3730A3', initialLiquid: '#FDBA74', precip: null, gas: false, mirror: false, badge: 'Xanh tím (I₂)' } },
      { substance: 'NaBr', correctPhenom: 'Không có hiện tượng đổi màu', visual: { liquid: '#EEF6FB', precip: null, gas: false, mirror: false, badge: 'Không hiện tượng' } },
    ],
    phenomPool: ['Đẩy I₂ tạo màu xanh tím đặc trưng', 'Không có hiện tượng đổi màu', 'Sủi bọt khí H₂', 'Tạo kết tủa trắng'],
    stepByStepHint: [
      'Đơn chất Br₂ có tính oxi hóa mạnh hơn I₂, còn ion Br⁻ trong NaBr không có tính oxi hóa.',
      'Nhỏ KI + hồ tinh bột: chỉ nước Br₂ giải phóng I₂ làm dung dịch chuyển màu xanh tím.'
    ],
    coreExplanation: 'Phản ứng Br₂ + 2KI → 2KBr + I₂ chứng minh quy luật giảm dần tính oxi hóa trong nhóm VIIA (Cl₂ > Br₂ > I₂).'
  },
  {
    id: 'lab_10_5', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt Dung dịch NaBr và NaI bằng Nước Br₂',
    prompt: 'Phân biệt 2 dung dịch muối không màu NaBr và NaI mà KHÔNG dùng AgNO₃.',
    reagents: ['Nước Br₂ + hồ tinh bột', 'Dung dịch HCl', 'Quỳ tím', 'Dung dịch NaOH'],
    correctReagent: 'Nước Br₂ + hồ tinh bột',
    tubes: [
      { substance: 'NaI', correctPhenom: 'Dung dịch chuyển màu xanh tím (sinh I₂)', visual: { liquid: '#3730A3', precip: null, gas: false, mirror: false, badge: 'Xanh tím (I₂)' } },
      { substance: 'NaBr', correctPhenom: 'Không chuyển màu xanh tím', visual: { liquid: '#FED7AA', precip: null, gas: false, mirror: false, badge: 'Màu nước Br₂' } },
    ],
    phenomPool: ['Dung dịch chuyển màu xanh tím (sinh I₂)', 'Không chuyển màu xanh tím', 'Tạo kết tủa trắng', 'Sủi bọt khí CO₂'],
    stepByStepHint: [
      'So sánh tính khử: I⁻ mạnh hơn Br⁻ nên chỉ NaI phản ứng được với nước Br₂.',
      'I₂ tạo thành làm hồ tinh bột chuyển ngay sang màu xanh tím.'
    ],
    coreExplanation: 'Do tính oxi hóa của Br₂ mạnh hơn I₂ nên Br₂ oxi hóa chọn lọc được ion I⁻ trong NaI thành I₂, còn với NaBr cùng nguyên tố thì không phản ứng.'
  },
  {
    id: 'lab_10_6', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt Dung dịch HCl, NaCl và NaF',
    prompt: 'Phân biệt 3 dung dịch không màu mất nhãn: HCl, NaCl và NaF.',
    reagents: ['Quỳ tím (kèm AgNO₃)', 'Nước cất', 'Dung dịch Na₂SO₄', 'Hồ tinh bột'],
    correctReagent: 'Quỳ tím (kèm AgNO₃)',
    tubes: [
      { substance: 'HCl', correctPhenom: 'Làm quỳ tím hóa đỏ (và ↓ trắng với AgNO₃)', visual: { kind: 'paper-strip', twoStep: true, liquid: '#EEF6FB', paperStages: [{ color: '#8B5CF6', label: 'Tím' }, { color: '#DC2626', label: 'Đỏ' }], precip: '#FFFFFF', precipBorder: '#475569', darkBackdrop: true, gas: false, mirror: false, badge: 'Quỳ đỏ + ↓ Trắng AgCl' } },
      { substance: 'NaCl', correctPhenom: 'Quỳ không đổi màu, tạo ↓ trắng AgCl với AgNO₃', visual: { kind: 'paper-strip', twoStep: true, liquid: '#EEF6FB', paperStages: [{ color: '#8B5CF6', label: 'Tím' }, { color: '#8B5CF6', label: 'Giữ tím' }], precip: '#FFFFFF', precipBorder: '#475569', darkBackdrop: true, gas: false, mirror: false, badge: 'Quỳ tím + ↓ Trắng AgCl' } },
      { substance: 'NaF', correctPhenom: 'Không tạo kết tủa với AgNO₃ (AgF tan)', visual: { kind: 'paper-strip', twoStep: true, liquid: '#EEF6FB', paperStages: [{ color: '#8B5CF6', label: 'Tím' }, { color: '#8B5CF6', label: 'Giữ tím' }], precip: null, gas: false, mirror: false, badge: 'Quỳ tím · Không ↓' } },
    ],
    phenomPool: ['Làm quỳ tím hóa đỏ (và ↓ trắng với AgNO₃)', 'Quỳ không đổi màu, tạo ↓ trắng AgCl với AgNO₃', 'Không tạo kết tủa với AgNO₃ (AgF tan)', 'Tạo kết tủa vàng đậm'],
    stepByStepHint: [
      'Dùng quỳ tím tách ngay được HCl (hóa đỏ).',
      'Cho AgNO₃ vào 2 mẫu còn lại: NaCl tạo kết tủa trắng AgCl, còn NaF không tạo kết tủa (vì AgF tan).'
    ],
    coreExplanation: 'Kết hợp nhận biết tính acid (H⁺) bằng quỳ tím và độ tan đặc biệt của muối silver halide (AgF tan, AgCl kết tủa trắng) giúp phân biệt trọn vẹn cả 3 dung dịch.'
  },
  // Bổ sung 4 thí nghiệm Chương 7 — Nhóm Halogen (Gói 10B)
  {
    id: 'lab_10_7', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Nhận biết 4 ion Halide: NaF, NaCl, NaBr và NaI',
    prompt: 'Phân biệt 4 dung dịch muối mất nhãn: NaF, NaCl, NaBr và NaI chỉ bằng 1 thuốc thử duy nhất.',
    reagents: ['Dung dịch AgNO₃', 'Nước cất', 'Dung dịch BaCl₂', 'Hồ tinh bột'],
    correctReagent: 'Dung dịch AgNO₃',
    tubes: [
      { substance: 'NaF', correctPhenom: 'Không hiện tượng (AgF tan hoàn toàn)', visual: { liquid: '#EEF6FB', precip: null, gas: false, mirror: false, badge: 'Không ↓ (AgF tan)' } },
      { substance: 'NaCl', correctPhenom: 'Kết tủa trắng AgCl', visual: { liquid: '#EEF6FB', precip: '#FFFFFF', precipBorder: '#475569', darkBackdrop: true, gas: false, mirror: false, badge: '↓ Trắng AgCl' } },
      { substance: 'NaBr', correctPhenom: 'Kết tủa vàng nhạt AgBr', visual: { liquid: '#EEF6FB', precip: '#FEF08A', precipBorder: '#CA8A04', gas: false, mirror: false, badge: '↓ Vàng nhạt AgBr' } },
      { substance: 'NaI', correctPhenom: 'Kết tủa vàng đậm AgI', visual: { liquid: '#EEF6FB', precip: '#EAB308', precipBorder: '#A16207', gas: false, mirror: false, badge: '↓ Vàng đậm AgI' } },
    ],
    phenomPool: ['Không hiện tượng (AgF tan hoàn toàn)', 'Kết tủa trắng AgCl', 'Kết tủa vàng nhạt AgBr', 'Kết tủa vàng đậm AgI'],
    stepByStepHint: [
      'Ion Ag⁺ tạo với từng ion halide các muối bạc có độ tan và màu sắc khác biệt rõ rệt.',
      'Chú ý ngoại lệ quan trọng nhất: AgF TAN trong nước (không tạo kết tủa)!',
    ],
    coreExplanation: 'Dung dịch AgNO₃ là thuốc thử đặc trưng để phân biệt trọn bộ 4 ion halide: F⁻ (không ↓), Cl⁻ (↓ trắng AgCl), Br⁻ (↓ vàng nhạt AgBr), I⁻ (↓ vàng đậm AgI).',
  },
  {
    id: 'lab_10_8', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt Nước Javel (NaClO) và Dung dịch NaCl',
    prompt: 'Phân biệt 2 lọ dung dịch mất nhãn: Nước Javel (chứa NaCl + NaClO) và dung dịch NaCl tinh khiết.',
    reagents: ['Giấy quỳ tím ẩm', 'Dung dịch NaNO₃', 'Nước cất', 'Dung dịch KOH'],
    correctReagent: 'Giấy quỳ tím ẩm',
    tubes: [
      { substance: 'Nước Javel', correctPhenom: 'Quỳ chuyển xanh rồi MẤT MÀU (tẩy trắng)', visual: { kind: 'paper-strip', liquid: '#EEF6FB', paperStages: [{ color: '#8B5CF6', label: 'Tím' }, { color: '#2563EB', label: 'Xanh' }, { color: '#F8FAFC', label: 'Mất màu' }], precip: null, gas: false, mirror: false, badge: 'Xanh → Mất màu' } },
      { substance: 'NaCl (aq)', correctPhenom: 'Quỳ tím giữ nguyên màu, không tẩy', visual: { kind: 'paper-strip', liquid: '#EEF6FB', paperStages: [{ color: '#8B5CF6', label: 'Tím' }, { color: '#8B5CF6', label: 'Giữ tím' }], precip: null, gas: false, mirror: false, badge: 'Giữ màu tím' } },
    ],
    phenomPool: ['Quỳ chuyển xanh rồi MẤT MÀU (tẩy trắng)', 'Quỳ tím giữ nguyên màu, không tẩy', 'Kết tủa vàng đậm', 'Sủi bọt khí H₂'],
    stepByStepHint: [
      'Ion ClO⁻ trong nước Javel có tính oxi hóa rất mạnh nên phá hủy màu chất chỉ thị hữu cơ.',
      'NaCl trung tính chỉ giữ nguyên màu tím của giấy quỳ.',
    ],
    coreExplanation: 'Nước Javel (NaClO) vừa có môi trường kiềm nhẹ do thủy phân vừa sinh O nguyên tử / HClO có tính tẩy trắng mạnh, làm quỳ tím mất màu nhanh chóng.',
  },
  {
    id: 'lab_10_9', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt HCl, NaOH và Nước Chlorine (Cl₂/H₂O)',
    prompt: 'Chỉ dùng một chất chỉ thị để phân biệt 3 dung dịch: HCl loãng, NaOH loãng và Nước Chlorine.',
    reagents: ['Giấy quỳ tím', 'Dung dịch NaCl', 'Dung dịch K₂SO₄', 'Hồ tinh bột'],
    correctReagent: 'Giấy quỳ tím',
    tubes: [
      { substance: 'HCl', correctPhenom: 'Quỳ hóa đỏ bền (không mất màu)', visual: { kind: 'paper-strip', liquid: '#EEF6FB', paperStages: [{ color: '#8B5CF6', label: 'Tím' }, { color: '#DC2626', label: 'Đỏ bền' }], precip: null, gas: false, mirror: false, badge: 'Đỏ bền' } },
      { substance: 'NaOH', correctPhenom: 'Quỳ hóa xanh bền', visual: { kind: 'paper-strip', liquid: '#EEF6FB', paperStages: [{ color: '#8B5CF6', label: 'Tím' }, { color: '#2563EB', label: 'Xanh bền' }], precip: null, gas: false, mirror: false, badge: 'Xanh bền' } },
      { substance: 'Nước Cl₂', correctPhenom: 'Quỳ hóa đỏ rồi NHANH MẤT MÀU (HClO tẩy trắng)', visual: { kind: 'paper-strip', liquid: '#ECFCCB', initialLiquid: '#ECFCCB', paperStages: [{ color: '#8B5CF6', label: 'Tím' }, { color: '#DC2626', label: 'Đỏ' }, { color: '#F8FAFC', label: 'Mất màu' }], precip: null, gas: false, mirror: false, badge: 'Đỏ → Mất màu' } },
    ],
    phenomPool: ['Quỳ hóa đỏ bền (không mất màu)', 'Quỳ hóa xanh bền', 'Quỳ hóa đỏ rồi NHANH MẤT MÀU (HClO tẩy trắng)', 'Tạo ↓ trắng'],
    stepByStepHint: [
      'HCl cho quỳ đỏ bền; NaOH cho quỳ xanh bền.',
      'Nước Cl₂ chứa đồng thời HCl (hóa đỏ) và HClO (oxi hóa tẩy mất màu đỏ ngay sau đó).',
    ],
    coreExplanation: 'Cân bằng Cl₂ + H₂O ⇌ HCl + HClO giải thích vì sao nước chlorine vừa có tính acid (hóa đỏ quỳ) vừa tẩy mất màu giấy quỳ ngay lập tức.',
  },
  {
    id: 'lab_10_10', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'So sánh tính khử Halide: Muối NaCl, NaBr, NaI + H₂SO₄ đặc',
    prompt: 'Phân biệt 3 muối halide rắn NaCl, NaBr và NaI khi tác dụng với cùng một thuốc thử oxi hóa mạnh.',
    reagents: ['Dung dịch H₂SO₄ đặc', 'Dung dịch NaNO₃', 'Nước cất', 'Dung dịch KOH'],
    correctReagent: 'Dung dịch H₂SO₄ đặc',
    tubes: [
      { substance: 'NaCl (rắn)', correctPhenom: 'Khí không màu HCl (làm đỏ quỳ ẩm), không khử S⁺⁶', visual: { kind: 'vapor', liquid: '#EEF6FB', vaporColor: '#E2E8F0', vaporLabel: 'Khí HCl không màu', solidBottom: '#FFFFFF', sulfurPrecip: false, precip: null, gas: true, mirror: false, badge: 'Khí HCl không màu' } },
      { substance: 'NaBr (rắn)', correctPhenom: 'Khí HBr kèm hơi màu NÂU ĐỎ Br₂ và khí SO₂', visual: { kind: 'vapor', liquid: '#FDBA74', vaporColor: '#C2410C', vaporLabel: 'Hơi nâu đỏ Br₂', solidBottom: '#FED7AA', sulfurPrecip: false, precip: null, gas: true, mirror: false, badge: 'Hơi nâu đỏ Br₂' } },
      { substance: 'NaI (rắn)', correctPhenom: 'Hơi màu TÍM I₂ (kèm khí H₂S mùi trứng thối / ↓ vàng S)', visual: { kind: 'vapor', liquid: '#DDD6FE', vaporColor: '#7E22CE', vaporLabel: 'Hơi tím I₂', solidBottom: '#FDE047', sulfurPrecip: true, precip: '#FDE047', gas: true, mirror: false, badge: 'Hơi tím I₂ + S vàng' } },
    ],
    phenomPool: ['Khí không màu HCl (làm đỏ quỳ ẩm), không khử S⁺⁶', 'Khí HBr kèm hơi màu NÂU ĐỎ Br₂ và khí SO₂', 'Hơi màu TÍM I₂ (kèm khí H₂S mùi trứng thối / ↓ vàng S)', 'Không phản ứng'],
    stepByStepHint: [
      'Cl⁻ không khử được H₂SO₄ đặc nên chỉ thu khí HCl (trao đổi).',
      'Br⁻ khử S⁺⁶ xuống SO₂ (kèm hơi nâu đỏ Br₂); còn I⁻ khử mạnh hơn nữa xuống H₂S / S (kèm hơi tím I₂).',
    ],
    coreExplanation: 'Thí nghiệm muối halide rắn tác dụng với H₂SO₄ đặc chứng minh tính khử tăng rõ rệt: Cl⁻ (không khử) < Br⁻ (khử về SO₂) < I⁻ (khử sâu về S⁰ và H₂S).',
  },
  {
    id: 'lab_10_11', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Phân biệt NaCl, NaBr, NaI KHÔNG dùng AgNO₃ (Nước Cl₂ + Hexane)',
    prompt: 'Không sử dụng dung dịch AgNO₃, hãy chọn thuốc thử oxi hóa kèm dung môi hữu cơ tách lớp để phân biệt trực quan 3 dung dịch không màu: NaCl, NaBr và NaI.',
    reagents: ['Nước Cl₂ + Hexane (C₆H₁₄)', 'Dung dịch NaOH', 'Quỳ tím', 'Dung dịch HCl loãng'],
    correctReagent: 'Nước Cl₂ + Hexane (C₆H₁₄)',
    tubes: [
      { substance: 'NaCl (aq)', correctPhenom: 'Không có phản ứng đẩy halogen (tầng hexane trên giữ nguyên không màu/vàng cực nhạt)', visual: { kind: 'two-layer', liquid: '#EEF6FB', hexaneColor: '#F8FAFC', waterColor: '#EEF6FB', hexaneLabel: 'Hexane: không màu', waterLabel: 'Nước: không màu', precip: null, gas: false, mirror: false, badge: 'Hexane không màu' } },
      { substance: 'NaBr (aq)', correctPhenom: 'Tầng hexane phía trên chuyển màu NÂU ĐỎ / VÀNG CAM đậm do Br₂ tan vào dung môi hữu cơ', visual: { kind: 'two-layer', liquid: '#EEF6FB', hexaneColor: '#EA580C', waterColor: '#EEF6FB', hexaneLabel: 'Hexane: da cam/nâu đỏ (Br₂)', waterLabel: 'Nước: gần không màu', precip: null, gas: false, mirror: false, badge: 'Hexane nâu đỏ (Br₂)' } },
      { substance: 'NaI (aq)', correctPhenom: 'Tầng hexane phía trên chuyển màu TÍM HỒNG đặc trưng do I₂ sinh ra tan vào hexane', visual: { kind: 'two-layer', liquid: '#EEF6FB', hexaneColor: '#9333EA', waterColor: '#EEF6FB', hexaneLabel: 'Hexane: tím (I₂)', waterLabel: 'Nước: gần không màu', precip: null, gas: false, mirror: false, badge: 'Hexane tím (I₂)' } },
    ],
    phenomPool: [
      'Không có phản ứng đẩy halogen (tầng hexane trên giữ nguyên không màu/vàng cực nhạt)',
      'Tầng hexane phía trên chuyển màu NÂU ĐỎ / VÀNG CAM đậm do Br₂ tan vào dung môi hữu cơ',
      'Tầng hexane phía trên chuyển màu TÍM HỒNG đặc trưng do I₂ sinh ra tan vào hexane',
      'Tạo kết tủa trắng dày đặc lắng xuống đáy',
    ],
    stepByStepHint: [
      'Cl₂ đẩy được Br₂ (vào Br⁻) và I₂ (vào I⁻), không đẩy được chính Cl⁻.',
      'Halogen đơn chất (Br₂, I₂) là phân tử không phân cực nên chiết rất mạnh sang lớp dung môi hữu cơ hexane phía trên cho màu sắc cực kỳ sắc nét (nâu đỏ vs tím hồng).',
    ],
    coreExplanation: 'Khi không có AgNO₃, dùng nước Cl₂ kết hợp dung môi không phân cực hexane (nhẹ hơn nước nổi ở lớp trên): Cl₂ + 2NaBr → 2NaCl + Br₂ (nâu đỏ) và Cl₂ + 2NaI → 2NaCl + I₂ (tím hồng).',
  },
  {
    id: 'lab_10_12', gameId: 'lab', grade: 10, chapterId: 'k10_c7', title: 'Thí nghiệm khóa K: Cl₂ khô qua H₂SO₄ đặc vs Cl₂ ẩm & KI',
    prompt: 'Dẫn khí Cl₂ lần lượt tiếp xúc với mẩu chỉ thị trong 3 ống/bình thử (đều có khóa K điều chỉnh) để kiểm chứng vai trò của hơi nước H₂O và tính oxi hóa của Cl₂.',
    reagents: ['Mẩu giấy màu / Giấy thử đặc trưng', 'Dung dịch BaCl₂', 'Kim loại Cu dư', 'Dung dịch NaNO₃'],
    correctReagent: 'Mẩu giấy màu / Giấy thử đặc trưng',
    tubes: [
      { substance: 'Cl₂ qua H₂SO₄ đặc (khô) + Giấy khô', correctPhenom: 'Giấy màu khô KHÔNG mất màu (không có H₂O để tạo acid HClO tẩy trắng)', visual: { kind: 'gas-jar', jarGasColor: '#D9F99D', paperStages: [{ color: '#F43F5E', label: 'Giấy màu khô' }, { color: '#F43F5E', label: 'Không đổi màu' }], liquid: '#D9F99D', precip: null, gas: false, mirror: false, badge: 'Giữ nguyên màu' } },
      { substance: 'Khí Cl₂ + Bông tẩm ẩm (giấy quỳ ẩm)', correctPhenom: 'Giấy quỳ ẩm hóa ĐỎ rồi MẤT MÀU TRẮNG ngay do HCl và HClO', visual: { kind: 'gas-jar', jarGasColor: '#D9F99D', paperStages: [{ color: '#8B5CF6', label: 'Quỳ ẩm' }, { color: '#DC2626', label: 'Hóa đỏ' }, { color: '#F8FAFC', label: 'Mất màu' }], liquid: '#D9F99D', precip: null, gas: true, mirror: false, badge: 'Đỏ → Mất màu trắng' } },
      { substance: 'Khí Cl₂ + Giấy tẩm KI–hồ tinh bột', correctPhenom: 'Giấy chuyển ngay sang màu XANH TÍM đặc trưng do I₂ giải phóng gặp tinh bột', visual: { kind: 'gas-jar', jarGasColor: '#D9F99D', paperStages: [{ color: '#F8FAFC', label: 'Giấy KI + HTB' }, { color: '#312E81', label: 'Xanh tím (I₂)' }], liquid: '#D9F99D', precip: '#3730A3', gas: false, mirror: false, badge: 'Hóa xanh tím' } },
    ],
    phenomPool: [
      'Giấy màu khô KHÔNG mất màu (không có H₂O để tạo acid HClO tẩy trắng)',
      'Giấy quỳ ẩm hóa ĐỎ rồi MẤT MÀU TRẮNG ngay do HCl và HClO',
      'Giấy chuyển ngay sang màu XANH TÍM đặc trưng do I₂ giải phóng gặp tinh bột',
      'Sủi bọt khí không màu mùi trứng thối',
    ],
    stepByStepHint: [
      'H₂SO₄ đặc làm khô hoàn toàn khí Cl₂ ⇒ chỉ có Cl₂ khô không tự tẩy màu được.',
      'Khi gặp ẩm sinh ra HClO (tẩy màu trắng), còn gặp giấy tẩm KI thì Cl₂ đẩy I₂ tạo phức xanh tím với hồ tinh bột.',
    ],
    coreExplanation: 'Bộ 3 ống nghiệm khóa K kiểm chứng rõ: Cl₂ khô giữ nguyên màu giấy khô; Cl₂ ẩm tạo HClO tẩy mất màu quỳ; Cl₂ oxi hóa I⁻ thành I₂ làm xanh tím hồ tinh bột.',
  },
];

export const DATA_GRADE_10 = RAW_DATA_GRADE_10.map((it) => {
  const next = { ...it };
  if (next.gameId === 'orbital') {
    const isTrend = next.subTab === 'trend';
    next.topicId = next.topicId || (isTrend ? 'k10_trend' : 'k10_ao');
    next.topicName = next.topicName || (isTrend ? 'Ch. 2: Bảng tuần hoàn & Quy luật biến thiên' : 'Ch. 1: Cấu tạo nguyên tử & Ô lượng tử (AO)');
    if (!Number.isInteger(next.difficulty)) {
      next.difficulty = isTrend
        ? (next.id === 'trd_10_3' || next.id === 'trd_10_4' || next.id === 'trd_10_7' || next.id === 'trd_10_8' ? 3 : 2)
        : (next.z >= 24 ? 4 : next.z >= 15 ? 2 : 1);
    }
  } else if (!Number.isInteger(next.difficulty)) {
    next.difficulty = next.gameId === 'bingo'
      ? 2
      : next.gameId === 'lab'
        ? (next.tubes?.length >= 3 ? 3 : 2)
        : next.topic?.includes('Đúng / Sai') || next.id === 'drl_10_3' || next.id === 'drl_10_10' || next.id === 'drl_10_26'
          ? 3
          : next.chapterId === 'k10_c5' || next.chapterId === 'k10_c6'
            ? 3
            : 2;
  }
  return next;
});

