import React from 'react';
import { X, Compass, Key, Sparkles, ShieldAlert, Zap, Smartphone } from 'lucide-react';

interface InstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenApkModal: () => void;
}

export const InstructionsModal: React.FC<InstructionsModalProps> = ({
  isOpen,
  onClose,
  onOpenApkModal,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#0e1628] border border-slate-700/80 rounded-2xl shadow-2xl text-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#090d18]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-cinzel text-lg font-bold text-white tracking-wide">
                How to Play: Labyrinth of Relics
              </h2>
              <p className="text-xs text-slate-400">
                Explore procedural dungeons, harness ancient relics, and survive the maze
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-300 leading-relaxed">
          {/* Card 1: Exploration */}
          <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
            <h4 className="font-semibold text-amber-400 flex items-center gap-2 text-sm">
              <Compass className="w-4 h-4" />
              <span>1. Navigate the Labyrinth</span>
            </h4>
            <p>
              Use <strong>WASD</strong>, <strong>Arrow Keys</strong>, or the on-screen <strong>Touch D-Pad</strong> to move through corridors. Dynamic torchlight illuminates the stone halls while you explore.
            </p>
          </div>

          {/* Card 2: Relics & Magic */}
          <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
            <h4 className="font-semibold text-sky-400 flex items-center gap-2 text-sm">
              <Sparkles className="w-4 h-4" />
              <span>2. Rare Magical Artifacts</span>
            </h4>
            <p>
              Seek out glowing relic pedestals hidden in dead-ends and secret chambers. Each artifact grants game-changing arcane spells:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-300">
              <li><strong>Hourglass of Chronos:</strong> Freezes phantom sentinels and slows time.</li>
              <li><strong>Eye of Prometheus:</strong> Dispels all fog of war and reveals the entire labyrinth.</li>
              <li><strong>Aegis of the Solar Core:</strong> Grants total invulnerability to traps and guardians.</li>
              <li><strong>Winged Boots of Hermes:</strong> Sprints at double speed through tight hallways.</li>
            </ul>
            <p className="text-slate-400">
              Trigger your equipped relic with <strong>Spacebar</strong> or the action button on screen.
            </p>
          </div>

          {/* Card 3: Gates & Keys */}
          <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
            <h4 className="font-semibold text-emerald-400 flex items-center gap-2 text-sm">
              <Key className="w-4 h-4" />
              <span>3. Keys & Runic Portals</span>
            </h4>
            <p>
              Deep floors feature heavy locked gates barring the exit portal. Search the catacombs for the glowing golden key to unlock the way forward.
            </p>
          </div>

          {/* Card 4: Hazards */}
          <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl space-y-2">
            <h4 className="font-semibold text-rose-400 flex items-center gap-2 text-sm">
              <ShieldAlert className="w-4 h-4" />
              <span>4. Phantoms & Floor Traps</span>
            </h4>
            <p>
              Shadow Sentinels patrol the corridors. If you step into their line of sight, they alert and hunt you down! Watch out for hidden spike plates and teleport circles.
            </p>
          </div>

          {/* Card 5: Android APK */}
          <div className="p-3.5 bg-amber-950/20 border border-amber-500/30 rounded-xl space-y-2">
            <h4 className="font-semibold text-amber-300 flex items-center gap-2 text-sm">
              <Smartphone className="w-4 h-4" />
              <span>Play as Standalone Android App (APK)</span>
            </h4>
            <p>
              You can install this game directly on your Android phone as a standalone WebAPK with full offline support, or download the complete Android Studio project zip to build a signed APK.
            </p>
            <button
              onClick={() => {
                onClose();
                onOpenApkModal();
              }}
              className="mt-1 px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-lg transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Open APK & Install Center</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-[#090d18] border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
          >
            Got it, Let's Play!
          </button>
        </div>
      </div>
    </div>
  );
};
