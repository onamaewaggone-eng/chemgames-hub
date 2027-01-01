import { describe, it, expect } from 'vitest';
import {
  ROOM_CODE_ALPHABET,
  ROOM_CHAPTER_BIT_SLOTS,
  encodeRoomScope,
  decodeRoomScope,
  encodeRoomCode,
  decodeRoomCode,
} from '../utils/accessControl';

/**
 * 234 mã phòng mẫu sinh từ hàm encodeRoomCode TRƯỚC khi tách bảng bit / thêm chương k10_c0.
 * Mỗi phần tử: [grade, chapterIds, gameId, guest, expectedCode].
 * KHÔNG SỬA CÁC MÃ NÀY — nếu test này lỗi nghĩa là mã phòng cũ đã bị phá vỡ.
 */
const LEGACY_ROOM_CODE_FIXTURES = [
  ["all",[],"home",true,"AEBJ4D"],
  ["all",[],"home",false,"27GQSU"],
  ["all",[],"drill",true,"FUT6SH"],
  ["all",[],"drill",false,"BLZT98"],
  ["all",[],"thermo_kinetics",true,"EANEZW"],
  ["all",[],"thermo_kinetics",false,"N2M9YP"],
  ["8",[],"home",true,"6PTF78"],
  ["8",[],"home",false,"PFVXV8"],
  ["8",[],"drill",true,"S9WLCZ"],
  ["8",[],"drill",false,"RZ74JB"],
  ["8",[],"thermo_kinetics",true,"2R65PK"],
  ["8",[],"thermo_kinetics",false,"AGZH3Z"],
  ["8",["k8_c1"],"home",true,"K98GLT"],
  ["8",["k8_c1"],"home",false,"FHBNSL"],
  ["8",["k8_c1"],"drill",true,"U99ZCB"],
  ["8",["k8_c1"],"drill",false,"QHV5R8"],
  ["8",["k8_c1"],"thermo_kinetics",true,"F5WTQ9"],
  ["8",["k8_c1"],"thermo_kinetics",false,"KCSJHQ"],
  ["8",["k8_c2"],"home",true,"GE6AYK"],
  ["8",["k8_c2"],"home",false,"VPVCF8"],
  ["8",["k8_c2"],"drill",true,"K5P9AF"],
  ["8",["k8_c2"],"drill",false,"4TTVYQ"],
  ["8",["k8_c2"],"thermo_kinetics",true,"7WKRMN"],
  ["8",["k8_c2"],"thermo_kinetics",false,"R6WKHH"],
  ["8",["k8_c1","k8_c2"],"home",true,"UMZW3H"],
  ["8",["k8_c1","k8_c2"],"home",false,"6TGBKV"],
  ["8",["k8_c1","k8_c2"],"drill",true,"VDHC2V"],
  ["8",["k8_c1","k8_c2"],"drill",false,"V4W4D9"],
  ["8",["k8_c1","k8_c2"],"thermo_kinetics",true,"Y82W32"],
  ["8",["k8_c1","k8_c2"],"thermo_kinetics",false,"UJSVT8"],
  ["9",[],"home",true,"VTDSM3"],
  ["9",[],"home",false,"D2KEPZ"],
  ["9",[],"drill",true,"YZDLW3"],
  ["9",[],"drill",false,"C24JQD"],
  ["9",[],"thermo_kinetics",true,"3U2J25"],
  ["9",[],"thermo_kinetics",false,"XM8KUL"],
  ["9",["k9_c6"],"home",true,"V7NMXG"],
  ["9",["k9_c6"],"home",false,"VXRSMG"],
  ["9",["k9_c6"],"drill",true,"UCQFMQ"],
  ["9",["k9_c6"],"drill",false,"YLN87Q"],
  ["9",["k9_c6"],"thermo_kinetics",true,"82KW8R"],
  ["9",["k9_c6"],"thermo_kinetics",false,"8ARH9Y"],
  ["9",["k9_c7"],"home",true,"PF2LMM"],
  ["9",["k9_c7"],"home",false,"MQR2U8"],
  ["9",["k9_c7"],"drill",true,"V6JQUH"],
  ["9",["k9_c7"],"drill",false,"NW7644"],
  ["9",["k9_c7"],"thermo_kinetics",true,"TJG99A"],
  ["9",["k9_c7"],"thermo_kinetics",false,"QQ8ZWC"],
  ["9",["k9_c8"],"home",true,"BQJPFH"],
  ["9",["k9_c8"],"home",false,"TGTLXX"],
  ["9",["k9_c8"],"drill",true,"M58NPC"],
  ["9",["k9_c8"],"drill",false,"MS79P4"],
  ["9",["k9_c8"],"thermo_kinetics",true,"5BRRF8"],
  ["9",["k9_c8"],"thermo_kinetics",false,"D3VV5F"],
  ["9",["k9_c9"],"home",true,"8T2AQM"],
  ["9",["k9_c9"],"home",false,"Y2CDDB"],
  ["9",["k9_c9"],"drill",true,"KZJGBR"],
  ["9",["k9_c9"],"drill",false,"T6A4ST"],
  ["9",["k9_c9"],"thermo_kinetics",true,"MCRM2G"],
  ["9",["k9_c9"],"thermo_kinetics",false,"4M974L"],
  ["9",["k9_c6","k9_c7","k9_c8","k9_c9"],"home",true,"QAF7L2"],
  ["9",["k9_c6","k9_c7","k9_c8","k9_c9"],"home",false,"QJJWTZ"],
  ["9",["k9_c6","k9_c7","k9_c8","k9_c9"],"drill",true,"LGXGC6"],
  ["9",["k9_c6","k9_c7","k9_c8","k9_c9"],"drill",false,"7QKYPZ"],
  ["9",["k9_c6","k9_c7","k9_c8","k9_c9"],"thermo_kinetics",true,"TM5CJD"],
  ["9",["k9_c6","k9_c7","k9_c8","k9_c9"],"thermo_kinetics",false,"WVLKMH"],
  ["10",[],"home",true,"WYN669"],
  ["10",[],"home",false,"WRL3Z8"],
  ["10",[],"drill",true,"M2N649"],
  ["10",[],"drill",false,"59KZMQ"],
  ["10",[],"thermo_kinetics",true,"XVPTFR"],
  ["10",[],"thermo_kinetics",false,"C4HCRT"],
  ["10",["k10_c1"],"home",true,"E67L6M"],
  ["10",["k10_c1"],"home",false,"JF37ML"],
  ["10",["k10_c1"],"drill",true,"GZNB9H"],
  ["10",["k10_c1"],"drill",false,"4RMF9Q"],
  ["10",["k10_c1"],"thermo_kinetics",true,"MRPEGR"],
  ["10",["k10_c1"],"thermo_kinetics",false,"EGG26T"],
  ["10",["k10_c2"],"home",true,"5VCLZJ"],
  ["10",["k10_c2"],"home",false,"DJLJTY"],
  ["10",["k10_c2"],"drill",true,"NCVPEE"],
  ["10",["k10_c2"],"drill",false,"24MSSY"],
  ["10",["k10_c2"],"thermo_kinetics",true,"H8ZHVX"],
  ["10",["k10_c2"],"thermo_kinetics",false,"JTL3GY"],
  ["10",["k10_c3"],"home",true,"U8KCKG"],
  ["10",["k10_c3"],"home",false,"QHZJEF"],
  ["10",["k10_c3"],"drill",true,"XLRC7R"],
  ["10",["k10_c3"],"drill",false,"T8FS73"],
  ["10",["k10_c3"],"thermo_kinetics",true,"JPJE5Y"],
  ["10",["k10_c3"],"thermo_kinetics",false,"XLJWR8"],
  ["10",["k10_c4"],"home",true,"D5FGQB"],
  ["10",["k10_c4"],"home",false,"DDB5DJ"],
  ["10",["k10_c4"],"drill",true,"CWXXUP"],
  ["10",["k10_c4"],"drill",false,"QMVQA6"],
  ["10",["k10_c4"],"thermo_kinetics",true,"JMXNC7"],
  ["10",["k10_c4"],"thermo_kinetics",false,"RC72HD"],
  ["10",["k10_c5"],"home",true,"Q9824V"],
  ["10",["k10_c5"],"home",false,"8H5S84"],
  ["10",["k10_c5"],"drill",true,"UZCZW2"],
  ["10",["k10_c5"],"drill",false,"8H6BND"],
  ["10",["k10_c5"],"thermo_kinetics",true,"JWU5Y6"],
  ["10",["k10_c5"],"thermo_kinetics",false,"JRY5F7"],
  ["10",["k10_c6"],"home",true,"HGE49K"],
  ["10",["k10_c6"],"home",false,"V2J2PY"],
  ["10",["k10_c6"],"drill",true,"J3Z58F"],
  ["10",["k10_c6"],"drill",false,"WCKCUY"],
  ["10",["k10_c6"],"thermo_kinetics",true,"CCLAB8"],
  ["10",["k10_c6"],"thermo_kinetics",false,"U3F5JK"],
  ["10",["k10_c7"],"home",true,"62XCH7"],
  ["10",["k10_c7"],"home",false,"JTRZCH"],
  ["10",["k10_c7"],"drill",true,"WQGKK3"],
  ["10",["k10_c7"],"drill",false,"6HQHVH"],
  ["10",["k10_c7"],"thermo_kinetics",true,"3ED6B2"],
  ["10",["k10_c7"],"thermo_kinetics",false,"F6QYAZ"],
  ["10",["k10_cd1"],"home",true,"RCKULG"],
  ["10",["k10_cd1"],"home",false,"GMKAQ8"],
  ["10",["k10_cd1"],"drill",true,"7ELJEG"],
  ["10",["k10_cd1"],"drill",false,"QMKLQQ"],
  ["10",["k10_cd1"],"thermo_kinetics",true,"E9LYSG"],
  ["10",["k10_cd1"],"thermo_kinetics",false,"JYMFN8"],
  ["10",["k10_c1","k10_c2","k10_c3","k10_c4","k10_c5","k10_c6","k10_c7","k10_cd1"],"home",true,"3QFK3K"],
  ["10",["k10_c1","k10_c2","k10_c3","k10_c4","k10_c5","k10_c6","k10_c7","k10_cd1"],"home",false,"5ZGHFB"],
  ["10",["k10_c1","k10_c2","k10_c3","k10_c4","k10_c5","k10_c6","k10_c7","k10_cd1"],"drill",true,"WUDV7A"],
  ["10",["k10_c1","k10_c2","k10_c3","k10_c4","k10_c5","k10_c6","k10_c7","k10_cd1"],"drill",false,"BWJKSG"],
  ["10",["k10_c1","k10_c2","k10_c3","k10_c4","k10_c5","k10_c6","k10_c7","k10_cd1"],"thermo_kinetics",true,"L8CD9J"],
  ["10",["k10_c1","k10_c2","k10_c3","k10_c4","k10_c5","k10_c6","k10_c7","k10_cd1"],"thermo_kinetics",false,"YYHAAT"],
  ["11",[],"home",true,"MUGM4Q"],
  ["11",[],"home",false,"Z4HRWQ"],
  ["11",[],"drill",true,"RYW3Y4"],
  ["11",[],"drill",false,"59XG4U"],
  ["11",[],"thermo_kinetics",true,"WFVTJD"],
  ["11",[],"thermo_kinetics",false,"MP5K8X"],
  ["11",["k11_c1"],"home",true,"LZYXAC"],
  ["11",["k11_c1"],"home",false,"CQ2EQF"],
  ["11",["k11_c1"],"drill",true,"6FUDVM"],
  ["11",["k11_c1"],"drill",false,"N6X9EL"],
  ["11",["k11_c1"],"thermo_kinetics",true,"GYJHE3"],
  ["11",["k11_c1"],"thermo_kinetics",false,"YRX6P4"],
  ["11",["k11_c2"],"home",true,"8E3A3X"],
  ["11",["k11_c2"],"home",false,"HPXRVU"],
  ["11",["k11_c2"],"drill",true,"FC4QZX"],
  ["11",["k11_c2"],"drill",false,"GLGBS8"],
  ["11",["k11_c2"],"thermo_kinetics",true,"KB7VA6"],
  ["11",["k11_c2"],"thermo_kinetics",false,"CKD7CH"],
  ["11",["k11_c3"],"home",true,"CACQXH"],
  ["11",["k11_c3"],"home",false,"UKK5VK"],
  ["11",["k11_c3"],"drill",true,"KCUK6D"],
  ["11",["k11_c3"],"drill",false,"BKMCM3"],
  ["11",["k11_c3"],"thermo_kinetics",true,"NZGWY8"],
  ["11",["k11_c3"],"thermo_kinetics",false,"76Y2HC"],
  ["11",["k11_c4"],"home",true,"Z449FF"],
  ["11",["k11_c4"],"home",false,"MC6BE6"],
  ["11",["k11_c4"],"drill",true,"H72T37"],
  ["11",["k11_c4"],"drill",false,"RH9XWE"],
  ["11",["k11_c4"],"thermo_kinetics",true,"BE59CP"],
  ["11",["k11_c4"],"thermo_kinetics",false,"QPTZQD"],
  ["11",["k11_c5"],"home",true,"XMQMWS"],
  ["11",["k11_c5"],"home",false,"7USQSV"],
  ["11",["k11_c5"],"drill",true,"LPND3S"],
  ["11",["k11_c5"],"drill",false,"CYBR4H"],
  ["11",["k11_c5"],"thermo_kinetics",true,"2SQ4MS"],
  ["11",["k11_c5"],"thermo_kinetics",false,"WMMN7B"],
  ["11",["k11_c6"],"home",true,"R34WAP"],
  ["11",["k11_c6"],"home",false,"ZBFLFY"],
  ["11",["k11_c6"],"drill",true,"N55XHP"],
  ["11",["k11_c6"],"drill",false,"6AYRKL"],
  ["11",["k11_c6"],"thermo_kinetics",true,"LCYNYU"],
  ["11",["k11_c6"],"thermo_kinetics",false,"YFL3FT"],
  ["11",["k11_c1","k11_c2","k11_c3","k11_c4","k11_c5","k11_c6"],"home",true,"JL7FY6"],
  ["11",["k11_c1","k11_c2","k11_c3","k11_c4","k11_c5","k11_c6"],"home",false,"5BK9BK"],
  ["11",["k11_c1","k11_c2","k11_c3","k11_c4","k11_c5","k11_c6"],"drill",true,"Y6Q9D2"],
  ["11",["k11_c1","k11_c2","k11_c3","k11_c4","k11_c5","k11_c6"],"drill",false,"ZW4W7F"],
  ["11",["k11_c1","k11_c2","k11_c3","k11_c4","k11_c5","k11_c6"],"thermo_kinetics",true,"SENKGS"],
  ["11",["k11_c1","k11_c2","k11_c3","k11_c4","k11_c5","k11_c6"],"thermo_kinetics",false,"R7GSDQ"],
  ["12",[],"home",true,"SFF8CZ"],
  ["12",[],"home",false,"N7CWC8"],
  ["12",[],"drill",true,"F4H9E9"],
  ["12",[],"drill",false,"XACHPY"],
  ["12",[],"thermo_kinetics",true,"NE2J4N"],
  ["12",[],"thermo_kinetics",false,"S67RHX"],
  ["12",["k12_c1"],"home",true,"B4V6UU"],
  ["12",["k12_c1"],"home",false,"NSBDBG"],
  ["12",["k12_c1"],"drill",true,"XDA5M8"],
  ["12",["k12_c1"],"drill",false,"YMU824"],
  ["12",["k12_c1"],"thermo_kinetics",true,"69PU4K"],
  ["12",["k12_c1"],"thermo_kinetics",false,"2KZLKM"],
  ["12",["k12_c2"],"home",true,"R7ER2Z"],
  ["12",["k12_c2"],"home",false,"9FGXLZ"],
  ["12",["k12_c2"],"drill",true,"KQKYXS"],
  ["12",["k12_c2"],"drill",false,"VZAKN8"],
  ["12",["k12_c2"],"thermo_kinetics",true,"AQ4SX6"],
  ["12",["k12_c2"],"thermo_kinetics",false,"6YB93Q"],
  ["12",["k12_c3"],"home",true,"8BBBR8"],
  ["12",["k12_c3"],"home",false,"G2QYUK"],
  ["12",["k12_c3"],"drill",true,"MNB9EY"],
  ["12",["k12_c3"],"drill",false,"ZW92C7"],
  ["12",["k12_c3"],"thermo_kinetics",true,"AWDQ78"],
  ["12",["k12_c3"],"thermo_kinetics",false,"MDCCAY"],
  ["12",["k12_c4"],"home",true,"539ETF"],
  ["12",["k12_c4"],"home",false,"9B2ZUN"],
  ["12",["k12_c4"],"drill",true,"2GRU2K"],
  ["12",["k12_c4"],"drill",false,"7TW8ND"],
  ["12",["k12_c4"],"thermo_kinetics",true,"RPVKYC"],
  ["12",["k12_c4"],"thermo_kinetics",false,"5WX33D"],
  ["12",["k12_c5"],"home",true,"R6YPW5"],
  ["12",["k12_c5"],"home",false,"JX9LEF"],
  ["12",["k12_c5"],"drill",true,"QUXYK5"],
  ["12",["k12_c5"],"drill",false,"R3RHWT"],
  ["12",["k12_c5"],"thermo_kinetics",true,"YFNLW3"],
  ["12",["k12_c5"],"thermo_kinetics",false,"GUYNLV"],
  ["12",["k12_c6"],"home",true,"FGA28Y"],
  ["12",["k12_c6"],"home",false,"BQDVAY"],
  ["12",["k12_c6"],"drill",true,"89P8TB"],
  ["12",["k12_c6"],"drill",false,"LRHXVZ"],
  ["12",["k12_c6"],"thermo_kinetics",true,"7HBCMY"],
  ["12",["k12_c6"],"thermo_kinetics",false,"ERAATY"],
  ["12",["k12_c7"],"home",true,"MLQ4P3"],
  ["12",["k12_c7"],"home",false,"H6GKT9"],
  ["12",["k12_c7"],"drill",true,"P687N7"],
  ["12",["k12_c7"],"drill",false,"3YE2D9"],
  ["12",["k12_c7"],"thermo_kinetics",true,"ZLHCMZ"],
  ["12",["k12_c7"],"thermo_kinetics",false,"SCNBAB"],
  ["12",["k12_c8"],"home",true,"HKDL38"],
  ["12",["k12_c8"],"home",false,"5TFS3Z"],
  ["12",["k12_c8"],"drill",true,"2XBKJQ"],
  ["12",["k12_c8"],"drill",false,"NPFJWH"],
  ["12",["k12_c8"],"thermo_kinetics",true,"TTB62G"],
  ["12",["k12_c8"],"thermo_kinetics",false,"T9BNFY"],
  ["12",["k12_c1","k12_c2","k12_c3","k12_c4","k12_c5","k12_c6","k12_c7","k12_c8"],"home",true,"PPRN3B"],
  ["12",["k12_c1","k12_c2","k12_c3","k12_c4","k12_c5","k12_c6","k12_c7","k12_c8"],"home",false,"EXRLVB"],
  ["12",["k12_c1","k12_c2","k12_c3","k12_c4","k12_c5","k12_c6","k12_c7","k12_c8"],"drill",true,"2HQV5B"],
  ["12",["k12_c1","k12_c2","k12_c3","k12_c4","k12_c5","k12_c6","k12_c7","k12_c8"],"drill",false,"D9P2TB"],
  ["12",["k12_c1","k12_c2","k12_c3","k12_c4","k12_c5","k12_c6","k12_c7","k12_c8"],"thermo_kinetics",true,"S2M38J"],
  ["12",["k12_c1","k12_c2","k12_c3","k12_c4","k12_c5","k12_c6","k12_c7","k12_c8"],"thermo_kinetics",false,"BAA9G8"],
];

// 6 mã đối chiếu từ bản web đang chạy (lớp 10, gameId home, guest true)
const PRODUCTION_REFERENCE_CODES = [
  { label: 'cả lớp 10, không chọn chương', cfg: { grade: '10', chapterIds: [], gameId: 'home', guest: true }, code: 'WYN669' },
  { label: 'k10_c1', cfg: { grade: '10', chapterIds: ['k10_c1'], gameId: 'home', guest: true }, code: 'E67L6M' },
  { label: 'k10_c7', cfg: { grade: '10', chapterIds: ['k10_c7'], gameId: 'home', guest: true }, code: '62XCH7' },
  { label: 'k10_cd1', cfg: { grade: '10', chapterIds: ['k10_cd1'], gameId: 'home', guest: true }, code: 'RCKULG' },
  { label: 'k10_c1 + k10_c3 + k10_cd1', cfg: { grade: '10', chapterIds: ['k10_c1', 'k10_c3', 'k10_cd1'], gameId: 'home', guest: true }, code: 'NRGT5B' },
  { label: 'k10_c1..k10_c7 + k10_cd1', cfg: { grade: '10', chapterIds: ['k10_c1', 'k10_c2', 'k10_c3', 'k10_c4', 'k10_c5', 'k10_c6', 'k10_c7', 'k10_cd1'], gameId: 'home', guest: true }, code: '3QFK3K' },
];

// Helper nội bộ tạo mã thô cho payload17 bất kỳ để kiểm thử giá trị khối lớp 7 bị từ chối
function encodeRawPayload17(payload17) {
  let h = (payload17 ^ 0x15A39) >>> 0;
  h = Math.imul(h ^ (h >>> 7), 0x45D9F3B) >>> 0;
  h = (h ^ (h >>> 16) ^ (h >>> 9)) >>> 0;
  const chk13 = h & 0x1FFF;
  const scrambledLow = (payload17 ^ ((chk13 * 0x45D9) & 0x1FFFF)) & 0x1FFFF;
  const combined30 = (((chk13 << 17) >>> 0) | scrambledLow) >>> 0;
  const encoded30 = (combined30 ^ 0x1A5C3927) & 0x3FFFFFFF;
  let code = '';
  let val = encoded30;
  for (let i = 0; i < 6; i += 1) {
    code = ROOM_CODE_ALPHABET[val & 0x1F] + code;
    val = val >>> 5;
  }
  return code;
}

describe('Việc 1 – Scope 16 bit, mã phòng 8 ký tự có hạn & chặn mã 6 ký tự cũ', () => {
  it('1.1 Bảng bit cố định giữ đúng thứ tự lớp 10 (bit 0..6 = k10_c1..k10_c7, bit 7 = k10_cd1) và 6 mã 6 ký tự cũ bị khóa', () => {
    expect(ROOM_CHAPTER_BIT_SLOTS[10]).toEqual([
      'k10_c1', 'k10_c2', 'k10_c3', 'k10_c4', 'k10_c5', 'k10_c6', 'k10_c7', 'k10_cd1',
    ]);

    for (const ref of PRODUCTION_REFERENCE_CODES) {
      expect(decodeRoomCode(ref.code).valid, `Mã cũ ${ref.code} phải bị từ chối`).toBe(false);
      const timedCode = encodeRoomCode(ref.cfg);
      expect(timedCode).toHaveLength(8);
      const dec = decodeRoomCode(timedCode);
      expect(dec.valid, ref.label).toBe(true);
      expect(dec.grade).toBe(ref.cfg.grade);
      expect(dec.chapterIds).toEqual(ref.cfg.chapterIds);
      expect(dec.gameId).toBe(ref.cfg.gameId);
    }
  });

  it('1.2 Toàn bộ 234 mã 6 ký tự cũ đều bị khóa; scope 16 bit và mã 8 ký tự mới tạo/đọc đúng 100%', () => {
    expect(LEGACY_ROOM_CODE_FIXTURES).toHaveLength(234);
    for (const [grade, chapterIds, gameId, _guest, legacyCode] of LEGACY_ROOM_CODE_FIXTURES) {
      expect(decodeRoomCode(legacyCode).valid, `Mã cũ ${legacyCode} phải bị khóa`).toBe(false);
      const scope = encodeRoomScope({ grade, chapterIds, gameId });
      const decScope = decodeRoomScope(scope);
      expect(decScope.valid).toBe(true);
      expect(decScope.grade).toBe(grade);
      expect(decScope.chapterIds).toEqual(chapterIds);
      expect(decScope.gameId).toBe(gameId);
    }
  });

  it('1.3 Tạo rồi đọc lại đủ cả 512 tổ hợp của 9 mục lớp 10 (k10_c0..k10_c7 và k10_cd1): đúng tổ hợp, không trùng mã; chỉ chọn k10_c0 trả về đúng ["k10_c0"]', () => {
    const all9 = ['k10_c0', 'k10_c1', 'k10_c2', 'k10_c3', 'k10_c4', 'k10_c5', 'k10_c6', 'k10_c7', 'k10_cd1'];
    const seenCodes = new Set();
    const fixedNow = Date.UTC(2027, 0, 1, 2, 0, 0);

    for (let mask = 0; mask < 512; mask += 1) {
      const chosen = [];
      for (let b = 0; b < 9; b += 1) {
        if ((mask & (1 << b)) !== 0) chosen.push(all9[b]);
      }
      const code = encodeRoomCode({ grade: '10', chapterIds: chosen, gameId: 'home', now: fixedNow });
      expect(code).toHaveLength(8);
      expect(code).toMatch(/^[2-9A-HJ-NP-Z]{8}$/);
      expect(seenCodes.has(code), `Trùng mã ở mask=${mask}: ${code}`).toBe(false);
      seenCodes.add(code);

      const dec = decodeRoomCode(code, fixedNow + 1000);
      expect(dec.valid, `Decode lỗi ở mask=${mask}`).toBe(true);
      expect(dec.grade).toBe('10');
      expect(dec.gameId).toBe('home');
      expect(dec.guest).toBe(true);
      expect(dec.chapterIds).toEqual(chosen);
    }
    expect(seenCodes.size).toBe(512);

    const onlyC0Code = encodeRoomCode({ grade: '10', chapterIds: ['k10_c0'], gameId: 'home', now: fixedNow });
    const allGrade10Code = encodeRoomCode({ grade: '10', chapterIds: [], gameId: 'home', now: fixedNow });
    expect(onlyC0Code).not.toBe(allGrade10Code);
    const onlyC0Dec = decodeRoomCode(onlyC0Code, fixedNow + 1000);
    expect(onlyC0Dec.valid).toBe(true);
    expect(onlyC0Dec.grade).toBe('10');
    expect(onlyC0Dec.chapterIds).toEqual(['k10_c0']);
  });

  it('1.4 Giá trị khối lớp 7 mã hóa và giải mã chính xác cho KHTN 7 với đủ 8 trò, từng chương và cả hai chương', () => {
    expect(ROOM_CHAPTER_BIT_SLOTS[7]).toEqual(['k7_c1', 'k7_c2']);
    const grade7Games = ['home', 'drill', 'atom_build', 'periodic_trend', 'lewis', 'valence', 'mole', 'nomenclature', 'bingo'];
    const chapterCombos = [[], ['k7_c1'], ['k7_c2'], ['k7_c1', 'k7_c2']];
    const seen = new Set();
    const fixedNow = Date.UTC(2027, 0, 1, 2, 0, 0);

    for (const gameId of grade7Games) {
      for (const chapterIds of chapterCombos) {
        const code = encodeRoomCode({ grade: '7', chapterIds, gameId, now: fixedNow });
        expect(code).toHaveLength(8);
        expect(code).toMatch(/^[2-9A-HJ-NP-Z]{8}$/);
        expect(seen.has(code), `Trùng mã lớp 7: ${code}`).toBe(false);
        seen.add(code);

        const dec = decodeRoomCode(code, fixedNow + 1000);
        expect(dec.valid, `${gameId}/${chapterIds.join(',')}`).toBe(true);
        expect(dec.grade).toBe('7');
        expect(dec.gameId).toBe(gameId);
        expect(dec.chapterIds).toEqual(chapterIds);
        expect(dec.guest).toBe(true);
      }
    }
    expect(seen.size).toBe(grade7Games.length * chapterCombos.length);

    // Bit chương không tồn tại ở lớp 7 (bit >= 2) bị từ chối ở decodeRoomScope
    const invalidScope = 7 | (0 << 3) | (0b100 << 8);
    expect(decodeRoomScope(invalidScope).valid).toBe(false);
    // Mã 6 ký tự thô cũ cũng bị từ chối
    expect(decodeRoomCode(encodeRawPayload17(invalidScope | (1 << 16))).valid).toBe(false);
  });

  it('1.5 Lớp 8 tạo và giải mã đúng mã phòng cho hai trò mới react_check (#19) và classify (#20)', () => {
    const combos = [[], ['k8_c1'], ['k8_c2'], ['k8_c1', 'k8_c2']];
    for (const gameId of ['react_check', 'classify', 'thermo_kinetics', 'valence', 'bingo']) {
      for (const chapterIds of combos) {
        const code = encodeRoomCode({ grade: '8', chapterIds, gameId });
        expect(code).toHaveLength(8);
        const dec = decodeRoomCode(code);
        expect(dec.valid).toBe(true);
        expect(dec.grade).toBe('8');
        expect(dec.gameId).toBe(gameId);
        expect(dec.chapterIds).toEqual(chapterIds);
        expect(dec.guest).toBe(true);
      }
    }
  });

  it('1.6 Lớp 9 hỗ trợ Chương X (k9_c10) và trò mới reaction_chain (#21) mà không làm đổi mã cũ', () => {
    expect(ROOM_CHAPTER_BIT_SLOTS[9]).toEqual(['k9_c6', 'k9_c7', 'k9_c8', 'k9_c9', 'k9_c10']);

    // Mã chỉ có k9_c10
    const c10Code = encodeRoomCode({ grade: '9', chapterIds: ['k9_c10'], gameId: 'home', guest: true });
    const c10Dec = decodeRoomCode(c10Code);
    expect(c10Dec.valid).toBe(true);
    expect(c10Dec.grade).toBe('9');
    expect(c10Dec.chapterIds).toEqual(['k9_c10']);
    expect(c10Dec.gameId).toBe('home');

    // Mã trò mới reaction_chain
    const rcCode = encodeRoomCode({ grade: '9', chapterIds: ['k9_c6', 'k9_c8'], gameId: 'reaction_chain', guest: true });
    const rcDec = decodeRoomCode(rcCode);
    expect(rcDec.valid).toBe(true);
    expect(rcDec.grade).toBe('9');
    expect(rcDec.chapterIds).toEqual(['k9_c6', 'k9_c8']);
    expect(rcDec.gameId).toBe('reaction_chain');
  });
});
