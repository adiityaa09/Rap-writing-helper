import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  
  if (!currentUser) return null;

  return (
    <nav className="bg-darkSurface/90 backdrop-blur-md border-b border-white/10 sticky top-0 z-50 transition-all">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="w-8 h-8 rounded-lg bg-darkBg border border-white/10 flex items-center justify-center shadow-inner">
            <span className="text-sm">🎤</span>
          </div>
          <h1 className="font-black text-xl text-white tracking-tight hidden sm:block">Lyric Pad</h1>
        </Link>
        
        <div className="flex items-center gap-4 sm:gap-6">
          <span className="text-gray-400 text-sm hidden md:inline-block font-semibold truncate max-w-[200px]">
            {currentUser.email}
          </span>
          <button 
            onClick={logout}
            className="flex items-center gap-2 px-3 py-2 sm:px-4 rounded-lg bg-darkBg border border-white/10 hover:bg-white/5 hover:text-white transition-colors text-sm font-semibold text-gray-400 shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  );
}
