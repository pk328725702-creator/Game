import React, { useState } from 'react';
import { X, Sparkles, Hourglass, Eye, Shield, Footprints, Wand2, Flame, Ghost, Check, Lock } from 'lucide-react';
import { ALL_ARTIFACTS } from '../data/artifacts';
import { ArtifactItem, ArtifactRarity } from '../types/game';

interface ArtifactCompendiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  discoveredIds: string[];
  activeArtifact: ArtifactItem | null;
  onSelectActiveArtifact?: (artifact: ArtifactItem) => void;
}

const getRarityTextColor = (rarity: ArtifactRarity) => {
  switch (rarity) {
    case 'Mythic':
      return 'text-rose-400';
    case 'Legendary':
      return 'text-amber-400';
    case 'Epic':
      return 'text-purple-400';
    case 'Rare':
      return 'text-sky-400';
    default:
      return 'text-slate-300';
  }
};

const getRarityBorderColor = (rarity: ArtifactRarity) => {
  switch (rarity) {
    case 'Mythic':
      return 'border-rose-500/40 bg-rose-950/20';
    case 'Legendary':
      return 'border-amber-500/40 bg-amber-950/20';
    case 'Epic':
      return 'border-purple-500/40 bg-purple-950/20';
    case 'Rare':
      return 'border-sky-500/40 bg-sky-950/20';
    default:
      return 'border-slate-800 bg-slate-900/40';
  }
};

const renderIcon = (iconName: string, className: string) => {
  switch (iconName) {
    case 'Hourglass':
      return <Hourglass className={className} />;
    case 'Eye':
      return <Eye className={className} />;
    case 'Shield':
      return <Shield className={className} />;
    case 'Footprints':
      return <Footprints className={className} />;
    case 'Wand2':
      return <Wand2 className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'Ghost':
      return <Ghost className={className} />;
    default:
      return <Sparkles className={className} />;
  }
};

export const ArtifactCompendiumModal: React.FC<ArtifactCompendiumModalProps> = ({
  isOpen,
  onClose,
  discoveredIds,
  activeArtifact,
  onSelectActiveArtifact,
}) => {
  const [filterRarity, setFilterRarity] = useState<string>('all');
  const [selectedRelic, setSelectedRelic] = useState<ArtifactItem>(ALL_ARTIFACTS[0]);

  if (!isOpen) return null;

  const filtered = ALL_ARTIFACTS.filter(a => {
    if (filterRarity === 'all') return true;
    return a.rarity.toLowerCase() === filterRarity.toLowerCase();
  });

  const totalDiscovered = ALL_ARTIFACTS.filter(a => discoveredIds.includes(a.id)).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-[#0b1120] border border-slate-700/80 rounded-2xl shadow-2xl text-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#080d18]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-cinzel text-lg md:text-xl font-bold text-white tracking-wide">
                Arcane Relic Compendium
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                <span>Discovered: {totalDiscovered} / {ALL_ARTIFACTS.length}</span>
                <span aria-hidden="true">·</span>
                <span>Collect artifacts in deep dungeon floors to unlock active powers</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Bar (Segmented button controls) */}
        <div className="flex items-center gap-1.5 px-6 py-2.5 bg-[#090e1c] border-b border-slate-800 overflow-x-auto">
          {['all', 'mythic', 'legendary', 'epic', 'rare'].map(rarity => (
            <button
              key={rarity}
              onClick={() => setFilterRarity(rarity)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize whitespace-nowrap transition-colors ${
                filterRarity === rarity
                  ? 'bg-amber-400 text-slate-950 font-semibold shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {rarity === 'all' ? 'All Relics' : rarity}
            </button>
          ))}
        </div>

        {/* 2-Column Split: Relic Grid & Lore Showcase Card */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-0 overflow-y-auto flex-1">
          {/* Left Column: Relic Cards List */}
          <div className="md:col-span-7 p-5 space-y-3 border-r border-slate-800/80 overflow-y-auto">
            {filtered.map(artifact => {
              const isFound = discoveredIds.includes(artifact.id);
              const isSelected = selectedRelic.id === artifact.id;
              const isCurrentEquipped = activeArtifact?.id === artifact.id;

              return (
                <div
                  key={artifact.id}
                  onClick={() => setSelectedRelic(artifact)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-amber-400/80 bg-slate-800/80 shadow-md shadow-amber-950/20'
                      : isFound
                      ? getRarityBorderColor(artifact.rarity) + ' hover:border-slate-600'
                      : 'border-slate-800/60 bg-slate-950/40 opacity-70 hover:opacity-90'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {/* Thumbnail / Image Slot */}
                    <div className="relative w-12 h-12 rounded-lg bg-slate-950/80 border border-slate-700/60 shrink-0 overflow-hidden flex items-center justify-center">
                      {isFound && artifact.imagePath ? (
                        <img
                          src={artifact.imagePath}
                          alt={artifact.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="text-slate-500">
                          {isFound ? (
                            renderIcon(artifact.iconName, `w-6 h-6 ${getRarityTextColor(artifact.rarity)}`)
                          ) : (
                            <Lock className="w-5 h-5 text-slate-600" />
                          )}
                        </div>
                      )}
                      {isCurrentEquipped && (
                        <div className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
                      )}
                    </div>

                    {/* Metadata (Clean text, unboxed) */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-semibold text-slate-100 text-sm truncate">
                          {isFound ? artifact.name : 'Unknown Ancient Relic'}
                        </h4>
                        <span className={`text-xs font-semibold ${getRarityTextColor(artifact.rarity)} shrink-0`}>
                          {artifact.rarity}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                        <span>{isFound ? artifact.type.toUpperCase() : 'LOCKED'}</span>
                        <span aria-hidden="true">·</span>
                        <span>{isFound ? `Cooldown: ${artifact.cooldown}s` : 'Undiscovered in maze'}</span>
                        {isCurrentEquipped && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-400 font-medium">Equipped</span>
                          </>
                        )}
                      </div>

                      <p className="text-xs text-slate-300 mt-1.5 line-clamp-2">
                        {isFound ? artifact.powerDescription : 'Explore deeper dungeon floors and dead-end chambers to locate this relic.'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Detailed Lore & Power Inspector */}
          <div className="md:col-span-5 p-5 bg-[#090e1c] flex flex-col justify-between">
            <div className="space-y-4">
              {/* Relic Art Frame */}
              <div className="w-full aspect-square rounded-xl bg-slate-950/80 border border-slate-800 overflow-hidden relative flex items-center justify-center">
                {discoveredIds.includes(selectedRelic.id) && selectedRelic.imagePath ? (
                  <img
                    src={selectedRelic.imagePath}
                    alt={selectedRelic.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-center">
                    <div className="p-4 rounded-full bg-slate-900 border border-slate-800 text-slate-600 mb-2">
                      {discoveredIds.includes(selectedRelic.id)
                        ? renderIcon(selectedRelic.iconName, `w-12 h-12 ${getRarityTextColor(selectedRelic.rarity)}`)
                        : <Lock className="w-10 h-10 text-slate-700" />}
                    </div>
                    <span className="text-xs text-slate-500 font-mono">
                      {discoveredIds.includes(selectedRelic.id) ? 'Arcane Sigil' : 'Sealed in Deep Dungeon'}
                    </span>
                  </div>
                )}
                <div className="absolute top-2 left-2 px-2.5 py-1 bg-black/70 backdrop-blur-md rounded-md text-xs font-semibold text-white border border-slate-700/60">
                  {selectedRelic.rarity}
                </div>
              </div>

              {/* Title & Lore */}
              <div>
                <h3 className="font-cinzel text-lg font-bold text-amber-300">
                  {discoveredIds.includes(selectedRelic.id) ? selectedRelic.name : 'Sealed Relic'}
                </h3>
                <p className="text-xs text-slate-400 italic mt-0.5">
                  {discoveredIds.includes(selectedRelic.id) ? selectedRelic.title : 'Lost in the catacombs'}
                </p>
              </div>

              <div className="p-3 bg-slate-900/60 border border-slate-800/80 rounded-xl space-y-1.5 text-xs text-slate-300">
                <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider block">
                  Magical Effect:
                </span>
                <p className="leading-relaxed">
                  {discoveredIds.includes(selectedRelic.id)
                    ? selectedRelic.powerDescription
                    : 'The power of this relic is currently veiled. Locate its altar within the maze corridors.'}
                </p>
                {discoveredIds.includes(selectedRelic.id) && (
                  <div className="pt-1.5 border-t border-slate-800 flex items-center justify-between text-slate-400">
                    <span>Recharge Cooldown</span>
                    <span className="font-mono text-slate-200">{selectedRelic.cooldown} seconds</span>
                  </div>
                )}
              </div>

              {discoveredIds.includes(selectedRelic.id) && (
                <div className="text-xs text-slate-400 leading-relaxed">
                  <span className="font-semibold text-slate-300 block mb-1">Archival Lore:</span>
                  <p className="italic text-slate-400 bg-slate-950/40 p-2.5 rounded-lg border border-slate-900">
                    "{selectedRelic.lore}"
                  </p>
                </div>
              )}
            </div>

            {/* Action / Equip Button */}
            {discoveredIds.includes(selectedRelic.id) && onSelectActiveArtifact && (
              <button
                onClick={() => onSelectActiveArtifact(selectedRelic)}
                className={`w-full mt-4 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeArtifact?.id === selectedRelic.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-gradient-to-r from-amber-400 to-amber-300 text-slate-950 hover:from-amber-300 hover:to-amber-200 shadow-md'
                }`}
              >
                {activeArtifact?.id === selectedRelic.id ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Equipped as Quick Relic</span>
                  </>
                ) : (
                  <span>Equip to Quick Slot (Press Space/Key 1)</span>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
