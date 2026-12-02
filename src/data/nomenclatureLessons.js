// ==================== BÀI GIẢNG QUY TẮC DANH PHÁP CHIA RIÊNG TỪNG LỚP 8 – 12 (KNTT) ====================
export const CARBON_PREFIXES = [
  { c: 1, pre: 'meth-', ex: 'methane' },
  { c: 2, pre: 'eth-', ex: 'ethane' },
  { c: 3, pre: 'prop-', ex: 'propane' },
  { c: 4, pre: 'but-', ex: 'butane' },
  { c: 5, pre: 'pent-', ex: 'pentane' },
  { c: 6, pre: 'hex-', ex: 'hexane' },
  { c: 7, pre: 'hept-', ex: 'heptane' },
  { c: 8, pre: 'oct-', ex: 'octane' },
  { c: 9, pre: 'non-', ex: 'nonane' },
  { c: 10, pre: 'dec-', ex: 'decane' },
];

export const LESSON_GRADES = [
  { grade: 8, label: 'KHTN 8' },
  { grade: 9, label: 'KHTN 9' },
  { grade: 10, label: 'Hóa 10' },
  { grade: 11, label: 'Hóa 11' },
  { grade: 12, label: 'Hóa 12' },
];

export const NOMENCLATURE_LESSONS = [
  // ======================== KHTN 8 ========================
  {
    id: 'les_8',
    grade: 8,
    subLabel: null,
    title: 'KHTN 8: Quy tắc gọi tên Oxide – Acid – Base – Muối',
    summary: '4 quy tắc nền tảng của hóa học vô cơ theo danh pháp tiếng Anh GDPT 2018.',
    topicIds: ['g8_oxide', 'g8_acid', 'g8_base', 'g8_salt'],
    rules: [
      {
        title: '1. Oxide kim loại',
        parts: ['Tên kim loại', '(hóa trị La Mã nếu nhiều HT)', 'oxide'],
        note: 'Na, K, Ca, Mg, Ba, Al, Zn, Ag chỉ có 1 hóa trị → KHÔNG ghi số La Mã. Fe (II, III), Cu (I, II) bắt buộc kèm (II), (III).',
        examples: [
          { itemId: 'nom_8_ox1', name: 'sodium oxide', breakdown: 'Na chỉ có hóa trị I → không ghi (I)' },
          { itemId: 'nom_8_ox2', name: 'calcium oxide', breakdown: 'Ca hóa trị II cố định → calcium oxide' },
          { itemId: 'nom_8_ox3', name: 'iron(III) oxide', breakdown: 'Fe nhiều hóa trị → ghi rõ iron(III)' },
          { itemId: 'nom_8_ox4', name: 'copper(II) oxide', breakdown: 'Cu hóa trị II → copper(II) oxide' },
        ],
      },
      {
        title: '2. Oxide phi kim',
        parts: ['Tiền tố (bỏ mono ở đầu)', 'Tên phi kim', 'Tiền tố + oxide'],
        note: 'Tiền tố chỉ số nguyên tử: 1 = mono, 2 = di, 3 = tri, 4 = tetra, 5 = penta.',
        examples: [
          { itemId: 'nom_8_ox8', name: 'carbon dioxide', breakdown: '1 C (bỏ mono) + 2 O (di)' },
          { itemId: 'nom_8_ox5', name: 'sulfur dioxide', breakdown: '1 S + 2 O (di)' },
          { itemId: 'nom_8_ox6', name: 'sulfur trioxide', breakdown: '1 S + 3 O (tri)' },
          { itemId: 'nom_8_ox7', name: 'diphosphorus pentoxide', breakdown: '2 P (di) + 5 O (pent)' },
        ],
      },
      {
        title: '3. Acid (Không O và Có O)',
        parts: ['Không O: hydro + gốc phi kim + ic acid', 'Có O: gốc phi kim + ic / ous acid'],
        note: 'Nhiều oxygen dùng đuôi -ic (H₂SO₄, HNO₃), ít oxygen dùng đuôi -ous (H₂SO₃).',
        examples: [
          { itemId: 'nom_8_ac1', name: 'hydrochloric acid', breakdown: 'Acid không O: hydro + chlor + ic acid' },
          { itemId: 'nom_8_ac2', name: 'sulfuric acid', breakdown: 'Nhiều O (SO₄) → đuôi -ic acid' },
          { itemId: 'nom_8_ac3', name: 'sulfurous acid', breakdown: 'Ít O (SO₃) → đuôi -ous acid' },
          { itemId: 'nom_8_ac4', name: 'nitric acid', breakdown: 'Gốc NO₃ → nitric acid' },
        ],
      },
      {
        title: '4. Base (Hydroxide)',
        parts: ['Tên kim loại', '(hóa trị nếu nhiều HT)', 'hydroxide'],
        note: 'Tương tự oxide kim loại, chỉ thay đuôi oxide thành hydroxide.',
        examples: [
          { itemId: 'nom_8_bs1', name: 'sodium hydroxide', breakdown: 'Na hóa trị I cố định + hydroxide' },
          { itemId: 'nom_8_bs3', name: 'copper(II) hydroxide', breakdown: 'Cu gắn 2 nhóm OH → copper(II)' },
          { itemId: 'nom_8_bs4', name: 'iron(III) hydroxide', breakdown: 'Fe gắn 3 nhóm OH → iron(III)' },
        ],
      },
      {
        title: '5. Muối (Trung hòa & Muối acid)',
        parts: ['Tên kim loại (+ HT)', 'Tên gốc acid (-ide / -ite / -ate)'],
        note: 'Gốc không O → -ide (Cl⁻: chloride); acid -ous → -ite (SO₃²⁻: sulfite); acid -ic → -ate (SO₄²⁻: sulfate). Còn H thêm "hydrogen".',
        examples: [
          { itemId: 'nom_8_sl1', name: 'sodium chloride', breakdown: 'Gốc Cl⁻ không O → đuôi -ide' },
          { itemId: 'nom_8_sl2', name: 'copper(II) sulfate', breakdown: 'Gốc SO₄²⁻ từ sulfuric → -ate' },
          { itemId: 'nom_8_sl4', name: 'sodium hydrogencarbonate', altName: 'baking soda', breakdown: 'Gốc HCO₃⁻ còn H → hydrogen + carbonate' },
          { itemId: 'nom_8_sl5', name: 'iron(III) chloride', breakdown: 'Fe hóa trị III + gốc Cl⁻ (chloride)' },
        ],
      },
    ],
    traps: [
      'Hay quên hóa trị La Mã của Fe(II/III), Cu(I/II) hoặc lại ghi thừa cho Na, Ca, Al.',
      'Nhầm đuôi -ide (chloride) với -ate (chlorate, sulfate, carbonate).',
    ],
  },

  // ======================== KHTN 9 ========================
  {
    id: 'les_9',
    grade: 9,
    subLabel: null,
    title: 'KHTN 9: 10 tiền tố mạch C & Hợp chất hữu cơ cơ bản',
    summary: 'Bước khởi đầu của Hóa hữu cơ: thuộc tiền tố số C và ghép đuôi -ane, -ene, -ol, -oic acid, -oate.',
    topicIds: ['g9_hydrocarbon', 'g9_alc_acid'],
    showCarbonTable: true,
    rules: [
      {
        title: '1. Alkane mạch thẳng (chỉ có liên kết đơn)',
        parts: ['Tiền tố số C (meth-, eth-, prop-, but-...)', '+ ane'],
        note: 'Công thức chung CₙH₂ₙ₊₂, chỉ chứa liên kết đơn C–C và C–H.',
        examples: [
          { itemId: 'nom_9_1', name: 'methane', breakdown: '1C (meth-) + -ane' },
          { itemId: 'nom_9_3', name: 'propane', breakdown: '3C (prop-) + -ane' },
          { itemId: 'nom_9_4', name: 'butane', breakdown: '4C thẳng (but-) + -ane' },
        ],
      },
      {
        title: '2. Alkene cơ bản (có 1 liên kết đôi C=C)',
        parts: ['Tiền tố số C (eth-, prop-...)', '+ ene'],
        note: 'Thay đuôi -ane của alkane thành -ene. Tên thường hay gặp: ethylene, propylene.',
        examples: [
          { itemId: 'nom_9_5', name: 'ethene', altName: 'ethylene', breakdown: '2C có 1 nối đôi C=C → ethene' },
          { itemId: 'nom_9_6', name: 'propene', altName: 'propylene', breakdown: '3C có 1 nối đôi C=C → propene' },
        ],
      },
      {
        title: '3. Alcohol, Acetic acid & Ester cơ bản',
        parts: ['Alcohol: alkane (bỏ -e) + ol', 'Acid: alkane (bỏ -e) + oic acid', 'Ester: gốc gắn O + gốc acid (-oate)'],
        note: 'Tính cả nguyên tử C trong nhóm –COOH vào tổng số C mạch chính.',
        examples: [
          { itemId: 'nom_9_7', name: 'ethanol', altName: 'ethylic alcohol', breakdown: '2C gắn –OH → ethane bỏ -e + ol' },
          { itemId: 'nom_9_8', name: 'ethanoic acid', altName: 'acetic acid', breakdown: '2C có nhóm –COOH → ethanoic acid' },
          { itemId: 'nom_9_9', name: 'ethyl ethanoate', altName: 'ethyl acetate', breakdown: 'Gốc –C₂H₅ (ethyl) trước + CH₃COO– (ethanoate)' },
        ],
      },
    ],
    traps: [
      'Quên tính nguyên tử C trong nhóm –COOH nên đọc nhầm CH₃COOH là methanoic acid (đúng là ethanoic acid — 2C).',
      'Đọc ngược ester: phải luôn đọc gốc gắn với O cầu nối (ethyl) lên trước.',
    ],
  },

  // ======================== HÓA 10 ========================
  {
    id: 'les_10',
    grade: 10,
    subLabel: null,
    title: 'Hóa 10: Halogen, Hydrogen halide & Muối vô cơ trọng tâm',
    summary: 'Phân biệt tên khí HX với dung dịch acid, gọi tên các muối chứa oxygen của halogen và chất oxi hóa kinh điển.',
    topicIds: ['g10_halogen', 'g10_inorg'],
    rules: [
      {
        title: '1. Khí Hydrogen halide (HX ở thể khí)',
        parts: ['hydrogen', 'tên gốc halogen (-ide)'],
        note: 'Ở thể khí gọi là hydrogen halide (HF: hydrogen fluoride); khi tan thành dung dịch acid mới gọi là hydrofluoric acid.',
        examples: [
          { itemId: 'nom_10_h1', name: 'hydrogen fluoride', altName: 'hydrofluoric acid', breakdown: 'Khí HF → hydrogen + fluoride' },
          { itemId: 'nom_10_h2', name: 'hydrogen bromide', altName: 'hydrobromic acid', breakdown: 'Khí HBr → hydrogen + bromide' },
        ],
      },
      {
        title: '2. Muối chứa oxygen của Halogen (ClO⁻, ClO₃⁻)',
        parts: ['Tên kim loại', 'hypo...ite (+1) / ...ate (+5)'],
        note: 'Số oxi hóa Cl tăng dần: ClO⁻ (hypochlorite) → ClO₂⁻ (chlorite) → ClO₃⁻ (chlorate) → ClO₄⁻ (perchlorate).',
        examples: [
          { itemId: 'nom_10_h3', name: 'sodium hypochlorite', breakdown: 'Gốc ClO⁻ (Cl = +1) → hypochlorite (nước Javel)' },
          { itemId: 'nom_10_h4', name: 'potassium chlorate', breakdown: 'Gốc ClO₃⁻ (Cl = +5) → chlorate' },
        ],
      },
      {
        title: '3. Hợp chất vô cơ trọng tâm (Oxi hóa – khử & Liên kết)',
        parts: ['Cation (K⁺, NH₄⁺, Al³⁺)', 'Anion (MnO₄⁻, Cr₂O₇²⁻, Cl⁻, SO₄²⁻)'],
        note: 'Ghi nhớ nhanh: NH₄⁺ (ammonium), MnO₄⁻ (permanganate), Cr₂O₇²⁻ (dichromate).',
        examples: [
          { itemId: 'nom_10_i1', name: 'potassium permanganate', breakdown: 'K⁺ + MnO₄⁻ (permanganate, Mn +7)' },
          { itemId: 'nom_10_i2', name: 'potassium dichromate', breakdown: '2 K⁺ + Cr₂O₇²⁻ (dichromate, Cr +6)' },
          { itemId: 'nom_10_i3', name: 'ammonium chloride', breakdown: 'Cation NH₄⁺ (ammonium) + Cl⁻ (chloride)' },
          { itemId: 'nom_10_i4', name: 'aluminium sulfate', breakdown: 'Al hóa trị III cố định + SO₄²⁻ (sulfate)' },
        ],
      },
    ],
    traps: [
      'Nhầm ammonium (ion NH₄⁺ trong muối) với ammonia (khí NH₃).',
      'Nhầm sodium hypochlorite (NaClO) với sodium chloride (NaCl) và potassium chlorate (KClO₃).',
    ],
  },

  // ======================== HÓA 11 – PHẦN A ========================
  {
    id: 'les_11a',
    grade: 11,
    subLabel: '11A. Hydrocarbon, iso/neo, cis/trans & Benzene',
    title: 'Hóa 11 (Phần A): Alkane (iso/neo), Cycloalkane, Alkene (cis/trans), Alkyne & Vòng Benzene',
    summary: 'Mỗi quy tắc đều gắn trực tiếp với công thức cấu tạo đánh số chuẩn IUPAC để bạn nhìn hình gọi tên ngay.',
    topicIds: ['g11_alkane', 'g11_cycloalkane', 'g11_alkene', 'g11_alkyne', 'g11_arene'],
    showCarbonTable: true,
    rules: [
      {
        title: '1. Alkane phân nhánh & Tiền tố iso-, neo-',
        parts: ['Vị trí nhánh –', 'Tên nhánh (Alphabet)', 'Mạch chính dài nhất', '+ ane'],
        note: 'Mẹo tên thường: đầu (CH₃)₂CH– (1 nhánh –CH₃ ở C2) dùng tiền tố iso-; khối (CH₃)₃C– (2 nhánh –CH₃ ở C2) dùng tiền tố neo- (đếm TỔNG số C toàn phân tử).',
        examples: [
          { itemId: 'nom_11_alk0', name: '2-methylpropane', altName: 'isobutane', breakdown: 'Mạch chính 3C, nhánh ở C2 | Tổng 4C dạng iso → isobutane' },
          { itemId: 'nom_11_alk1', name: '2-methylbutane', altName: 'isopentane', breakdown: 'Mạch chính 4C, nhánh ở C2 | Tổng 5C dạng iso → isopentane' },
          { itemId: 'nom_11_alk2', name: '2,2-dimethylpropane', altName: 'neopentane', breakdown: '2 nhánh cùng ở C2 → lặp số 2,2-di | Dạng neo 5C → neopentane' },
          { itemId: 'nom_11_alk3', name: '2,3-dimethylpentane', breakdown: 'Đánh số từ trái → bộ chỉ số (2,3) nhỏ hơn (3,4)' },
        ],
      },
      {
        title: '2. Cycloalkane (Hydrocarbon mạch vòng no)',
        parts: ['cyclo', 'tên alkane tương ứng'],
        note: 'Đếm số đỉnh của đa giác vòng no (chỉ có liên kết đơn, không có vòng tròn π bên trong).',
        examples: [
          { itemId: 'nom_11_cyc1', name: 'cyclopropane', breakdown: 'Vòng tam giác 3C → cyclo + propane' },
          { itemId: 'nom_11_cyc1b', name: 'cyclobutane', breakdown: 'Vòng vuông 4C → cyclo + butane' },
          { itemId: 'nom_11_cyc2', name: 'cyclopentane', breakdown: 'Vòng ngũ giác 5C → cyclo + pentane' },
          { itemId: 'nom_11_cyc3', name: 'cyclohexane', breakdown: 'Vòng lục giác no 6C (khác benzene!)' },
        ],
      },
      {
        title: '3. Alkene & Đồng phân hình học cis- / trans-',
        parts: ['(cis-/trans-)', 'Nhánh +', 'Mạch chính chứa C=C', '– vị trí C=C –', 'ene'],
        note: 'Luôn ưu tiên đánh số nhỏ nhất cho nối đôi C=C trước nhánh. Với abC=Ccd (a≠b, c≠d): mạch chính CÙNG phía là cis-, KHÁC phía (chéo) là trans-.',
        examples: [
          { itemId: 'nom_11_ene1', name: '2-methylbut-1-ene', breakdown: 'Ưu tiên đánh số 1 từ đầu có nối đôi C=C (-1-ene)' },
          { itemId: 'nom_11_ene_cis', name: 'cis-but-2-ene', breakdown: 'Hai nhóm –CH₃ nằm CÙNG 1 phía mặt phẳng C=C → cis-' },
          { itemId: 'nom_11_ene_trans', name: 'trans-but-2-ene', breakdown: 'Hai nhóm –CH₃ nằm KHÁC phía (chéo) → trans-' },
        ],
      },
      {
        title: '4. Alkyne (Chứa liên kết ba C≡C)',
        parts: ['Vị trí nhánh – Tên nhánh', 'Mạch chính chứa C≡C', '– vị trí C≡C –', 'yne'],
        note: 'Tương tự alkene: ưu tiên đánh số nhỏ nhất cho liên kết ba C≡C trước nhánh alkyl.',
        examples: [
          { itemId: 'nom_11_yne1', name: 'ethyne', altName: 'acetylene', breakdown: '2C nối ba C≡C → ethyne (tên thường: acetylene)' },
          { itemId: 'nom_11_yne2', name: 'but-2-yne', breakdown: '4C thẳng, nối ba giữa C2–C3 → but-2-yne' },
          { itemId: 'nom_11_yne3', name: '3-methylbut-1-yne', breakdown: 'Đánh số 1 từ nối ba (-1-yne) → nhánh ở C3' },
        ],
      },
      {
        title: '5. Vòng Benzene 1 nhánh & 2 vòng ghép (Arene)',
        parts: ['Tên nhánh (methyl, ethyl, vinyl, isopropyl)', '+ benzene'],
        note: 'Nhớ bộ 5 tên thường cực hay thi: toluene, styrene, cumene (isopropylbenzene), naphthalene (2 vòng ghép).',
        examples: [
          { itemId: 'nom_11_ar1', name: 'benzene', breakdown: 'Vòng thơm 6 cạnh có hệ liên hợp π ở giữa' },
          { itemId: 'nom_11_ar2', name: 'methylbenzene', altName: 'toluene', breakdown: 'Vòng benzene gắn 1 nhánh –CH₃' },
          { itemId: 'nom_11_ar3', name: 'styrene', altName: 'vinylbenzene', breakdown: 'Vòng benzene gắn gốc vinyl (–CH=CH₂)' },
          { itemId: 'nom_11_ar3b', name: 'isopropylbenzene', altName: 'cumene', breakdown: 'Vòng benzene gắn gốc nhánh isopropyl –CH(CH₃)₂' },
          { itemId: 'nom_11_ar5', name: 'naphthalene', breakdown: '2 vòng benzene ghép chung 1 cạnh (C₁₀H₈)' },
        ],
      },
      {
        title: '6. Vòng Benzene 2 nhánh — Quy tắc vị trí ortho (o-), meta (m-), para (p-)',
        parts: ['1,2- = ortho- (o-): Kề nhau', '1,3- = meta- (m-): Cách 1 đỉnh', '1,4- = para- (p-): Đối diện'],
        note: 'Đánh số 1 tại 1 nhóm thế rồi đi theo chiều ngắn nhất tới nhóm thế thứ hai.',
        examples: [
          { itemId: 'nom_11_ar_ox', name: '1,2-dimethylbenzene', altName: 'o-xylene', breakdown: '2 nhóm –CH₃ kề nhau (vị trí 1,2 = ortho)' },
          { itemId: 'nom_11_ar_mx', name: '1,3-dimethylbenzene', altName: 'm-xylene', breakdown: '2 nhóm –CH₃ cách nhau 1 đỉnh (vị trí 1,3 = meta)' },
          { itemId: 'nom_11_ar4', name: '1,4-dimethylbenzene', altName: 'p-xylene', breakdown: '2 nhóm –CH₃ đối diện qua tâm vòng (1,4 = para)' },
        ],
      },
    ],
    traps: [
      'Chuẩn GDPT 2018 đặt chỉ số ngay trước đuôi: but-1-ene, but-2-yne (KHÔNG viết 1-butene).',
      'Khi gọi tên thường iso-/neo-, phải đếm TỔNG số C (isobutane có 4C, neopentane có 5C).',
    ],
  },

  // ======================== HÓA 11 – PHẦN B ========================
  {
    id: 'les_11b',
    grade: 11,
    subLabel: '11B. Halogen, Alcohol, Phenol, Carbonyl & Acid',
    title: 'Hóa 11 (Phần B): Dẫn xuất Halogen, Alcohol (iso/tert/allyl/benzyl), Phenol, Carbonyl & Acid',
    summary: 'Nắm đuôi từng nhóm chức O và phân biệt các gốc dễ nhầm: vinyl vs allyl, sec- vs tert-, phenol vs benzyl.',
    topicIds: ['g11_halogen', 'g11_alcohol', 'g11_phenol', 'g11_aldehyde', 'g11_ketone', 'g11_acid'],
    rules: [
      {
        title: '1. Dẫn xuất Halogen (fluoro, chloro, bromo, iodo)',
        parts: ['Vị trí –', 'Tên halogen (Alphabet)', 'Tên hydrocarbon / benzene'],
        note: 'Gọi nguyên tử halogen như nhánh; xếp bảng chữ cái tiếng Anh (bromo trước chloro trước methyl). Nhớ gốc vinyl (CH₂=CH–) và sec-butyl (gắn ở C bậc II).',
        examples: [
          { itemId: 'nom_11_hal0', name: 'chloroethene', altName: 'vinyl chloride', breakdown: 'Gốc vinyl CH₂=CH– gắn Cl' },
          { itemId: 'nom_11_hal1', name: '2-chlorobutane', altName: 'sec-butyl chloride', breakdown: 'Cl gắn C bậc II (vị trí 2 trên mạch 4C)' },
          { itemId: 'nom_11_hal2', name: '1-bromo-2-methylpropane', altName: 'isobutyl bromide', breakdown: 'Alphabet: b (bromo) đứng trước m (methyl)' },
          { itemId: 'nom_11_hal3', name: 'chlorobenzene', altName: 'phenyl chloride', breakdown: 'Cl gắn trực tiếp vào vòng benzene' },
        ],
      },
      {
        title: '2. Alcohol mạch hở (iso-, tert-, allyl & Polyalcohol)',
        parts: ['Nhánh +', 'Mạch chính (bỏ -e)', '– vị trí –', 'ol'],
        note: 'Ưu tiên đánh số nhỏ nhất cho C gắn –OH (ưu tiên hơn cả nối đôi!). Polyalcohol giữ nguyên chữ "e" trước diol/triol.',
        examples: [
          { itemId: 'nom_11_alc1', name: 'propan-2-ol', altName: 'isopropyl alcohol', breakdown: 'Nhóm –OH ở C2 của mạch 3C (bậc II)' },
          { itemId: 'nom_11_alc1b', name: '2-methylpropan-1-ol', altName: 'isobutyl alcohol', breakdown: 'Đánh số 1 từ C gắn –OH, nhánh –CH₃ ở C2' },
          { itemId: 'nom_11_alc2', name: '2-methylpropan-2-ol', altName: 'tert-butyl alcohol', breakdown: '–OH gắn vào C bậc III (gốc tert-butyl)' },
          { itemId: 'nom_11_alc2b', name: 'prop-2-en-1-ol', altName: 'allyl alcohol', breakdown: 'Ưu tiên –OH số 1, nối đôi ở C2 (gốc allyl CH₂=CH–CH₂–)' },
          { itemId: 'nom_11_alc3', name: 'propane-1,2,3-triol', altName: 'glycerol', breakdown: 'Giữ nguyên chữ "e" của propane trước triol' },
        ],
      },
      {
        title: '3. Phân biệt Phenol (C₆H₅–OH) vs Benzyl alcohol (C₆H₅–CH₂–OH)',
        parts: ['–OH gắn THẲNG vòng → phenol', '–OH qua cầu –CH₂– → benzyl alcohol'],
        note: 'Cực hay bẫy: Phenol có tính acid yếu (tan trong NaOH), còn benzyl alcohol là alcohol thơm (KHÔNG tan trong NaOH).',
        examples: [
          { itemId: 'nom_11_ph1', name: 'phenol', breakdown: '–OH gắn trực tiếp đỉnh C của vòng benzene' },
          { itemId: 'nom_11_alc_bz', name: 'benzyl alcohol', altName: 'phenylmethanol', breakdown: 'Có cầu nối –CH₂– giữa vòng benzene và –OH' },
        ],
      },
      {
        title: '4. Aldehyde (–CHO → đuôi -al) & Ketone (–CO– → đuôi -one)',
        parts: ['Aldehyde: alkane (bỏ -e) + al', 'Ketone: alkane (bỏ -e) – vị trí – one'],
        note: 'C trong nhóm –CHO luôn là vị trí số 1 (không ghi số 1 trước -al). Vòng thơm gắn –CHO gọi là benzaldehyde.',
        examples: [
          { itemId: 'nom_11_ald2', name: 'ethanal', altName: 'acetaldehyde', breakdown: '2C (tính cả C nhóm –CHO) + đuôi -al' },
          { itemId: 'nom_11_ald3', name: '3-methylbutanal', breakdown: 'C của –CHO là số 1 → mạch 4C, nhánh ở C3' },
          { itemId: 'nom_11_ald4', name: 'benzaldehyde', breakdown: 'Nhóm –CHO gắn trực tiếp vòng benzene' },
          { itemId: 'nom_11_ket1', name: 'propanone', altName: 'acetone', breakdown: 'Ketone 3C đơn giản nhất (C=O ở giữa)' },
          { itemId: 'nom_11_ket2', name: 'pentan-2-one', breakdown: '5C, đánh số từ đầu gần C=O hơn → số 2' },
        ],
      },
      {
        title: '5. Carboxylic acid (–COOH → đuôi -oic acid)',
        parts: ['Nhánh +', 'Tên alkane (bỏ -e)', '+ oic acid'],
        note: 'C của nhóm –COOH luôn đánh số 1 và được tính vào tổng số C mạch chính.',
        examples: [
          { itemId: 'nom_11_ac1', name: 'methanoic acid', altName: 'formic acid', breakdown: '1C (nằm ngay trong –COOH) → methanoic acid' },
          { itemId: 'nom_11_ac2', name: '2-methylpropanoic acid', altName: 'isobutyric acid', breakdown: 'C của –COOH là số 1 → 3C, nhánh –CH₃ ở C2' },
          { itemId: 'nom_11_ac3', name: 'benzoic acid', breakdown: 'Nhóm –COOH gắn trực tiếp vào vòng benzene' },
        ],
      },
    ],
    traps: [
      'Nhầm phenol (C₆H₅OH) với benzyl alcohol (C₆H₅CH₂OH).',
      'Nhầm đuôi -ol (alcohol), -al (aldehyde) và -one (ketone).',
    ],
  },

  // ======================== HÓA 12 – PHẦN A ========================
  {
    id: 'les_12a',
    grade: 12,
    subLabel: '12A. Ester, Chất béo & Carbohydrate',
    title: 'Hóa 12 (Phần A): Ester (vinyl, isoamyl, phenyl/benzyl), Chất béo & Vòng Carbohydrate',
    summary: 'Mẹo cắt đôi nhóm –COO– để đọc đúng mọi ester, quy tắc đổi đuôi chất béo và đọc công thức vòng Haworth.',
    topicIds: ['g12_ester', 'g12_lipid', 'g12_carb'],
    rules: [
      {
        title: '1. Ester mạch hở & Gốc đặc biệt (vinyl, isoamyl)',
        parts: ['Tên gốc R\' (gắn –O–)', 'Tên gốc acid RCOO– (đổi -ic → -ate / -oate)'],
        note: 'Mẹo: Cắt giữa nhóm –COO–, LUÔN đọc gốc hydrocarbon gắn trực tiếp với nguyên tử O cầu nối TRƯỚC.',
        examples: [
          { itemId: 'nom_12_est1', name: 'methyl methanoate', altName: 'methyl formate', breakdown: 'Gốc gắn O: –CH₃ (methyl) + HCOO– (1C: methanoate)' },
          { itemId: 'nom_12_est2', name: 'methyl propanoate', altName: 'methyl propionate', breakdown: 'Gốc gắn O: methyl + phần acid 3C: propanoate' },
          { itemId: 'nom_12_est4', name: 'vinyl acetate', altName: 'ethenyl ethanoate', breakdown: 'Gốc gắn O là vinyl (–CH=CH₂) + acetate' },
          { itemId: 'nom_12_est5', name: 'isoamyl acetate', altName: '3-methylbutyl ethanoate', breakdown: 'Gốc 5C nhánh iso (isoamyl) + acetate (mùi chuối chín)' },
        ],
      },
      {
        title: '2. Ester vòng thơm — Phân biệt Phenyl (–C₆H₅) vs Benzyl (–CH₂–C₆H₅)',
        parts: ['–COO–C₆H₅: phenyl ...', '–COO–CH₂–C₆H₅: benzyl ...'],
        note: 'Phenyl acetate là ester của phenol (phản ứng 2 NaOH → 2 muối); Benzyl acetate có cầu –CH₂– (mùi hoa nhài, phản ứng 1 NaOH).',
        examples: [
          { itemId: 'nom_12_est6', name: 'phenyl acetate', altName: 'phenyl ethanoate', breakdown: 'Vòng benzene gắn TRỰC TIẾP vào O → gốc phenyl' },
          { itemId: 'nom_12_est7', name: 'benzyl acetate', altName: 'benzyl ethanoate', breakdown: 'Có cầu nối –CH₂– nối vào vòng → gốc benzyl' },
        ],
      },
      {
        title: '3. Chất béo — Triglyceride (RCOO)₃C₃H₅',
        parts: ['tri', 'Tên acid béo (đổi -ic → -in)'],
        note: 'C₁₅H₃₁: palmitic (no/rắn) | C₁₇H₃₅: stearic (no/rắn) | C₁₇H₃₃: oleic (1 C=C/lỏng) | C₁₇H₃₁: linoleic (2 C=C/lỏng).',
        examples: [
          { itemId: 'nom_12_lip1', name: 'tripalmitin', breakdown: '3 gốc C₁₅H₃₁COO– (palmitic → tripalmitin)' },
          { itemId: 'nom_12_lip2', name: 'tristearin', breakdown: '3 gốc C₁₇H₃₅COO– (stearic → tristearin)' },
          { itemId: 'nom_12_lip3', name: 'triolein', breakdown: '3 gốc C₁₇H₃₃COO– (oleic → triolein, lỏng)' },
          { itemId: 'nom_12_lip4', name: 'trilinolein', breakdown: '3 gốc C₁₇H₃₁COO– (linoleic → trilinolein, lỏng)' },
        ],
      },
      {
        title: '4. Carbohydrate (Công thức vòng Haworth chuẩn SGK)',
        parts: ['Vòng 6 cạnh: glucose', 'Vòng 5 cạnh: fructose', '–OH (C1/C2) XUỐNG = α | LÊN = β'],
        note: 'Saccharose ghép từ 1 vòng 6 cạnh (α-glucose) nối cầu O với 1 vòng 5 cạnh (β-fructose).',
        examples: [
          { itemId: 'nom_12_cb1', name: 'alpha-glucose', breakdown: 'Vòng 6 cạnh (5C + 1O), –OH ở C1 hướng XUỐNG' },
          { itemId: 'nom_12_cb2', name: 'beta-glucose', breakdown: 'Vòng 6 cạnh (5C + 1O), –OH ở C1 hướng LÊN' },
          { itemId: 'nom_12_cb3', name: 'beta-fructose', breakdown: 'Vòng 5 cạnh (4C + 1O), –OH ở C2 hướng LÊN' },
          { itemId: 'nom_12_cb4', name: 'saccharose', altName: 'sucrose', breakdown: 'Ghép vòng 6 cạnh α-glucose + vòng 5 cạnh β-fructose' },
        ],
      },
    ],
    traps: [
      'Đọc ngược ester (ví dụ CH₃CH₂COOCH₃ phải đọc methyl trước, propanoate sau).',
      'Nhầm phenyl acetate (CH₃COOC₆H₅) với benzyl acetate (CH₃COOCH₂C₆H₅).',
    ],
  },

  // ======================== HÓA 12 – PHẦN B ========================
  {
    id: 'les_12b',
    grade: 12,
    subLabel: '12B. Amine, Amino acid & Polymer',
    title: 'Hóa 12 (Phần B): Amine (N-nhánh), Amino acid & Polymer',
    summary: 'Phân biệt danh pháp thay thế với gốc–chức của Amine, gọi tên 5 Amino acid trọng tâm và quy ước ngoặc đơn Polymer.',
    topicIds: ['g12_amine', 'g12_amino', 'g12_polymer'],
    rules: [
      {
        title: '1. Amine (Tên thay thế & Tên gốc–chức)',
        parts: ['Thay thế: (N-nhánh) + alkane (bỏ -e) + (-vị trí-) + amine', 'Gốc–chức: Tên gốc (Alphabet) + amine'],
        note: 'Amine bậc II, III: mạch C dài nhất làm mạch chính, gốc nhỏ gắn trực tiếp lên N ghi vị trí "N-".',
        examples: [
          { itemId: 'nom_12_am1', name: 'ethanamine', altName: 'ethylamine', breakdown: 'Amine bậc I 2C → ethane bỏ -e + amine' },
          { itemId: 'nom_12_am1b', name: 'propan-2-amine', altName: 'isopropylamine', breakdown: '–NH₂ ở C2 (chú ý: vẫn là amine BẬC I!)' },
          { itemId: 'nom_12_am2', name: 'N-methylmethanamine', altName: 'dimethylamine', breakdown: 'Amine bậc II: nhánh –CH₃ trên N ghi là N-methyl' },
          { itemId: 'nom_12_am2b', name: 'trimethylamine', altName: 'N,N-dimethylmethanamine', breakdown: 'Amine bậc III có 3 gốc –CH₃ gắn quanh N' },
          { itemId: 'nom_12_am3', name: 'benzenamine', altName: 'aniline', breakdown: 'Vòng benzene gắn trực tiếp –NH₂' },
        ],
      },
      {
        title: '2. Amino acid (Gọi nhóm –NH₂ là tiền tố "amino-")',
        parts: ['Vị trí – amino +', '(nhánh alkyl) +', 'Tên carboxylic acid (C của –COOH là số 1)'],
        note: 'Nhóm –COOH là chức chính (-oic acid). Dicarboxylic acid giữ nguyên chữ "e" trước dioic (pentanedioic).',
        examples: [
          { itemId: 'nom_12_aa1', name: '2-aminoethanoic acid', altName: 'glycine', breakdown: '2C, –NH₂ ở C2 (Cα)' },
          { itemId: 'nom_12_aa2', name: '2-aminopropanoic acid', altName: 'alanine', breakdown: '3C, –NH₂ ở C2' },
          { itemId: 'nom_12_aa2b', name: '2-amino-3-methylbutanoic acid', altName: 'valine', breakdown: '4C, xếp Alphabet: 2-amino trước 3-methyl' },
          { itemId: 'nom_12_aa3', name: '2-aminopentanedioic acid', altName: 'glutamic acid', breakdown: '5C, 2 nhóm –COOH (pentanedioic), –NH₂ ở C2' },
          { itemId: 'nom_12_aa4', name: '2,6-diaminohexanoic acid', altName: 'lysine', breakdown: '6C, 2 nhóm –NH₂ ở C2 và C6' },
        ],
      },
      {
        title: '3. Polymer (Quy tắc ngoặc đơn)',
        parts: ['Monomer 1 từ: poly + tên monomer', 'Monomer ≥ 2 từ: poly(tên monomer)'],
        note: 'Monomer 1 từ viết liền không ngoặc (polyethylene, polystyrene); từ 2 từ trở lên BẮT BUỘC có ngoặc đơn.',
        examples: [
          { itemId: 'nom_12_pol1', name: 'polyethylene', altName: 'PE', breakdown: 'Monomer "ethylene" 1 từ → viết liền' },
          { itemId: 'nom_12_pol2', name: 'poly(vinyl chloride)', altName: 'PVC', breakdown: 'Monomer "vinyl chloride" 2 từ → đóng ngoặc đơn' },
          { itemId: 'nom_12_pol2b', name: 'polystyrene', altName: 'PS', breakdown: 'Monomer "styrene" 1 từ → viết liền' },
          { itemId: 'nom_12_pol2c', name: 'poly(methyl methacrylate)', altName: 'PMMA', breakdown: 'Monomer 2 từ → đóng ngoặc (thủy tinh hữu cơ)' },
          { itemId: 'nom_12_pol3', name: 'nylon-6,6', breakdown: 'Đồng trùng ngưng 2 monomer đều có 6C' },
        ],
      },
    ],
    traps: [
      'Nhầm bậc amine với bậc carbon: propan-2-amine vẫn là AMINE BẬC I vì N chỉ nối 1 C.',
      'Quên ngoặc đơn khi viết poly(vinyl chloride) hoặc quên giữ chữ "e" trong 2-aminopentanedioic acid.',
    ],
  },
];