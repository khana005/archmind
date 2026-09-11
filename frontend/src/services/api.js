import axios from 'axios';
import { generateLocalArchitecture, buildDiagramFromArchitecture } from './localEngine';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('archigen_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Local Storage Helper Utilities
const getLocalProjects = () => {
  try {
    return JSON.parse(localStorage.getItem('archigen_projects') || '[]');
  } catch {
    return [];
  }
};

const saveLocalProjects = (projects) => {
  localStorage.setItem('archigen_projects', JSON.stringify(projects));
};

const getLocalUser = () => {
  try {
    return JSON.parse(localStorage.getItem('archigen_user') || 'null');
  } catch {
    return null;
  }
};

const saveLocalUser = (user) => {
  localStorage.setItem('archigen_user', JSON.stringify(user));
};

// Auth API with Fallback
export const authAPI = {
  signup: async (data) => {
    try {
      return await api.post('/auth/signup', data);
    } catch {
      const user = {
        _id: `user-${Date.now()}`,
        name: data.name || 'Kanha Sharma',
        email: data.email,
        generationsUsed: 1,
        generationsLimit: 50,
      };
      const token = `local-token-${Date.now()}`;
      saveLocalUser(user);
      localStorage.setItem('archigen_token', token);
      return { data: { user, token } };
    }
  },

  login: async (data) => {
    try {
      return await api.post('/auth/login', data);
    } catch {
      let user = getLocalUser();
      if (!user) {
        user = {
          _id: `user-${Date.now()}`,
          name: data.name || 'Kanha Sharma',
          email: data.email || 'kanhasharma@gmail.com',
          generationsUsed: 1,
          generationsLimit: 50,
        };
        saveLocalUser(user);
      }
      const token = `local-token-${Date.now()}`;
      localStorage.setItem('archigen_token', token);
      return { data: { user, token } };
    }
  },

  getMe: async () => {
    try {
      return await api.get('/auth/me');
    } catch {
      let user = getLocalUser();
      if (!user) {
        user = {
          _id: `user-${Date.now()}`,
          name: 'Kanha Sharma',
          email: 'kanhasharma@gmail.com',
          generationsUsed: getLocalProjects().length,
          generationsLimit: 50,
        };
        saveLocalUser(user);
      } else {
        user.generationsUsed = getLocalProjects().length;
      }
      return { data: { user } };
    }
  },

  update: async (data) => {
    try {
      return await api.put('/auth/update', data);
    } catch {
      let user = getLocalUser() || {};
      user = { ...user, ...data };
      saveLocalUser(user);
      return { data: { user } };
    }
  },
};

// Architecture API with Fallback
export const architectureAPI = {
  generate: async (data) => {
    try {
      return await api.post('/architecture/generate', data);
    } catch {
      const architecture = generateLocalArchitecture(data.requirement, data.title);
      const diagram = buildDiagramFromArchitecture(architecture);
      
      const newProject = {
        _id: `proj-${Date.now()}`,
        title: architecture.title,
        requirement: data.requirement,
        architecture,
        diagram,
        status: 'completed',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const projects = getLocalProjects();
      projects.unshift(newProject);
      saveLocalProjects(projects);

      const user = getLocalUser();
      if (user) {
        user.generationsUsed = (user.generationsUsed || 0) + 1;
        saveLocalUser(user);
      }

      return { data: { message: 'Architecture generated successfully', project: newProject } };
    }
  },

  get: async (projectId) => {
    try {
      return await api.get(`/architecture/${projectId}`);
    } catch {
      const projects = getLocalProjects();
      const project = projects.find((p) => p._id === projectId);
      if (project) {
        return { data: { project } };
      }
      // If project not found in local storage, generate default on the fly
      const architecture = generateLocalArchitecture('Cloud Microservices Architecture', 'System');
      const diagram = buildDiagramFromArchitecture(architecture);
      const fallbackProj = {
        _id: projectId,
        title: architecture.title,
        requirement: 'Cloud Microservices Architecture',
        architecture,
        diagram,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };
      return { data: { project: fallbackProj } };
    }
  },

  updateDiagram: async (projectId, data) => {
    try {
      return await api.put(`/architecture/${projectId}/diagram`, data);
    } catch {
      const projects = getLocalProjects();
      const idx = projects.findIndex((p) => p._id === projectId);
      if (idx !== -1) {
        projects[idx].diagram = {
          ...projects[idx].diagram,
          nodes: data.nodes || projects[idx].diagram.nodes,
          edges: data.edges || projects[idx].diagram.edges,
        };
        projects[idx].updatedAt = new Date().toISOString();
        saveLocalProjects(projects);
        return { data: { message: 'Diagram updated', diagram: projects[idx].diagram } };
      }
      return { data: { message: 'Diagram updated' } };
    }
  },
};

// Projects API with Fallback
export const projectsAPI = {
  list: async (params) => {
    try {
      return await api.get('/projects', { params });
    } catch {
      const projects = getLocalProjects();
      return { data: { projects } };
    }
  },

  get: async (id) => {
    try {
      return await api.get(`/projects/${id}`);
    } catch {
      const projects = getLocalProjects();
      const project = projects.find((p) => p._id === id);
      return { data: { project } };
    }
  },

  update: async (id, data) => {
    try {
      return await api.put(`/projects/${id}`, data);
    } catch {
      const projects = getLocalProjects();
      const idx = projects.findIndex((p) => p._id === id);
      if (idx !== -1) {
        projects[idx] = { ...projects[idx], ...data };
        saveLocalProjects(projects);
        return { data: { project: projects[idx] } };
      }
      return { data: { project: data } };
    }
  },

  delete: async (id) => {
    try {
      return await api.delete(`/projects/${id}`);
    } catch {
      let projects = getLocalProjects();
      projects = projects.filter((p) => p._id !== id);
      saveLocalProjects(projects);
      return { data: { message: 'Project deleted' } };
    }
  },
};

export default api;
