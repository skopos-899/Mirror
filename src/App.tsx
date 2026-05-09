import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import Dashboard from './screens/Dashboard';
import Leaderboard from './screens/Leaderboard';
import Settings from './screens/Settings';
import Trends from './screens/Trends';
import Onboarding from './screens/Onboarding';
import PermissionRecovery from './screens/PermissionRecovery';
import Login from './screens/Login';
import { usePermission } from './hooks/usePermission';
import { useAppContext } from './AppContext';

function Splash({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 1600);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="w-full h-full bg-base flex flex-col items-center justify-center p-8">
      <div className="font-heading text-[clamp(1.75rem,5vw,2.5rem)] text-primary uppercase">
        MIRROR
      </div>
      <div className="w-10 h-px bg-border-strong mt-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-white-full animate-[progress_1.2s_ease-in-out_forwards]" />
      </div>
    </div>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const { permissionStatus, grantPermission, denyPermission, skipPermission, resetPermission } = usePermission();
  const { isLoggedIn } = useAppContext();

  useEffect(() => {
    if (!showSplash) {
      // Determine what to show after splash
      if (permissionStatus === 'granted') {
        const hasOnboarded = localStorage.getItem('hasOnboarded');
        if (!hasOnboarded) {
          localStorage.setItem('hasOnboarded', 'true');
        }
        setShowOnboarding(false);
        setShowRecovery(false);
        setShowLogin(!isLoggedIn);
      } else if (permissionStatus === 'denied') {
        setShowRecovery(true);
        setShowOnboarding(false);
        setShowLogin(false);
      } else {
        setShowLogin(false);
        setShowRecovery(false);
        const hasOnboarded = localStorage.getItem('hasOnboarded');
        setShowOnboarding(!hasOnboarded);
      }
    }
  }, [showSplash, permissionStatus, isLoggedIn]);

  const handlePermissionGranted = () => {
    grantPermission();
    localStorage.setItem('hasOnboarded', 'true');
    setShowOnboarding(false);
    setShowRecovery(false);
  };

  const handlePermissionDenied = () => {
    denyPermission();
    setShowOnboarding(false);
    setShowRecovery(true);
  };

  const handlePermissionSkipped = () => {
    // Skip permission entirely and proceed to login/dashboard
    skipPermission(); // This will set permission to 'granted' bypassing dev mode check
    localStorage.setItem('hasOnboarded', 'true');
    setShowOnboarding(false);
    setShowRecovery(false);
    setShowLogin(!isLoggedIn);
  };

  const handleOnboardingSkip = () => {
    // Skip to permission step rather than skipping permission entirely
    // (Onboarding will still end at the permission step)
    localStorage.setItem('hasOnboarded', 'true');
    // Don't complete — just mark content steps done. Permission still required.
  };

  const handleRetryPermission = () => {
    resetPermission();
    setShowRecovery(false);
    setShowOnboarding(true);
  };

  const renderScreen = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard setActiveTab={setActiveTab} />;
      case 'trends': return <Trends />;
      case 'leaderboard': return <Leaderboard />;
      case 'settings': return <Settings />;
      default: return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  const showDashboard = !showSplash && !showOnboarding && !showRecovery && permissionStatus === 'granted';

  return (
    <div className="min-h-screen bg-black flex items-center justify-center animate-in fade-in duration-500 font-body">
      <div className="w-full h-[100dvh] sm:h-[812px] sm:max-w-[375px] bg-base flex flex-col relative sm:border sm:border-border-strong sm:rounded-3xl overflow-hidden sm:shadow-[0_20px_50px_rgba(0,0,0,1)]">

        {showSplash ? (
          <Splash onComplete={() => setShowSplash(false)} />
        ) : showRecovery ? (
          <PermissionRecovery onRetry={handleRetryPermission} />
        ) : showOnboarding ? (
          <Onboarding
            onComplete={handleOnboardingSkip}
            onPermissionGranted={handlePermissionGranted}
            onPermissionDenied={handlePermissionDenied}
            onPermissionSkipped={handlePermissionSkipped}
          />
        ) : showLogin ? (
          <Login onComplete={() => setShowLogin(false)} />
        ) : showDashboard ? (
          <>
            <div className="flex-1 overflow-y-auto no-scrollbar relative animate-in fade-in duration-500 zoom-in-95">
              {renderScreen()}
            </div>
            <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
          </>
        ) : (
          // Fallback: permission unknown after onboarding — show recovery
          <PermissionRecovery onRetry={handleRetryPermission} />
        )}
      </div>

      <style>{`
        @keyframes progress {
          0% { transform: scaleX(0); transform-origin: left; }
          100% { transform: scaleX(1); transform-origin: left; }
        }
      `}</style>
    </div>
  );
}
