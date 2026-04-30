import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Music, Volume2, ListMusic, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Track } from '../types';

const INITIAL_TRACKS: Track[] = [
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
  const [tracks, setTracks] = useState<Track[]>(() => {
    try {
      const saved = localStorage.getItem('music_queue');
      return saved ? JSON.parse(saved) : INITIAL_TRACKS;
    } catch (e) {
      console.error("Failed to load queue", e);
      return INITIAL_TRACKS;
    }
  });
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('music_volume');
    return saved ? parseFloat(saved) : 0.7;
  });
  const [showQueue, setShowQueue] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioData, setAudioData] = useState<number[]>(new Array(16).fill(0));
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);

  const currentTrack = tracks[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current && !analyserRef.current) {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContext();
      const analyser = audioCtx.createAnalyser();
      const source = audioCtx.createMediaElementSource(audioRef.current);
      source.connect(analyser);
      analyser.connect(audioCtx.destination);
      analyser.fftSize = 64;
      analyserRef.current = analyser;
    }

    const updateVisualizer = () => {
      if (analyserRef.current && isPlaying) {
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        // Take a small subset of frequencies for the bars
        const simplifiedData = Array.from(dataArray.slice(0, 16)).map(v => v / 255);
        setAudioData(simplifiedData);
      } else if (!isPlaying) {
        setAudioData(prev => prev.map(v => v * 0.9)); // Smoothly fade out bars
      }
      animationRef.current = requestAnimationFrame(updateVisualizer);
    };

    animationRef.current = requestAnimationFrame(updateVisualizer);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying]);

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
    localStorage.setItem('music_volume', volume.toString());
  }, [volume]);

  useEffect(() => {
    localStorage.setItem('music_queue', JSON.stringify(tracks));
  }, [tracks]);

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
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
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

  const selectTrack = (index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  };

  const shuffleTracks = () => {
    const shuffled = [...tracks].sort(() => Math.random() - 0.5);
    // Find where the current playing track is now
    const newIdx = shuffled.findIndex(t => t.id === currentTrack.id);
    setTracks(shuffled);
    setCurrentTrackIndex(newIdx);
  };

  const addRandomTrack = () => {
    const randomOriginal = INITIAL_TRACKS[Math.floor(Math.random() * INITIAL_TRACKS.length)];
    const newTrack = {
      ...randomOriginal,
      id: Math.random().toString(36).substr(2, 9),
      title: `${randomOriginal.title} (Remix)`
    };
    setTracks([...tracks, newTrack]);
  };

  return (
    <div className="relative w-full">
      {/* Queue Drawer */}
      <AnimatePresence>
        {showQueue && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: -10 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-full left-0 w-full mb-2 bg-zinc-900/95 backdrop-blur-2xl border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl z-50 max-h-[400px] flex flex-col"
          >
            <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <ListMusic className="text-neon-emerald" size={18} />
                  <h3 className="text-sm font-bold uppercase tracking-widest text-white">Music Queue</h3>
                </div>
                <div className="flex items-center gap-2">
                   <button 
                    onClick={shuffleTracks}
                    className="text-[10px] font-mono text-zinc-500 hover:text-neon-cyan transition-colors border border-zinc-800 px-2 py-1 rounded lowercase"
                  >
                    Shuffle
                  </button>
                  <button 
                    onClick={addRandomTrack}
                    className="text-[10px] font-mono text-zinc-500 hover:text-neon-cyan transition-colors border border-zinc-800 px-2 py-1 rounded lowercase"
                  >
                    + Add
                  </button>
                </div>
              </div>
              <button 
                onClick={() => setShowQueue(false)}
                className="p-1 hover:bg-white/10 rounded-full transition-colors text-zinc-500"
              >
                <ChevronDown size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2">
              {tracks.map((track, idx) => (
                <div 
                  key={track.id}
                  onClick={() => selectTrack(idx)}
                  className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all ${
                    idx === currentTrackIndex 
                      ? 'bg-neon-emerald/10 border border-neon-emerald/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
                      : 'hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className="w-8 h-8 font-mono text-[10px] flex items-center justify-center text-zinc-600">
                    {idx === currentTrackIndex && isPlaying ? (
                       <div className="flex items-end gap-[2px] h-3">
                         {[1, 2, 3].map(i => (
                           <motion.div 
                            key={i}
                            animate={{ height: ['40%', '100%', '40%'] }}
                            transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }}
                            className="w-[2px] bg-neon-emerald" 
                           />
                         ))}
                       </div>
                    ) : (
                      String(idx + 1).padStart(2, '0')
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${idx === currentTrackIndex ? 'text-neon-emerald' : 'text-white'}`}>
                      {track.title}
                    </p>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{track.artist}</p>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500">{track.duration}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-2xl px-8 py-6 flex items-center gap-8 shadow-2xl">
        <audio
          ref={audioRef}
          src={currentTrack.url}
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleEnded}
        />

        <div className="hidden md:flex items-center gap-4 w-1/4">
          <div className="relative w-12 h-12 bg-neon-emerald/10 rounded-xl flex items-center justify-center border border-neon-emerald/20 overflow-hidden">
            <Music className="text-neon-emerald relative z-10" size={24} />
            <div className="absolute inset-0 flex items-end justify-center gap-[1px] px-1 opacity-30">
              {audioData.slice(0, 8).map((val, i) => (
                <div 
                  key={i} 
                  className="w-1 bg-neon-emerald" 
                  style={{ height: `${val * 100}%` }}
                />
              ))}
            </div>
          </div>
          <div className="overflow-hidden">
            <h3 className="text-sm font-bold text-white truncate text-neon-emerald">{currentTrack.title}</h3>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{currentTrack.artist}</p>
          </div>
        </div>

        <div className="flex flex-col flex-1 gap-3">
          <div className="flex items-center justify-between">
             <div className="flex items-center gap-6">
              <button 
                onClick={() => setShowQueue(!showQueue)}
                className={`transition-colors ${showQueue ? 'text-neon-emerald' : 'text-zinc-500 hover:text-white'}`}
              >
                <ListMusic size={20} />
              </button>
              <div className="w-[1px] h-4 bg-zinc-800 mx-2" />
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
    </div>
  );
}

function formatTime(seconds: number): string {
  if (isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}
