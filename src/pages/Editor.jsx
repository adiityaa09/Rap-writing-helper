import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProjects } from '../context/ProjectContext';
import { useToast } from '../context/ToastContext';
import VerseLine from '../components/VerseLine';
import RhymePanel from '../components/RhymePanel';
import BeatPlayer from '../components/BeatPlayer';
import { countSyllables } from '../utils/syllableCounter';
import { ArrowLeft, Save, Plus } from 'lucide-react';

export default function Editor() {
  const { projectId } = useParams();
  const { modifyProject } = useProjects();
  const { showToast } = useToast();
  
  const [project, setProject] = useState(null);
  const [lines, setLines] = useState([]);
  const [focusedIndex, setFocusedIndex] = useState(null);
  const [selectedWord, setSelectedWord] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadProject() {
      try {
        setLoading(true);
        await new Promise(res => setTimeout(res, 300));
        
        const existing = JSON.parse(localStorage.getItem('lyric_pad_projects') || '[]');
        const data = existing.find(p => p.id === projectId);
          
        if (!data) throw new Error("Not found");
        
        setProject(data);
        
        if (data.verses) {
          const loadedLines = data.verses.split('\n').map(text => ({
             id: crypto.randomUUID(), 
             text 
          }));
          setLines(loadedLines);
        } else {
          setLines([{ id: crypto.randomUUID(), text: '' }]);
        }
      } catch (err) {
        if (showToast) showToast("Error loading project data.", "error");
      } finally {
        setLoading(false);
      }
    }
    
    if (projectId) {
      loadProject();
    }
  }, [projectId]);

  useEffect(() => {
    if (focusedIndex !== null) {
      setTimeout(() => {
        const inputs = document.querySelectorAll('.verse-input');
        if (inputs[focusedIndex]) {
          inputs[focusedIndex].focus();
        }
      }, 0);
      setFocusedIndex(null);
    }
  }, [lines.length, focusedIndex]);

  const handleLineChange = useCallback((id, newValue) => {
    setLines(prev => prev.map(line => line.id === id ? { ...line, text: newValue } : line));
  }, []);

  const handleAddLine = useCallback(() => {
    setLines(prev => [...prev, { id: crypto.randomUUID(), text: '' }]);
    setFocusedIndex(lines.length); 
  }, [lines.length]);

  const handleDeleteLine = useCallback((index) => {
    let deleted = false;
    setLines(prev => {
      if (prev.length === 1) {
        if (prev[0].text !== '') {
          deleted = true;
          return [{ id: crypto.randomUUID(), text: '' }];
        }
        return prev;
      }
      deleted = true;
      return prev.filter((_, i) => i !== index);
    });
    if (deleted && showToast) showToast("Line deleted.", "success");
  }, [showToast]);

  const handleKeyDown = useCallback((e, index) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setLines(prev => {
        const newLines = [...prev];
        newLines.splice(index + 1, 0, { id: crypto.randomUUID(), text: '' });
        return newLines;
      });
      setFocusedIndex(index + 1);
    } else if (e.key === 'Backspace' && lines[index].text === '') {
      e.preventDefault();
      handleDeleteLine(index);
      if (index > 0) setFocusedIndex(index - 1);
    } else if (e.key === 'ArrowUp') {
      if (index > 0) {
        e.preventDefault();
        setFocusedIndex(index - 1);
      }
    } else if (e.key === 'ArrowDown') {
      if (index < lines.length - 1) {
        e.preventDefault();
        setFocusedIndex(index + 1);
      }
    }
  }, [lines, handleDeleteLine]);

  const handleDoubleClick = useCallback((e) => {
    const input = e.target;
    if (input.selectionStart !== undefined && input.selectionEnd !== undefined) {
      const selectedText = input.value.substring(input.selectionStart, input.selectionEnd).trim();
      const cleanWord = selectedText.replace(/[^a-zA-Z]/g, '');
      if (cleanWord.length > 0) {
        setSelectedWord(cleanWord);
      }
    }
  }, []);

  const handleSave = useCallback(async () => {
    if (!project) return;
    
    try {
      setSaving(true);
      const versesText = lines.map(l => l.text).join('\n');
      
      await modifyProject(projectId, { verses: versesText });
      
      if (showToast) showToast("Project saved successfully!", "success");
    } catch (err) {
      if (showToast) showToast("Failed to save changes.", "error");
    } finally {
      setSaving(false);
    }
  }, [project, lines, modifyProject, projectId, showToast]);

  const stats = useMemo(() => {
    const counts = lines.reduce((acc, line) => {
       const words = line.text.trim().split(/\s+/).filter(w => w.length > 0);
       acc.words += words.length;
       acc.syllables += countSyllables(line.text);
       return acc;
    }, { words: 0, syllables: 0 });
    return { bars: lines.length, words: counts.words, syllables: counts.syllables };
  }, [lines]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="animate-pulse flex flex-col items-center gap-4 text-gray-400">
          <div className="w-8 h-8 border-4 border-darkSurface border-t-primary rounded-full animate-spin"></div>
          <p className="font-semibold text-sm">Loading track data...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-red-400 flex flex-col items-center gap-4 bg-red-400/10 p-8 rounded-2xl border border-red-400/20">
          <p className="font-bold">Project not found or you don't have access.</p>
          <Link to="/dashboard" className="bg-darkSurface text-white px-4 py-2 rounded-lg text-sm border border-white/10 hover:bg-white/10 transition-colors">Back to Vault</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col relative w-full h-full">
      <div className="flex-1 flex w-full relative">
        <main className={`flex-1 p-4 md:p-8 w-full flex flex-col transition-all duration-300 ${selectedWord ? 'md:pr-80' : ''}`}>
          
          <div className="flex items-center justify-between mb-6 max-w-4xl mx-auto w-full">
              <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                <Link to="/dashboard" className="p-2 bg-darkSurface border border-white/10 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-colors shrink-0">
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <div className="min-w-0">
                  <h1 className="font-black text-xl md:text-3xl text-white tracking-tight truncate">{project.title}</h1>
                  <div className="flex gap-2 text-xs text-primary font-bold mt-1">
                    <span className="capitalize px-2 py-0.5 bg-primary/10 rounded-md shadow-sm border border-primary/20">{project.mood}</span>
                    {project.bpm && <span className="px-2 py-0.5 bg-primary/10 rounded-md shadow-sm border border-primary/20">{project.bpm} BPM</span>}
                    <span className="px-2 py-0.5 bg-white/5 text-gray-400 rounded-md border border-white/10 hidden sm:inline-block">{stats.bars} Bars</span>
                    <span className="px-2 py-0.5 bg-purple-500/10 text-purple-400 rounded-md shadow-sm border border-purple-500/20">{stats.syllables} Syllables</span>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={handleSave}
                disabled={saving}
                className={`flex items-center gap-2 px-4 md:px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg transition-all duration-300 active:scale-95 shrink-0 ${
                  saving ? 'opacity-70 cursor-not-allowed bg-primary border-transparent' : 'bg-primary hover:bg-blue-500 text-white shadow-primary/20 hover:shadow-primary/40 focus:ring-2 focus:ring-primary/50'
                }`}
              >
                {saving ? (
                   <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">{saving ? 'Saving...' : 'Save Track'}</span>
              </button>
          </div>

          <div className="glass-panel rounded-2xl md:rounded-3xl flex-1 px-4 py-8 sm:px-6 md:p-12 min-h-[60vh] flex flex-col shadow-2xl relative overflow-hidden group max-w-4xl mx-auto w-full">
            <div className="w-16 h-full absolute left-0 top-0 border-r border-[#ff0000]/10 pointer-events-none hidden md:block"></div>
            
            <div className="text-gray-500 italic text-xs mb-8 text-center bg-darkBg/50 border border-white/5 rounded-lg py-3 max-w-sm mx-auto shadow-inner">
              Double-click any word to find rhymes 🎤
            </div>

            <div className="flex flex-col z-10 w-full pl-0 md:pl-10 pb-20 md:pb-10">
              {lines.map((line, index) => (
                <VerseLine
                  key={line.id}
                  value={line.text}
                  onChange={(val) => handleLineChange(line.id, val)}
                  onDelete={() => handleDeleteLine(index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onDoubleClick={handleDoubleClick}
                />
              ))}
              
              <div className="mt-8 z-10 w-full">
                <button 
                  onClick={handleAddLine}
                  className="flex items-center gap-2 text-gray-500 hover:text-white px-4 py-3 rounded-xl border border-dashed border-white/10 hover:border-white/30 hover:bg-white/5 transition-all w-full justify-center group-hover:border-white/20"
                >
                  <Plus className="w-4 h-4 text-gray-500 group-hover:text-primary transition-colors" />
                  <span className="font-semibold text-sm">Add Bar</span>
                </button>
              </div>
            </div>
          </div>
        </main>
        
        <RhymePanel 
          word={selectedWord} 
          onClose={() => setSelectedWord('')} 
        />
        
        <BeatPlayer bpm={project.bpm || 140} />
      </div>
    </div>
  );
}
