import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { getProjects, createProject, updateProject, deleteProject } from '../services/projectService';
import { useAuth } from './AuthContext';

const ProjectContext = createContext();

export function useProjects() {
  return useContext(ProjectContext);
}

export function ProjectProvider({ children }) {
  const { currentUser } = useAuth();
  const [projects, setProjects] = useState([]);
  const [activeProject, setActiveProject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProjects = useCallback(async () => {
    if (!currentUser) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getProjects(currentUser.id);
      setProjects(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      fetchProjects();
    } else {
      setProjects([]);
      setActiveProject(null);
    }
  }, [currentUser, fetchProjects]);

  const addProject = async (data) => {
    const newProject = await createProject(currentUser.id, data);
    setProjects([newProject, ...projects]);
    return newProject;
  };

  const removeProject = async (id) => {
    await deleteProject(id);
    setProjects(projects.filter((p) => p.id !== id));
    if (activeProject?.id === id) {
      setActiveProject(null);
    }
  };

  const modifyProject = async (id, data) => {
    const updated = await updateProject(id, data);
    setProjects(projects.map((p) => (p.id === id ? updated : p)));
    if (activeProject?.id === id) {
      setActiveProject(updated);
    }
    return updated;
  };

  const value = {
    projects,
    activeProject,
    setActiveProject,
    addProject,
    removeProject,
    modifyProject,
    loading,
    error,
    fetchProjects
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}
