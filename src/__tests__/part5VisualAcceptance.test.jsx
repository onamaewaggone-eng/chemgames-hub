// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { CHEM_3D_BY_ID, CHEM_3D_CATALOG, getChem3DModelById } from '../data/chem3dCatalog';
import { gocDo } from '../config/chemVisualPalette';
import { computeEnthalpyCurveProfile } from '../utils/chem3dRenderer';
import { resolveItem3DModel } from '../utils/chem3dMapper';

const GRADE10_LEGACY_54_IDS = [
  'atom_bohr_c', 'atom_bohr_na', 'atom_bohr_cl',
  'mol_h2', 'mol_o2', 'mol_n2', 'mol_cl2', 'mol_hcl', 'mol_h2o',
  'mol_co2', 'mol_so2', 'mol_nh3', 'mol_h2so4', 'mol_hno3',
  'mol_caco3', 'mol_naoh', 'mol_nacl_lattice',
  'sim_acid_metal_base', 'sim_redox_8_9', 'sim_hc_combustion',
  'ao_s', 'ao_px', 'ao_py', 'ao_pz', 'ao_d',
  'hyb_sp_becl2', 'hyb_sp_c2h2', 'hyb_sp_co2',
  'hyb_sp2_bf3', 'hyb_sp2_c2h4', 'hyb_sp2_c6h6', 'hyb_sp2_so2',
  'hyb_sp3_ch4', 'hyb_sp3_nh3', 'hyb_sp3_h2o',
  'ovl_ss_h2', 'ovl_sp_hcl', 'ovl_pp_cl2', 'ovl_double_c2h4', 'ovl_triple_n2_c2h2',
  'bond_dative_nh4', 'bond_dative_h3o',
  'hbond_h2o_network', 'hbond_ethanol_water', 'hbond_hf_chain',
  'sim_enthalpy_exo', 'sim_kinetics_collision',
  'org_propane', 'org_ethene', 'org_ethyne', 'org_ethanol', 'org_methanol', 'org_methanal', 'org_acetic_acid',
];

const GRADE10_NEW_VDW_3_IDS = ['vdw_hcl', 'vdw_pentane', 'vdw_neopentane'];

describe('Phần 5 (5.1) — Kiểm tra tự động toàn diện hình & 3D Hóa 10', () => {
  it('1. Đo góc trực tiếp từ tọa độ (gocDo) cho mọi mẫu lớp 10 có ghi góc', () => {
    const checks = [
      // Bắt buộc sai số <= 1°
      { id: 'mol_h2o', triple: [1, 0, 2], expected: 104.5, tol: 1 },
      { id: 'hyb_sp3_h2o', triple: [1, 0, 2], expected: 104.5, tol: 1 },
      { id: 'mol_nh3', triple: [1, 0, 2], expected: 107, tol: 1 },
      { id: 'mol_nh3', triple: [1, 0, 3], expected: 107, tol: 1 },
      { id: 'hyb_sp3_nh3', triple: [1, 0, 2], expected: 107, tol: 1 },
      { id: 'hyb_sp3_ch4', triple: [1, 0, 2], expected: 109.5, tol: 1 },
      { id: 'org_methane', triple: [1, 0, 2], expected: 109.5, tol: 1 },
      { id: 'bond_dative_nh4', triple: [1, 0, 2], expected: 109.5, tol: 1 },
      { id: 'hyb_sp2_bf3', triple: [1, 0, 2], expected: 120, tol: 1 },
      { id: 'hyb_sp2_bf3', triple: [2, 0, 3], expected: 120, tol: 1 },
      { id: 'mol_co2', triple: [1, 0, 2], expected: 180, tol: 1 },
      { id: 'hyb_sp_co2', triple: [1, 0, 2], expected: 180, tol: 1 },
      { id: 'hyb_sp_becl2', triple: [1, 0, 2], expected: 180, tol: 1 },
      { id: 'hyb_sp_c2h2', triple: [0, 1, 2], expected: 180, tol: 1 },
      { id: 'org_ethyne', triple: [0, 1, 2], expected: 180, tol: 1 },
      // H3O+ khớp nhãn (~113°, sai số <= 2°)
      { id: 'bond_dative_h3o', triple: [1, 0, 2], expected: 113, tol: 2 },
      { id: 'bond_dative_h3o', triple: [2, 0, 3], expected: 113, tol: 2 },
      // Các mẫu lớp 10 khác có ghi góc
      { id: 'mol_so2', triple: [1, 0, 2], expected: 119.5, tol: 1 },
      { id: 'hyb_sp2_so2', triple: [1, 0, 2], expected: 119.5, tol: 1 },
      { id: 'mol_hno3', triple: [1, 0, 2], expected: 120, tol: 1 },
      { id: 'mol_caco3', triple: [2, 1, 3], expected: 120, tol: 1 },
      { id: 'hbond_hf_chain', triple: [0, 2, 4], expected: 116, tol: 1 },
      { id: 'org_propane', triple: [0, 1, 2], expected: 109.5, tol: 1 },
      { id: 'org_ethene', triple: [1, 0, 2], expected: 120, tol: 1 },
      { id: 'hyb_sp2_c2h4', triple: [1, 0, 2], expected: 120, tol: 1 },
      { id: 'hyb_sp2_c6h6', triple: [5, 0, 1], expected: 120, tol: 1 },
      { id: 'org_methanol', triple: [0, 1, 5], expected: 108.5, tol: 1 },
      { id: 'org_methanal', triple: [1, 0, 2], expected: 120, tol: 1 },
    ];

    for (const c of checks) {
      const model = CHEM_3D_BY_ID[c.id];
      expect(model, `Thiếu mẫu ${c.id}`).toBeTruthy();
      const deg = gocDo(model, c.triple[0], c.triple[1], c.triple[2]);
      expect(
        Math.abs(deg - c.expected),
        `${c.id} góc đo được ${deg.toFixed(2)}° lệch chuẩn ${c.expected}° quá ${c.tol}°`,
      ).toBeLessThanOrEqual(c.tol);
    }

    // Mọi phân tử nước trong hbond_h2o_network đều có góc H–O–H = 104,5° (±1°)
    const net = CHEM_3D_BY_ID.hbond_h2o_network;
    let waterCount = 0;
    net.atoms.forEach((a, idx) => {
      if (a.el !== 'O') return;
      const hs = net.bonds
        .filter((b) => b.order === 'single' && (b.a === idx || b.b === idx))
        .map((b) => (b.a === idx ? b.b : b.a));
      if (hs.length === 2) {
        waterCount += 1;
        expect(Math.abs(gocDo(net, hs[0], idx, hs[1]) - 104.5)).toBeLessThanOrEqual(1);
      }
    });
    expect(waterCount).toBe(5);
  });

  it('2. Cả 54 id mẫu lớp 10 cũ và 3 mẫu vdw_* mới đều mở được qua getChem3DModelById', () => {
    expect(GRADE10_LEGACY_54_IDS).toHaveLength(54);
    expect(GRADE10_NEW_VDW_3_IDS).toHaveLength(3);
    for (const id of [...GRADE10_LEGACY_54_IDS, ...GRADE10_NEW_VDW_3_IDS]) {
      const m = getChem3DModelById(id);
      expect(m, `Không mở được mẫu ${id}`).toBeTruthy();
      expect(m.id).toBe(id);
      expect(m.grades).toContain(10);
    }
  });

  it('3. Trong mẫu NaCl (mol_nacl_lattice), bán kính Cl⁻ lớn hơn Na⁺', () => {
    const nacl = getChem3DModelById('mol_nacl_lattice');
    const rNa = nacl.atoms.find((a) => a.el === 'Na').r;
    const rCl = nacl.atoms.find((a) => a.el === 'Cl').r;
    expect(rCl).toBeGreaterThan(rNa);
    expect(rCl / rNa).toBeGreaterThan(1.5);
  });

  it('4. Giản đồ năng lượng: đỉnh không xúc tác > đỉnh có xúc tác > mức cao hơn trong chất đầu & sản phẩm', () => {
    for (const isExo of [true, false]) {
      const profile = computeEnthalpyCurveProfile({ isExo });
      expect(profile.energyPeakNoCat).toBeGreaterThan(profile.energyPeakCat);
      expect(profile.energyPeakCat).toBeGreaterThan(Math.max(profile.energyReact, profile.energyProd));
    }
  });

  it('5. chem3dMapper: chữ "khi" không nhắc HF/HCl/HBr/HI không trả về mol_hcl; câu hỏi HCl vẫn ra mol_hcl', () => {
    const nonHclSamples = [
      { id: 't1', gameId: 'drill', grade: 10, title: 'Khi đun nóng dung dịch', question: 'Khi tăng nhiệt độ thì tốc độ thay đổi thế nào?' },
      { id: 't2', gameId: 'drill', grade: 10, title: 'Chỉ số độ âm điện', question: 'Chỉ xét các nguyên tố chu kì 2.' },
      { id: 't3', gameId: 'mole', grade: 10, title: 'Khí hiếm', question: 'Khí nào có lớp vỏ bền vững?' },
    ];
    for (const q of nonHclSamples) {
      expect(resolveItem3DModel(q)?.id).not.toBe('mol_hcl');
    }

    const hclQuestion = {
      id: 't_hcl',
      gameId: 'drill',
      grade: 10,
      title: 'Phân tử HCl',
      question: 'Loại liên kết hóa học trong phân tử HCl là gì?',
    };
    expect(resolveItem3DModel(hclQuestion)?.id).toBe('mol_hcl');
  });

  it('6. Không còn mã màu #XXXXXX hiển thị hay chữ "Cyan" trong chuỗi hiện cho người dùng', () => {
    // 6a. Kiểm tra toàn bộ catalog 3D (mọi lớp 8–12)
    for (const m of CHEM_3D_CATALOG) {
      const visibleText = [m.title, m.formula, m.bondAngle, m.desc, m.subtitle].filter(Boolean).join(' ');
      expect(visibleText, `Còn #XXXXXX hiển thị trong ${m.id}`).not.toMatch(/#[0-9A-Fa-f]{6}/);
      expect(visibleText, `Còn Cyan trong ${m.id}`).not.toMatch(/\bCyan\b/i);
    }

    // 6b. Kiểm tra toàn bộ các file dữ liệu câu hỏi/lý thuyết thuần trong src/data/
    const dataDir = path.resolve(process.cwd(), 'src/data');
    const files = fs.readdirSync(dataDir).filter((f) => f.endsWith('.js'));
    const textKeys = new Set([
      'title', 'question', 'q', 'desc', 'summary', 'explain', 'coreExplanation',
      'misconception', 'hint', 'subtitle', 'note', 'label', 'formula', 'name',
    ]);
    for (const fname of files) {
      const content = fs.readFileSync(path.join(dataDir, fname), 'utf8');
      // Không có từ "Cyan" (tên màu tiếng Anh) trong bất kỳ file data nào
      expect(content, `Phát hiện chữ Cyan trong src/data/${fname}`).not.toMatch(/\bCyan\b/i);
      // Không có chuỗi màu kiểu "(#XXXXXX)" hiện cho người dùng
      expect(content, `Phát hiện (#XXXXXX) trong src/data/${fname}`).not.toMatch(/\(#([0-9A-Fa-f]{6})\)/);
      // Rà các chuỗi giá trị văn bản người dùng (tách riêng giá trị chuỗi, không bắt colorHex cùng dòng)
      const propRe = /\b(title|question|q|desc|summary|explain|coreExplanation|misconception|hint|subtitle|note|label|formula|name)\s*:\s*(['"`])((?:\\.|(?!\2).)*)\2/g;
      for (const m of content.matchAll(propRe)) {
        const val = m[3];
        expect(val, `Mã hex trong chuỗi hiển thị (${m[1]}) ở ${fname}: ${val}`).not.toMatch(/#[0-9A-Fa-f]{6}/);
      }
    }
  });
});
