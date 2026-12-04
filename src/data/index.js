import { DATA_GRADE_8 } from './grade8';
import { DATA_GRADE_9 } from './grade9';
import { DATA_GRADE_10 } from './grade10';
import { DATA_GRADE_11 } from './grade11';
import { DATA_GRADE_12 } from './grade12';
import { DATA_NOMENCLATURE } from './nomenclatureData';

export { TYPES, CURRICULUM_KNTT } from './curriculum';
export { CURRICULUM_TREE, getChaptersByGrade, getLessonsByGrade, findLessonById } from './curriculumKNTT';
export { DATA_GRADE_8 } from './grade8';
export { DATA_GRADE_9 } from './grade9';
export { DATA_GRADE_10 } from './grade10';
export { DATA_GRADE_11 } from './grade11';
export { DATA_GRADE_12 } from './grade12';
export { DATA_NOMENCLATURE, NOMENCLATURE_GROUPS } from './nomenclatureData';
export { DATA_LEWIS, LEWIS_FILTER_TABS } from './lewisData';
export {
  DATA_BALANCE,
  BALANCE_GRADE_PILLS,
  BALANCE_TYPE_PILLS,
  validateOxidationInput,
  OXIDATION_FORMAT_REGEX,
} from './balancingData';
export {
  DATA_HYBRIDIZATION,
  HYB_FILTER_TREE,
  VSEPR_GEOM_OPTIONS,
  VSEPR_BOND_OPTIONS,
  VSEPR_SP3_COMPARISON,
  VSEPR_QUICK_TABLE,
} from './hybridizationData';
export { GAMES, GRADE_FILTERS, ELEMENT_META, CHARGE_CHIPS } from './constants';

export const ALL_DATA = [
  ...DATA_GRADE_8.filter(item => item.gameId !== 'nomenclature'),
  ...DATA_GRADE_9.filter(item => item.gameId !== 'nomenclature'),
  ...DATA_GRADE_10.filter(item => item.gameId !== 'nomenclature'),
  ...DATA_GRADE_11.filter(item => item.gameId !== 'nomenclature'),
  ...DATA_GRADE_12.filter(item => item.gameId !== 'nomenclature'),
  ...DATA_NOMENCLATURE,
];