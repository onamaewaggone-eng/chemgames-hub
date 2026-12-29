// Chat het, chat du. Moi hat ve ra ung voi 0,1 mol. a, b: so hat (la boi cua he so).
export const PHAN_UNG_DU = [
  { id: 'h2o2', pt: '2H₂ + O₂ ->["t°"] 2H₂O', A: { ct: 'H₂', he: 2, M: 2 }, B: { ct: 'O₂', he: 1, M: 32 }, sp: [{ ct: 'H₂O', he: 2, M: 18 }] },
  { id: 'fes', pt: 'Fe + S ->["t°"] FeS', A: { ct: 'Fe', he: 1, M: 56 }, B: { ct: 'S', he: 1, M: 32 }, sp: [{ ct: 'FeS', he: 1, M: 88 }] },
  { id: 'mgo', pt: '2Mg + O₂ ->["t°"] 2MgO', A: { ct: 'Mg', he: 2, M: 24 }, B: { ct: 'O₂', he: 1, M: 32 }, sp: [{ ct: 'MgO', he: 2, M: 40 }] },
  { id: 'zn', pt: 'Zn + 2HCl -> ZnCl₂ + H₂', A: { ct: 'Zn', he: 1, M: 65 }, B: { ct: 'HCl', he: 2, M: 36.5 }, sp: [{ ct: 'ZnCl₂', he: 1, M: 136 }, { ct: 'H₂', he: 1, M: 2 }] },
  { id: 'al', pt: '2Al + 3Cl₂ ->["t°"] 2AlCl₃', A: { ct: 'Al', he: 2, M: 27 }, B: { ct: 'Cl₂', he: 3, M: 71 }, sp: [{ ct: 'AlCl₃', he: 2, M: 133.5 }] },
  { id: 'ch4', pt: 'CH₄ + 2O₂ ->["t°"] CO₂ + 2H₂O', A: { ct: 'CH₄', he: 1, M: 16 }, B: { ct: 'O₂', he: 2, M: 32 }, sp: [{ ct: 'CO₂', he: 1, M: 44 }, { ct: 'H₂O', he: 2, M: 18 }] },
];
const tron = x => Math.round(x * 1e6) / 1e6;
export const so = x => String(tron(x)).replace('.', ',');
// Tra ve moi thu can ve: luot = so luot phan ung, bang ba dong (mol), chat du
export function tinhChatDu(p, a, b) {
  const la = a / p.A.he, lb = b / p.B.he, luot = Math.min(la, lb), mol = x => tron(x * 0.1);
  const cot = (c, truoc, dau) => ({ ct: c.ct, he: c.he, M: c.M, dau: mol(truoc), pu: mol(luot * c.he), sau: tron(mol(truoc) + dau * mol(luot * c.he)), sanPham: dau > 0 });
  const bang = [cot(p.A, a, -1), cot(p.B, b, -1), ...p.sp.map(x => cot(x, 0, 1))];
  const het = la < lb ? 'A' : la > lb ? 'B' : 'vua', du = het === 'A' ? bang[1] : het === 'B' ? bang[0] : null;
  return { luot, soCot: Math.max(la, lb), thuong: [mol(la), mol(lb)], het, bang, du: du && { ct: du.ct, mol: du.sau, gam: tron(du.sau * du.M) }, sanPham: bang.slice(2).map(x => ({ ct: x.ct, mol: x.sau, gam: tron(x.sau * x.M) })) };
}
// Hinh hat: [ki hieu, x, y] quanh tam, ban kinh theo BK
export const BK = { H: 7, O: 10, C: 10, S: 11, Cl: 11, Fe: 12, Mg: 12, Al: 12, Zn: 12 };
export const HAT = {
  'H₂': [['H', -6, 0], ['H', 6, 0]], 'O₂': [['O', -8, 0], ['O', 8, 0]], 'Cl₂': [['Cl', -9, 0], ['Cl', 9, 0]], 'H₂O': [['H', -9, 7], ['H', 9, 7], ['O', 0, -2]],
  Fe: [['Fe', 0, 0]], S: [['S', 0, 0]], FeS: [['Fe', -10, 0], ['S', 10, 0]], Mg: [['Mg', 0, 0]], MgO: [['Mg', -9, 0], ['O', 10, 0]], Zn: [['Zn', 0, 0]], Al: [['Al', 0, 0]],
  HCl: [['H', -11, 0], ['Cl', 4, 0]], 'ZnCl₂': [['Cl', -18, 0], ['Cl', 18, 0], ['Zn', 0, 0]], 'AlCl₃': [['Cl', -16, 7], ['Cl', 16, 7], ['Cl', 0, -16], ['Al', 0, 0]],
  'CH₄': [['H', -10, -10], ['H', 10, -10], ['H', -10, 10], ['H', 10, 10], ['C', 0, 0]], 'CO₂': [['O', -16, 0], ['O', 16, 0], ['C', 0, 0]],
};