/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MusicPlayer } from './components/MusicPlayer';
import { SnakeGame } from './components/SnakeGame';
import { motion } from 'motion/react';
import { Activity, Radio, Cpu } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col p-6 gap-6 relative overflow-hidden">
      <div className="scanline" />
      
      {/* Header / HUD */}
      <header className="flex justify-between items-end border-b border-zinc-800 pb-4 z-10">
        <div className="flex flex-col">
          <span className="text-xs font-mono uppercase tracking-[0.3em] text-zinc-500">Hybrid Interface v1.0</span>
          <h1 className="text-3xl font-black tracking-tighter text-white italic">
            NEON<span className="text-neon-emerald text-neon-emerald">SYNTH</span>
          </h1>
        </div>
        
        <div className="hidden md:flex gap-8 items-end">
          {/* Note: In a real app, these scores would come from the game state. 
              We'll let the SnakeGame handle the actual display internally or uplift state later.
              For now, we'll keep the layout clean as per theme. */}
          <div className="text-right">
             <span className="text-xs uppercase text-zinc-500 block mb-1">Status</span>
             <span className="text-lg font-mono text-neon-cyan animate-pulse">SYSTEM ONLINE</span>
          </div>
        </div>
      </header>

      {/* Main Content Area - 12 Column Grid */}
      <main className="flex-1 grid grid-cols-12 gap-6 overflow-hidden z-10">
        {/* Left Sidebar - Col 1-3 */}
        <section className="col-span-3 hidden lg:flex flex-col gap-4 overflow-hidden">
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 flex-1 overflow-hidden flex flex-col">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400 mb-4">Neural Logs</h2>
            <div className="space-y-3 font-mono text-[10px] text-zinc-500 overflow-y-auto pr-2">
              <div className="flex items-center gap-3 p-2 rounded-lg bg-neon-emerald/5 border border-neon-emerald/10">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-emerald animate-pulse"></div>
                <p>Initializing Game Engine...</p>
              </div>
              <div className="p-2 border border-transparent">
                <p>&gt; Loading AI soundscapes</p>
              </div>
              <div className="p-2 border border-transparent">
                <p>&gt; Syncing reality matrix</p>
              </div>
              <div className="p-2 border border-transparent italic text-zinc-600">
                "The neon lights don't blink in sync with your heartbeat anymore."
              </div>
            </div>
          </div>
          
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 shrink-0">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400 mb-2">Interface</h2>
            <div className="text-[10px] font-mono text-zinc-500 uppercase flex justify-between">
              <span>Control: WASD</span>
              <span>Buffer: 1.5x</span>
            </div>
          </div>
        </section>

        {/* Center/Main Game - Col 4-12 */}
        <section className="col-span-12 lg:col-span-9 flex flex-col gap-6 overflow-hidden">
          <div className="relative flex-1 bg-zinc-950 border border-zinc-800 rounded-2xl flex items-center justify-center overflow-hidden snake-grid shadow-inner p-4">
             <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-50 pointer-events-none"></div>
             <SnakeGame />
             <div className="absolute bottom-6 right-6 flex flex-col items-end opacity-10 pointer-events-none">
                <p className="text-4xl font-black text-zinc-800 italic">ARENA-01</p>
             </div>
          </div>
        </section>
      </main>

      {/* Footer - Music Player */}
      <footer className="z-20">
        <MusicPlayer />
      </footer>
    </div>
  );
}

