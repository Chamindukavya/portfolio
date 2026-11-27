import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { LandingScreen } from '@/src/components/LandingScreen';
import { GameHUD } from '@/src/components/game/GameHUD';
import { MinimapModal } from '@/src/components/game/MinimapModal';
import { TouchControls } from '@/src/components/game/TouchControls';
import { WorldObjectModal } from '@/src/components/game/WorldObjectModal';
import { AboutModal } from '@/src/components/portfolio/AboutModal';
import { AcademyModal } from '@/src/components/portfolio/AcademyModal';
import { AccessibleFallbackSection } from '@/src/components/portfolio/AccessibleFallbackSection';
import { ContactModal } from '@/src/components/portfolio/ContactModal';
import { ProjectsModal } from '@/src/components/portfolio/ProjectsModal';
import { QuickNavModal } from '@/src/components/portfolio/QuickNavModal';
import { QuickPortfolioView } from '@/src/components/portfolio/QuickPortfolioView';
import { SkillsModal } from '@/src/components/portfolio/SkillsModal';
import { PhaserGameCanvas } from '@/src/game/PhaserGameCanvas';
import { SPAWN_POINT } from '@/src/game/config/worldConfig';
import { gameEventBus } from '@/src/game/events/GameEventBus';
import { soundManager } from '@/src/game/systems/SoundManager';
import { portfolioData } from '@/src/lib/portfolioData';
import type {
  ActiveModalType,
  AppScreenMode,
  InteractableTarget,
  LocationId,
} from '@/src/types/game';

function getInitialScreenMode(): AppScreenMode {
  if (typeof window === 'undefined') return 'landing';
  const params = new URLSearchParams(window.location.search);
  if (params.get('view') === 'portfolio' || window.location.hash === '#portfolio') {
    return 'portfolio';
  }
  return 'landing';
}

export default function App() {
  const [screenMode, setScreenMode] = useState<AppScreenMode>(getInitialScreenMode);
  const [activeModal, setActiveModal] = useState<ActiveModalType>({ kind: 'none' });
  const [currentZone, setCurrentZone] = useState<string>('Central Plaza');
  const [proximityTarget, setProximityTarget] = useState<InteractableTarget | null>(null);
  const [playerPos, setPlayerPos] = useState<{ x: number; y: number }>(SPAWN_POINT);
  const playerPosRef = useRef<{ x: number; y: number }>(SPAWN_POINT);
  const minimapOpenRef = useRef<boolean>(false);
  const [exploredLocations, setExploredLocations] = useState<Set<LocationId>>(() => new Set());
  const [muted, setMuted] = useState<boolean>(false);
  const [canvasFailed, setCanvasFailed] = useState<boolean>(false);
  const [gameReady, setGameReady] = useState<boolean>(false);

  const handleInitError = useCallback(() => {
    setCanvasFailed(true);
  }, []);

  const openLocationModal = useCallback((locationId: LocationId) => {
    soundManager.playOpenModal();
    setExploredLocations((prev) => {
      if (prev.has(locationId)) return prev;
      const next = new Set(prev);
      next.add(locationId);
      return next;
    });
    setActiveModal({ kind: 'location', locationId });
  }, []);

  const closeActiveModal = useCallback(() => {
    soundManager.playCloseModal();
    setActiveModal({ kind: 'none' });
  }, []);

  // Subscribe to Phaser world events
  useEffect(() => {
    const unsubReady = gameEventBus.on('GAME_READY', () => {
      setGameReady(true);
    });
    const unsubProximity = gameEventBus.on('PROXIMITY_CHANGE', ({ target }) => {
      setProximityTarget(target);
    });
    const unsubZone = gameEventBus.on('LOCATION_ZONE_CHANGE', ({ zoneName }) => {
      setCurrentZone(zoneName);
    });
    const unsubMoved = gameEventBus.on('PLAYER_MOVED', ({ x, y }) => {
      playerPosRef.current = { x, y };
      if (minimapOpenRef.current) {
        setPlayerPos({ x, y });
      }
    });
    const unsubInteract = gameEventBus.on('INTERACT_TRIGGERED', (payload) => {
      if (payload.type === 'building') {
        openLocationModal(payload.id);
      } else {
        soundManager.playOpenModal();
        setActiveModal({ kind: 'object', objectId: payload.id });
      }
    });

    return () => {
      unsubReady();
      unsubProximity();
      unsubZone();
      unsubMoved();
      unsubInteract();
    };
  }, [openLocationModal]);

  // Lock Phaser movement whenever landing screen or any modal is open
  useEffect(() => {
    minimapOpenRef.current = activeModal.kind === 'minimap';
    if (activeModal.kind === 'minimap') {
      setPlayerPos(playerPosRef.current);
    }
    const shouldLock = screenMode !== 'game' || activeModal.kind !== 'none';
    gameEventBus.emit('SET_INPUT_LOCKED', { locked: shouldLock });
  }, [screenMode, activeModal, gameReady]);

  // Global keyboard shortcuts (M for Minimap, TAB for Quick Nav)
  useEffect(() => {
    if (screenMode !== 'game') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (isTyping) return;

      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        setActiveModal((prev) =>
          prev.kind === 'minimap' ? { kind: 'none' } : { kind: 'minimap' }
        );
      } else if (e.key === 'Tab') {
        e.preventDefault();
        setActiveModal((prev) =>
          prev.kind === 'quicknav' ? { kind: 'none' } : { kind: 'quicknav' }
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screenMode]);

  const handleToggleSound = () => {
    const next = !muted;
    setMuted(next);
    soundManager.setMuted(next);
  };

  const handleStartExploring = () => {
    soundManager.playOpenModal();
    setScreenMode('game');
    setActiveModal({ kind: 'none' });
  };

  const handleQuickPortfolio = () => {
    soundManager.playOpenModal();
    setActiveModal({ kind: 'none' });
    setGameReady(false);
    setScreenMode('portfolio');
  };

  const handleNavigateToLocation = (locationId: LocationId, openAfterArrive = false) => {
    setActiveModal({ kind: 'none' });
    gameEventBus.emit('NAVIGATE_TO_LOCATION', { locationId, openAfterArrive });
  };

  const handleJumpAndOpen = (locationId: LocationId) => {
    gameEventBus.emit('NAVIGATE_TO_LOCATION', { locationId, openAfterArrive: false });
    openLocationModal(locationId);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full bg-white text-black">
        {screenMode === 'landing' ? (
          <LandingScreen
            profile={portfolioData.profile}
            onStartExploring={handleStartExploring}
            onQuickPortfolio={handleQuickPortfolio}
            onContactMe={() => {
              soundManager.playOpenModal();
              openLocationModal('contact');
            }}
          />
        ) : screenMode === 'portfolio' ? (
          <QuickPortfolioView
            data={portfolioData}
            onBackToHome={() => {
              soundManager.playCloseModal();
              setScreenMode('landing');
            }}
            onEnterGame={handleStartExploring}
          />
        ) : (
          <main className="relative h-screen w-screen overflow-hidden bg-white">
            {!canvasFailed && (
              <PhaserGameCanvas onInitError={handleInitError} />
            )}

            <GameHUD
              currentZone={currentZone}
              exploredLocations={exploredLocations}
              proximityTarget={proximityTarget}
              muted={muted}
              onToggleSound={handleToggleSound}
              onOpenMinimap={() => {
                soundManager.playOpenModal();
                setActiveModal({ kind: 'minimap' });
              }}
              onOpenQuickNav={() => {
                soundManager.playOpenModal();
                setActiveModal({ kind: 'quicknav' });
              }}
              onInteract={() => gameEventBus.emit('TRIGGER_INTERACT', {})}
              onReturnToTitle={() => {
                soundManager.playCloseModal();
                setActiveModal({ kind: 'none' });
                setGameReady(false);
                setScreenMode('landing');
              }}
            />

            {!canvasFailed && activeModal.kind === 'none' && (
              <TouchControls
                canInteract={Boolean(proximityTarget)}
                onInteract={() => gameEventBus.emit('TRIGGER_INTERACT', {})}
              />
            )}

            <AccessibleFallbackSection
              data={portfolioData}
              canvasFailed={canvasFailed}
              onOpenLocation={openLocationModal}
            />
          </main>
        )}

        {/* Modals & Overlays */}
        <MinimapModal
          isOpen={activeModal.kind === 'minimap'}
          onClose={closeActiveModal}
          playerPos={playerPos}
          exploredLocations={exploredLocations}
          onNavigateTo={handleNavigateToLocation}
        />

        <QuickNavModal
          isOpen={activeModal.kind === 'quicknav'}
          onClose={closeActiveModal}
          exploredLocations={exploredLocations}
          onOpenSection={handleJumpAndOpen}
          onTravelToSection={(id) => handleNavigateToLocation(id, false)}
          onSwitchToPortfolio={handleQuickPortfolio}
        />

        <WorldObjectModal
          objectId={activeModal.kind === 'object' ? activeModal.objectId : null}
          onClose={closeActiveModal}
          onJumpToLocation={handleJumpAndOpen}
        />

        <AboutModal
          isOpen={activeModal.kind === 'location' && activeModal.locationId === 'about'}
          onClose={closeActiveModal}
          profile={portfolioData.profile}
          onJumpToLocation={handleJumpAndOpen}
        />

        <SkillsModal
          isOpen={activeModal.kind === 'location' && activeModal.locationId === 'skills'}
          onClose={closeActiveModal}
          skills={portfolioData.skills}
        />

        <ProjectsModal
          isOpen={activeModal.kind === 'location' && activeModal.locationId === 'projects'}
          onClose={closeActiveModal}
          projects={portfolioData.projects}
        />

        <AcademyModal
          isOpen={activeModal.kind === 'location' && activeModal.locationId === 'academy'}
          onClose={closeActiveModal}
          experience={portfolioData.experience}
          education={portfolioData.education}
        />

        <ContactModal
          isOpen={activeModal.kind === 'location' && activeModal.locationId === 'contact'}
          onClose={closeActiveModal}
          profile={portfolioData.profile}
          socials={portfolioData.socials}
        />
      </div>
    </MotionConfig>
  );
}
