import React, { createContext, useContext, useState, useCallback } from 'react';
import { Check, Info, AlertCircle } from 'lucide-react';

const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 2500);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className={`px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 font-semibold text-sm backdrop-blur-md ${
            toast.type === 'success' ? 'bg-green-500/20 text-green-300 border border-green-500/30' :
            toast.type === 'error' ? 'bg-red-500/20 text-red-300 border border-red-500/30' :
            'bg-darkSurface/90 text-white border border-white/20'
          }`}>
            {toast.type === 'success' ? <Check className="w-5 h-5 bg-green-500/20 p-0.5 rounded-full" /> : 
             toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
            {toast.message}
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}
