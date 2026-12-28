// ==================== BỘ GIẢI MÃ & ÁNH XẠ TỰ ĐỘNG 1.079 HỌC LIỆU (8–12) -> MÔ HÌNH 3D / THÍ NGHIỆM ====================
import { CHEM_3D_BY_ID, CHEM_3D_CATALOG } from '../data/chem3dCatalog';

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
  { re: /cisplatin|ptcl2|pt\(nh3\)2|vuông\s*phẳng/i, id: 'coord_cisplatin' },
  { re: /cocl4|tetrachlorocobaltate/i, id: 'coord_co_cl4' },
  { re: /zn\(oh\)4|tetrahydroxozincate|al\(oh\)4/i, id: 'coord_zn_oh4' },
  { re: /fe\(cn\)6|hexacyanoferrate|phức\s*xanh\s*phổ/i, id: 'coord_fe_cn6' },
  { re: /cu\(h2o\)6|cu\(nh3\)4|hexaaquacopper|phức\s*chất|phối\s*tử|số\s*phối\s*trí/i, id: 'coord_cu_h2o6' },

  // 2. Pin điện hóa & Điện phân
  { re: /galvani|e°pin|cầu\s*muối|thế\s*điện\s*cực|pin\s*điện/i, id: 'sim_galvanic_zn_cu' },
  { re: /điện\s*phân|faraday|cathode.*anode/i, id: 'sim_electrolysis_cucl2' },

  // 3. Cân bằng Le Chatelier
  { re: /no2.*n2o4|n2o4.*no2|nâu\s*đỏ/i, id: 'sim_lechatelier_no2' },
  { re: /haber|tổng\s*hợp\s*nh3|n2\s*\+\s*3h2|le\s*chatelier/i, id: 'sim_lechatelier_nh3' },

  // 4. AO, Lai hóa & Xen phủ chuyên sâu (Lớp 10)
  { re: /ao\s*3d|phân\s*lớp\s*d\b|orbital\s*d\b/i, id: 'ao_d' },
  { re: /ao\s*2?p[_xₓ]|trục\s*ox/i, id: 'ao_px' },
  { re: /ao\s*2?p[_yᵧ]|trục\s*oy/i, id: 'ao_py' },
  { re: /ao\s*2?p[_z₂]|trục\s*oz/i, id: 'ao_pz' },
  { re: /hình\s*cầu\s*ao|ao\s*[123]?s\b/i, id: 'ao_s' },
  { re: /s[–-]s\b|hyb_col_h2|hyb_col_hd/i, id: 'ovl_ss_h2' },
  { re: /s[–-]p\b|hyb_col_h(f|cl|br|i)|hyb_col_lih/i, id: 'ovl_sp_hcl' },
  { re: /p[–-]p\b|hyb_col_(f2|cl2|br2|i2|icl)/i, id: 'ovl_pp_cl2' },
  { re: /hyb_col_pi_(n2|c2h2)|1\s*σ\s*\+\s*2\s*π|liên\s*kết\s*ba/i, id: 'ovl_triple_n2_c2h2' },
  { re: /hyb_col_pi|xen\s*phủ\s*bên|1\s*σ\s*\+\s*1\s*π/i, id: 'ovl_double_c2h4' },
  { re: /becl2|bef2|lai\s*hóa\s*sp\b/i, id: 'hyb_sp_becl2' },
  { re: /bf3|bcl3|lai\s*hóa\s*sp[²2]/i, id: 'hyb_sp2_bf3' },
  { re: /lai\s*hóa\s*sp[³3]|vsepr/i, id: 'hyb_sp3_ch4' },

  // 5. Liên kết cho–nhận & Liên kết Hydrogen
  { re: /nh4\+|nh₄⁺|ammonium/i, id: 'bond_dative_nh4' },
  { re: /h3o\+|h₃o⁺|hydronium|oxonium/i, id: 'bond_dative_h3o' },
  { re: /zig-?zag.*hf|\bhf\b.*hydrogen|chuỗi.*hf/i, id: 'hbond_hf_chain' },
  { re: /(ethanol|c2h5oh|c₂h₅oh).*(nước|h2o|h₂o|hydrogen)/i, id: 'hbond_ethanol_water' },
  { re: /liên\s*kết\s*hydrogen|nước\s*đá|t°\s*sôi.*h2o|t°s.*h₂o/i, id: 'hbond_h2o_network' },

  // 6. Hợp chất Hữu cơ & Sinh hóa (Lớp 9, 11, 12)
  { re: /peptide|biuret|gly[–-]ala|ala[–-]gly|protein/i, id: 'org_dipeptide' },
  { re: /alanine|c3h7no2|2-aminopropanoic/i, id: 'org_alanine' },
  { re: /glycine|h2n[–-]?ch2[–-]?cooh|amino\s*acid|điện\s*di|zwitterion|ion\s*lưỡng\s*cực/i, id: 'org_glycine' },
  { re: /aniline|c6h5nh2|c₆h₅nh₂|benzenamine/i, id: 'org_aniline' },
  { re: /methylamine|ethylamine|dimethylamine|trimethylamine|\bamine\b|ch3nh2|c2h5nh2/i, id: 'org_methylamine' },
  { re: /polymer|trùng\s*hợp|trùng\s*ngưng|polyethylene|\bpvc\b|nylon|cao\s*su|tơ\s*/i, id: 'poly_pe_pvc_nylon' },
  { re: /saccharose|sucrose|maltose|c12h22o11|c₁₂h₂₂o₁₁|tinh\s*bột|cellulose/i, id: 'org_saccharose' },
  { re: /fructose|fructofuranose/i, id: 'org_fructose' },
  { re: /glucose|glucopyranose|c6h12o6|c₆h₁₂o₆|carbohydrate/i, id: 'org_glucose' },
  { re: /tristearin|triolein|tripalmitin|chất\s*béo|xà\s*phòng|lipid/i, id: 'org_tristearin' },
  { re: /ethyl\s*acetate|methyl\s*acetate|methyl\s*acrylate|ch3cooc2h5|ch₃cooc₂h₅|\bester\b/i, id: 'org_ethyl_acetate' },
  { re: /formic|methanoic|hcooh/i, id: 'org_formic_acid' },
  { re: /acetic|ethanoic|propanoic|ch3cooh|ch₃cooh|carboxylic|giấm/i, id: 'org_acetic_acid' },
  { re: /acetone|propanone|butanone|ch3coch3|ch₃coch₃|\bketone\b/i, id: 'org_acetone' },
  { re: /methanal|formaldehyde|hcho/i, id: 'org_methanal' },
  { re: /ethanal|acetaldehyde|propanal|benzaldehyde|ch3cho|ch₃cho|aldehyde|tráng\s*bạc|tollens/i, id: 'org_ethanal' },
  { re: /\bphenol\b|c6h5oh|c₆h₅oh/i, id: 'org_phenol' },
  { re: /glycerol|propane-1,2,3-triol|c3h5\(oh\)3|c₃h₅\(oh\)₃/i, id: 'org_glycerol' },
  { re: /methanol|ch3oh|ch₃oh/i, id: 'org_methanol' },
  { re: /ethanol|ethylic|c2h5oh|c₂h₅oh|ch3ch2oh|propan-[12]-ol|benzyl\s*alcohol|\balcohol\b/i, id: 'org_ethanol' },
  { re: /styrene|vinylbenzene|c6h5[–-]?ch=ch2/i, id: 'org_styrene' },
  { re: /toluene|methylbenzene|c6h5ch3|c₆h₅ch₃/i, id: 'org_toluene' },
  { re: /benzene|c6h6|c₆h₆|\barene\b/i, id: 'org_benzene' },
  { re: /propyne|but-[12]-yne|c3h4|c₃h₄/i, id: 'org_propyne' },
  { re: /ethyne|acetylene|c2h2|c₂h₂|\balkyne\b/i, id: 'org_ethyne' },
  { re: /\bcis[-–\s]*but|đồng\s*phân\s*hình\s*học\s*cis/i, id: 'org_cis_but2ene' },
  { re: /\btrans[-–\s]*but|đồng\s*phân\s*hình\s*học\s*trans/i, id: 'org_trans_but2ene' },
  { re: /propene|methylpropene|but-[12]-ene|markovnikov|c3h6|c₃h₆|c4h8|c₄h₈/i, id: 'org_propene' },
  { re: /ethene|ethylene|c2h4|c₂h₄|\balkene\b/i, id: 'org_ethene' },
  { re: /isobutane|2-methylpropane|c4h10|c₄h₁₀|butane/i, id: 'org_isobutane' },
  { re: /propane|c3h8|c₃h₈|\blpg\b/i, id: 'org_propane' },
  { re: /ethane|c2h6|c₂h₆/i, id: 'org_ethane' },
  { re: /methane|ch4|ch₄|\balkane\b/i, id: 'org_methane' },

  // 7. Vô cơ & Mạng tinh thể đặc trưng
  { re: /nacl|muối\s*ăn|liên\s*kết\s*ion|tinh\s*thể\s*ion/i, id: 'mol_nacl_lattice' },
  { re: /h2so4|h₂so₄|sulfuric|oleum/i, id: 'mol_h2so4' },
  { re: /hno3|hno₃|nitric/i, id: 'mol_hno3' },
  { re: /caco3|caco₃|đá\s*vôi|nước\s*cứng/i, id: 'mol_caco3' },
  { re: /naoh|koh|ba\(oh\)2|ca\(oh\)2|\bkiềm\b/i, id: 'mol_naoh' },
  { re: /\bso2\b|so₂|sulfur\s*dioxide/i, id: 'mol_so2' },
  { re: /\bco2\b|co₂|carbon\s*dioxide/i, id: 'mol_co2' },
  { re: /\bnh3\b|nh₃|ammonia/i, id: 'mol_nh3' },
  { re: /\bhcl\b|hydrochloric|hf\b|hbr\b|hi\b/i, id: 'mol_hcl' },
  { re: /\bcl2\b|cl₂|chlorine|halogen|br2|f2|i2/i, id: 'mol_cl2' },
  { re: /\bn2\b|n₂|dinitrogen/i, id: 'mol_n2' },
  { re: /\bo2\b|o₂|oxygen/i, id: 'mol_o2' },
  { re: /\bh2o\b|h₂o|\bnước\b/i, id: 'mol_h2o' },
  { re: /\bh2\b|h₂|hydrogen/i, id: 'mol_h2' },
  { re: /\bgang\b|\bthép\b|\bsắt\b|\bfe\b|iron/i, id: 'lattice_fe' },
  { re: /\bđồng\b|\bcu\b|copper/i, id: 'lattice_cu' },
  { re: /\bnhôm\b|\bal\b|aluminium|bauxite/i, id: 'lattice_al' },
];

// Bảng ánh xạ mặc định chuẩn theo từng Chương KNTT (28 chương lớp 8 -> 12)
const CHAPTER_FALLBACK_MAP = {
  k8_c1: 'sim_redox_8_9',
  k8_c2: 'sim_acid_metal_base',
  k9_c6: 'lattice_fe',
  k9_c7: 'sim_hc_combustion',
  k9_c8: 'sim_fermentation_ester_9',
  k9_c9: 'org_glucose',
  k10_c0: 'mol_h2o',
  k10_c1: 'atom_bohr_c',
  k10_c2: 'atom_bohr_na',
  k10_c3: 'mol_h2o',
  k10_c4: 'sim_redox_8_9',
  k10_c5: 'sim_enthalpy_exo',
  k10_c6: 'sim_kinetics_collision',
  k10_c7: 'mol_cl2',
  k10_cd1: 'hyb_sp3_ch4',
  k11_c1: 'sim_lechatelier_no2',
  k11_c2: 'mol_nh3',
  k11_c3: 'org_ethanol',
  k11_c4: 'org_benzene',
  k11_c5: 'org_ethanol',
  k11_c6: 'org_ethanal',
  k12_c1: 'org_ethyl_acetate',
  k12_c2: 'org_glucose',
  k12_c3: 'org_glycine',
  k12_c4: 'poly_pe_pvc_nylon',
  k12_c5: 'sim_galvanic_zn_cu',
  k12_c6: 'lattice_fe',
  k12_c7: 'mol_caco3',
  k12_c8: 'coord_cu_h2o6',
};

const GAME_FALLBACK_MAP = {
  orbital: 'atom_bohr_c',
  periodic_trend: 'atom_bohr_na',
  lewis: 'mol_h2o',
  hybridization: 'hyb_sp3_ch4',
  intermolecular: 'hbond_h2o_network',
  thermo_kinetics: 'sim_enthalpy_exo',
  balance: 'sim_redox_8_9',
  lab: 'sim_acid_metal_base',
  electro_eq: 'sim_galvanic_zn_cu',
  isomer: 'org_ethanol',
  ir: 'org_ethyl_acetate',
  nomenclature: 'mol_caco3',
  mole: 'mol_h2so4',
  metal: 'lattice_fe',
  drill: 'mol_h2o',
  bingo: 'mol_nacl_lattice',
};

/**
 * Nhận diện tự động và trả về mô hình 3D / mô phỏng thí nghiệm sát nhất cho bất kỳ học liệu nào trong 1.079 câu.
 */
export function resolveItem3DModel(item) {
  if (!item || typeof item !== 'object') return null;

  // 1. Trường hợp đặc thù Game Ô lượng tử & Bảng tuần hoàn có số hiệu nguyên tử Z
  if (item.gameId === 'orbital' && Number.isFinite(Number(item.z)) && Number(item.z) >= 1) {
    const zNum = Number(item.z);
    const shells = computeShellsFromZ(zNum);
    const sym = item.symbol || 'X';
    return {
      ...CHEM_3D_BY_ID.atom_bohr_c,
      id: `dyn_atom_z${zNum}`,
      title: `Mô hình 3D Nguyên tử ${item.name || sym} (Z = ${zNum})`,
      formula: `${sym} (${item.configText || `${shells.join('–')} e`})`,
      iupac: `${item.name || sym} atom`,
      grades: [item.grade || 10],
      atomicZ: zNum,
      shells,
      bondAngle: `${shells.length} lớp vỏ electron (${shells.join(' – ')})`,
      desc: `Hạt nhân +${zNum}e cùng ${shells.length} lớp electron quay trong không gian 3D (${shells.join(' – ')}). ${item.coreExplanation || ''}`.trim(),
    };
  }

  // 2. Game Năng lượng & Tốc độ phản ứng (Lớp 10 Ch. 5 & Ch. 6)
  if (item.gameId === 'thermo_kinetics') {
    if (item.chapterId === 'k10_c6' || /tốc\s*độ|xúc\s*tác|va\s*chạm|van.*hoff/i.test(`${item.title || ''} ${item.question || ''}`)) {
      return CHEM_3D_BY_ID.sim_kinetics_collision;
    }
    return CHEM_3D_BY_ID.sim_enthalpy_exo;
  }

  // 3. Game Lab nhận biết ống nghiệm: ưu tiên mô phỏng ống nghiệm 3D trực quan trừ phức chất/hữu cơ đặc thù
  if (item.gameId === 'lab') {
    const labText = `${item.title || ''} ${item.prompt || ''}`;
    if (/cu\(nh3\)4|cocl4|phức/i.test(labText)) return CHEM_3D_BY_ID.coord_cu_h2o6;
    if (/biuret|peptide|lòng\s*trắng/i.test(labText)) return CHEM_3D_BY_ID.org_dipeptide;
    if (/glucose|saccharose|glycerol/i.test(labText)) return CHEM_3D_BY_ID.org_glucose;
    return {
      ...CHEM_3D_BY_ID.sim_acid_metal_base,
      title: `Thí nghiệm ống nghiệm 3D: ${item.title || 'Nhận biết hóa chất'}`,
      formula: item.correctReagent ? `Thuốc thử: ${item.correctReagent}` : 'Phòng Lab 3D',
    };
  }

  // 3b. Game Xen phủ & Lai hóa (Lớp 10 Ch. 3 & Chuyên đề 1): ánh xạ thẳng tới sân khấu 3D Lai hóa đa lớp (σ, π₁, π₂, góc, cặp e)
  if (item.gameId === 'hybridization') {
    const keyHint = item.vseprKey || item.molKey || '';
    if (keyHint && HYBRID_KEY_TO_MODEL_ID[keyHint]) {
      return CHEM_3D_BY_ID[HYBRID_KEY_TO_MODEL_ID[keyHint]];
    }
    const fStr = `${item.id || ''} ${item.formula || ''} ${item.title || ''}`;
    if (/c2h2|c₂h₂|hcn/i.test(fStr)) return item.mode === 'collision' ? CHEM_3D_BY_ID.ovl_triple_n2_c2h2 : CHEM_3D_BY_ID.hyb_sp_c2h2;
    if (/co2|co₂/i.test(fStr)) return CHEM_3D_BY_ID.hyb_sp_co2;
    if (/becl2|becl₂|bef2/i.test(fStr)) return CHEM_3D_BY_ID.hyb_sp_becl2;
    if (/c6h6|c₆h₆|benzene/i.test(fStr)) return CHEM_3D_BY_ID.hyb_sp2_c6h6;
    if (/c2h4|c₂h₄|hcho/i.test(fStr)) return item.mode === 'collision' ? CHEM_3D_BY_ID.ovl_double_c2h4 : CHEM_3D_BY_ID.hyb_sp2_c2h4;
    if (/bf3|bf₃|bcl3/i.test(fStr)) return CHEM_3D_BY_ID.hyb_sp2_bf3;
    if (/so2|so₂/i.test(fStr)) return CHEM_3D_BY_ID.hyb_sp2_so2;
    if (/nh3|nh₃/i.test(fStr)) return CHEM_3D_BY_ID.hyb_sp3_nh3;
    if (/h2o\b|h₂o\b/i.test(fStr)) return CHEM_3D_BY_ID.hyb_sp3_h2o;
    if (/ch4|ch₄/i.test(fStr)) return CHEM_3D_BY_ID.hyb_sp3_ch4;
  }

  // 4. Quét từ khóa thông minh trên công thức, tên chất, tiêu đề và câu hỏi
  const searchCorpus = [
    item.id,
    item.formula,
    item.substanceName,
    item.name,
    item.title,
    item.equation,
    Array.isArray(item.reactants) ? item.reactants.join(' ') : '',
    Array.isArray(item.substances) ? item.substances.join(' ') : '',
    item.question,
    item.q,
    item.prompt,
  ]
    .filter(Boolean)
    .join(' ');

  for (const rule of KEYWORD_RULES) {
    if (rule.re.test(searchCorpus) && CHEM_3D_BY_ID[rule.id]) {
      return CHEM_3D_BY_ID[rule.id];
    }
  }

  // 4b. Hợp chất ion / muối chưa có mô hình riêng → ưu tiên minh họa Mạng tinh thể Ion (NaCl) thay vì rơi về H₂O
  if ((item.isIonic || item.isSalt || item.bondGroup === 'ionic') && CHEM_3D_BY_ID.mol_nacl_lattice) {
    return CHEM_3D_BY_ID.mol_nacl_lattice;
  }

  // 5. Ánh xạ chuẩn theo Chương SGK KNTT hoặc Trò chơi
  if (item.chapterId && CHAPTER_FALLBACK_MAP[item.chapterId] && CHEM_3D_BY_ID[CHAPTER_FALLBACK_MAP[item.chapterId]]) {
    return CHEM_3D_BY_ID[CHAPTER_FALLBACK_MAP[item.chapterId]];
  }

  if (item.gameId && GAME_FALLBACK_MAP[item.gameId] && CHEM_3D_BY_ID[GAME_FALLBACK_MAP[item.gameId]]) {
    return CHEM_3D_BY_ID[GAME_FALLBACK_MAP[item.gameId]];
  }

  return CHEM_3D_BY_ID.mol_h2o;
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
