import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { taoPhamVi } from './phamVi';

const WorksheetContext = createContext({
  activeItems: null,
  reportActiveItems: () => {},
  activeQuestionId: null,
  reportActiveQuestionId: () => {},
});

export const TeacherSessionContext = createContext(null);

/**
 * Lưu danh sách câu hỏi đang được lọc thực tế và ID câu hỏi đang hiển thị trong trò chơi
 * để Xuất phiếu bài tập & Bút vẽ ChemAnnotateOverlay neo đúng questionId.
 */
export function WorksheetProvider({ children }) {
  const [activeItems, setActiveItems] = useState(null);
  const [activeQuestionId, setActiveQuestionId] = useState(null);

  const reportActiveItems = useCallback((nextItems) => {
    setActiveItems((prev) => {
      if (prev === nextItems) return prev;
      if (Array.isArray(prev) && Array.isArray(nextItems) && prev.length === nextItems.length) {
        let same = true;
        for (let i = 0; i < prev.length; i += 1) {
          if (prev[i]?.id !== nextItems[i]?.id) {
            same = false;
            break;
          }
        }
        if (same) return prev;
      }
      return Array.isArray(nextItems) ? nextItems : null;
    });
  }, []);

  const reportActiveQuestionId = useCallback((nextId) => {
    setActiveQuestionId((prev) => {
      const normalized = nextId ? String(nextId) : null;
      return prev === normalized ? prev : normalized;
    });
  }, []);

  return (
    <WorksheetContext.Provider
      value={{ activeItems, reportActiveItems, activeQuestionId, reportActiveQuestionId }}
    >
      {children}
    </WorksheetContext.Provider>
  );
}

export function useReportWorksheetItems(items) {
  const { reportActiveItems } = useContext(WorksheetContext);
  const sig = Array.isArray(items) ? items.map((it) => it?.id || '').join('|') : '';

  useEffect(() => {
    if (items === undefined) return;
    reportActiveItems(Array.isArray(items) ? items : null);
  }, [sig, reportActiveItems]);

  useEffect(() => {
    if (items === undefined) return undefined;
    return () => reportActiveItems(null);
  }, [reportActiveItems, items === undefined]);
}

export function useReportActiveQuestionId(questionId) {
  const { reportActiveQuestionId } = useContext(WorksheetContext);

  useEffect(() => {
    reportActiveQuestionId(questionId || null);
  }, [questionId, reportActiveQuestionId]);

  useEffect(() => () => reportActiveQuestionId(null), [reportActiveQuestionId]);
}

export function useActiveWorksheetItems() {
  return useContext(WorksheetContext).activeItems;
}

export function useActiveQuestionId() {
  return useContext(WorksheetContext).activeQuestionId;
}

export function useTeacherSessionInfo() {
  return useContext(TeacherSessionContext);
}

export function useIsStudentView() {
  const ctx = useContext(TeacherSessionContext);
  return Boolean(ctx?.isStudentView);
}

const DEFAULT_OPEN_PHAM_VI = taoPhamVi({ isTeacher: true });

export function usePhamVi() {
  const ctx = useContext(TeacherSessionContext);
  return ctx?.phamVi || DEFAULT_OPEN_PHAM_VI;
}
