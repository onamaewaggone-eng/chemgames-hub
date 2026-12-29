import { DATA_GRADE_7 } from './grade7';
import { DATA_GRADE_8 } from './grade8';
import { DATA_GRADE_9 } from './grade9';
import { DATA_GRADE_10 } from './grade10';
import { DATA_GRADE_11 } from './grade11';
import { DATA_GRADE_12 } from './grade12';
import { DATA_NOMENCLATURE } from './nomenclatureData';
import { DATA_MOLE } from './moleData';
import { DATA_METAL } from './metalData';
import { DATA_PERIODIC_TREND } from './periodicTrendData';
import { DATA_INTERMOLECULAR } from './intermolecularData';
import { DATA_THERMO_KINETICS } from './thermoKineticsData';
import { DATA_GRADE_11_TAB, DATA_GRADE_12_TAB, DATA_IR_11_NEW } from './grade11TabData';

export {
  TYPES,
  CURRICULUM_KNTT,
  CURRICULUM_ORDER,
  getLessonMeta,
  getLessonOrder,
  getLessonLabel,
  sortItemsByCurriculum,
  getGameCurriculumProgress,
  sortGamesByCurriculum,
  stripGameNumberPrefix,
  getGameDisplayShort,
} from './curriculum';
export { CURRICULUM_TREE, getChaptersByGrade, getLessonsByGrade, findLessonById } from './curriculumKNTT';
export { DATA_GRADE_7 } from './grade7';
export { DATA_GRADE_8 } from './grade8';
export { DATA_GRADE_9 } from './grade9';
export { DATA_GRADE_10 } from './grade10';
export { DATA_GRADE_11 } from './grade11';
export { DATA_GRADE_12 } from './grade12';
export { DATA_NOMENCLATURE, NOMENCLATURE_GROUPS } from './nomenclatureData';
export { DATA_MOLE, MOLE_TOPICS } from './moleData';
export { DATA_METAL, METAL_TOPICS } from './metalData';
export {
  DATA_PERIODIC_TREND,
  PERIODIC_ELEMENTS,
  PERIODIC_GROUPS,
  PERIODIC_TREND_TOPICS,
} from './periodicTrendData';
export {
  DATA_INTERMOLECULAR,
  INTERMOLECULAR_MODES,
  INTERMOLECULAR_THEORY_TABLES,
} from './intermolecularData';
export {
  DATA_THERMO_KINETICS,
  THERMO_KINETICS_MODES,
} from './thermoKineticsData';
export {
  DATA_GRADE_11_TAB,
  DATA_GRADE_12_TAB,
  DATA_IR_11_NEW,
  GRADE_11_TAB_GAME_IDS,
  GRADE_11_TAB_CONFIG,
  GRADE_12_TAB_GAME_IDS,
  GRADE_12_TAB_CONFIG,
  ALL_TAB_GAME_IDS,
  convertTro11Question,
  convertTro12Question,
  convertLegacyIRQuestion,
} from './grade11TabData';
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

export function filterVisibleItems(items = []) {
  return Array.isArray(items) ? items.filter((item) => !item?.hidden) : [];
}

export const ALL_DATA = filterVisibleItems([
  ...DATA_GRADE_7,
  ...DATA_GRADE_8.filter(item => item.gameId !== 'nomenclature'),
  ...DATA_GRADE_9.filter(item => item.gameId !== 'nomenclature'),
  ...DATA_GRADE_10.filter(item => item.gameId !== 'nomenclature'),
  ...DATA_GRADE_11.filter(item => item.gameId !== 'nomenclature'),
  ...DATA_GRADE_12.filter(item => item.gameId !== 'nomenclature'),
  ...DATA_NOMENCLATURE,
  ...DATA_MOLE,
  ...DATA_METAL,
  ...DATA_PERIODIC_TREND,
  ...DATA_INTERMOLECULAR,
  ...DATA_THERMO_KINETICS,
  ...DATA_GRADE_11_TAB,
  ...DATA_GRADE_12_TAB,
  ...DATA_IR_11_NEW,
]);