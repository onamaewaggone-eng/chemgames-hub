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
    q: 'Chlorine có hai đồng vị bền: ³⁵Cl (chiếm 75%) và ³⁷Cl (chiếm 25%). Nguyên tử khối trung bình của Cl là:',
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
    id: 'drl_10_7', gameId: 'drill', grade: 10, chapterId: 'k10_c1', title: 'Xác định vị trí nguyên tố trong BTH',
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
    id: 'drl_10_8', gameId: 'drill', grade: 10, chapterId: 'k10_c3', title: 'Phân loại liên kết theo hiệu độ âm điện',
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
    id: 'drl_10_9', gameId: 'drill', grade: 10, chapterId: 'k10_c3', title: 'Ảnh hưởng của liên kết Hydrogen',
    topic: 'Ch. 3: Liên kết Hydrogen',
    q: 'Vì sao H₂O (M = 18) có nhiệt độ sôi (100 °C) cao vượt trội so với H₂S (M = 34, sôi ở -60 °C)?',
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
    id: 'drl_10_13', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo ΔfH°: Nung đá vôi',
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
    id: 'drl_10_14', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo ΔfH°: Đốt cháy CH₄',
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
    id: 'drl_10_15', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo E_b: H₂ + Cl₂ → 2HCl',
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
    id: 'drl_10_16', gameId: 'drill', grade: 10, chapterId: 'k10_c5', title: 'Tính ΔᵣH°₂₉₈ theo E_b: Tổng hợp NH₃',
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
      'Ta có 3^(ΔT/10) = 9 = 3².',
      'Suy ra ΔT / 10 = 2 ⇒ ΔT = 20 °C.'
    ],
    coreExplanation: 'Mối quan hệ giữa tốc độ và nhiệt độ theo quy tắc Van\'t Hoff là hàm mũ (γ^(ΔT/10)), không phải tỉ lệ tuyến tính.'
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
      'Tăng nhiệt độ từ 25 °C lên 45 °C (ΔT = 20 °C) làm tốc độ phản ứng tăng: v₂ / v₁ = 2^(20/10) = 4 lần.',
      'Tốc độ tăng 4 lần ⇒ thời gian kết thúc giảm 4 lần: t₂ = 40 / 4 = 10 phút.',
    ],
    coreExplanation: 'Thời gian phản ứng tỉ lệ NGHỊCH với tốc độ phản ứng (v càng nhanh thì thời gian phản ứng càng ngắn): t₂ = t₁ / γ^((T₂ - T₁)/10).'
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
    id: 'drl_10_30', gameId: 'drill', grade: 10, chapterId: 'k10_c4', difficulty: 3,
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
    id: 'drl_10_32', gameId: 'drill', grade: 10, chapterId: 'k10_c7', difficulty: 4,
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
      '63,54 gần 63 hơn 65 ⇒ % số nguyên tử ⁶³Cu = (65 − 63,54)/(65 − 63) × 100% = 73%.',
    ],
    coreExplanation: 'Số khối A = Z + N luôn là số nguyên cho từng nguyên tử đồng vị cụ thể; còn số lẻ trong bảng tuần hoàn là nguyên tử khối trung bình.',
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
    id: 'orb_10_cr', gameId: 'orbital', subTab: 'ao', grade: 10, chapterId: 'k10_c1', title: 'Ô lượng tử: Chromium (Cr · Z = 24 · Nâng cao)',
    symbol: 'Cr', name: 'Chromium (Bán bão hòa 3d⁵ 4s¹)', z: 24, configText: '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵ 4s¹', outerE: 1, unpairedE: 6,
    stepByStepHint: [
      'Ngoại lệ bán bão hòa bền: sau 3p⁶ (18e), thay vì 4s² 3d⁴, 1e từ 4s nhảy sang 3d để đạt 4s¹ 3d⁵!',
      'Đặt 1e (↑) ở ô 4s và 5e độc thân (↑) vào cả 5 ô 3d ⇒ 1e lớp ngoài cùng, 6e độc thân.'
    ],
    coreExplanation: 'Cr (Z = 24) có cấu hình đặc biệt [Ar] 3d⁵ 4s¹ vì phân lớp 3d⁵ bán bão hòa (cả 5 AO đều có 1e cùng chiều spin) có năng lượng thấp và bền vững hơn 3d⁴ 4s².'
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
    id: 'trd_10_1', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Bán kính nguyên tử (Chu kì 2)',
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
    id: 'trd_10_2', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Độ âm điện (Chu kì 3)',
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
    id: 'trd_10_3', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Tính kim loại tăng dần',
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
    id: 'trd_10_4', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Tính phi kim tăng dần',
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
    id: 'trd_10_5', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Bán kính nguyên tử (Nhóm IA)',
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
    id: 'trd_10_6', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Độ âm điện (Nhóm VIIA)',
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
    id: 'trd_10_7', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Tính acid hydroxide (Chu kì 3)',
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
    id: 'trd_10_8', gameId: 'orbital', subTab: 'trend', grade: 10, chapterId: 'k10_c1', title: 'Quy luật BTH: Tính base của hydroxide',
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
      { substance: 'NaF', correctPhenom: 'Không xuất hiện kết tủa (AgF tan)', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không ↓' } },
      { substance: 'NaCl', correctPhenom: 'Kết tủa trắng (AgCl)', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng' } },
      { substance: 'NaI', correctPhenom: 'Kết tủa vàng đậm (AgI)', visual: { liquid: '#FEF9C3', precip: '#EAB308', gas: false, mirror: false, badge: '↓ Vàng đậm' } },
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
      { substance: 'NaCl', correctPhenom: 'Kết tủa trắng (AgCl)', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng' } },
      { substance: 'NaBr', correctPhenom: 'Kết tủa vàng nhạt (AgBr)', visual: { liquid: '#FEFCE8', precip: '#FEF08A', gas: false, mirror: false, badge: '↓ Vàng nhạt' } },
      { substance: 'NaI', correctPhenom: 'Kết tủa vàng đậm (AgI)', visual: { liquid: '#FEF9C3', precip: '#CA8A04', gas: false, mirror: false, badge: '↓ Vàng đậm' } },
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
      { substance: 'Nước Cl₂', correctPhenom: 'Dung dịch chuyển màu xanh tím', visual: { liquid: '#3730A3', precip: null, gas: false, mirror: false, badge: 'Xanh tím (I₂)' } },
      { substance: 'HCl loãng', correctPhenom: 'Không chuyển màu xanh tím', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không đổi màu' } },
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
      { substance: 'Nước Br₂', correctPhenom: 'Đẩy I₂ tạo màu xanh tím đặc trưng', visual: { liquid: '#3730A3', precip: null, gas: false, mirror: false, badge: 'Xanh tím (I₂)' } },
      { substance: 'NaBr', correctPhenom: 'Không có hiện tượng đổi màu', visual: { liquid: '#F1F5F9', precip: null, gas: false, mirror: false, badge: 'Không hiện tượng' } },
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
      { substance: 'HCl', correctPhenom: 'Làm quỳ tím hóa đỏ (và ↓ trắng với AgNO₃)', visual: { liquid: '#FECACA', precip: '#FFFFFF', gas: false, mirror: false, badge: 'Đỏ + ↓ Trắng' } },
      { substance: 'NaCl', correctPhenom: 'Quỳ không đổi màu, tạo ↓ trắng AgCl với AgNO₃', visual: { liquid: '#F8FAFC', precip: '#FFFFFF', gas: false, mirror: false, badge: '↓ Trắng AgCl' } },
      { substance: 'NaF', correctPhenom: 'Không tạo kết tủa với AgNO₃ (AgF tan)', visual: { liquid: '#E0F2FE', precip: null, gas: false, mirror: false, badge: 'Không ↓' } },
    ],
    phenomPool: ['Làm quỳ tím hóa đỏ (và ↓ trắng với AgNO₃)', 'Quỳ không đổi màu, tạo ↓ trắng AgCl với AgNO₃', 'Không tạo kết tủa với AgNO₃ (AgF tan)', 'Tạo kết tủa vàng đậm'],
    stepByStepHint: [
      'Dùng quỳ tím tách ngay được HCl (hóa đỏ).',
      'Cho AgNO₃ vào 2 mẫu còn lại: NaCl tạo kết tủa trắng AgCl, còn NaF không tạo kết tủa (vì AgF tan).'
    ],
    coreExplanation: 'Kết hợp nhận biết tính acid (H⁺) bằng quỳ tím và độ tan đặc biệt của muối silver halide (AgF tan, AgCl kết tủa trắng) giúp phân biệt trọn vẹn cả 3 dung dịch.'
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

