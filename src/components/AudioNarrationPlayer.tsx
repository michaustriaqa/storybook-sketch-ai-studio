import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause, Square } from 'lucide-react';
import { narrator } from '../utils/audioNarration';

interface AudioNarrationPlayerProps {
  captionText: string;
}

export const AudioNarrationPlayer: React.FC<AudioNarrationPlayerProps> = ({ captionText }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState(0.95);

  useEffect(() => {
    return () => {
      narrator.stop();
    };
  }, []);

  const handlePlayPause = () => {
    if (!narrator.isAvailable()) return;

    if (isPlaying && !isPaused) {
      narrator.pause();
      setIsPaused(true);
    } else if (isPlaying && isPaused) {
      narrator.resume();
      setIsPaused(false);
    } else {
      narrator.speak(captionText, {
        rate,
        onEnd: () => {
          setIsPlaying(false);
          setIsPaused(false);
        },
        onError: () => {
          setIsPlaying(false);
          setIsPaused(false);
        },
      });
      setIsPlaying(true);
      setIsPaused(false);
    }
  };

  const handleStop = () => {
    narrator.stop();
    setIsPlaying(false);
    setIsPaused(false);
  };

  if (!narrator.isAvailable()) {
    return null;
  }

  return (
    <div className="flex items-center justify-between bg-amber-100/60 border border-amber-200/80 px-3.5 py-2 rounded-xl text-xs">
      <div className="flex items-center space-x-2">
        <button
          type="button"
          onClick={handlePlayPause}
          className="w-7 h-7 rounded-full bg-amber-600 hover:bg-amber-700 text-white flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-2xs"
          title={isPlaying && !isPaused ? 'Pause Narration' : 'Listen to Audio Narration'}
        >
          {isPlaying && !isPaused ? (
            <Pause className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          )}
        </button>

        {isPlaying && (
          <button
            type="button"
            onClick={handleStop}
            className="w-6 h-6 rounded-md bg-stone-200 hover:bg-stone-300 text-stone-700 flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
            title="Stop Audio"
          >
            <Square className="w-3 h-3 fill-current" />
          </button>
        )}

        <div className="flex items-center space-x-1.5 font-medium text-amber-950">
          {isPlaying && !isPaused ? (
            <Volume2 className="w-4 h-4 text-amber-700 animate-pulse" />
          ) : (
            <VolumeX className="w-4 h-4 text-amber-700/60" />
          )}
          <span>{isPlaying && !isPaused ? 'Narrating story...' : 'Read Aloud'}</span>
        </div>
      </div>

      {/* Speed Controls */}
      <div className="flex items-center space-x-1">
        <span className="text-[10px] text-amber-800 font-semibold uppercase tracking-wider mr-1">Speed:</span>
        {[0.8, 0.95, 1.1].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => {
              setRate(r);
              if (isPlaying) {
                narrator.stop();
                setIsPlaying(false);
              }
            }}
            className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold transition-all cursor-pointer ${
              rate === r
                ? 'bg-amber-700 text-white shadow-2xs'
                : 'bg-white/80 text-amber-900 border border-amber-200 hover:bg-amber-200/50'
            }`}
          >
            {r === 0.8 ? 'Slow' : r === 0.95 ? 'Normal' : 'Fast'}
          </button>
        ))}
      </div>
    </div>
  );
};
