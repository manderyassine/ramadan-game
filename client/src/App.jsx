import { useEffect, useState } from 'react';
import AuthPage from './components/AuthPage';
import GameLevel from './components/GameLevel';
import LevelMap from './components/LevelMap';
import ProgressBar from './components/ProgressBar';
import {
  getCurrentUser,
  getLevels,
  getProgress,
  logout,
  submitAnswer,
} from './services/api';
import formatNumber from './utils/formatNumber';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [levels, setLevels] = useState([]);
  const [progress, setProgress] = useState(null);
  const [selectedLevelId, setSelectedLevelId] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [sessionReloadKey, setSessionReloadKey] = useState(0);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [isGameLoading, setIsGameLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let isCurrentRequest = true;
    getCurrentUser()
      .then(({ user: currentUser }) => {
        if (isCurrentRequest) {
          setLoadError('');
          setIsGameLoading(true);
          setUser(currentUser);
        }
      })
      .catch((error) => {
        if (!isCurrentRequest) return;
        if (error.status === 401) {
          setIsGameLoading(false);
          return;
        }
        setLoadError(error.message);
      })
      .finally(() => {
        if (isCurrentRequest) setIsCheckingSession(false);
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [sessionReloadKey]);

  useEffect(() => {
    if (!user) return undefined;

    let isCurrentRequest = true;

    Promise.all([getLevels(), getProgress()])
      .then(([levelResponse, progressResponse]) => {
        if (!isCurrentRequest) return;
        setLevels(levelResponse.levels);
        setProgress(progressResponse.progress);
      })
      .catch((error) => {
        if (isCurrentRequest) setLoadError(error.message);
      })
      .finally(() => {
        if (isCurrentRequest) setIsGameLoading(false);
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [user, reloadKey]);

  const isLoading = isCheckingSession || (Boolean(user) && isGameLoading);

  function retryLoading() {
    setLoadError('');
    if (user) {
      setIsGameLoading(true);
      setReloadKey((currentKey) => currentKey + 1);
    } else {
      setIsCheckingSession(true);
      setSessionReloadKey((currentKey) => currentKey + 1);
    }
  }

  async function handleAnswer(levelNumber, answerIndex) {
    const result = await submitAnswer(levelNumber, answerIndex);
    setProgress(result.progress);
    return result;
  }

  async function handleLogout() {
    try {
      await logout();
      setUser(null);
      setLevels([]);
      setProgress(null);
      setSelectedLevelId(null);
      setIsGameLoading(false);
      setLoadError('');
    } catch (error) {
      setLoadError(error.message);
    }
  }

  function handleAuthenticated(authenticatedUser) {
    setLoadError('');
    setIsGameLoading(true);
    setUser(authenticatedUser);
  }

  function continueAfterLevel() {
    const nextLevelId = Math.min(progress.completedLevels.length + 1, levels.length);
    if (nextLevelId > progress.completedLevels.length) {
      setSelectedLevelId(nextLevelId);
    } else {
      setSelectedLevelId(null);
    }
  }

  const selectedLevel = levels.find((level) => level.id === selectedLevelId);
  const completedLevels = progress?.completedLevels || [];

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          aria-label="الرئيسية: تحدّي ألغاز رمضان"
          className="brand"
          href="/"
          onClick={(event) => {
            event.preventDefault();
            setSelectedLevelId(null);
          }}
        >
          <span className="brand-moon" aria-hidden="true">☾</span>
          <span className="brand-name">
            <span>تحدّي</span>
            <strong>ألغاز رمضان</strong>
          </span>
        </a>
        {user && (
          <div className="account-controls">
            <span className="account-nickname">{user.nickname}</span>
            <button className="logout-button" onClick={handleLogout} type="button">
              تسجيل الخروج
            </button>
            <div className="score-pill" aria-label={`${formatNumber(progress?.score || 0)} نقطة`}>
              <span aria-hidden="true">✦</span>
              <strong>{formatNumber(progress?.score || 0)}</strong>
              <span>نقطة</span>
            </div>
          </div>
        )}
      </header>

      <main className="main-content">
        {user && (
          <section className="welcome">
            <p className="welcome-kicker"><span aria-hidden="true">✦</span> ألغاز ممتعة واكتشافات جميلة <span aria-hidden="true">✦</span></p>
            <h1>تحدّي<br /><span>ألغاز رمضان</span></h1>
            <p className="welcome-copy">تأمّلوا الصور، ركّبوا القطع، واكتشفوا معلومة جديدة في كل مرحلة.</p>
          </section>
        )}

        {user && progress && (
          <ProgressBar completedLevels={completedLevels.length} totalLevels={30} />
        )}

        {isLoading && (
          <div className="message-card card" role="status">
            <span className="loading-star" aria-hidden="true">✦</span>
            <p>جارٍ إعداد مغامرة الألغاز…</p>
          </div>
        )}

        {!isLoading && loadError && (
          <div className="message-card card error-card" role="alert">
            <h2>تعذّر تحميل مغامرتك</h2>
            <p>{loadError}</p>
            <button className="primary-button" onClick={retryLoading} type="button">
              حاول مرة أخرى
            </button>
          </div>
        )}

        {!isLoading && !loadError && progress && (
          selectedLevel ? (
            <GameLevel
              alreadyCompleted={completedLevels.includes(selectedLevel.id)}
              isFinalLevel={selectedLevel.id === levels.length}
              key={selectedLevel.id}
              level={selectedLevel}
              onBack={() => setSelectedLevelId(null)}
              onComplete={handleAnswer}
              onNext={continueAfterLevel}
            />
          ) : (
            <LevelMap
              completedLevels={completedLevels}
              levels={levels}
              onSelectLevel={setSelectedLevelId}
            />
          )
        )}

        {!isLoading && !loadError && !user && (
          <AuthPage onAuthenticated={handleAuthenticated} />
        )}
      </main>

      <footer className="site-footer">
        <span aria-hidden="true">☾</span> مغامرة للصغار الفضوليين والأذكياء <span aria-hidden="true">✦</span>
        <small className="creator-credit">Made by Nour Dridi</small>
        <section className="share-game" aria-labelledby="share-game-heading">
          <h2 id="share-game-heading">شارك اللعبة عبر رمز QR</h2>
          <p>امسح الرمز بهاتفك لفتح اللعبة</p>
          <a
            aria-label="افتح تحدّي ألغاز رمضان"
            className="share-game-link"
            href="https://ramadan-puzzle-challenge.onrender.com/"
            rel="noreferrer"
            target="_blank"
          >
            <img
              alt="رمز QR لفتح تحدّي ألغاز رمضان"
              decoding="async"
              height="768"
              loading="lazy"
              src="/img/share-game-qr.png"
              width="768"
            />
          </a>
        </section>
      </footer>
    </div>
  );
}

export default App;
