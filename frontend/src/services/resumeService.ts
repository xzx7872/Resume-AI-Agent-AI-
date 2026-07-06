import api from './api';
import type { Resume, ResumeBrief, ResumeCreate } from '../types/resume';

export const resumeService = {
  list: () => api.get<ResumeBrief[]>('/resumes').then(r => r.data),

  get: (id: string) => api.get<Resume>(`/resumes/${id}`).then(r => r.data),

  create: (data: ResumeCreate) =>
    api.post<Resume>('/resumes', data).then(r => r.data),

  update: (id: string, data: Partial<ResumeCreate>) =>
    api.put<Resume>(`/resumes/${id}`, data).then(r => r.data),

  delete: (id: string) => api.delete(`/resumes/${id}`),
};
