import React, { useMemo, useState } from 'react';
import { AlertTriangle, Box, CheckCircle2, ChevronDown, Volume2, XCircle } from '../Icons';
import { speakEnglish } from '../shared/StructureView';
import { playSound } from '../../utils/helpers';
import { CHEM_3D_BY_ID } from '../../data/chem3dCatalog';
import { useTeacherSessionInfo } from '../../utils/worksheetContext';
import danhPhapData from '../../data/danhPhap/danhPhap.json';
import {
  ANION,
  CATION,
  KIEU_MACH,
  chuCT,
  chuTen,
  dungMach,
  ghepTen,
  hinhCauTao,
  veCT,
  veChu,
  veMau,
  veTen,
} from '../../data/danhPhap/danhPhap';

export const DANH_PHAP_DATA = danhPhapData;

export const DANH_PHAP_BY_ID = Object.fromEntries(
  (danhPhapData.chat || []).map((c) => [c.id, c]),
);

export const DANH_PHAP_MO_RONG_SET = new Set(danhPhapData.moRong || []);

// Ánh xạ chính xác các chất có sẵn mô hình 3D trong chem3dCatalog.js
export const DANH_PHAP_3D_MODEL_MAP = {
  nom_7_cmp_06: 'mol_co2',
  nom_7_cmp_09: 'mol_hcl',
  nom_7_cmp_11: 'mol_nh3',
  nom_7_cmp_12: 'org_methane',
  nom_8_ox8: 'mol_co2',
  nom_8_ox5: 'mol_so2',
  nom_8_ac1: 'mol_hcl',
  nom_8_ac2: 'mol_h2so4',
  nom_8_ac4: 'mol_hno3',
  nom_8_bs1: 'mol_naoh',
  nom_8_sl1: 'mol_nacl_lattice',
  nom_8_sl7: 'mol_caco3',
  nom_9_1: 'org_methane',
  nom_9_2: 'org_ethane',
  nom_9_3: 'org_propane',
  nom_9_10: 'vdw_pentane',
  nom_9_5: 'org_ethene',
  nom_9_6: 'org_propene',
  nom_9_7: 'org_ethanol',
  nom_9_13: 'org_methanol',
  nom_9_8: 'org_acetic_acid',
  nom_9_14: 'org_formic_acid',
  nom_9_9: 'org_ethyl_acetate',
  nom_9_19: 'org_glucose',
  nom_9_20: 'org_saccharose',
  nom_9_21: 'poly_pe_pvc_nylon',
  nom_10_h10: 'mol_cl2',
  nom_10_h1: 'hbond_hf_chain',
  nom_10_h5: 'mol_hcl',
};

export function get3DModelForDanhPhapId(id) {
  const modelId = DANH_PHAP_3D_MODEL_MAP[id];
  if (!modelId) return null;
  return CHEM_3D_BY_ID[modelId] || null;
}

function renderBangCellHtml(val) {
  const s = String(val ?? '');
  if (s.startsWith('#')) return veCT(s.slice(1));
  if (s.startsWith('=')) return veTen(s.slice(1), false);
  return veChu(s);
}

/**
 * Thẻ chất dùng chung cho phần Học quy tắc (lớp 7–10) và phần kết quả sau khi Kiểm tra ở Luyện tập.
 */
export function DanhPhapChatCard({
  chat,
  onZoomSvg,
  soundEnabled = true,
  isMoRong = false,
  className = '',
}) {
  const teacherSession = useTeacherSessionInfo();
  const onOpenChem3D = teacherSession?.onOpenChem3D;
  if (!chat) return null;

  const model3d = get3DModelForDanhPhapId(chat.id);
  const spokenName = chuTen(chat.ten);
  const plainCt = chuCT(chat.ct);
  const longestNameWord = Math.max(0, ...spokenName.split(/\s+/).map((w) => w.length));
  const svgHtml = chat.hinh ? hinhCauTao(chat.hinh) : '';

  // Mục 6: Công thức dài (như polypropylene (–CH₂–CH(CH₃)–)ₙ) co vừa thẻ ở 360/390 px, >= 18 px, vẫn trên 1 dòng
  const ctSizeCls =
    plainCt.length >= 13
      ? '[&_.dp-ct]:!text-[18px] sm:[&_.dp-ct]:!text-[21px] [&_.dp-ct]:!whitespace-nowrap'
      : plainCt.length >= 9
        ? '[&_.dp-ct]:!text-[20px] sm:[&_.dp-ct]:!text-[24px] [&_.dp-ct]:!whitespace-nowrap'
        : '[&_.dp-ct]:!whitespace-nowrap';
  const tenSizeCls = longestNameWord >= 15 ? '[&_.dp-ten]:!text-[16px] sm:[&_.dp-ten]:!text-[20px]' : '';

  const openZoom = () => {
    if (!svgHtml || !onZoomSvg) return;
    onZoomSvg({
      svgHtml,
      formula: chuCT(chat.ct),
      name: spokenName,
      altName: chat.khac || null,
      breakdown: chat.giai,
      revealAnswer: true,
    });
  };

  return (
    <div
      className={`dp-the ${chat.hinh ? 'dp-hc' : ''} ${className}`.trim()}
      data-testid={`dp-chat-card-${chat.id}`}
    >
      {chat.hinh && (
        <div
          className="dp-khung cursor-zoom-in rounded-xl border border-slate-100 hover:border-[#C93C1B] transition px-2"
          onClick={openZoom}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openZoom();
            }
          }}
          title="Bấm vào hình để phóng to công thức cấu tạo"
          aria-label={`Phóng to công thức cấu tạo của ${spokenName}`}
        >
          <div
            className="w-full flex items-center justify-center"
            dangerouslySetInnerHTML={{ __html: svgHtml }}
          />
        </div>
      )}

      <div className="dp-dau flex-wrap">
        <div className={`min-w-0 max-w-full flex flex-wrap items-center gap-2 ${ctSizeCls}`}>
          <div className="max-w-full" dangerouslySetInnerHTML={{ __html: veCT(chat.ct) }} />
          {isMoRong && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[12px] font-bold bg-[#FFFBEB] text-[#92400E] border border-amber-200">
              Mở rộng
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {model3d && onOpenChem3D && (
            <button
              type="button"
              data-testid={`dp-3d-btn-${chat.id}`}
              onClick={() => onOpenChem3D(model3d)}
              className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#EFF6FF] hover:bg-[#1D4ED8] text-[#1D4ED8] hover:text-white border border-blue-200 text-[13px] font-bold inline-flex items-center gap-1 cursor-pointer transition"
              title={`Xem mô hình 3D: ${model3d.title}`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>Xem 3D</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              speakEnglish(spokenName);
              playSound('click', soundEnabled);
            }}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-50 hover:bg-[#1B263B] hover:text-white text-[#1B263B] border border-slate-200 inline-flex items-center justify-center cursor-pointer transition"
            title={`Nghe phát âm: ${spokenName}`}
            aria-label={`Nghe phát âm tiếng Anh: ${spokenName}`}
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className={tenSizeCls} dangerouslySetInnerHTML={{ __html: veTen(chat.ten) }} />

      {chat.giai && (
        <p className="dp-chu" dangerouslySetInnerHTML={{ __html: veChu(chat.giai) }} />
      )}

      {chat.khac && (
        <div className="dp-khac">
          Tên thay thế: <span lang="en" className="font-semibold text-[#1B263B]">{chat.khac}</span>
        </div>
      )}
    </div>
  );
}

/**
 * Bảng tra cứu từ danhPhap.json.bang
 */
function DanhPhapTable({ bangKey, soundEnabled = true }) {
  const bang = danhPhapData.bang?.[bangKey];
  if (!bang) return null;

  if (Array.isArray(bang.nhom)) {
    return (
      <div className="space-y-4" data-testid={`dp-bang-${bangKey}`}>
        {bang.nhom.map(([groupTitle, entries], idx) => (
          <div key={idx} className="space-y-2">
            <div className="text-[14px] font-bold text-[#1B263B]">{groupTitle}</div>
            <div className="dp-nt">
              {entries.map(([sym, name, latin]) => (
                <div
                  key={sym}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    speakEnglish(name);
                    playSound('click', soundEnabled);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      speakEnglish(name);
                    }
                  }}
                  title={`Bấm nghe phát âm: ${name}`}
                  className="bg-white hover:border-[#1B263B] cursor-pointer transition"
                >
                  <b className="text-[#1B263B]">{sym}</b>
                  <span lang="en" className="text-[#3C4A60] font-semibold">{name}</span>
                  {latin && <small>{latin}</small>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (Array.isArray(bang.o)) {
    return (
      <div className="dp-nt dp-so" data-testid={`dp-bang-${bangKey}`}>
        {bang.o.map(([label, val], idx) => (
          <div key={idx} className="bg-white">
            <span>{label}</span>
            <span
              className="font-bold text-[16px] mt-0.5"
              dangerouslySetInnerHTML={{ __html: renderBangCellHtml(val) }}
            />
          </div>
        ))}
      </div>
    );
  }

  if (Array.isArray(bang.cot) && Array.isArray(bang.dong)) {
    return (
      <div className="dp-cuon bg-white rounded-xl border border-slate-200 px-2 py-1" data-testid={`dp-bang-${bangKey}`}>
        <table className="dp-bang">
          <thead>
            <tr>
              {bang.cot.map((col, i) => (
                <th key={i}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bang.dong.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className="dp-chu"
                    dangerouslySetInnerHTML={{ __html: renderBangCellHtml(cell) }}
                  />
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return null;
}

/**
 * Mục 6: Tự ghép công thức và tên (cuối phần lớp 8 và lớp 10)
 */
export function TuGhepCongThucPanel({ soundEnabled = true }) {
  const clIdx = useMemo(() => Math.max(0, ANION.findIndex((a) => a[0] === 'Cl')), []);
  const [cationIdx, setCationIdx] = useState(0); // Na
  const [anionIdx, setAnionIdx] = useState(clIdx); // Cl

  const curCation = CATION[cationIdx] || CATION[0];
  const curAnion = ANION[anionIdx] || ANION[clIdx];
  const result = useMemo(
    () => ghepTen(curCation, curAnion) || ghepTen(curCation, ANION[clIdx]),
    [curCation, curAnion, clIdx],
  );

  const handleSelectCation = (idx) => {
    const nextK = CATION[idx];
    setCationIdx(idx);
    if (ghepTen(nextK, ANION[anionIdx]) === null) {
      setAnionIdx(clIdx);
    }
    playSound('click', soundEnabled);
  };

  const handleSelectAnion = (idx) => {
    if (ghepTen(curCation, ANION[idx]) === null) return;
    setAnionIdx(idx);
    playSound('click', soundEnabled);
  };

  const spokenName = result ? chuTen(result.ten) : '';

  return (
    <section
      data-testid="dp-tu-ghep-panel"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs"
    >
      <div>
        <h4 className="text-[17px] font-extrabold text-[#1B263B]">Tự ghép công thức và tên</h4>
        <p className="text-[14px] text-[#475569] mt-0.5 max-w-[75ch]">
          Chọn một phần đầu và một phần đứng sau để xem công thức, tên tách mảnh và từng bước gọi tên.
        </p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <div className="text-[13px] font-bold text-[#475569]">1. Chọn phần đầu (kim loại, nhóm NH₄ hoặc H cho acid)</div>
          <div className="flex flex-wrap gap-1.5">
            {CATION.map((k, i) => {
              const isSel = i === cationIdx;
              const labelHtml = k[0] === 'H'
                ? 'H (acid)'
                : k[3]
                  ? `${k[0]}(${k[3]})`
                  : veChu(k[0]);
              return (
                <button
                  key={`${k[0]}_${k[2]}_${i}`}
                  type="button"
                  data-testid={`dp-cation-${k[0]}${k[3] ? `_${k[3]}` : ''}`}
                  onClick={() => handleSelectCation(i)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-[14px] font-bold border transition cursor-pointer ${
                    isSel
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#1B263B] border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <span className="dp-chu" dangerouslySetInnerHTML={{ __html: labelHtml }} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[13px] font-bold text-[#475569]">2. Chọn phần đứng sau (oxide, hydroxide, gốc acid)</div>
          <div className="flex flex-wrap gap-1.5">
            {ANION.map((a, i) => {
              const possible = ghepTen(curCation, a) !== null;
              const isSel = i === anionIdx && possible;
              return (
                <button
                  key={a[0]}
                  type="button"
                  disabled={!possible}
                  data-testid={`dp-anion-${a[0]}`}
                  onClick={() => handleSelectAnion(i)}
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-[14px] font-bold border transition ${
                    !possible
                      ? 'bg-slate-50 text-slate-400 border-slate-200 opacity-50 cursor-not-allowed'
                      : isSel
                        ? 'bg-[#1B263B] text-white border-[#1B263B] cursor-pointer'
                        : 'bg-slate-50 text-[#1B263B] border-slate-300 hover:bg-slate-100 cursor-pointer'
                  }`}
                >
                  <span className="dp-chu" dangerouslySetInnerHTML={{ __html: veChu(a[0]) }} />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {result && (
        <div
          data-testid="dp-tu-ghep-result"
          className="bg-[#F4F6F9] border border-slate-200 rounded-xl p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-[28px] leading-tight" dangerouslySetInnerHTML={{ __html: veCT(result.ct) }} />
            <button
              type="button"
              onClick={() => {
                speakEnglish(spokenName);
                playSound('click', soundEnabled);
              }}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#1B263B] hover:text-white text-[#1B263B] border border-slate-300 text-[14px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
              aria-label={`Nghe phát âm: ${spokenName}`}
            >
              <Volume2 className="w-4 h-4" /> Nghe phát âm
            </button>
          </div>

          <div className="text-[20px]" dangerouslySetInnerHTML={{ __html: veTen(result.ten) }} />

          <ul className="list-disc pl-5 space-y-1 text-[15px] text-[#3C4A60] leading-relaxed max-w-[75ch]">
            {result.buoc.map((step, i) => (
              <li key={i} className="dp-chu" dangerouslySetInnerHTML={{ __html: veChu(step) }} />
            ))}
          </ul>

          {result.khongBen && (
            <div
              data-testid="dp-tu-ghep-khong-ben"
              className="rounded-xl bg-[#FFFBEB] border border-amber-200 px-3.5 py-2.5 text-[14px] font-semibold text-[#92400E] flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Tên này đúng quy tắc, nhưng chất này không bền hoặc không gặp trong chương trình.</span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * Mục 7: Tự dựng mạch carbon (cuối phần lớp 9)
 */
export function TuDungMachCarbonPanel({ onZoomSvg, soundEnabled = true }) {
  const [kieu, setKieu] = useState('alkane');
  const [soC, setSoC] = useState(3); // Propane mặc định đẹp & rõ mạch

  const curMeta = KIEU_MACH.find((m) => m[0] === kieu) || KIEU_MACH[0];
  const minC = curMeta[2];
  const maxC = curMeta[3];
  const clampedC = Math.max(minC, Math.min(maxC, soC));
  const result = useMemo(() => dungMach(kieu, clampedC), [kieu, clampedC]);
  const svgHtml = useMemo(() => hinhCauTao(result.hinh), [result.hinh]);
  const spokenName = chuTen(result.ten);

  const handleSelectKieu = (nextKieu) => {
    const meta = KIEU_MACH.find((m) => m[0] === nextKieu) || KIEU_MACH[0];
    setKieu(nextKieu);
    setSoC((prev) => Math.max(meta[2], Math.min(meta[3], prev)));
    playSound('click', soundEnabled);
  };

  return (
    <section
      data-testid="dp-tu-dung-mach-panel"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs"
    >
      <div>
        <h4 className="text-[17px] font-extrabold text-[#1B263B]">Tự dựng mạch carbon</h4>
        <p className="text-[14px] text-[#475569] mt-0.5 max-w-[75ch]">
          Chọn loại hợp chất và số nguyên tử C để quan sát công thức cấu tạo và cách gọi tên thay đổi theo mạch.
        </p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <div className="text-[13px] font-bold text-[#475569]">1. Loại hợp chất</div>
          <div className="flex flex-wrap gap-1.5">
            {KIEU_MACH.map(([id, label]) => {
              const isSel = id === kieu;
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`dp-mach-kieu-${id}`}
                  onClick={() => handleSelectKieu(id)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-[14px] font-bold border transition cursor-pointer ${
                    isSel
                      ? 'bg-[#1B263B] text-white border-[#1B263B]'
                      : 'bg-slate-50 text-[#1B263B] border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[13px] font-bold text-[#475569]">2. Số nguyên tử C</div>
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 3, 4, 5].map((n) => {
              const allowed = n >= minC && n <= maxC;
              const isSel = n === clampedC;
              return (
                <button
                  key={n}
                  type="button"
                  disabled={!allowed}
                  data-testid={`dp-mach-c-${n}`}
                  onClick={() => {
                    setSoC(n);
                    playSound('click', soundEnabled);
                  }}
                  className={`min-h-[40px] min-w-[54px] px-3 py-1.5 rounded-xl text-[14px] font-bold border transition ${
                    !allowed
                      ? 'bg-slate-50 text-slate-400 border-slate-200 opacity-50 cursor-not-allowed'
                      : isSel
                        ? 'bg-[#1B263B] text-white border-[#1B263B] cursor-pointer'
                        : 'bg-slate-50 text-[#1B263B] border-slate-300 hover:bg-slate-100 cursor-pointer'
                  }`}
                >
                  {n} C
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        data-testid="dp-tu-dung-mach-result"
        className="bg-[#F4F6F9] border border-slate-200 rounded-xl p-4 space-y-3"
      >
        <div
          className="dp-khung bg-white rounded-xl border border-slate-200 px-2 cursor-zoom-in hover:border-[#C93C1B] transition"
          onClick={() =>
            onZoomSvg?.({
              svgHtml,
              formula: chuCT(result.ct),
              name: spokenName,
              breakdown: `${curMeta[1]} · ${clampedC} nguyên tử C`,
              revealAnswer: true,
            })
          }
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onZoomSvg?.({
                svgHtml,
                formula: chuCT(result.ct),
                name: spokenName,
                breakdown: `${curMeta[1]} · ${clampedC} nguyên tử C`,
                revealAnswer: true,
              });
            }
          }}
          title="Bấm để phóng to công thức cấu tạo"
        >
          <div
            className="w-full flex items-center justify-center"
            dangerouslySetInnerHTML={{ __html: svgHtml }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[22px]" dangerouslySetInnerHTML={{ __html: veCT(result.ct) }} />
          <button
            type="button"
            onClick={() => {
              speakEnglish(spokenName);
              playSound('click', soundEnabled);
            }}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white hover:bg-[#1B263B] hover:text-white text-[#1B263B] border border-slate-300 text-[14px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
            aria-label={`Nghe phát âm: ${spokenName}`}
          >
            <Volume2 className="w-4 h-4" /> Nghe phát âm
          </button>
        </div>

        <div className="text-[20px]" dangerouslySetInnerHTML={{ __html: veTen(result.ten) }} />
      </div>
    </section>
  );
}

/**
 * Mục 3: Một mục kiến thức trong phần Học quy tắc (tên mục → mẫu → giải thích → bảng → lưới thẻ tối đa 6 + Xem thêm)
 */
function DanhPhapMucBlock({ muc, onZoomSvg, soundEnabled = true }) {
  const [expanded, setExpanded] = useState(false);
  const allChats = useMemo(
    () => (muc.chat || []).map((id) => DANH_PHAP_BY_ID[id]).filter(Boolean),
    [muc.chat],
  );
  const hasMore = allChats.length > 6;
  const visibleChats = expanded || !hasMore ? allChats : allChats.slice(0, 6);
  const hiddenCount = allChats.length - 6;

  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-2xs">
      <h4 className="text-[17px] font-extrabold text-[#1B263B]">{muc.ten}</h4>

      {muc.mau && (
        <div dangerouslySetInnerHTML={{ __html: veMau(muc.mau) }} />
      )}

      {muc.y && (
        <p
          className="dp-chu text-[16px] text-[#3C4A60] leading-relaxed max-w-[75ch]"
          dangerouslySetInnerHTML={{ __html: veChu(muc.y) }}
        />
      )}

      {muc.bang && <DanhPhapTable bangKey={muc.bang} soundEnabled={soundEnabled} />}

      {visibleChats.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="dp-luoi">
            {visibleChats.map((chat) => (
              <DanhPhapChatCard
                key={chat.id}
                chat={chat}
                onZoomSvg={onZoomSvg}
                soundEnabled={soundEnabled}
                isMoRong={DANH_PHAP_MO_RONG_SET.has(chat.id)}
              />
            ))}
          </div>

          {hasMore && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setExpanded((v) => !v);
                  playSound('click', soundEnabled);
                }}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-[#1B263B] border border-slate-300 text-[14px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition"
              >
                <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                {expanded ? 'Thu gọn bớt' : `Xem thêm ${hiddenCount} chất`}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/**
 * Mục 8: Dễ nhầm (cùng kiểu với Bẫy hay gặp trong Kho kiến thức)
 */
function DeNhamSection({ bay = [] }) {
  if (!bay.length) return null;
  return (
    <section className="space-y-2.5" data-testid="dp-de-nham-section">
      <h4 className="text-[16px] font-extrabold text-[#92400E] flex items-center gap-1.5">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>Dễ nhầm</span>
      </h4>
      <div className="space-y-2">
        {bay.map(([sai, dung], i) => (
          <div key={i} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="px-3.5 py-2.5 bg-[#FEF2F2] text-[#B91C1C] flex items-start gap-2 text-[15px] leading-relaxed">
              <XCircle className="w-4 h-4 shrink-0 mt-1" />
              <span className="dp-chu break-words max-w-[75ch]">
                <strong>Sai:</strong>{' '}
                <span dangerouslySetInnerHTML={{ __html: veChu(sai) }} />
              </span>
            </div>
            <div className="px-3.5 py-2.5 bg-[#ECFDF5] text-[#047857] flex items-start gap-2 text-[15px] leading-relaxed border-t border-slate-100">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-1" />
              <span className="dp-chu break-words max-w-[75ch]">
                <strong>Đúng:</strong>{' '}
                <span dangerouslySetInnerHTML={{ __html: veChu(dung) }} />
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * Toàn bộ nội dung tab "1. Học quy tắc đặt tên" cho lớp 7, 8, 9, 10 (từ danhPhap.json).
 */
export default function DanhPhapLearnContent({
  grade,
  onZoomSvg,
  soundEnabled = true,
}) {
  const phan = useMemo(
    () => (danhPhapData.phan || []).find((p) => p.lop === Number(grade)),
    [grade],
  );
  if (!phan) return null;

  return (
    <div
      key={phan.lop}
      data-testid={`dp-learn-grade-${phan.lop}`}
      className="bg-[#F4F6F9] border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-5"
    >
      <div>
        <h3 className="text-[18px] sm:text-[20px] font-black text-[#1B263B]">{phan.ten}</h3>
        <p className="text-[14px] text-[#475569] mt-1 max-w-[75ch]">
          Phần công thức và phần tên cùng màu tương ứng với nhau. Bấm biểu tượng loa để nghe phát âm tiếng Anh.
        </p>
      </div>

      <div className="space-y-4">
        {phan.muc.map((muc, idx) => (
          <DanhPhapMucBlock
            key={`${phan.lop}_${idx}`}
            muc={muc}
            onZoomSvg={onZoomSvg}
            soundEnabled={soundEnabled}
          />
        ))}
      </div>

      {(phan.lop === 8 || phan.lop === 10) && (
        <TuGhepCongThucPanel soundEnabled={soundEnabled} />
      )}

      {phan.lop === 9 && (
        <TuDungMachCarbonPanel onZoomSvg={onZoomSvg} soundEnabled={soundEnabled} />
      )}

      <DeNhamSection bay={phan.bay} />
    </div>
  );
}
