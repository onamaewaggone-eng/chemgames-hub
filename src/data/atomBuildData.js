// ==================== DỮ LIỆU 20 NGUYÊN TỬ ĐẦU CHO TRÒ "DỰNG NGUYÊN TỬ" (KHTN 7) ====================

const GROUP_ROMAN = ['', 'IA', 'IIA', 'IIIA', 'IVA', 'VA', 'VIA', 'VIIA', 'VIIIA'];

const RAW_20_ELEMENTS = [
  [1, 'H', 'Hydrogen', '', 0, [1]],
  [2, 'He', 'Helium', '', 2, [2]],
  [3, 'Li', 'Lithium', '', 4, [2, 1]],
  [4, 'Be', 'Beryllium', '', 5, [2, 2]],
  [5, 'B', 'Boron', '', 6, [2, 3]],
  [6, 'C', 'Carbon', '', 6, [2, 4]],
  [7, 'N', 'Nitrogen', '', 7, [2, 5]],
  [8, 'O', 'Oxygen', '', 8, [2, 6]],
  [9, 'F', 'Fluorine', '', 10, [2, 7]],
  [10, 'Ne', 'Neon', '', 10, [2, 8]],
  [11, 'Na', 'Sodium', '', 12, [2, 8, 1]],
  [12, 'Mg', 'Magnesium', '', 12, [2, 8, 2]],
  [13, 'Al', 'Aluminium', '', 14, [2, 8, 3]],
  [14, 'Si', 'Silicon', '', 14, [2, 8, 4]],
  [15, 'P', 'Phosphorus', '', 16, [2, 8, 5]],
  [16, 'S', 'Sulfur', '', 16, [2, 8, 6]],
  [17, 'Cl', 'Chlorine', '', 18, [2, 8, 7]],
  [18, 'Ar', 'Argon', '', 22, [2, 8, 8]],
  [19, 'K', 'Potassium', '', 20, [2, 8, 8, 1]],
  [20, 'Ca', 'Calcium', '', 20, [2, 8, 8, 2]],
];

export const ATOM_BUILD_ELEMENTS = RAW_20_ELEMENTS.map(([z, symbol, name, viName, neutrons, shells]) => {
  const period = shells.length;
  const outerE = shells[shells.length - 1];
  const isHe = z === 2;
  const groupCode = isHe ? 'VIIIA' : GROUP_ROMAN[outerE];
  const groupText = isHe
    ? 'nhóm VIIIA, trường hợp riêng: 2 electron lớp ngoài cùng'
    : `nhóm ${groupCode}`;
  const displayName = viName ? `${name} (${viName})` : name;
  return {
    z,
    symbol,
    name,
    viName,
    displayName,
    neutrons,
    shells,
    massApprox: z + neutrons,
    period,
    groupCode,
    groupText,
    model3dId: `atom_bohr_${symbol.toLowerCase()}`,
  };
});

export const DATA_ATOM_BUILD = ATOM_BUILD_ELEMENTS.map((el) => ({
  id: `ab_7_${String(el.z).padStart(2, '0')}`,
  gameId: 'atom_build',
  grade: 7,
  chapterId: 'k7_c1',
  lesson: 'k7_b2',
  difficulty: el.z <= 10 ? 1 : el.z <= 18 ? 2 : 3,
  title: `Dựng nguyên tử ${el.displayName} (${el.symbol}, Z = ${el.z})`,
  element: el,
  stepByStepHint: [
    `Hạt nhân cần ${el.z} proton và ${el.neutrons} neutron.`,
    `Nguyên tử trung hòa có ${el.z} electron, xếp đầy lớp trong trước: ${el.shells.join(', ')}.`,
  ],
  coreExplanation: `${el.displayName} (${el.symbol}) có ${el.z} proton, ${el.neutrons} neutron và ${el.z} electron xếp thành ${el.period} lớp (${el.shells.join(', ')}), thuộc chu kì ${el.period}, ${el.groupText}.`,
}));

/**
 * Kiểm tra cấu trúc nguyên tử do học sinh dựng theo đúng thứ tự ưu tiên lỗi (p -> n -> tổng e -> vỏ).
 * Lỗi vỏ báo theo 2 nấc:
 * - shellWrongAttempt <= 1: chỉ báo lớp sai đầu tiên ("Số electron ở lớp k chưa đúng."), chưa lộ quy tắc.
 * - shellWrongAttempt >= 2: mới nêu quy tắc lớp tối đa hoặc xếp đầy lớp trong trước.
 */
export function validateBuiltAtom({ target, protons, neutrons, shells, shellWrongAttempt = 1 }) {
  const p = Number(protons) || 0;
  const n = Number(neutrons) || 0;
  const arr = [0, 1, 2, 3].map((i) => Math.max(0, Number(shells?.[i]) || 0));
  const totalE = arr.reduce((a, b) => a + b, 0);

  if (p !== target.z) {
    return { ok: false, field: 'protons', msg: `Số proton quyết định nguyên tố, cần ${target.z}.` };
  }
  if (n !== target.neutrons) {
    return { ok: false, field: 'neutrons', msg: `Số neutron chưa đúng, cần ${target.neutrons} neutron.` };
  }
  if (totalE !== target.z) {
    return {
      ok: false,
      field: 'electrons',
      msg: `Nguyên tử phải trung hòa về điện (số electron phải bằng số proton là ${target.z}, hiện có ${totalE}).`,
    };
  }

  let firstBadShellIdx = -1;
  for (let i = 0; i < 4; i += 1) {
    const expected = target.shells[i] || 0;
    if (arr[i] !== expected) {
      firstBadShellIdx = i;
      break;
    }
  }

  if (firstBadShellIdx !== -1) {
    const firstBadShell = firstBadShellIdx + 1;
    let ruleMsg = 'Xếp đầy lớp trong trước.';
    if (arr[0] > 2) {
      ruleMsg = 'Lớp 1 chỉ chứa tối đa 2 electron.';
    } else if (arr[1] > 8) {
      ruleMsg = 'Lớp 2 chỉ chứa tối đa 8 electron.';
    } else if (arr[2] > 8) {
      ruleMsg = 'Lớp 3 xếp tối đa 8 electron trước khi sang lớp 4 (trong 20 nguyên tố đầu).';
    } else {
      ruleMsg = 'Xếp đầy lớp trong trước.';
    }

    if (Number(shellWrongAttempt) <= 1) {
      return {
        ok: false,
        field: 'shells',
        firstBadShell,
        msg: `Số electron ở lớp ${firstBadShell} chưa đúng.`,
      };
    }

    return {
      ok: false,
      field: 'shells',
      firstBadShell,
      msg: ruleMsg,
    };
  }

  return {
    ok: true,
    msg: `Đúng. ${target.displayName} (${target.symbol}) – Chu kì ${target.period}, ${target.groupText}.`,
  };
}

/**
 * Tạo 4 lựa chọn cho chế độ "Đoán": đúng nguyên tố và 3 nguyên tố có Z gần nhất.
 */
export function buildGuessOptionsForElement(target) {
  const others = ATOM_BUILD_ELEMENTS
    .filter((el) => el.z !== target.z)
    .sort((a, b) => Math.abs(a.z - target.z) - Math.abs(b.z - target.z) || a.z - b.z)
    .slice(0, 3);
  const raw = [target, ...others];
  // Xáo trộn ổn định theo Z
  const seeded = raw
    .map((el, i) => ({ el, k: ((target.z * 37 + el.z * 17 + i * 13) % 97) }))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.el);
  return seeded;
}
