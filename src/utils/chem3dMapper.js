// ==================== BỘ GIẢI MÃ & ÁNH XẠ THÔNG MINH HỌC LIỆU (8–12) -> MÔ HÌNH 3D / THÍ NGHIỆM ====================
import { CHEM_3D_BY_ID, CHEM_3D_CATALOG } from '../data/chem3dCatalog';

// Ranh giới từ tương thích đầy đủ chữ có dấu tiếng Việt (tránh khớp "khi", "chi" thành "hi")
const WB_L = '(?<![\\p{L}\\p{N}])';
const WB_R = '(?![\\p{L}\\p{N}])';
const wordRe = (pattern) => new RegExp(`${WB_L}(?:${pattern})${WB_R}`, 'iu');

function computeShellsFromZ(z = 6) {
  const safeZ = Math.max(1, Math.min(36, Math.floor(Number(z) || 6)));
  if (safeZ <= 2) return [safeZ];
  if (safeZ <= 10) return [2, safeZ - 2];
  if (safeZ <= 18) return [2, 8, safeZ - 10];
  if (safeZ === 19) return [2, 8, 8, 1];
  if (safeZ === 20) return [2, 8, 8, 2];
  if (safeZ === 24) return [2, 8, 13, 1]; // Bẫy bán bão hòa Cr [Ar] 3d⁵ 4s¹
  if (safeZ === 29) return [2, 8, 18, 1]; // Bẫy bão hòa Cu [Ar] 3d¹⁰ 4s¹
  if (safeZ <= 30) return [2, 8, 8 + (safeZ - 20), 2];
  return [2, 8, 18, safeZ - 28];
}

const HYBRID_KEY_TO_MODEL_ID = {
  BeCl2: 'hyb_sp_becl2',
  CO2: 'hyb_sp_co2',
  C2H2: 'hyb_sp_c2h2',
  HCN: 'hyb_sp_c2h2',
  N2: 'ovl_triple_n2_c2h2',
  BF3: 'hyb_sp2_bf3',
  C2H4: 'hyb_sp2_c2h4',
  HCHO: 'hyb_sp2_c2h4',
  C6H6: 'hyb_sp2_c6h6',
  SO2: 'hyb_sp2_so2',
  CH4: 'hyb_sp3_ch4',
  NH4: 'bond_dative_nh4',
  'NH4+': 'bond_dative_nh4',
  NH3: 'hyb_sp3_nh3',
  H2O: 'hyb_sp3_h2o',
  sp: 'hyb_sp_c2h2',
  sp2: 'hyb_sp2_c2h4',
  'sp²': 'hyb_sp2_c2h4',
  sp3: 'hyb_sp3_ch4',
  'sp³': 'hyb_sp3_ch4',
  ss: 'ovl_ss_h2',
  pp_sigma: 'ovl_pp_cl2',
  pp_pi: 'ovl_double_c2h4',
};

export function resolveHybrid3DModelByKey(key = 'CH4') {
  const clean = String(key || '').trim();
  const id = HYBRID_KEY_TO_MODEL_ID[clean] || 'hyb_sp3_ch4';
  return CHEM_3D_BY_ID[id] || CHEM_3D_BY_ID.hyb_sp3_ch4;
}

const KEYWORD_RULES = [
  // 1. Phức chất kim loại chuyển tiếp (Lớp 12 Ch. 8)
  { re: wordRe('cisplatin|ptcl2|pt\\(nh3\\)2|vuông\\s*phẳng'), id: 'coord_cisplatin' },
  { re: wordRe('cocl4|tetrachlorocobaltate'), id: 'coord_co_cl4' },
  { re: wordRe('zn\\(oh\\)4|tetrahydroxozincate|al\\(oh\\)4'), id: 'coord_zn_oh4' },
  { re: wordRe('fe\\(cn\\)6|hexacyanoferrate|phức\\s*xanh\\s*phổ'), id: 'coord_fe_cn6' },
  { re: wordRe('cu\\(h2o\\)6|cu\\(nh3\\)4|hexaaquacopper|phức\\s*chất|phối\\s*tử|số\\s*phối\\s*trí'), id: 'coord_cu_h2o6' },

  // 2. Pin điện hóa & Điện phân
  { re: wordRe('galvani|e°pin|cầu\\s*muối|thế\\s*điện\\s*cực|pin\\s*điện'), id: 'sim_galvanic_zn_cu' },
  { re: wordRe('điện\\s*phân|faraday|cathode.*anode'), id: 'sim_electrolysis_cucl2' },

  // 3. Cân bằng Le Chatelier
  { re: /no[2₂].*n[2₂]o[4₄]|n[2₂]o[4₄].*no[2₂]/iu, id: 'sim_lechatelier_no2' },
  { re: /haber|tổng\s*hợp\s*nh[3₃]|n[2₂]\s*\+\s*3h[2₂]|le\s*chatelier/iu, id: 'sim_lechatelier_nh3' },

  // 4. AO, Lai hóa & Xen phủ chuyên sâu (Lớp 10)
  { re: wordRe('ao\\s*3d|phân\\s*lớp\\s*d|orbital\\s*d'), id: 'ao_d' },
  { re: wordRe('ao\\s*2?p[_xₓ]|trục\\s*ox'), id: 'ao_px' },
  { re: wordRe('ao\\s*2?p[_yᵧ]|trục\\s*oy'), id: 'ao_py' },
  { re: wordRe('ao\\s*2?p[_z₂]|trục\\s*oz'), id: 'ao_pz' },
  { re: wordRe('hình\\s*cầu\\s*ao|ao\\s*[123]?s'), id: 'ao_s' },
  { re: /(?<![\p{L}\p{N}])s[–-]s(?![\p{L}\p{N}])|hyb_col_h2|hyb_col_hd/iu, id: 'ovl_ss_h2' },
  { re: /(?<![\p{L}\p{N}])s[–-]p(?![\p{L}\p{N}])|hyb_col_h(f|cl|br|i)|hyb_col_lih/iu, id: 'ovl_sp_hcl' },
  { re: /(?<![\p{L}\p{N}])p[–-]p(?![\p{L}\p{N}])|hyb_col_(f2|cl2|br2|i2|icl)/iu, id: 'ovl_pp_cl2' },
  { re: /hyb_col_pi_(n2|c2h2)|1\s*σ\s*\+\s*2\s*π/iu, id: 'ovl_triple_n2_c2h2' },
  { re: /hyb_col_pi|xen\s*phủ\s*bên|1\s*σ\s*\+\s*1\s*π/iu, id: 'ovl_double_c2h4' },
  { re: wordRe('becl2|becl₂|bef2|bef₂|lai\\s*hóa\\s*sp'), id: 'hyb_sp_becl2' },
  { re: wordRe('bf3|bf₃|bcl3|bcl₃|lai\\s*hóa\\s*sp[²2]'), id: 'hyb_sp2_bf3' },
  { re: wordRe('lai\\s*hóa\\s*sp[³3]|vsepr'), id: 'hyb_sp3_ch4' },

  // 5. Liên kết cho–nhận, Liên kết Hydrogen & Tương tác van der Waals (Lớp 10 Ch. 3)
  { re: /(?<![\p{L}\p{N}])(?:nh4\+|nh₄⁺|ammonium)(?![\p{L}\p{N}])/iu, id: 'bond_dative_nh4' },
  { re: /(?<![\p{L}\p{N}])(?:h3o\+|h₃o⁺|hydronium|oxonium)(?![\p{L}\p{N}])/iu, id: 'bond_dative_h3o' },
  { re: wordRe('neopentane|2,2-dimethylpropane'), id: 'vdw_neopentane' },
  { re: wordRe('pentane|c5h12|c₅h₁₂'), id: 'vdw_pentane' },
  { re: /(?:van\s*der\s*waals|lưỡng\s*cực).*?(?<![\p{L}\p{N}])hcl(?![\p{L}\p{N}])|(?<![\p{L}\p{N}])hcl(?![\p{L}\p{N}]).*?(?:van\s*der\s*waals|lưỡng\s*cực)/iu, id: 'vdw_hcl' },
  { re: /zig-?zag.*?(?<![\p{L}\p{N}])hf(?![\p{L}\p{N}])|(?<![\p{L}\p{N}])hf(?![\p{L}\p{N}]).*?(?:hydrogen|sôi)|(?:chuỗi|sôi).*?(?<![\p{L}\p{N}])hf(?![\p{L}\p{N}])/iu, id: 'hbond_hf_chain' },
  { re: /(ethanol|c2h5oh|c₂h₅oh).*?(nước|h2o|h₂o|hydrogen)/iu, id: 'hbond_ethanol_water' },
  { re: /liên\s*kết\s*hydrogen|nước\s*đá|t°\s*sôi.*?(?<![\p{L}\p{N}])(?:h2o|h₂o)(?![\p{L}\p{N}])/iu, id: 'hbond_h2o_network' },

  // 6. Hợp chất Hữu cơ & Sinh hóa (Lớp 9, 11, 12)
  { re: wordRe('peptide|biuret|gly[–-]ala|ala[–-]gly|protein'), id: 'org_dipeptide' },
  { re: wordRe('alanine|c3h7no2|c₃h₇no₂|2-aminopropanoic'), id: 'org_alanine' },
  { re: wordRe('glycine|h2n[–-]?ch2[–-]?cooh|amino\\s*acid|điện\\s*di|zwitterion|ion\\s*lưỡng\\s*cực'), id: 'org_glycine' },
  { re: wordRe('aniline|c6h5nh2|c₆h₅nh₂|benzenamine'), id: 'org_aniline' },
  { re: wordRe('methylamine|ethylamine|dimethylamine|trimethylamine|amine|ch3nh2|ch₃nh₂|c2h5nh2|c₂h₅nh₂'), id: 'org_methylamine' },
  { re: wordRe('polymer|trùng\\s*hợp|trùng\\s*ngưng|polyethylene|pvc|nylon|cao\\s*su'), id: 'poly_pe_pvc_nylon' },
  { re: wordRe('saccharose|sucrose|maltose|c12h22o11|c₁₂h₂₂o₁₁|tinh\\s*bột|cellulose'), id: 'org_saccharose' },
  { re: wordRe('fructose|fructofuranose'), id: 'org_fructose' },
  { re: wordRe('glucose|glucopyranose|c6h12o6|c₆h₁₂o₆|carbohydrate'), id: 'org_glucose' },
  { re: wordRe('tristearin|triolein|tripalmitin|chất\\s*béo|xà\\s*phòng|lipid'), id: 'org_tristearin' },
  { re: wordRe('ethyl\\s*acetate|methyl\\s*acetate|methyl\\s*acrylate|ch3cooc2h5|ch₃cooc₂h₅|ester'), id: 'org_ethyl_acetate' },
  { re: wordRe('formic|methanoic|hcooh'), id: 'org_formic_acid' },
  { re: wordRe('acetic|ethanoic|propanoic|ch3cooh|ch₃cooh|carboxylic|giấm'), id: 'org_acetic_acid' },
  { re: wordRe('acetone|propanone|butanone|ch3coch3|ch₃coch₃|ketone'), id: 'org_acetone' },
  { re: wordRe('methanal|formaldehyde|hcho'), id: 'org_methanal' },
  { re: wordRe('ethanal|acetaldehyde|propanal|benzaldehyde|ch3cho|ch₃cho|aldehyde|tráng\\s*bạc|tollens'), id: 'org_ethanal' },
  { re: wordRe('phenol|c6h5oh|c₆h₅oh'), id: 'org_phenol' },
  { re: wordRe('glycerol|propane-1,2,3-triol|c3h5\\(oh\\)3|c₃h₅\\(oh\\)₃'), id: 'org_glycerol' },
  { re: wordRe('methanol|ch3oh|ch₃oh'), id: 'org_methanol' },
  { re: wordRe('ethanol|ethylic|c2h5oh|c₂h₅oh|ch3ch2oh|propan-[12]-ol|benzyl\\s*alcohol|alcohol'), id: 'org_ethanol' },
  { re: wordRe('styrene|vinylbenzene|c6h5[–-]?ch=ch2'), id: 'org_styrene' },
  { re: wordRe('toluene|methylbenzene|c6h5ch3|c₆h₅ch₃'), id: 'org_toluene' },
  { re: wordRe('benzene|c6h6|c₆h₆|arene'), id: 'org_benzene' },
  { re: wordRe('propyne|but-[12]-yne|c3h4|c₃h₄'), id: 'org_propyne' },
  { re: wordRe('ethyne|acetylene|c2h2|c₂h₂|alkyne'), id: 'org_ethyne' },
  { re: wordRe('cis[-–\\s]*but|đồng\\s*phân\\s*hình\\s*học\\s*cis'), id: 'org_cis_but2ene' },
  { re: wordRe('trans[-–\\s]*but|đồng\\s*phân\\s*hình\\s*học\\s*trans'), id: 'org_trans_but2ene' },
  { re: wordRe('propene|methylpropene|but-[12]-ene|markovnikov|c3h6|c₃h₆|c4h8|c₄h₈'), id: 'org_propene' },
  { re: wordRe('ethene|ethylene|c2h4|c₂h₄|alkene'), id: 'org_ethene' },
  { re: wordRe('isobutane|2-methylpropane|c4h10|c₄h₁₀|butane'), id: 'org_isobutane' },
  { re: wordRe('propane|c3h8|c₃h₈|lpg'), id: 'org_propane' },
  { re: wordRe('ethane|c2h6|c₂h₆'), id: 'org_ethane' },
  { re: wordRe('methane|ch4|ch₄|alkane'), id: 'org_methane' },

  // 7. Vô cơ & Mạng tinh thể đặc trưng (ranh giới từ chặt hai đầu cho mọi công thức ngắn)
  { re: wordRe('nacl|muối\\s*ăn|liên\\s*kết\\s*ion|tinh\\s*thể\\s*ion'), id: 'mol_nacl_lattice' },
  { re: wordRe('h2so4|h₂so₄|sulfuric|oleum'), id: 'mol_h2so4' },
  { re: wordRe('hno3|hno₃|nitric'), id: 'mol_hno3' },
  { re: wordRe('caco3|caco₃|đá\\s*vôi|nước\\s*cứng'), id: 'mol_caco3' },
  { re: wordRe('naoh|koh|ba\\(oh\\)2|ca\\(oh\\)2'), id: 'mol_naoh' },
  { re: wordRe('so2|so₂|sulfur\\s*dioxide'), id: 'mol_so2' },
  { re: wordRe('co2|co₂|carbon\\s*dioxide'), id: 'mol_co2' },
  { re: wordRe('nh3|nh₃|ammonia'), id: 'mol_nh3' },
  { re: wordRe('hcl|hydrochloric|hydrogen\\s*chloride'), id: 'mol_hcl' },
  { re: wordRe('cl2|cl₂|dichlorine'), id: 'mol_cl2' },
  { re: wordRe('n2|n₂|dinitrogen'), id: 'mol_n2' },
  { re: wordRe('o2|o₂|dioxygen'), id: 'mol_o2' },
  { re: wordRe('h2o|h₂o'), id: 'mol_h2o' },
  { re: wordRe('h2|h₂|dihydrogen'), id: 'mol_h2' },
  { re: wordRe('gang|thép|mạng\\s*tinh\\s*thể\\s*sắt|tinh\\s*thể\\s*fe'), id: 'lattice_fe' },
  { re: wordRe('mạng\\s*tinh\\s*thể\\s*đồng|tinh\\s*thể\\s*cu'), id: 'lattice_cu' },
  { re: wordRe('mạng\\s*tinh\\s*thể\\s*nhôm|tinh\\s*thể\\s*al|bauxite'), id: 'lattice_al' },
];

// Các câu hỏi lý thuyết thuần (phương pháp học tập, phổ khối lượng, đếm hạt cơ bản, quy luật BTH) không có mẫu 3D cụ thể
const NON_3D_CONCEPT_RE =
  /đối\s*tượng\s*nghiên\s*cứu|phương\s*pháp\s*nghiên\s*cứu|nguyên\s*tử\s*khối\s*trung\s*bình|phổ\s*khối\s*lượng|tổng\s*số\s*hạt|bán\s*kính\s*nguyên\s*tử|độ\s*âm\s*điện|phóng\s*đại\s*hạt\s*nhân|cấu\s*tạo\s*bảng\s*tuần\s*hoàn|bẫy\s*số\s*oxi\s*hóa|số\s*oxi\s*hóa\s*của/iu;

// Các câu hỏi kiểm tra trực tiếp góc liên kết / kiểu lai hóa (cần chống lộ đáp án trên màn hình học sinh trước khi nộp)
const ANGLE_OR_HYB_QUESTION_RE =
  /góc\s*liên\s*kết|kiểu\s*lai\s*hóa|trạng\s*thái\s*lai\s*hóa|lai\s*hóa\s*(?:sp|gì|nào)|hình\s*học\s*phân\s*tử|vsepr|dạng\s*hình\s*học/iu;

function matchRulesInText(text) {
  if (!text) return null;
  for (const rule of KEYWORD_RULES) {
    if (rule.re.test(text) && CHEM_3D_BY_ID[rule.id]) {
      return CHEM_3D_BY_ID[rule.id];
    }
  }
  return null;
}

/**
 * Nhận diện mô hình 3D / mô phỏng thí nghiệm sát nhất cho một học liệu.
 * - Ưu tiên công thức & tiêu đề trước, sau đó mới đến nội dung câu hỏi.
 * - Không tìm được mẫu đúng chất hoặc đúng khái niệm thì trả về null (ẩn nút "Minh họa 3D").
 * - Khi studentSafe = true và chưa nộp bài (studentAnswered = false), chống lộ đáp án ở các câu Ô lượng tử, Lab, Lai hóa/góc liên kết.
 */
export function resolveItem3DModel(item, { studentSafe = false, studentAnswered = false } = {}) {
  if (!item || typeof item !== 'object') return null;

  const hideBeforeSubmit = Boolean(studentSafe && !studentAnswered);

  // 1. Game Ô lượng tử có số hiệu nguyên tử Z
  if (item.gameId === 'orbital' && Number.isFinite(Number(item.z)) && Number(item.z) >= 1) {
    // Trước khi học sinh nộp bài: ẩn nút 3D vì tiêu đề/mô hình Bohr có cấu hình electron & phân bố lớp
    if (hideBeforeSubmit) return null;
    const zNum = Number(item.z);
    const shells = computeShellsFromZ(zNum);
    const sym = item.symbol || 'X';
    return {
      ...CHEM_3D_BY_ID.atom_bohr_c,
      id: `dyn_atom_z${zNum}`,
      title: `Mô hình 3D Nguyên tử ${item.name || sym} (Z = ${zNum})`,
      formula: `${sym} (${item.configText || `${shells.join(', ')} e`})`,
      iupac: `${item.name || sym} atom`,
      grades: [item.grade || 10],
      atomicZ: zNum,
      shells,
      bondAngle: `${shells.length} lớp vỏ electron (${shells.join(', ')})`,
      desc: `Hạt nhân +${zNum}, các lớp ${shells.join(', ')}. Mô hình lớp electron để dễ đếm. Theo mô hình hiện đại, electron chuyển động trong các orbital.`,
    };
  }

  // 2. Game Bảng tuần hoàn (so sánh độ âm điện, bán kính, tính kim loại/phi kim giữa nhiều nguyên tố): không gán mẫu phân tử đơn lẻ
  if (item.gameId === 'periodic_trend') {
    return null;
  }

  // 3. Game Năng lượng & Tốc độ phản ứng (Lớp 10 Ch. 5 & Ch. 6)
  if (item.gameId === 'thermo_kinetics') {
    if (item.chapterId === 'k10_c6' || /tốc\s*độ|xúc\s*tác|va\s*chạm|van.*hoff/iu.test(`${item.title || ''} ${item.question || ''}`)) {
      return CHEM_3D_BY_ID.sim_kinetics_collision;
    }
    return CHEM_3D_BY_ID.sim_enthalpy_exo;
  }

  // 4. Game Lab nhận biết ống nghiệm
  if (item.gameId === 'lab') {
    // Chống lộ thuốc thử đúng / hiện tượng trên màn hình học sinh trước khi kiểm tra
    if (hideBeforeSubmit) return null;
    const labText = `${item.title || ''} ${item.prompt || ''}`;
    if (/cu\(nh3\)4|cocl4|phức/iu.test(labText)) return CHEM_3D_BY_ID.coord_cu_h2o6;
    if (/biuret|peptide|lòng\s*trắng/iu.test(labText)) return CHEM_3D_BY_ID.org_dipeptide;
    if (/glucose|saccharose|glycerol/iu.test(labText)) return CHEM_3D_BY_ID.org_glucose;
    return {
      ...CHEM_3D_BY_ID.sim_acid_metal_base,
      title: `Thí nghiệm ống nghiệm 3D: ${item.title || 'Nhận biết hóa chất'}`,
      formula: studentSafe ? 'Phòng Lab 3D' : (item.correctReagent ? `Thuốc thử: ${item.correctReagent}` : 'Phòng Lab 3D'),
    };
  }

  // 5. Game Xen phủ & Lai hóa (Lớp 10 Ch. 3 & Chuyên đề 1)
  if (item.gameId === 'hybridization') {
    // Chống lộ góc liên kết và kiểu lai hóa trên màn hình học sinh trước khi nộp
    if (hideBeforeSubmit) return null;
    const keyHint = item.vseprKey || item.molKey || '';
    if (keyHint && HYBRID_KEY_TO_MODEL_ID[keyHint]) {
      return CHEM_3D_BY_ID[HYBRID_KEY_TO_MODEL_ID[keyHint]];
    }
    const fStr = `${item.id || ''} ${item.formula || ''} ${item.title || ''}`;
    if (/c2h2|c₂h₂|hcn/iu.test(fStr)) return item.mode === 'collision' ? CHEM_3D_BY_ID.ovl_triple_n2_c2h2 : CHEM_3D_BY_ID.hyb_sp_c2h2;
    if (/co2|co₂/iu.test(fStr)) return CHEM_3D_BY_ID.hyb_sp_co2;
    if (/becl2|becl₂|bef2/iu.test(fStr)) return CHEM_3D_BY_ID.hyb_sp_becl2;
    if (/c6h6|c₆h₆|benzene/iu.test(fStr)) return CHEM_3D_BY_ID.hyb_sp2_c6h6;
    if (/c2h4|c₂h₄|hcho/iu.test(fStr)) return item.mode === 'collision' ? CHEM_3D_BY_ID.ovl_double_c2h4 : CHEM_3D_BY_ID.hyb_sp2_c2h4;
    if (/bf3|bf₃|bcl3/iu.test(fStr)) return CHEM_3D_BY_ID.hyb_sp2_bf3;
    if (/so2|so₂/iu.test(fStr)) return CHEM_3D_BY_ID.hyb_sp2_so2;
    if (/nh3|nh₃/iu.test(fStr)) return CHEM_3D_BY_ID.hyb_sp3_nh3;
    if (wordRe('h2o|h₂o').test(fStr)) return CHEM_3D_BY_ID.hyb_sp3_h2o;
    if (/ch4|ch₄/iu.test(fStr)) return CHEM_3D_BY_ID.hyb_sp3_ch4;
  }

  // 6. Kiểm tra chống lộ đáp án với câu hỏi về góc liên kết / lai hóa ở các trò khác (VD: Drill, Intermolecular)
  const primaryCorpus = [
    item.id,
    item.formula,
    item.substanceName,
    item.name,
    item.title,
    item.equation,
    Array.isArray(item.reactants) ? item.reactants.join(' ') : '',
    Array.isArray(item.substances) ? item.substances.join(' ') : '',
  ]
    .filter(Boolean)
    .join(' ');

  const secondaryCorpus = [item.question, item.q, item.prompt].filter(Boolean).join(' ');

  if (hideBeforeSubmit && ANGLE_OR_HYB_QUESTION_RE.test(`${primaryCorpus} ${secondaryCorpus}`)) {
    return null;
  }

  // Các câu thuần định nghĩa, đồng vị, tổng số hạt, độ âm điện, số oxi hóa: chỉ cho phép nếu tiêu đề/công thức khớp trực tiếp mẫu AO/nguyên tử
  if (NON_3D_CONCEPT_RE.test(primaryCorpus)) {
    const aoDirect = matchRulesInText(item.formula || '');
    if (aoDirect && (aoDirect.renderKind === 'atomic_orbital' || aoDirect.renderKind === 'bohr_atom')) {
      return aoDirect;
    }
    return null;
  }

  // 7. Ưu tiên chất nêu trong trường công thức & tiêu đề trước
  const primaryMatch = matchRulesInText(primaryCorpus);
  if (primaryMatch) return primaryMatch;

  // 8. Sau đó mới tìm trong nội dung câu hỏi
  const secondaryMatch = matchRulesInText(secondaryCorpus);
  if (secondaryMatch) return secondaryMatch;

  // 9. Hợp chất ion / muối được gắn cờ rõ trong dữ liệu (như game Lewis / Danh pháp muối ion)
  if ((item.isIonic || item.bondGroup === 'ionic') && CHEM_3D_BY_ID.mol_nacl_lattice) {
    return CHEM_3D_BY_ID.mol_nacl_lattice;
  }

  // 10. Các câu cân bằng oxi hóa – khử thực sự ở game Balance có thể dùng mô phỏng truyền electron; còn lại trả về null để ẩn nút 3D
  if (item.gameId === 'balance' && item.chapterId === 'k10_c4' && CHEM_3D_BY_ID.sim_redox_8_9) {
    return CHEM_3D_BY_ID.sim_redox_8_9;
  }

  // 11. Các câu lý thuyết Ch. 5 (Enthalpy tỏa/thu nhiệt) và Ch. 6 (Tốc độ phản ứng / xúc tác / Van't Hoff) ở game Drill đã có mô phỏng chuẩn trong thư viện
  if (item.gameId === 'drill' && item.chapterId === 'k10_c5') {
    const t5 = `${primaryCorpus} ${secondaryCorpus}`;
    if (/tỏa\s*nhiệt|thu\s*nhiệt|enthalpy|ΔrH|ΔfH|nhiệt\s*tạo\s*thành/iu.test(t5) && CHEM_3D_BY_ID.sim_enthalpy_exo) {
      return CHEM_3D_BY_ID.sim_enthalpy_exo;
    }
  }
  if (item.gameId === 'drill' && item.chapterId === 'k10_c6') {
    const t6 = `${primaryCorpus} ${secondaryCorpus}`;
    if (/tốc\s*độ|xúc\s*tác|va\s*chạm|van.*hoff|diện\s*tích\s*bề\s*mặt|nồng\s*độ|áp\s*suất/iu.test(t6) && CHEM_3D_BY_ID.sim_kinetics_collision) {
      return CHEM_3D_BY_ID.sim_kinetics_collision;
    }
  }

  return null;
}

/**
 * Lọc & tìm kiếm Thư viện 3D & Thí nghiệm theo khối lớp (8–12), phân loại và từ khóa.
 */
export function searchChem3DCatalog({ query = '', grade = 'all', category = 'all' } = {}) {
  const q = String(query || '').trim().toLowerCase();
  const gradeNum = grade !== 'all' ? Number(grade) : null;

  return CHEM_3D_CATALOG.filter((m) => {
    if (gradeNum && Array.isArray(m.grades) && !m.grades.includes(gradeNum)) {
      return false;
    }
    if (category && category !== 'all' && m.category !== category) {
      return false;
    }
    if (!q) return true;
    const hay = `${m.title} ${m.formula} ${m.iupac || ''} ${m.desc || ''} ${m.bondAngle || ''}`.toLowerCase();
    return hay.includes(q);
  });
}
