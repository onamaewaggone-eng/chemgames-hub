/**
 * Bộ biến màu và cỡ chữ dùng chung cho toàn bộ ChemGames Hub (Phần 1).
 * Giữ nguyên font Inter, bo góc, kiểu thẻ và tông xanh đen + cam hiện có.
 */
export const DESIGN_COLORS = {
  bgPage: '#F4F6F9',
  bgCard: '#FFFFFF',
  textPrimary: '#1B263B',
  textSecondary: '#475569',
  actionPrimary: '#C93C1B',
  actionPrimaryHover: '#AE3215',
  selected: '#1B263B',
  correctText: '#047857',
  correctBg: '#ECFDF5',
  correctBorder: '#A7F3D0',
  wrongText: '#B91C1C',
  wrongBg: '#FEF2F2',
  wrongBorder: '#FECACA',
  hintText: '#92400E',
  hintBg: '#FFFBEB',
  hintBorder: '#FDE68A',
  theoryText: '#1D4ED8',
  theoryBg: '#EFF6FF',
  theoryBorder: '#BFDBFE',
};

export const DESIGN_TYPOGRAPHY = {
  questionClass: 'chem-question-text text-[18px] sm:text-[20px] font-semibold leading-[1.5] text-[#1B263B]',
  optionClass: 'chem-option-text text-[16px] sm:text-[17px] font-medium leading-[1.45]',
  explanationClass: 'chem-explanation-text text-[16px] leading-[1.6] max-w-[75ch]',
  labelClass: 'chem-label-text text-[13px] leading-[1.4]',
  buttonClass: 'min-h-[44px] text-[15px] sm:text-[16px] font-semibold',
  presentationQuestionClass: 'text-[28px] sm:text-[32px] font-semibold leading-[1.4]',
  presentationAnswerClass: 'text-[24px] sm:text-[26px] font-semibold leading-[1.4]',
};
