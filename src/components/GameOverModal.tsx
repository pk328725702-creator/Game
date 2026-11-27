import React from 'react';
import { Skull, RotateCcw } from 'lucide-react';

interface GameOverModalProps {
  isOpen: boolean;
  score: number;
  floorNumber: number;
  onRetry: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  isOpen,
  score,
  floorNumber,
  onRetry,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-[#120e18] border border-rose-500/30 rounded-2xl shadow-2xl p-6 text-slate-100 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 shadow-lg shadow-rose-950/40">
          <Skull className="w-8 h-8" />
        </div>

        <div>
          <span className="text-xs uppercase tracking-widest text-rose-400 font-semibold">
            Vanquished in the Dark
          </span>
          <h2 className="font-cinzel text-2xl font-bold text-white mt-1">
            The Labyrinth Claims You
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Your life force expired on Floor {floorNumber}. The relics slip back into the shadows of the maze.
          </p>
        </div>

        <div className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl text-left">
          <span className="text-[11px] text-slate-400 block">Final Score</span>
          <span className="font-mono text-lg font-bold text-amber-400 tabular-nums">{score} pts</span>
        </div>

        <button
          onClick={onRetry}
          className="w-full py-3 bg-gradient-to-r from-rose-600 to-rose-500 text-white font-bold rounded-xl hover:from-rose-500 hover:to-rose-400 transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Try Floor Again</span>
        </button>
      </div>
    </div>
  );
};
