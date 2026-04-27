import React from 'react';
import { VOICE_OPTIONS } from '../constants';
import { cn } from '../lib/utils';

interface Props {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function VoiceSelector({ value, onChange, className }: Props) {
  return (
    <div className={cn("grid grid-cols-5 gap-2", className)}>
      {VOICE_OPTIONS.map(voice => (
        <button
          key={voice.id}
          onClick={() => onChange(voice.id)}
          className={cn(
            "p-2 text-[10px] uppercase tracking-tighter border rounded-md transition-all",
            value === voice.id 
              ? "bg-white text-black border-white shadow-[0_0_10px_rgba(255,255,255,0.3)]" 
              : "bg-black text-zinc-500 border-zinc-800 hover:border-zinc-600"
          )}
        >
          {voice.id}
        </button>
      ))}
    </div>
  );
}
