import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {EyeBreakModal, TimeUpScreen} from './components/CareModals';
import {DictionaryView} from './components/DictionaryView';
import {GameHub} from './components/GameHub';
import {AnalogClockGame} from './components/games/AnalogClockGame';
import {CompareGame} from './components/games/CompareGame';
import {LettersNumbersGame} from './components/games/LettersNumbersGame';
import {MathVisualGame} from './components/games/MathVisualGame';
import {MemoryPairsGame} from './components/games/MemoryPairsGame';
import {PatternSequenceGame} from './components/games/PatternSequenceGame';
import {ShapesColorsGame} from './components/games/ShapesColorsGame';
import {WordGuessGame} from './components/games/WordGuessGame';
import {LearnModeView} from './components/LearnModeView';
import {ParentControlModal} from './components/ParentControlModal';
import {GameModuleProps, PlayArena} from './components/PlayArena';
import {ProfileProgressView} from './components/ProfileProgressView';
import {OfflineIndicator} from './components/PWAComponents';
import {SessionSetupModal} from './components/SessionSetupModal';
import {SummaryScreen} from './components/SummaryScreen';
import {TitleScreen} from './components/TitleScreen';
import {GAME_MAP, getChallengeSeconds} from './data/games';
import {
  playSfxBadge,
  playSfxCorrect,
  playSfxGentleBell,
  playSfxTap,
  playSfxVictory,
  playSfxWrong,
  speakText,
  stopSpeech,
} from './engine/audio';
import {
  computeWeeklyReport,
  createProfile,
  ensureTodayUsage,
  evaluateNewBadges,
  getRemainingDailySeconds,
  loadAppState,
  saveAppState,
} from './store/storage';
import {
  AppStateData,
  GameId,
  ParentSettings,
  Screen,
  SessionConfig,
  SessionRecord,
  SessionResultData,
} from './types';

const PRAISE_WORDS = ['Hebat!', 'Pintar sekali!', 'Betul!', 'Mantap!', 'Keren!'];

export default function App() {
  const [appState, setAppState] = useState<AppStateData>(() => loadAppState());
  const [screen, setScreen] = useState<Screen>('TITLE_MENU');
  const [selectedGameId, setSelectedGameId] = useState<GameId>('letters');
  const [sessionConfig, setSessionConfig] = useState<SessionConfig | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const [showParentModal, setShowParentModal] = useState(false);
  const [showEyeBreak, setShowEyeBreak] = useState(false);

  // Active gameplay HUD state
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(8);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [correctLive, setCorrectLive] = useState(0);
  const [timeLeftSec, setTimeLeftSec] = useState<number | null>(null);
  const [sessionElapsedSec, setSessionElapsedSec] = useState(0);
  const [paused, setPaused] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [feedbackText, setFeedbackText] = useState('');
  const [lastResult, setLastResult] = useState<SessionResultData | null>(null);

  const lastSpeakTextRef = useRef<string>('');
  const eyeBreakSecondsRef = useRef<number>(0);
  const finishingRef = useRef<boolean>(false);

  const activeProfile = useMemo(
    () => appState.profiles.find((p) => p.id === appState.activeProfileId) || appState.profiles[0],
    [appState.profiles, appState.activeProfileId]
  );

  const weeklyReport = useMemo(
    () => computeWeeklyReport(activeProfile.id, appState.sessions),
    [activeProfile.id, appState.sessions]
  );

  const remainingDailySec = getRemainingDailySeconds(appState, activeProfile.id);
  const isTimeUp = remainingDailySec !== null && remainingDailySec <= 0;

  // Persist state on change
  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // Apply Comfort Display Modes (soft contrast & reading friendly)
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('soft-contrast', appState.settings.softContrastMode);
    html.classList.toggle('reading-friendly', appState.settings.readingFriendlyMode);
  }, [appState.settings.softContrastMode, appState.settings.readingFriendlyMode]);

  // Daily playtime & 20-20-20 eye-break tracker (only ticks when actively using app)
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden || showParentModal || showEyeBreak || paused) return;
      if (screen === 'TITLE_MENU') return;

      setAppState((prev) => {
        const clean = ensureTodayUsage(prev);
        if (clean.settings.dailyLimitMinutes <= 0) return clean;
        const pid = clean.activeProfileId;
        const curUsed = clean.dailyUsage.secondsUsedByProfile[pid] || 0;
        const limit =
          clean.settings.dailyLimitMinutes * 60 +
          (clean.dailyUsage.bonusSecondsByProfile[pid] || 0);
        if (curUsed >= limit) return clean;
        return {
          ...clean,
          dailyUsage: {
            ...clean.dailyUsage,
            secondsUsedByProfile: {
              ...clean.dailyUsage.secondsUsedByProfile,
              [pid]: curUsed + 1,
            },
          },
        };
      });

      if (appState.settings.eyeBreakReminderEnabled && !isTimeUp) {
        eyeBreakSecondsRef.current += 1;
        if (eyeBreakSecondsRef.current >= 20 * 60) {
          eyeBreakSecondsRef.current = 0;
          playSfxGentleBell(appState.settings.sfxEnabled);
          setShowEyeBreak(true);
        }
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    screen,
    showParentModal,
    showEyeBreak,
    paused,
    isTimeUp,
    appState.settings.eyeBreakReminderEnabled,
    appState.settings.sfxEnabled,
  ]);

  const finishSession = useCallback(
    (correctCount: number, totalQuestions: number) => {
      if (!sessionConfig || finishingRef.current) return;
      finishingRef.current = true;
      stopSpeech();

      const game = GAME_MAP[sessionConfig.gameId];
      const maxScore = totalQuestions * game.pointsPerQuestion[sessionConfig.difficulty];
      const pct = totalQuestions > 0 ? correctCount / totalQuestions : 0;
      const starsEarned = pct >= 0.85 ? 3 : pct >= 0.55 ? 2 : pct > 0 ? 1 : 0;
      const computedScore = sessionConfig.scoringEnabled
        ? Math.min(maxScore, score > 0 ? score : correctCount * game.pointsPerQuestion[sessionConfig.difficulty])
        : 0;

      const record: SessionRecord = {
        id: `ses_${Date.now()}`,
        profileId: activeProfile.id,
        gameId: sessionConfig.gameId,
        mode: sessionConfig.mode,
        difficulty: sessionConfig.difficulty,
        scoringEnabled: sessionConfig.scoringEnabled,
        score: computedScore,
        maxScore,
        correctCount,
        totalQuestions,
        durationSeconds: Math.max(1, sessionElapsedSec),
        starsEarned,
        playedAt: new Date().toISOString(),
      };

      let unlockedNow: string[] = [];

      setAppState((prev) => {
        const nextSessions = [record, ...prev.sessions].slice(0, 200);
        const nextProfiles = prev.profiles.map((p) => {
          if (p.id !== activeProfile.id) return p;
          const updated = {
            ...p,
            totalPoints: p.totalPoints + (sessionConfig.scoringEnabled ? computedScore : correctCount * 5),
            totalStars: p.totalStars + starsEarned,
          };
          const profileSessions = nextSessions.filter((s) => s.profileId === p.id);
          unlockedNow = evaluateNewBadges(updated, profileSessions);
          if (unlockedNow.length > 0) {
            updated.unlockedBadges = [...updated.unlockedBadges, ...unlockedNow];
          }
          return updated;
        });
        return {...prev, profiles: nextProfiles, sessions: nextSessions};
      });

      window.setTimeout(() => {
        if (unlockedNow.length > 0) {
          playSfxBadge(appState.settings.sfxEnabled);
        } else {
          playSfxVictory(appState.settings.sfxEnabled);
        }
        setLastResult({record, newBadges: unlockedNow});
        setScreen('SUMMARY');
      }, 60);
    },
    [sessionConfig, score, activeProfile.id, sessionElapsedSec, appState.settings.sfxEnabled]
  );

  // Active challenge timer & elapsed counter
  useEffect(() => {
    if (screen !== 'PLAYING' || !sessionConfig || paused || showParentModal || showEyeBreak || isTimeUp) {
      return;
    }
    const id = window.setInterval(() => {
      setSessionElapsedSec((e) => e + 1);
      if (sessionConfig.mode === 'challenge') {
        setTimeLeftSec((prev) => {
          if (prev === null) return null;
          if (prev <= 1) {
            finishSession(correctLive, totalSteps);
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, sessionConfig, paused, showParentModal, showEyeBreak, isTimeUp, correctLive, totalSteps, finishSession]);

  // Escape pauses game
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && screen === 'PLAYING' && !showParentModal) {
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, showParentModal]);

  const handleOpenGameSetup = (gameId: GameId) => {
    stopSpeech();
    playSfxTap(appState.settings.sfxEnabled);
    setSelectedGameId(gameId);
    setScreen('SESSION_SETUP');
  };

  const handleLaunchSession = (config: SessionConfig) => {
    stopSpeech();
    playSfxTap(appState.settings.sfxEnabled);
    finishingRef.current = false;
    setSessionConfig(config);
    setSessionKey((k) => k + 1);
    setCurrentStep(0);
    setTotalSteps(config.questionsCount);
    setScore(0);
    setStreak(0);
    setCorrectLive(0);
    setSessionElapsedSec(0);
    setTimeLeftSec(
      config.mode === 'challenge'
        ? getChallengeSeconds(config.gameId, config.difficulty, config.questionsCount)
        : null
    );
    setPaused(false);
    setFeedback('idle');
    setFeedbackText('');
    setScreen('PLAYING');
  };

  const handleAnswer = useCallback(
    (isCorrect: boolean) => {
      if (!sessionConfig) return;
      const pts = GAME_MAP[sessionConfig.gameId].pointsPerQuestion[sessionConfig.difficulty];
      if (isCorrect) {
        playSfxCorrect(appState.settings.sfxEnabled);
        setCorrectLive((c) => c + 1);
        setScore((s) => s + pts);
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setFeedback('correct');
        setFeedbackText(PRAISE_WORDS[Math.floor(Math.random() * PRAISE_WORDS.length)]);

        // Save best streak continuously
        setAppState((prev) => ({
          ...prev,
          profiles: prev.profiles.map((p) =>
            p.id === prev.activeProfileId
              ? {
                  ...p,
                  currentStreak: nextStreak,
                  bestStreak: Math.max(p.bestStreak, nextStreak),
                }
              : p
          ),
        }));
      } else {
        playSfxWrong(appState.settings.sfxEnabled);
        setStreak(0);
        setFeedback('wrong');
        setFeedbackText('Belum tepat, yuk coba lagi!');
      }
      window.setTimeout(() => setFeedback('idle'), 820);
    },
    [sessionConfig, appState.settings.sfxEnabled, streak]
  );

  const handleProgress = useCallback((current: number, total: number) => {
    setCurrentStep(current);
    setTotalSteps(total);
  }, []);

  const handleSetSpeakText = useCallback((txt: string) => {
    lastSpeakTextRef.current = txt;
  }, []);

  const handleUpdateSettings = (patch: Partial<ParentSettings>) => {
    setAppState((prev) => ({...prev, settings: {...prev.settings, ...patch}}));
  };

  const handleToggleAudio = () => {
    const anyOn = appState.settings.sfxEnabled || appState.settings.ttsEnabled;
    if (anyOn) stopSpeech();
    handleUpdateSettings({sfxEnabled: !anyOn, ttsEnabled: !anyOn});
  };

  const handleExploreWord = (wordId: string) => {
    setAppState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => {
        if (p.id !== prev.activeProfileId) return p;
        if (p.exploredWords.includes(wordId)) return p;
        const next = {...p, exploredWords: [...p.exploredWords, wordId]};
        const newBadges = evaluateNewBadges(
          next,
          prev.sessions.filter((s) => s.profileId === p.id)
        );
        if (newBadges.length) {
          next.unlockedBadges = [...next.unlockedBadges, ...newBadges];
        }
        return next;
      }),
    }));
  };

  const handleToggleFavoriteWord = (wordId: string) => {
    playSfxTap(appState.settings.sfxEnabled);
    setAppState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => {
        if (p.id !== prev.activeProfileId) return p;
        const exists = p.favoriteWordIds.includes(wordId);
        return {
          ...p,
          favoriteWordIds: exists
            ? p.favoriteWordIds.filter((id) => id !== wordId)
            : [...p.favoriteWordIds, wordId],
        };
      }),
    }));
  };

  const handleExploreLetter = useCallback((letter: string) => {
    setAppState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => {
        if (p.id !== prev.activeProfileId || p.exploredLetters.includes(letter)) return p;
        const next = {...p, exploredLetters: [...p.exploredLetters, letter]};
        const newBadges = evaluateNewBadges(
          next,
          prev.sessions.filter((s) => s.profileId === p.id)
        );
        if (newBadges.length) next.unlockedBadges = [...next.unlockedBadges, ...newBadges];
        return next;
      }),
    }));
  }, []);

  const handleExploreNumber = useCallback((num: number) => {
    setAppState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => {
        if (p.id !== prev.activeProfileId || p.exploredNumbers.includes(num)) return p;
        const next = {...p, exploredNumbers: [...p.exploredNumbers, num]};
        const newBadges = evaluateNewBadges(
          next,
          prev.sessions.filter((s) => s.profileId === p.id)
        );
        if (newBadges.length) next.unlockedBadges = [...next.unlockedBadges, ...newBadges];
        return next;
      }),
    }));
  }, []);

  const handleSelectProfile = (id: string) => {
    playSfxTap(appState.settings.sfxEnabled);
    setAppState((prev) => ({...prev, activeProfileId: id}));
  };

  const handleAddProfile = (name: string, age: number, avatarId: string, accentColor: string) => {
    const newProf = createProfile(name, age, avatarId, accentColor);
    setAppState((prev) => ({
      ...prev,
      activeProfileId: newProf.id,
      profiles: [...prev.profiles, newProf],
    }));
  };

  const handleDeleteProfile = (id: string) => {
    setAppState((prev) => {
      if (prev.profiles.length <= 1) return prev;
      const nextProfiles = prev.profiles.filter((p) => p.id !== id);
      const nextSessions = prev.sessions.filter((s) => s.profileId !== id);
      const nextActive = prev.activeProfileId === id ? nextProfiles[0].id : prev.activeProfileId;
      return {...prev, profiles: nextProfiles, sessions: nextSessions, activeProfileId: nextActive};
    });
  };

  const handleGrantBonusMinutes = (profileId: string, minutes: number) => {
    setAppState((prev) => {
      const clean = ensureTodayUsage(prev);
      const curBonus = clean.dailyUsage.bonusSecondsByProfile[profileId] || 0;
      return {
        ...clean,
        dailyUsage: {
          ...clean.dailyUsage,
          bonusSecondsByProfile: {
            ...clean.dailyUsage.bonusSecondsByProfile,
            [profileId]: curBonus + minutes * 60,
          },
        },
      };
    });
  };

  const handleResetTodayUsage = (profileId: string) => {
    setAppState((prev) => {
      const clean = ensureTodayUsage(prev);
      return {
        ...clean,
        dailyUsage: {
          ...clean.dailyUsage,
          secondsUsedByProfile: {...clean.dailyUsage.secondsUsedByProfile, [profileId]: 0},
          bonusSecondsByProfile: {...clean.dailyUsage.bonusSecondsByProfile, [profileId]: 0},
        },
      };
    });
  };

  const handleResetProfileProgress = (profileId: string) => {
    setAppState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.profileId !== profileId),
      profiles: prev.profiles.map((p) =>
        p.id === profileId
          ? {
              ...p,
              totalPoints: 0,
              totalStars: 0,
              currentStreak: 0,
              bestStreak: 0,
              unlockedBadges: [],
              favoriteWordIds: [],
              exploredWords: [],
              exploredNumbers: [],
              exploredLetters: [],
            }
          : p
      ),
    }));
  };

  const renderGameModule = () => {
    if (!sessionConfig) return null;
    const common: GameModuleProps = {
      config: sessionConfig,
      ttsEnabled: appState.settings.ttsEnabled,
      sfxEnabled: appState.settings.sfxEnabled,
      autoSpeak: appState.settings.autoSpeakQuestions,
      paused: paused || showParentModal || showEyeBreak,
      onAnswer: handleAnswer,
      onProgress: handleProgress,
      onFinish: finishSession,
      onExploreLetter: handleExploreLetter,
      onExploreNumber: handleExploreNumber,
      onSetSpeakFn: handleSetSpeakText,
    };

    if (sessionConfig.mode === 'learn') {
      return <LearnModeView key={`learn_${sessionKey}`} {...common} />;
    }

    switch (sessionConfig.gameId) {
      case 'letters':
        return <LettersNumbersGame key={sessionKey} {...common} />;
      case 'shapes_colors':
        return <ShapesColorsGame key={sessionKey} {...common} />;
      case 'word_guess':
        return <WordGuessGame key={sessionKey} {...common} />;
      case 'math_visual':
        return <MathVisualGame key={sessionKey} {...common} />;
      case 'memory_pairs':
        return <MemoryPairsGame key={sessionKey} {...common} />;
      case 'pattern_sequence':
        return <PatternSequenceGame key={sessionKey} {...common} />;
      case 'compare':
        return <CompareGame key={sessionKey} {...common} />;
      case 'analog_clock':
        return <AnalogClockGame key={sessionKey} {...common} />;
      default:
        return null;
    }
  };

  return (
    <>
      {screen === 'TITLE_MENU' && (
        <TitleScreen
          profile={activeProfile}
          profiles={appState.profiles}
          settings={appState.settings}
          remainingDailySec={remainingDailySec}
          onStart={() => {
            playSfxTap(appState.settings.sfxEnabled);
            setScreen('GAME_HUB');
          }}
          onOpenDictionary={() => {
            playSfxTap(appState.settings.sfxEnabled);
            setScreen('DICTIONARY_VIEW');
          }}
          onOpenProfile={() => {
            playSfxTap(appState.settings.sfxEnabled);
            setScreen('PROFILE_PROGRESS_VIEW');
          }}
          onOpenParentControl={() => setShowParentModal(true)}
          onSelectProfile={handleSelectProfile}
          onToggleAudio={handleToggleAudio}
        />
      )}

      {screen === 'GAME_HUB' && (
        <GameHub
          profile={activeProfile}
          sessions={appState.sessions}
          weeklyReport={weeklyReport}
          settings={appState.settings}
          remainingDailySec={remainingDailySec}
          onBackTitle={() => setScreen('TITLE_MENU')}
          onSelectGame={handleOpenGameSetup}
          onOpenDictionary={() => setScreen('DICTIONARY_VIEW')}
          onOpenProfile={() => setScreen('PROFILE_PROGRESS_VIEW')}
          onOpenParentControl={() => setShowParentModal(true)}
          onToggleAudio={handleToggleAudio}
        />
      )}

      {screen === 'SESSION_SETUP' && (
        <SessionSetupModal
          gameId={selectedGameId}
          defaultScoringEnabled={appState.settings.defaultScoringEnabled}
          maxQuestionsHard={appState.settings.maxQuestionsHard}
          onCancel={() => {
            stopSpeech();
            setScreen('GAME_HUB');
          }}
          onLaunch={handleLaunchSession}
        />
      )}

      {screen === 'PLAYING' && sessionConfig && (
        <PlayArena
          config={sessionConfig}
          currentStep={currentStep}
          totalSteps={totalSteps}
          score={score}
          maxScore={
            totalSteps * GAME_MAP[sessionConfig.gameId].pointsPerQuestion[sessionConfig.difficulty]
          }
          streak={streak}
          timeLeftSec={timeLeftSec}
          paused={paused}
          feedback={feedback}
          feedbackText={feedbackText}
          onBack={() => {
            stopSpeech();
            setPaused(false);
            setScreen('GAME_HUB');
          }}
          onTogglePause={() => {
            setPaused((p) => {
              if (!p) stopSpeech();
              return !p;
            });
          }}
          onRestart={() => handleLaunchSession(sessionConfig)}
          onRepeatSpeech={() => speakText(lastSpeakTextRef.current, true, 'id-ID')}
        >
          {renderGameModule()}
        </PlayArena>
      )}

      {screen === 'SUMMARY' && lastResult && (
        <SummaryScreen
          result={lastResult}
          onPlayAgain={() => {
            if (sessionConfig) handleLaunchSession(sessionConfig);
            else setScreen('GAME_HUB');
          }}
          onBackHub={() => setScreen('GAME_HUB')}
        />
      )}

      {screen === 'DICTIONARY_VIEW' && (
        <DictionaryView
          profile={activeProfile}
          settings={appState.settings}
          onBack={() => {
            stopSpeech();
            setScreen('GAME_HUB');
          }}
          onToggleFavorite={handleToggleFavoriteWord}
          onMarkExplored={handleExploreWord}
          onToggleBilingual={() =>
            handleUpdateSettings({bilingualDictEnabled: !appState.settings.bilingualDictEnabled})
          }
        />
      )}

      {screen === 'PROFILE_PROGRESS_VIEW' && (
        <ProfileProgressView
          profiles={appState.profiles}
          activeProfile={activeProfile}
          sessions={appState.sessions}
          onBack={() => setScreen('GAME_HUB')}
          onSelectProfile={handleSelectProfile}
          onAddProfile={handleAddProfile}
          onDeleteProfile={handleDeleteProfile}
        />
      )}

      {/* Time Up Screen (daily limit reached) */}
      {isTimeUp && !showParentModal && (
        <TimeUpScreen
          profileName={activeProfile.name}
          onOpenParentControl={() => setShowParentModal(true)}
        />
      )}

      {/* 20-20-20 Eye Break Reminder Modal */}
      {showEyeBreak && !isTimeUp && !showParentModal && (
        <EyeBreakModal onDone={() => setShowEyeBreak(false)} />
      )}

      {/* Parent Control Modal */}
      {showParentModal && (
        <ParentControlModal
          state={appState}
          activeProfile={activeProfile}
          weeklyReport={weeklyReport}
          onClose={() => setShowParentModal(false)}
          onUpdateSettings={handleUpdateSettings}
          onGrantBonusMinutes={handleGrantBonusMinutes}
          onResetTodayUsage={handleResetTodayUsage}
          onResetProfileProgress={handleResetProfileProgress}
          onImportState={(next) => setAppState(next)}
          onLaunchRecommended={(gameId) => {
            setShowParentModal(false);
            handleOpenGameSetup(gameId);
          }}
        />
      )}

      <OfflineIndicator />
    </>
  );
}
