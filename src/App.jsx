import React, { useState, useMemo, useCallback, useEffect, useRef, Suspense, lazy } from 'react';
import {
  Home, Volume2, VolumeX, Trophy, Flame, Menu, X, Sparkles,
  ArrowRight, Atom, Filter, GraduationCap, Copy, Check, LogOut, Clock, Send,
  Printer, ClipboardList, BookOpen, Table2, RotateCcw, PenTool, Zap, FlaskConical, Layers,
} from './components/Icons';
import {
  ALL_DATA,
  CURRICULUM_TREE,
  GAMES,
  GRADE_FILTERS,
  findLessonById,
  getChaptersByGrade,
  sortItemsByCurriculum,
  sortGamesByCurriculum,
  getGameCurriculumProgress,
  getGameDisplayShort,
} from './data';
import { playSound } from './utils/helpers';
import {
  resolveAccessState,
  unlockWithTeacherCode,
  unlockWithCredentials,
  unlockWithRoomCode,
  exitAccessSession,
  buildAccessResult,
  buildStudentShareUrl,
  SHARE_EXPIRY_OPTIONS,
  formatStudentZaloReport,
} from './utils/accessControl';
import {
  loadStudentProgress,
  saveStudentProgress,
  recordStudentAttempt,
  getWrongItemIds,
  computeChapterBadges,
  getChemRank,
  computeDailyQuests,
  computeTopicAnalytics,
} from './utils/studentProgress';
import {
  getComboMultiplier,
  calcSpeedrunQuestionPoints,
  encodeSpeedrunScoreCode,
} from './utils/speedrunScore';
import {
  createLiveRoomSession,
  readActiveRoomCode,
  persistActiveRoomCode,
  clearActiveRoomCode,
  formatLiveSyncStatusBadge,
} from './utils/liveRoomSync';
import { getChem3DModelById } from './data/chem3dCatalog';
import ErrorBoundary from './components/ErrorBoundary';
import AccessGate from './components/AccessGate';
import SessionRecapModal, { recordSessionMistake } from './components/SessionRecapModal';
import WorksheetPrintModal from './components/WorksheetPrintModal';
import UserGuideModal from './components/UserGuideModal';
import ProgressBackupModal from './components/ProgressBackupModal';
import { WorksheetProvider, TeacherSessionContext, useActiveWorksheetItems, useActiveQuestionId } from './utils/worksheetContext';

const PeriodicTableModal = lazy(() => import('./components/PeriodicTableModal'));
const ChemToolkitModal = lazy(() => import('./components/ChemToolkitModal'));
const Chem3DViewerModal = lazy(() => import('./components/Chem3DViewerModal'));
const ChemAnnotateOverlay = lazy(() => import('./components/ChemAnnotateOverlay'));

// Lazy load 16 trò chơi để giảm kích thước bundle khởi đầu
const LewisGame = lazy(() => import('./components/games/LewisGame'));
const BalanceGame = lazy(() => import('./components/games/BalanceGame'));
const IRGame = lazy(() => import('./components/games/IRGame'));
const IsomerGame = lazy(() => import('./components/games/IsomerGame'));
const NomenclatureGame = lazy(() => import('./components/games/NomenclatureGame'));
const HybridizationGame = lazy(() => import('./components/games/HybridizationGame'));
const BingoGame = lazy(() => import('./components/games/BingoGame'));
const DrillGame = lazy(() => import('./components/games/DrillGame'));
const OrbitalGame = lazy(() => import('./components/games/OrbitalGame'));
const LabGame = lazy(() => import('./components/games/LabGame'));
const ElectroEqGame = lazy(() => import('./components/games/ElectroEqGame'));
const MoleGame = lazy(() => import('./components/games/MoleGame/MoleGame'));
const MetalGame = lazy(() => import('./components/games/MetalGame/MetalGame'));
const PeriodicTrendGame = lazy(() => import('./components/games/PeriodicTrendGame/PeriodicTrendGame'));
const IntermolecularGame = lazy(() => import('./components/games/IntermolecularGame'));
const ThermoKineticsGame = lazy(() => import('./components/games/ThermoKineticsGame'));

function getInitialParam(key, fallback, allowed) {
  if (typeof window === 'undefined') return fallback;
  const val = new URLSearchParams(window.location.search).get(key);
  if (!val) return fallback;
  if (allowed && !allowed.includes(val)) return fallback;
  return val;
}

function GameLoadingFallback({ title }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center shadow-xs space-y-3 my-4">
      <div className="w-10 h-10 mx-auto rounded-full border-4 border-slate-200 border-t-[#E84A27] animate-spin" />
      <div className="text-sm font-extrabold text-[#1B263B]">
        Đang tải mô-đun {title || 'trò chơi'}...
      </div>
      <div className="text-xs text-slate-500">Vui lòng chờ trong giây lát</div>
    </div>
  );
}

/* ---------- APP SHELL & HUB DASHBOARD ---------- */
function AppShell({
  initialAccess = null,
  onAnnotateEmit: propOnAnnotateEmit = null,
  externalAnnotateStroke: propExternalAnnotateStroke = null,
}) {
  const liveWorksheetItems = useActiveWorksheetItems();
  const liveQuestionId = useActiveQuestionId();
  const annotateContentRef = useRef(null);
  // Quản lý phân quyền truy cập theo URL (Giáo viên / Mã lớp 6 ký tự / Link giao bài / Xem thử / Khóa)
  const [accessState, setAccessState] = useState(() => (
    initialAccess
      ? buildAccessResult({
          isTeacher: (initialAccess.role ?? (initialAccess.isGuestPreview ? 'guest' : 'teacher')) === 'teacher',
          isScopedStudent: Boolean(initialAccess.isScopedStudent),
          isGuestPreview: Boolean(initialAccess.isGuestPreview),
          isRoomStudent: Boolean(initialAccess.isRoomStudent),
          isLocked: Boolean(initialAccess.isLocked),
          isExpired: Boolean(initialAccess.isExpired),
          joinRequested: Boolean(initialAccess.joinRequested),
          allowedGame: initialAccess.allowedGame ?? null,
          allowedGrade: initialAccess.lockedGrade ? String(initialAccess.lockedGrade) : null,
          roomCode: initialAccess.roomCode ?? null,
          roomChapterIds: Array.isArray(initialAccess.roomChapterIds) ? initialAccess.roomChapterIds : [],
          expiresAt: initialAccess.expiresAt ?? null,
        })
      : resolveAccessState()
  ));

  // Cấu hình phân quyền khối lớp chuẩn bị sẵn cho Auth (mặc định mở tất cả các lớp 8–12)
  const [userAccess] = useState(() => ({
    role: initialAccess?.role ?? 'teacher',
    lockedGrade: initialAccess?.lockedGrade ?? null,
    allowedGrades: Array.isArray(initialAccess?.allowedGrades) && initialAccess.allowedGrades.length > 0
      ? initialAccess.allowedGrades.map(Number)
      : [8, 9, 10, 11, 12],
  }));

  const scopedGradeNum = accessState.isScopedStudent && accessState.allowedGrade
    ? Number(accessState.allowedGrade)
    : null;

  const lockedGradeNum = scopedGradeNum !== null
    ? scopedGradeNum
    : userAccess.lockedGrade !== null && userAccess.lockedGrade !== undefined
    ? Number(userAccess.lockedGrade)
    : null;

  const effectiveAllowedGrades = useMemo(
    () => (lockedGradeNum !== null ? [lockedGradeNum] : userAccess.allowedGrades),
    [lockedGradeNum, userAccess.allowedGrades]
  );

  const visibleGradeFilters = useMemo(() => {
    const allowedStrs = effectiveAllowedGrades.map(String);
    if (lockedGradeNum !== null) {
      return GRADE_FILTERS.filter(gf => gf.id === String(lockedGradeNum));
    }
    if (accessState.isScopedStudent && accessState.allowedGame) {
      const gameObj = GAMES.find(g => g.id === accessState.allowedGame);
      const gameGrades = (gameObj?.grades || effectiveAllowedGrades).map(String);
      return GRADE_FILTERS.filter(gf => (
        gf.id === 'all' ? gameGrades.length > 1 : (allowedStrs.includes(gf.id) && gameGrades.includes(gf.id))
      ));
    }
    return GRADE_FILTERS.filter(gf => (
      gf.id === 'all' ? effectiveAllowedGrades.length > 1 : allowedStrs.includes(gf.id)
    ));
  }, [lockedGradeNum, effectiveAllowedGrades, accessState.isScopedStudent, accessState.allowedGame]);

  const [activeGame, setActiveGame] = useState(() => {
    if ((accessState.isScopedStudent || accessState.isRoomStudent) && accessState.allowedGame) {
      return accessState.allowedGame;
    }
    return getInitialParam('game', 'home', ['home', ...GAMES.map(g => g.id)]);
  });

  const [gradeFilter, setGradeFilter] = useState(() => {
    if (lockedGradeNum !== null) return String(lockedGradeNum);
    if (accessState.isRoomStudent && accessState.allowedGrade) {
      return String(accessState.allowedGrade);
    }
    const allowedTokens = [
      ...(effectiveAllowedGrades.length > 1 ? ['all'] : []),
      ...effectiveAllowedGrades.map(String),
    ];
    return getInitialParam('grade', effectiveAllowedGrades.length > 1 ? 'all' : String(effectiveAllowedGrades[0]), allowedTokens);
  });

  const [lessonFilter, setLessonFilter] = useState(() => {
    const raw = getInitialParam('lesson', 'all');
    if (raw === 'all') return 'all';
    const les = findLessonById(raw);
    if (!les) return 'all';
    if (lockedGradeNum !== null && les.grade !== lockedGradeNum) return 'all';
    if (!effectiveAllowedGrades.includes(les.grade)) return 'all';
    return raw;
  });

  const [teacherMode, setTeacherMode] = useState(() => (
    accessState.isScopedStudent || accessState.isGuestPreview || accessState.isRoomStudent
      ? false
      : getInitialParam('teacher', '0', ['0', '1']) === '1'
  ));
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [totalScore, setTotalScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [gameRetryKey, setGameRetryKey] = useState(0);
  const [lewisNavTarget, setLewisNavTarget] = useState(null);
  const [copyToast, setCopyToast] = useState(false);
  const [sharePopoverOpen, setSharePopoverOpen] = useState(false);
  const [reportToast, setReportToast] = useState('');
  const [sessionStartMs] = useState(() => Date.now());
  const [sessionProgress, setSessionProgress] = useState({
    byId: {},
    fallbackTotal: 0,
    fallbackCorrect: 0,
  });
  const [sessionMistakes, setSessionMistakes] = useState([]);
  const [studentProgress, setStudentProgress] = useState(() => loadStudentProgress());
  const [wrongReviewMode, setWrongReviewMode] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [worksheetOpen, setWorksheetOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [periodicTableOpen, setPeriodicTableOpen] = useState(false);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const [chem3dOpen, setChem3dOpen] = useState(false);
  const [chem3dLibraryMode, setChem3dLibraryMode] = useState(false);
  const [active3DModel, setActive3DModel] = useState(null);
  const [externalChem3DState, setExternalChem3DState] = useState(null);
  const [syncedStepReveal, setSyncedStepReveal] = useState(null);
  const [backupOpen, setBackupOpen] = useState(false);

  // Chế độ Thử thách Tốc độ (60s / 90s)
  const [speedrun, setSpeedrun] = useState({
    phase: 'idle',
    durationSec: 60,
    remainingSec: 60,
    points: 0,
    correctCount: 0,
    totalCount: 0,
    combo: 0,
    maxCombo: 0,
    lastAnswerMs: 0,
    code: '',
  });
  const [speedrunStudentName, setSpeedrunStudentName] = useState('');
  const [speedrunCopied, setSpeedrunCopied] = useState(false);

  // Trạng thái Bút giảng bài, Giơ tay & Đồng bộ 2 chiều ChemAnnotateOverlay
  const [annotateEnabled, setAnnotateEnabled] = useState(false);
  const [raisedHandAlert, setRaisedHandAlert] = useState(null);
  const [studentHandRaised, setStudentHandRaised] = useState(false);
  const [allowStudentAnnotate, setAllowStudentAnnotate] = useState(false);
  const [raiseHandEventTrigger, setRaiseHandEventTrigger] = useState(null);
  const [allowDrawEventTrigger, setAllowDrawEventTrigger] = useState(null);

  // Đồng bộ WebRTC P2P Zero-Config theo mã phòng 6 ký tự
  const [activeLiveRoomCode, setActiveLiveRoomCode] = useState(() => (
    accessState.isRoomStudent && accessState.roomCode
      ? accessState.roomCode
      : readActiveRoomCode()
  ));
  const [followTeacherNav, setFollowTeacherNav] = useState(true);
  const [liveSyncStatus, setLiveSyncStatus] = useState(() => {
    const initCode = accessState.isRoomStudent && accessState.roomCode ? accessState.roomCode : readActiveRoomCode();
    const role = accessState.isTeacher ? 'teacher' : 'student';
    return {
      status: initCode ? 'waiting' : 'offline',
      roomCode: initCode,
      peerCount: 0,
      role,
      label: formatLiveSyncStatusBadge({
        status: initCode ? 'waiting' : 'offline',
        roomCode: initCode,
        peerCount: 0,
        role,
      }),
    };
  });
  const [liveAnnotateEvent, setLiveAnnotateEvent] = useState(null);
  const [syncedQuestionTarget, setSyncedQuestionTarget] = useState(null);
  const liveSessionRef = useRef(null);
  const followTeacherNavRef = useRef(followTeacherNav);
  followTeacherNavRef.current = followTeacherNav;
  const allowStudentAnnotateRef = useRef(allowStudentAnnotate);
  allowStudentAnnotateRef.current = allowStudentAnnotate;
  const latestNavStateRef = useRef({
    gameId: activeGame,
    gradeFilter,
    lessonFilter,
    questionId: null,
  });

  const effectiveTeacherMode =
    accessState.isScopedStudent || accessState.isGuestPreview || accessState.isRoomStudent
      ? false
      : teacherMode;

  // Khóa cứng học sinh ở đúng game & lớp được giao (chặn sửa state & chặn nút Back)
  useEffect(() => {
    if (!accessState.isScopedStudent || !accessState.allowedGame) return;
    if (activeGame !== accessState.allowedGame) {
      setActiveGame(accessState.allowedGame);
    }
    if (accessState.allowedGrade && gradeFilter !== String(accessState.allowedGrade)) {
      setGradeFilter(String(accessState.allowedGrade));
    }
    if (teacherMode) {
      setTeacherMode(false);
    }
  }, [accessState.isScopedStudent, accessState.allowedGame, accessState.allowedGrade, activeGame, gradeFilter, teacherMode]);

  useEffect(() => {
    if (!accessState.isScopedStudent || typeof window === 'undefined') return;
    window.history.pushState({ scopedLock: true }, '', window.location.href);
    const handlePopState = () => {
      window.history.pushState({ scopedLock: true }, '', window.location.href);
      if (accessState.allowedGame) setActiveGame(accessState.allowedGame);
      if (accessState.allowedGrade) setGradeFilter(String(accessState.allowedGrade));
      setTeacherMode(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [accessState.isScopedStudent, accessState.allowedGame, accessState.allowedGrade]);

  // Sync URL (?grade=...&game=...&lesson=...) bằng history.replaceState, giữ nguyên tham số key/lock/sig
  useEffect(() => {
    if (typeof window === 'undefined' || accessState.isLocked) return;
    const params = new URLSearchParams(window.location.search);

    if (activeGame && activeGame !== 'home') params.set('game', activeGame);
    else params.delete('game');

    if (lockedGradeNum !== null) {
      params.set('grade', String(lockedGradeNum));
    } else if (gradeFilter && gradeFilter !== 'all') {
      params.set('grade', gradeFilter);
    } else {
      params.delete('grade');
    }

    if (lessonFilter && lessonFilter !== 'all') params.set('lesson', lessonFilter);
    else params.delete('lesson');

    if (effectiveTeacherMode) params.set('teacher', '1');
    else params.delete('teacher');

    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash || ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [activeGame, gradeFilter, lessonFilter, effectiveTeacherMode, lockedGradeNum, accessState.isLocked]);

  const wrongItemIds = useMemo(() => getWrongItemIds(studentProgress), [studentProgress]);
  const wrongIdSet = useMemo(() => new Set(wrongItemIds), [wrongItemIds]);
  const earnedBadges = useMemo(
    () => computeChapterBadges(studentProgress.solvedIds, ALL_DATA, CURRICULUM_TREE),
    [studentProgress.solvedIds],
  );
  const chemRank = useMemo(() => getChemRank(studentProgress.xp), [studentProgress.xp]);
  const dailyQuests = useMemo(() => computeDailyQuests(studentProgress), [studentProgress]);
  const topicAnalytics = useMemo(() => computeTopicAnalytics(studentProgress), [studentProgress]);
  const visibleTopicAnalytics = useMemo(() => (
    topicAnalytics.filter((row) => {
      if (lockedGradeNum !== null) return row.grade === lockedGradeNum;
      if (gradeFilter !== 'all' && row.grade) return String(row.grade) === gradeFilter;
      return true;
    })
  ), [topicAnalytics, lockedGradeNum, gradeFilter]);

  // Học liệu hợp lệ theo phân quyền (lockedGrade / allowedGrades / mã lớp 6 ký tự)
  const allowedItems = useMemo(() => {
    const roomChapters = Array.isArray(accessState.roomChapterIds) ? accessState.roomChapterIds : [];
    return sortItemsByCurriculum(
      ALL_DATA.filter(item => {
        const gradeOk =
          lockedGradeNum !== null
            ? item.grade === lockedGradeNum
            : effectiveAllowedGrades.includes(item.grade);
        if (!gradeOk) return false;
        if (accessState.isRoomStudent && roomChapters.length > 0) {
          if (!item.chapterId || !roomChapters.includes(item.chapterId)) return false;
        }
        return true;
      }),
    );
  }, [lockedGradeNum, effectiveAllowedGrades, accessState.isRoomStudent, accessState.roomChapterIds]);

  // Nếu đang mở URL có ?game= không thuộc lớp được phép thì tự đưa về home (chỉ khi không khóa học sinh)
  useEffect(() => {
    if (activeGame === 'home' || accessState.isScopedStudent) return;
    const hasAny = allowedItems.some(item => item.gameId === activeGame);
    if (!hasAny) setActiveGame('home');
  }, [activeGame, allowedItems, accessState.isScopedStudent]);

  const filteredByGame = useMemo(() => {
    const map = {};
    GAMES.forEach(g => {
      map[g.id] = sortItemsByCurriculum(
        allowedItems.filter(item => {
          if (item.gameId !== g.id) return false;
          if (lockedGradeNum !== null) return item.grade === lockedGradeNum;
          if (gradeFilter !== 'all' && String(item.grade) !== gradeFilter) return false;
          if (wrongReviewMode && !wrongIdSet.has(item.id)) return false;
          return true;
        }),
      );
    });
    return map;
  }, [allowedItems, gradeFilter, lockedGradeNum, wrongReviewMode, wrongIdSet]);

  const handleGradeChange = (g) => {
    if (lockedGradeNum !== null && g !== String(lockedGradeNum)) return;
    setGradeFilter(g);
    setLessonFilter('all');
    if (activeGame !== 'home' && !accessState.isScopedStudent) {
      const hasAny = allowedItems.some(item => item.gameId === activeGame && (g === 'all' || String(item.grade) === g));
      if (!hasAny) {
        setActiveGame('home');
      }
    }
    playSound('click', soundEnabled);
  };

  const handleLessonChange = useCallback((nextLesson) => {
    setLessonFilter(nextLesson || 'all');
  }, []);

  const currentGameMeta = GAMES.find(g => g.id === activeGame);

  const buildFinishedSpeedrunState = useCallback((curr) => {
    const resolvedGrade = lockedGradeNum !== null ? lockedGradeNum : gradeFilter;
    const code = encodeSpeedrunScoreCode({
      grade: resolvedGrade,
      correctCount: curr.correctCount,
      totalCount: curr.totalCount,
      totalPoints: curr.points,
      durationSec: curr.durationSec,
      maxCombo: curr.maxCombo,
    });
    return {
      ...curr,
      phase: 'finished',
      remainingSec: 0,
      code,
    };
  }, [lockedGradeNum, gradeFilter]);

  const startSpeedrunMode = useCallback((durationSec) => {
    const secs = Number(durationSec) === 90 ? 90 : 60;
    setSpeedrun({
      phase: 'running',
      durationSec: secs,
      remainingSec: secs,
      points: 0,
      correctCount: 0,
      totalCount: 0,
      combo: 0,
      maxCombo: 0,
      lastAnswerMs: Date.now(),
      code: '',
    });
    setSpeedrunCopied(false);
    setGameRetryKey(k => k + 1);
    playSound('click', soundEnabled);
  }, [soundEnabled]);

  const stopSpeedrunToNormal = useCallback(() => {
    setSpeedrun({
      phase: 'idle',
      durationSec: 60,
      remainingSec: 60,
      points: 0,
      correctCount: 0,
      totalCount: 0,
      combo: 0,
      maxCombo: 0,
      lastAnswerMs: 0,
      code: '',
    });
    setSpeedrunCopied(false);
  }, []);

  useEffect(() => {
    stopSpeedrunToNormal();
  }, [activeGame, stopSpeedrunToNormal]);

  useEffect(() => {
    if (speedrun.phase !== 'running' || activeGame === 'home') return undefined;
    const timer = setInterval(() => {
      setSpeedrun((prev) => {
        if (prev.phase !== 'running') return prev;
        if (prev.remainingSec <= 1) {
          return buildFinishedSpeedrunState(prev);
        }
        return { ...prev, remainingSec: prev.remainingSec - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [speedrun.phase, activeGame, buildFinishedSpeedrunState]);

  const handleScore = useCallback((pts, isCorrect, meta = null) => {
    const rawId = meta?.id ? String(meta.id) : '';
    const baseId = rawId.includes('::') ? rawId.split('::')[0] : rawId;
    const matched = ALL_DATA.find(it => it.id === rawId) || ALL_DATA.find(it => it.id === baseId);
    const resolvedGradeForProgress = matched?.grade ?? (gradeFilter !== 'all' ? Number(gradeFilter) : null);
    let resolvedChapterLabel = '';
    if (matched?.grade && matched?.chapterId) {
      const ch = getChaptersByGrade(matched.grade).find(c => c.id === matched.chapterId);
      resolvedChapterLabel = ch?.label || '';
    }
    const nextComboCount = isCorrect ? streak + 1 : 0;

    setStudentProgress(prev => {
      const next = recordStudentAttempt(prev, {
        itemId: matched?.id || '',
        isCorrect: Boolean(isCorrect),
        grade: resolvedGradeForProgress,
        chapterId: matched?.chapterId || '',
        chapterLabel: resolvedChapterLabel,
        comboCount: nextComboCount,
      });
      return saveStudentProgress(next);
    });

    setSpeedrun(prev => {
      if (prev.phase !== 'running') return prev;
      const nowMs = Date.now();
      const elapsedSinceLastSec = prev.lastAnswerMs > 0 ? (nowMs - prev.lastAnswerMs) / 1000 : 2;
      const nextSpeedrunCombo = isCorrect ? prev.combo + 1 : 0;
      const earnedPts = calcSpeedrunQuestionPoints({
        isCorrect: Boolean(isCorrect),
        nextStreak: nextSpeedrunCombo,
        elapsedSinceLastSec,
      });
      return {
        ...prev,
        points: prev.points + earnedPts,
        correctCount: prev.correctCount + (isCorrect ? 1 : 0),
        totalCount: prev.totalCount + 1,
        combo: nextSpeedrunCombo,
        maxCombo: Math.max(prev.maxCombo, nextSpeedrunCombo),
        lastAnswerMs: nowMs,
      };
    });

    if (isCorrect) {
      setTotalScore(s => s + pts);
      setStreak(st => st + 1);
    } else {
      setStreak(0);
      const resolvedGameId = matched?.gameId || activeGame || 'unknown';
      const resolvedGameObj = GAMES.find(g => g.id === resolvedGameId);
      const resolvedGameTitle = resolvedGameObj ? resolvedGameObj.title : 'ChemGames Hub';
      const resolvedGrade = matched?.grade ?? (gradeFilter !== 'all' ? Number(gradeFilter) : null);

      setSessionMistakes(prev =>
        recordSessionMistake(prev, {
          itemId: rawId || `${resolvedGameId}::${meta?.title || meta?.topic || 'item'}`,
          gameId: resolvedGameId,
          gameTitle: resolvedGameTitle,
          grade: resolvedGrade,
          topicName: meta?.topic || matched?.topicName || matched?.topic || resolvedGameTitle,
          questionLabel: meta?.title || matched?.title || matched?.formula || rawId || 'Câu luyện tập',
          misconception: meta?.misconception || matched?.misconception || '',
          timestamp: Date.now(),
        }),
      );
    }
    setSessionProgress(prev => {
      const qId = meta?.id ? String(meta.id) : null;
      const topicLabel = meta?.topic || meta?.title || '';
      if (qId) {
        const existing = prev.byId[qId];
        return {
          ...prev,
          byId: {
            ...prev.byId,
            [qId]: {
              correct: existing ? (existing.correct || Boolean(isCorrect)) : Boolean(isCorrect),
              hadError: existing ? (existing.hadError || !isCorrect) : !isCorrect,
              topic: topicLabel || existing?.topic || '',
            },
          },
        };
      }
      return {
        ...prev,
        fallbackTotal: prev.fallbackTotal + 1,
        fallbackCorrect: prev.fallbackCorrect + (isCorrect ? 1 : 0),
      };
    });
  }, [activeGame, gradeFilter]);

  const sessionStats = useMemo(() => {
    const entries = Object.values(sessionProgress.byId);
    const doneCount = entries.length + sessionProgress.fallbackTotal;
    const correctCount = entries.filter(e => e.correct).length + sessionProgress.fallbackCorrect;
    const unsolvedTopics = entries.filter(e => !e.correct && e.topic).map(e => e.topic);
    const errorHistoryTopics = entries.filter(e => e.hadError && e.topic).map(e => e.topic);
    const wrongTopics = Array.from(
      new Set(unsolvedTopics.length > 0 ? unsolvedTopics : errorHistoryTopics),
    );
    return { doneCount, correctCount, wrongTopics };
  }, [sessionProgress]);

  useEffect(() => {
    setSharePopoverOpen(false);
    setReportToast('');
  }, [activeGame]);

  const gameCounts = useMemo(() => {
    const map = {};
    GAMES.forEach(g => { map[g.id] = (filteredByGame[g.id] || []).length; });
    return map;
  }, [filteredByGame]);

  // Tự động ẩn các game có 0 bài khi chọn riêng 1 khối lớp, bị khóa lớp hoặc đang bật Ôn câu hay sai
  const visibleGames = useMemo(() => {
    if (accessState.isScopedStudent && accessState.allowedGame) {
      return GAMES.filter(g => g.id === accessState.allowedGame);
    }
    if (!wrongReviewMode && lockedGradeNum === null && gradeFilter === 'all' && !accessState.isRoomStudent) {
      return sortGamesByCurriculum(GAMES, allowedItems, 'all');
    }
    const activeGrade = lockedGradeNum !== null ? lockedGradeNum : gradeFilter;
    const available = GAMES.filter(g => (gameCounts[g.id] || 0) > 0);
    return sortGamesByCurriculum(available, allowedItems, activeGrade);
  }, [gradeFilter, gameCounts, lockedGradeNum, accessState.isScopedStudent, accessState.isRoomStudent, accessState.allowedGame, allowedItems, wrongReviewMode]);

  const gradeProgressMap = useMemo(() => {
    const activeGrade = lockedGradeNum !== null ? lockedGradeNum : gradeFilter;
    if (activeGrade === 'all') return {};
    const map = {};
    visibleGames.forEach(g => {
      map[g.id] = getGameCurriculumProgress(g.id, allowedItems, activeGrade);
    });
    return map;
  }, [visibleGames, allowedItems, gradeFilter, lockedGradeNum]);

  const currentDisplayNum = useMemo(() => {
    const idx = visibleGames.findIndex(g => g.id === activeGame);
    return idx >= 0 ? idx + 1 : 0;
  }, [visibleGames, activeGame]);

  // Tên hiển thị động đánh số liên tục 1 → N từ trên xuống dưới theo khối lớp đang chọn
  const getGameShortLabel = (g, displayNum) => getGameDisplayShort(g, displayNum ?? g.num, gradeFilter);

  const getGameTitle = (g) => {
    if (!g) return '';
    if (g.id === 'electro_eq') {
      if (gradeFilter === '11') return 'Cân bằng & pH';
      if (gradeFilter === '12') return 'Pin, Điện phân & Phức';
      return 'Cân bằng & Pin – Điện phân';
    }
    return g.title;
  };

  const getGradeLabel = (g) => {
    if (g === '8') return 'THCS 8';
    if (g === '9') return 'THCS 9';
    return `Lớp ${g}`;
  };

  const resetFilters = useCallback(() => {
    if (lockedGradeNum !== null) {
      setGradeFilter(String(lockedGradeNum));
    } else {
      setGradeFilter(effectiveAllowedGrades.length > 1 ? 'all' : String(effectiveAllowedGrades[0]));
    }
    setLessonFilter('all');
  }, [lockedGradeNum, effectiveAllowedGrades]);

  const commonGameProps = {
    onScore: handleScore,
    soundEnabled,
    teacherMode: effectiveTeacherMode,
    isTeacher: accessState.isTeacher,
    globalStreak: streak,
    onResetFilter: resetFilters,
    lockedGrade: lockedGradeNum,
    allowedGrades: effectiveAllowedGrades,
    gradeFilter,
    onGradeChange: handleGradeChange,
    lessonFilter,
    onLessonChange: handleLessonChange,
  };

  const copyTextToClipboard = async (text, promptTitle) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      return true;
    } catch {
      window.prompt(promptTitle, text);
      return false;
    }
  };

  const handleCopyStudentLink = async (expiresInHours = null, expiryLabel = 'Không giới hạn') => {
    if (activeGame === 'home') return;
    setSharePopoverOpen(false);
    const shareUrl = buildStudentShareUrl({
      gameId: activeGame,
      grade: gradeFilter,
      expiresInHours,
    });
    const ok = await copyTextToClipboard(shareUrl, 'Copy đường link giao bài cho học sinh:');
    if (ok) {
      setCopyToast(expiryLabel);
      playSound('correct', soundEnabled);
      setTimeout(() => setCopyToast(false), 3200);
    }
  };

  const handleSubmitZaloReport = async () => {
    const effectiveGradeVal = lockedGradeNum !== null ? String(lockedGradeNum) : gradeFilter;
    const gradeLabel =
      effectiveGradeVal && effectiveGradeVal !== 'all' ? `Lớp ${effectiveGradeVal}` : '';
    const reportText = formatStudentZaloReport({
      gameTitle: getGameTitle(currentGameMeta) || 'ChemGames Hub',
      gradeLabel,
      correctCount: sessionStats.correctCount,
      doneCount: sessionStats.doneCount,
      wrongTopics: sessionStats.wrongTopics,
    });
    await copyTextToClipboard(reportText, 'Copy báo cáo gửi thầy Công Tiến qua Zalo:');
    setReportToast(reportText);
    playSound('correct', soundEnabled);
  };

  const handleUnlockAccess = (payload) => {
    const ok =
      typeof payload === 'object' && payload !== null
        ? unlockWithCredentials(payload.username, payload.password)
        : unlockWithTeacherCode(payload);
    if (ok) {
      setAccessState(buildAccessResult({ isTeacher: true, isLocked: false }));
      playSound('correct', soundEnabled);
    } else {
      playSound('wrong', soundEnabled);
    }
    return ok;
  };

  const handleJoinRoom = (rawCode) => {
    const res = unlockWithRoomCode(rawCode);
    if (res.ok) {
      setTeacherMode(false);
      setAccessState(res.accessState);
      setActiveGame(res.accessState.allowedGame || 'home');
      setGradeFilter(res.accessState.allowedGrade || 'all');
      setLessonFilter('all');
      if (res.accessState.roomCode) {
        persistActiveRoomCode(res.accessState.roomCode);
        setActiveLiveRoomCode(res.accessState.roomCode);
      }
      playSound('correct', soundEnabled);
    } else {
      playSound('wrong', soundEnabled);
    }
    return res;
  };

  const handleActivateRoomCode = useCallback((code) => {
    if (!code) return;
    const saved = persistActiveRoomCode(code);
    if (saved) {
      setActiveLiveRoomCode(saved);
    }
  }, []);

  const handleCloseLiveRoom = useCallback(() => {
    clearActiveRoomCode();
    setActiveLiveRoomCode('');
    liveSessionRef.current?.close();
    liveSessionRef.current = null;
    setLiveSyncStatus({
      status: 'offline',
      roomCode: '',
      peerCount: 0,
      role: accessState.isTeacher ? 'teacher' : 'student',
      label: formatLiveSyncStatusBadge({ status: 'offline' }),
    });
  }, [accessState.isTeacher]);

  const activeAnnotateQuestionId = activeGame === 'home' ? 'home' : (liveQuestionId || `${activeGame}::${gradeFilter}`);
  const canUseAnnotateButton = accessState.isTeacher || accessState.isGuestPreview || allowStudentAnnotate;
  const annotateAuthor = accessState.isTeacher ? 'teacher' : 'student';
  latestNavStateRef.current = {
    gameId: activeGame,
    gradeFilter,
    lessonFilter,
    questionId: liveQuestionId || null,
  };

  // Vòng đời phòng WebRTC P2P theo activeLiveRoomCode
  useEffect(() => {
    if (accessState.isLocked || !activeLiveRoomCode) {
      liveSessionRef.current?.close();
      liveSessionRef.current = null;
      setLiveSyncStatus({
        status: 'offline',
        roomCode: '',
        peerCount: 0,
        role: accessState.isTeacher ? 'teacher' : 'student',
        label: formatLiveSyncStatusBadge({ status: 'offline' }),
      });
      return undefined;
    }

    let disposed = false;
    const role = accessState.isTeacher ? 'teacher' : 'student';

    createLiveRoomSession({
      roomCode: activeLiveRoomCode,
      role,
      onStatusChange: (nextStatus) => {
        if (!disposed) setLiveSyncStatus(nextStatus);
      },
      onAnnotateEvent: (evt) => {
        if (disposed || !evt) return;
        setLiveAnnotateEvent({ ...evt, _rxAt: Date.now() });
      },
      onNavigationSync: (navPacket) => {
        if (disposed || accessState.isTeacher || !followTeacherNavRef.current) return;
        if (navPacket.gameId && (navPacket.gameId === 'home' || GAMES.some((g) => g.id === navPacket.gameId))) {
          setActiveGame(navPacket.gameId);
        }
        if (lockedGradeNum === null && navPacket.gradeFilter) {
          setGradeFilter(navPacket.gradeFilter);
        }
        if (navPacket.lessonFilter) {
          setLessonFilter(navPacket.lessonFilter);
        }
        if (navPacket.questionId) {
          setSyncedQuestionTarget({
            questionId: navPacket.questionId,
            seq: navPacket.seq || Date.now(),
          });
        }
      },
      onChem3DSync: (pkt) => {
        if (disposed || accessState.isTeacher || !followTeacherNavRef.current) return;
        if (!pkt?.open) {
          setChem3dOpen(false);
          return;
        }
        const found = pkt.modelId ? getChem3DModelById(pkt.modelId) : null;
        if (found) setActive3DModel(found);
        setChem3dLibraryMode(false);
        setChem3dOpen(true);
        setExternalChem3DState({ ...pkt, _rx: Date.now() });
      },
      onRevealSync: (pkt) => {
        if (disposed || accessState.isTeacher || !pkt) return;
        setSyncedStepReveal({ ...pkt, _rx: Date.now() });
      },
      onHelloPeer: () => {
        if (disposed || !accessState.isTeacher) return;
        if (followTeacherNavRef.current) {
          liveSessionRef.current?.sendNavigation(latestNavStateRef.current);
        }
        if (allowStudentAnnotateRef.current) {
          liveSessionRef.current?.sendAnnotate({
            type: 'raise_hand',
            questionId: latestNavStateRef.current.questionId || 'home',
            author: 'teacher',
            meta: { active: false, allowStudentAnnotate: true },
          });
        }
      },
    }).then((session) => {
      if (disposed) {
        session?.close?.();
        return;
      }
      liveSessionRef.current = session;
    });

    return () => {
      disposed = true;
      liveSessionRef.current?.close?.();
      liveSessionRef.current = null;
    };
  }, [accessState.isLocked, accessState.isTeacher, activeLiveRoomCode, lockedGradeNum]);

  // Giáo viên tự động đẩy trạng thái game/chương/câu hiện tại sang máy Học sinh khi bật Đồng bộ màn hình bài tập
  useEffect(() => {
    if (!accessState.isTeacher || !followTeacherNav || !activeLiveRoomCode) return;
    liveSessionRef.current?.sendNavigation({
      gameId: activeGame,
      gradeFilter,
      lessonFilter,
      questionId: liveQuestionId || null,
    });
  }, [accessState.isTeacher, followTeacherNav, activeLiveRoomCode, activeGame, gradeFilter, lessonFilter, liveQuestionId]);

  const onAnnotateEmit = useCallback((evt) => {
    liveSessionRef.current?.sendAnnotate(evt);
    propOnAnnotateEmit?.(evt);
  }, [propOnAnnotateEmit]);

  const externalAnnotateStroke = propExternalAnnotateStroke || liveAnnotateEvent;

  const handleToggleRaiseHand = () => {
    const nextActive = !studentHandRaised;
    setStudentHandRaised(nextActive);
    setRaiseHandEventTrigger({
      author: 'student',
      meta: { active: nextActive, allowStudentAnnotate },
      nonce: Date.now(),
    });
    playSound('click', soundEnabled);
  };

  const handleToggleAllowStudentDraw = () => {
    const nextAllow = !allowStudentAnnotate;
    setAllowStudentAnnotate(nextAllow);
    setAllowDrawEventTrigger({
      active: Boolean(raisedHandAlert?.active),
      allowStudentAnnotate: nextAllow,
      nonce: Date.now(),
    });
    playSound('click', soundEnabled);
  };

  const handleOpenChem3DFromQuestion = useCallback((modelObj) => {
    if (!modelObj) return;
    setActive3DModel(modelObj);
    setChem3dLibraryMode(false);
    setChem3dOpen(true);
    playSound('click', soundEnabled);
    if (accessState.isTeacher) {
      const isWideHyb = Boolean(
        modelObj.isHybridStage ||
          modelObj.renderKind === 'hybridization' ||
          modelObj.renderKind === 'orbital_overlap',
      );
      liveSessionRef.current?.sendChem3D(
        { modelId: modelObj.id, open: true, fullscreen: isWideHyb },
        { immediate: true },
      );
    }
  }, [accessState.isTeacher, soundEnabled]);

  const handleStepRevealChange = useCallback((revealPayload) => {
    if (!accessState.isTeacher || !revealPayload) return;
    liveSessionRef.current?.sendReveal(revealPayload);
  }, [accessState.isTeacher]);

  const handleChem3DSyncChange = useCallback((state3d, immediate = false) => {
    if (!accessState.isTeacher) return;
    liveSessionRef.current?.sendChem3D(state3d, { immediate });
  }, [accessState.isTeacher]);

  const handleLogout = () => {
    handleCloseLiveRoom();
    setTeacherMode(false);
    setWrongReviewMode(false);
    setAnnotateEnabled(false);
    setAllowStudentAnnotate(false);
    setStudentHandRaised(false);
    setRaisedHandAlert(null);
    setSyncedQuestionTarget(null);
    setSyncedStepReveal(null);
    setChem3dOpen(false);
    setSharePopoverOpen(false);
    setActiveGame('home');
    setGradeFilter('all');
    setLessonFilter('all');
    setSessionProgress({ byId: {}, fallbackTotal: 0, fallbackCorrect: 0 });
    setSessionMistakes([]);
    setRecapOpen(false);
    setWorksheetOpen(false);
    setGuideOpen(false);
    setPeriodicTableOpen(false);
    setToolkitOpen(false);
    setBackupOpen(false);
    setAccessState(exitAccessSession());
    playSound('click', soundEnabled);
  };

  const teacherSessionValue = useMemo(
    () => ({
      sessionStats,
      sessionStartMs,
      gradeFilter,
      activeGame,
      isTeacher: Boolean(accessState.isTeacher),
      syncedQuestionTarget,
      syncedStepReveal,
      onActivateRoomCode: handleActivateRoomCode,
      onOpenChem3D: handleOpenChem3DFromQuestion,
      onStepRevealChange: handleStepRevealChange,
      liveSyncBadge: liveSyncStatus.label,
    }),
    [
      sessionStats,
      sessionStartMs,
      gradeFilter,
      activeGame,
      accessState.isTeacher,
      syncedQuestionTarget,
      syncedStepReveal,
      handleActivateRoomCode,
      handleOpenChem3DFromQuestion,
      handleStepRevealChange,
      liveSyncStatus.label,
    ],
  );

  if (accessState.isLocked) {
    return (
      <AccessGate
        onUnlock={handleUnlockAccess}
        onJoinRoom={handleJoinRoom}
        isExpired={Boolean(accessState.isExpired)}
        defaultJoinMode={Boolean(accessState.joinRequested)}
      />
    );
  }

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <button
          onClick={() => {
            if (!accessState.isScopedStudent) setActiveGame('home');
            setMobileMenuOpen(false);
          }}
          className={`flex items-center gap-2.5 text-left ${accessState.isScopedStudent ? 'cursor-default' : 'cursor-pointer'}`}
        >
          <div className="w-9 h-9 rounded-xl bg-[#E84A27] flex items-center justify-center shadow-sm shrink-0">
            <Atom className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-black text-base tracking-tight text-white leading-none">ChemGames Hub</div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] font-extrabold bg-amber-400 text-[#1B263B] px-1.5 py-0.5 rounded">v5.0 (Full KNTT 8–12)</span>
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Đóng bảng chọn trò chơi"
          className="lg:hidden p-1.5 text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Bộ lọc Khối lớp trên Sidebar (ẩn nút Tất cả và các lớp khác khi lockedGrade !== null) */}
      <div className="p-3 border-b border-white/10 space-y-2 bg-white/[0.03]">
        <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
          <span className="flex items-center gap-1.5"><Filter className="w-3 h-3" /> {lockedGradeNum !== null ? 'Khối lớp cố định' : 'Chọn khối lớp'}</span>
          {lockedGradeNum !== null && (
            <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9px]">Đã khóa</span>
          )}
        </div>
        <div className={`grid ${visibleGradeFilters.length === 1 ? 'grid-cols-1' : 'grid-cols-3'} gap-1`}>
          {visibleGradeFilters.map(gf => (
            <button
              key={gf.id}
              onClick={() => handleGradeChange(gf.id)}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                gradeFilter === gf.id
                  ? 'bg-[#E84A27] text-white shadow-xs'
                  : 'bg-white/10 text-slate-300 hover:bg-white/15'
              }`}
            >
              {gf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Danh sách điều hướng */}
      <nav className="flex-1 overflow-y-auto p-2.5 space-y-1">
        {!accessState.isScopedStudent && (
          <button
            onClick={() => { setActiveGame('home'); setMobileMenuOpen(false); }}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeGame === 'home' ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Trang chủ Hub</span>
          </button>
        )}

        <div className="pt-2 pb-1 px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
          {accessState.isScopedStudent
            ? 'Bài tập được giao'
            : gradeFilter === 'all'
            ? `${visibleGames.length} Trò chơi tương tác`
            : `Trò chơi ${getGradeLabel(gradeFilter)} (${visibleGames.length})`}
        </div>

        {visibleGames.map((g, idx) => {
          const Icon = g.icon;
          const count = gameCounts[g.id] || 0;
          const isActive = activeGame === g.id;
          return (
            <button
              key={g.id}
              onClick={() => { setActiveGame(g.id); setMobileMenuOpen(false); playSound('click', soundEnabled); }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                isActive
                  ? 'bg-[#E84A27] text-white shadow-sm'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{getGameShortLabel(g, idx + 1)}</span>
                {g.badgeTag && (
                  <span className={`text-[9px] px-1 py-0.5 rounded font-extrabold shrink-0 ${
                    isActive ? 'bg-white/20 text-white' : 'bg-amber-400/20 text-amber-300'
                  }`}>
                    CĐ
                  </span>
                )}
              </div>
              <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums shrink-0 ${
                isActive ? 'bg-white/25 text-white' : 'bg-white/10 text-amber-300'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 text-[11px] text-slate-400 flex items-center justify-between">
        <span>GDPT 2018 · KNTT</span>
        <span className="text-slate-300 font-bold">{allowedItems.length} học liệu</span>
      </div>
    </div>
  );

  const worksheetItems = useMemo(() => {
    if (activeGame === 'home') return [];
    if (Array.isArray(liveWorksheetItems)) return liveWorksheetItems;
    return filteredByGame[activeGame] || [];
  }, [activeGame, liveWorksheetItems, filteredByGame]);

  return (
    <>
    <div className="no-print min-h-screen bg-[#F4F6F9] text-slate-900 flex">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:block w-72 bg-[#1B263B] text-white shrink-0 sticky top-0 h-screen shadow-xl">
        {renderSidebarContent()}
      </aside>

      {/* Sidebar Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-[#1B263B] text-white h-full shadow-2xl">{renderSidebarContent()}</div>
          <div className="flex-1 bg-slate-900/50 backdrop-blur-[1px]" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Mở menu danh sách trò chơi"
              className="lg:hidden p-2 rounded-xl bg-slate-100 text-[#1B263B] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-sm sm:text-base text-[#1B263B] truncate">
                  {activeGame === 'home'
                    ? 'ChemGames Hub — Trung tâm Trò chơi Hóa học'
                    : `${currentDisplayNum > 0 ? `${currentDisplayNum}. ` : ''}${getGameTitle(currentGameMeta)}`}
                </h1>
                {currentGameMeta?.badgeTag && (
                  <span className="text-[10px] font-extrabold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md border border-amber-200">
                    {currentGameMeta.badgeTag}
                  </span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 font-semibold hidden sm:block">
                {gradeFilter === 'all'
                  ? `Đang xem tất cả các khối lớp (KHTN 8–9 & Hóa 10–11–12 • ${GAMES.length} trò chơi)`
                  : `Đang lọc: ${getGradeLabel(gradeFilter)} (${visibleGames.length} trò chơi khả dụng${lockedGradeNum !== null ? ' · Khóa lớp' : ''})`}
              </div>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2 sm:gap-2.5">
            {/* Nút Chốt lỗi cuối buổi (Chỉ hiện với Giáo viên) */}
            {accessState.isTeacher && (
              <button
                type="button"
                data-testid="teacher-recap-btn"
                onClick={() => { setRecapOpen(true); playSound('click', soundEnabled); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer flex items-center gap-1.5 ${
                  sessionMistakes.length > 0
                    ? 'bg-orange-50 border-[#E84A27] text-[#E84A27] hover:bg-orange-100 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-[#1B263B] hover:border-slate-300'
                }`}
                title="Tổng hợp các câu làm sai trong phiên để chốt kiến thức & gửi Zalo cuối buổi"
              >
                <ClipboardList className="w-4 h-4" />
                <span>📌 Chốt lỗi ({sessionMistakes.length})</span>
              </button>
            )}

            {/* Nút Xuất phiếu bài tập / In PDF (Chỉ hiện với Giáo viên khi đang mở 1 game) */}
            {accessState.isTeacher && activeGame !== 'home' && (
              <button
                type="button"
                data-testid="worksheet-print-btn"
                onClick={() => { setWorksheetOpen(true); playSound('click', soundEnabled); }}
                className="px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 transition cursor-pointer flex items-center gap-1.5"
                title="Xuất phiếu bài tập A4 / In PDF từ danh sách câu hỏi đang lọc"
              >
                <Printer className="w-4 h-4" />
                <span className="hidden sm:inline">🖨️ Xuất phiếu</span>
              </button>
            )}

            {/* Nút Copy link giao bài + Popover chọn thời hạn (Chỉ hiện với Giáo viên khi đang mở 1 game) */}
            {accessState.isTeacher && activeGame !== 'home' && (
              <div className="relative">
                <button
                  type="button"
                  data-testid="copy-share-link-btn"
                  onClick={() => { setSharePopoverOpen(o => !o); playSound('click', soundEnabled); }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer flex items-center gap-1.5 ${
                    copyToast
                      ? 'bg-emerald-500 border-emerald-600 text-white shadow-xs'
                      : 'bg-indigo-50 border-indigo-200 text-indigo-800 hover:bg-indigo-100'
                  }`}
                  title="Chọn thời hạn và copy link giao bài khóa cứng game/lớp cho học sinh"
                >
                  {copyToast ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copyToast ? `Đã copy (${copyToast})` : '📋 Copy link giao bài'}</span>
                </button>

                {sharePopoverOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setSharePopoverOpen(false)}
                    />
                    <div
                      data-testid="share-expiry-popover"
                      className="absolute right-0 mt-2 w-60 bg-white rounded-2xl border-2 border-slate-200 shadow-xl p-3 z-50 space-y-2"
                    >
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#1B263B]">
                        <Clock className="w-3.5 h-3.5 text-[#E84A27]" />
                        <span>Chọn hạn dùng link giao bài</span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-semibold leading-snug">
                        Khóa phạm vi: <b>{getGameTitle(currentGameMeta)}</b>
                        {gradeFilter !== 'all' ? ` · ${getGradeLabel(gradeFilter)}` : ''}
                      </div>
                      <div className="grid grid-cols-1 gap-1.5 pt-1">
                        {SHARE_EXPIRY_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            data-testid={`share-expiry-${opt.id}`}
                            onClick={() => handleCopyStudentLink(opt.hours, opt.label)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-[#1B263B] hover:text-white hover:border-[#1B263B] text-left text-xs font-extrabold text-[#1B263B] transition flex items-center justify-between cursor-pointer"
                          >
                            <span>{opt.label}</span>
                            <span className="text-[10px] opacity-75">
                              {opt.hours ? 'Gắn exp' : 'Vĩnh viễn'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Thông báo khi có học sinh Giơ tay / Cần hỗ trợ (Giáo viên) */}
            {accessState.isTeacher && raisedHandAlert?.active && (
              <div
                data-testid="teacher-raise-hand-alert"
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-100 border-2 border-amber-400 text-amber-950 text-xs font-extrabold animate-pulse"
              >
                <span>✋ Có HS giơ tay!</span>
                <button
                  type="button"
                  data-testid="teacher-allow-student-draw-btn"
                  onClick={handleToggleAllowStudentDraw}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-black cursor-pointer transition ${
                    allowStudentAnnotate
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#1B263B] text-white hover:bg-[#E84A27]'
                  }`}
                >
                  {allowStudentAnnotate ? 'Đang mở bút HS' : 'Cho HS vẽ chỉ chỗ sai'}
                </button>
                <button
                  type="button"
                  onClick={() => setRaisedHandAlert(null)}
                  aria-label="Ẩn thông báo giơ tay"
                  className="p-0.5 text-amber-800 hover:text-red-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Trạng thái phòng P2P Live & nút bật/tắt Đồng bộ màn hình bài tập */}
            {(activeLiveRoomCode || accessState.isRoomStudent) && (
              <div className="flex items-center gap-1.5">
                <span
                  data-testid="live-sync-status-badge"
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-extrabold border ${
                    liveSyncStatus.status === 'connected'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : liveSyncStatus.status === 'waiting'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-slate-100 border-slate-200 text-slate-600'
                  }`}
                  title={activeLiveRoomCode ? `Kênh P2P: chemgames-live-${activeLiveRoomCode}` : 'Chế độ cục bộ'}
                >
                  <span>{liveSyncStatus.label}</span>
                  {accessState.isTeacher && activeLiveRoomCode && (
                    <button
                      type="button"
                      onClick={handleCloseLiveRoom}
                      aria-label="Đóng phòng đồng bộ P2P"
                      title="Đóng kênh đồng bộ 1-1"
                      className="ml-0.5 text-slate-500 hover:text-red-600 cursor-pointer font-black"
                    >
                      ×
                    </button>
                  )}
                </span>

                <button
                  type="button"
                  data-testid="toggle-sync-navigation-btn"
                  onClick={() => {
                    setFollowTeacherNav((v) => !v);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold border cursor-pointer transition ${
                    followTeacherNav
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                  title={
                    accessState.isTeacher
                      ? 'Tự động đồng bộ màn hình bài tập của Học sinh theo câu/trò chơi bạn đang mở'
                      : 'Tự động chuyển bài tập theo màn hình Giáo viên'
                  }
                >
                  <span>🔗 Đồng bộ màn hình bài tập</span>
                </button>
              </div>
            )}

            {/* Nút bật/tắt nhanh Bút giảng bài / Laser Pointer */}
            {canUseAnnotateButton && (
              <button
                type="button"
                data-testid="toggle-annotate-btn"
                onClick={() => {
                  setAnnotateEnabled((v) => !v);
                  playSound('click', soundEnabled);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition cursor-pointer flex items-center gap-1 ${
                  annotateEnabled
                    ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                    : 'bg-slate-50 hover:bg-orange-50 text-[#1B263B] border-slate-200 hover:border-orange-300'
                }`}
                title="Bật/tắt Bút giảng bài & Laser Pointer (phím tắt L, P, H, S, E, Ctrl+Z, Esc)"
              >
                <PenTool className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {accessState.isTeacher || accessState.isGuestPreview ? 'Bút giảng bài' : 'Bút chỉ chỗ sai'}
                </span>
              </button>
            )}

            {/* Nút mở nhanh Bảng tuần hoàn tra cứu ở mọi màn hình */}
            <button
              type="button"
              data-testid="open-periodic-table-btn"
              onClick={() => { setPeriodicTableOpen(true); playSound('click', soundEnabled); }}
              className="px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[#1B263B] text-xs font-extrabold cursor-pointer flex items-center gap-1 transition"
              title="Mở Bảng tuần hoàn tra cứu nhanh (không làm mất tiến độ câu đang làm)"
            >
              <Table2 className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span className="hidden sm:inline">Bảng tuần hoàn</span>
            </button>

            {/* Nút mở nhanh Bộ Công cụ Hóa học (tính M, % khối lượng, tính tan & quy đổi mol 24,79 L/mol) */}
            <button
              type="button"
              data-testid="open-chem-toolkit-btn"
              onClick={() => { setToolkitOpen(true); playSound('click', soundEnabled); }}
              className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[#1B263B] text-xs font-extrabold cursor-pointer flex items-center gap-1 transition"
              title="Mở Bộ Công cụ Hóa học: Tính M, % khối lượng, Bảng tính tan & Đổi mol (24,79 L/mol)"
            >
              <FlaskConical className="w-3.5 h-3.5 text-[#E84A27] shrink-0" />
              <span className="hidden sm:inline">Công cụ Hóa</span>
            </button>

            {/* Nút mở nhanh Thư viện Mô hình 3D & Thí nghiệm (Lớp 8–12) */}
            <button
              type="button"
              data-testid="open-chem3d-library-btn"
              onClick={() => {
                setChem3dLibraryMode(true);
                setChem3dOpen(true);
                playSound('click', soundEnabled);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-[#1B263B] text-xs font-extrabold cursor-pointer flex items-center gap-1 transition"
              title="Mở Thư viện 3D & Thí nghiệm tương tác phủ toàn bộ lớp 8–12 (Liên kết, Lai hóa, Hữu cơ CPK, Phức chất, Pin điện)"
            >
              <Layers className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
              <span className="hidden sm:inline">🧊 Thư viện 3D (8–12)</span>
            </button>

            {/* Nút bật/tắt Teacher Mode (ẩn khi học sinh mở link giao bài, mã lớp hoặc khách xem thử) */}
            {!accessState.isScopedStudent && !accessState.isGuestPreview && !accessState.isRoomStudent && (
              <button
                onClick={() => { setTeacherMode(t => !t); playSound('click', soundEnabled); }}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 transition cursor-pointer flex items-center gap-1.5 ${
                  teacherMode
                    ? 'bg-amber-400 border-amber-500 text-[#1B263B] shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-amber-400'
                }`}
                title="Bật chế độ Giáo viên để nhảy bài nhanh, xem gợi ý từng bước và giải thích bản chất"
              >
                <GraduationCap className="w-4 h-4" />
                <span className="hidden sm:inline">Chế độ GV:</span>
                <span>{teacherMode ? 'BẬT' : 'TẮT'}</span>
              </button>
            )}

            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 px-2.5 py-1.5 rounded-xl text-xs font-extrabold">
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              <span className="tabular-nums">{totalScore}</span>
            </div>

            <div className="flex items-center gap-1 bg-orange-50 border border-orange-200 text-[#E84A27] px-2.5 py-1.5 rounded-xl text-xs font-extrabold">
              <Flame className="w-3.5 h-3.5" />
              <span className="tabular-nums">{streak}</span>
            </div>

            <button
              type="button"
              onClick={() => setSoundEnabled(s => !s)}
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
              title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              aria-label={soundEnabled ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </button>

            {accessState.isTeacher && (
              <button
                type="button"
                onClick={handleLogout}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-700 border border-slate-200 hover:border-red-200 text-slate-700 text-xs font-extrabold cursor-pointer flex items-center gap-1 transition"
                title="Đăng xuất tài khoản giáo viên"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Đăng xuất</span>
              </button>
            )}

            {(accessState.isGuestPreview || accessState.isRoomStudent) && (
              <div className="flex items-center gap-1.5" data-testid="guest-preview-controls">
                {accessState.isRoomStudent && accessState.roomCode && (
                  <span
                    data-testid="room-code-active-badge"
                    className="inline-flex items-center px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-900 text-[11px] font-extrabold font-mono"
                  >
                    Phòng: {accessState.roomCode}
                  </span>
                )}
                {accessState.isGuestPreview && (
                  <span
                    data-testid="guest-preview-badge"
                    className="hidden md:inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-extrabold"
                  >
                    Xem thử (Khách)
                  </span>
                )}
                <button
                  type="button"
                  data-testid="exit-guest-preview-btn"
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-700 border border-slate-200 hover:border-red-200 text-slate-700 text-xs font-extrabold cursor-pointer flex items-center gap-1 transition"
                  title="Thoát chế độ xem thử, xóa phiên và khóa lại bằng mật khẩu"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Thoát chế độ xem thử / Khóa lại</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Workspace */}
        <TeacherSessionContext.Provider value={teacherSessionValue}>
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto min-w-0">
          <div ref={annotateContentRef} className="relative">
          {copyToast && (
            <div className="mb-4 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-xs">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Đã copy link giao bài (hạn dùng: {copyToast})! Học sinh mở link sẽ được khóa đúng game và lớp đang chọn.</span>
            </div>
          )}

          {!accessState.isTeacher && activeGame !== 'home' && (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                data-testid="raise-hand-btn"
                onClick={handleToggleRaiseHand}
                className={`px-3.5 py-2 rounded-full text-xs font-extrabold border-2 shadow-xs cursor-pointer flex items-center gap-1.5 transition ${
                  studentHandRaised
                    ? 'bg-amber-400 border-amber-500 text-[#1B263B] animate-pulse'
                    : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-50'
                }`}
                title="Báo hiệu cho giáo viên biết bạn cần hỗ trợ ở câu này"
              >
                <span>✋ {studentHandRaised ? 'Đã giơ tay (Bấm để hạ)' : 'Giơ tay / Cần hỗ trợ'}</span>
              </button>
              {allowStudentAnnotate && (
                <button
                  type="button"
                  data-testid="student-point-issue-btn"
                  onClick={() => setAnnotateEnabled((v) => !v)}
                  className={`px-3.5 py-2 rounded-full text-xs font-extrabold border-2 shadow-xs cursor-pointer flex items-center gap-1.5 transition ${
                    annotateEnabled
                      ? 'bg-[#E84A27] border-[#E84A27] text-white'
                      : 'bg-[#1B263B] border-[#1B263B] text-white hover:bg-[#E84A27]'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>{annotateEnabled ? 'Đang bật bút chỉ chỗ sai' : 'Bật bút chỉ chỗ chưa hiểu'}</span>
                </button>
              )}
            </div>
          )}

          {accessState.isScopedStudent && activeGame !== 'home' && (
            <div className="mb-4 bg-white border-2 border-indigo-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="text-xs sm:text-sm font-bold text-[#1B263B] flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-extrabold">
                  Phiên giao bài
                </span>
                <span>
                  Đã làm: <b className="text-[#E84A27]">{sessionStats.doneCount}</b> câu · Đúng:{' '}
                  <b className="text-emerald-700">
                    {sessionStats.correctCount}/{sessionStats.doneCount}
                  </b>
                </span>
                {accessState.expiresAt && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-lg">
                    <Clock className="w-3 h-3 text-[#E84A27]" />
                    Hạn: {new Date(accessState.expiresAt).toLocaleString('vi-VN')}
                  </span>
                )}
              </div>
              <button
                type="button"
                data-testid="submit-zalo-top-btn"
                onClick={handleSubmitZaloReport}
                className="bg-[#1B263B] hover:bg-[#E84A27] text-white text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1.5 shadow-xs transition"
              >
                <Send className="w-3.5 h-3.5" /> 📤 Nộp kết quả cho thầy
              </button>
            </div>
          )}

          {reportToast && (
            <div
              data-testid="zalo-report-toast"
              className="mb-4 bg-emerald-50 border-2 border-emerald-300 text-emerald-950 rounded-2xl px-4 py-3 text-xs space-y-1.5 shadow-xs"
            >
              <div className="font-extrabold flex items-center gap-1.5 text-emerald-800">
                <Check className="w-4 h-4 shrink-0" />
                <span>Đã copy báo cáo vào Clipboard! Hãy mở Zalo và Dán gửi thầy Công Tiến:</span>
              </div>
              <div className="bg-white/90 border border-emerald-200 rounded-xl px-3 py-2 font-mono text-[11px] text-[#1B263B] select-all break-words">
                {reportToast}
              </div>
            </div>
          )}

          {activeGame === 'home' && !accessState.isScopedStudent && (
            <div className="space-y-6">
              {/* Hero Banner */}
              <div className="bg-[#1B263B] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
                <div className="relative z-10 max-w-3xl space-y-3">
                  <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1 rounded-full text-xs font-bold text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" /> v5.0 (Full KNTT 8–12) • {visibleGames.length} Trò chơi GDPT 2018 – Kết nối tri thức
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                    Học Hóa học 8–12 qua {GAMES.length} trò chơi tương tác trực quan
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {lockedGradeNum !== null
                      ? `Tài khoản đang mở chế độ riêng cho ${getGradeLabel(String(lockedGradeNum))}. `
                      : 'Chọn khối lớp bên dưới để lọc nhanh học liệu (các game không thuộc lớp sẽ tự động ẩn). '}
                    {accessState.isGuestPreview ? (
                      <>
                        Đang truy cập ở <b className="text-amber-300">Chế độ Xem thử Công khai (Khách)</b>: trải nghiệm đầy đủ các trò chơi và học liệu KNTT theo chuẩn học sinh (không mở đáp án Giáo viên).
                      </>
                    ) : (
                      <>
                        Bật <b className="text-amber-300">Chế độ Giáo viên</b> trên thanh tiêu đề để nhảy nhanh bất kỳ bài nào kèm Gợi ý từng bước và Giải thích bản chất.
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Bộ lọc Khối lớp trên Trang chủ (tự ẩn Tất cả & lớp ngoài quyền khi lockedGrade != null) */}
              {visibleGradeFilters.length > 1 && (
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-slate-500 uppercase mr-1">Khối lớp:</span>
                  {visibleGradeFilters.map(gf => (
                    <button
                      key={gf.id}
                      onClick={() => handleGradeChange(gf.id)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                        gradeFilter === gf.id
                          ? 'bg-[#1B263B] text-white shadow-xs'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {gf.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Thanh Tiến độ cá nhân: Chuỗi ngày học, Huy hiệu chương, Ôn câu hay sai & Sao lưu ẩn danh */}
              <div
                data-testid="student-progress-bar"
                className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    data-testid="student-rank-badge"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#1B263B] text-amber-300 font-extrabold"
                  >
                    {chemRank.badge} {chemRank.title} · {studentProgress.xp} XP
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-50 border border-orange-200 text-[#E84A27] font-extrabold">
                    <Flame className="w-3.5 h-3.5" />
                    Chuỗi học: {studentProgress.streak} ngày
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-extrabold">
                    <Trophy className="w-3.5 h-3.5 text-amber-600" />
                    Huy hiệu: {earnedBadges.length} chương
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="wrong-review-toggle-btn"
                    onClick={() => {
                      setWrongReviewMode((v) => !v);
                      playSound('click', soundEnabled);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-extrabold border transition cursor-pointer flex items-center gap-1.5 ${
                      wrongReviewMode
                        ? 'bg-[#E84A27] text-white border-[#E84A27] shadow-xs'
                        : 'bg-orange-50 text-[#E84A27] border-orange-200 hover:bg-orange-100'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Ôn câu hay sai ({wrongItemIds.length} câu)</span>
                  </button>

                  <button
                    type="button"
                    data-testid="open-backup-modal-btn"
                    onClick={() => {
                      setBackupOpen(true);
                      playSound('click', soundEnabled);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-[#1B263B] hover:text-white text-[#1B263B] border border-slate-200 font-extrabold cursor-pointer transition"
                  >
                    💾 Sao lưu / Khôi phục mã ẩn danh
                  </button>
                </div>
              </div>

              {/* Nhiệm vụ hằng ngày & Phân tích điểm mạnh/yếu theo Chương */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div
                  data-testid="daily-quests-card"
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-extrabold text-xs uppercase tracking-wide text-[#1B263B] flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-[#E84A27]" />
                      <span>Nhiệm vụ hôm nay</span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">
                      {dailyQuests.filter(q => q.completed).length}/{dailyQuests.length} hoàn thành
                    </span>
                  </div>
                  <div className="space-y-2">
                    {dailyQuests.map((q) => {
                      const pct = Math.min(100, Math.round((q.current / Math.max(1, q.target)) * 100));
                      return (
                        <div
                          key={q.id}
                          className={`rounded-xl border px-3 py-2 text-xs ${
                            q.completed
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : 'bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-bold">
                            <span>{q.completed ? '✅ ' : ''}{q.title}</span>
                            <span className="shrink-0 text-[11px] font-extrabold text-amber-700">
                              +{q.xpReward} XP · {q.current}/{q.target}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${q.completed ? 'bg-emerald-500' : 'bg-[#E84A27]'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div
                  data-testid="topic-analytics-card"
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-extrabold text-xs uppercase tracking-wide text-[#1B263B]">
                      Phân tích điểm mạnh / yếu theo Chương
                    </div>
                    <span className="text-[11px] font-bold text-slate-500">
                      Cảnh báo &lt; 60% đúng
                    </span>
                  </div>
                  {visibleTopicAnalytics.length === 0 ? (
                    <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 text-xs text-slate-500 leading-relaxed">
                      Hãy hoàn thành vài câu hỏi để hệ thống tự động thống kê tỷ lệ đúng (%) từng chương và đề xuất phần <b>Cần củng cố</b>.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {visibleTopicAnalytics.slice(0, 6).map((row) => (
                        <div
                          key={row.key}
                          className={`rounded-xl border px-3 py-2 text-xs flex items-center justify-between gap-2 ${
                            row.needsReview
                              ? 'bg-rose-50/70 border-rose-200'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-extrabold text-[#1B263B] truncate" title={row.label}>
                              {row.grade ? `Lớp ${row.grade} · ` : ''}{row.label}
                            </div>
                            <div className="text-[11px] text-slate-600 mt-0.5 flex items-center gap-2">
                              <span className="font-bold tabular-nums">{row.accuracyPct}% ({row.correct}/{row.total} câu)</span>
                              {row.needsReview ? (
                                <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-extrabold text-[10px]">
                                  Cần củng cố
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                                  Vững
                                </span>
                              )}
                            </div>
                          </div>
                          {row.needsReview && (
                            <button
                              type="button"
                              onClick={() => {
                                const sortedForGrade = row.grade ? sortGamesByCurriculum(GAMES, row.grade) : visibleGames;
                                const targetGame = sortedForGrade.find(g => allowedItems.some(it => (
                                  it.gameId === g.id && (!row.grade || it.grade === row.grade) && it.chapterId === row.chapterId
                                ))) || visibleGames[0];
                                if (targetGame) {
                                  if (lockedGradeNum === null && row.grade) {
                                    setGradeFilter(String(row.grade));
                                  }
                                  setLessonFilter('all');
                                  setWrongReviewMode(false);
                                  setActiveGame(targetGame.id);
                                  playSound('click', soundEnabled);
                                }
                              }}
                              className="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#E84A27] hover:bg-orange-700 text-white font-extrabold text-[11px] cursor-pointer"
                            >
                              Luyện ngay
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {wrongReviewMode && visibleGames.length === 0 && (
                <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6 text-center space-y-2">
                  <div className="font-black text-emerald-900 text-sm sm:text-base">
                    Hiện không còn câu nào trong danh sách hay sai của bộ lọc này!
                  </div>
                  <p className="text-xs text-emerald-800">
                    Mỗi câu sai khi trả lời đúng 2 lần liên tiếp sẽ tự động được gỡ khỏi danh sách ôn tập.
                  </p>
                  <button
                    type="button"
                    onClick={() => setWrongReviewMode(false)}
                    className="bg-[#1B263B] text-white text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    Quay lại toàn bộ trò chơi
                  </button>
                </div>
              )}

              {/* Lưới các trò chơi khả dụng */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {visibleGames.map((g, idx) => {
                  const Icon = g.icon;
                  const count = gameCounts[g.id] || 0;
                  const displayNum = idx + 1;
                  return (
                    <div
                      key={g.id}
                      onClick={() => { setActiveGame(g.id); playSound('click', soundEnabled); }}
                      className="bg-white rounded-2xl p-5 border-2 border-slate-200 hover:border-[#E84A27] hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-4 shadow-xs"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="w-11 h-11 rounded-2xl bg-[#1B263B] text-white flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              {count} bài
                            </span>
                            {g.badgeTag && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-100 text-amber-800">
                                {g.badgeTag}
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-[11px] font-bold text-[#E84A27] uppercase">
                            {gradeProgressMap[g.id]?.earliestChapterLabel || g.levelTag}
                          </div>
                          <h3 className="font-extrabold text-base text-[#1B263B] mt-0.5">{displayNum}. {getGameTitle(g)}</h3>
                          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{g.desc}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-extrabold text-[#1B263B]">
                        <span>Vào chơi ngay</span>
                        <ArrowRight className="w-4 h-4 text-[#E84A27]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeGame !== 'home' && (
            <div className="space-y-3">
              {/* Thanh chuyển đổi Luyện tập thường <-> Thử thách Tốc độ 60s / 90s */}
              <div
                data-testid="speedrun-mode-bar"
                className="bg-white rounded-2xl p-3 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="speedrun-normal-btn"
                    onClick={stopSpeedrunToNormal}
                    className={`px-3 py-1.5 rounded-xl font-extrabold border cursor-pointer transition ${
                      speedrun.phase === 'idle'
                        ? 'bg-[#1B263B] text-white border-[#1B263B]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Luyện tập thường
                  </button>
                  <button
                    type="button"
                    data-testid="speedrun-start-60-btn"
                    onClick={() => startSpeedrunMode(60)}
                    className={`px-3 py-1.5 rounded-xl font-extrabold border cursor-pointer flex items-center gap-1 transition ${
                      speedrun.phase === 'running' && speedrun.durationSec === 60
                        ? 'bg-[#E84A27] text-white border-[#E84A27]'
                        : 'bg-amber-50 text-[#1B263B] border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-[#E84A27]" />
                    <span>⚡ Tốc độ 60s</span>
                  </button>
                  <button
                    type="button"
                    data-testid="speedrun-start-90-btn"
                    onClick={() => startSpeedrunMode(90)}
                    className={`px-3 py-1.5 rounded-xl font-extrabold border cursor-pointer flex items-center gap-1 transition ${
                      speedrun.phase === 'running' && speedrun.durationSec === 90
                        ? 'bg-[#E84A27] text-white border-[#E84A27]'
                        : 'bg-amber-50 text-[#1B263B] border-amber-200 hover:bg-amber-100'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-[#E84A27]" />
                    <span>⚡ Tốc độ 90s</span>
                  </button>
                </div>

                {speedrun.phase === 'running' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      data-testid="speedrun-timer"
                      className={`px-2.5 py-1 rounded-xl font-black tabular-nums border ${
                        speedrun.remainingSec <= 10
                          ? 'bg-rose-100 border-rose-300 text-rose-800 animate-pulse'
                          : 'bg-[#1B263B] border-[#1B263B] text-amber-300'
                      }`}
                    >
                      ⏱ {speedrun.remainingSec}s
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 font-extrabold">
                      Combo ×{getComboMultiplier(speedrun.combo)} ({speedrun.combo})
                    </span>
                    <span className="px-2.5 py-1 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-extrabold tabular-nums">
                      {speedrun.points} điểm · {speedrun.correctCount}/{speedrun.totalCount} đúng
                    </span>
                    <button
                      type="button"
                      data-testid="speedrun-finish-btn"
                      onClick={() => setSpeedrun(prev => buildFinishedSpeedrunState(prev))}
                      className="px-2.5 py-1 rounded-xl bg-[#E84A27] hover:bg-orange-700 text-white font-extrabold cursor-pointer"
                    >
                      Kết thúc & lấy mã
                    </button>
                  </div>
                )}
              </div>

              {speedrun.phase === 'finished' && (
                <div
                  data-testid="speedrun-result-card"
                  className="bg-gradient-to-br from-[#1B263B] to-slate-800 text-white rounded-2xl p-4 sm:p-5 border-2 border-amber-400 shadow-lg space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        Kết quả Thử thách Tốc độ ({speedrun.durationSec} giây)
                      </div>
                      <div className="text-lg font-black mt-0.5">
                        {speedrun.correctCount}/{speedrun.totalCount} câu đúng · {speedrun.points} điểm tốc độ · Max Combo ×{getComboMultiplier(speedrun.maxCombo)}
                      </div>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-amber-400 text-[#1B263B] font-black text-base tabular-nums">
                      Thang 10: {speedrun.totalCount > 0 ? ((speedrun.correctCount / speedrun.totalCount) * 10).toFixed(1) : '0.0'}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={speedrunStudentName}
                      onChange={(e) => setSpeedrunStudentName(e.target.value)}
                      placeholder="Nhập tên của em để hiện trên BXH lớp (tùy chọn)..."
                      className="flex-1 rounded-xl bg-slate-900/70 border border-slate-600 px-3 py-2 text-xs font-bold text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                    />
                    <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 font-mono text-xs font-extrabold text-amber-300 select-all">
                      {speedrun.code}
                    </div>
                    <button
                      type="button"
                      data-testid="speedrun-copy-code-btn"
                      onClick={async () => {
                        const cleanName = speedrunStudentName.trim() || 'Học sinh';
                        const payload = `[ChemGames Hub] ${cleanName} | ${speedrun.code}`;
                        const ok = await copyTextToClipboard(payload);
                        if (ok) {
                          setSpeedrunCopied(true);
                          setTimeout(() => setSpeedrunCopied(false), 2500);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-[#E84A27] hover:bg-orange-600 text-white font-extrabold text-xs cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                    >
                      {speedrunCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{speedrunCopied ? 'Đã copy mã gửi lớp!' : 'Copy mã gửi Zalo / Meet'}</span>
                    </button>
                  </div>
                </div>
              )}

              <ErrorBoundary
                key={`${activeGame}_${gameRetryKey}`}
                resetKey={`${activeGame}_${gameRetryKey}`}
                label={getGameTitle(currentGameMeta)}
                onReset={() => setGameRetryKey(k => k + 1)}
                onBackHome={accessState.isScopedStudent ? null : () => setActiveGame('home')}
              >
              <Suspense fallback={<GameLoadingFallback title={getGameTitle(currentGameMeta)} />}>
                {activeGame === 'lewis' && (
                  <LewisGame
                    items={filteredByGame.lewis}
                    initialNavigation={lewisNavTarget}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'balance' && (
                  <BalanceGame
                    items={filteredByGame.balance}
                    allAllowedItems={allowedItems.filter(it => it.gameId === 'balance')}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'ir' && (
                  <IRGame items={filteredByGame.ir} {...commonGameProps} />
                )}
                {activeGame === 'isomer' && (
                  <IsomerGame items={filteredByGame.isomer} {...commonGameProps} />
                )}
                {activeGame === 'nomenclature' && (
                  <NomenclatureGame
                    items={filteredByGame.nomenclature}
                    onBackHome={accessState.isScopedStudent ? null : () => setActiveGame('home')}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'hybridization' && (
                  <HybridizationGame items={filteredByGame.hybridization} {...commonGameProps} />
                )}
                {activeGame === 'bingo' && (
                  <BingoGame items={filteredByGame.bingo} {...commonGameProps} />
                )}
                {activeGame === 'drill' && (
                  <DrillGame items={filteredByGame.drill} {...commonGameProps} />
                )}
                {activeGame === 'orbital' && (
                  <OrbitalGame items={filteredByGame.orbital} {...commonGameProps} />
                )}
                {activeGame === 'lab' && (
                  <LabGame items={filteredByGame.lab} {...commonGameProps} />
                )}
                {activeGame === 'electro_eq' && (
                  <ElectroEqGame items={filteredByGame.electro_eq} {...commonGameProps} />
                )}
                {activeGame === 'mole' && (
                  <MoleGame items={filteredByGame.mole} {...commonGameProps} />
                )}
                {activeGame === 'metal' && (
                  <MetalGame items={filteredByGame.metal} {...commonGameProps} />
                )}
                {activeGame === 'periodic_trend' && (
                  <PeriodicTrendGame items={filteredByGame.periodic_trend} {...commonGameProps} />
                )}
                {activeGame === 'intermolecular' && (
                  <IntermolecularGame
                    items={filteredByGame.intermolecular}
                    onOpenHBondModel={
                      !accessState.isScopedStudent || !accessState.allowedGame || accessState.allowedGame === 'lewis'
                        ? (presetId = 'hbond_etoh_h2o') => {
                            setLewisNavTarget({ tab: 'hbond', presetId, ts: Date.now() });
                            setActiveGame('lewis');
                            playSound('click', soundEnabled);
                          }
                        : null
                    }
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'thermo_kinetics' && (
                  <ThermoKineticsGame items={filteredByGame.thermo_kinetics} {...commonGameProps} />
                )}
              </Suspense>
            </ErrorBoundary>
            </div>
          )}

          {!accessState.isTeacher && activeGame !== 'home' && (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                data-testid="raise-hand-btn"
                onClick={handleToggleRaiseHand}
                className={`px-3.5 py-2 rounded-full text-xs font-extrabold border-2 shadow-xs cursor-pointer flex items-center gap-1.5 transition ${
                  studentHandRaised
                    ? 'bg-amber-400 border-amber-500 text-[#1B263B] animate-pulse'
                    : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-50'
                }`}
                title="Báo hiệu cho giáo viên biết bạn cần hỗ trợ ở câu này"
              >
                <span>✋ {studentHandRaised ? 'Đã giơ tay (Bấm để hạ)' : 'Giơ tay / Cần hỗ trợ'}</span>
              </button>
              {allowStudentAnnotate && (
                <button
                  type="button"
                  data-testid="student-point-issue-btn"
                  onClick={() => setAnnotateEnabled((v) => !v)}
                  className={`px-3.5 py-2 rounded-full text-xs font-extrabold border-2 shadow-xs cursor-pointer flex items-center gap-1.5 transition ${
                    annotateEnabled
                      ? 'bg-[#E84A27] border-[#E84A27] text-white'
                      : 'bg-[#1B263B] border-[#1B263B] text-white hover:bg-[#E84A27]'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>{annotateEnabled ? 'Đang bật bút chỉ chỗ sai' : 'Bật bút chỉ chỗ chưa hiểu'}</span>
                </button>
              )}
            </div>
          )}

          {accessState.isScopedStudent && activeGame !== 'home' && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-xs">
              <div className="text-xs font-bold text-slate-600">
                Hoàn thành bài tập? Bấm nút bên cạnh để copy báo cáo ({sessionStats.correctCount}/{sessionStats.doneCount} câu) gửi thầy Công Tiến qua Zalo.
              </div>
              <button
                type="button"
                data-testid="submit-zalo-bottom-btn"
                onClick={handleSubmitZaloReport}
                className="bg-[#E84A27] hover:bg-[#d13f1e] text-white text-xs font-extrabold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1.5 shadow-xs transition ml-auto"
              >
                <Send className="w-3.5 h-3.5" /> 📤 Nộp kết quả cho thầy
              </button>
            </div>
          )}
          </div>
        </main>
        </TeacherSessionContext.Provider>

        <footer className="px-4 sm:px-6 py-3 border-t border-slate-200/80 bg-white/70 flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold text-slate-400">
          <span>design by: <span className="font-bold text-slate-500">CongTien99</span></span>
          <span aria-hidden="true">•</span>
          <button
            type="button"
            data-testid="open-user-guide-btn"
            onClick={() => { setGuideOpen(true); playSound('click', soundEnabled); }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-[#1B263B] hover:text-white text-[#1B263B] font-extrabold text-[11px] transition cursor-pointer border border-slate-200"
          >
            <BookOpen className="w-3 h-3" />
            <span>📖 Hướng dẫn sử dụng (HDSD)</span>
          </button>
        </footer>
      </div>
    </div>

    {/* Mô hình 3D & Thí nghiệm tương tác (z-[38] nằm dưới Bút giảng bài & Laser z-40 để chỉ trực tiếp lên mô hình) */}
    {chem3dOpen && (
      <Suspense fallback={null}>
        <Chem3DViewerModal
          open={chem3dOpen}
          model={active3DModel}
          libraryMode={chem3dLibraryMode}
          initialGrade={gradeFilter}
          externalSyncState={externalChem3DState}
          onSyncStateChange={handleChem3DSyncChange}
          onClose={() => {
            setChem3dOpen(false);
            if (accessState.isTeacher) {
              liveSessionRef.current?.sendChem3D({ open: false }, { immediate: true });
            }
          }}
        />
      </Suspense>
    )}

    {/* Lớp phủ Bút vẽ & Laser Pointer toàn màn hình ứng dụng (trên Sidebar/Header z-30, dưới các Modal z-50) */}
    <Suspense fallback={null}>
      <ChemAnnotateOverlay
        contentRef={annotateContentRef}
        questionId={activeAnnotateQuestionId}
        enabled={annotateEnabled && canUseAnnotateButton}
        onToggleEnabled={setAnnotateEnabled}
        author={annotateAuthor}
        liveSyncStatus={liveSyncStatus}
        onEmitStroke={onAnnotateEmit}
        externalStroke={externalAnnotateStroke}
        onRaiseHandSync={(evt) => {
          if (evt?.meta?.active) {
            setRaisedHandAlert(evt);
          } else {
            setRaisedHandAlert(null);
          }
        }}
        onAllowStudentDrawSync={(allowed) => {
          setAllowStudentAnnotate(Boolean(allowed));
          if (!allowed && !accessState.isTeacher && !accessState.isGuestPreview) {
            setAnnotateEnabled(false);
          }
        }}
        externalRaiseHandTrigger={raiseHandEventTrigger}
        externalAllowStudentDrawEvent={allowDrawEventTrigger}
      />
    </Suspense>

    <SessionRecapModal
      open={recapOpen && accessState.isTeacher}
      onClose={() => setRecapOpen(false)}
      mistakes={sessionMistakes}
      sessionStats={sessionStats}
      gradeLabel={gradeFilter !== 'all' ? getGradeLabel(gradeFilter) : ''}
      gameTitle={getGameTitle(currentGameMeta) || 'ChemGames Hub'}
      sessionStartMs={sessionStartMs}
      onClearMistakes={() => setSessionMistakes([])}
      onCopyComment={(txt) => copyTextToClipboard(txt, 'Copy nhận xét chốt lỗi gửi Zalo:')}
    />

    <WorksheetPrintModal
      open={worksheetOpen && accessState.isTeacher && activeGame !== 'home'}
      onClose={() => setWorksheetOpen(false)}
      items={worksheetItems}
      gameTitle={getGameTitle(currentGameMeta) || 'ChemGames Hub'}
      gradeLabel={gradeFilter !== 'all' ? getGradeLabel(gradeFilter) : ''}
    />

    <UserGuideModal
      open={guideOpen}
      onClose={() => setGuideOpen(false)}
      isTeacher={Boolean(accessState.isTeacher)}
    />

    {periodicTableOpen && (
      <Suspense fallback={null}>
        <PeriodicTableModal
          open={periodicTableOpen}
          onClose={() => setPeriodicTableOpen(false)}
        />
      </Suspense>
    )}

    {toolkitOpen && (
      <Suspense fallback={null}>
        <ChemToolkitModal
          open={toolkitOpen}
          onClose={() => setToolkitOpen(false)}
        />
      </Suspense>
    )}

    {backupOpen && (
      <ProgressBackupModal
        open={backupOpen}
        onClose={() => setBackupOpen(false)}
        progress={studentProgress}
        badges={earnedBadges}
        onRestoreProgress={(nextProgress) => {
          const saved = saveStudentProgress(nextProgress);
          setStudentProgress(saved);
        }}
      />
    )}
    </>
  );
}

export default function App({
  initialAccess = null,
  onAnnotateEmit = null,
  externalAnnotateStroke = null,
}) {
  return (
    <WorksheetProvider>
      <AppShell
        initialAccess={initialAccess}
        onAnnotateEmit={onAnnotateEmit}
        externalAnnotateStroke={externalAnnotateStroke}
      />
    </WorksheetProvider>
  );
}
