import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  async function signup(email, password) {
    const user = { id: 'demo-local-user', email };
    localStorage.setItem('lyric_pad_user', JSON.stringify(user));
    setCurrentUser(user);
    return user;
  }

  async function login(email, password) {
    const user = { id: 'demo-local-user', email };
    localStorage.setItem('lyric_pad_user', JSON.stringify(user));
    setCurrentUser(user);
    return user;
  }

  async function logout() {
    localStorage.removeItem('lyric_pad_user');
    setCurrentUser(null);
  }

  useEffect(() => {
    const cached = localStorage.getItem('lyric_pad_user');
    if (cached) {
      setCurrentUser(JSON.parse(cached));
    }
    setLoading(false);
  }, []);

  const value = {
    currentUser,
    signup,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
