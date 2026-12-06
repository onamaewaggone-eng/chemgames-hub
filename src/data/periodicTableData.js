// ==================== DỮ LIỆU BẢNG TUẦN HOÀN TRA CỨU NHANH (GDPT 2018 · 100% UNICODE) ====================
// Gồm toàn bộ nguyên tố nhóm A (Chu kì 1–6), dãy kim loại chuyển tiếp chu kì 4 (Sc → Zn) và Ag, Au, Hg.

export const PERIODIC_CATEGORY_META = {
  metal: {
    id: 'metal',
    label: 'Kim loại',
    cellCls: 'bg-amber-50 border-amber-300 hover:border-[#E84A27] text-[#1B263B]',
    activeCls: 'bg-amber-200 border-[#E84A27] ring-2 ring-[#E84A27]/30',
    badgeCls: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  nonmetal: {
    id: 'nonmetal',
    label: 'Phi kim',
    cellCls: 'bg-emerald-50 border-emerald-300 hover:border-emerald-600 text-emerald-950',
    activeCls: 'bg-emerald-200 border-emerald-700 ring-2 ring-emerald-500/30',
    badgeCls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
  noble_gas: {
    id: 'noble_gas',
    label: 'Khí hiếm',
    cellCls: 'bg-sky-50 border-sky-300 hover:border-sky-600 text-sky-950',
    activeCls: 'bg-sky-200 border-sky-700 ring-2 ring-sky-500/30',
    badgeCls: 'bg-sky-100 text-sky-900 border-sky-300',
  },
};

export const PERIODIC_QUICK_ELEMENTS = [
  // Chu kì 1
  { z: 1, symbol: 'H', name: 'Hiđro / Hydrogen', period: 1, col: 1, group: 'IA', atomicMass: '1,008', electronConfig: '1s¹', electronegativity: 2.20, oxidationStates: '+1, −1', category: 'nonmetal' },
  { z: 2, symbol: 'He', name: 'Heli / Helium', period: 1, col: 18, group: 'VIIIA', atomicMass: '4,003', electronConfig: '1s²', electronegativity: null, oxidationStates: '0', category: 'noble_gas' },

  // Chu kì 2
  { z: 3, symbol: 'Li', name: 'Liti / Lithium', period: 2, col: 1, group: 'IA', atomicMass: '6,94', electronConfig: '[He]2s¹', electronegativity: 0.98, oxidationStates: '+1', category: 'metal' },
  { z: 4, symbol: 'Be', name: 'Beri / Beryllium', period: 2, col: 2, group: 'IIA', atomicMass: '9,012', electronConfig: '[He]2s²', electronegativity: 1.57, oxidationStates: '+2', category: 'metal' },
  { z: 5, symbol: 'B', name: 'Bo / Boron', period: 2, col: 13, group: 'IIIA', atomicMass: '10,81', electronConfig: '[He]2s²2p¹', electronegativity: 2.04, oxidationStates: '+3', category: 'nonmetal' },
  { z: 6, symbol: 'C', name: 'Cacbon / Carbon', period: 2, col: 14, group: 'IVA', atomicMass: '12,01', electronConfig: '[He]2s²2p²', electronegativity: 2.55, oxidationStates: '−4, +2, +4', category: 'nonmetal' },
  { z: 7, symbol: 'N', name: 'Nitơ / Nitrogen', period: 2, col: 15, group: 'VA', atomicMass: '14,01', electronConfig: '[He]2s²2p³', electronegativity: 3.04, oxidationStates: '−3, +1, +2, +3, +4, +5', category: 'nonmetal' },
  { z: 8, symbol: 'O', name: 'Oxi / Oxygen', period: 2, col: 16, group: 'VIA', atomicMass: '16,00', electronConfig: '[He]2s²2p⁴', electronegativity: 3.44, oxidationStates: '−2 (ngoại lệ −1, −1/2, +2)', category: 'nonmetal' },
  { z: 9, symbol: 'F', name: 'Flo / Fluorine', period: 2, col: 17, group: 'VIIA', atomicMass: '19,00', electronConfig: '[He]2s²2p⁵', electronegativity: 3.98, oxidationStates: '−1', category: 'nonmetal' },
  { z: 10, symbol: 'Ne', name: 'Neon', period: 2, col: 18, group: 'VIIIA', atomicMass: '20,18', electronConfig: '[He]2s²2p⁶', electronegativity: null, oxidationStates: '0', category: 'noble_gas' },

  // Chu kì 3
  { z: 11, symbol: 'Na', name: 'Natri / Sodium', period: 3, col: 1, group: 'IA', atomicMass: '22,99', electronConfig: '[Ne]3s¹', electronegativity: 0.93, oxidationStates: '+1', category: 'metal' },
  { z: 12, symbol: 'Mg', name: 'Magie / Magnesium', period: 3, col: 2, group: 'IIA', atomicMass: '24,31', electronConfig: '[Ne]3s²', electronegativity: 1.31, oxidationStates: '+2', category: 'metal' },
  { z: 13, symbol: 'Al', name: 'Nhôm / Aluminium', period: 3, col: 13, group: 'IIIA', atomicMass: '26,98', electronConfig: '[Ne]3s²3p¹', electronegativity: 1.61, oxidationStates: '+3', category: 'metal' },
  { z: 14, symbol: 'Si', name: 'Silic / Silicon', period: 3, col: 14, group: 'IVA', atomicMass: '28,09', electronConfig: '[Ne]3s²3p²', electronegativity: 1.90, oxidationStates: '−4, +4', category: 'nonmetal' },
  { z: 15, symbol: 'P', name: 'Photpho / Phosphorus', period: 3, col: 15, group: 'VA', atomicMass: '30,97', electronConfig: '[Ne]3s²3p³', electronegativity: 2.19, oxidationStates: '−3, +3, +5', category: 'nonmetal' },
  { z: 16, symbol: 'S', name: 'Lưu huỳnh / Sulfur', period: 3, col: 16, group: 'VIA', atomicMass: '32,06', electronConfig: '[Ne]3s²3p⁴', electronegativity: 2.58, oxidationStates: '−2, +4, +6', category: 'nonmetal' },
  { z: 17, symbol: 'Cl', name: 'Clo / Chlorine', period: 3, col: 17, group: 'VIIA', atomicMass: '35,45', electronConfig: '[Ne]3s²3p⁵', electronegativity: 3.16, oxidationStates: '−1, +1, +3, +5, +7', category: 'nonmetal' },
  { z: 18, symbol: 'Ar', name: 'Argon', period: 3, col: 18, group: 'VIIIA', atomicMass: '39,95', electronConfig: '[Ne]3s²3p⁶', electronegativity: null, oxidationStates: '0', category: 'noble_gas' },

  // Chu kì 4 (đầy đủ IA..VIIIA và 10 nguyên tố chuyển tiếp Sc → Zn)
  { z: 19, symbol: 'K', name: 'Kali / Potassium', period: 4, col: 1, group: 'IA', atomicMass: '39,10', electronConfig: '[Ar]4s¹', electronegativity: 0.82, oxidationStates: '+1', category: 'metal' },
  { z: 20, symbol: 'Ca', name: 'Canxi / Calcium', period: 4, col: 2, group: 'IIA', atomicMass: '40,08', electronConfig: '[Ar]4s²', electronegativity: 1.00, oxidationStates: '+2', category: 'metal' },
  { z: 21, symbol: 'Sc', name: 'Scandi / Scandium', period: 4, col: 3, group: 'IIIB', atomicMass: '44,96', electronConfig: '[Ar]3d¹4s²', electronegativity: 1.36, oxidationStates: '+3', category: 'metal' },
  { z: 22, symbol: 'Ti', name: 'Titan / Titanium', period: 4, col: 4, group: 'IVB', atomicMass: '47,87', electronConfig: '[Ar]3d²4s²', electronegativity: 1.54, oxidationStates: '+2, +3, +4', category: 'metal' },
  { z: 23, symbol: 'V', name: 'Vanadi / Vanadium', period: 4, col: 5, group: 'VB', atomicMass: '50,94', electronConfig: '[Ar]3d³4s²', electronegativity: 1.63, oxidationStates: '+2, +3, +4, +5', category: 'metal' },
  { z: 24, symbol: 'Cr', name: 'Crom / Chromium', period: 4, col: 6, group: 'VIB', atomicMass: '52,00', electronConfig: '[Ar]3d⁵4s¹', electronegativity: 1.66, oxidationStates: '+2, +3, +6', category: 'metal' },
  { z: 25, symbol: 'Mn', name: 'Mangan / Manganese', period: 4, col: 7, group: 'VIIB', atomicMass: '54,94', electronConfig: '[Ar]3d⁵4s²', electronegativity: 1.55, oxidationStates: '+2, +4, +6, +7', category: 'metal' },
  { z: 26, symbol: 'Fe', name: 'Sắt / Iron', period: 4, col: 8, group: 'VIIIB', atomicMass: '55,85', electronConfig: '[Ar]3d⁶4s²', electronegativity: 1.83, oxidationStates: '+2, +3', category: 'metal' },
  { z: 27, symbol: 'Co', name: 'Coban / Cobalt', period: 4, col: 9, group: 'VIIIB', atomicMass: '58,93', electronConfig: '[Ar]3d⁷4s²', electronegativity: 1.88, oxidationStates: '+2, +3', category: 'metal' },
  { z: 28, symbol: 'Ni', name: 'Niken / Nickel', period: 4, col: 10, group: 'VIIIB', atomicMass: '58,69', electronConfig: '[Ar]3d⁸4s²', electronegativity: 1.91, oxidationStates: '+2', category: 'metal' },
  { z: 29, symbol: 'Cu', name: 'Đồng / Copper', period: 4, col: 11, group: 'IB', atomicMass: '63,55', electronConfig: '[Ar]3d¹⁰4s¹', electronegativity: 1.90, oxidationStates: '+1, +2', category: 'metal' },
  { z: 30, symbol: 'Zn', name: 'Kẽm / Zinc', period: 4, col: 12, group: 'IIB', atomicMass: '65,38', electronConfig: '[Ar]3d¹⁰4s²', electronegativity: 1.65, oxidationStates: '+2', category: 'metal' },
  { z: 31, symbol: 'Ga', name: 'Gali / Gallium', period: 4, col: 13, group: 'IIIA', atomicMass: '69,72', electronConfig: '[Ar]3d¹⁰4s²4p¹', electronegativity: 1.81, oxidationStates: '+3', category: 'metal' },
  { z: 32, symbol: 'Ge', name: 'Gecmani / Germanium', period: 4, col: 14, group: 'IVA', atomicMass: '72,63', electronConfig: '[Ar]3d¹⁰4s²4p²', electronegativity: 2.01, oxidationStates: '+2, +4', category: 'nonmetal' },
  { z: 33, symbol: 'As', name: 'Asen / Arsenic', period: 4, col: 15, group: 'VA', atomicMass: '74,92', electronConfig: '[Ar]3d¹⁰4s²4p³', electronegativity: 2.18, oxidationStates: '−3, +3, +5', category: 'nonmetal' },
  { z: 34, symbol: 'Se', name: 'Selen / Selenium', period: 4, col: 16, group: 'VIA', atomicMass: '78,97', electronConfig: '[Ar]3d¹⁰4s²4p⁴', electronegativity: 2.55, oxidationStates: '−2, +4, +6', category: 'nonmetal' },
  { z: 35, symbol: 'Br', name: 'Brom / Bromine', period: 4, col: 17, group: 'VIIA', atomicMass: '79,90', electronConfig: '[Ar]3d¹⁰4s²4p⁵', electronegativity: 2.96, oxidationStates: '−1, +1, +5', category: 'nonmetal' },
  { z: 36, symbol: 'Kr', name: 'Krypton', period: 4, col: 18, group: 'VIIIA', atomicMass: '83,80', electronConfig: '[Ar]3d¹⁰4s²4p⁶', electronegativity: null, oxidationStates: '0 (+2)', category: 'noble_gas' },

  // Chu kì 5 (nhóm A + Ag)
  { z: 37, symbol: 'Rb', name: 'Rubidi / Rubidium', period: 5, col: 1, group: 'IA', atomicMass: '85,47', electronConfig: '[Kr]5s¹', electronegativity: 0.82, oxidationStates: '+1', category: 'metal' },
  { z: 38, symbol: 'Sr', name: 'Stronti / Strontium', period: 5, col: 2, group: 'IIA', atomicMass: '87,62', electronConfig: '[Kr]5s²', electronegativity: 0.95, oxidationStates: '+2', category: 'metal' },
  { z: 47, symbol: 'Ag', name: 'Bạc / Silver', period: 5, col: 11, group: 'IB', atomicMass: '107,87', electronConfig: '[Kr]4d¹⁰5s¹', electronegativity: 1.93, oxidationStates: '+1', category: 'metal' },
  { z: 49, symbol: 'In', name: 'Indi / Indium', period: 5, col: 13, group: 'IIIA', atomicMass: '114,82', electronConfig: '[Kr]4d¹⁰5s²5p¹', electronegativity: 1.78, oxidationStates: '+3', category: 'metal' },
  { z: 50, symbol: 'Sn', name: 'Thiếc / Tin', period: 5, col: 14, group: 'IVA', atomicMass: '118,71', electronConfig: '[Kr]4d¹⁰5s²5p²', electronegativity: 1.96, oxidationStates: '+2, +4', category: 'metal' },
  { z: 51, symbol: 'Sb', name: 'Antimon / Antimony', period: 5, col: 15, group: 'VA', atomicMass: '121,76', electronConfig: '[Kr]4d¹⁰5s²5p³', electronegativity: 2.05, oxidationStates: '−3, +3, +5', category: 'nonmetal' },
  { z: 52, symbol: 'Te', name: 'Telu / Tellurium', period: 5, col: 16, group: 'VIA', atomicMass: '127,60', electronConfig: '[Kr]4d¹⁰5s²5p⁴', electronegativity: 2.10, oxidationStates: '−2, +4, +6', category: 'nonmetal' },
  { z: 53, symbol: 'I', name: 'Iot / Iodine', period: 5, col: 17, group: 'VIIA', atomicMass: '126,90', electronConfig: '[Kr]4d¹⁰5s²5p⁵', electronegativity: 2.66, oxidationStates: '−1, +1, +5, +7', category: 'nonmetal' },
  { z: 54, symbol: 'Xe', name: 'Xenon', period: 5, col: 18, group: 'VIIIA', atomicMass: '131,29', electronConfig: '[Kr]4d¹⁰5s²5p⁶', electronegativity: null, oxidationStates: '0 (+2, +4, +6)', category: 'noble_gas' },

  // Chu kì 6 (nhóm A + Au, Hg)
  { z: 55, symbol: 'Cs', name: 'Xesi / Caesium', period: 6, col: 1, group: 'IA', atomicMass: '132,91', electronConfig: '[Xe]6s¹', electronegativity: 0.79, oxidationStates: '+1', category: 'metal' },
  { z: 56, symbol: 'Ba', name: 'Bari / Barium', period: 6, col: 2, group: 'IIA', atomicMass: '137,33', electronConfig: '[Xe]6s²', electronegativity: 0.89, oxidationStates: '+2', category: 'metal' },
  { z: 79, symbol: 'Au', name: 'Vàng / Gold', period: 6, col: 11, group: 'IB', atomicMass: '196,97', electronConfig: '[Xe]4f¹⁴5d¹⁰6s¹', electronegativity: 2.54, oxidationStates: '+1, +3', category: 'metal' },
  { z: 80, symbol: 'Hg', name: 'Thủy ngân / Mercury', period: 6, col: 12, group: 'IIB', atomicMass: '200,59', electronConfig: '[Xe]4f¹⁴5d¹⁰6s²', electronegativity: 2.00, oxidationStates: '+1, +2', category: 'metal' },
  { z: 81, symbol: 'Tl', name: 'Tali / Thallium', period: 6, col: 13, group: 'IIIA', atomicMass: '204,38', electronConfig: '[Xe]4f¹⁴5d¹⁰6s²6p¹', electronegativity: 1.62, oxidationStates: '+1, +3', category: 'metal' },
  { z: 82, symbol: 'Pb', name: 'Chì / Lead', period: 6, col: 14, group: 'IVA', atomicMass: '207,2', electronConfig: '[Xe]4f¹⁴5d¹⁰6s²6p²', electronegativity: 2.33, oxidationStates: '+2, +4', category: 'metal' },
  { z: 83, symbol: 'Bi', name: 'Bitmut / Bismuth', period: 6, col: 15, group: 'VA', atomicMass: '208,98', electronConfig: '[Xe]4f¹⁴5d¹⁰6s²6p³', electronegativity: 2.02, oxidationStates: '+3, +5', category: 'metal' },
  { z: 84, symbol: 'Po', name: 'Poloni / Polonium', period: 6, col: 16, group: 'VIA', atomicMass: '209', electronConfig: '[Xe]4f¹⁴5d¹⁰6s²6p⁴', electronegativity: 2.00, oxidationStates: '+2, +4', category: 'metal' },
  { z: 85, symbol: 'At', name: 'Atatin / Astatine', period: 6, col: 17, group: 'VIIA', atomicMass: '210', electronConfig: '[Xe]4f¹⁴5d¹⁰6s²6p⁵', electronegativity: 2.20, oxidationStates: '−1, +1', category: 'nonmetal' },
  { z: 86, symbol: 'Rn', name: 'Radon', period: 6, col: 18, group: 'VIIIA', atomicMass: '222', electronConfig: '[Xe]4f¹⁴5d¹⁰6s²6p⁶', electronegativity: null, oxidationStates: '0', category: 'noble_gas' },
];

export const PERIODIC_GROUP_HEADERS = [
  'IA', 'IIA', 'IIIB', 'IVB', 'VB', 'VIB', 'VIIB', 'VIIIB', 'VIIIB', 'VIIIB', 'IB', 'IIB', 'IIIA', 'IVA', 'VA', 'VIA', 'VIIA', 'VIIIA',
];

function stripVietnameseTones(str = '') {
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export function searchPeriodicElements(query = '', category = 'all') {
  const q = stripVietnameseTones(query).trim();
  return PERIODIC_QUICK_ELEMENTS.filter((el) => {
    if (category !== 'all' && el.category !== category) return false;
    if (!q) return true;
    return (
      String(el.z) === q ||
      String(el.z).includes(q) ||
      el.symbol.toLowerCase().includes(q) ||
      stripVietnameseTones(el.name).includes(q)
    );
  });
}
