import React, { useState, useEffect, useCallback } from 'react';
import { useRhymes } from '../hooks/useRhymes';
import { useToast } from '../context/ToastContext';
import { X } from 'lucide-react';

export default function RhymePanel({ word, onClose }) {
  const { perfectRhymes, nearRhymes, slantRhymes, loading, error } = useRhymes(word);
  const [activeTab, setActiveTab] = useState('perfect');
  const { showToast } = useToast();

  useEffect(() => {
    setActiveTab('perfect');
  }, [word]);

  const handleCopy = useCallback((rhyme) => {
    navigator.clipboard.writeText(rhyme);
    showToast(`Copied "${rhyme}"`, "success");
  }, [showToast]);

  const getActiveRhymes = () => {
    if (activeTab === 'perfect') return perfectRhymes;
    if (activeTab === 'near') return nearRhymes;
    return slantRhymes;
  };

  const currentRhymes = getActiveRhymes() || [];

  const getPillColor = (tab) => {
    if (tab === 'perfect') return 'bg-blue-500/10 text-blue-300 border-blue-500/30 hover:bg-blue-500/20';
    if (tab === 'near') return 'bg-purple-500/10 text-purple-300 border-purple-500/30 hover:bg-purple-500/20';
    return 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20';
  };

  return (
    <div 
      className={`fixed top-0 bottom-0 right-0 z-40 w-full md:w-80 bg-darkSurface border-l border-white/10 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${word ? 'translate-x-0' : 'translate-x-full'}`}
    >
      <div className="flex items-center justify-between p-6 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xs uppercase font-bold text-gray-500 tracking-wider mb-1">Rhyme Lookup</h2>
          <p className="text-2xl font-black text-white italic tracking-tight capitalize truncate max-w-[200px]">
            {word || '...'}
          </p>
        </div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex border-b border-white/5">
        <button 
          className={`flex-1 py-3 text-sm font-bold transition-all ${activeTab === 'perfect' ? 'text-blue-400 border-b-2 border-blue-400 bg-blue-400/5' : 'text-gray-500 hover:text-gray-300'}`}
          onClick={() => setActiveTab('perfect')}
        >
          Perfect
        </button>
        <button 
          className={`flex-1 py-3 text-sm font-bold transition-all ${activeTab === 'near' ? 'text-purple-400 border-b-2 border-purple-400 bg-purple-400/5' : 'text-gray-500 hover:text-gray-300'}`}
          onClick={() => setActiveTab('near')}
        >
          Near
        </button>
        <button 
          className={`flex-1 py-3 text-sm font-bold transition-all ${activeTab === 'slant' ? 'text-amber-400 border-b-2 border-amber-400 bg-amber-400/5' : 'text-gray-500 hover:text-gray-300'}`}
          onClick={() => setActiveTab('slant')}
        >
          Slant
        </button>
      </div>

      <div className="p-6 flex-1 overflow-y-auto w-full relative content-start">
        {loading ? (
          <div className="flex flex-col justify-center items-center h-40 gap-4">
            <div className="w-8 h-8 border-4 border-darkBg border-t-primary rounded-full animate-spin"></div>
            <p className="text-sm text-gray-500 font-medium">Finding rhymes...</p>
          </div>
        ) : error ? (
          <div className="text-red-400 text-center text-sm p-4 bg-red-400/10 rounded-xl border border-red-400/20">{error}</div>
        ) : currentRhymes.length === 0 && word ? (
          <div className="text-gray-500 text-center mt-10 p-6 border border-dashed border-white/10 rounded-2xl">
            <p className="font-semibold text-gray-400 mb-1">No rhymes found.</p>
            <p className="text-sm">Try a different word or tab.</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2.5">
             {currentRhymes.map((rhyme, idx) => (
               <button
                 key={idx}
                 onClick={() => handleCopy(rhyme)}
                 className={`px-3.5 py-2 rounded-xl border text-sm font-bold transition-all active:scale-95 shadow-sm ${getPillColor(activeTab)}`}
               >
                 {rhyme}
               </button>
             ))}
          </div>
        )}
      </div>
    </div>
  );
}
