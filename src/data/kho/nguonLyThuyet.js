import KHO_DATA from './kho.json';
import KHO_11 from './kho11.json';
import KHO_12 from './kho12.json';
import DANH_PHAP_11 from './danhPhap11.json';
import DANH_PHAP_12 from './danhPhap12.json';
import TRO_11 from './tro11.json';
import TRO_12 from './tro12.json';
import LIEN_KET from './lienKet.json';
import { MO_PHONG_11 } from './phoIRMS.js';
import { MO_PHONG_12 } from './moPhong12b.js';
import { THEM_11 } from './moPhong12c.js';
import { datNguon, themY } from './lienKet.js';
import { GAMES } from '../constants';
import { stripGameNumberPrefix } from '../curriculum';

export const KHO_DATA_DAY_DU = KHO_DATA.map((b) => themY(b, LIEN_KET));
export const KHO_11_DAY_DU = KHO_11.map((b) => themY(b, LIEN_KET));
export const KHO_12_DAY_DU = KHO_12.map((b) => themY(b, LIEN_KET));
export const DANH_PHAP_11_DAY_DU = DANH_PHAP_11.map((b) => themY(b, LIEN_KET));
export const DANH_PHAP_12_DAY_DU = DANH_PHAP_12.map((b) => themY(b, LIEN_KET));

// Danh sách bài học của Kho kiến thức (lớp 7 đến 12, đã nối các ý mới qua themY)
export const KHO_ALL_DAY_DU = [
  ...KHO_DATA_DAY_DU,
  ...KHO_11_DAY_DU,
  ...KHO_12_DAY_DU,
];

const ALL_BAI_NGUON = [
  ...KHO_ALL_DAY_DU,
  ...DANH_PHAP_11_DAY_DU,
  ...DANH_PHAP_12_DAY_DU,
];

const QUY_TRINH_NGUON = {};
for (const [gid, data] of Object.entries(TRO_11)) {
  QUY_TRINH_NGUON[gid] = data.quyTrinh || [];
}
for (const [gid, data] of Object.entries(TRO_12)) {
  QUY_TRINH_NGUON[gid] = data.quyTrinh || [];
}

const MO_PHONG_NGUON = {
  ...MO_PHONG_11,
  ...MO_PHONG_12,
  hydrocarbon: [
    ...(MO_PHONG_11.hydrocarbon || []),
    ...(THEM_11.hydrocarbon || []),
  ],
};

const TEN_TRO_NGUON = {
  chat_du: 'Chất hết, chất dư',
};
for (const g of GAMES) {
  TEN_TRO_NGUON[g.id] = stripGameNumberPrefix(g.short || g.title || g.id);
}

let daKhoiTao = false;
export function khoiTaoNguonLyThuyet() {
  if (daKhoiTao) return;
  daKhoiTao = true;
  datNguon({
    bai: ALL_BAI_NGUON,
    quyTrinh: QUY_TRINH_NGUON,
    moPhong: MO_PHONG_NGUON,
    lienKet: LIEN_KET,
    tenTro: TEN_TRO_NGUON,
  });
}

// Khởi tạo ngay khi bất kỳ màn lý thuyết (tải chậm) nào nạp file này
khoiTaoNguonLyThuyet();
