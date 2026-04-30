import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gamepad2, Trophy, RotateCcw, ChevronDown } from 'lucide-react';
import { Point, Direction } from '../types';
import { soundEffects } from '../services/soundEffectService';

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Direction = 'UP';
const INITIAL_SPEED = 150;

export function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    const saved = localStorage.getItem('snake-high-score');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  
  const gameLoopRef = useRef<number | null>(null);
  const directionRef = useRef<Direction>(INITIAL_DIRECTION);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Check if food spawned on snake
      const onSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    setGameStarted(true);
  };

  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused || !gameStarted) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (directionRef.current) {
        case 'UP': newHead.y -= 1; break;
        case 'DOWN': newHead.y += 1; break;
        case 'LEFT': newHead.x -= 1; break;
        case 'RIGHT': newHead.x += 1; break;
      }

      // Wall collision
      if (
        newHead.x < 0 || 
        newHead.x >= GRID_SIZE || 
        newHead.y < 0 || 
        newHead.y >= GRID_SIZE
      ) {
        handleGameOver();
        return prevSnake;
      }

      // Self collision
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        handleGameOver();
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Food collision
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
        soundEffects.playEatSound();
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [food, isGameOver, isPaused, gameStarted, generateFood]);

  const handleGameOver = () => {
    setIsGameOver(true);
    setGameStarted(false);
    soundEffects.playGameOverSound();
  };

  useEffect(() => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('snake-high-score', score.toString());
    }
  }, [score, highScore]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (directionRef.current !== 'DOWN') setDirection('UP');
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (directionRef.current !== 'UP') setDirection('DOWN');
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (directionRef.current !== 'RIGHT') setDirection('LEFT');
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (directionRef.current !== 'LEFT') setDirection('RIGHT');
          break;
        case ' ': // Space to pause
          if (gameStarted) {
            setIsPaused(p => {
              const newState = !p;
              soundEffects.playPauseSound(newState);
              return newState;
            });
          }
          else if (!isGameOver) setGameStarted(true);
          else resetGame();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, isGameOver]);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    const speed = Math.max(50, INITIAL_SPEED - Math.floor(score / 50) * 10);
    const interval = setInterval(moveSnake, speed);
    return () => clearInterval(interval);
  }, [moveSnake, score]);

  return (
    <div className="flex flex-col items-center gap-6 p-4 w-full">
      <div className="flex items-center justify-between w-full max-w-md bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/50 backdrop-blur-sm relative overflow-hidden group">
        <div className="flex items-center gap-3 z-10">
          <div className="p-2 bg-neon-emerald/5 rounded-lg border border-neon-emerald/20">
            <Gamepad2 className="text-neon-emerald" size={24} />
          </div>
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Current Score</p>
            <p className="text-2xl font-mono text-neon-emerald text-neon-emerald">{score.toString().padStart(5, '0')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-right z-10">
          <div className="text-right">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Best Record</p>
            <p className="text-2xl font-mono text-neon-cyan text-neon-cyan">{highScore.toString().padStart(5, '0')}</p>
          </div>
          <div className="p-2 bg-neon-cyan/5 rounded-lg border border-neon-cyan/20">
            <Trophy className="text-neon-cyan" size={24} />
          </div>
        </div>
      </div>

      <div 
        className={`relative bg-zinc-950/80 border border-zinc-800 rounded-lg shadow-2xl overflow-hidden ${isGameOver ? 'screen-shake' : ''}`}
        style={{ 
          width: 'min(80vw, 420px)', 
          height: 'min(80vw, 420px)',
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`
        }}
      >
        {/* Snake */}
        {snake.map((segment, i) => {
          const isHead = i === 0;
          // Calculate opacity based on position in snake for a trailing effect
          const tailFade = Math.max(0.4, 1 - (i / 20));
          
          return (
            <motion.div
              key={`${i}-${segment.x}-${segment.y}`}
              initial={false}
              animate={{ 
                backgroundColor: isHead ? '#10b981' : '#064e3b',
                boxShadow: isHead ? '0 0 15px rgba(16, 185, 129, 0.8)' : 'none',
                opacity: isGameOver ? 0.2 : tailFade,
                scale: isHead ? 1.05 : [0.95, 1, 0.95]
              }}
              transition={isHead ? { duration: 0.1 } : {
                scale: { 
                  duration: 2, 
                  repeat: Infinity, 
                  delay: i * 0.1,
                  ease: "easeInOut"
                }
              }}
              className="rounded-[2px]"
              style={{
                gridColumnStart: segment.x + 1,
                gridRowStart: segment.y + 1,
                zIndex: snake.length - i
              }}
            />
          );
        })}

        {/* Food */}
        {gameStarted && !isGameOver && (
          <motion.div
            animate={{ 
              scale: [0.8, 1.1, 0.8],
              opacity: [0.7, 1, 0.7],
              boxShadow: ['0 0 5px #f43f5e', '0 0 15px #f43f5e', '0 0 5px #f43f5e']
            }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="bg-rose-500 rounded-full m-[15%]"
            style={{
              gridColumnStart: food.x + 1,
              gridRowStart: food.y + 1,
            }}
          />
        )}

        {/* Overlays */}
        <AnimatePresence>
          {!gameStarted && !isGameOver && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 bg-black/80 flex flex-col items-center justify-center p-8 text-center backdrop-blur-sm"
            >
              <Gamepad2 size={48} className="text-neon-emerald mb-4 animate-pulse" />
              <h2 className="text-2xl font-bold text-white mb-2 text-neon-emerald">NEON SNAKE</h2>
              
              <div className="flex flex-col gap-4 mb-8">
                <p className="text-zinc-400 text-[10px] uppercase tracking-widest font-mono">Manual Of Operations</p>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-[10px] font-mono text-zinc-500 uppercase">
                  <div className="flex justify-between gap-4 border-b border-zinc-800 pb-1"><span>Move</span> <span className="text-zinc-300">WASD / ARROWs</span></div>
                  <div className="flex justify-between gap-4 border-b border-zinc-800 pb-1"><span>Pause</span> <span className="text-zinc-300">SPACE</span></div>
                  <div className="flex justify-between gap-4 border-b border-zinc-800 pb-1"><span>Boost</span> <span className="text-zinc-300">AUTO-SYS</span></div>
                  <div className="flex justify-between gap-4 border-b border-zinc-800 pb-1"><span>Start</span> <span className="text-zinc-300">CLICK/SPACE</span></div>
                </div>
              </div>

              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={resetGame}
                className="px-10 py-3 bg-neon-emerald text-zinc-950 font-bold uppercase tracking-[0.2em] rounded-full hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)]"
              >
                Engage Matrix
              </motion.button>
            </motion.div>
          )}

          {isPaused && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 bg-black/60 flex flex-col items-center justify-center backdrop-blur-[2px]"
            >
              <h2 className="text-4xl font-black text-white italic tracking-tighter text-neon-emerald">PAUSED</h2>
              <p className="text-zinc-400 mt-2 font-mono text-xs uppercase">Press SPACE to continue</p>
            </motion.div>
          )}

          {isGameOver && (
            <motion.div 
              initial={{ opacity: 0, backgroundColor: 'rgba(255, 0, 0, 0.2)' }}
              animate={{ 
                opacity: 1, 
                backgroundColor: 'rgba(0, 0, 0, 0.95)',
                transition: { duration: 0.1, delay: 0.2 }
              }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center p-8 text-center"
            >
              <motion.div
                initial={{ opacity: 0, scale: 2 }}
                animate={{ 
                  opacity: [0, 1, 0.8, 1], 
                  scale: 1,
                  transition: { type: 'spring', damping: 12 }
                }}
                className="glitch-flicker"
              >
                <h2 className="text-4xl font-black text-neon-pink mb-4 italic neon-glow-pink select-none uppercase tracking-tighter">
                  SYSTEM CRASH
                </h2>
              </motion.div>

              <div className="flex flex-col items-center">
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="space-y-1 mb-8"
                >
                  <p className="text-rose-500/50 font-mono text-[8px] uppercase tracking-widest">Memory dump complete...</p>
                  <p className="text-rose-500/50 font-mono text-[8px] uppercase tracking-widest">Reality buffer purged...</p>
                  <p className="text-neon-emerald font-mono text-[8px] uppercase tracking-widest">Score integrity verified...</p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: 1 } }}
                  className="flex flex-col items-center"
                >
                  <p className="text-zinc-500 mb-1 font-mono text-xs uppercase tracking-[0.3em]">Final Harvest</p>
                  <p className="text-5xl font-mono text-white mb-8 text-neon-emerald drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]">
                    {score.toString().padStart(5, '0')}
                  </p>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ 
                    opacity: [0.2, 0.6, 0.2],
                    y: [0, 5, 0]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: 2
                  }}
                  className="mb-4 flex flex-col items-center gap-1 text-neon-cyan/40"
                >
                  <span className="text-[8px] font-mono uppercase tracking-widest">Ready to Restore</span>
                  <ChevronDown size={14} />
                </motion.div>

                <motion.button 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1, transition: { delay: 1.5 } }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={resetGame}
                  className="flex items-center gap-3 px-8 py-4 border-2 border-neon-cyan text-neon-cyan font-bold uppercase tracking-widest rounded-full hover:bg-neon-cyan hover:text-black transition-all shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                >
                  <RotateCcw size={20} />
                  Restore Neural Link
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Controls */}
      <div className="grid grid-cols-3 gap-2 md:hidden">
        <div />
        <button onClick={() => directionRef.current !== 'DOWN' && setDirection('UP')} className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center justify-center active:bg-neon-cyan active:text-black"><RotateCcw className="rotate-0" size={20} /></button>
        <div />
        <button onClick={() => directionRef.current !== 'RIGHT' && setDirection('LEFT')} className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center justify-center active:bg-neon-cyan active:text-black"><RotateCcw className="-rotate-90" size={20} /></button>
        <button onClick={() => directionRef.current !== 'UP' && setDirection('DOWN')} className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center justify-center active:bg-neon-cyan active:text-black"><RotateCcw className="rotate-180" size={20} /></button>
        <button onClick={() => directionRef.current !== 'LEFT' && setDirection('RIGHT')} className="w-12 h-12 bg-zinc-900 border border-zinc-800 rounded-lg flex items-center justify-center active:bg-neon-cyan active:text-black"><RotateCcw className="rotate-90" size={20} /></button>
      </div>
    </div>
  );
}
