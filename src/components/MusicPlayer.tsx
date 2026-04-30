import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track } from '../types';

const TRACKS: Track[] = [
  {
    id: '1',
    title: 'Cyber Pulse',
    artist: 'AI Synth 01',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    duration: '6:12',
  },
  {
    id: '2',
    title: 'Neon Dreams',
    artist: 'AI Synth 02',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    duration: '7:05',
  },
  {
    id: '3',
    title: 'Glitch Horizon',
    artist: 'AI Synth 03',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    duration: '5:48',
  },
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    handleNext();
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newProgress = parseFloat(e.target.value);
      const newTime = (newProgress / 100) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setProgress(newProgress);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseFloat(e.target.value));
  };

  return (
    <div className="w-full bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-2xl px-8 py-6 flex items-center gap-8 shadow-2xl">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />

      <div className="hidden md:flex items-center gap-4 w-1/4">
        <div className="w-12 h-12 bg-neon-emerald/10 rounded-xl flex items-center justify-center border border-neon-emerald/20">
          <Music className="text-neon-emerald" size={24} />
        </div>
        <div className="overflow-hidden">
          <h3 className="text-sm font-bold text-white truncate text-neon-emerald">{currentTrack.title}</h3>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{currentTrack.artist}</p>
        </div>
      </div>

      <div className="flex flex-col flex-1 gap-3">
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-6">
            <button onClick={handlePrev} className="text-zinc-500 hover:text-white transition-colors">
              <SkipBack size={20} fill="currentColor" />
            </button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
              onClick={togglePlay}
              className="w-12 h-12 bg-neon-emerald text-zinc-950 rounded-full flex items-center justify-center neon-glow-emerald hover:bg-emerald-400 transition-all"
            >
              {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
            </motion.button>
            <button onClick={handleNext} className="text-zinc-500 hover:text-white transition-colors">
              <SkipForward size={20} fill="currentColor" />
            </button>
          </div>
          
          <div className="hidden sm:flex items-center gap-3 opacity-60 hover:opacity-100 transition-opacity">
            <Volume2 size={16} className="text-neon-emerald" />
            <div className="w-24 relative group h-4 flex items-center">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={volume}
                onChange={handleVolumeChange}
                className="w-full h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-neon-emerald"
              />
              <div 
                className="absolute top-1.5 left-0 h-1 bg-neon-emerald/50 rounded-full pointer-events-none"
                style={{ width: `${volume * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="w-full flex items-center gap-4">
          <span className="text-[10px] text-neon-emerald font-mono w-8">
            {audioRef.current ? formatTime(audioRef.current.currentTime) : '0:00'}
          </span>
          <div className="flex-1 relative group h-4 flex items-center">
            <input
              type="range"
              min="0"
              max="100"
              step="0.1"
              value={progress}
              onChange={handleProgressChange}
              className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-neon-emerald"
            />
            <div 
              className="absolute top-1.5 left-0 h-1.5 bg-neon-emerald rounded-full pointer-events-none neon-glow-emerald"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <span className="text-[10px] text-zinc-500 font-mono w-8 text-right">{currentTrack.duration}</span>
        </div>
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  if (isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}
