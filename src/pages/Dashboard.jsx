import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../context/ProjectContext';
import { LogOut, PenTool, Plus, Trash2, Mic2, FileAudio } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();
  const { projects, loading, error, addProject, removeProject } = useProjects();
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newMood, setNewMood] = useState('chill');
  const [newBpm, setNewBpm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const project = await addProject({
        title: newTitle || 'Untitled Draft',
        mood: newMood,
        bpm: newBpm ? parseInt(newBpm) : null,
      });
      setShowModal(false);
      setNewTitle('');
      setNewBpm('');
      navigate(`/editor/${project.id}`);
    } catch (err) {
      console.error('Failed to create project:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (window.confirm("Delete this project from your vault?")) {
      await removeProject(id);
    }
  };

  return (
    <div className="min-h-screen bg-darkBg text-gray-100 p-8">
      {/* Header */}
      <header className="max-w-6xl mx-auto flex items-center justify-between mb-12 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-darkSurface border border-white/10 flex items-center justify-center">
            <PenTool className="text-primary w-5 h-5" />
          </div>
          <h1 className="text-2xl font-black text-white">Lyric Pad</h1>
        </div>
        
        <div className="flex items-center gap-6">
          <span className="text-gray-400 text-sm">{currentUser?.email}</span>
          <button 
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-darkSurface border border-white/10 hover:bg-white/5 transition-colors text-sm font-semibold text-gray-300"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white mb-2">Project Vault</h2>
            <p className="text-gray-400">Manage your tracks and writing sessions</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-primary hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/20 flex items-center gap-2 transition-all active:scale-[0.98]"
          >
            <Plus className="w-5 h-5" />
            New Track
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6 flex items-start gap-3">
            <div className="mt-0.5">•</div>
            <p>Failed to load projects: {error}</p>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-10 h-10 border-4 border-darkSurface border-t-primary rounded-full animate-spin"></div>
          </div>
        ) : projects.length === 0 ? (
          <div className="glass-panel rounded-3xl p-16 text-center border-dashed border-2 border-white/10 bg-transparent flex flex-col items-center">
            <div className="w-20 h-20 bg-darkSurface rounded-full flex items-center justify-center mb-6">
              <Mic2 className="w-10 h-10 text-gray-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3">Vault is Empty</h3>
            <p className="text-gray-400 max-w-sm mb-8">You haven't laid down any tracks yet. Start your first writing session now.</p>
            <button 
              onClick={() => setShowModal(true)}
              className="bg-darkSurface border border-white/10 hover:bg-white/5 text-white px-6 py-3 rounded-xl font-bold transition-all"
            >
              Initialize Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Link 
                to={`/editor/${project.id}`} 
                key={project.id}
                className="glass-panel p-6 rounded-2xl hover:bg-white/5 hover:border-white/20 transition-all group flex flex-col cursor-pointer ring-1 ring-transparent hover:ring-primary/20 block"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-xl bg-darkSurface flex items-center justify-center border border-white/5">
                    <FileAudio className="w-6 h-6 text-primary" />
                  </div>
                  <button 
                    onClick={(e) => handleDelete(e, project.id)}
                    className="p-2 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity bg-darkBg/50 rounded-lg"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 truncate">{project.title}</h3>
                <div className="flex items-center gap-3 mt-auto">
                  <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-darkBg text-gray-300 border border-white/5 capitalize">
                    {project.mood}
                  </span>
                  {project.bpm && (
                    <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-darkBg text-gray-300 border border-white/5">
                      {project.bpm} BPM
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel p-8 rounded-3xl w-full max-w-md shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6">New Track</h2>
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-400 mb-1 block">Title</label>
                <input 
                  autoFocus
                  type="text" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Midnight Flow"
                  className="w-full bg-darkBg border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none transition-all placeholder:text-gray-600"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-400 mb-1 block">Mood</label>
                  <select 
                    value={newMood}
                    onChange={(e) => setNewMood(e.target.value)}
                    className="w-full bg-darkBg border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none appearance-none transition-all"
                  >
                    <option value="chill">Chill</option>
                    <option value="aggressive">Aggressive</option>
                    <option value="melodic">Melodic</option>
                    <option value="storytelling">Storytelling</option>
                    <option value="freestyle">Freestyle</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-400 mb-1 block">BPM</label>
                  <input 
                    type="number" 
                    value={newBpm}
                    onChange={(e) => setNewBpm(e.target.value)}
                    placeholder="140"
                    className="w-full bg-darkBg border border-white/10 rounded-xl px-4 py-3 text-white focus:border-primary/50 focus:ring-1 focus:ring-primary/50 outline-none transition-all placeholder:text-gray-600"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button 
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl font-bold text-gray-300 hover:text-white bg-darkSurface border border-white/10 hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-3 rounded-xl font-bold text-white bg-primary hover:bg-blue-500 shadow-lg shadow-primary/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
