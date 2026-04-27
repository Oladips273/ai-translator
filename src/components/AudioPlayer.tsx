import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, FastForward, RotateCcw } from 'lucide-react';
import { cn } from '../lib/utils';

interface Props {
  url: string;
  className?: string;
}

export function AudioPlayer({ url, className }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Reset state when URL changes
    setIsPlaying(false);
    setError(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [url]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(e => {
        console.error("Playback failed:", e);
        setError("Playback failed. Try downloading.");
      });
    }
    setIsPlaying(!isPlaying);
  };

  const handleEnded = () => {
    setIsPlaying(false);
  };

  const handleError = (e: any) => {
    console.error("Audio error:", e);
    setError("Audio format not supported by your browser.");
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `translation-${Date.now()}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div className={cn("bg-zinc-900 border border-zinc-800 rounded-xl p-3 space-y-3", className)}>
      <audio 
        ref={audioRef} 
        src={url} 
        onEnded={handleEnded}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={handleError}
      />
      
      {error && (
        <div className="text-[10px] text-red-500 font-mono flex justify-between items-center bg-red-500/10 p-2 rounded">
          <span>{error}</span>
          <button onClick={handleDownload} className="underline hover:text-red-400">Download</button>
        </div>
      )}
      
      <div className="flex items-center justify-between">
        <button
          onClick={togglePlay}
          className="w-10 h-10 flex items-center justify-center bg-white text-black rounded-full hover:bg-zinc-200 transition-colors"
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
        </button>

        <div className="flex items-center gap-4">
          {/* Speed Selector */}
          <div className="flex bg-black border border-zinc-800 rounded-lg overflow-hidden">
            <button 
              onClick={() => {
                const idx = speeds.indexOf(speed);
                const nextIdx = (idx + 1) % speeds.length;
                setSpeed(speeds[nextIdx]);
              }}
              className="px-3 py-1 text-[10px] font-mono text-zinc-400 hover:text-white transition-colors border-r border-zinc-800"
            >
              {speed}x
            </button>
            <div className="flex items-center p-1 px-2 text-zinc-600">
               <FastForward className="w-3 h-3" />
            </div>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className="text-zinc-500 hover:text-white transition-colors"
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input 
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setVolume(parseFloat(e.target.value));
                setIsMuted(false);
              }}
              className="w-16 h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
