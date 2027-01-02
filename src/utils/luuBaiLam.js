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
  if (!store || !gameId) return { byId: {}, attemptMeta: {}, lastIndex: 0, lastQuestionId: '' };
  try {
    const raw = store.getItem(getBaiLamKey(roomCode, gameId));
    if (!raw) return { byId: {}, attemptMeta: {}, lastIndex: 0, lastQuestionId: '' };
    const parsed = JSON.parse(raw);
    return {
      byId: parsed && typeof parsed.byId === 'object' && parsed.byId ? parsed.byId : {},
      attemptMeta: parsed && typeof parsed.attemptMeta === 'object' && parsed.attemptMeta ? parsed.attemptMeta : {},
      lastIndex: Number.isInteger(parsed?.lastIndex) && parsed.lastIndex >= 0 ? parsed.lastIndex : 0,
      lastQuestionId: typeof parsed?.lastQuestionId === 'string' ? parsed.lastQuestionId : '',
    };
  } catch {
    return { byId: {}, attemptMeta: {}, lastIndex: 0, lastQuestionId: '' };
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
        attemptMeta: data.attemptMeta || {},
        lastIndex: Number.isInteger(data.lastIndex) ? data.lastIndex : 0,
        lastQuestionId: String(data.lastQuestionId || ''),
      }),
    );
  } catch {
    /* ignore storage quota errors */
  }
}

/**
 * Ghi nhận kết quả một lần nộp để tách "Đúng ngay lần đầu" và "Đúng sau khi sửa".
 * - Tải lại trang hay bấm "Làm lại câu này" (clearQuestionState) KHÔNG xóa attemptMeta.
 * - Nộp lại y nguyên câu trả lời vừa sai (trùng answerSignature) thì không tăng số lần sai.
 */
export function recordAttemptMeta(roomCode = '', gameId = '', questionId = '', { ok = false, answerSignature = '' } = {}, storage = null) {
  if (!questionId) return null;
  const current = loadBaiLam(roomCode, gameId, storage);
  const key = String(questionId);
  const prev = current.attemptMeta?.[key] || { wrongCount: 0, lastWrongSig: '', firstTryCorrect: null, everCorrect: false };
  const sig = String(answerSignature ?? '').trim();

  let wrongCount = Number(prev.wrongCount) || 0;
  let lastWrongSig = prev.lastWrongSig || '';
  let firstTryCorrect = prev.firstTryCorrect;
  let everCorrect = Boolean(prev.everCorrect);

  if (ok) {
    if (firstTryCorrect === null) {
      firstTryCorrect = wrongCount === 0;
    }
    everCorrect = true;
    lastWrongSig = '';
  } else {
    const isSameWrong = Boolean(sig && lastWrongSig && sig === lastWrongSig);
    if (!isSameWrong) {
      wrongCount += 1;
      if (sig) lastWrongSig = sig;
    }
    if (firstTryCorrect === null) {
      firstTryCorrect = false;
    }
  }

  const nextMeta = { wrongCount, lastWrongSig, firstTryCorrect, everCorrect };
  const next = {
    ...current,
    attemptMeta: {
      ...(current.attemptMeta || {}),
      [key]: nextMeta,
    },
  };
  saveBaiLam(roomCode, gameId, next, storage);
  return nextMeta;
}

export function getAttemptMeta(roomCode = '', gameId = '', questionId = '', storage = null) {
  if (!questionId) return { wrongCount: 0, lastWrongSig: '', firstTryCorrect: null, everCorrect: false };
  const current = loadBaiLam(roomCode, gameId, storage);
  return current.attemptMeta?.[String(questionId)] || { wrongCount: 0, lastWrongSig: '', firstTryCorrect: null, everCorrect: false };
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

  const recordAttempt = useCallback(
    (questionId, { ok = false, answerSignature = '' } = {}) => {
      if (!questionId) return null;
      const meta = recordAttemptMeta(roomCode, gameId, questionId, { ok, answerSignature });
      setStoreState((prev) => ({
        ...prev,
        attemptMeta: {
          ...(prev.attemptMeta || {}),
          [String(questionId)]: meta,
        },
      }));
      return meta;
    },
    [roomCode, gameId],
  );

  return {
    roomCode,
    savedById: storeState.byId,
    attemptMetaById: storeState.attemptMeta || {},
    statuses,
    savedInitialIndex,
    getSaved,
    recordState,
    recordAttempt,
    clearState,
    setLastPosition,
  };
}
