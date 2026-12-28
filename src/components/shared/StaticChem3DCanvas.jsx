import React, { useEffect, useRef } from 'react';
import { getChem3DModelById } from '../../data/chem3dCatalog';
import {
  getInitialCameraForModel,
  renderChem3DScene,
  shouldDefaultShowAxes,
} from '../../utils/chem3dRenderer';
import { useTeacherSessionInfo } from '../../utils/worksheetContext';
import ChemText from './ChemText';

/**
 * Ảnh tĩnh 3D vẽ một lần bằng canvas (không chạy vòng lặp liên tục) cho các tab lý thuyết.
 * Bấm vào mở đúng mẫu đó trong Chem3DViewerModal để học sinh/giáo viên xoay tương tác.
 */
export default function StaticChem3DCanvas({
  modelId,
  caption = '',
  rotX,
  rotY,
  rotZ = 0,
  showAxes,
  heightClass = 'h-[150px]',
  onOpen3D,
  testId,
}) {
  const canvasRef = useRef(null);
  const teacherSession = useTeacherSessionInfo();
  const model = getChem3DModelById(modelId);

  const initCam = getInitialCameraForModel(model);
  const rx = Number.isFinite(rotX) ? rotX : initCam.rotX;
  const ry = Number.isFinite(rotY) ? rotY : initCam.rotY;
  const axesOn = typeof showAxes === 'boolean' ? showAxes : shouldDefaultShowAxes(model);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !model) return undefined;

    const drawOnce = () => {
      renderChem3DScene(cv, model, {
        rotX: rx,
        rotY: ry,
        rotZ,
        zoom: 1,
        showAxes: axesOn,
        sliderVal: 100,
        compact: true,
      });
    };

    drawOnce();

    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(drawOnce);
      ro.observe(cv);
      return () => ro.disconnect();
    }
    return undefined;
  }, [model, rx, ry, rotZ, axesOn]);

  if (!model) return null;

  const handleClick = () => {
    if (typeof onOpen3D === 'function') {
      onOpen3D(model);
      return;
    }
    teacherSession?.onOpenChem3D?.(model);
  };

  return (
    <button
      type="button"
      data-testid={testId || `static-3d-${modelId}`}
      onClick={handleClick}
      className="group w-full text-center flex flex-col items-center rounded-xl border border-slate-200 bg-white hover:border-[#1B263B] p-1.5 transition cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C93C1B]"
      title={`Bấm để mở và xoay 3D: ${model.title}`}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={caption || model.title}
        className={`w-full block rounded-lg ${heightClass}`}
      />
      {caption && (
        <span className="mt-1.5 text-[13px] font-bold text-[#1B263B] leading-snug group-hover:text-[#C93C1B] transition">
          <ChemText text={caption} />
        </span>
      )}
    </button>
  );
}
