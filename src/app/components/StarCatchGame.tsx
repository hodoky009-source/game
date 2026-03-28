import { useEffect, useRef, useState } from 'react';
import { Star, Trophy, RotateCcw } from 'lucide-react';

interface FallingItem {
  id: number;
  x: number;
  y: number;
  speed: number;
}

export function StarCatchGame() {
  const [score, setScore] = useState(0);
  const [basketPosition, setBasketPosition] = useState(50);
  const [fallingItems, setFallingItems] = useState<FallingItem[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [missed, setMissed] = useState(0);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();
  const itemIdRef = useRef(0);

  const maxMissed = 5;
  const basketWidth = 80;

  // Reset game
  const resetGame = () => {
    setScore(0);
    setMissed(0);
    setFallingItems([]);
    setGameOver(false);
    setBasketPosition(50);
  };

  // Handle mouse movement
  useEffect(() => {
    if (gameOver) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (gameAreaRef.current) {
        const rect = gameAreaRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        setBasketPosition(Math.max(0, Math.min(100 - (basketWidth / rect.width * 100), x)));
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (gameAreaRef.current && e.touches[0]) {
        const rect = gameAreaRef.current.getBoundingClientRect();
        const x = ((e.touches[0].clientX - rect.left) / rect.width) * 100;
        setBasketPosition(Math.max(0, Math.min(100 - (basketWidth / rect.width * 100), x)));
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [gameOver]);

  // Spawn falling items
  useEffect(() => {
    if (gameOver) return;

    const spawnInterval = setInterval(() => {
      const newItem: FallingItem = {
        id: itemIdRef.current++,
        x: Math.random() * 90,
        y: 0,
        speed: 1 + Math.random() * 2,
      };
      setFallingItems(prev => [...prev, newItem]);
    }, 1000);

    return () => clearInterval(spawnInterval);
  }, [gameOver]);

  // Game loop
  useEffect(() => {
    if (gameOver) return;

    const gameLoop = () => {
      setFallingItems(prev => {
        const updated = prev.map(item => ({
          ...item,
          y: item.y + item.speed,
        }));

        // Check for catches and misses
        const remaining = updated.filter(item => {
          if (item.y > 100) {
            // Item fell off screen - missed
            setMissed(m => {
              const newMissed = m + 1;
              if (newMissed >= maxMissed) {
                setGameOver(true);
              }
              return newMissed;
            });
            return false;
          }

          // Check if caught by basket
          if (item.y > 85 && item.y < 95) {
            const basketLeft = basketPosition;
            const basketRight = basketPosition + (basketWidth / (gameAreaRef.current?.offsetWidth || 400) * 100);
            
            if (item.x >= basketLeft - 5 && item.x <= basketRight) {
              setScore(s => s + 1);
              return false;
            }
          }

          return true;
        });

        return remaining;
      });

      animationRef.current = requestAnimationFrame(gameLoop);
    };

    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gameOver, basketPosition]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-indigo-900 via-purple-900 to-pink-900 p-4">
      <div className="mb-6 text-center">
        <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-2">
          <Star className="text-yellow-400 fill-yellow-400" />
          Tangkap Bintang
        </h1>
        <p className="text-white/80">Gerakkan mouse untuk menangkap bintang yang jatuh!</p>
      </div>

      {/* Score board */}
      <div className="flex gap-6 mb-4">
        <div className="bg-white/10 backdrop-blur-sm px-6 py-3 rounded-lg">
          <div className="text-white/70 text-sm">Skor</div>
          <div className="text-white text-2xl font-bold">{score}</div>
        </div>
        <div className="bg-white/10 backdrop-blur-sm px-6 py-3 rounded-lg">
          <div className="text-white/70 text-sm">Terlewat</div>
          <div className="text-white text-2xl font-bold">{missed}/{maxMissed}</div>
        </div>
      </div>

      {/* Game area */}
      <div 
        ref={gameAreaRef}
        className="relative w-full max-w-md h-[500px] bg-gradient-to-b from-indigo-950/50 to-purple-950/50 rounded-xl border-4 border-white/20 overflow-hidden"
      >
        {/* Falling items */}
        {fallingItems.map(item => (
          <div
            key={item.id}
            className="absolute transition-none"
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
            }}
          >
            <Star className="w-8 h-8 text-yellow-400 fill-yellow-400 animate-pulse" />
          </div>
        ))}

        {/* Basket */}
        <div
          className="absolute bottom-4 transition-none"
          style={{
            left: `${basketPosition}%`,
            width: `${basketWidth}px`,
          }}
        >
          <div className="bg-gradient-to-b from-amber-600 to-amber-800 h-12 rounded-t-full border-4 border-amber-900 flex items-end justify-center">
            <div className="w-full h-3 bg-amber-900 rounded-t-lg"></div>
          </div>
        </div>

        {/* Game over overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
            <Trophy className="w-16 h-16 text-yellow-400" />
            <h2 className="text-white text-3xl font-bold">Game Over!</h2>
            <p className="text-white text-xl">Skor Akhir: {score}</p>
            <button
              onClick={resetGame}
              className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
              Main Lagi
            </button>
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-6 text-center text-white/70 max-w-md">
        <p className="text-sm">
          💡 Tip: Gerakkan mouse Anda untuk mengontrol keranjang dan tangkap sebanyak mungkin bintang. 
          Jangan sampai melewatkan {maxMissed} bintang!
        </p>
      </div>
    </div>
  );
}
