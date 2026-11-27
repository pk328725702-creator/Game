import React from 'react';
import { Volume2, VolumeX, Smartphone, BookOpen, RotateCcw } from 'lucide-react';
import { sound } from '../utils/audio';

interface HeaderProps {
  score: number;
  floorNumber: number;
  floorName: string;
  keysCount: number;
  onOpenRelics: () => void;
  onOpenApkModal: () => void;
  onRestartFloor: () => void;
  isMuted: boolean;
  onToggleSound: () => void;
  onOpenInstructions: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  score,
  floorNumber,
  floorName,
  keysCount,
  onOpenRelics,
  onOpenApkModal,
  onRestartFloor,
  isMuted,
  onToggleSound,
  onOpenInstructions,
}) => {
  return (
    <header className="w-full bg-[#0b111e]/90 backdrop-blur-md border-b border-slate-800/80 px-4 md:px-8 py-3 shrink-0 z-30">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark (Single text element) */}
        <div className="flex items-center gap-3 shrink-0">
          <img
            src="/public/icon.svg"
            alt="Relic Emblem"
            className="w-7 h-7 rounded-lg shadow-sm"
          />
          <h1 className="font-cinzel text-lg md:text-xl font-bold tracking-wider text-amber-400 whitespace-nowrap">
            Labyrinth of Relics
          </h1>
        </div>

        {/* Zone 2: Navigation Links (Single-line, concise) */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            onClick={onOpenInstructions}
            className="hover:text-amber-400 transition-colors whitespace-nowrap"
          >
            How to Play
          </button>
          <button
            onClick={onOpenRelics}
            className="flex items-center gap-1.5 hover:text-amber-400 transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>Relic Vault</span>
          </button>
          <button
            onClick={onOpenApkModal}
            className="flex items-center gap-1.5 hover:text-amber-400 transition-colors whitespace-nowrap text-sky-400"
          >
            <Smartphone className="w-4 h-4" />
            <span>Android APK Build</span>
          </button>
          <div className="text-xs text-slate-400 flex items-center gap-2 tabular-nums">
            <span>Floor {floorNumber}: {floorName}</span>
            <span aria-hidden="true">·</span>
            <span>Keys: {keysCount}</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-semibold">{score} pts</span>
          </div>
        </nav>

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Audio Mute Toggle */}
          <button
            onClick={() => {
              onToggleSound();
              sound.playFootstep();
            }}
            aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            className="p-2 rounded-lg bg-slate-800/70 text-slate-300 hover:text-white hover:bg-slate-700/80 transition-colors"
            title={isMuted ? 'Unmute Game Audio' : 'Mute Game Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          </button>

          {/* Reset / Retry Button */}
          <button
            onClick={onRestartFloor}
            className="p-2 rounded-lg bg-slate-800/70 text-slate-300 hover:text-white hover:bg-slate-700/80 transition-colors"
            title="Restart Current Floor"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Mobile Relics Button */}
          <button
            onClick={onOpenRelics}
            className="lg:hidden p-2 rounded-lg bg-slate-800/70 text-amber-400 hover:bg-slate-700/80 transition-colors"
            title="View Discovered Artifacts"
          >
            <BookOpen className="w-4 h-4" />
          </button>

          {/* Primary APK & Install Button */}
          <button
            onClick={onOpenApkModal}
            className="px-3 sm:px-4 py-2 text-xs font-semibold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-300 rounded-lg hover:from-amber-300 hover:to-amber-200 transition-all shadow-md shadow-amber-950/20 whitespace-nowrap flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Install / APK</span>
          </button>
        </div>
      </div>
    </header>
  );
};
