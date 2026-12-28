import { describe, it, expect } from 'vitest';
import {
  ALL_DATA,
  filterVisibleItems,
  DATA_GRADE_10,
  DATA_BALANCE,
  DATA_NOMENCLATURE,
  DATA_LEWIS,
  DATA_MOLE,
  DATA_METAL,
  METAL_TOPICS,
  DATA_INTERMOLECULAR,
  DATA_THERMO_KINETICS,
} from '../data';
import { DATA_HALOGEN_PRACTICE } from '../data/halogenPracticeData';
import { PRACTICE_QUESTIONS as BOND_COMPARISON_QUESTIONS } from '../data/bondComparisonData';
import { GROUP_TRENDS_DATA as GROUP_TREND_SERIES, PERIODIC_DRILL_BANK as PERIODIC_DRILL_QUESTIONS } from '../data/interactiveSlidersData';

const HIDDEN_21_IDS = [
  'tk_c5_05',
  'tk_c6_16',
  'drl_10_13',
  'drl_10_14',
  'drl_10_15',
  'drl_10_16',
  'tk_c5_27',
  'drl_10_30',
  'drl_10_68',
  'inter_choice_ch3_2',
  'inter_choice_ch3_3',
  'inter_sa_ch3_4',
  'mole_10_30',
  'mole_10_32',
  'mole_10_33',
  'drl_10_32',
  'drl_10_67',
  'hal_ch7_27',
  'drl_10_52',
  'drl_10_72',
  'drl_10_58',
];

describe('Nội dung Hóa 10 (nhánh noi-dung-hoa-10-a)', () => {
  it('Việc 1: sửa đúng 1.1–1.8 và thống nhất năng lượng liên kết H–X (565, 432, 366, 297)', () => {
    // 1.1 hal_ch7_42 ý d
    const hal42 = DATA_HALOGEN_PRACTICE.find((x) => x.id === 'hal_ch7_42');
    const stD = hal42.statements.find((s) => s.id === 'd');
    expect(stD.text).toBe('Muối KClO₃ có tính oxi hóa mạnh, được ứng dụng trong sản xuất đầu que diêm và pháo hoa.');
    expect(stD.isTrue).toBe(true);

    // 1.2 drl_10_59 misconception
    const drl59 = DATA_GRADE_10.find((x) => x.id === 'drl_10_59');
    expect(drl59.misconception).toContain('4HF + SiO₂ → SiF₄ + 2H₂O');

    // 1.3 drl_10_47
    const drl47 = DATA_GRADE_10.find((x) => x.id === 'drl_10_47');
    expect(drl47.title).toBe('Từ tính của nguyên tử Cu và ion Cu⁺ ở trạng thái tự do');
    expect(drl47.q).toBe('Xét nguyên tử Cu tự do (Z = 29, cấu hình [Ar] 3d¹⁰ 4s¹) và ion Cu⁺ tự do ([Ar] 3d¹⁰). Nhận định nào về từ tính là ĐÚNG?');
    expect(drl47.ans).toBe(0);
    expect(drl47.options[0]).toBe('Nguyên tử Cu có 1 electron độc thân nên thuận từ, còn ion Cu⁺ không có electron độc thân nên nghịch từ');
    expect(drl47.coreExplanation).toContain('Kim loại đồng ở dạng khối là chất nghịch từ');

    // 1.4 drl_10_62
    const drl62 = DATA_GRADE_10.find((x) => x.id === 'drl_10_62');
    expect(drl62.title).toBe('Xác định số electron hóa trị của Ca, Cr, Mn');
    expect(drl62.q).not.toContain('Cu');
    expect(drl62.options).toEqual([
      'Ca: 2; Cr: 6; Mn: 7',
      'Ca: 2; Cr: 1; Mn: 2',
      'Ca: 2; Cr: 5; Mn: 5',
      'Ca: 4; Cr: 6; Mn: 7',
    ]);
    expect(drl62.ans).toBe(0);

    // 1.5 bal_10_43
    const bal43 = DATA_BALANCE.find((x) => x.id === 'bal_10_43');
    expect(bal43.title).toContain('(Phản ứng tạo sulfur)');
    expect(bal43.coreExplanation).toContain('sulfur');
    expect(bal43.coreExplanation).not.toContain('lưu huỳnh');

    // 1.6 Danh pháp chất khí & nom_8_ac7
    for (const id of ['nom_10_h1', 'nom_10_h2', 'nom_10_h5', 'nom_10_h6', 'nom_8_ac7']) {
      const it = DATA_NOMENCLATURE.find((x) => x.id === id);
      expect(it.altAnswers, `${id} phải có altAnswers rỗng`).toEqual([]);
    }

    // 1.7 hal_ch7_19
    const hal19 = DATA_HALOGEN_PRACTICE.find((x) => x.id === 'hal_ch7_19');
    expect(hal19.stepByStepHint[1]).toBe(
      'Chỉ có phản ứng H₂ + I₂ ⇌ 2HI là phản ứng thuận nghịch, cần đun nóng và có xúc tác.',
    );

    // 1.8 & LƯU Ý BỔ SUNG: H–X thống nhất 565, 432, 366, 297
    const hal06 = DATA_HALOGEN_PRACTICE.find((x) => x.id === 'hal_ch7_06');
    expect(hal06.statements.find((s) => s.id === 'd').explain).toContain('297 kJ/mol');

    const hal27 = DATA_HALOGEN_PRACTICE.find((x) => x.id === 'hal_ch7_27');
    expect(hal27.coreExplanation).toContain('H–F 565 > H–Cl 432 > H–Br 366 > H–I 297 kJ/mol');
    expect(hal27.hidden).toBe(true);

    const vdw7 = BOND_COMPARISON_QUESTIONS.find((x) => x.id === 'vdw_7');
    expect(vdw7.coreExplanation).toContain('HI (297) < HBr (366) < HCl (432) < HF (565 kJ/mol)');
    expect(vdw7.correctOrder).toEqual(['HI', 'HBr', 'HCl', 'HF']);

    const lewHi = DATA_LEWIS.find((x) => x.id === 'lew_10_hi');
    expect(lewHi.coreExplanation).toContain('297 kJ/mol');

    const viia = GROUP_TREND_SERIES.VIIA.items;
    expect(viia.map((x) => x.bondEnergyKj)).toEqual([565, 432, 366, 297]);
    const pdrD1 = PERIODIC_DRILL_QUESTIONS.find((x) => x.id === 'pdr_d1');
    expect(pdrD1.explanation).toContain('432 kJ/mol');
  });

  it('Việc 2: đúng 21 câu có hidden: true và đều bị loại khỏi ALL_DATA & filterVisibleItems', () => {
    const rawPool = [
      ...DATA_GRADE_10,
      ...DATA_MOLE,
      ...DATA_INTERMOLECULAR,
      ...DATA_THERMO_KINETICS,
      ...DATA_HALOGEN_PRACTICE,
    ];
    for (const id of HIDDEN_21_IDS) {
      const found = rawPool.find((x) => x.id === id);
      expect(found, `Không tìm thấy câu ẩn ${id}`).toBeDefined();
      expect(found.hidden, `${id} phải có hidden: true`).toBe(true);
      expect(ALL_DATA.some((x) => x.id === id), `${id} không được xuất hiện trong ALL_DATA`).toBe(false);
    }
    expect(filterVisibleItems(DATA_HALOGEN_PRACTICE).some((x) => x.id === 'hal_ch7_27')).toBe(false);
    expect(filterVisibleItems(DATA_HALOGEN_PRACTICE)).toHaveLength(52);
  });

  it('Việc 3: 12 câu met_10_10..met_10_21 chuyển sang lớp 11 (k11_c2), lớp 10 không còn chủ đề g10_n_s', () => {
    for (let n = 10; n <= 21; n++) {
      const id = `met_10_${n}`;
      const it = DATA_METAL.find((x) => x.id === id);
      expect(it, `Thiếu ${id}`).toBeDefined();
      expect(it.grade).toBe(11);
      expect(it.chapterId).toBe('k11_c2');
      expect(it.topicId).toBe('g10_n_s');
    }
    expect(ALL_DATA.filter((x) => x.grade === 10 && x.topicId === 'g10_n_s')).toHaveLength(0);
    expect(ALL_DATA.filter((x) => x.grade === 11 && x.topicId === 'g10_n_s')).toHaveLength(12);
    expect(METAL_TOPICS.find((t) => t.id === 'g10_n_s')?.grade).toBe(11);
  });
});
