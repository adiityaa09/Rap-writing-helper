import React from 'react';
import { useSyllables } from '../hooks/useSyllables';
import { X } from 'lucide-react';

export default function VerseLine({ value, onChange, onDelete, onKeyDown, onDoubleClick }) {
  const syllables = useSyllables(value);

  return (
    <div className="group flex items-center gap-4 w-full py-1">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onDoubleClick={onDoubleClick}
        placeholder="Write a verse..."
        className="verse-input flex-1 bg-transparent border-b border-transparent focus:border-white/20 outline-none text-[1.1rem] text-gray-200 placeholder:text-gray-700 py-2 transition-colors duration-300"
      />
      
      <div className="flex items-center gap-3 transition-opacity duration-300 opacity-30 group-hover:opacity-100 group-focus-within:opacity-100 min-w-[70px] justify-end">
        <span 
          className="text-xs font-mono font-medium text-primary bg-primary/10 px-2.5 py-1 rounded w-[32px] text-center" 
          title={`${syllables} syllables`}
        >
          {syllables}
        </span>
        <button 
          onClick={onDelete}
          tabIndex="-1"
          className="p-1.5 text-gray-500 hover:bg-white/10 hover:text-red-400 rounded-lg transition-colors duration-200"
          title="Delete line"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
