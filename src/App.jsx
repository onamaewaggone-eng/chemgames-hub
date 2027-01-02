import React, { useState, useMemo, useCallback, useEffect, useRef, Suspense, lazy } from 'react';
import {
  Home, Volume2, VolumeX, Trophy, Flame, Menu as MenuIcon, X, Sparkles,
  ArrowRight, Atom, Filter, GraduationCap, Copy, Check, LogOut, Clock, Send,
  Printer, ClipboardList, BookOpen, Table2, RotateCcw, PenTool, Zap, FlaskConical, Layers,
  Hand, Box, Link2, Pin, CheckCircle2, KeyRound, Play, Pause,
} from './components/Icons';
import { Button, Chip, Card, Menu } from './components/shared/UiKit';
import ChemText from './components/shared/ChemText';
import ModalShell from './components/shared/ModalShell';
import { RoomCodeGeneratorPanel } from './components/SharedUI';
import { FEATURES } from './config/features';
import {
  ALL_DATA,
  filterVisibleItems,
  CURRICULUM_TREE,
  GAMES,
  ALL_TAB_GAME_IDS,
  GRADE_FILTERS,
  findLessonById,
  getChaptersByGrade,
  sortItemsByCurriculum,
  sortGamesByCurriculum,
  getGameCurriculumProgress,
  getGameDisplayShort,
} from './data';
import { DATA_HALOGEN_PRACTICE } from './data/halogenPracticeData';
import { DATA_BALANCE_SYMBOLIC } from './data/balancingData';
import { playSound, useGameTimer } from './utils/helpers';
import { docChuyenDong, datChuyenDong } from './utils/chuyenDong';
import {
  resolveAccessState,
  unlockWithTeacherCode,
  unlockWithCredentials,
  unlockWithRoomCode,
  logoutTeacherAccess,
  exitAccessSession,
  clearRoomSessionStorage,
  cleanupLegacyAccessStorage,
  buildAccessResult,
  formatStudentZaloReport,
  formatRoomCode,
  formatVietnamExpiryShort,
  readTimedCode,
  decodeRoomCode,
  ROOM_EXPIRED_MSG,
} from './utils/accessControl';
import { roomNow, syncRoomClock } from './utils/gioMayChu';
import {
  detectAndNormalizeTeacherUrl,
  readPersistedTeacherMode,
  writePersistedTeacherMode,
  stripTeacherParamFromUrl,
} from './utils/teacherModePersist';
import {
  taoPhamVi,
  duocXemPhamVi,
  formatPhamViLabel,
  resolveStudentNavSync,
  isTeacherViewInRoomScope,
} from './utils/phamVi';
import { recordAttemptMeta } from './utils/luuBaiLam';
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
import KHO_DATA from './data/kho/kho.json';
import KHO_11_DATA from './data/kho/kho11.json';
import KHO_12_DATA from './data/kho/kho12.json';
import { WorksheetProvider, TeacherSessionContext, useActiveWorksheetItems, useActiveQuestionId } from './utils/worksheetContext';

const KHO_ALL_HERO = [...KHO_DATA, ...KHO_11_DATA, ...KHO_12_DATA];
const KHO_HERO_STATS = {
  bai: KHO_ALL_HERO.length,
  congThuc: KHO_ALL_HERO.reduce((s, b) => s + (b.congThuc?.length || 0), 0),
  baiTap: KHO_ALL_HERO.reduce((s, b) => s + (b.baiTap?.length || 0), 0),
  bay: KHO_ALL_HERO.reduce((s, b) => s + (b.bay?.length || 0), 0),
};

const PeriodicTableModal = lazy(() => import('./components/PeriodicTableModal'));
const ChemToolkitModal = lazy(() => import('./components/ChemToolkitModal'));
const Chem3DViewerModal = lazy(() => import('./components/Chem3DViewerModal'));
const ChemAnnotateOverlay = lazy(() => import('./components/ChemAnnotateOverlay'));
const KhoKienThuc = lazy(() => import('./components/KhoKienThuc'));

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
const AtomBuildGame = lazy(() => import('./components/games/AtomBuildGame'));
const ValenceGame = lazy(() => import('./components/games/ValenceGame'));
const ReactCheckGame = lazy(() => import('./components/games/ReactCheckGame'));
const ClassifyGame = lazy(() => import('./components/games/ClassifyGame'));
const ReactionChainGame = lazy(() => import('./components/games/ReactionChainGame'));
const HocTabGame = lazy(() => import('./components/games/HocTabGame'));

function getInitialParam(key, fallback, allowed) {
  if (typeof window === 'undefined') return fallback;
  const val = new URLSearchParams(window.location.search).get(key);
  if (!val) return fallback;
  if (allowed && !allowed.includes(val)) return fallback;
  return val;
}

function GameLoadingFallback({ title }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center shadow-xs space-y-3 my-4">
      <div className="w-10 h-10 mx-auto rounded-full border-4 border-slate-200 border-t-[#E84A27] animate-spin" />
      <div className="text-sm font-bold text-[#1B263B]">
        Đang tải mô-đun {title || 'trò chơi'}...
      </div>
      <div className="text-xs text-slate-600">Vui lòng chờ trong giây lát</div>
    </div>
  );
}

const TEACHER_TIMER_PREF_KEY = 'chemgames_teacher_timer_pref_v1';

function readSavedTeacherTimerPref() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return { min: 5, sec: 0 };
    const raw = window.localStorage.getItem(TEACHER_TIMER_PREF_KEY);
    if (!raw) return { min: 5, sec: 0 };
    const parsed = JSON.parse(raw);
    const min = Math.max(0, Math.min(90, Math.floor(Number(parsed?.min) || 0)));
    const sec = Math.max(0, Math.min(59, Math.floor(Number(parsed?.sec) || 0)));
    return { min, sec };
  } catch {
    return { min: 5, sec: 0 };
  }
}

function writeSavedTeacherTimerPref(min, sec) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      TEACHER_TIMER_PREF_KEY,
      JSON.stringify({
        min: Math.max(0, Math.min(90, Math.floor(Number(min) || 0))),
        sec: Math.max(0, Math.min(59, Math.floor(Number(sec) || 0))),
      }),
    );
  } catch {
    /* ignore */
  }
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
  const [accessState, setAccessState] = useState(() => {
    if (initialAccess) {
      return buildAccessResult({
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
        studentName: initialAccess.studentName ?? '',
        needPin: Boolean(initialAccess.needPin),
        noticeMessage: initialAccess.noticeMessage ?? '',
        prefillStudentName: initialAccess.prefillStudentName ?? '',
        roomKeys: initialAccess.roomKeys ?? '',
        teacherLoginRequested: Boolean(initialAccess.teacherLoginRequested),
      });
    }
    cleanupLegacyAccessStorage();
    const base = resolveAccessState();
    const urlHasTeacher = detectAndNormalizeTeacherUrl();
    const persistedTeacher = readPersistedTeacherMode();
    const urlParamsInit =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search || '') : null;
    const isExplicitJoinRoute =
      typeof window !== 'undefined' &&
      (/\/join\/?$/i.test(window.location.pathname || '') ||
        Boolean(urlParamsInit?.has('k')) ||
        Boolean(urlParamsInit?.has('ten')));
    const isExplicitTeacherLoginUrl = Boolean(urlParamsInit?.get('giaovien') === '1');
    if (
      !base.isGuestPreview &&
      !base.isScopedStudent &&
      !base.isRoomStudent &&
      !base.legacyLinkBlocked &&
      (urlHasTeacher || (persistedTeacher && !isExplicitJoinRoute && !isExplicitTeacherLoginUrl))
    ) {
      writePersistedTeacherMode(true);
      return buildAccessResult({ isTeacher: true, isLocked: false });
    }
    return base;
  });

  // Cấu hình phân quyền khối lớp chuẩn bị sẵn cho Auth (mặc định mở tất cả các lớp 7–12)
  const [userAccess] = useState(() => ({
    role: initialAccess?.role ?? 'teacher',
    lockedGrade: initialAccess?.lockedGrade ?? null,
    allowedGrades: Array.isArray(initialAccess?.allowedGrades) && initialAccess.allowedGrades.length > 0
      ? initialAccess.allowedGrades.map(Number)
      : [7, 8, 9, 10, 11, 12],
  }));

  const scopedGradeNum =
    (accessState.isScopedStudent || accessState.isRoomStudent) && accessState.allowedGrade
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

  const [activeSubTab, setActiveSubTab] = useState(() => getInitialParam('tab', ''));

  const [teacherMode, setTeacherMode] = useState(() => {
    if (accessState.isScopedStudent || accessState.isGuestPreview || accessState.isRoomStudent) {
      return false;
    }
    if (initialAccess) {
      return getInitialParam('teacher', '0', ['0', '1']) === '1';
    }
    return (
      detectAndNormalizeTeacherUrl() ||
      readPersistedTeacherMode() ||
      getInitialParam('teacher', '0', ['0', '1']) === '1'
    );
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [motionEnabled, setMotionEnabled] = useState(() => docChuyenDong());
  const handleToggleMotion = useCallback(() => {
    setMotionEnabled((prev) => {
      const next = !prev;
      datChuyenDong(next);
      return next;
    });
    playSound('click', soundEnabled);
  }, [soundEnabled]);
  const [totalScore, setTotalScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [gameRetryKey, setGameRetryKey] = useState(0);
  const [lewisNavTarget, setLewisNavTarget] = useState(() => {
    const initGame = getInitialParam('game', 'home', ['home', ...GAMES.map(g => g.id)]);
    const initTab = getInitialParam('tab', '');
    if (initGame === 'lewis' && initTab) {
      return { tab: initTab, ts: 1 };
    }
    return null;
  });
  const sidebarNavRef = useRef(null);
  const [canScrollMoreSidebar, setCanScrollMoreSidebar] = useState(false);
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
  const [khoOpen, setKhoOpen] = useState(false);
  const [pendingKhoTarget, setPendingKhoTarget] = useState(null);
  const [periodicTableOpen, setPeriodicTableOpen] = useState(false);
  const [toolkitOpen, setToolkitOpen] = useState(false);
  const [chem3dOpen, setChem3dOpen] = useState(false);
  const [chem3dLibraryMode, setChem3dLibraryMode] = useState(false);
  const [active3DModel, setActive3DModel] = useState(null);
  const [externalChem3DState, setExternalChem3DState] = useState(null);
  const [syncedStepReveal, setSyncedStepReveal] = useState(null);
  const [backupOpen, setBackupOpen] = useState(false);
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [question3DModel, setQuestion3DModel] = useState(null);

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
  const [theoryFullscreenCount, setTheoryFullscreenCount] = useState(0);
  const isTheoryFullscreen = theoryFullscreenCount > 0;
  const handleFullscreenTheoryChange = useCallback((active) => {
    setTheoryFullscreenCount((c) => Math.max(0, c + (active ? 1 : -1)));
  }, []);
  const handleToggleAnnotateFromTheory = useCallback((next) => {
    setAnnotateEnabled((v) => (typeof next === 'boolean' ? next : !v));
  }, []);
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
  // Mặc định TẮT đồng bộ bên giáo viên (chỉ bật khi thầy chủ động bấm); học sinh mặc định nhận đồng bộ trong phạm vi phòng
  const [followTeacherNav, setFollowTeacherNav] = useState(() => !accessState.isTeacher);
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
  const annotateRemoteReceiverRef = useRef(null);
  const annotatePendingRemoteRef = useRef([]);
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

  const isStudentView = Boolean(
    (accessState.isRoomStudent || accessState.isScopedStudent) && !effectiveTeacherMode,
  );
  const isRoomCodeStudent = Boolean(accessState.roomCode || accessState.isRoomStudent);

  // Khi link cũ bị khóa hoặc mã hết hạn: đưa URL về /join thay vì "/"
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (accessState.isLocked && (accessState.legacyLinkBlocked || accessState.isExpired)) {
      const path = String(window.location.pathname || '/');
      if (!/^\/join\/?$/i.test(path) || window.location.search) {
        window.history.replaceState(null, '', '/join');
      }
    }
  }, [accessState.isLocked, accessState.legacyLinkBlocked, accessState.isExpired]);

  const handlePracticeFromKho = useCallback(
    ({ grade, gameId, mode, subTab, lessonId, bai, chuong } = {}) => {
      if (!gameId) return;
      setKhoOpen(false);
      setWrongReviewMode(false);
      if (grade && lockedGradeNum === null) {
        setGradeFilter(String(grade));
      }
      setActiveSubTab(subTab || '');
      setPendingKhoTarget({ grade, gameId, mode: mode || null, lessonId, bai, chuong, ts: Date.now() });
      setActiveGame(gameId);
      playSound('click', soundEnabled);
    },
    [lockedGradeNum, soundEnabled],
  );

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

  // Sync URL (?grade=...&game=...&tab=...&lesson=...) bằng history.replaceState, giữ nguyên tham số key/lock/sig
  useEffect(() => {
    if (typeof window === 'undefined' || accessState.isLocked) return;
    const params = new URLSearchParams(window.location.search);

    if (activeGame && activeGame !== 'home') params.set('game', activeGame);
    else params.delete('game');

    if (activeGame && activeGame !== 'home' && activeSubTab) params.set('tab', activeSubTab);
    else params.delete('tab');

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
  }, [activeGame, activeSubTab, gradeFilter, lessonFilter, effectiveTeacherMode, lockedGradeNum, accessState.isLocked]);

  const wrongItemIds = useMemo(() => getWrongItemIds(studentProgress), [studentProgress]);
  const activeWrongFilterKey = wrongReviewMode ? wrongItemIds.join('|') : '';
  const activeWrongIdSet = useMemo(
    () => (activeWrongFilterKey ? new Set(activeWrongFilterKey.split('|')) : null),
    [activeWrongFilterKey],
  );
  const streakRef = useRef(streak);
  streakRef.current = streak;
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

  // Phạm vi hiển thị dùng chung cho toàn ứng dụng: với học sinh CHỈ lấy từ mã phòng đã kiểm tra,
  // không lấy từ gradeFilter, lessonFilter hay tin đồng bộ.
  const phamVi = useMemo(
    () =>
      taoPhamVi({
        isTeacher: Boolean(accessState.isTeacher || effectiveTeacherMode),
        grade:
          accessState.isRoomStudent || accessState.isScopedStudent
            ? accessState.allowedGrade || 'all'
            : 'all',
        chapterIds: accessState.isRoomStudent ? accessState.roomChapterIds || [] : [],
      }),
    [
      accessState.isTeacher,
      effectiveTeacherMode,
      accessState.isRoomStudent,
      accessState.isScopedStudent,
      accessState.allowedGrade,
      accessState.roomChapterIds,
    ],
  );

  // Học liệu hợp lệ theo phân quyền (lockedGrade / allowedGrades / mã phòng)
  const allowedItems = useMemo(() => {
    return sortItemsByCurriculum(
      ALL_DATA.filter((item) => {
        const gradeOk =
          lockedGradeNum !== null
            ? item.grade === lockedGradeNum
            : effectiveAllowedGrades.includes(item.grade);
        if (!gradeOk) return false;
        if (!duocXemPhamVi(phamVi, { grade: item.grade, chapterId: item.chapterId })) return false;
        return true;
      }),
    );
  }, [lockedGradeNum, effectiveAllowedGrades, phamVi]);

  const allowedItemsRef = useRef(allowedItems);
  allowedItemsRef.current = allowedItems;
  const accessStateRef = useRef(accessState);
  accessStateRef.current = accessState;

  // Nếu đang mở URL có ?game= hoặc ?grade= ngoài phạm vi phòng thì khóa về phạm vi phòng
  useEffect(() => {
    if (accessState.isRoomStudent) {
      if (accessState.allowedGrade && gradeFilter !== String(accessState.allowedGrade)) {
        setGradeFilter(String(accessState.allowedGrade));
      }
      if (accessState.allowedGame && activeGame !== accessState.allowedGame) {
        setActiveGame(accessState.allowedGame);
        return;
      }
    }
    if (activeGame === 'home' || accessState.isScopedStudent) return;
    const hasAny = allowedItems.some((item) => item.gameId === activeGame);
    if (!hasAny) setActiveGame('home');
  }, [
    activeGame,
    allowedItems,
    accessState.isScopedStudent,
    accessState.isRoomStudent,
    accessState.allowedGame,
    accessState.allowedGrade,
    gradeFilter,
  ]);

  const filteredByGame = useMemo(() => {
    const map = {};
    GAMES.forEach(g => {
      const list = sortItemsByCurriculum(
        allowedItems.filter(item => {
          if (item.gameId !== g.id) return false;
          if (lockedGradeNum !== null) return item.grade === lockedGradeNum;
          if (gradeFilter !== 'all' && String(item.grade) !== gradeFilter) return false;
          if (wrongReviewMode && (!activeWrongIdSet || !activeWrongIdSet.has(item.id))) return false;
          return true;
        }),
      );
      map[g.id] = list;
    });
    return map;
  }, [
    allowedItems,
    gradeFilter,
    lockedGradeNum,
    wrongReviewMode,
    activeWrongIdSet,
  ]);

  const handleGradeChange = (g, fromSidebar = false) => {
    if (lockedGradeNum !== null && g !== String(lockedGradeNum)) return;
    setGradeFilter(g);
    setLessonFilter('all');
    if (fromSidebar && g !== 'all' && desktopSidebarHoverAsideRef.current) {
      clearDesktopSidebarTimers();
      setDesktopSidebarOpen(true);
    }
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

  // ==================== THANH BÊN TRÁI TỰ ẨN (DESKTOP >= lg) ====================
  const isDesktopSidebarAutoHide = !isStudentView && (activeGame !== 'home' || gradeFilter !== 'all');
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(false);
  const [isNativeFullscreen, setIsNativeFullscreen] = useState(() => (
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false
  ));
  const isSidebarButtonHidden = isStudentView || isRoomCodeStudent || isTheoryFullscreen || isNativeFullscreen;

  const desktopSidebarOpenTimerRef = useRef(null);
  const desktopSidebarCloseTimerRef = useRef(null);
  const desktopSidebarBtnRef = useRef(null);
  const desktopSidebarAsideRef = useRef(null);
  const desktopSidebarHoverBtnRef = useRef(false);
  const desktopSidebarHoverAsideRef = useRef(false);

  const clearDesktopSidebarTimers = useCallback(() => {
    if (desktopSidebarOpenTimerRef.current) {
      clearTimeout(desktopSidebarOpenTimerRef.current);
      desktopSidebarOpenTimerRef.current = null;
    }
    if (desktopSidebarCloseTimerRef.current) {
      clearTimeout(desktopSidebarCloseTimerRef.current);
      desktopSidebarCloseTimerRef.current = null;
    }
  }, []);

  const closeDesktopSidebarNow = useCallback(() => {
    clearDesktopSidebarTimers();
    desktopSidebarHoverBtnRef.current = false;
    desktopSidebarHoverAsideRef.current = false;
    setDesktopSidebarOpen(false);
  }, [clearDesktopSidebarTimers]);

  const scheduleDesktopSidebarClose = useCallback(() => {
    if (desktopSidebarOpenTimerRef.current) {
      clearTimeout(desktopSidebarOpenTimerRef.current);
      desktopSidebarOpenTimerRef.current = null;
    }
    if (desktopSidebarCloseTimerRef.current) {
      clearTimeout(desktopSidebarCloseTimerRef.current);
    }
    desktopSidebarCloseTimerRef.current = setTimeout(() => {
      desktopSidebarCloseTimerRef.current = null;
      if (!desktopSidebarHoverBtnRef.current && !desktopSidebarHoverAsideRef.current) {
        setDesktopSidebarOpen(false);
      }
    }, 300);
  }, []);

  const handleDesktopSidebarBtnEnter = useCallback(() => {
    desktopSidebarHoverBtnRef.current = true;
    if (desktopSidebarCloseTimerRef.current) {
      clearTimeout(desktopSidebarCloseTimerRef.current);
      desktopSidebarCloseTimerRef.current = null;
    }
    if (annotateEnabled) return;
    if (desktopSidebarOpenTimerRef.current) {
      clearTimeout(desktopSidebarOpenTimerRef.current);
    }
    desktopSidebarOpenTimerRef.current = setTimeout(() => {
      desktopSidebarOpenTimerRef.current = null;
      setDesktopSidebarOpen(true);
    }, 120);
  }, [annotateEnabled]);

  const handleDesktopSidebarBtnLeave = useCallback(() => {
    desktopSidebarHoverBtnRef.current = false;
    scheduleDesktopSidebarClose();
  }, [scheduleDesktopSidebarClose]);

  const handleDesktopSidebarBtnClick = useCallback(() => {
    clearDesktopSidebarTimers();
    setDesktopSidebarOpen((v) => !v);
  }, [clearDesktopSidebarTimers]);

  const handleDesktopSidebarAsideEnter = useCallback(() => {
    desktopSidebarHoverAsideRef.current = true;
    if (desktopSidebarCloseTimerRef.current) {
      clearTimeout(desktopSidebarCloseTimerRef.current);
      desktopSidebarCloseTimerRef.current = null;
    }
  }, []);

  const handleDesktopSidebarAsideLeave = useCallback(() => {
    desktopSidebarHoverAsideRef.current = false;
    if (isDesktopSidebarAutoHide) {
      scheduleDesktopSidebarClose();
    }
  }, [isDesktopSidebarAutoHide, scheduleDesktopSidebarClose]);

  useEffect(() => () => clearDesktopSidebarTimers(), [clearDesktopSidebarTimers]);

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onFsChange = () => setIsNativeFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!isDesktopSidebarAutoHide || isSidebarButtonHidden) {
      closeDesktopSidebarNow();
    }
  }, [isDesktopSidebarAutoHide, isSidebarButtonHidden, closeDesktopSidebarNow]);

  useEffect(() => {
    if (!isDesktopSidebarAutoHide || !desktopSidebarOpen || typeof document === 'undefined') return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeDesktopSidebarNow();
      }
    };
    const onMouseDown = (e) => {
      const target = e.target;
      if (desktopSidebarAsideRef.current?.contains(target)) return;
      if (desktopSidebarBtnRef.current?.contains(target)) return;
      closeDesktopSidebarNow();
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onMouseDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onMouseDown);
    };
  }, [isDesktopSidebarAutoHide, desktopSidebarOpen, closeDesktopSidebarNow]);

  const [isDesktopLg, setIsDesktopLg] = useState(() => {
    if (typeof window === 'undefined' || typeof window.innerWidth !== 'number') return true;
    return window.innerWidth >= 1024;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.addEventListener) return undefined;
    const onResize = () => {
      if (typeof window.innerWidth === 'number') {
        setIsDesktopLg(window.innerWidth >= 1024);
      }
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const currentGameMeta = GAMES.find(g => g.id === activeGame);

  // ==================== ĐỒNG HỒ HẸN GIỜ GIÁO VIÊN (THAY THẾ TỐC ĐỘ 60s/90s & ĐỒNG HỒ CHẠY SẴN) ====================
  const savedTimerPref = useMemo(() => readSavedTeacherTimerPref(), []);
  const [timerPanelOpen, setTimerPanelOpen] = useState(false);
  const [timerMinInput, setTimerMinInput] = useState(String(savedTimerPref.min));
  const [timerSecInput, setTimerSecInput] = useState(String(savedTimerPref.sec));
  const [teacherTimerStatus, setTeacherTimerStatus] = useState('off'); // 'off' | 'running' | 'paused' | 'finished'
  const teacherTimer = useGameTimer(0, { autoStart: false });

  // Đồng hồ đồng bộ phía học sinh (chỉ hiển thị khi giáo viên bật qua kênh phòng sẵn có)
  const [studentSyncedTimerStatus, setStudentSyncedTimerStatus] = useState('off');
  const studentSyncedTimer = useGameTimer(0, { autoStart: false });

  const latestTeacherTimerRef = useRef({ status: 'off', remainingSec: 0 });
  latestTeacherTimerRef.current = {
    status: teacherTimerStatus,
    remainingSec: teacherTimer.sec,
  };

  const parsedTimerMin = Math.max(0, Math.min(90, Math.floor(Number(timerMinInput) || 0)));
  const parsedTimerSec = Math.max(0, Math.min(59, Math.floor(Number(timerSecInput) || 0)));
  const configuredTimerTotalSec = parsedTimerMin * 60 + parsedTimerSec;

  useEffect(() => {
    if (teacherTimerStatus === 'running' && teacherTimer.sec === 0 && !teacherTimer.running) {
      setTeacherTimerStatus('finished');
      liveSessionRef.current?.sendTimer?.({ status: 'finished', remainingSec: 0 });
      playSound('snap', soundEnabled);
    }
  }, [teacherTimerStatus, teacherTimer.sec, teacherTimer.running, soundEnabled]);

  useEffect(() => {
    if (studentSyncedTimerStatus === 'running' && studentSyncedTimer.sec === 0 && !studentSyncedTimer.running) {
      setStudentSyncedTimerStatus('finished');
    }
  }, [studentSyncedTimerStatus, studentSyncedTimer.sec, studentSyncedTimer.running]);

  const handleStartTeacherTimer = useCallback(() => {
    const mins = Math.max(0, Math.min(90, Math.floor(Number(timerMinInput) || 0)));
    const secs = Math.max(0, Math.min(59, Math.floor(Number(timerSecInput) || 0)));
    const total = mins * 60 + secs;
    if (total <= 0) return;
    setTimerMinInput(String(mins));
    setTimerSecInput(String(secs));
    writeSavedTeacherTimerPref(mins, secs);
    teacherTimer.startWith(total);
    setTeacherTimerStatus('running');
    liveSessionRef.current?.sendTimer?.({ status: 'running', remainingSec: total });
    playSound('click', soundEnabled);
  }, [timerMinInput, timerSecInput, teacherTimer, soundEnabled]);

  const handleTogglePauseTeacherTimer = useCallback(() => {
    if (teacherTimerStatus === 'running') {
      teacherTimer.setRunning(false);
      setTeacherTimerStatus('paused');
      liveSessionRef.current?.sendTimer?.({ status: 'paused', remainingSec: teacherTimer.sec });
      playSound('click', soundEnabled);
    } else if (teacherTimerStatus === 'paused') {
      teacherTimer.setRunning(true);
      setTeacherTimerStatus('running');
      liveSessionRef.current?.sendTimer?.({ status: 'running', remainingSec: teacherTimer.sec });
      playSound('click', soundEnabled);
    }
  }, [teacherTimerStatus, teacherTimer, soundEnabled]);

  const handleStopTeacherTimer = useCallback(() => {
    teacherTimer.syncTo(0, false);
    setTeacherTimerStatus('off');
    liveSessionRef.current?.sendTimer?.({ status: 'off', remainingSec: 0 });
    playSound('click', soundEnabled);
  }, [teacherTimer, soundEnabled]);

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

  const [isTheoryViewActive, setIsTheoryViewActive] = useState(false);

  useEffect(() => {
    stopSpeedrunToNormal();
    setIsTheoryViewActive(false);
  }, [activeGame, stopSpeedrunToNormal]);

  useEffect(() => {
    if (speedrun.phase !== 'running' || activeGame === 'home' || isTheoryViewActive) return undefined;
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
  }, [speedrun.phase, activeGame, isTheoryViewActive, buildFinishedSpeedrunState]);

  const handleScore = useCallback((pts, isCorrect, meta = null) => {
    try {
      const safePts = Number.isFinite(Number(pts)) ? Number(pts) : 0;
      const safeOk = Boolean(isCorrect);
      const safeMeta = meta && typeof meta === 'object' ? meta : null;
      const rawId = safeMeta?.id ? String(safeMeta.id) : '';
      const baseId = rawId.includes('::') ? rawId.split('::')[0] : rawId;
      const matched = ALL_DATA.find(it => it.id === rawId) || ALL_DATA.find(it => it.id === baseId);
      const resolvedGradeForProgress = matched?.grade ?? (gradeFilter !== 'all' ? Number(gradeFilter) : null);
      let resolvedChapterLabel = '';
      if (matched?.grade && matched?.chapterId) {
        const ch = getChaptersByGrade(matched.grade).find(c => c.id === matched.chapterId);
        resolvedChapterLabel = ch?.label || '';
      }
      const nextComboCount = safeOk ? streakRef.current + 1 : 0;

      setStudentProgress(prev => {
        const next = recordStudentAttempt(prev, {
          itemId: matched?.id || '',
          isCorrect: safeOk,
          grade: resolvedGradeForProgress,
          chapterId: matched?.chapterId || '',
          chapterLabel: resolvedChapterLabel,
          comboCount: nextComboCount,
          enableScoring: FEATURES.scoring,
        });
        return saveStudentProgress(next);
      });

      if (FEATURES.scoring) {
        setSpeedrun(prev => {
          if (prev.phase !== 'running') return prev;
          const nowMs = Date.now();
          const elapsedSinceLastSec = prev.lastAnswerMs > 0 ? (nowMs - prev.lastAnswerMs) / 1000 : 2;
          const nextSpeedrunCombo = safeOk ? prev.combo + 1 : 0;
          const earnedPts = calcSpeedrunQuestionPoints({
            isCorrect: safeOk,
            nextStreak: nextSpeedrunCombo,
            elapsedSinceLastSec,
          });
          return {
            ...prev,
            points: prev.points + earnedPts,
            correctCount: prev.correctCount + (safeOk ? 1 : 0),
            totalCount: prev.totalCount + 1,
            combo: nextSpeedrunCombo,
            maxCombo: Math.max(prev.maxCombo, nextSpeedrunCombo),
            lastAnswerMs: nowMs,
          };
        });
      }

      if (safeOk) {
        if (FEATURES.scoring) {
          setTotalScore(s => s + safePts);
          setStreak(st => st + 1);
        }
      } else {
        if (FEATURES.scoring) {
          setStreak(0);
        }
        const resolvedGameId = matched?.gameId || activeGame || 'unknown';
        const resolvedGameObj = GAMES.find(g => g.id === resolvedGameId);
        const resolvedGameTitle = resolvedGameObj ? resolvedGameObj.title : 'ChemGames Hub';
        const resolvedGrade = matched?.grade ?? (gradeFilter !== 'all' ? Number(gradeFilter) : null);

        setSessionMistakes(prev =>
          recordSessionMistake(prev, {
            itemId: rawId || `${resolvedGameId}::${safeMeta?.title || safeMeta?.topic || 'item'}`,
            gameId: resolvedGameId,
            gameTitle: resolvedGameTitle,
            grade: resolvedGrade,
            topicName: safeMeta?.topic || matched?.topicName || matched?.topic || resolvedGameTitle,
            questionLabel: safeMeta?.title || matched?.title || matched?.formula || rawId || 'Câu luyện tập',
            misconception: safeMeta?.misconception || matched?.misconception || '',
            timestamp: Date.now(),
          }),
        );
      }
      setSessionProgress(prev => {
        const qId = safeMeta?.id ? String(safeMeta.id) : null;
        const topicLabel = safeMeta?.topic || safeMeta?.title || '';
        if (qId) {
          const attemptMeta = recordAttemptMeta(
            activeLiveRoomCode || 'local',
            activeGame || 'game',
            qId,
            { ok: safeOk, answerSignature: safeMeta?.answerSignature || '' },
          );
          const existing = prev.byId[qId];
          const hadError = Boolean(
            existing?.hadError ||
            !safeOk ||
            (attemptMeta && attemptMeta.wrongCount > 0),
          );
          return {
            ...prev,
            byId: {
              ...prev.byId,
              [qId]: {
                correct: safeOk,
                hadError,
                wrongCount: attemptMeta?.wrongCount ?? (existing?.wrongCount || 0) + (safeOk ? 0 : 1),
                topic: topicLabel || existing?.topic || '',
              },
            },
          };
        }
        return {
          ...prev,
          fallbackTotal: prev.fallbackTotal + 1,
          fallbackCorrect: prev.fallbackCorrect + (safeOk ? 1 : 0),
        };
      });
    } catch {
      /* Bảo vệ tuyệt đối không ném lỗi làm ngắt ngang handleSubmit/handleCheck ở game con */
    }
  }, [activeGame, gradeFilter, activeLiveRoomCode]);

  const sessionStats = useMemo(() => {
    const entries = Object.values(sessionProgress.byId);
    const doneCount = entries.length + sessionProgress.fallbackTotal;
    const correctCount = entries.filter(e => e.correct).length + sessionProgress.fallbackCorrect;
    const firstTryCorrectCount = entries.filter(e => e.correct && !e.hadError).length + sessionProgress.fallbackCorrect;
    const correctedCount = entries.filter(e => e.correct && e.hadError).length;
    const unsolvedTopics = entries.filter(e => !e.correct && e.topic).map(e => e.topic);
    const errorHistoryTopics = entries.filter(e => e.hadError && e.topic).map(e => e.topic);
    const wrongTopics = Array.from(
      new Set(unsolvedTopics.length > 0 ? unsolvedTopics : errorHistoryTopics),
    );
    return { doneCount, correctCount, firstTryCorrectCount, correctedCount, wrongTopics };
  }, [sessionProgress]);

  useEffect(() => {
    setSharePopoverOpen(false);
    setReportToast('');
  }, [activeGame]);

  const gameCounts = useMemo(() => {
    const map = {};
    GAMES.forEach(g => { map[g.id] = (filteredByGame[g.id] || []).length; });
    const activeGrade = lockedGradeNum !== null ? lockedGradeNum : gradeFilter;
    if (!wrongReviewMode && (activeGrade === 'all' || String(activeGrade) === '10') && (map.lab || 0) > 0) {
      map.lab += filterVisibleItems(DATA_HALOGEN_PRACTICE).length;
    }
    if (!wrongReviewMode && (activeGrade === 'all' || String(activeGrade) === '10') && (map.balance || 0) > 0) {
      map.balance += filterVisibleItems(DATA_BALANCE_SYMBOLIC).length;
    }
    return map;
  }, [filteredByGame, lockedGradeNum, gradeFilter, wrongReviewMode]);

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
    if (String(gradeFilter) === '7') {
      if (g.id === 'lewis') return 'Liên kết';
      if (g.id === 'mole') return 'Khối lượng';
    }
    if (g.id === 'electro_eq') {
      if (gradeFilter === '11') return 'Luyện nhanh cân bằng';
      if (gradeFilter === '12') return 'Luyện nhanh pin, điện phân, phức chất';
      return 'Cân bằng & Pin – Điện phân';
    }
    return g.title;
  };

  const getGradeLabel = (g) => {
    if (g === 'all') return 'Tất cả lớp 7–12';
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
    isStudentView,
    globalStreak: FEATURES.scoring ? streak : 0,
    onResetFilter: resetFilters,
    lockedGrade: lockedGradeNum,
    allowedGrades: effectiveAllowedGrades,
    gradeFilter,
    onGradeChange: handleGradeChange,
    lessonFilter,
    onLessonChange: handleLessonChange,
    onTheoryViewChange: setIsTheoryViewActive,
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

  const handleSubmitZaloReport = async () => {
    const effectiveGradeVal = lockedGradeNum !== null ? String(lockedGradeNum) : gradeFilter;
    const gradeLabel =
      effectiveGradeVal && effectiveGradeVal !== 'all' ? `Lớp ${effectiveGradeVal}` : '';
    const reportText = formatStudentZaloReport({
      studentName: accessState.studentName || '',
      gameTitle: getGameTitle(currentGameMeta) || 'ChemGames Hub',
      gradeLabel,
      correctCount: sessionStats.correctCount,
      doneCount: sessionStats.doneCount,
      firstTryCorrectCount: sessionStats.firstTryCorrectCount,
      correctedCount: sessionStats.correctedCount,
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
      writePersistedTeacherMode(true);
      setTeacherMode(true);
      setAccessState(buildAccessResult({ isTeacher: true, isLocked: false }));
      playSound('correct', soundEnabled);
    } else {
      playSound('wrong', soundEnabled);
    }
    return ok;
  };

  const handleJoinRoom = (payload) => {
    const isObj = typeof payload === 'object' && payload !== null;
    const rawCode = isObj ? payload.code : payload;
    const options = isObj ? payload : {};
    const res = unlockWithRoomCode(rawCode, undefined, options);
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
      setActiveLiveRoomCode((prev) => {
        if (prev !== saved && accessStateRef.current.isTeacher) {
          setFollowTeacherNav(false);
        }
        return saved;
      });
    }
  }, []);

  // Khi giáo viên đăng nhập hoặc đổi mã phòng: luôn đưa đồng bộ màn hình về Tắt
  useEffect(() => {
    if (accessState.isTeacher) {
      setFollowTeacherNav(false);
    } else if (accessState.isRoomStudent) {
      setFollowTeacherNav(true);
    }
  }, [accessState.isTeacher, accessState.isRoomStudent, activeLiveRoomCode]);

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

  // Kiểm tra hạn mã phòng định kỳ mỗi 30 giây, khi quay lại tab và ngay sau khi đồng bộ giờ máy chủ
  useEffect(() => {
    if (!accessState.isRoomStudent || !accessState.roomCode) return undefined;
    let cancelled = false;
    const expireOut = () => {
      if (cancelled) return;
      handleCloseLiveRoom();
      clearRoomSessionStorage();
      if (typeof window !== 'undefined' && window.history?.replaceState) {
        window.history.replaceState(null, '', '/join');
      }
      setAccessState(
        buildAccessResult({
          isLocked: true,
          isExpired: true,
          joinRequested: true,
          noticeMessage: ROOM_EXPIRED_MSG,
          prefillStudentName: accessState.studentName || '',
        }),
      );
    };
    const checkExpiryNow = () => {
      const now = roomNow();
      if (accessState.expiresAt && now >= Number(accessState.expiresAt)) {
        expireOut();
        return;
      }
      const checked = readTimedCode(accessState.roomCode, now);
      if (!checked.ok && checked.expired) {
        expireOut();
      }
    };

    syncRoomClock().then(() => {
      if (!cancelled) checkExpiryNow();
    });

    const intervalId = window.setInterval(checkExpiryNow, 30000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncRoomClock().then(() => {
          if (!cancelled) checkExpiryNow();
        });
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [accessState.isRoomStudent, accessState.roomCode, accessState.expiresAt, accessState.studentName, handleCloseLiveRoom]);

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
        const rxEvt = { ...evt, _rxAt: Date.now() };
        if (annotateRemoteReceiverRef.current) {
          annotateRemoteReceiverRef.current(rxEvt);
        } else {
          annotatePendingRemoteRef.current.push(rxEvt);
          if (annotatePendingRemoteRef.current.length > 120) {
            annotatePendingRemoteRef.current.shift();
          }
        }
      },
      onNavigationSync: (navPacket) => {
        if (disposed || accessState.isTeacher || !followTeacherNavRef.current) return;
        const validGameIds = new Set(GAMES.map((g) => g.id));
        const decision = resolveStudentNavSync({
          navPacket,
          allowedItems: allowedItemsRef.current,
          allowedGame: accessStateRef.current.allowedGame || null,
          allData: ALL_DATA,
          validGameIds,
        });
        if (!decision.apply) return;
        setActiveGame(decision.gameId);
        if (decision.questionId) {
          setSyncedQuestionTarget({
            questionId: decision.questionId,
            seq: navPacket.seq || Date.now(),
          });
        } else {
          setSyncedQuestionTarget(null);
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
        // Đáp án giáo viên mở trên máy thầy không tự hiện trên máy học sinh vào bằng mã phòng
        if (disposed || accessState.isTeacher || accessStateRef.current.isRoomStudent || !pkt) return;
        setSyncedStepReveal({ ...pkt, _rx: Date.now() });
      },
      onTimerSync: (pkt) => {
        if (disposed || accessState.isTeacher || !pkt) return;
        const st = pkt.status || 'off';
        const rem = Math.max(0, Math.round(Number(pkt.remainingSec) || 0));
        if (st === 'off') {
          studentSyncedTimer.syncTo(0, false);
          setStudentSyncedTimerStatus('off');
        } else if (st === 'finished' || rem <= 0) {
          studentSyncedTimer.syncTo(0, false);
          setStudentSyncedTimerStatus('finished');
        } else if (st === 'paused') {
          studentSyncedTimer.syncTo(rem, false);
          setStudentSyncedTimerStatus('paused');
        } else {
          studentSyncedTimer.syncTo(rem, true);
          setStudentSyncedTimerStatus('running');
        }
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
        if (latestTeacherTimerRef.current.status !== 'off') {
          liveSessionRef.current?.sendTimer?.({
            status: latestTeacherTimerRef.current.status,
            remainingSec: latestTeacherTimerRef.current.remainingSec,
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

  // Kiểm tra câu/trò giáo viên đang mở có nằm ngoài phạm vi của phòng đang bật đồng bộ hay không
  const teacherSyncOutOfScope = useMemo(() => {
    if (!accessState.isTeacher || !followTeacherNav || !activeLiveRoomCode) return false;
    const decoded = decodeRoomCode(activeLiveRoomCode, roomNow());
    if (!decoded?.valid) return false;
    return !isTeacherViewInRoomScope({
      roomGrade: decoded.grade || 'all',
      roomChapterIds: decoded.chapterIds || [],
      roomGameId: decoded.gameId || 'home',
      activeGame,
      liveQuestionId,
      allData: ALL_DATA,
    });
  }, [accessState.isTeacher, followTeacherNav, activeLiveRoomCode, activeGame, liveQuestionId]);

  // Giáo viên tự động đẩy trạng thái game/chương/câu hiện tại sang máy Học sinh khi bật Đồng bộ màn hình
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

  const registerAnnotateRemoteReceiver = useCallback((fn) => {
    annotateRemoteReceiverRef.current = fn || null;
    if (fn && annotatePendingRemoteRef.current.length > 0) {
      const queued = annotatePendingRemoteRef.current.splice(0);
      for (const ev of queued) {
        fn(ev);
      }
    }
  }, []);

  const externalAnnotateStroke = propExternalAnnotateStroke;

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

  const navigateToGame = useCallback((gameId, subTab = '', extraLewisNav = null) => {
    setActiveGame(gameId);
    setActiveSubTab(subTab || '');
    if (gameId === 'lewis') {
      setLewisNavTarget({ tab: subTab || 'draw', ...(extraLewisNav || {}), ts: Date.now() });
    }
    setMobileMenuOpen(false);
    closeDesktopSidebarNow();
    playSound('click', soundEnabled);
  }, [soundEnabled, closeDesktopSidebarNow]);

  const handleExitTeacherMode = useCallback(() => {
    writePersistedTeacherMode(false);
    logoutTeacherAccess();
    setTeacherMode(false);
    setRecapOpen(false);
    setWorksheetOpen(false);
    setSharePopoverOpen(false);
    setActiveGame('home');
    setActiveSubTab('');
    setGradeFilter('all');
    setLessonFilter('all');
    if (typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', '/');
    } else {
      stripTeacherParamFromUrl();
    }
    setAccessState(
      buildAccessResult({
        isTeacher: false,
        isLocked: true,
        teacherLoginRequested: true,
        joinRequested: false,
      }),
    );
    playSound('click', soundEnabled);
  }, [soundEnabled]);

  const handleLogout = () => {
    writePersistedTeacherMode(false);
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
    setActiveSubTab('');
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
    setRoomModalOpen(false);
    setQuestion3DModel(null);
    setAccessState(exitAccessSession());
    playSound('click', soundEnabled);
  };

  const syncSidebarScrollIndicator = useCallback(() => {
    const el = sidebarNavRef.current;
    if (!el) return;
    const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
    setCanScrollMoreSidebar(remaining > 10);
  }, []);

  useEffect(() => {
    syncSidebarScrollIndicator();
    const el = sidebarNavRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(syncSidebarScrollIndicator);
    ro.observe(el);
    return () => ro.disconnect();
  }, [visibleGames.length, gradeFilter, syncSidebarScrollIndicator]);

  const activeQuestionObj = useMemo(() => {
    if (!liveQuestionId) return null;
    return ALL_DATA.find((it) => it.id === liveQuestionId) || null;
  }, [liveQuestionId]);

  const teacherSessionValue = useMemo(
    () => ({
      sessionStats,
      sessionStartMs,
      gradeFilter,
      activeGame,
      isTeacher: Boolean(accessState.isTeacher),
      teacherMode: Boolean(effectiveTeacherMode),
      annotateEnabled: Boolean(annotateEnabled && canUseAnnotateButton),
      canUseAnnotate: Boolean(canUseAnnotateButton),
      onToggleAnnotate: handleToggleAnnotateFromTheory,
      isTheoryFullscreen,
      onFullscreenTheoryChange: handleFullscreenTheoryChange,
      teacherTimerActive: Boolean(
        accessState.isTeacher ? teacherTimerStatus !== 'off' : studentSyncedTimerStatus !== 'off',
      ),
      isStudentView,
      isRoomCodeStudent,
      phamVi,
      roomCode: accessState.roomCode || '',
      pendingKhoTarget,
      onNavigateFromKho: handlePracticeFromKho,
      syncedQuestionTarget,
      syncedStepReveal,
      onActivateRoomCode: handleActivateRoomCode,
      onOpenChem3D: handleOpenChem3DFromQuestion,
      onStepRevealChange: handleStepRevealChange,
      onReportQuestion3DModel: setQuestion3DModel,
      liveSyncBadge: liveSyncStatus.label,
    }),
    [
      sessionStats,
      sessionStartMs,
      gradeFilter,
      activeGame,
      accessState.isTeacher,
      effectiveTeacherMode,
      annotateEnabled,
      canUseAnnotateButton,
      handleToggleAnnotateFromTheory,
      isTheoryFullscreen,
      handleFullscreenTheoryChange,
      teacherTimerStatus,
      studentSyncedTimerStatus,
      isStudentView,
      isRoomCodeStudent,
      phamVi,
      accessState.roomCode,
      pendingKhoTarget,
      handlePracticeFromKho,
      syncedQuestionTarget,
      syncedStepReveal,
      handleActivateRoomCode,
      handleOpenChem3DFromQuestion,
      handleStepRevealChange,
      liveSyncStatus.label,
    ],
  );

  const worksheetItems = useMemo(() => {
    if (activeGame === 'home') return [];
    if (Array.isArray(liveWorksheetItems)) return liveWorksheetItems;
    return filteredByGame[activeGame] || [];
  }, [activeGame, liveWorksheetItems, filteredByGame]);

  if (accessState.isLocked) {
    return (
      <AccessGate
        onUnlock={handleUnlockAccess}
        onJoinRoom={handleJoinRoom}
        isExpired={Boolean(accessState.isExpired)}
        teacherLoginMode={Boolean(accessState.teacherLoginRequested)}
        noticeMessage={accessState.noticeMessage || ''}
        prefillStudentName={accessState.prefillStudentName || ''}
        roomKeys={accessState.roomKeys || ''}
      />
    );
  }

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (!accessState.isScopedStudent) setActiveGame('home');
            setMobileMenuOpen(false);
            closeDesktopSidebarNow();
          }}
          className={`flex items-center gap-2.5 text-left ${accessState.isScopedStudent ? 'cursor-default' : 'cursor-pointer'}`}
        >
          <div className="w-9 h-9 rounded-xl bg-[#C93C1B] flex items-center justify-center shadow-sm shrink-0">
            <Atom className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="font-bold text-base text-white leading-none">ChemGames Hub</div>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-xs font-bold bg-amber-400 text-[#1B263B] px-1.5 py-0.5 rounded-lg">v5.0 (Full KNTT 7–12)</span>
            </div>
          </div>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Đóng bảng chọn trò chơi"
          className={`${isStudentView ? '' : 'lg:hidden '}p-1.5 text-slate-300 hover:text-white cursor-pointer`}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Bộ lọc Khối lớp trên Sidebar (ẩn hoàn toàn ở màn hình học sinh tối giản) */}
      {!isStudentView && (
      <div className="p-3 border-b border-white/10 space-y-2 bg-white/[0.03]">
        <div className="flex items-center justify-between gap-1 text-xs font-semibold text-slate-300">
          <span className="flex items-center gap-1.5"><Filter className="w-3.5 h-3.5" /> {lockedGradeNum !== null ? 'Khối lớp cố định' : 'Chọn khối lớp'}</span>
          {lockedGradeNum !== null && (
            <span className="px-1.5 py-0.5 rounded-lg bg-amber-400/20 text-amber-300 text-xs font-semibold">Đã khóa</span>
          )}
        </div>
        <div className={`grid ${visibleGradeFilters.length === 1 ? 'grid-cols-1' : 'grid-cols-3'} gap-1`}>
          {visibleGradeFilters.map(gf => (
            <button
              key={gf.id}
              type="button"
              onClick={() => handleGradeChange(gf.id, true)}
              className={`px-2 py-1.5 rounded-lg text-xs transition cursor-pointer ${
                gradeFilter === gf.id
                  ? 'bg-white text-[#1B263B] font-bold shadow-xs'
                  : 'bg-white/10 text-slate-200 hover:bg-white/15 font-semibold'
              }`}
            >
              {gf.label}
            </button>
          ))}
        </div>
      </div>
      )}

      {/* Danh sách điều hướng */}
      <div className="relative flex-1 min-h-0 flex flex-col">
        <nav
          ref={sidebarNavRef}
          onScroll={syncSidebarScrollIndicator}
          className="flex-1 overflow-y-auto p-2.5 pb-10 space-y-1"
        >
          {!accessState.isScopedStudent && !isStudentView && (
            <button
              type="button"
              onClick={() => { setActiveGame('home'); setActiveSubTab(''); setMobileMenuOpen(false); closeDesktopSidebarNow(); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
                activeGame === 'home'
                  ? 'bg-white/15 text-white border-l-[3px] border-[#C93C1B] font-bold'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white border-l-[3px] border-transparent font-semibold'
              }`}
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Trang chủ Hub</span>
            </button>
          )}

          <div className="pt-2 pb-1 px-3 flex items-center justify-between gap-2 text-xs font-semibold text-slate-300">
            <span>
              {accessState.isScopedStudent
                ? 'Bài tập được giao'
                : gradeFilter === 'all'
                ? `${visibleGames.length} Trò chơi tương tác`
                : `Trò chơi ${getGradeLabel(gradeFilter)} (${visibleGames.length})`}
            </span>
            <span className="text-[13px] font-normal text-slate-400" title="Số lượng câu hỏi / học liệu trong mỗi mục">
              Số câu
            </span>
          </div>

          {visibleGames.map((g, idx) => {
            const Icon = g.icon;
            const count = gameCounts[g.id] || 0;
            const isActive = activeGame === g.id;
            const showHalogenSub = g.id === 'lab' && (gradeFilter === '10' || lockedGradeNum === 10);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => navigateToGame(g.id, '')}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition cursor-pointer ${
                  isActive
                    ? 'bg-white/15 text-white border-l-[3px] border-[#C93C1B] font-bold'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white border-l-[3px] border-transparent font-semibold'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <div className="min-w-0 text-left">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate">{getGameShortLabel(g, idx + 1)}</span>
                      {g.badgeTag && (
                        <span className="text-xs px-1.5 py-0.5 rounded-lg font-semibold shrink-0 bg-amber-400/20 text-amber-300">
                          CĐ
                        </span>
                      )}
                    </div>
                    {showHalogenSub && (
                      <div className="text-[13px] text-amber-300/90 font-semibold leading-tight mt-0.5 truncate">
                        Ch. 7: Nhóm Halogen
                      </div>
                    )}
                  </div>
                </div>
                <span
                  title={`${count} ${g.id === 'bingo' ? 'bộ Bingo' : 'câu hỏi / học liệu tương tác'}`}
                  className="px-2 py-0.5 rounded-lg text-[13px] font-semibold font-mono tabular-nums shrink-0 bg-white/15 text-slate-200 whitespace-nowrap"
                >
                  {count} {g.id === 'bingo' ? 'bộ' : 'câu'}
                </span>
              </button>
            );
          })}
        </nav>

        {canScrollMoreSidebar && (
          <div
            data-testid="sidebar-scroll-more"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 flex items-end justify-center pb-2"
            style={{ background: 'linear-gradient(to top, #1B263B 35%, rgba(27, 38, 59, 0))' }}
          >
            <button
              type="button"
              onClick={() => {
                sidebarNavRef.current?.scrollBy({ top: 180, behavior: 'smooth' });
              }}
              className="pointer-events-auto px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-amber-200 text-[13px] font-bold border border-white/15 backdrop-blur-xs cursor-pointer transition"
            >
              Cuộn xem thêm ↓
            </button>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-white/10 text-xs text-slate-300 flex items-center justify-between">
        <span>GDPT 2018 · KNTT</span>
        <span className="text-white font-semibold font-mono tabular-nums">{allowedItems.length} học liệu</span>
      </div>
    </div>
  );

  return (
    <>
    <div className="no-print min-h-screen bg-[#F4F6F9] text-slate-900 flex">
      {/* Sidebar Desktop: hiện như cũ ở trang chủ chưa chọn lớp; tự ẩn thành nút nổi khi đã chọn lớp hoặc đang mở trò */}
      {!isStudentView && !isDesktopSidebarAutoHide && (
        <aside
          ref={desktopSidebarAsideRef}
          onMouseEnter={handleDesktopSidebarAsideEnter}
          onMouseLeave={handleDesktopSidebarAsideLeave}
          className="hidden lg:block w-72 bg-[#1B263B] text-white shrink-0 sticky top-0 h-screen shadow-xl"
        >
          {renderSidebarContent()}
        </aside>
      )}

      {isDesktopSidebarAutoHide && !isSidebarButtonHidden && (
        <>
          <button
            ref={desktopSidebarBtnRef}
            type="button"
            data-testid="sidebar-hover-btn"
            aria-label="Mở danh sách lớp và trò chơi"
            aria-expanded={desktopSidebarOpen}
            onMouseEnter={handleDesktopSidebarBtnEnter}
            onMouseLeave={handleDesktopSidebarBtnLeave}
            onClick={handleDesktopSidebarBtnClick}
            className="hidden lg:flex print:hidden fixed top-2 left-2 z-40 w-11 h-11 items-center justify-center rounded-xl bg-[#1B263B] text-white shadow-md opacity-[0.45] hover:opacity-100 focus:opacity-100 focus-visible:opacity-100 cursor-pointer"
          >
            <MenuIcon className="w-5 h-5" />
          </button>

          {desktopSidebarOpen && (
            <aside
              ref={desktopSidebarAsideRef}
              data-testid="desktop-sidebar-overlay"
              onMouseEnter={handleDesktopSidebarAsideEnter}
              onMouseLeave={handleDesktopSidebarAsideLeave}
              className="hidden lg:block print:hidden fixed inset-y-0 left-0 z-50 w-72 bg-[#1B263B] text-white h-screen shadow-2xl"
            >
              {renderSidebarContent()}
            </aside>
          )}
        </>
      )}

      {/* Sidebar Drawer (Mobile hoặc khi học sinh bấm nút Menu) */}
      {mobileMenuOpen && (
        <div className={`fixed inset-0 z-50 flex ${isStudentView ? '' : 'lg:hidden'}`}>
          <div className="w-72 bg-[#1B263B] text-white h-full shadow-2xl">{renderSidebarContent()}</div>
          <div className="flex-1 bg-slate-900/50 backdrop-blur-[1px]" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        {isStudentView ? (
          <>
          <header
            data-testid="student-minimal-header"
            className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-3 sm:px-4 py-1.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <button
                type="button"
                data-testid="student-menu-btn"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Mở menu danh sách trò chơi"
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#1B263B] cursor-pointer shrink-0"
              >
                <MenuIcon className="w-5 h-5" />
              </button>
              <h1 className="font-bold text-sm sm:text-base text-[#1B263B] truncate">
                {activeGame === 'home'
                  ? 'Bài tập được giao'
                  : getGameTitle(currentGameMeta)}
              </h1>
            </div>

            <div className="hidden sm:flex items-center gap-2 min-w-0 shrink-0">
              {accessState.studentName && (
                <span
                  data-testid="student-header-greeting"
                  className="text-xs sm:text-sm font-semibold text-[#1B263B] truncate max-w-[210px]"
                  title={`Xin chào ${accessState.studentName}`}
                >
                  Xin chào <b className="text-[#E84A27]">{accessState.studentName}</b>
                </span>
              )}
              {accessState.expiresAt && (
                <span
                  data-testid="student-header-expiry"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>Hạn: {formatVietnamExpiryShort(accessState.expiresAt)}</span>
                </span>
              )}
            </div>

            {studentSyncedTimerStatus !== 'off' && (
              <div
                data-testid="header-active-timer"
                role="status"
                aria-live="polite"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs sm:text-sm font-bold tabular-nums border shrink-0 ${
                  studentSyncedTimerStatus === 'finished'
                    ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                    : studentSyncedTimerStatus === 'paused'
                      ? 'bg-[#FFFBEB] border-amber-300 text-[#92400E]'
                      : 'bg-[#1B263B] border-[#1B263B] text-white'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                {studentSyncedTimerStatus === 'finished' ? (
                  <span data-testid="header-timer-expired">Hết giờ</span>
                ) : (
                  <span>
                    {studentSyncedTimer.formatted}
                    {studentSyncedTimerStatus === 'paused' ? ' · Tạm dừng' : ''}
                  </span>
                )}
              </div>
            )}

            <Menu
              label="⋯"
              buttonTestId="student-overflow-menu-btn"
              menuTestId="student-overflow-menu"
              variant="secondary"
              size="sm"
              panelClassName="w-72"
            >
              {({ close }) => (
                <div className="space-y-1.5 text-xs">
                  {/* Tên phòng & trạng thái kết nối */}
                  {(accessState.roomCode || activeLiveRoomCode) && (
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-1.5">
                      {accessState.roomCode && (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-slate-600 font-semibold">Phòng học:</span>
                          <span
                            data-testid="room-code-active-badge"
                            className="font-mono font-bold text-[#1B263B]"
                          >
                            Phòng: {formatRoomCode(accessState.roomCode)}
                          </span>
                        </div>
                      )}
                      <div
                        data-testid="live-sync-status-badge"
                        className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                            liveSyncStatus.status === 'connected'
                              ? 'bg-emerald-500'
                              : liveSyncStatus.status === 'waiting'
                                ? 'bg-amber-400'
                                : 'bg-slate-400'
                          }`}
                        />
                        <span>{liveSyncStatus.label}</span>
                      </div>
                      <button
                        type="button"
                        data-testid="toggle-sync-navigation-btn"
                        onClick={() => {
                          setFollowTeacherNav((v) => !v);
                          playSound('click', soundEnabled);
                        }}
                        className={`w-full px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition flex items-center gap-1.5 ${
                          followTeacherNav
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Link2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Đồng bộ màn hình: {followTeacherNav ? 'Bật' : 'Tắt'}</span>
                      </button>
                    </div>
                  )}

                  {/* Tra cứu */}
                  <div className="space-y-1 pt-1">
                    <div className="px-1 text-[13px] font-bold text-slate-500">Tra cứu</div>
                    {!isRoomCodeStudent && (
                      <button
                        type="button"
                        data-testid="open-kho-kien-thuc-btn"
                        onClick={() => {
                          close();
                          setKhoOpen(true);
                          playSound('click', soundEnabled);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                      >
                        <BookOpen className="w-4 h-4 text-[#C93C1B] shrink-0" />
                        <span>Kho kiến thức</span>
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid="open-periodic-table-btn"
                      onClick={() => {
                        close();
                        setPeriodicTableOpen(true);
                        playSound('click', soundEnabled);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    >
                      <Table2 className="w-4 h-4 text-slate-600 shrink-0" />
                      <span>Bảng tuần hoàn</span>
                    </button>
                    <button
                      type="button"
                      data-testid="open-chem-toolkit-btn"
                      onClick={() => {
                        close();
                        setToolkitOpen(true);
                        playSound('click', soundEnabled);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    >
                      <FlaskConical className="w-4 h-4 text-slate-600 shrink-0" />
                      <span>Công cụ Hóa</span>
                    </button>
                    <button
                      type="button"
                      data-testid="open-chem3d-library-btn"
                      onClick={() => {
                        close();
                        setChem3dLibraryMode(true);
                        setChem3dOpen(true);
                        playSound('click', soundEnabled);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    >
                      <Box className="w-4 h-4 text-slate-600 shrink-0" />
                      <span>Thư viện 3D</span>
                    </button>
                    {question3DModel && (
                      <button
                        type="button"
                        data-testid="student-menu-3d-model-btn"
                        onClick={() => {
                          close();
                          handleOpenChem3DFromQuestion(question3DModel);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                      >
                        <Box className="w-4 h-4 text-slate-600 shrink-0" />
                        <span className="truncate">
                          Minh họa 3D: <ChemText text={question3DModel.title} />
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Tiện ích lớp học */}
                  <div className="space-y-1 pt-1.5 border-t border-slate-100">
                    {canUseAnnotateButton && (
                      <button
                        type="button"
                        data-testid="toggle-annotate-btn"
                        onClick={() => {
                          close();
                          setAnnotateEnabled((v) => !v);
                          playSound('click', soundEnabled);
                        }}
                        className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer flex items-center gap-2 transition ${
                          annotateEnabled
                            ? 'bg-[#1B263B] text-white border-[#1B263B]'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-[#1B263B]'
                        }`}
                      >
                        <PenTool className="w-4 h-4 shrink-0" />
                        <span>{annotateEnabled ? 'Tắt bút giảng bài' : 'Bút giảng bài'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setSoundEnabled((s) => !s)}
                      className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    >
                      {soundEnabled ? <Volume2 className="w-4 h-4 text-slate-600 shrink-0" /> : <VolumeX className="w-4 h-4 text-slate-600 shrink-0" />}
                      <span>{soundEnabled ? 'Âm thanh: Đang bật' : 'Âm thanh: Đang tắt'}</span>
                    </button>

                    <button
                      type="button"
                      data-testid="toggle-motion-btn"
                      onClick={handleToggleMotion}
                      className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    >
                      {motionEnabled ? <Play className="w-4 h-4 text-slate-600 shrink-0" /> : <Pause className="w-4 h-4 text-slate-600 shrink-0" />}
                      <span>{motionEnabled ? 'Chuyển động: Bật' : 'Chuyển động: Tắt'}</span>
                    </button>

                    {activeGame !== 'home' && (
                      <button
                        type="button"
                        data-testid="raise-hand-btn"
                        onClick={() => {
                          handleToggleRaiseHand();
                          close();
                        }}
                        className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer flex items-center gap-2 transition ${
                          studentHandRaised
                            ? 'bg-amber-400 border-amber-500 text-[#1B263B] font-bold'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-[#1B263B]'
                        }`}
                      >
                        <Hand className="w-4 h-4 shrink-0" />
                        <span>{studentHandRaised ? 'Đã giơ tay (Bấm để hạ)' : 'Giơ tay / Cần hỗ trợ'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      data-testid="open-user-guide-btn"
                      onClick={() => {
                        close();
                        setGuideOpen(true);
                        playSound('click', soundEnabled);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    >
                      <BookOpen className="w-4 h-4 text-slate-600 shrink-0" />
                      <span>Hướng dẫn sử dụng</span>
                    </button>
                  </div>

                  {/* Rời lớp */}
                  <div className="pt-1.5 border-t border-slate-100">
                    <button
                      type="button"
                      data-testid="exit-guest-preview-btn"
                      onClick={() => {
                        close();
                        handleLogout();
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-700 border border-slate-200 hover:border-red-200 text-slate-700 text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>Thoát phòng</span>
                    </button>
                  </div>
                </div>
              )}
            </Menu>
          </header>
          {(accessState.studentName || accessState.expiresAt) && (
            <div
              data-testid="student-mobile-greeting-bar"
              className="sm:hidden bg-slate-50 border-b border-slate-200 px-3 py-1 flex items-center justify-between gap-2 text-xs text-[#1B263B]"
            >
              {accessState.studentName ? (
                <span className="font-semibold truncate min-w-0">
                  Xin chào <b className="text-[#E84A27]">{accessState.studentName}</b>
                </span>
              ) : (
                <span />
              )}
              {accessState.expiresAt && (
                <span className="text-slate-600 font-semibold whitespace-nowrap shrink-0">
                  Hạn: {formatVietnamExpiryShort(accessState.expiresAt)}
                </span>
              )}
            </div>
          )}
          </>
        ) : (() => {
          const activeTimerStatus = accessState.isTeacher ? teacherTimerStatus : studentSyncedTimerStatus;
          const activeTimerObj = accessState.isTeacher ? teacherTimer : studentSyncedTimer;
          const headerTimerPill = activeTimerStatus !== 'off' ? (
            <div
              data-testid="header-active-timer"
              role="status"
              aria-live="polite"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs sm:text-sm font-bold tabular-nums border shrink-0 ${
                activeTimerStatus === 'finished'
                  ? 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]'
                  : activeTimerStatus === 'paused'
                    ? 'bg-[#FFFBEB] border-amber-300 text-[#92400E]'
                    : 'bg-[#1B263B] border-[#1B263B] text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              {activeTimerStatus === 'finished' ? (
                <span data-testid="header-timer-expired">Hết giờ</span>
              ) : (
                <span>
                  {activeTimerObj.formatted}
                  {activeTimerStatus === 'paused' ? ' · Tạm dừng' : ''}
                </span>
              )}
              {accessState.isTeacher && (activeTimerStatus === 'running' || activeTimerStatus === 'paused') && (
                <button
                  type="button"
                  data-testid="header-timer-quick-pause-btn"
                  onClick={handleTogglePauseTeacherTimer}
                  aria-label={activeTimerStatus === 'running' ? 'Tạm dừng hẹn giờ' : 'Tiếp tục hẹn giờ'}
                  title={activeTimerStatus === 'running' ? 'Tạm dừng' : 'Tiếp tục'}
                  className={`p-0.5 rounded-md cursor-pointer transition ${
                    activeTimerStatus === 'paused'
                      ? 'hover:bg-amber-200/70 text-[#92400E]'
                      : 'hover:bg-white/20 text-white'
                  }`}
                >
                  {activeTimerStatus === 'running' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
              )}
              {accessState.isTeacher && (
                <button
                  type="button"
                  data-testid="header-timer-quick-stop-btn"
                  onClick={handleStopTeacherTimer}
                  aria-label="Tắt hẹn giờ"
                  title="Tắt hẹn giờ"
                  className={`p-0.5 rounded-md cursor-pointer transition ${
                    activeTimerStatus === 'finished'
                      ? 'hover:bg-red-100 text-[#B91C1C]'
                      : activeTimerStatus === 'paused'
                        ? 'hover:bg-amber-200/70 text-[#92400E]'
                        : 'hover:bg-white/20 text-white'
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : null;

          const teacherTitleRow = (
            <div className="flex items-center gap-2.5 min-w-0 flex-1 lg:flex-initial">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Mở menu danh sách trò chơi"
                className="lg:hidden p-2 rounded-xl bg-slate-100 text-[#1B263B] cursor-pointer shrink-0"
              >
                <MenuIcon className="w-5 h-5" />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 min-w-0">
                  <h1 className="font-bold text-sm sm:text-base text-[#1B263B] truncate">
                    {activeGame === 'home'
                      ? 'ChemGames Hub – Trung tâm Trò chơi Hóa học'
                      : `${currentDisplayNum > 0 ? `${currentDisplayNum}. ` : ''}${getGameTitle(currentGameMeta)}`}
                  </h1>
                  {currentGameMeta?.badgeTag && (
                    <Chip tone="hint">
                      {currentGameMeta.badgeTag}
                    </Chip>
                  )}
                  {isDesktopLg && headerTimerPill}
                </div>
                <div className="text-xs text-slate-600 font-semibold hidden sm:block">
                  {gradeFilter === 'all'
                    ? `Đang xem tất cả các khối lớp (Lớp 7–12 • ${GAMES.length} trò chơi)`
                    : `Đang lọc: ${getGradeLabel(gradeFilter)} (${visibleGames.length} trò chơi khả dụng${lockedGradeNum !== null ? ' · Khóa lớp' : ''})`}
                </div>
              </div>
              {!isDesktopLg && headerTimerPill}
            </div>
          );

          const teacherActionsRow = (
            <div className="flex items-center flex-wrap gap-1.5 min-w-0 max-w-full">
            {/* Cảnh báo luôn hiện ngoài menu khi có học sinh Giơ tay / Cần hỗ trợ */}
            {accessState.isTeacher && raisedHandAlert?.active && (
              <div
                data-testid="teacher-raise-hand-alert"
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold animate-pulse"
              >
                <Hand className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span>Có HS giơ tay.</span>
                <button
                  type="button"
                  data-testid="teacher-allow-student-draw-btn"
                  onClick={handleToggleAllowStudentDraw}
                  className={`px-2 py-0.5 rounded-lg text-xs font-bold cursor-pointer transition ${
                    allowStudentAnnotate
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#1B263B] text-white hover:bg-[#C93C1B]'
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

            {/* Trạng thái phòng P2P phía Học sinh vào bằng mã phòng */}
            {!accessState.isTeacher && (activeLiveRoomCode || accessState.isRoomStudent) && (
              <div className="flex items-center gap-1.5">
                <span
                  data-testid="live-sync-status-badge"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    liveSyncStatus.status === 'connected'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : liveSyncStatus.status === 'waiting'
                        ? 'bg-amber-50 border-amber-200 text-amber-900'
                        : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                      liveSyncStatus.status === 'connected'
                        ? 'bg-emerald-500'
                        : liveSyncStatus.status === 'waiting'
                          ? 'bg-amber-400'
                          : 'bg-slate-400'
                    }`}
                  />
                  <span>{liveSyncStatus.label}</span>
                </span>
                <button
                  type="button"
                  data-testid="toggle-sync-navigation-btn"
                  onClick={() => {
                    setFollowTeacherNav((v) => !v);
                    playSound('click', soundEnabled);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold border cursor-pointer transition inline-flex items-center gap-1.5 ${
                    followTeacherNav
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-xs'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                  title="Tự động chuyển bài tập theo màn hình Giáo viên"
                >
                  <Link2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Đồng bộ màn hình: {followTeacherNav ? 'Bật' : 'Tắt'}</span>
                </button>
              </div>
            )}

            {/* Pill trạng thái nổi bật khi đang bật Chế độ Giáo viên */}
            {effectiveTeacherMode && (
              <span
                data-testid="header-teacher-mode-pill"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 text-[#1B263B] text-xs font-bold shadow-2xs"
              >
                <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                <span>Chế độ Giáo viên</span>
              </span>
            )}

            {/* Nút Tạo mã lớp trên thanh trên cùng (chỉ hiện ở chế độ giáo viên, có ở Trang chủ và mọi trò) */}
            {accessState.isTeacher && (
              <Button
                variant="navy"
                size="sm"
                data-testid="header-create-room-code-btn"
                onClick={() => {
                  setRoomModalOpen(true);
                  playSound('click', soundEnabled);
                }}
                leftIcon={<KeyRound className="w-4 h-4" />}
                title="Tạo mã phòng có hạn cho học sinh vào thẳng lớp và chương"
              >
                <span>Tạo mã lớp</span>
              </Button>
            )}

            {/* Menu 1: Công cụ giáo viên (chỉ hiện khi accessState.isTeacher) */}
            {accessState.isTeacher && (
              <Menu
                label="Công cụ giáo viên"
                buttonTestId="header-teacher-menu-btn"
                menuTestId="header-teacher-menu"
                variant={teacherMode ? 'amber' : 'secondary'}
                icon={<GraduationCap className="w-4 h-4" />}
                badge={
                  sessionMistakes.length > 0 ? (
                    <span className="px-1.5 py-0.5 rounded-lg bg-[#1B263B] text-white text-xs font-bold font-mono tabular-nums">
                      {sessionMistakes.length}
                    </span>
                  ) : null
                }
                panelClassName="w-72"
              >
                {({ close }) => (
                  <div className="space-y-1.5 text-xs">
                    {!accessState.isScopedStudent && !accessState.isGuestPreview && !accessState.isRoomStudent && (
                      <button
                        type="button"
                        data-testid="toggle-teacher-mode-btn"
                        onClick={() => {
                          setTeacherMode((t) => {
                            const next = !t;
                            writePersistedTeacherMode(next);
                            return next;
                          });
                          playSound('click', soundEnabled);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center justify-between ${
                          teacherMode
                            ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold'
                            : 'bg-white border-slate-200 text-[#1B263B] hover:bg-slate-50'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <GraduationCap className="w-4 h-4 text-amber-700" />
                          <span>Chế độ GV:</span>
                        </span>
                        <span className={`px-2 py-0.5 rounded-lg font-bold ${teacherMode ? 'bg-amber-400 text-[#1B263B]' : 'bg-slate-100 text-slate-700'}`}>
                          {teacherMode ? 'BẬT' : 'TẮT'}
                        </span>
                      </button>
                    )}

                      <button
                        type="button"
                        data-testid="teacher-recap-btn"
                        onClick={() => {
                          close();
                          setRecapOpen(true);
                          playSound('click', soundEnabled);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-[#1B263B] transition cursor-pointer flex items-center gap-1.5"
                        title="Tổng hợp các câu làm sai trong phiên để chốt kiến thức & gửi Zalo cuối buổi"
                      >
                        <Pin className="w-4 h-4 text-slate-600" />
                        <span>Chốt lỗi ({sessionMistakes.length})</span>
                      </button>

                      <button
                        type="button"
                        data-testid="toggle-motion-btn"
                        onClick={handleToggleMotion}
                        className="w-full px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-[#1B263B] transition cursor-pointer flex items-center justify-between"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {motionEnabled ? <Play className="w-4 h-4 text-slate-600" /> : <Pause className="w-4 h-4 text-slate-600" />}
                          <span>Chuyển động:</span>
                        </span>
                        <span className={`px-2 py-0.5 rounded-lg font-bold ${motionEnabled ? 'bg-slate-100 text-[#1B263B]' : 'bg-amber-100 text-amber-900'}`}>
                          {motionEnabled ? 'Bật' : 'Tắt'}
                        </span>
                      </button>

                    {/* Hẹn giờ giáo viên (mặc định tắt, đồng bộ qua kênh phòng nếu có phòng) */}
                    <div className="space-y-1.5">
                      <button
                        type="button"
                        data-testid="teacher-timer-menu-btn"
                        onClick={() => {
                          setTimerPanelOpen((o) => !o);
                          playSound('click', soundEnabled);
                        }}
                        className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center justify-between ${
                          teacherTimerStatus !== 'off'
                            ? 'bg-slate-100 border-[#1B263B] text-[#1B263B] font-bold'
                            : 'bg-white border-slate-200 text-[#1B263B] hover:bg-slate-50'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-slate-600" />
                          <span>Hẹn giờ</span>
                        </span>
                        <span className={`px-2 py-0.5 rounded-lg font-bold tabular-nums ${
                          teacherTimerStatus === 'finished'
                            ? 'bg-[#FEF2F2] text-[#B91C1C]'
                            : teacherTimerStatus === 'running'
                              ? 'bg-[#1B263B] text-white'
                              : teacherTimerStatus === 'paused'
                                ? 'bg-[#FFFBEB] text-[#92400E]'
                                : 'bg-slate-100 text-slate-600'
                        }`}>
                          {teacherTimerStatus === 'off'
                            ? 'TẮT'
                            : teacherTimerStatus === 'finished'
                              ? 'Hết giờ'
                              : teacherTimer.formatted}
                        </span>
                      </button>

                      {timerPanelOpen && (
                        <div
                          data-testid="teacher-timer-panel"
                          className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5"
                        >
                          <div className="grid grid-cols-2 gap-2">
                            <label className="space-y-1">
                              <span className="block text-[13px] font-bold text-[#475569]">Phút (0–90)</span>
                              <input
                                type="number"
                                min={0}
                                max={90}
                                data-testid="teacher-timer-min-input"
                                value={timerMinInput}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  if (raw === '') {
                                    setTimerMinInput('');
                                    return;
                                  }
                                  const n = Math.max(0, Math.min(90, Math.floor(Number(raw) || 0)));
                                  setTimerMinInput(String(n));
                                }}
                                className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-[#1B263B] text-sm font-bold tabular-nums outline-none focus:border-[#1B263B]"
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="block text-[13px] font-bold text-[#475569]">Giây (0–59)</span>
                              <input
                                type="number"
                                min={0}
                                max={59}
                                data-testid="teacher-timer-sec-input"
                                value={timerSecInput}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  if (raw === '') {
                                    setTimerSecInput('');
                                    return;
                                  }
                                  const n = Math.max(0, Math.min(59, Math.floor(Number(raw) || 0)));
                                  setTimerSecInput(String(n));
                                }}
                                className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-[#1B263B] text-sm font-bold tabular-nums outline-none focus:border-[#1B263B]"
                              />
                            </label>
                          </div>

                          {configuredTimerTotalSec <= 0 && (
                            <div className="text-[12px] font-semibold text-[#B91C1C]">
                              Nhập thời gian lớn hơn 0 giây để bắt đầu.
                            </div>
                          )}

                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              data-testid="teacher-timer-start-btn"
                              disabled={configuredTimerTotalSec <= 0}
                              onClick={handleStartTeacherTimer}
                              className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] disabled:opacity-45 disabled:cursor-not-allowed text-white text-[13px] font-bold cursor-pointer transition"
                            >
                              Bắt đầu
                            </button>
                            {(teacherTimerStatus === 'running' || teacherTimerStatus === 'paused') && (
                              <button
                                type="button"
                                data-testid="teacher-timer-pause-btn"
                                onClick={handleTogglePauseTeacherTimer}
                                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-[#1B263B] text-[13px] font-bold cursor-pointer transition"
                              >
                                {teacherTimerStatus === 'running' ? 'Tạm dừng' : 'Tiếp tục'}
                              </button>
                            )}
                            {teacherTimerStatus !== 'off' && (
                              <button
                                type="button"
                                data-testid="teacher-timer-stop-btn"
                                onClick={handleStopTeacherTimer}
                                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white hover:bg-red-50 border border-slate-300 hover:border-red-300 text-[#1B263B] hover:text-[#B91C1C] text-[13px] font-bold cursor-pointer transition"
                              >
                                Tắt
                              </button>
                            )}
                          </div>

                          <div className="text-[12px] text-[#475569] leading-snug">
                            Hết giờ chỉ hiện thông báo, không khóa hay tự nộp bài.
                            {activeLiveRoomCode
                              ? ` Đang đồng bộ sang phòng ${formatRoomCode(activeLiveRoomCode)}.`
                              : ' Khi mở phòng học, học sinh sẽ tự thấy đồng hồ.'}
                          </div>
                        </div>
                      )}
                    </div>

                    {activeGame !== 'home' && (
                      <button
                        type="button"
                        data-testid="worksheet-print-btn"
                        onClick={() => {
                          close();
                          setWorksheetOpen(true);
                          playSound('click', soundEnabled);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-[#1B263B] transition cursor-pointer flex items-center gap-1.5"
                        title="Xuất phiếu bài tập A4 / In PDF từ danh sách câu hỏi đang lọc"
                      >
                        <Printer className="w-4 h-4 text-slate-600" />
                        <span>Xuất phiếu</span>
                      </button>
                    )}

                    {activeGame !== 'home' && (
                      <button
                        type="button"
                        data-testid="copy-share-link-btn"
                        onClick={() => {
                          close();
                          setRoomModalOpen(true);
                          playSound('click', soundEnabled);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white text-[#1B263B] hover:bg-slate-50 transition cursor-pointer flex items-center gap-1.5"
                        title="Mở bảng Tạo mã lớp để tạo mã phòng có hạn cho trò chơi này"
                      >
                        <Copy className="w-4 h-4 text-slate-600" />
                        <span>Copy link giao bài</span>
                      </button>
                    )}

                    <div className="pt-1.5 border-t border-slate-100 space-y-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          data-testid="live-sync-status-badge"
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                            liveSyncStatus.status === 'connected'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : liveSyncStatus.status === 'waiting'
                                ? 'bg-amber-50 border-amber-200 text-amber-900'
                                : 'bg-slate-100 border-slate-200 text-slate-700'
                          }`}
                          title={activeLiveRoomCode ? `Kênh P2P: chemgames-live-${activeLiveRoomCode}` : 'Chế độ cục bộ'}
                        >
                          <span
                            aria-hidden="true"
                            className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                              liveSyncStatus.status === 'connected'
                                ? 'bg-emerald-500'
                                : liveSyncStatus.status === 'waiting'
                                  ? 'bg-amber-400'
                                  : 'bg-slate-400'
                            }`}
                          />
                          <span>{liveSyncStatus.label}</span>
                        </span>
                        {activeLiveRoomCode && (
                          <button
                            type="button"
                            onClick={handleCloseLiveRoom}
                            aria-label="Đóng phòng đồng bộ P2P"
                            title="Đóng kênh đồng bộ 1-1"
                            className="p-1 rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {activeLiveRoomCode && (
                        <button
                          type="button"
                          data-testid="toggle-sync-navigation-btn"
                          onClick={() => {
                            setFollowTeacherNav((v) => !v);
                            playSound('click', soundEnabled);
                          }}
                          className={`w-full px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition flex items-center gap-1.5 ${
                            followTeacherNav
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                          title="Tự động đồng bộ màn hình bài tập của Học sinh theo câu/trò chơi bạn đang mở"
                        >
                          <Link2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Đồng bộ màn hình: {followTeacherNav ? 'Bật' : 'Tắt'}</span>
                        </button>
                      )}
                      {teacherSyncOutOfScope && (
                        <div
                          data-testid="teacher-sync-out-of-scope-menu"
                          className="rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900"
                        >
                          Học sinh không được giao phần này nên không chuyển theo.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </Menu>
            )}

            {/* Menu 2: Tra cứu (Kho kiến thức, Bảng tuần hoàn, Công cụ Hóa, Thư viện 3D) */}
            <Menu
              label="Tra cứu"
              buttonTestId="header-lookup-menu-btn"
              menuTestId="header-lookup-menu"
              variant="secondary"
              icon={<BookOpen className="w-4 h-4" />}
              panelClassName="w-60"
            >
              {({ close }) => (
                <div className="space-y-1 text-xs">
                  {!isRoomCodeStudent && (
                    <button
                      type="button"
                      data-testid="open-kho-kien-thuc-btn"
                      onClick={() => {
                        close();
                        setKhoOpen(true);
                        playSound('click', soundEnabled);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                      title={`Mở Kho kiến thức (${KHO_HERO_STATS.bai} bài, ${KHO_HERO_STATS.congThuc} công thức, ${KHO_HERO_STATS.bay} bẫy hay gặp – không mất câu đang làm)`}
                    >
                      <BookOpen className="w-4 h-4 text-[#C93C1B] shrink-0" />
                      <span>Kho kiến thức</span>
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="open-periodic-table-btn"
                    onClick={() => {
                      close();
                      setPeriodicTableOpen(true);
                      playSound('click', soundEnabled);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    title="Mở Bảng tuần hoàn tra cứu nhanh (không làm mất tiến độ câu đang làm)"
                  >
                    <Table2 className="w-4 h-4 text-slate-600 shrink-0" />
                    <span>Bảng tuần hoàn</span>
                  </button>

                  <button
                    type="button"
                    data-testid="open-chem-toolkit-btn"
                    onClick={() => {
                      close();
                      setToolkitOpen(true);
                      playSound('click', soundEnabled);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    title="Mở Bộ Công cụ Hóa học: Tính M, % khối lượng, Bảng tính tan & Đổi mol (24,79 L/mol)"
                  >
                    <FlaskConical className="w-4 h-4 text-slate-600 shrink-0" />
                    <span>Công cụ Hóa</span>
                  </button>

                  <button
                    type="button"
                    data-testid="open-chem3d-library-btn"
                    onClick={() => {
                      close();
                      setChem3dLibraryMode(true);
                      setChem3dOpen(true);
                      playSound('click', soundEnabled);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    title="Mở Thư viện 3D & Thí nghiệm tương tác phủ toàn bộ lớp 7–12"
                  >
                    <Box className="w-4 h-4 text-slate-600 shrink-0" />
                    <span>Thư viện 3D</span>
                  </button>
                </div>
              )}
            </Menu>

            {/* Nút bật/tắt nhanh Bút giảng bài / Laser Pointer */}
            {canUseAnnotateButton && (
              <Button
                variant={annotateEnabled ? 'navy' : 'secondary'}
                size="sm"
                data-testid="toggle-annotate-btn"
                onClick={() => {
                  setAnnotateEnabled((v) => !v);
                  playSound('click', soundEnabled);
                }}
                leftIcon={<PenTool className="w-3.5 h-3.5 shrink-0" />}
                title="Bật/tắt Bút giảng bài & Laser Pointer (phím tắt L, P, H, S, E, Ctrl+Z, Esc)"
              >
                <span className="hidden sm:inline">
                  {accessState.isTeacher || accessState.isGuestPreview ? 'Bút giảng bài' : 'Bút chỉ chỗ sai'}
                </span>
              </Button>
            )}

            {FEATURES.scoring && (
              <>
                <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 text-[#1B263B] px-2 py-1 rounded-lg text-xs font-bold shrink-0">
                  <Trophy className="w-3.5 h-3.5 text-amber-600" />
                  <span className="font-mono tabular-nums">{totalScore}</span>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 text-slate-700 px-2 py-1 rounded-lg text-xs font-semibold shrink-0">
                  <Flame className="w-3.5 h-3.5 text-slate-600" />
                  <span className="font-mono tabular-nums">{streak}</span>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setSoundEnabled(s => !s)}
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer shrink-0"
              title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
              aria-label={soundEnabled ? 'Tắt âm thanh hiệu ứng' : 'Bật âm thanh hiệu ứng'}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-600" />}
            </button>

            {effectiveTeacherMode && (
              <button
                type="button"
                data-testid="exit-teacher-mode-btn"
                onClick={handleExitTeacherMode}
                className="px-2 py-1 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-700 border border-slate-200 hover:border-red-200 text-slate-700 text-xs font-semibold cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0 transition"
                title="Thoát Chế độ Giáo viên và giữ nguyên trang đang mở"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Thoát chế độ giáo viên</span>
              </button>
            )}

            {(accessState.isGuestPreview || accessState.isRoomStudent) && (
              <div className="flex items-center gap-1.5" data-testid="guest-preview-controls">
                {accessState.isRoomStudent && accessState.roomCode && (
                  <span
                    data-testid="room-code-active-badge"
                    className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[#1B263B] text-xs font-bold font-mono"
                  >
                    Phòng: {accessState.roomCode}
                  </span>
                )}
                {accessState.isGuestPreview && (
                  <span
                    data-testid="guest-preview-badge"
                    className="hidden md:inline-flex items-center px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold"
                  >
                    Xem thử (Khách)
                  </span>
                )}
                <button
                  type="button"
                  data-testid="exit-guest-preview-btn"
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-700 border border-slate-200 hover:border-red-200 text-slate-700 text-xs font-semibold cursor-pointer flex items-center gap-1 transition"
                  title="Thoát chế độ xem thử, xóa phiên và khóa lại bằng mật khẩu"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Thoát chế độ xem thử / Khóa lại</span>
                </button>
              </div>
            )}
            </div>
          );

          if (isDesktopLg) {
            return (
              <header className={`sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-3 sm:px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 ${isDesktopSidebarAutoHide && !isSidebarButtonHidden ? 'lg:pl-16' : ''}`}>
                {teacherTitleRow}
                {teacherActionsRow}
                {teacherSyncOutOfScope && (
                  <div
                    data-testid="teacher-sync-out-of-scope"
                    className="w-full rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-900"
                  >
                    Học sinh không được giao phần này nên không chuyển theo.
                  </div>
                )}
              </header>
            );
          }

          // Trên điện thoại (< lg) khi là giáo viên: gom thanh công cụ vào ĐÚNG 1 hàng gọn: "Tạo mã lớp", "Công cụ giáo viên" và nút "⋯"
          const teacherMobileCompactToolbar = accessState.isTeacher ? (
            <div className="flex items-center justify-between gap-1.5 w-full min-w-0">
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <Button
                  variant="navy"
                  size="sm"
                  data-testid="header-create-room-code-btn"
                  onClick={() => {
                    setRoomModalOpen(true);
                    playSound('click', soundEnabled);
                  }}
                  leftIcon={<KeyRound className="w-3.5 h-3.5 shrink-0" />}
                  className="shrink-0 whitespace-nowrap"
                >
                  <span>Tạo mã lớp</span>
                </Button>

                <Menu
                  label="Công cụ GV"
                  buttonTestId="header-teacher-menu-btn"
                  menuTestId="header-teacher-menu"
                  variant={teacherMode ? 'amber' : 'secondary'}
                  icon={<GraduationCap className="w-4 h-4 shrink-0" />}
                  className="shrink-0"
                  badge={
                    sessionMistakes.length > 0 ? (
                      <span className="px-1.5 py-0.5 rounded-lg bg-[#1B263B] text-white text-xs font-bold tabular-nums">
                        {sessionMistakes.length}
                      </span>
                    ) : null
                  }
                  panelClassName="w-72"
                >
                  {({ close }) => (
                    <div className="space-y-1.5 text-xs">
                      {!accessState.isScopedStudent && !accessState.isGuestPreview && !accessState.isRoomStudent && (
                        <button
                          type="button"
                          data-testid="toggle-teacher-mode-btn"
                          onClick={() => {
                            setTeacherMode((t) => {
                              const next = !t;
                              writePersistedTeacherMode(next);
                              return next;
                            });
                            playSound('click', soundEnabled);
                          }}
                          className={`w-full px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer flex items-center justify-between ${
                            teacherMode
                              ? 'bg-amber-50 border-amber-300 text-amber-900 font-bold'
                              : 'bg-white border-slate-200 text-[#1B263B] hover:bg-slate-50'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5">
                            <GraduationCap className="w-4 h-4 text-amber-700" />
                            <span>Chế độ GV:</span>
                          </span>
                          <span className={`px-2 py-0.5 rounded-lg font-bold ${teacherMode ? 'bg-amber-400 text-[#1B263B]' : 'bg-slate-100 text-slate-700'}`}>
                            {teacherMode ? 'BẬT' : 'TẮT'}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        data-testid="teacher-recap-btn"
                        onClick={() => {
                          close();
                          setRecapOpen(true);
                          playSound('click', soundEnabled);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-[#1B263B] transition cursor-pointer flex items-center gap-1.5"
                      >
                        <Pin className="w-4 h-4 text-slate-600" />
                        <span>Chốt lỗi ({sessionMistakes.length})</span>
                      </button>
                      <button
                        type="button"
                        data-testid="teacher-timer-menu-btn"
                        onClick={() => {
                          setTimerPanelOpen((o) => !o);
                          playSound('click', soundEnabled);
                        }}
                        className="w-full px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-[#1B263B] transition cursor-pointer flex items-center justify-between"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-slate-600" />
                          <span>Hẹn giờ</span>
                        </span>
                        <span className="px-2 py-0.5 rounded-lg font-bold bg-slate-100 text-slate-700">
                          {teacherTimerStatus === 'off' ? 'TẮT' : teacherTimerStatus === 'finished' ? 'Hết giờ' : teacherTimer.formatted}
                        </span>
                      </button>
                      {activeGame !== 'home' && (
                        <button
                          type="button"
                          data-testid="worksheet-print-btn"
                          onClick={() => {
                            close();
                            setWorksheetOpen(true);
                            playSound('click', soundEnabled);
                          }}
                          className="w-full px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-[#1B263B] transition cursor-pointer flex items-center gap-1.5"
                        >
                          <Printer className="w-4 h-4 text-slate-600" />
                          <span>Xuất phiếu</span>
                        </button>
                      )}
                      {activeGame !== 'home' && (
                        <button
                          type="button"
                          data-testid="copy-share-link-btn"
                          onClick={() => {
                            close();
                            setRoomModalOpen(true);
                            playSound('click', soundEnabled);
                          }}
                          className="w-full px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 bg-white hover:bg-slate-50 text-[#1B263B] transition cursor-pointer flex items-center gap-1.5"
                        >
                          <Copy className="w-4 h-4 text-slate-600" />
                          <span>Copy link giao bài</span>
                        </button>
                      )}
                    </div>
                  )}
                </Menu>
              </div>

              <Menu
                label="⋯"
                buttonTestId="teacher-mobile-more-menu-btn"
                menuTestId="teacher-mobile-more-menu"
                variant="secondary"
                panelClassName="w-64"
              >
                {({ close }) => (
                  <div className="space-y-1 text-xs">
                    <div className="px-1 text-[13px] font-bold text-slate-500">Tra cứu</div>
                    {!isRoomCodeStudent && (
                      <button
                        type="button"
                        data-testid="open-kho-kien-thuc-btn"
                        onClick={() => {
                          close();
                          setKhoOpen(true);
                          playSound('click', soundEnabled);
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                      >
                        <BookOpen className="w-4 h-4 text-[#C93C1B] shrink-0" />
                        <span>Kho kiến thức</span>
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid="open-periodic-table-btn"
                      onClick={() => {
                        close();
                        setPeriodicTableOpen(true);
                        playSound('click', soundEnabled);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    >
                      <Table2 className="w-4 h-4 text-slate-600 shrink-0" />
                      <span>Bảng tuần hoàn</span>
                    </button>
                    <button
                      type="button"
                      data-testid="open-chem-toolkit-btn"
                      onClick={() => {
                        close();
                        setToolkitOpen(true);
                        playSound('click', soundEnabled);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    >
                      <FlaskConical className="w-4 h-4 text-slate-600 shrink-0" />
                      <span>Công cụ Hóa</span>
                    </button>
                    <button
                      type="button"
                      data-testid="open-chem3d-library-btn"
                      onClick={() => {
                        close();
                        setChem3dLibraryMode(true);
                        setChem3dOpen(true);
                        playSound('click', soundEnabled);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                    >
                      <Box className="w-4 h-4 text-slate-600 shrink-0" />
                      <span>Thư viện 3D</span>
                    </button>
                    <div className="pt-1.5 border-t border-slate-100 space-y-1">
                      {canUseAnnotateButton && (
                        <button
                          type="button"
                          data-testid="toggle-annotate-btn"
                          onClick={() => {
                            close();
                            setAnnotateEnabled((v) => !v);
                            playSound('click', soundEnabled);
                          }}
                          className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer flex items-center gap-2 transition ${
                            annotateEnabled
                              ? 'bg-[#1B263B] text-white border-[#1B263B]'
                              : 'bg-white hover:bg-slate-50 border-slate-200 text-[#1B263B]'
                          }`}
                        >
                          <PenTool className="w-4 h-4 shrink-0" />
                          <span>{annotateEnabled ? 'Tắt bút giảng bài' : 'Bút giảng bài'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSoundEnabled((s) => !s)}
                        className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                      >
                        {soundEnabled ? <Volume2 className="w-4 h-4 text-slate-600 shrink-0" /> : <VolumeX className="w-4 h-4 text-slate-600 shrink-0" />}
                        <span>{soundEnabled ? 'Âm thanh: Đang bật' : 'Âm thanh: Đang tắt'}</span>
                      </button>
                      <button
                        type="button"
                        data-testid="toggle-motion-btn"
                        onClick={handleToggleMotion}
                        className="w-full px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1B263B] text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                      >
                        {motionEnabled ? <Play className="w-4 h-4 text-slate-600 shrink-0" /> : <Pause className="w-4 h-4 text-slate-600 shrink-0" />}
                        <span>{motionEnabled ? 'Chuyển động: Bật' : 'Chuyển động: Tắt'}</span>
                      </button>
                      {effectiveTeacherMode && (
                        <button
                          type="button"
                          data-testid="exit-teacher-mode-btn"
                          onClick={() => {
                            close();
                            handleExitTeacherMode();
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-700 border border-slate-200 hover:border-red-200 text-slate-700 text-xs font-semibold cursor-pointer flex items-center gap-2 transition"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>Thoát chế độ giáo viên</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </Menu>
            </div>
          ) : (
            teacherActionsRow
          );

          return (
            <>
              <header
                data-testid="teacher-mobile-sticky-header"
                className={`sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-3 py-1.5 flex items-center justify-between gap-2 ${isDesktopSidebarAutoHide && !isSidebarButtonHidden ? 'lg:pl-16' : ''}`}
              >
                {teacherTitleRow}
              </header>
              <div
                data-testid="teacher-mobile-scroll-toolbar"
                className="bg-white border-b border-slate-200 px-3 py-1.5"
              >
                {teacherMobileCompactToolbar}
              </div>
            </>
          );
        })()}

        {/* Workspace */}
        <TeacherSessionContext.Provider value={teacherSessionValue}>
        <main
          className={`flex-1 py-2 ${
            activeGame === 'balance'
              ? 'max-w-[1600px] px-3 lg:px-5'
              : 'max-w-7xl px-4 sm:px-6'
          } w-full mx-auto min-w-0`}
        >
          <div ref={annotateContentRef} className="relative">
          {copyToast && (
            <div className="mb-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 shadow-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Đã copy link giao bài (hạn dùng: {copyToast}). Học sinh mở link sẽ được khóa đúng game và lớp đang chọn.</span>
            </div>
          )}

          {accessState.isScopedStudent && activeGame !== 'home' && (
            <div className="mb-3 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <div className="text-xs sm:text-sm font-semibold text-[#1B263B] flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-[#1B263B] border border-slate-200 text-xs font-bold">
                  Phiên giao bài
                </span>
                <span>
                  Đã làm: <b className="font-mono text-[#1B263B]">{sessionStats.doneCount}</b> câu · Đúng:{' '}
                  <b className="font-mono text-emerald-700">
                    {sessionStats.correctCount}/{sessionStats.doneCount}
                  </b>
                </span>
                {accessState.expiresAt && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-lg">
                    <Clock className="w-3.5 h-3.5 text-amber-700" />
                    Hạn: {new Date(accessState.expiresAt).toLocaleString('vi-VN')}
                  </span>
                )}
              </div>
              <button
                type="button"
                data-testid="submit-zalo-top-btn"
                onClick={handleSubmitZaloReport}
                className="bg-[#C93C1B] hover:bg-[#AE3215] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1.5 shadow-xs transition"
              >
                <Send className="w-3.5 h-3.5" /> Nộp kết quả cho thầy
              </button>
            </div>
          )}

          {reportToast && (
            <div
              data-testid="zalo-report-toast"
              className="mb-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl px-4 py-3 text-xs space-y-1.5 shadow-xs"
            >
              <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Đã copy báo cáo vào Clipboard. Hãy mở Zalo và Dán gửi thầy Công Tiến:</span>
              </div>
              <div className="bg-white border border-emerald-200 rounded-xl px-3 py-2 font-mono text-xs text-[#1B263B] select-all break-words">
                {reportToast}
              </div>
            </div>
          )}

          {activeGame === 'home' && !accessState.isScopedStudent && (
            <div className="space-y-5">
              {isStudentView && (
                <div
                  data-testid="student-home-scope"
                  className="bg-white rounded-2xl px-4 py-3 border border-slate-200 shadow-xs text-sm font-bold text-[#1B263B]"
                >
                  Phạm vi được giao: {formatPhamViLabel({
                    grade: accessState.allowedGrade || 'all',
                    chapterIds: accessState.roomChapterIds || [],
                  })}
                </div>
              )}

              {/* Hero Banner (ẩn ở màn hình học sinh tối giản để vào thẳng danh sách bài được giao) */}
              {!isStudentView && (
              <div className="bg-[#1B263B] text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-sm relative overflow-hidden">
                <div className="relative z-10 max-w-3xl space-y-3">
                  <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1 rounded-lg text-xs font-semibold text-amber-300">
                    <Sparkles className="w-3.5 h-3.5" /> v5.0 (Full KNTT 7–12) • {visibleGames.length} Trò chơi GDPT 2018 – Kết nối tri thức
                  </div>
                  <h2 className="text-2xl font-bold">
                    Học Hóa học 7–12 qua {GAMES.length} trò chơi tương tác trực quan
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {lockedGradeNum !== null
                      ? `Tài khoản đang mở chế độ riêng cho ${getGradeLabel(String(lockedGradeNum))}. `
                      : 'Chọn khối lớp ở thanh bên trái để lọc nhanh học liệu (các game không thuộc lớp sẽ tự động ẩn). '}
                    {accessState.isGuestPreview ? (
                      <>
                        Đang truy cập ở <b className="text-amber-300">Chế độ Xem thử Công khai (Khách)</b>: trải nghiệm đầy đủ các trò chơi và học liệu KNTT theo chuẩn học sinh (không mở đáp án Giáo viên).
                      </>
                    ) : (
                      <>
                        Bật <b className="text-amber-300">Chế độ Giáo viên</b> trong menu Công cụ giáo viên để nhảy nhanh bất kỳ bài nào kèm Gợi ý từng bước và Giải thích bản chất.
                      </>
                    )}
                  </p>
                  {!isRoomCodeStudent && (
                    <div className="pt-1 flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        data-testid="home-kho-kien-thuc-btn"
                        onClick={() => {
                          setKhoOpen(true);
                          playSound('click', soundEnabled);
                        }}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#B23315] text-white text-sm font-bold cursor-pointer inline-flex items-center gap-2 shadow-xs transition"
                      >
                        <BookOpen className="w-4 h-4 shrink-0" />
                        <span>Kho kiến thức</span>
                      </button>
                      <span className="text-xs text-slate-300">
                        {KHO_HERO_STATS.bai} bài học · {KHO_HERO_STATS.congThuc} công thức · {KHO_HERO_STATS.baiTap} bài tập · {KHO_HERO_STATS.bay} bẫy hay gặp (Lớp 7 đến 12)
                      </span>
                    </div>
                  )}
                </div>
              </div>
              )}

              {/* Thanh Tiến độ cá nhân: khi FEATURES.scoring = false chỉ giữ Ôn câu hay sai & Sao lưu, không để khoảng trống */}
              {!isStudentView && (
              <div
                data-testid="student-progress-bar"
                className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2.5 text-xs"
              >
                {FEATURES.scoring && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      data-testid="student-rank-badge"
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1B263B] text-amber-300 font-bold"
                    >
                      <Trophy className="w-3.5 h-3.5" />
                      <span>{chemRank.title} · <span className="font-mono tabular-nums">{studentProgress.xp} XP</span></span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 font-semibold">
                      <Flame className="w-3.5 h-3.5 text-slate-600" />
                      <span>Chuỗi học: <b className="font-mono tabular-nums">{studentProgress.streak}</b> ngày</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-semibold">
                      <Trophy className="w-3.5 h-3.5 text-amber-600" />
                      <span>Huy hiệu: <b className="font-mono tabular-nums">{earnedBadges.length}</b> chương</span>
                    </span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="wrong-review-toggle-btn"
                    onClick={() => {
                      setWrongReviewMode((v) => !v);
                      playSound('click', soundEnabled);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-semibold border transition cursor-pointer flex items-center gap-1.5 ${
                      wrongReviewMode
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold shadow-xs'
                        : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="tabular-nums">Ôn câu hay sai ({wrongItemIds.length} câu)</span>
                  </button>

                  <button
                    type="button"
                    data-testid="open-backup-modal-btn"
                    onClick={() => {
                      setBackupOpen(true);
                      playSound('click', soundEnabled);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-[#1B263B] border border-slate-200 font-semibold cursor-pointer transition inline-flex items-center gap-1.5"
                  >
                    <ClipboardList className="w-3.5 h-3.5 text-slate-600" />
                    <span>Sao lưu / Khôi phục mã ẩn danh</span>
                  </button>
                </div>
              </div>
              )}

              {/* Nhiệm vụ hằng ngày & Phân tích điểm mạnh/yếu theo Chương */}
              {!isStudentView && (
              <div className={`grid grid-cols-1 ${FEATURES.scoring ? 'lg:grid-cols-2' : ''} gap-3`}>
                {FEATURES.scoring && (
                <div
                  data-testid="daily-quests-card"
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm text-[#1B263B] flex items-center gap-1.5">
                      <Zap className="w-4 h-4 text-amber-600" />
                      <span>Nhiệm vụ hôm nay</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-600 font-mono tabular-nums">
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
                          <div className="flex items-center justify-between gap-2 font-semibold">
                            <span className="inline-flex items-center gap-1.5">
                              {q.completed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                              <span>{q.title}</span>
                            </span>
                            <span className="shrink-0 text-xs font-bold font-mono tabular-nums text-amber-800">
                              +{q.xpReward} XP · {q.current}/{q.target}
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${q.completed ? 'bg-emerald-600' : 'bg-[#1B263B]'}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                )}

                <div
                  data-testid="topic-analytics-card"
                  className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm text-[#1B263B]">
                      Phân tích điểm mạnh / yếu theo Chương
                    </div>
                    <span className="text-xs font-semibold text-slate-600">
                      Cảnh báo &lt; 60% đúng
                    </span>
                  </div>
                  {visibleTopicAnalytics.length === 0 ? (
                    <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 text-xs text-slate-600 leading-relaxed">
                      Hãy hoàn thành vài câu hỏi để hệ thống tự động thống kê tỷ lệ đúng (%) từng chương và đề xuất phần <b>Cần củng cố</b>.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {visibleTopicAnalytics.slice(0, 6).map((row) => (
                        <div
                          key={row.key}
                          className={`rounded-xl border px-3 py-2 text-xs flex items-center justify-between gap-2 ${
                            row.needsReview
                              ? 'bg-red-50 border-red-200'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-[#1B263B] truncate" title={row.label}>
                              {row.grade ? `Lớp ${row.grade} · ` : ''}{row.label}
                            </div>
                            <div className="text-xs text-slate-600 mt-0.5 flex items-center gap-2">
                              <span className="font-semibold font-mono tabular-nums">{row.accuracyPct}% ({row.correct}/{row.total} câu)</span>
                              {row.needsReview ? (
                                <span className="px-1.5 py-0.5 rounded-lg bg-red-100 text-red-800 font-semibold text-xs">
                                  Cần củng cố
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 font-semibold text-xs">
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
                              className="shrink-0 px-3 py-1.5 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white font-bold text-xs cursor-pointer"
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
              )}

              {wrongReviewMode && visibleGames.length === 0 && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-2">
                  <div className="font-bold text-emerald-900 text-sm sm:text-base">
                    Hiện không còn câu nào trong danh sách hay sai của bộ lọc này.
                  </div>
                  <p className="text-xs text-emerald-800">
                    Mỗi câu sai khi trả lời đúng 2 lần liên tiếp sẽ tự động được gỡ khỏi danh sách ôn tập.
                  </p>
                  <button
                    type="button"
                    onClick={() => setWrongReviewMode(false)}
                    className="bg-[#1B263B] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    Quay lại toàn bộ trò chơi
                  </button>
                </div>
              )}

              {/* Lộ trình 7 Chương + Chuyên đề Hóa học 10 KNTT khi đang lọc Lớp 10 */}
              {!wrongReviewMode && !accessState.isRoomStudent && (lockedGradeNum === 10 || gradeFilter === '10') ? (
                <div className="space-y-6" data-testid="grade10-kntt-roadmap">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base sm:text-lg font-extrabold text-[#1B263B]">
                          Lộ trình 7 Chương &amp; Chuyên đề – Hóa học 10 (KNTT)
                        </h3>
                        <p className="text-xs text-slate-600">
                          Bấm trực tiếp vào từng chương để mở đúng bài học &amp; mô phỏng tương tác trọng tâm.
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                        SGK Kết nối tri thức
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                      {/* Chương 1 */}
                      <div
                        data-testid="g10-chapter-1"
                        onClick={() => navigateToGame('orbital', 'ao')}
                        className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#1B263B] hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-3 shadow-xs min-w-0"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-bold">Chương 1</span>
                            <span className="text-xs font-mono font-semibold text-slate-600">{gameCounts.orbital || 0} câu</span>
                          </div>
                          <h4 className="font-bold text-sm sm:text-base text-[#1B263B]">Cấu tạo nguyên tử</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Hạt cơ bản, đồng vị, phân lớp e, điền ô lượng tử (AO) và quy tắc Hund – Pauli.
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold text-[#1B263B]">
                          <span>Ô lượng tử &amp; Cấu hình e</span>
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#C93C1B] text-white shrink-0">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>

                      {/* Chương 2 */}
                      <div
                        data-testid="g10-chapter-2"
                        onClick={() => navigateToGame('periodic_trend', '')}
                        className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#1B263B] hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-3 shadow-xs min-w-0"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-bold">Chương 2</span>
                            <span className="text-xs font-mono font-semibold text-slate-600">{gameCounts.periodic_trend || 0} câu</span>
                          </div>
                          <h4 className="font-bold text-sm sm:text-base text-[#1B263B]">Bảng tuần hoàn &amp; Định luật tuần hoàn</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Biến đổi bán kính r, độ âm điện χ, oxide – hydroxide cao nhất Chu kì 3 &amp; Nhóm A.
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold text-[#1B263B]">
                          <span>Bảng tuần hoàn &amp; Hub 6 tab</span>
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#C93C1B] text-white shrink-0">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>

                      {/* Chương 3 (2 nút vào nhanh) */}
                      <div
                        data-testid="g10-chapter-3"
                        className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#1B263B] hover:shadow-md transition flex flex-col justify-between gap-3 shadow-xs min-w-0"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-bold">Chương 3</span>
                            <span className="text-xs font-mono font-semibold text-slate-600">
                              {(gameCounts.lewis || 0) + (gameCounts.intermolecular || 0)} câu
                            </span>
                          </div>
                          <h4 className="font-bold text-sm sm:text-base text-[#1B263B]">Liên kết hóa học</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Công thức electron, Lewis, CTCT, liên kết ion, cộng hóa trị, liên kết Hydrogen &amp; vdW.
                          </p>
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100">
                          <button
                            type="button"
                            data-testid="g10-ch3-lewis-btn"
                            onClick={() => navigateToGame('lewis', 'draw')}
                            className="px-2.5 py-2 rounded-xl bg-[#1B263B] hover:bg-[#273854] text-white text-xs font-bold cursor-pointer transition text-center"
                          >
                            Lewis &amp; Electron
                          </button>
                          <button
                            type="button"
                            data-testid="g10-ch3-hbond-btn"
                            onClick={() => navigateToGame('intermolecular', '')}
                            className="px-2.5 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white text-xs font-bold cursor-pointer transition text-center"
                          >
                            Hydrogen &amp; t°s
                          </button>
                        </div>
                      </div>

                      {/* Chương 4 */}
                      <div
                        data-testid="g10-chapter-4"
                        onClick={() => navigateToGame('balance', 'redox4step')}
                        className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#1B263B] hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-3 shadow-xs min-w-0"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-bold">Chương 4</span>
                            <span className="text-xs font-mono font-semibold text-slate-600">{gameCounts.balance || 0} câu</span>
                          </div>
                          <h4 className="font-bold text-sm sm:text-base text-[#1B263B]">Phản ứng oxi hóa – khử</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Xác định số oxi hóa (dấu trước, số sau), chất khử – chất oxi hóa &amp; thăng bằng e 4 bước KNTT.
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold text-[#1B263B]">
                          <span>Oxi hóa – Khử (4 bước)</span>
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#C93C1B] text-white shrink-0">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>

                      {/* Chương 5 */}
                      <div
                        data-testid="g10-chapter-5"
                        onClick={() => navigateToGame('thermo_kinetics', 'enthalpy_lab')}
                        className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#1B263B] hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-3 shadow-xs min-w-0"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-bold">Chương 5</span>
                            <span className="text-xs font-mono font-semibold text-slate-600">Enthalpy</span>
                          </div>
                          <h4 className="font-bold text-sm sm:text-base text-[#1B263B]">Năng lượng hóa học</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Sơ đồ mức năng lượng Tỏa/Thu nhiệt &amp; đối chiếu công thức Δ<sub>f</sub>H°₂₉₈ (Sau − Trước) vs E<sub>b</sub> (Trước − Sau).
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold text-[#1B263B]">
                          <span>Sơ đồ Enthalpy</span>
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#C93C1B] text-white shrink-0">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>

                      {/* Chương 6 */}
                      <div
                        data-testid="g10-chapter-6"
                        onClick={() => navigateToGame('thermo_kinetics', 'kinetics_lab')}
                        className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#1B263B] hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-3 shadow-xs min-w-0"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-bold">Chương 6</span>
                            <span className="text-xs font-mono font-semibold text-slate-600">Tốc độ</span>
                          </div>
                          <h4 className="font-bold text-sm sm:text-base text-[#1B263B]">Tốc độ phản ứng hóa học</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Buồng mô phỏng hạt va chạm hiệu quả (5 yếu tố + xúc tác hạ E<sub>a</sub>) &amp; quy tắc Van&apos;t Hoff.
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold text-[#1B263B]">
                          <span>Buồng Va chạm &amp; Van&apos;t Hoff</span>
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#C93C1B] text-white shrink-0">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>

                      {/* Chương 7 */}
                      <div
                        data-testid="g10-chapter-7"
                        onClick={() => navigateToGame('lab', 'halogen_ch7')}
                        className="bg-white rounded-2xl p-4 border border-slate-200 hover:border-[#1B263B] hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-3 shadow-xs min-w-0"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-[#1B263B] text-amber-300 text-xs font-bold">Chương 7</span>
                            <span className="text-xs font-mono font-semibold text-slate-600">{gameCounts.lab || 0} câu</span>
                          </div>
                          <h4 className="font-bold text-sm sm:text-base text-[#1B263B]">Nguyên tố nhóm VIIA (Halogen)</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">
                            Thí nghiệm đẩy Halogen, nhận biết 4 ion X⁻ bằng AgNO₃, bẫy NaX + H₂SO₄ đặc &amp; tính acid HX.
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold text-[#1B263B]">
                          <span>Lab Ch. 7: Nhóm Halogen</span>
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#C93C1B] text-white shrink-0">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>

                      {/* Chuyên đề Hóa 10 [CĐ] */}
                      <div
                        data-testid="g10-chapter-cd"
                        onClick={() => navigateToGame('hybridization', '')}
                        className="bg-amber-50/60 rounded-2xl p-4 border border-amber-200 hover:border-[#1B263B] hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-3 shadow-xs min-w-0"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-amber-400 text-[#1B263B] text-xs font-extrabold">Chuyên đề [CĐ]</span>
                            <span className="text-xs font-mono font-semibold text-slate-700">{gameCounts.hybridization || 0} câu</span>
                          </div>
                          <h4 className="font-bold text-sm sm:text-base text-[#1B263B]">Xen phủ AO, σ/π &amp; Lai hóa</h4>
                          <p className="text-xs text-slate-700 leading-relaxed">
                            Ghép 4 kiểu xen phủ cơ bản, đếm σ/π, năng lượng E<sub>b</sub> và chuyên đề lai hóa sp/sp²/sp³.
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-amber-200/80 text-xs font-bold text-[#1B263B]">
                          <span>Mở Chuyên đề Hóa 10</span>
                          <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#1B263B] text-white shrink-0">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Hàng tách riêng: Ôn tập nền tảng (dùng chung 8–12) */}
                  {(() => {
                    const foundationIds = ['drill', 'mole', 'nomenclature', 'metal', 'bingo'];
                    const foundationGames = visibleGames.filter((g) => foundationIds.includes(g.id));
                    if (foundationGames.length === 0) return null;
                    return (
                      <div className="space-y-2.5" data-testid="grade10-foundation-section">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm sm:text-base font-extrabold text-[#1B263B]">
                            Ôn tập nền tảng (Dùng chung 7–12)
                          </h3>
                          <span className="text-xs text-slate-500 font-semibold">
                            Củng cố danh pháp, tính toán mol &amp; phản xạ nhanh
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                          {foundationGames.map((g) => {
                            const Icon = g.icon;
                            const count = gameCounts[g.id] || 0;
                            return (
                              <button
                                key={g.id}
                                type="button"
                                onClick={() => navigateToGame(g.id, '')}
                                className="bg-white rounded-2xl p-3.5 border border-slate-200 hover:border-[#1B263B] hover:shadow-sm transition cursor-pointer text-left flex flex-col justify-between gap-2.5 min-w-0"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="w-9 h-9 rounded-xl bg-slate-100 text-[#1B263B] flex items-center justify-center shrink-0">
                                    <Icon className="w-4 h-4" />
                                  </div>
                                  <span className="px-2 py-0.5 rounded-lg text-[13px] font-semibold font-mono bg-slate-100 text-slate-700">
                                    {count} {g.id === 'bingo' ? 'bộ' : 'câu'}
                                  </span>
                                </div>
                                <div>
                                  <div className="font-bold text-xs sm:text-sm text-[#1B263B]">{getGameTitle(g)}</div>
                                  <div className="text-[13px] text-slate-600 line-clamp-2 mt-0.5">{g.desc}</div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
              /* Lưới các trò chơi khả dụng (Tất cả / Khối 8, 9, 11, 12 / Ôn câu hay sai) */
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {visibleGames.map((g, idx) => {
                  const Icon = g.icon;
                  const count = gameCounts[g.id] || 0;
                  const displayNum = idx + 1;
                  return (
                    <div
                      key={g.id}
                      onClick={() => navigateToGame(g.id, '')}
                      className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-[#1B263B] hover:shadow-md transition cursor-pointer flex flex-col justify-between gap-4 shadow-xs"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="w-11 h-11 rounded-2xl bg-[#1B263B] text-white flex items-center justify-center shrink-0">
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold font-mono tabular-nums bg-slate-100 text-slate-700 border border-slate-200">
                              {count} {g.id === 'bingo' ? 'bộ' : 'câu'}
                            </span>
                            {g.badgeTag && (
                              <span className="px-2 py-0.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200">
                                {g.badgeTag}
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="text-xs font-semibold text-slate-600">
                            {isStudentView
                              ? (() => {
                                  const gItems = filteredByGame[g.id] || [];
                                  const chIds = Array.from(new Set(gItems.map((it) => it.chapterId).filter(Boolean)));
                                  const gNum = gItems[0]?.grade || (accessState.allowedGrade && accessState.allowedGrade !== 'all' ? Number(accessState.allowedGrade) : null);
                                  if (gNum && chIds.length > 0) {
                                    return formatPhamViLabel({ grade: gNum, chapterIds: chIds });
                                  }
                                  return gradeProgressMap[g.id]?.earliestChapterLabel || '';
                                })()
                              : (gradeProgressMap[g.id]?.earliestChapterLabel || g.levelTag)}
                          </div>
                          <h3 className="font-bold text-base text-[#1B263B] mt-0.5">{displayNum}. {getGameTitle(g)}</h3>
                          {!isStudentView && (
                            <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{g.desc}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold text-[#1B263B]">
                        <span>Vào bài tập</span>
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#C93C1B] text-white">
                          <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </div>
          )}

          {activeGame !== 'home' && (
            <div className="space-y-2">
              {/* Thanh chuyển đổi Luyện tập thường <-> Thử thách Tốc độ 60s / 90s (tạm ẩn bằng FEATURES.speedrun = false) */}
              {FEATURES.speedrun && !isStudentView && !isTheoryViewActive && (
              <div
                data-testid="speedrun-mode-bar"
                className="bg-white rounded-2xl px-3 py-1.5 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="speedrun-normal-btn"
                    onClick={stopSpeedrunToNormal}
                    className={`px-3 py-1.5 rounded-xl font-semibold border cursor-pointer transition ${
                      speedrun.phase === 'idle'
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Luyện tập thường
                  </button>
                  <button
                    type="button"
                    data-testid="speedrun-start-60-btn"
                    onClick={() => startSpeedrunMode(60)}
                    className={`px-3 py-1.5 rounded-xl font-semibold border cursor-pointer flex items-center gap-1.5 transition ${
                      speedrun.phase === 'running' && speedrun.durationSec === 60
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                        : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-600" />
                    <span>Tốc độ 60s</span>
                  </button>
                  <button
                    type="button"
                    data-testid="speedrun-start-90-btn"
                    onClick={() => startSpeedrunMode(90)}
                    className={`px-3 py-1.5 rounded-xl font-semibold border cursor-pointer flex items-center gap-1.5 transition ${
                      speedrun.phase === 'running' && speedrun.durationSec === 90
                        ? 'bg-[#1B263B] text-white border-[#1B263B] font-bold'
                        : 'bg-white text-[#1B263B] border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-600" />
                    <span>Tốc độ 90s</span>
                  </button>
                </div>

                {speedrun.phase === 'running' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      data-testid="speedrun-timer"
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold font-mono tabular-nums border ${
                        speedrun.remainingSec <= 10
                          ? 'bg-red-50 border-red-200 text-red-800 animate-pulse'
                          : 'bg-[#1B263B] border-[#1B263B] text-amber-300'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>{speedrun.remainingSec}s</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 font-semibold font-mono tabular-nums">
                      Combo ×{getComboMultiplier(speedrun.combo)} ({speedrun.combo})
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold font-mono tabular-nums">
                      {speedrun.points} điểm · {speedrun.correctCount}/{speedrun.totalCount} đúng
                    </span>
                    <button
                      type="button"
                      data-testid="speedrun-finish-btn"
                      onClick={() => setSpeedrun(prev => buildFinishedSpeedrunState(prev))}
                      className="px-3 py-1 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white font-bold cursor-pointer"
                    >
                      Kết thúc &amp; lấy mã
                    </button>
                  </div>
                )}

                {!accessState.isTeacher && speedrun.phase !== 'running' && (
                  <div className="flex flex-wrap items-center gap-2 ml-auto">
                    <button
                      type="button"
                      data-testid="raise-hand-btn"
                      onClick={handleToggleRaiseHand}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer flex items-center gap-1.5 transition ${
                        studentHandRaised
                          ? 'bg-amber-400 border-amber-500 text-[#1B263B] font-bold animate-pulse'
                          : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
                      }`}
                      title="Báo hiệu cho giáo viên biết bạn cần hỗ trợ ở câu này"
                    >
                      <Hand className="w-3.5 h-3.5" />
                      <span>{studentHandRaised ? 'Đã giơ tay (Bấm để hạ)' : 'Giơ tay / Cần hỗ trợ'}</span>
                    </button>
                    {allowStudentAnnotate && (
                      <button
                        type="button"
                        data-testid="student-point-issue-btn"
                        onClick={() => setAnnotateEnabled((v) => !v)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer flex items-center gap-1.5 transition ${
                          annotateEnabled
                            ? 'bg-[#1B263B] border-[#1B263B] text-white font-bold'
                            : 'bg-white border-slate-200 text-[#1B263B] hover:bg-slate-50'
                        }`}
                      >
                        <PenTool className="w-3.5 h-3.5" />
                        <span>{annotateEnabled ? 'Đang bật bút chỉ chỗ sai' : 'Bật bút chỉ chỗ chưa hiểu'}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
              )}

              {!FEATURES.speedrun && !accessState.isTeacher && !isStudentView && !isTheoryViewActive && (
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    data-testid="raise-hand-btn"
                    onClick={handleToggleRaiseHand}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer flex items-center gap-1.5 transition ${
                      studentHandRaised
                        ? 'bg-amber-400 border-amber-500 text-[#1B263B] font-bold animate-pulse'
                        : 'bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100'
                    }`}
                    title="Báo hiệu cho giáo viên biết bạn cần hỗ trợ ở câu này"
                  >
                    <Hand className="w-3.5 h-3.5" />
                    <span>{studentHandRaised ? 'Đã giơ tay (Bấm để hạ)' : 'Giơ tay / Cần hỗ trợ'}</span>
                  </button>
                  {allowStudentAnnotate && (
                    <button
                      type="button"
                      data-testid="student-point-issue-btn"
                      onClick={() => setAnnotateEnabled((v) => !v)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer flex items-center gap-1.5 transition ${
                        annotateEnabled
                          ? 'bg-[#1B263B] border-[#1B263B] text-white font-bold'
                          : 'bg-white border-slate-200 text-[#1B263B] hover:bg-slate-50'
                      }`}
                    >
                      <PenTool className="w-3.5 h-3.5" />
                      <span>{annotateEnabled ? 'Đang bật bút chỉ chỗ sai' : 'Bật bút chỉ chỗ chưa hiểu'}</span>
                    </button>
                  )}
                </div>
              )}

              {FEATURES.speedrun && !isStudentView && !isTheoryViewActive && speedrun.phase === 'finished' && (
                <div
                  data-testid="speedrun-result-card"
                  className="bg-[#1B263B] text-white rounded-2xl p-4 sm:p-5 border border-amber-400 shadow-md space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold text-amber-300">
                        Kết quả Thử thách Tốc độ ({speedrun.durationSec} giây)
                      </div>
                      <div className="text-xl font-bold mt-0.5 font-mono tabular-nums">
                        {speedrun.correctCount}/{speedrun.totalCount} câu đúng · {speedrun.points} điểm tốc độ · Max Combo ×{getComboMultiplier(speedrun.maxCombo)}
                      </div>
                    </div>
                    <div className="px-3 py-1.5 rounded-xl bg-amber-400 text-[#1B263B] font-bold text-base font-mono tabular-nums">
                      Thang 10: {speedrun.totalCount > 0 ? ((speedrun.correctCount / speedrun.totalCount) * 10).toFixed(1) : '0.0'}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={speedrunStudentName}
                      onChange={(e) => setSpeedrunStudentName(e.target.value)}
                      placeholder="Nhập tên của em để hiện trên BXH lớp (tùy chọn)..."
                      className="flex-1 rounded-xl bg-slate-900/70 border border-slate-600 px-3 py-2 text-xs font-semibold text-white placeholder-slate-300 focus:outline-none focus:border-amber-400"
                    />
                    <div className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 font-mono text-xs font-bold text-amber-300 select-all">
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
                      className="px-4 py-2 rounded-xl bg-[#C93C1B] hover:bg-[#AE3215] text-white font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                    >
                      {speedrunCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>{speedrunCopied ? 'Đã copy mã gửi lớp.' : 'Copy mã gửi Zalo / Meet'}</span>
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
                    initialTab={activeSubTab || 'quick'}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'ir' && (
                  <IRGame
                    items={filteredByGame.ir}
                    initialTab={activeSubTab}
                    {...commonGameProps}
                  />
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
                  <OrbitalGame
                    items={filteredByGame.orbital}
                    initialTab={activeSubTab || 'ao'}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'lab' && (
                  <LabGame
                    items={filteredByGame.lab}
                    initialSectionTab={activeSubTab || 'classic'}
                    {...commonGameProps}
                  />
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
                  <ThermoKineticsGame
                    items={filteredByGame.thermo_kinetics}
                    initialSectionTab={activeSubTab || 'practice'}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'atom_build' && (
                  <AtomBuildGame
                    items={filteredByGame.atom_build}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'valence' && (
                  <ValenceGame
                    items={filteredByGame.valence}
                    gradeFilter={gradeFilter}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'react_check' && (
                  <ReactCheckGame
                    items={filteredByGame.react_check}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'classify' && (
                  <ClassifyGame
                    items={filteredByGame.classify}
                    {...commonGameProps}
                  />
                )}
                {activeGame === 'reaction_chain' && (
                  <ReactionChainGame
                    items={filteredByGame.reaction_chain}
                    {...commonGameProps}
                  />
                )}
                {ALL_TAB_GAME_IDS.includes(activeGame) && (
                  <HocTabGame
                    gameId={activeGame}
                    items={filteredByGame[activeGame]}
                    initialSectionTab={activeSubTab}
                    {...commonGameProps}
                  />
                )}
              </Suspense>
            </ErrorBoundary>
            </div>
          )}

          {!isStudentView && !accessState.isTeacher && activeGame !== 'home' && speedrun.phase === 'running' && (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                data-testid="raise-hand-btn"
                onClick={handleToggleRaiseHand}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border shadow-xs cursor-pointer flex items-center gap-1.5 transition ${
                  studentHandRaised
                    ? 'bg-amber-400 border-amber-500 text-[#1B263B] font-bold animate-pulse'
                    : 'bg-white border-amber-200 text-amber-900 hover:bg-amber-50'
                }`}
                title="Báo hiệu cho giáo viên biết bạn cần hỗ trợ ở câu này"
              >
                <Hand className="w-3.5 h-3.5" />
                <span>{studentHandRaised ? 'Đã giơ tay (Bấm để hạ)' : 'Giơ tay / Cần hỗ trợ'}</span>
              </button>
              {allowStudentAnnotate && (
                <button
                  type="button"
                  data-testid="student-point-issue-btn"
                  onClick={() => setAnnotateEnabled((v) => !v)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border shadow-xs cursor-pointer flex items-center gap-1.5 transition ${
                    annotateEnabled
                      ? 'bg-[#1B263B] border-[#1B263B] text-white font-bold'
                      : 'bg-white border-slate-200 text-[#1B263B] hover:bg-slate-50'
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
              <div className="text-xs font-semibold text-slate-700">
                Hoàn thành bài tập? Bấm nút bên cạnh để copy báo cáo (<span className="font-mono tabular-nums">{sessionStats.correctCount}/{sessionStats.doneCount}</span> câu) gửi thầy Công Tiến qua Zalo.
              </div>
              <button
                type="button"
                data-testid="submit-zalo-bottom-btn"
                onClick={handleSubmitZaloReport}
                className="bg-[#C93C1B] hover:bg-[#AE3215] text-white text-xs font-bold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1.5 shadow-xs transition ml-auto"
              >
                <Send className="w-3.5 h-3.5" /> Nộp kết quả cho thầy
              </button>
            </div>
          )}
          </div>
        </main>
        </TeacherSessionContext.Provider>

        {!isStudentView && (
        <footer className="px-4 sm:px-6 py-3 border-t border-slate-200 bg-white flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-slate-600">
          <span>design by: <span className="font-bold text-[#1B263B]">CongTien99</span></span>
          <span aria-hidden="true">•</span>
          <button
            type="button"
            data-testid="open-user-guide-btn"
            onClick={() => { setGuideOpen(true); playSound('click', soundEnabled); }}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 hover:bg-[#1B263B] hover:text-white text-[#1B263B] font-semibold text-xs transition cursor-pointer border border-slate-200"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Hướng dẫn sử dụng (HDSD)</span>
          </button>
        </footer>
        )}
      </div>
    </div>

    {/* Mô hình 3D & Thí nghiệm tương tác (z-[38] nằm dưới Bút giảng bài & Laser z-40 để chỉ trực tiếp lên mô hình) */}
    {chem3dOpen && (
      <Suspense fallback={null}>
        <TeacherSessionContext.Provider value={teacherSessionValue}>
          <Chem3DViewerModal
            open={chem3dOpen}
            model={active3DModel}
            libraryMode={chem3dLibraryMode}
            initialGrade={gradeFilter}
            isStudentView={isStudentView}
            elevated={Boolean(khoOpen || isTheoryFullscreen)}
            externalSyncState={externalChem3DState}
            onSyncStateChange={handleChem3DSyncChange}
            onClose={() => {
              setChem3dOpen(false);
              if (accessState.isTeacher) {
                liveSessionRef.current?.sendChem3D({ open: false }, { immediate: true });
              }
            }}
          />
        </TeacherSessionContext.Provider>
      </Suspense>
    )}

    {/* Lớp phủ Bút vẽ & Laser Pointer toàn màn hình ứng dụng (trên Sidebar/Header z-30, dưới các Modal z-50) */}
    <Suspense fallback={null}>
      <ChemAnnotateOverlay
        contentRef={annotateContentRef}
        questionId={activeAnnotateQuestionId}
        enabled={annotateEnabled && canUseAnnotateButton}
        elevated={Boolean(khoOpen || isTheoryFullscreen)}
        onToggleEnabled={setAnnotateEnabled}
        author={annotateAuthor}
        liveSyncStatus={liveSyncStatus}
        onEmitStroke={onAnnotateEmit}
        externalStroke={externalAnnotateStroke}
        registerRemoteReceiver={registerAnnotateRemoteReceiver}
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

    {khoOpen && !isRoomCodeStudent && (
      <Suspense fallback={null}>
        <TeacherSessionContext.Provider value={teacherSessionValue}>
          <KhoKienThuc
            open={khoOpen}
            onClose={() => setKhoOpen(false)}
            initialGrade={gradeFilter && gradeFilter !== 'all' ? Number(gradeFilter) : 0}
            onPractice={handlePracticeFromKho}
            presentationMode={Boolean(syncedStepReveal?.open)}
          />
        </TeacherSessionContext.Provider>
      </Suspense>
    )}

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

    {roomModalOpen && accessState.isTeacher && (
      <ModalShell
        open={roomModalOpen && accessState.isTeacher}
        onClose={() => setRoomModalOpen(false)}
        title="Tạo mã lớp"
        subtitle="Quản lý lớp học, tạo mã phòng có hạn và gửi tin cho từng học sinh"
        maxWidthClass="max-w-2xl"
        testId="header-room-code-modal"
      >
        <div
          data-modal-scroll="true"
          data-testid="header-room-code-scroll"
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 bg-[#F4F6F9]"
        >
          <RoomCodeGeneratorPanel
            initialGrade={
              activeQuestionObj?.grade
                ? String(activeQuestionObj.grade)
                : gradeFilter && gradeFilter !== 'all'
                  ? String(gradeFilter)
                  : '10'
            }
            initialChapterIds={activeQuestionObj?.chapterId ? [activeQuestionObj.chapterId] : []}
            gameId={activeGame}
            hideGameToggle={activeGame === 'home'}
            onActivateRoomCode={handleActivateRoomCode}
            liveSyncBadge={liveSyncStatus.label}
            testId="header-room-code-panel"
          />
        </div>
      </ModalShell>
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
