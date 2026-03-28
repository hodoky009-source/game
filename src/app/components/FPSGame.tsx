import { useEffect, useRef, useState } from 'react';
import { Crosshair, RotateCcw, Trophy, Play } from 'lucide-react';

interface Player {
  x: number;
  y: number;
  angle: number;
  health: number;
}

interface Enemy {
  x: number;
  y: number;
  health: number;
  active: boolean;
}

export function FPSGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const playerRef = useRef<Player>({
    x: 1.5,
    y: 1.5,
    angle: 0,
    health: 100,
  });
  const enemiesRef = useRef<Enemy[]>([
    { x: 5.5, y: 5.5, health: 100, active: true },
    { x: 8.5, y: 2.5, health: 100, active: true },
    { x: 2.5, y: 8.5, health: 100, active: true },
  ]);
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const mouseRef = useRef({ x: 0, y: 0 });

  // Map (1 = wall, 0 = empty)
  const map = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 0, 0, 1, 0, 0, 0, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  ];

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setGameWon(false);
  };

  const resetGame = () => {
    playerRef.current = { x: 1.5, y: 1.5, angle: 0, health: 100 };
    enemiesRef.current = [
      { x: 5.5, y: 5.5, health: 100, active: true },
      { x: 8.5, y: 2.5, health: 100, active: true },
      { x: 2.5, y: 8.5, health: 100, active: true },
    ];
    setScore(0);
    setGameOver(false);
    setGameWon(false);
    setGameStarted(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!gameStarted) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    let animationId: number;

    const castRay = (angle: number) => {
      const player = playerRef.current;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);

      for (let t = 0; t < 20; t += 0.01) {
        const x = player.x + t * cos;
        const y = player.y + t * sin;
        const mapX = Math.floor(x);
        const mapY = Math.floor(y);

        if (mapX < 0 || mapX >= 10 || mapY < 0 || mapY >= 10 || map[mapY][mapX] === 1) {
          return { distance: t, hitWall: true, x, y };
        }
      }
      return { distance: 20, hitWall: false, x: 0, y: 0 };
    };

    const checkEnemyHit = (angle: number) => {
      const player = playerRef.current;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);

      for (let t = 0; t < 15; t += 0.1) {
        const x = player.x + t * cos;
        const y = player.y + t * sin;

        for (let i = 0; i < enemiesRef.current.length; i++) {
          const enemy = enemiesRef.current[i];
          if (!enemy.active) continue;

          const dx = x - enemy.x;
          const dy = y - enemy.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 0.3) {
            return i;
          }
        }
      }
      return -1;
    };

    const handleShoot = () => {
      const enemyIndex = checkEnemyHit(playerRef.current.angle);
      if (enemyIndex !== -1) {
        enemiesRef.current[enemyIndex].health -= 34;
        if (enemiesRef.current[enemyIndex].health <= 0) {
          enemiesRef.current[enemyIndex].active = false;
          setScore(s => s + 100);
          
          // Check if all enemies defeated
          if (enemiesRef.current.every(e => !e.active)) {
            setGameWon(true);
          }
        }
      }
    };

    const handleClick = () => {
      if (gameOver || gameWon) return;
      handleShoot();
    };

    canvas.addEventListener('click', handleClick);

    const render = () => {
      if (gameOver || gameWon) return;

      const player = playerRef.current;

      // Handle movement
      const moveSpeed = 0.05;
      const rotSpeed = 0.05;

      if (keysRef.current['w'] || keysRef.current['arrowup']) {
        const newX = player.x + Math.cos(player.angle) * moveSpeed;
        const newY = player.y + Math.sin(player.angle) * moveSpeed;
        if (map[Math.floor(newY)][Math.floor(newX)] === 0) {
          player.x = newX;
          player.y = newY;
        }
      }
      if (keysRef.current['s'] || keysRef.current['arrowdown']) {
        const newX = player.x - Math.cos(player.angle) * moveSpeed;
        const newY = player.y - Math.sin(player.angle) * moveSpeed;
        if (map[Math.floor(newY)][Math.floor(newX)] === 0) {
          player.x = newX;
          player.y = newY;
        }
      }
      if (keysRef.current['a'] || keysRef.current['arrowleft']) {
        player.angle -= rotSpeed;
      }
      if (keysRef.current['d'] || keysRef.current['arrowright']) {
        player.angle += rotSpeed;
      }

      // Enemy AI - simple chase
      enemiesRef.current.forEach(enemy => {
        if (!enemy.active) return;

        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 5) {
          const moveX = (dx / dist) * 0.02;
          const moveY = (dy / dist) * 0.02;
          const newX = enemy.x + moveX;
          const newY = enemy.y + moveY;

          if (map[Math.floor(newY)][Math.floor(newX)] === 0) {
            enemy.x = newX;
            enemy.y = newY;
          }

          // Enemy attacks if close
          if (dist < 0.5) {
            player.health -= 0.5;
            if (player.health <= 0) {
              setGameOver(true);
            }
          }
        }
      });

      // Clear canvas
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, width, height / 2);
      ctx.fillStyle = '#374151';
      ctx.fillRect(0, height / 2, width, height / 2);

      // Render 3D view
      const fov = Math.PI / 3;
      const numRays = width;

      for (let i = 0; i < numRays; i++) {
        const rayAngle = player.angle - fov / 2 + (fov * i) / numRays;
        const ray = castRay(rayAngle);

        // Fix fisheye
        const correctedDist = ray.distance * Math.cos(rayAngle - player.angle);
        const wallHeight = (height / correctedDist) * 0.5;

        // Draw wall
        ctx.fillStyle = ray.hitWall ? `rgb(${100 - correctedDist * 10}, ${100 - correctedDist * 10}, ${150 - correctedDist * 10})` : '#1f2937';
        ctx.fillRect(i, height / 2 - wallHeight / 2, 1, wallHeight);
      }

      // Render enemies
      enemiesRef.current.forEach(enemy => {
        if (!enemy.active) return;

        const dx = enemy.x - player.x;
        const dy = enemy.y - player.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) - player.angle;

        // Normalize angle
        let normalizedAngle = angle;
        while (normalizedAngle > Math.PI) normalizedAngle -= 2 * Math.PI;
        while (normalizedAngle < -Math.PI) normalizedAngle += 2 * Math.PI;

        if (Math.abs(normalizedAngle) < fov / 2 + 0.2) {
          const screenX = (normalizedAngle / fov + 0.5) * width;
          const enemyHeight = (height / dist) * 0.4;
          const enemyWidth = enemyHeight * 0.8;

          // Draw enemy as red rectangle
          ctx.fillStyle = `rgba(239, 68, 68, ${1 - dist / 15})`;
          ctx.fillRect(
            screenX - enemyWidth / 2,
            height / 2 - enemyHeight / 2,
            enemyWidth,
            enemyHeight
          );
        }
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      canvas.removeEventListener('click', handleClick);
    };
  }, [map, gameOver, gameWon, gameStarted]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 p-4">
      <div className="mb-4 text-center">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center justify-center gap-2">
          <Crosshair className="text-red-500" />
          FPS Arena
        </h1>
        <p className="text-white/70 text-sm">Kalahkan semua musuh!</p>
      </div>

      {/* HUD */}
      <div className="flex gap-4 mb-4">
        <div className="bg-red-900/50 backdrop-blur-sm px-4 py-2 rounded-lg border border-red-500/30">
          <div className="text-red-200 text-xs">Health</div>
          <div className="text-white font-bold">{Math.max(0, Math.round(playerRef.current.health))}%</div>
        </div>
        <div className="bg-blue-900/50 backdrop-blur-sm px-4 py-2 rounded-lg border border-blue-500/30">
          <div className="text-blue-200 text-xs">Score</div>
          <div className="text-white font-bold">{score}</div>
        </div>
        <div className="bg-purple-900/50 backdrop-blur-sm px-4 py-2 rounded-lg border border-purple-500/30">
          <div className="text-purple-200 text-xs">Enemies</div>
          <div className="text-white font-bold">{enemiesRef.current.filter(e => e.active).length}</div>
        </div>
      </div>

      {/* Game Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={800}
          height={600}
          className="border-4 border-slate-700 rounded-lg cursor-crosshair"
        />
        
        {/* Start Menu Overlay */}
        {!gameStarted && (
          <div className="absolute inset-0 bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center gap-6 rounded-lg">
            <Crosshair className="w-20 h-20 text-red-500 animate-pulse" />
            <h2 className="text-white text-5xl font-bold">FPS Arena</h2>
            <p className="text-white/70 text-lg">Kalahkan semua musuh untuk menang!</p>
            <button
              onClick={startGame}
              className="flex items-center gap-3 bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-lg font-bold text-xl transition-colors shadow-lg"
            >
              <Play className="w-6 h-6" />
              Mulai Permainan
            </button>
          </div>
        )}

        {/* Crosshair */}
        {gameStarted && !gameOver && !gameWon && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
            <Crosshair className="w-8 h-8 text-red-500 opacity-50" />
          </div>
        )}

        {/* Game Over Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 rounded-lg">
            <h2 className="text-red-500 text-4xl font-bold">GAME OVER</h2>
            <p className="text-white text-xl">Score: {score}</p>
            <button
              onClick={resetGame}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
              Main Lagi
            </button>
          </div>
        )}

        {/* Victory Overlay */}
        {gameWon && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 rounded-lg">
            <Trophy className="w-16 h-16 text-yellow-400" />
            <h2 className="text-yellow-400 text-4xl font-bold">MENANG!</h2>
            <p className="text-white text-xl">Score: {score}</p>
            <button
              onClick={resetGame}
              className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
              Main Lagi
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-4 bg-slate-800/50 backdrop-blur-sm p-4 rounded-lg border border-slate-700 max-w-2xl">
        <h3 className="text-white font-semibold mb-2">Kontrol:</h3>
        <div className="grid grid-cols-2 gap-2 text-sm text-white/70">
          <div>• W/↑ - Maju</div>
          <div>• S/↓ - Mundur</div>
          <div>• A/← - Putar Kiri</div>
          <div>• D/→ - Putar Kanan</div>
          <div className="col-span-2">• Klik Mouse - Tembak</div>
        </div>
      </div>
    </div>
  );
}