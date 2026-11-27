import React, { useRef, useEffect } from 'react';
import { Cell, Guardian, PlayerStats, ActiveEffect } from '../types/game';
import { ALL_ARTIFACTS } from '../data/artifacts';

interface MazeCanvasProps {
  grid: Cell[][];
  player: PlayerStats;
  guardians: Guardian[];
  activeEffects: ActiveEffect[];
  exitX: number;
  exitY: number;
  floorThemeColor: string;
}

export const MazeCanvas: React.FC<MazeCanvasProps> = ({
  grid,
  player,
  guardians,
  activeEffects,
  exitX,
  exitY,
  floorThemeColor,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let tick = 0;

    // Check active effects
    const hasPrometheusSight = activeEffects.some(e => e.key === 'PROMETHEUS_SIGHT' && e.expiresAt > Date.now());
    const hasSunAegis = activeEffects.some(e => e.key === 'SUN_AEGIS' && e.expiresAt > Date.now());
    const hasHermesSpeed = activeEffects.some(e => e.key === 'HERMES_SPRINT' && e.expiresAt > Date.now());
    const hasShadowVeil = activeEffects.some(e => e.key === 'SHADOW_VEIL' && e.expiresAt > Date.now());

    const render = () => {
      tick++;

      // Canvas dimensions
      const width = canvas.width;
      const height = canvas.height;

      // Clear full canvas with dungeon abyss black
      ctx.fillStyle = '#070a12';
      ctx.fillRect(0, 0, width, height);

      const cellSize = 54; // Base tile size in pixels
      const gridH = grid.length;
      const gridW = grid[0]?.length || 0;

      // Camera centering on player's interpolated position
      const cameraX = width / 2 - player.renderX * cellSize - cellSize / 2;
      const cameraY = height / 2 - player.renderY * cellSize - cellSize / 2;

      ctx.save();
      ctx.translate(cameraX, cameraY);

      // 1. Draw Floor Tiles
      for (let y = 0; y < gridH; y++) {
        for (let x = 0; x < gridW; x++) {
          const cell = grid[y][x];
          const px = x * cellSize;
          const py = y * cellSize;

          // Dungeon stone floor pattern
          ctx.fillStyle = (x + y) % 2 === 0 ? '#101726' : '#0e1522';
          ctx.fillRect(px, py, cellSize, cellSize);

          // Subtle stone paver mortar seams
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
          ctx.lineWidth = 1;
          ctx.strokeRect(px, py, cellSize, cellSize);

          // Occasional magical runic floor carvings
          if ((x * 7 + y * 13) % 11 === 0) {
            ctx.save();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(px + cellSize / 2, py + cellSize / 2, 8, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Start Altar
          if (cell.isStart) {
            ctx.fillStyle = 'rgba(52, 211, 153, 0.18)';
            ctx.fillRect(px + 4, py + 4, cellSize - 8, cellSize - 8);
            ctx.strokeStyle = '#34d399';
            ctx.lineWidth = 2;
            ctx.strokeRect(px + 6, py + 6, cellSize - 12, cellSize - 12);
          }

          // Exit Portal
          if (cell.isExit) {
            const rot = tick * 0.04;
            const cx = px + cellSize / 2;
            const cy = py + cellSize / 2;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rot);

            // Swirling portal aura
            const portalGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, cellSize * 0.45);
            portalGrad.addColorStop(0, '#ffffff');
            portalGrad.addColorStop(0.3, '#38bdf8');
            portalGrad.addColorStop(0.7, '#6366f1');
            portalGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');

            ctx.fillStyle = portalGrad;
            ctx.beginPath();
            ctx.arc(0, 0, cellSize * 0.45, 0, Math.PI * 2);
            ctx.fill();

            // Runes on portal ring
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, cellSize * 0.38, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }

          // Runic Locked Gate
          if (cell.hasGate && !cell.hasGate.unlocked) {
            ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
            ctx.fillRect(px + 2, py + 2, cellSize - 4, cellSize - 4);
            // Draw heavy iron portcullis bars
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 3;
            for (let b = 1; b <= 3; b++) {
              ctx.beginPath();
              ctx.moveTo(px + (cellSize / 4) * b, py + 4);
              ctx.lineTo(px + (cellSize / 4) * b, py + cellSize - 4);
              ctx.stroke();
            }
          }

          // Key
          if (cell.hasKey) {
            const bob = Math.sin(tick * 0.08) * 3;
            const kx = px + cellSize / 2;
            const ky = py + cellSize / 2 + bob;

            ctx.save();
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 10;
            ctx.fillStyle = '#fbbf24';
            ctx.beginPath();
            ctx.arc(kx, ky - 4, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(kx - 2, ky - 4, 4, 12);
            ctx.fillRect(kx + 2, ky + 2, 4, 3);
            ctx.fillRect(kx + 2, ky + 6, 3, 3);
            ctx.restore();
          }

          // Traps (revealed if near or triggered)
          if (cell.hasTrap) {
            const distToPlayer = Math.hypot(cell.x - player.x, cell.y - player.y);
            if (distToPlayer <= 2 || cell.trapTriggered || hasPrometheusSight) {
              if (cell.hasTrap === 'spikes') {
                ctx.fillStyle = '#334155';
                for (let sx = 0; sx < 3; sx++) {
                  for (let sy = 0; sy < 3; sy++) {
                    ctx.beginPath();
                    ctx.arc(px + 14 + sx * 13, py + 14 + sy * 13, 3, 0, Math.PI * 2);
                    ctx.fill();
                  }
                }
              } else if (cell.hasTrap === 'teleport') {
                ctx.strokeStyle = '#c084fc';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.arc(px + cellSize / 2, py + cellSize / 2, 12, 0, Math.PI * 2);
                ctx.stroke();
              }
            }
          }

          // Mana Crystal
          if (cell.hasManaCrystal && !cell.manaCollected) {
            const mx = px + cellSize / 2;
            const my = py + cellSize / 2 + Math.sin(tick * 0.06 + x) * 2;
            ctx.save();
            ctx.fillStyle = '#38bdf8';
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 8;
            ctx.beginPath();
            ctx.moveTo(mx, my - 7);
            ctx.lineTo(mx + 5, my);
            ctx.lineTo(mx, my + 7);
            ctx.lineTo(mx - 5, my);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }

          // Rare Magical Artifact Pedestal & Relic
          if (cell.artifactId) {
            const relic = ALL_ARTIFACTS.find(a => a.id === cell.artifactId);
            const ax = px + cellSize / 2;
            const ay = py + cellSize / 2;
            const hover = Math.sin(tick * 0.05 + x * 2) * 4;

            // Stone Pedestal
            ctx.fillStyle = '#1e293b';
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1.5;
            ctx.fillRect(ax - 14, ay + 6, 28, 14);
            ctx.strokeRect(ax - 14, ay + 6, 28, 14);

            // Glowing Floating Relic Orb / Core
            ctx.save();
            const haloColor = relic?.rarity === 'Mythic' ? '#f43f5e' : relic?.rarity === 'Legendary' ? '#f59e0b' : relic?.rarity === 'Epic' ? '#a855f7' : '#38bdf8';
            ctx.shadowColor = haloColor;
            ctx.shadowBlur = 16;
            ctx.fillStyle = haloColor;
            ctx.beginPath();
            ctx.arc(ax, ay - 6 + hover, 8, 0, Math.PI * 2);
            ctx.fill();

            // Inner Brilliant Star
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(ax, ay - 6 + hover, 3.5, 0, Math.PI * 2);
            ctx.fill();

            // Sparkle Particle Rings
            const ringR = 14 + Math.sin(tick * 0.1) * 3;
            ctx.strokeStyle = haloColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(ax, ay - 6 + hover, ringR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      // 2. Draw Walls with 3D Depth
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';

      for (let y = 0; y < gridH; y++) {
        for (let x = 0; x < gridW; x++) {
          const cell = grid[y][x];
          const px = x * cellSize;
          const py = y * cellSize;

          ctx.strokeStyle = '#334155'; // Wall base

          // Top Wall
          if (cell.walls.top) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + cellSize, py);
            ctx.stroke();
          }
          // Right Wall
          if (cell.walls.right) {
            ctx.beginPath();
            ctx.moveTo(px + cellSize, py);
            ctx.lineTo(px + cellSize, py + cellSize);
            ctx.stroke();
          }
          // Bottom Wall
          if (cell.walls.bottom) {
            ctx.beginPath();
            ctx.moveTo(px, py + cellSize);
            ctx.lineTo(px + cellSize, py + cellSize);
            ctx.stroke();
          }
          // Left Wall
          if (cell.walls.left) {
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px, py + cellSize);
            ctx.stroke();
          }
        }
      }

      // 3. Draw Shadow Guardians
      guardians.forEach(g => {
        const gx = (g.x + 0.5) * cellSize;
        const gy = (g.y + 0.5) * cellSize;
        const isHunting = g.alert === 'hunting';

        ctx.save();
        // Phantom Glow
        ctx.shadowColor = isHunting ? '#ef4444' : '#818cf8';
        ctx.shadowBlur = 12;

        // Cloaked Body
        ctx.fillStyle = isHunting ? '#450a0a' : '#1e1b4b';
        ctx.beginPath();
        ctx.arc(gx, gy, 12, 0, Math.PI * 2);
        ctx.fill();

        // Glowing Eyes
        ctx.fillStyle = isHunting ? '#f87171' : '#a5b4fc';
        const eyeOffset = g.direction === 'right' ? 3 : g.direction === 'left' ? -3 : 0;
        ctx.beginPath();
        ctx.arc(gx - 4 + eyeOffset, gy - 2, 2.5, 0, Math.PI * 2);
        ctx.arc(gx + 4 + eyeOffset, gy - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // If Hunting, show exclamation alert
        if (isHunting) {
          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 12px Plus Jakarta Sans, sans-serif';
          ctx.fillText('!', gx - 2, gy - 16);
        }

        ctx.restore();
      });

      // 4. Draw Player
      const plX = (player.renderX + 0.5) * cellSize;
      const plY = (player.renderY + 0.5) * cellSize;

      ctx.save();

      // Hermes Speed Luminescent Trail
      if (hasHermesSpeed) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(plX, plY, 18, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sun Aegis Shield Bubble
      if (hasSunAegis) {
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 18;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(plX, plY, 20 + Math.sin(tick * 0.1) * 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Shadow Veil Invisibility Aura
      if (hasShadowVeil) {
        ctx.globalAlpha = 0.5;
      }

      // Player Body / Robe
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(plX, plY, 11, 0, Math.PI * 2);
      ctx.fill();

      // Golden Arcane Wand / Crystal Staff
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(plX + 8, plY - 4, 4, 0, Math.PI * 2);
      ctx.fill();

      // Facing Direction Gaze
      ctx.fillStyle = '#ffffff';
      let faceX = 0;
      let faceY = 0;
      if (player.direction === 'up') faceY = -3;
      if (player.direction === 'down') faceY = 3;
      if (player.direction === 'left') faceX = -3;
      if (player.direction === 'right') faceX = 3;

      ctx.beginPath();
      ctx.arc(plX + faceX - 2, plY + faceY, 2, 0, Math.PI * 2);
      ctx.arc(plX + faceX + 2, plY + faceY, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      ctx.restore(); // Restore camera translation

      // 5. Fog of War & Torchlight Masking (unless Prometheus Sight is active!)
      if (!hasPrometheusSight) {
        ctx.save();
        // Torch flicker calculation
        const flicker = Math.sin(tick * 0.12) * 4 + Math.cos(tick * 0.23) * 3;
        const torchRadius = cellSize * 3.8 + flicker;
        const screenCenterX = width / 2;
        const screenCenterY = height / 2;

        const radialGrad = ctx.createRadialGradient(
          screenCenterX,
          screenCenterY,
          torchRadius * 0.4,
          screenCenterX,
          screenCenterY,
          torchRadius
        );
        radialGrad.addColorStop(0, 'rgba(7, 10, 18, 0)');
        radialGrad.addColorStop(0.7, 'rgba(7, 10, 18, 0.4)');
        radialGrad.addColorStop(1, 'rgba(7, 10, 18, 0.98)');

        ctx.fillStyle = radialGrad;
        ctx.fillRect(0, 0, width, height);

        // Surrounding perimeter mask
        ctx.fillStyle = '#070a12';
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.arc(screenCenterX, screenCenterY, torchRadius, 0, Math.PI * 2, true);
        ctx.fill();

        ctx.restore();
      } else {
        // Prometheus All-Seeing Starlight Aura Overlay
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.05)';
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // 6. Mini-map in top-right corner
      const mapPadding = 16;
      const mapSize = 110;
      const mapCellW = mapSize / gridW;
      const mapCellH = mapSize / gridH;
      const mapX = width - mapSize - mapPadding;
      const mapY = mapPadding;

      ctx.save();
      // Mini-map background panel
      ctx.fillStyle = 'rgba(11, 17, 30, 0.85)';
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(mapX - 4, mapY - 4, mapSize + 8, mapSize + 8, 8);
      ctx.fill();
      ctx.stroke();

      for (let my = 0; my < gridH; my++) {
        for (let mx = 0; mx < gridW; mx++) {
          const c = grid[my][mx];
          const cx = mapX + mx * mapCellW;
          const cy = mapY + my * mapCellH;

          if (c.explored || hasPrometheusSight) {
            ctx.fillStyle = c.isExit ? '#38bdf8' : c.artifactId ? '#f59e0b' : '#334155';
            ctx.fillRect(cx, cy, mapCellW, mapCellH);
          }
        }
      }

      // Player dot on mini-map
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(mapX + (player.x + 0.5) * mapCellW, mapY + (player.y + 0.5) * mapCellH, 3, 0, Math.PI * 2);
      ctx.fill();

      // Exit beacon on mini-map
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(mapX + (exitX + 0.5) * mapCellW, mapY + (exitY + 0.5) * mapCellH, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [grid, player, guardians, activeEffects, exitX, exitY, floorThemeColor]);

  // Adjust canvas resolution dynamically based on parent container size
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const parent = canvas.parentElement;
      if (!parent) return;

      const rect = parent.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#070a12]">
      <canvas
        ref={canvasRef}
        className="w-full h-full block cursor-crosshair touch-none"
      />
    </div>
  );
};
