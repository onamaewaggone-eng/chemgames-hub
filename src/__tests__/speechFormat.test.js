import { describe, it, expect } from 'vitest';
import { formatChemicalForSpeech } from '../components/shared/StructureView';

describe('formatChemicalForSpeech (TTS normalization)', () => {
  it('xử lý chuỗi rỗng hoặc null an toàn', () => {
    expect(formatChemicalForSpeech('')).toBe('');
    expect(formatChemicalForSpeech(null)).toBe('');
    expect(formatChemicalForSpeech(undefined)).toBe('');
  });

  it('1. Alkane có nhánh và chỉ số vị trí (2-methylbutane)', () => {
    expect(formatChemicalForSpeech('2-methylbutane')).toBe('2 methylbutane');
  });

  it('2. Alkane đa nhánh dấu phẩy (2,2-dimethylpropane)', () => {
    expect(formatChemicalForSpeech('2,2-dimethylpropane')).toBe('2, 2 dimethylpropane');
  });

  it('3. Alkene có chỉ số nối đôi (but-1-ene)', () => {
    expect(formatChemicalForSpeech('but-1-ene')).toBe('but 1 ene');
  });

  it('4. Alkene đồng phân hình học cis- (cis-but-2-ene)', () => {
    expect(formatChemicalForSpeech('cis-but-2-ene')).toBe('cis but 2 ene');
  });

  it('5. Alkene đồng phân hình học trans- (trans-pent-2-ene)', () => {
    expect(formatChemicalForSpeech('trans-pent-2-ene')).toBe('trans pent 2 ene');
  });

  it('6. Alkyne mạch nhánh (3-methylbut-1-yne)', () => {
    expect(formatChemicalForSpeech('3-methylbut-1-yne')).toBe('3 methylbut 1 yne');
  });

  it('7. Ester chuẩn IUPAC và tên thường (ethyl ethanoate / ethyl acetate)', () => {
    expect(formatChemicalForSpeech('ethyl ethanoate')).toBe('ethyl ethanoate');
    expect(formatChemicalForSpeech('methyl methanoate')).toBe('methyl methanoate');
  });

  it('8. Amine bậc II ký hiệu N- (N-methylmethanamine)', () => {
    expect(formatChemicalForSpeech('N-methylmethanamine')).toBe('N methylmethanamine');
  });

  it('9. Amine bậc III ký hiệu N,N- (N,N-dimethylmethanamine)', () => {
    expect(formatChemicalForSpeech('N,N-dimethylmethanamine')).toBe('N, N dimethylmethanamine');
  });

  it('10. Arene thế ortho / meta / para (o-xylene, m-cresol, p-xylene)', () => {
    expect(formatChemicalForSpeech('o-xylene')).toBe('ortho xylene');
    expect(formatChemicalForSpeech('m-cresol')).toBe('meta cresol');
    expect(formatChemicalForSpeech('p-xylene')).toBe('para xylene');
  });

  it('11. Nhiều chỉ số vị trí (2,4,6-tribromophenol)', () => {
    expect(formatChemicalForSpeech('2,4,6-tribromophenol')).toBe('2, 4, 6 tribromophenol');
  });

  it('12. Tiền tố sec- và tert- (tert-butyl alcohol, sec-butyl chloride)', () => {
    expect(formatChemicalForSpeech('tert-butyl alcohol')).toBe('tert butyl alcohol');
    expect(formatChemicalForSpeech('sec-butyl chloride')).toBe('sec butyl chloride');
  });

  it('13. Kí hiệu Hy Lạp α / β (α-glucose, β-fructose)', () => {
    expect(formatChemicalForSpeech('α-glucose')).toBe('alpha glucose');
    expect(formatChemicalForSpeech('β-fructose')).toBe('beta fructose');
  });

  it('14. Hợp chất vô cơ kèm hóa trị La Mã (iron(III) oxide, copper(II) sulfate)', () => {
    expect(formatChemicalForSpeech('iron(III) oxide')).toBe('iron three oxide');
    expect(formatChemicalForSpeech('copper(II) sulfate')).toBe('copper two sulfate');
    expect(formatChemicalForSpeech('manganese(VII) oxide')).toBe('manganese seven oxide');
  });

  it('15. Muối và acid vô cơ tiếng Anh (sodium chloride, sulfuric acid)', () => {
    expect(formatChemicalForSpeech('sodium chloride')).toBe('sodium chloride');
    expect(formatChemicalForSpeech('sulfuric acid')).toBe('sulfuric acid');
    expect(formatChemicalForSpeech('hydrochloric acid')).toBe('hydrochloric acid');
  });

  it('16. Chuẩn hóa công thức có chỉ số dưới Unicode (H₂SO₄, Al₂(SO₄)₃)', () => {
    expect(formatChemicalForSpeech('H₂SO₄')).toBe('H2SO4');
    expect(formatChemicalForSpeech('Al₂(SO₄)₃')).toBe('Al2 SO4 3');
  });
});
