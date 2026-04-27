import React from 'react';
import { LANGUAGES } from '../constants';
import { cn } from '../lib/utils';

interface Props {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  label?: string;
}

export function LanguageSelector({ value, onChange, className, label }: Props) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && <label className="text-[10px] uppercase tracking-wider font-mono text-zinc-500">{label}</label>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-black border border-zinc-800 text-white rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-1 focus:ring-zinc-600 transition-all cursor-pointer appearance-none"
      >
        <option value="auto">Auto Detect</option>
        {LANGUAGES.map(lang => (
          <option key={lang.code} value={lang.name}>{lang.name}</option>
        ))}
      </select>
    </div>
  );
}
