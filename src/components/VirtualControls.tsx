import React from 'react';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Zap, Sparkles } from 'lucide-react';
import { Direction, ArtifactItem, ActiveEffect } from '../types/game';

interface VirtualControlsProps {
  onMove: (dir: Direction) => void;
  onUseArtifact: (artifact: ArtifactItem) => void;
  equippedArtifact: ArtifactItem | null;
  activeEffects: ActiveEffect[];
  cooldowns: { [key: string]: number };
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  score: number;
  discoveredRelicsCount: number;
  totalFloorRelics: number;
}

export const VirtualControls: React.FC<VirtualControlsProps> = ({
  onMove,
  onUseArtifact,
  equippedArtifact,
  activeEffects,
  cooldowns,
  hp,
  maxHp,
  mana,
  maxMana,
  score,
  discoveredRelicsCount,
  totalFloorRelics,
}) => {
  const cdRemaining = equippedArtifact ? Math.max(0, (cooldowns[equippedArtifact.id] || 0) - Date.now()) : 0;
  const isReady = equippedArtifact && cdRemaining <= 0;
  const cdSeconds = Math.ceil(cdRemaining / 1000);

  return (
    <div className="absolute inset-x-0 bottom-0 pointer-events-none p-3 sm:p-5 flex flex-col justify-end z-20">
      {/* Bottom HUD: Status Bars & Relics Tracker */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between gap-4 mb-3">
        {/* Left: Health & Arcane Mana */}
        <div className="bg-[#0b1120]/90 backdrop-blur-md border border-slate-800/80 rounded-xl p-2.5 sm:p-3 pointer-events-auto shadow-lg flex items-center gap-4">
          {/* Health Bar */}
          <div className="w-28 sm:w-36 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-300 font-medium">
              <span>HP</span>
              <span className="font-mono tabular-nums">{hp}/{maxHp}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-rose-400 transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, (hp / maxHp) * 100))}%` }}
              />
            </div>
          </div>

          {/* Mana Bar */}
          <div className="w-24 sm:w-32 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-300 font-medium">
              <span>MANA</span>
              <span className="font-mono tabular-nums">{mana}/{maxMana}</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-sky-400 transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, (mana / maxMana) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Floor Relics & Score */}
        <div className="bg-[#0b1120]/90 backdrop-blur-md border border-slate-800/80 rounded-xl px-3.5 py-2 pointer-events-auto shadow-lg text-right hidden sm:block">
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 justify-end">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Floor Artifacts: <strong className="text-slate-100 font-mono">{discoveredRelicsCount}/{totalFloorRelics}</strong></span>
          </div>
          <div className="text-xs font-semibold text-amber-400 font-mono tabular-nums mt-0.5">
            {score} Arcane PTS
          </div>
        </div>
      </div>

      {/* Touch D-Pad & Action Control Bar */}
      <div className="max-w-4xl mx-auto w-full flex items-end justify-between">
        {/* Virtual Directional Pad */}
        <div className="pointer-events-auto bg-[#090e1a]/80 backdrop-blur-md p-2 rounded-2xl border border-slate-800/80 shadow-xl select-none">
          <div className="grid grid-cols-3 gap-1.5 w-36 h-36">
            <div />
            <button
              onTouchStart={(e) => { e.preventDefault(); onMove('up'); }}
              onClick={() => onMove('up')}
              className="w-11 h-11 rounded-xl bg-slate-800/90 text-slate-200 active:bg-amber-400 active:text-slate-950 transition-colors flex items-center justify-center shadow-md cursor-pointer"
              aria-label="Move Up"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
            <div />

            <button
              onTouchStart={(e) => { e.preventDefault(); onMove('left'); }}
              onClick={() => onMove('left')}
              className="w-11 h-11 rounded-xl bg-slate-800/90 text-slate-200 active:bg-amber-400 active:text-slate-950 transition-colors flex items-center justify-center shadow-md cursor-pointer"
              aria-label="Move Left"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center justify-center text-[10px] text-slate-500 font-mono font-semibold">
              MOVE
            </div>
            <button
              onTouchStart={(e) => { e.preventDefault(); onMove('right'); }}
              onClick={() => onMove('right')}
              className="w-11 h-11 rounded-xl bg-slate-800/90 text-slate-200 active:bg-amber-400 active:text-slate-950 transition-colors flex items-center justify-center shadow-md cursor-pointer"
              aria-label="Move Right"
            >
              <ArrowRight className="w-5 h-5" />
            </button>

            <div />
            <button
              onTouchStart={(e) => { e.preventDefault(); onMove('down'); }}
              onClick={() => onMove('down')}
              className="w-11 h-11 rounded-xl bg-slate-800/90 text-slate-200 active:bg-amber-400 active:text-slate-950 transition-colors flex items-center justify-center shadow-md cursor-pointer"
              aria-label="Move Down"
            >
              <ArrowDown className="w-5 h-5" />
            </button>
            <div />
          </div>
        </div>

        {/* Quick-Cast Relic Ability Trigger */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          {equippedArtifact ? (
            <button
              onClick={() => isReady && onUseArtifact(equippedArtifact)}
              disabled={!isReady}
              className={`relative px-4 sm:px-5 py-3 rounded-2xl border flex items-center gap-3 transition-all shadow-xl cursor-pointer ${
                isReady
                  ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-bold border-amber-300 hover:from-amber-400 hover:to-amber-300 active:scale-95'
                  : 'bg-slate-900/90 text-slate-500 border-slate-800 opacity-80 cursor-not-allowed'
              }`}
            >
              <div className="p-2 rounded-xl bg-black/20 shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold leading-tight">
                  {equippedArtifact.name}
                </div>
                <div className="text-[10px] opacity-90">
                  {isReady ? 'Ready! (Tap / Space)' : `Cooldown (${cdSeconds}s)`}
                </div>
              </div>
              {!isReady && (
                <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center font-mono font-bold text-amber-400 text-lg">
                  {cdSeconds}s
                </div>
              )}
            </button>
          ) : (
            <div className="bg-[#090e1a]/80 backdrop-blur-md px-4 py-2.5 rounded-xl border border-slate-800 text-xs text-slate-400">
              Find an artifact altar in the maze to equip powers!
            </div>
          )}

          {/* Keyboard Helper */}
          <div className="hidden md:flex items-center gap-2 text-[10px] text-slate-500 font-mono">
            <span>WASD or Arrows to Move</span>
            <span>·</span>
            <span>Spacebar for Relic</span>
          </div>
        </div>
      </div>
    </div>
  );
};
