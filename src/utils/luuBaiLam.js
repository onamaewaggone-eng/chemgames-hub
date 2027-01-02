// ==================== LƯU BÀI LÀM TỪNG CÂU THEO PHÒNG VÀ TRÒ TRONG SESSIONSTORAGE (PHẦN 2) ====================
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTeacherSessionInfo } from './worksheetContext';

export const BAILAM_STORAGE_PREFIX = 'chemgames_bailam_v1::';

function getSessionStore(storage) {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function getBaiLamKey(roomCode = '', gameId = '') {
  const roomPart = String(roomCode || 'local').trim().toUpperCase() || 'local';
  const gamePart = String(gameId || 'game').trim();
  return `${BAILAM_STORAGE_PREFIX}${roomPart}::${gamePart}`;
}

export function loadBaiLam(roomCode = '', gameId = '', storage = null) {
  const store = getSessionStore(storage);
  if (!store || !gameId) return { byId: {}, lastIndex: 0, lastQuestionId: '' };
  try {
    const raw = store.getItem(getBaiLamKey(roomCode, gameId));
    if (!raw) return { byId: {}, lastIndex: 0, lastQuestionId: '' };
    const parsed = JSON.parse(raw);
    return {
      byId: parsed && typeof parsed.byId === 'object' && parsed.byId ? parsed.byId : {},
      lastIndex: Number.isInteger(parsed?.lastIndex) && parsed.lastIndex >= 0 ? parsed.lastIndex : 0,
      lastQuestionId: typeof parsed?.lastQuestionId === 'string' ? parsed.lastQuestionId : '',
    };
  } catch {
    return { byId: {}, lastIndex: 0, lastQuestionId: '' };
  }
}

export function saveBaiLam(roomCode = '', gameId = '', data = {}, storage = null) {
  const store = getSessionStore(storage);
  if (!store || !gameId) return;
  try {
    store.setItem(
      getBaiLamKey(roomCode, gameId),
      JSON.stringify({
        byId: data.byId || {},
        lastIndex: Number.isInteger(data.lastIndex) ? data.lastIndex : 0,
        lastQuestionId: String(data.lastQuestionId || ''),
      }),
    );
  } catch {
    /* ignore storage quota errors */
  }
}

export function saveQuestionState(roomCode = '', gameId = '', questionId = '', stateObj = {}, storage = null) {
  if (!questionId) return null;
  const current = loadBaiLam(roomCode, gameId, storage);
  const nextById = {
    ...current.byId,
    [String(questionId)]: {
      ...(current.byId[String(questionId)] || {}),
      ...stateObj,
    },
  };
  const next = { ...current, byId: nextById };
  saveBaiLam(roomCode, gameId, next, storage);
  return next;
}

export function clearQuestionState(roomCode = '', gameId = '', questionId = '', storage = null) {
  if (!questionId) return null;
  const current = loadBaiLam(roomCode, gameId, storage);
  const nextById = { ...current.byId };
  delete nextById[String(questionId)];
  const next = { ...current, byId: nextById };
  saveBaiLam(roomCode, gameId, next, storage);
  return next;
}

/**
 * Xóa toàn bộ bài làm đã lưu trong sessionStorage (khi đổi phòng hoặc thoát phòng).
 */
export function clearAllBaiLam(storage = null) {
  const store = getSessionStore(storage);
  if (!store) return;
  try {
    const keysToRemove = [];
    for (let i = 0; i < store.length; i += 1) {
      const k = store.key(i);
      if (k && k.startsWith(BAILAM_STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => store.removeItem(k));
  } catch {
    /* ignore */
  }
}

/**
 * Hook quản lý lưu và khôi phục bài làm từng câu theo (roomCode, gameId) trong sessionStorage.
 */
export function useLuuBaiLam(gameId, items = [], options = {}) {
  const teacherSession = useTeacherSessionInfo();
  const roomCode = options.roomCode !== undefined ? options.roomCode : (teacherSession?.roomCode || '');
  const scopeKey = getBaiLamKey(roomCode, gameId);

  const [storeState, setStoreState] = useState(() => loadBaiLam(roomCode, gameId));

  useEffect(() => {
    setStoreState(loadBaiLam(roomCode, gameId));
  }, [scopeKey, roomCode, gameId]);

  const recordState = useCallback(
    (questionId, patch) => {
      if (!questionId) return;
      const key = String(questionId);
      setStoreState((prev) => {
        const nextById = {
          ...prev.byId,
          [key]: {
            ...(prev.byId[key] || {}),
            ...patch,
          },
        };
        const next = { ...prev, byId: nextById };
        saveBaiLam(roomCode, gameId, next);
        return next;
      });
    },
    [roomCode, gameId],
  );

  const clearState = useCallback(
    (questionId) => {
      if (!questionId) return;
      const key = String(questionId);
      setStoreState((prev) => {
        if (!Object.prototype.hasOwnProperty.call(prev.byId, key)) return prev;
        const nextById = { ...prev.byId };
        delete nextById[key];
        const next = { ...prev, byId: nextById };
        saveBaiLam(roomCode, gameId, next);
        return next;
      });
    },
    [roomCode, gameId],
  );

  const setLastPosition = useCallback(
    (questionId, index) => {
      setStoreState((prev) => {
        const nextId = String(questionId || '');
        const nextIdx = Number.isInteger(index) && index >= 0 ? index : 0;
        if (prev.lastQuestionId === nextId && prev.lastIndex === nextIdx) return prev;
        const next = { ...prev, lastQuestionId: nextId, lastIndex: nextIdx };
        saveBaiLam(roomCode, gameId, next);
        return next;
      });
    },
    [roomCode, gameId],
  );

  const getSaved = useCallback(
    (questionId) => {
      if (!questionId) return null;
      return storeState.byId[String(questionId)] || null;
    },
    [storeState.byId],
  );

  const statuses = useMemo(
    () =>
      (Array.isArray(items) ? items : []).map((it) => {
        const entry = it?.id ? storeState.byId[String(it.id)] : null;
        return entry?.result === 'dung' || entry?.result === 'sai' ? entry.result : null;
      }),
    [items, storeState.byId],
  );

  const savedInitialIndex = useMemo(() => {
    const list = Array.isArray(items) ? items : [];
    if (list.length === 0) return 0;
    if (storeState.lastQuestionId) {
      const found = list.findIndex((it) => String(it?.id || '') === storeState.lastQuestionId);
      if (found >= 0) return found;
    }
    if (storeState.lastIndex >= 0 && storeState.lastIndex < list.length) {
      return storeState.lastIndex;
    }
    return 0;
  }, [items, storeState.lastQuestionId, storeState.lastIndex]);

  return {
    roomCode,
    savedById: storeState.byId,
    statuses,
    savedInitialIndex,
    getSaved,
    recordState,
    clearState,
    setLastPosition,
  };
}
