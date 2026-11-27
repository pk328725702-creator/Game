import { Cell, FloorInfo, Guardian } from '../types/game';
import { ALL_ARTIFACTS } from '../data/artifacts';

interface GeneratedMaze {
  grid: Cell[][];
  startX: number;
  startY: number;
  exitX: number;
  exitY: number;
  guardians: Guardian[];
  artifactIdsInFloor: string[];
}

export function generateMaze(floorConfig: FloorInfo, existingDiscoveredArtifactIds: string[]): GeneratedMaze {
  const { width, height, artifactsAvailable, guardiansCount, trapsCount } = floorConfig;

  // 1. Initialize grid with all walls intact
  const grid: Cell[][] = [];
  for (let y = 0; y < height; y++) {
    const row: Cell[] = [];
    for (let x = 0; x < width; x++) {
      row.push({
        x,
        y,
        walls: { top: true, right: true, bottom: true, left: true },
        visited: false,
        explored: false,
      });
    }
    grid.push(row);
  }

  // 2. Recursive Backtracker (DFS) to carve the primary maze
  const stack: { x: number; y: number }[] = [];
  const startX = 0;
  const startY = 0;

  grid[startY][startX].visited = true;
  stack.push({ x: startX, y: startY });

  const getUnvisitedNeighbors = (x: number, y: number) => {
    const neighbors: { x: number; y: number; dir: 'top' | 'right' | 'bottom' | 'left' }[] = [];
    if (y > 0 && !grid[y - 1][x].visited) neighbors.push({ x, y: y - 1, dir: 'top' });
    if (x < width - 1 && !grid[y][x + 1].visited) neighbors.push({ x: x + 1, y, dir: 'right' });
    if (y < height - 1 && !grid[y + 1][x].visited) neighbors.push({ x, y: y + 1, dir: 'bottom' });
    if (x > 0 && !grid[y][x - 1].visited) neighbors.push({ x: x - 1, y, dir: 'left' });
    return neighbors;
  };

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const neighbors = getUnvisitedNeighbors(current.x, current.y);

    if (neighbors.length > 0) {
      const next = neighbors[Math.floor(Math.random() * neighbors.length)];
      // Remove wall between current and next
      if (next.dir === 'top') {
        grid[current.y][current.x].walls.top = false;
        grid[next.y][next.x].walls.bottom = false;
      } else if (next.dir === 'right') {
        grid[current.y][current.x].walls.right = false;
        grid[next.y][next.x].walls.left = false;
      } else if (next.dir === 'bottom') {
        grid[current.y][current.x].walls.bottom = false;
        grid[next.y][next.x].walls.top = false;
      } else if (next.dir === 'left') {
        grid[current.y][current.x].walls.left = false;
        grid[next.y][next.x].walls.right = false;
      }

      grid[next.y][next.x].visited = true;
      stack.push({ x: next.x, y: next.y });
    } else {
      stack.pop();
    }
  }

  // 3. Braiding: randomly open 8% of internal walls to create loops & alternative escape routes
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      if (Math.random() < 0.08) {
        if (grid[y][x].walls.right) {
          grid[y][x].walls.right = false;
          grid[y][x + 1].walls.left = false;
        } else if (grid[y][x].walls.bottom) {
          grid[y][x].walls.bottom = false;
          grid[y + 1][x].walls.top = false;
        }
      }
    }
  }

  // 4. BFS to calculate path distances from start
  const dist: number[][] = Array.from({ length: height }, () => Array(width).fill(-1));
  const queue: { x: number; y: number }[] = [{ x: startX, y: startY }];
  dist[startY][startX] = 0;

  let maxDist = 0;
  let exitX = width - 1;
  let exitY = height - 1;

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const curDist = dist[cur.y][cur.x];

    if (curDist > maxDist) {
      maxDist = curDist;
      exitX = cur.x;
      exitY = cur.y;
    }

    const cell = grid[cur.y][cur.x];
    if (!cell.walls.top && cur.y > 0 && dist[cur.y - 1][cur.x] === -1) {
      dist[cur.y - 1][cur.x] = curDist + 1;
      queue.push({ x: cur.x, y: cur.y - 1 });
    }
    if (!cell.walls.right && cur.x < width - 1 && dist[cur.y][cur.x + 1] === -1) {
      dist[cur.y][cur.x + 1] = curDist + 1;
      queue.push({ x: cur.x + 1, y: cur.y });
    }
    if (!cell.walls.bottom && cur.y < height - 1 && dist[cur.y + 1][cur.x] === -1) {
      dist[cur.y + 1][cur.x] = curDist + 1;
      queue.push({ x: cur.x, y: cur.y + 1 });
    }
    if (!cell.walls.left && cur.x > 0 && dist[cur.y][cur.x - 1] === -1) {
      dist[cur.y][cur.x - 1] = curDist + 1;
      queue.push({ x: cur.x - 1, y: cur.y });
    }
  }

  grid[startY][startX].isStart = true;
  grid[exitY][exitX].isExit = true;

  // 5. Identify dead ends (cells with 3 walls) for placement of keys and artifacts
  const deadEnds: { x: number; y: number }[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if ((x === startX && y === startY) || (x === exitX && y === exitY)) continue;
      const c = grid[y][x];
      const wallCount = (c.walls.top ? 1 : 0) + (c.walls.right ? 1 : 0) + (c.walls.bottom ? 1 : 0) + (c.walls.left ? 1 : 0);
      if (wallCount >= 3) {
        deadEnds.push({ x, y });
      }
    }
  }

  // Shuffle deadEnds
  for (let i = deadEnds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deadEnds[i], deadEnds[j]] = [deadEnds[j], deadEnds[i]];
  }

  // Place Runic Gate before exit (if maze is large enough)
  let needKey = false;
  if (floorConfig.number >= 2 && deadEnds.length >= 2) {
    // Lock the exit or approach to exit
    grid[exitY][exitX].hasGate = { requiredKeys: 1, unlocked: false };
    needKey = true;
    const keySpot = deadEnds.pop()!;
    grid[keySpot.y][keySpot.x].hasKey = true;
  }

  // 6. Place Artifacts
  // Prefer artifacts not yet discovered by the player
  const undiscovered = ALL_ARTIFACTS.filter(a => !existingDiscoveredArtifactIds.includes(a.id));
  const availableArtifacts = undiscovered.length > 0 ? undiscovered : ALL_ARTIFACTS;
  
  // Pick distinct artifacts
  const shuffledArtifacts = [...availableArtifacts].sort(() => Math.random() - 0.5);
  const selectedArtifacts = shuffledArtifacts.slice(0, artifactsAvailable);
  const artifactIdsInFloor: string[] = [];

  for (let i = 0; i < selectedArtifacts.length; i++) {
    const artifact = selectedArtifacts[i];
    let spot: { x: number; y: number };
    if (deadEnds.length > 0) {
      spot = deadEnds.pop()!;
    } else {
      // Find any unoccupied spot away from start
      do {
        spot = {
          x: Math.floor(Math.random() * width),
          y: Math.floor(Math.random() * height),
        };
      } while (
        (spot.x === startX && spot.y === startY) ||
        (spot.x === exitX && spot.y === exitY) ||
        grid[spot.y][spot.x].artifactId ||
        grid[spot.y][spot.x].hasKey
      );
    }
    grid[spot.y][spot.x].artifactId = artifact.id;
    artifactIdsInFloor.push(artifact.id);
  }

  // 7. Place Mana Crystals
  const manaCount = Math.floor(width * height * 0.04);
  for (let i = 0; i < manaCount; i++) {
    const rx = Math.floor(Math.random() * width);
    const ry = Math.floor(Math.random() * height);
    if (!grid[ry][rx].isStart && !grid[ry][rx].isExit && !grid[ry][rx].artifactId && !grid[ry][rx].hasKey) {
      grid[ry][rx].hasManaCrystal = true;
    }
  }

  // 8. Place Traps
  for (let i = 0; i < trapsCount; i++) {
    const rx = Math.floor(Math.random() * width);
    const ry = Math.floor(Math.random() * height);
    if (
      !grid[ry][rx].isStart &&
      !grid[ry][rx].isExit &&
      !grid[ry][rx].artifactId &&
      !grid[ry][rx].hasKey &&
      !grid[ry][rx].hasTrap
    ) {
      grid[ry][rx].hasTrap = Math.random() < 0.65 ? 'spikes' : 'teleport';
    }
  }

  // 9. Generate Guardians
  const guardians: Guardian[] = [];
  for (let g = 0; g < guardiansCount; g++) {
    // Place guardian at least distance 6 from start
    let gx = Math.floor(Math.random() * width);
    let gy = Math.floor(Math.random() * height);
    while (dist[gy][gx] < 6 || (gx === exitX && gy === exitY)) {
      gx = Math.floor(Math.random() * width);
      gy = Math.floor(Math.random() * height);
    }

    // Build a patrol route along open corridors around this point
    const patrol: { x: number; y: number }[] = [{ x: gx, y: gy }];
    let cx = gx;
    let cy = gy;
    for (let step = 0; step < 6; step++) {
      const openDirs: { x: number; y: number }[] = [];
      const c = grid[cy][cx];
      if (!c.walls.top && cy > 0) openDirs.push({ x: cx, y: cy - 1 });
      if (!c.walls.right && cx < width - 1) openDirs.push({ x: cx + 1, y: cy });
      if (!c.walls.bottom && cy < height - 1) openDirs.push({ x: cx, y: cy + 1 });
      if (!c.walls.left && cx > 0) openDirs.push({ x: cx - 1, y: cy });

      if (openDirs.length > 0) {
        const chosen = openDirs[Math.floor(Math.random() * openDirs.length)];
        patrol.push(chosen);
        cx = chosen.x;
        cy = chosen.y;
      }
    }

    guardians.push({
      id: `guardian_${g + 1}`,
      name: `Shadow Sentinel ${g + 1}`,
      x: gx,
      y: gy,
      targetX: gx,
      targetY: gy,
      direction: 'down',
      patrolRoute: patrol,
      currentRouteIndex: 0,
      sightRadius: 3,
      alert: 'idle',
    });
  }

  return {
    grid,
    startX,
    startY,
    exitX,
    exitY,
    guardians,
    artifactIdsInFloor,
  };
}
