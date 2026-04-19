import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, Activity } from 'lucide-react';

export default function BeatPlayer({ bpm = 140 }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [currentBpm, setCurrentBpm] = useState(bpm);

  const audioContextRef = useRef(null);
  const nextNoteTimeRef = useRef(0);
  const timerIDRef = useRef(null);
  const beatCountRef = useRef(0);

  const scheduleNote = useCallback((time) => {
    if (!audioContextRef.current) return;
    const osc = audioContextRef.current.createOscillator();
    const gainNode = audioContextRef.current.createGain();

    osc.frequency.value = (beatCountRef.current % 4 === 0) ? 800 : 400;

    osc.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);

    gainNode.gain.setValueAtTime(volume, time);
    gainNode.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

    osc.start(time);
    osc.stop(time + 0.1);
  }, [volume]);

  const scheduler = useCallback(() => {
    const lookahead = 25.0; // ms
    const scheduleAheadTime = 0.1; // s

    if (!audioContextRef.current) return;

    while (nextNoteTimeRef.current < audioContextRef.current.currentTime + scheduleAheadTime) {
      scheduleNote(nextNoteTimeRef.current);
      const secondsPerBeat = 60.0 / currentBpm;
      nextNoteTimeRef.current += secondsPerBeat;
      beatCountRef.current++;
    }

    timerIDRef.current = setTimeout(scheduler, lookahead);
  }, [currentBpm, scheduleNote]);

  useEffect(() => {
    if (isPlaying) {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }
      nextNoteTimeRef.current = audioContextRef.current.currentTime + 0.05;
      beatCountRef.current = 0;
      scheduler();
    } else {
      if (timerIDRef.current) clearTimeout(timerIDRef.current);
    }

    return () => {
      if (timerIDRef.current) clearTimeout(timerIDRef.current);
    };
  }, [isPlaying, scheduler]);

  useEffect(() => {
    if (bpm) setCurrentBpm(bpm);
  }, [bpm]);

  return (
    <div className="fixed bottom-6 right-6 md:right-10 z-[60] animate-in slide-in-from-bottom-8 duration-500">
      <div className="glass-panel p-3 sm:px-5 sm:py-4 rounded-full shadow-2xl flex items-center gap-3 md:gap-5 border border-primary/20 bg-darkSurface/95 backdrop-blur-xl transition-all">
        <div className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-darkBg text-primary border border-primary/10">
          <Activity className={`w-5 h-5 ${isPlaying ? 'animate-pulse text-primary' : 'text-gray-500'}`} />
        </div>

        <div className="flex flex-col pl-2 sm:pl-0">
          <div className="text-[10px] sm:text-xs font-black text-gray-400 uppercase tracking-widest mb-0.5">Beat Sync</div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={currentBpm}
              onChange={(e) => setCurrentBpm(Number(e.target.value))}
              min="40"
              max="300"
              className="w-12 bg-darkBg border border-white/10 rounded px-1.5 py-0.5 text-white font-mono text-sm focus:border-primary outline-none text-center"
            />
            <span className="text-[10px] text-gray-500 font-bold tracking-widest">BPM</span>
          </div>
        </div>

        <div className="h-8 w-px bg-white/10 mx-1 sm:mx-2"></div>

        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`shrink-0 w-12 h-12 flex items-center justify-center rounded-full transition-all duration-300 active:scale-95 shadow-xl ${
            isPlaying 
              ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 ring-4 ring-rose-500/10' 
              : 'bg-primary hover:bg-blue-500 text-white hover:shadow-primary/40 border border-primary/30'
          }`}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-1" />
          )}
        </button>
      </div>
    </div>
  );
}
