const delay = (ms) => new Promise(res => setTimeout(res, ms));

export async function createProject(userId, data) {
  await delay(400); 
  const existing = JSON.parse(localStorage.getItem('lyric_pad_projects') || '[]');
  const newProject = {
    id: crypto.randomUUID(),
    user_id: userId,
    title: data.title,
    mood: data.mood,
    bpm: data.bpm,
    verses: data.verses || '',
    created_at: new Date().toISOString()
  };
  localStorage.setItem('lyric_pad_projects', JSON.stringify([newProject, ...existing]));
  return newProject;
}

export async function getProjects(userId) {
  await delay(400);
  const existing = JSON.parse(localStorage.getItem('lyric_pad_projects') || '[]');
  return existing.filter(p => p.user_id === userId);
}

export async function updateProject(id, data) {
  await delay(300);
  const existing = JSON.parse(localStorage.getItem('lyric_pad_projects') || '[]');
  let updatedProject = null;
  const newProjects = existing.map(p => {
    if (p.id === id) {
      updatedProject = { ...p, ...data };
      return updatedProject;
    }
    return p;
  });
  localStorage.setItem('lyric_pad_projects', JSON.stringify(newProjects));
  if (!updatedProject) throw new Error("Project not found");
  return updatedProject;
}

export async function deleteProject(id) {
  await delay(300);
  const existing = JSON.parse(localStorage.getItem('lyric_pad_projects') || '[]');
  const newProjects = existing.filter(p => p.id !== id);
  localStorage.setItem('lyric_pad_projects', JSON.stringify(newProjects));
}
