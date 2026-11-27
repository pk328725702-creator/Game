import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { ArtifactItem } from '../types/game';

interface VictoryModalProps {
  isOpen: boolean;
  isGameWon: boolean;
  floorNumber: number;
  floorName: string;
  score: number;
  relicsFoundThisFloor: ArtifactItem[];
  onNextFloor: () => void;
  onPlayAgain: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  isOpen,
  isGameWon,
  floorNumber,
  floorName,
  score,
  relicsFoundThisFloor,
  onNextFloor,
  onPlayAgain,
}) => {
  useEffect(() => {
    if (isOpen) {
      try {
        confetti({
          particleCount: isGameWon ? 120 : 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f59e0b', '#38bdf8', '#8b5cf6', '#10b981'],
        });
      } catch {
        // ignore
      }
    }
  }, [isOpen, isGameWon]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg bg-[#0e1628] border border-amber-500/30 rounded-2xl shadow-2xl p-6 text-slate-100 text-center space-y-5">
        {/* Crest */}
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-lg shadow-amber-950/40">
          <Trophy className="w-8 h-8" />
        </div>

        {/* Title */}
        <div>
          <span className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
            {isGameWon ? 'Grand Triumph' : 'Sanctum Cleared'}
          </span>
          <h2 className="font-cinzel text-2xl font-extrabold text-white mt-1">
            {isGameWon ? 'Master of the Labyrinth!' : `${floorName} Escaped!`}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isGameWon
              ? 'You have conquered all four subterranean vaults and claimed every ancient relic.'
              : `Floor ${floorNumber} conquered. The deeper catacombs await your descent.`}
          </p>
        </div>

        {/* Stats Strip */}
        <div className="grid grid-cols-2 gap-3 p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
          <div className="text-left">
            <span className="text-[11px] text-slate-400 block">Total Score</span>
            <span className="font-mono text-base font-bold text-amber-400 tabular-nums">{score} pts</span>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Artifacts Secured</span>
            <span className="font-mono text-base font-bold text-sky-400 tabular-nums">
              {relicsFoundThisFloor.length} relics
            </span>
          </div>
        </div>

        {/* Relics Unlocked List */}
        {relicsFoundThisFloor.length > 0 && (
          <div className="space-y-2 text-left">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Artifacts Recovered This Floor:</span>
            </span>
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {relicsFoundThisFloor.map(r => (
                <div
                  key={r.id}
                  className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <span className="font-medium text-slate-200">{r.name}</span>
                  <span className="text-amber-400 text-[11px] font-semibold">{r.rarity}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="pt-2 flex items-center gap-3">
          {isGameWon ? (
            <button
              onClick={onPlayAgain}
              className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 font-bold rounded-xl hover:from-amber-300 hover:to-amber-200 transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>
          ) : (
            <>
              <button
                onClick={onPlayAgain}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-xl transition-colors flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restart</span>
              </button>
              <button
                onClick={onNextFloor}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold rounded-xl hover:from-emerald-400 hover:to-teal-300 transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                <span>Descend to Floor {floorNumber + 1}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
