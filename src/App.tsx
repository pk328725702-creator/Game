import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { MazeCanvas } from './components/MazeCanvas';
import { VirtualControls } from './components/VirtualControls';
import { ArtifactCompendiumModal } from './components/ArtifactCompendiumModal';
import { ApkExportModal } from './components/ApkExportModal';
import { InstructionsModal } from './components/InstructionsModal';
import { VictoryModal } from './components/VictoryModal';
import { GameOverModal } from './components/GameOverModal';
import { ALL_ARTIFACTS, DUNGEON_FLOORS } from './data/artifacts';
import { generateMaze } from './utils/mazeGenerator';
import { sound } from './utils/audio';
import {
  Cell,
  Guardian,
  PlayerStats,
  ActiveEffect,
  Direction,
  ArtifactItem,
  GameScreen,
} from './types/game';
import { Play, BookOpen, Smartphone, Sparkles, Volume2, VolumeX, Shield, Trophy } from 'lucide-react';
import { usePWAInstall } from './hooks/usePWAInstall';

export default function App() {
  const { isInstallable, install } = usePWAInstall();

  // Screen State
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');

  // Floor & Maze State
  const [currentFloorIndex, setCurrentFloorIndex] = useState(0);
  const currentFloor = DUNGEON_FLOORS[currentFloorIndex];
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [exitPos, setExitPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [floorArtifactIds, setFloorArtifactIds] = useState<string[]>([]);

  // Persistent Player Progression
  const [discoveredRelicIds, setDiscoveredRelicIds] = useState<string[]>([]);
  const [equippedArtifact, setEquippedArtifact] = useState<ArtifactItem | null>(null);
  const [score, setScore] = useState(0);

  // Active Floor Stats
  const [player, setPlayer] = useState<PlayerStats>({
    x: 0,
    y: 0,
    renderX: 0,
    renderY: 0,
    hp: 100,
    maxHp: 100,
    mana: 100,
    maxMana: 100,
    keys: 0,
    score: 0,
    speed: 1,
    direction: 'down',
    isMoving: false,
    baseLightRadius: 4,
  });

  // Active Magic Spells & Cooldowns
  const [activeEffects, setActiveEffects] = useState<ActiveEffect[]>([]);
  const [cooldowns, setCooldowns] = useState<{ [key: string]: number }>({});

  // Modals
  const [isRelicsModalOpen, setIsRelicsModalOpen] = useState(false);
  const [isApkModalOpen, setIsApkModalOpen] = useState(false);
  const [isInstructionsOpen, setIsInstructionsOpen] = useState(false);
  const [isVictoryModalOpen, setIsVictoryModalOpen] = useState(false);
  const [isGameOverModalOpen, setIsGameOverModalOpen] = useState(false);
  const [isGameWon, setIsGameWon] = useState(false);
  const [recentArtifactFound, setRecentArtifactFound] = useState<ArtifactItem | null>(null);

  // Audio preference
  const [isMuted, setIsMuted] = useState(sound.getMuted());

  // Refs for loop & animation
  const playerRef = useRef(player);
  playerRef.current = player;
  const gridRef = useRef(grid);
  gridRef.current = grid;
  const activeEffectsRef = useRef(activeEffects);
  activeEffectsRef.current = activeEffects;
  const cooldownsRef = useRef(cooldowns);
  cooldownsRef.current = cooldowns;

  // Initialize or Reset a Floor
  const initFloor = useCallback((floorIdx: number, carryOverHp?: number, carryOverScore?: number) => {
    const config = DUNGEON_FLOORS[floorIdx];
    const generated = generateMaze(config, discoveredRelicIds);

    // Initial revealed cells around start
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const ny = generated.startY + dy;
        const nx = generated.startX + dx;
        if (ny >= 0 && ny < config.height && nx >= 0 && nx < config.width) {
          generated.grid[ny][nx].explored = true;
        }
      }
    }

    setGrid(generated.grid);
    setExitPos({ x: generated.exitX, y: generated.exitY });
    setGuardians(generated.guardians);
    setFloorArtifactIds(generated.artifactIdsInFloor);

    setPlayer({
      x: generated.startX,
      y: generated.startY,
      renderX: generated.startX,
      renderY: generated.startY,
      hp: carryOverHp ?? 100,
      maxHp: 100,
      mana: 100,
      maxMana: 100,
      keys: 0,
      score: carryOverScore ?? score,
      speed: 1,
      direction: 'down',
      isMoving: false,
      baseLightRadius: 4,
    });

    setActiveEffects([]);
    setIsVictoryModalOpen(false);
    setIsGameOverModalOpen(false);
  }, [discoveredRelicIds, score]);

  // Start the Game from Menu
  const handleStartGame = () => {
    sound.startAmbient();
    sound.playAbilityCast();
    setCurrentFloorIndex(0);
    initFloor(0, 100, 0);
    setScreen('PLAYING');
  };

  // Smooth Render Lerp Animation Frame
  useEffect(() => {
    let animId: number;
    const lerpLoop = () => {
      setPlayer(prev => {
        const dx = prev.x - prev.renderX;
        const dy = prev.y - prev.renderY;
        if (Math.abs(dx) > 0.005 || Math.abs(dy) > 0.005) {
          return {
            ...prev,
            renderX: prev.renderX + dx * 0.32,
            renderY: prev.renderY + dy * 0.32,
          };
        }
        return prev;
      });
      animId = requestAnimationFrame(lerpLoop);
    };
    animId = requestAnimationFrame(lerpLoop);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Active Effects Ticker (removes expired spells)
  useEffect(() => {
    const timer = setInterval(() => {
      const now = Date.now();
      setActiveEffects(prev => prev.filter(e => e.expiresAt > now));
    }, 250);
    return () => clearInterval(timer);
  }, []);

  // Guardian Movement & AI Patrol Loop
  useEffect(() => {
    if (screen !== 'PLAYING') return;

    const guardianTimer = setInterval(() => {
      const hasChronos = activeEffectsRef.current.some(
        e => e.key === 'CHRONOS_TIME' && e.expiresAt > Date.now()
      );
      if (hasChronos) return; // Time is frozen by Hourglass of Chronos!

      const hasShadowVeil = activeEffectsRef.current.some(
        e => e.key === 'SHADOW_VEIL' && e.expiresAt > Date.now()
      );
      const hasSunAegis = activeEffectsRef.current.some(
        e => e.key === 'SUN_AEGIS' && e.expiresAt > Date.now()
      );

      const pX = playerRef.current.x;
      const pY = playerRef.current.y;
      const currentGrid = gridRef.current;
      if (!currentGrid || currentGrid.length === 0) return;

      setGuardians(prevGuardians =>
        prevGuardians.map(g => {
          const distToPlayer = Math.hypot(pX - g.x, pY - g.y);
          const canSee = distToPlayer <= g.sightRadius && !hasShadowVeil;

          let targetX = g.x;
          let targetY = g.y;
          let newAlert = g.alert;

          if (canSee) {
            newAlert = 'hunting';
            // Step closer towards player if wall is open
            const dx = pX - g.x;
            const dy = pY - g.y;
            const cell = currentGrid[g.y]?.[g.x];
            if (cell) {
              if (Math.abs(dx) > Math.abs(dy)) {
                if (dx > 0 && !cell.walls.right) targetX = g.x + 1;
                else if (dx < 0 && !cell.walls.left) targetX = g.x - 1;
                else if (dy > 0 && !cell.walls.bottom) targetY = g.y + 1;
                else if (dy < 0 && !cell.walls.top) targetY = g.y - 1;
              } else {
                if (dy > 0 && !cell.walls.bottom) targetY = g.y + 1;
                else if (dy < 0 && !cell.walls.top) targetY = g.y - 1;
                else if (dx > 0 && !cell.walls.right) targetX = g.x + 1;
                else if (dx < 0 && !cell.walls.left) targetX = g.x - 1;
              }
            }
          } else {
            newAlert = 'idle';
            // Follow patrol route
            if (g.patrolRoute.length > 0) {
              const nextIndex = (g.currentRouteIndex + 1) % g.patrolRoute.length;
              targetX = g.patrolRoute[nextIndex].x;
              targetY = g.patrolRoute[nextIndex].y;
              g.currentRouteIndex = nextIndex;
            }
          }

          // Check if guardian collides with player
          if (targetX === pX && targetY === pY) {
            if (hasSunAegis) {
              // Reflected by Aegis
              sound.playKeyFound();
            } else {
              // Player takes damage
              sound.playTrapHit();
              setPlayer(pl => {
                const newHp = Math.max(0, pl.hp - 20);
                if (newHp <= 0) {
                  setIsGameOverModalOpen(true);
                  setScreen('GAME_OVER');
                }
                return { ...pl, hp: newHp };
              });
            }
          }

          let dir: Direction = g.direction;
          if (targetX > g.x) dir = 'right';
          else if (targetX < g.x) dir = 'left';
          else if (targetY > g.y) dir = 'down';
          else if (targetY < g.y) dir = 'up';

          return {
            ...g,
            x: targetX,
            y: targetY,
            direction: dir,
            alert: newAlert,
          };
        })
      );
    }, 700);

    return () => clearInterval(guardianTimer);
  }, [screen]);

  // Execute Artifact Spell Power
  const handleUseArtifact = (artifact: ArtifactItem) => {
    const now = Date.now();
    const cd = cooldowns[artifact.id] || 0;
    if (now < cd) return; // Still cooling down

    sound.playAbilityCast();

    // Set cooldown
    setCooldowns(prev => ({ ...prev, [artifact.id]: now + artifact.cooldown * 1000 }));

    // Apply specific effect
    if (artifact.effectKey === 'CHRONOS_TIME') {
      setActiveEffects(prev => [
        ...prev.filter(e => e.key !== 'CHRONOS_TIME'),
        {
          key: 'CHRONOS_TIME',
          name: artifact.name,
          expiresAt: now + (artifact.duration || 8) * 1000,
          durationTotal: artifact.duration || 8,
        },
      ]);
    } else if (artifact.effectKey === 'PROMETHEUS_SIGHT') {
      setActiveEffects(prev => [
        ...prev.filter(e => e.key !== 'PROMETHEUS_SIGHT'),
        {
          key: 'PROMETHEUS_SIGHT',
          name: artifact.name,
          expiresAt: now + (artifact.duration || 10) * 1000,
          durationTotal: artifact.duration || 10,
        },
      ]);
    } else if (artifact.effectKey === 'SUN_AEGIS') {
      setActiveEffects(prev => [
        ...prev.filter(e => e.key !== 'SUN_AEGIS'),
        {
          key: 'SUN_AEGIS',
          name: artifact.name,
          expiresAt: now + (artifact.duration || 10) * 1000,
          durationTotal: artifact.duration || 10,
        },
      ]);
    } else if (artifact.effectKey === 'HERMES_SPRINT') {
      setActiveEffects(prev => [
        ...prev.filter(e => e.key !== 'HERMES_SPRINT'),
        {
          key: 'HERMES_SPRINT',
          name: artifact.name,
          expiresAt: now + (artifact.duration || 8) * 1000,
          durationTotal: artifact.duration || 8,
        },
      ]);
    } else if (artifact.effectKey === 'TRANSMUTE_WALL') {
      // Disintegrate wall in current facing direction
      setGrid(prevGrid => {
        const cloned = prevGrid.map(row => row.map(cell => ({ ...cell, walls: { ...cell.walls } })));
        const cx = playerRef.current.x;
        const cy = playerRef.current.y;
        const dir = playerRef.current.direction;

        if (dir === 'up' && cy > 0) {
          cloned[cy][cx].walls.top = false;
          cloned[cy - 1][cx].walls.bottom = false;
        } else if (dir === 'right' && cx < cloned[0].length - 1) {
          cloned[cy][cx].walls.right = false;
          cloned[cy][cx + 1].walls.left = false;
        } else if (dir === 'down' && cy < cloned.length - 1) {
          cloned[cy][cx].walls.bottom = false;
          cloned[cy + 1][cx].walls.top = false;
        } else if (dir === 'left' && cx > 0) {
          cloned[cy][cx].walls.left = false;
          cloned[cy][cx - 1].walls.right = false;
        }
        return cloned;
      });
      sound.playUnlockGate();
    } else if (artifact.effectKey === 'ASTRAL_BLINK') {
      // Blink 3 spaces forward if within bounds
      const dir = playerRef.current.direction;
      let targetX = playerRef.current.x;
      let targetY = playerRef.current.y;
      if (dir === 'up') targetY = Math.max(0, targetY - 3);
      if (dir === 'down') targetY = Math.min(currentFloor.height - 1, targetY + 3);
      if (dir === 'left') targetX = Math.max(0, targetX - 3);
      if (dir === 'right') targetX = Math.min(currentFloor.width - 1, targetX + 3);

      sound.playTeleport();
      setPlayer(pl => ({
        ...pl,
        x: targetX,
        y: targetY,
        renderX: targetX,
        renderY: targetY,
      }));
    } else if (artifact.effectKey === 'CHALICE_HEAL') {
      sound.playKeyFound();
      setPlayer(pl => ({
        ...pl,
        hp: Math.min(pl.maxHp, pl.hp + 40),
        mana: pl.maxMana,
      }));
    } else if (artifact.effectKey === 'SHADOW_VEIL') {
      setActiveEffects(prev => [
        ...prev.filter(e => e.key !== 'SHADOW_VEIL'),
        {
          key: 'SHADOW_VEIL',
          name: artifact.name,
          expiresAt: now + (artifact.duration || 12) * 1000,
          durationTotal: artifact.duration || 12,
        },
      ]);
    }
  };

  // Move Player Function
  const movePlayer = useCallback(
    (dir: Direction) => {
      if (screen !== 'PLAYING') return;

      const curPlayer = playerRef.current;
      const curGrid = gridRef.current;
      if (!curGrid || curGrid.length === 0) return;

      const cell = curGrid[curPlayer.y]?.[curPlayer.x];
      if (!cell) return;

      // Check wall obstruction
      if (dir === 'up' && cell.walls.top) return;
      if (dir === 'right' && cell.walls.right) return;
      if (dir === 'down' && cell.walls.bottom) return;
      if (dir === 'left' && cell.walls.left) return;

      let nextX = curPlayer.x;
      let nextY = curPlayer.y;
      if (dir === 'up') nextY--;
      if (dir === 'right') nextX++;
      if (dir === 'down') nextY++;
      if (dir === 'left') nextX--;

      // Boundary check
      if (nextY < 0 || nextY >= curGrid.length || nextX < 0 || nextX >= curGrid[0].length) {
        return;
      }

      const nextCell = curGrid[nextY][nextX];

      // Check locked gate
      if (nextCell.hasGate && !nextCell.hasGate.unlocked) {
        if (curPlayer.keys >= nextCell.hasGate.requiredKeys) {
          // Unlock gate
          sound.playUnlockGate();
          nextCell.hasGate.unlocked = true;
          setPlayer(p => ({ ...p, keys: p.keys - nextCell.hasGate!.requiredKeys, score: p.score + 100 }));
        } else {
          sound.playTrapHit();
          return; // Cannot pass
        }
      }

      sound.playFootstep();

      // Explore adjacent cells
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const cy = nextY + dy;
          const cx = nextX + dx;
          if (cy >= 0 && cy < curGrid.length && cx >= 0 && cx < curGrid[0].length) {
            curGrid[cy][cx].explored = true;
          }
        }
      }

      // Check Key pickup
      let newKeys = curPlayer.keys;
      let scoreGain = 10;
      if (nextCell.hasKey) {
        sound.playKeyFound();
        nextCell.hasKey = false;
        newKeys++;
        scoreGain += 150;
      }

      // Check Mana Crystal pickup
      let newMana = curPlayer.mana;
      if (nextCell.hasManaCrystal && !nextCell.manaCollected) {
        sound.playKeyFound();
        nextCell.manaCollected = true;
        newMana = Math.min(curPlayer.maxMana, newMana + 25);
        scoreGain += 50;
      }

      // Check Artifact Altar
      if (nextCell.artifactId) {
        const foundId = nextCell.artifactId;
        const foundRelic = ALL_ARTIFACTS.find(a => a.id === foundId);
        if (foundRelic) {
          sound.playArtifactFound();
          scoreGain += 300;
          setRecentArtifactFound(foundRelic);

          setDiscoveredRelicIds(prev => {
            if (!prev.includes(foundId)) {
              return [...prev, foundId];
            }
            return prev;
          });

          // Auto-equip if nothing equipped yet
          if (!equippedArtifact) {
            setEquippedArtifact(foundRelic);
          }
        }
        nextCell.artifactId = undefined;
      }

      // Check Traps
      let newHp = curPlayer.hp;
      if (nextCell.hasTrap && !nextCell.trapTriggered) {
        const hasSunAegis = activeEffectsRef.current.some(
          e => e.key === 'SUN_AEGIS' && e.expiresAt > Date.now()
        );

        if (!hasSunAegis) {
          if (nextCell.hasTrap === 'spikes') {
            sound.playTrapHit();
            nextCell.trapTriggered = true;
            newHp = Math.max(0, newHp - 15);
            if (newHp <= 0) {
              setIsGameOverModalOpen(true);
              setScreen('GAME_OVER');
            }
          } else if (nextCell.hasTrap === 'teleport') {
            sound.playTeleport();
            nextCell.trapTriggered = true;
            // Shift to safe spot
            nextX = 0;
            nextY = 0;
          }
        } else {
          // Protected by Aegis
          sound.playKeyFound();
        }
      }

      // Update Player Position
      setPlayer(prev => ({
        ...prev,
        x: nextX,
        y: nextY,
        keys: newKeys,
        mana: newMana,
        score: prev.score + scoreGain,
        hp: newHp,
        direction: dir,
      }));

      // Check Exit Arrival
      if (nextCell.isExit) {
        sound.playFloorExit();
        const nextFloor = currentFloorIndex + 1;
        if (nextFloor >= DUNGEON_FLOORS.length) {
          setIsGameWon(true);
          setIsVictoryModalOpen(true);
          setScreen('VICTORY');
        } else {
          setIsGameWon(false);
          setIsVictoryModalOpen(true);
          setScreen('FLOOR_TRANSITION');
        }
      }
    },
    [currentFloorIndex, currentFloor, equippedArtifact, screen]
  );

  // Global Keyboard Navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        movePlayer('up');
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        movePlayer('right');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        movePlayer('down');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        movePlayer('left');
      } else if (e.key === ' ' || e.key === '1') {
        e.preventDefault();
        if (equippedArtifact) {
          handleUseArtifact(equippedArtifact);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [movePlayer, equippedArtifact]);

  // Restart Current Floor
  const handleRestartFloor = () => {
    initFloor(currentFloorIndex, 100);
    setScreen('PLAYING');
  };

  // Next Floor Progression
  const handleNextFloor = () => {
    const nextIdx = currentFloorIndex + 1;
    setCurrentFloorIndex(nextIdx);
    initFloor(nextIdx, player.hp, player.score + 500);
    setScreen('PLAYING');
  };

  // Reset entire game
  const handleResetEntireGame = () => {
    setCurrentFloorIndex(0);
    setDiscoveredRelicIds([]);
    setEquippedArtifact(null);
    setScore(0);
    initFloor(0, 100, 0);
    setScreen('PLAYING');
  };

  const relicsFoundInCurrentFloor = ALL_ARTIFACTS.filter(a =>
    floorArtifactIds.includes(a.id) && discoveredRelicIds.includes(a.id)
  );

  return (
    <div className="w-full h-screen flex flex-col bg-[#070a12] text-slate-100 overflow-hidden font-sans select-none">
      {/* Top Bar Header */}
      <Header
        score={player.score}
        floorNumber={currentFloor.number}
        floorName={currentFloor.name}
        keysCount={player.keys}
        onOpenRelics={() => setIsRelicsModalOpen(true)}
        onOpenApkModal={() => setIsApkModalOpen(true)}
        onRestartFloor={handleRestartFloor}
        isMuted={isMuted}
        onToggleSound={() => setIsMuted(sound.toggleMute())}
        onOpenInstructions={() => setIsInstructionsOpen(true)}
      />

      {/* Main View Area */}
      <main className="relative flex-1 w-full h-full overflow-hidden flex flex-col">
        {screen === 'TITLE_MENU' ? (
          /* Title Menu Screen with Atmospheric Backdrop */
          <div className="relative w-full h-full flex items-center justify-center p-4">
            {/* Background Hero Artwork */}
            <div className="absolute inset-0 z-0">
              <img
                src="/src/assets/images/maze_hero_backdrop_1795781113507.jpg"
                alt="Labyrinth Chamber"
                className="w-full h-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070a12] via-[#070a12]/70 to-[#070a12]/40" />
            </div>

            {/* Menu Card Content */}
            <div className="relative z-10 max-w-xl w-full text-center space-y-6 p-6 sm:p-8 rounded-2xl bg-[#0b1120]/80 backdrop-blur-md border border-slate-800 shadow-2xl">
              {/* Central Relic Emblem */}
              <div className="w-20 h-20 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shadow-lg shadow-amber-950/40 p-2">
                <img
                  src="/public/icon.svg"
                  alt="Relic Gem"
                  className="w-full h-full object-contain"
                />
              </div>

              {/* Title & Lore Kicker */}
              <div>
                <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
                  Procedural Arcane Dungeon Crawler
                </span>
                <h1 className="font-cinzel text-3xl sm:text-4xl font-extrabold text-white mt-1 tracking-wide">
                  Labyrinth of Relics
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-md mx-auto leading-relaxed">
                  Navigate shifting procedural corridors, outwit spectral sentinels, and harness the lost artifacts of the ancients.
                </p>
              </div>

              {/* Action Buttons Strip */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={handleStartGame}
                  className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 font-bold rounded-xl hover:from-amber-300 hover:to-amber-200 transition-all shadow-lg shadow-amber-950/30 flex items-center justify-center gap-2 cursor-pointer text-sm font-cinzel tracking-wider"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>Enter the Labyrinth</span>
                </button>

                <button
                  onClick={() => setIsApkModalOpen(true)}
                  className="w-full sm:w-auto px-5 py-3 bg-slate-800/90 hover:bg-slate-700/90 text-sky-300 border border-sky-500/30 rounded-xl transition-all flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer"
                >
                  <Smartphone className="w-4 h-4 text-sky-400" />
                  <span>Android APK & Install</span>
                </button>
              </div>

              {/* Feature Highlights (Clean metadata, no pills) */}
              <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-400">
                <span>8 Mythic Relics</span>
                <span aria-hidden="true">·</span>
                <span>Procedural Floors</span>
                <span aria-hidden="true">·</span>
                <span>Touch & Keyboard</span>
                <span aria-hidden="true">·</span>
                <span>Offline PWA Ready</span>
              </div>
            </div>
          </div>
        ) : (
          /* Active Playing Canvas & Virtual Controls */
          <div className="relative w-full h-full flex-1">
            <MazeCanvas
              grid={grid}
              player={player}
              guardians={guardians}
              activeEffects={activeEffects}
              exitX={exitPos.x}
              exitY={exitPos.y}
              floorThemeColor={currentFloor.accentColor}
            />

            {/* Virtual Touch D-Pad & Quick Relic Cast HUD */}
            <VirtualControls
              onMove={movePlayer}
              onUseArtifact={handleUseArtifact}
              equippedArtifact={equippedArtifact}
              activeEffects={activeEffects}
              cooldowns={cooldowns}
              hp={player.hp}
              maxHp={player.maxHp}
              mana={player.mana}
              maxMana={player.maxMana}
              score={player.score}
              discoveredRelicsCount={relicsFoundInCurrentFloor.length}
              totalFloorRelics={floorArtifactIds.length}
            />

            {/* Active Spell Duration Banners */}
            {activeEffects.length > 0 && (
              <div className="absolute top-3 left-4 z-20 flex flex-col gap-1.5 pointer-events-none">
                {activeEffects.map(effect => {
                  const remaining = Math.max(0, Math.ceil((effect.expiresAt - Date.now()) / 1000));
                  return (
                    <div
                      key={effect.key}
                      className="px-3 py-1 bg-amber-500/20 backdrop-blur-md border border-amber-400/40 rounded-lg text-xs font-semibold text-amber-300 flex items-center gap-2 shadow-lg"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                      <span>{effect.name} ({remaining}s)</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Relic Found Notification Banner */}
      {recentArtifactFound && (
        <div className="fixed bottom-20 right-4 z-40 bg-[#0e1628]/95 border border-amber-500/40 rounded-xl p-3 shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-300 max-w-sm">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] uppercase font-bold text-amber-400">
              New Artifact Discovered!
            </div>
            <div className="text-xs font-bold text-white truncate">
              {recentArtifactFound.name}
            </div>
            <div className="text-[11px] text-slate-300">
              {recentArtifactFound.powerDescription}
            </div>
          </div>
          <button
            onClick={() => setRecentArtifactFound(null)}
            className="text-slate-400 hover:text-white p-1"
          >
            &times;
          </button>
        </div>
      )}

      {/* Modals */}
      <ArtifactCompendiumModal
        isOpen={isRelicsModalOpen}
        onClose={() => setIsRelicsModalOpen(false)}
        discoveredIds={discoveredRelicIds}
        activeArtifact={equippedArtifact}
        onSelectActiveArtifact={relic => {
          setEquippedArtifact(relic);
          setIsRelicsModalOpen(false);
          sound.playKeyFound();
        }}
      />

      <ApkExportModal
        isOpen={isApkModalOpen}
        onClose={() => setIsApkModalOpen(false)}
      />

      <InstructionsModal
        isOpen={isInstructionsOpen}
        onClose={() => setIsInstructionsOpen(false)}
        onOpenApkModal={() => setIsApkModalOpen(true)}
      />

      <VictoryModal
        isOpen={isVictoryModalOpen}
        isGameWon={isGameWon}
        floorNumber={currentFloor.number}
        floorName={currentFloor.name}
        score={player.score}
        relicsFoundThisFloor={relicsFoundInCurrentFloor}
        onNextFloor={handleNextFloor}
        onPlayAgain={handleResetEntireGame}
      />

      <GameOverModal
        isOpen={isGameOverModalOpen}
        score={player.score}
        floorNumber={currentFloor.number}
        onRetry={handleRestartFloor}
      />
    </div>
  );
}
