import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const WorksheetContext = createContext({
  activeItems: null,
  reportActiveItems: () => {},
});

export const TeacherSessionContext = createContext(null);

/**
 * Lưu danh sách câu hỏi đang được lọc thực tế trong trò chơi đang mở
 * để Xuất phiếu bài tập / In PDF luôn bám sát bộ lọc hiện tại của giáo viên.
 */
export function WorksheetProvider({ children }) {
  const [activeItems, setActiveItems] = useState(null);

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

  return (
    <WorksheetContext.Provider value={{ activeItems, reportActiveItems }}>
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

export function useActiveWorksheetItems() {
  return useContext(WorksheetContext).activeItems;
}

export function useTeacherSessionInfo() {
  return useContext(TeacherSessionContext);
}
