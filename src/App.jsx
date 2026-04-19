import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProjectProvider } from './context/ProjectContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';

const Editor = React.lazy(() => import('./pages/Editor'));

const EditorLoader = () => (
  <div className="min-h-screen bg-darkBg flex items-center justify-center p-4">
    <div className="animate-pulse flex items-center gap-3 text-gray-400">
      <div className="w-6 h-6 border-2 border-darkSurface border-t-primary rounded-full animate-spin"></div>
      Warming up the studio...
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <ProjectProvider>
        <ToastProvider>
          <Suspense fallback={<EditorLoader />}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/editor/:projectId" 
              element={
                <ProtectedRoute>
                  <Editor />
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        </ToastProvider>
      </ProjectProvider>
    </AuthProvider>
  );
}

export default App;
