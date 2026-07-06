import { create } from 'zustand';
import type { Resume, ResumeBrief, PersonalInfo, ResumeSection } from '../types/resume';
import { resumeService } from '../services/resumeService';
import { emptyPersonalInfo } from '../types/resume';

interface ResumeState {
  resumes: ResumeBrief[];
  current: Resume | null;
  loading: boolean;
  error: string | null;

  fetchList: () => Promise<void>;
  fetchOne: (id: string) => Promise<void>;
  create: (title?: string) => Promise<Resume>;
  update: (id: string, data: Partial<Resume>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  updateSection: (index: number, section: ResumeSection) => void;
  addSection: () => void;
  removeSection: (index: number) => void;
  updatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  setCurrent: (resume: Resume | null) => void;
}

export const useResumeStore = create<ResumeState>((set, get) => ({
  resumes: [],
  current: null,
  loading: false,
  error: null,

  fetchList: async () => {
    set({ loading: true, error: null });
    try {
      const resumes = await resumeService.list();
      set({ resumes, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  fetchOne: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const resume = await resumeService.get(id);
      set({ current: resume, loading: false });
    } catch (e: any) {
      set({ error: e.message, loading: false });
    }
  },

  create: async (title?: string) => {
    const resume = await resumeService.create({
      title: title || '未命名简历',
      personal_info: emptyPersonalInfo,
      sections: [],
      template_id: 'modern',
    });
    set(s => ({ resumes: [{
      id: resume.id,
      title: resume.title,
      ats_score: null,
      updated_at: resume.updated_at,
    }, ...s.resumes], current: resume }));
    return resume;
  },

  update: async (id: string, data: Partial<Resume>) => {
    const resume = await resumeService.update(id, data as any);
    set({ current: resume });
  },

  remove: async (id: string) => {
    await resumeService.delete(id);
    set(s => ({
      resumes: s.resumes.filter(r => r.id !== id),
      current: s.current?.id === id ? null : s.current,
    }));
  },

  updateSection: (index: number, section: ResumeSection) => {
    const current = get().current;
    if (!current) return;
    const sections = [...current.sections];
    sections[index] = section;
    set({ current: { ...current, sections } });
  },

  addSection: () => {
    const current = get().current;
    if (!current) return;
    const sections = [
      ...current.sections,
      {
        type: 'custom',
        title: '新模块',
        content: '',
        order: current.sections.length,
      },
    ];
    set({ current: { ...current, sections } });
  },

  removeSection: (index: number) => {
    const current = get().current;
    if (!current) return;
    const sections = current.sections.filter((_, i) => i !== index);
    set({ current: { ...current, sections } });
  },

  updatePersonalInfo: (info: Partial<PersonalInfo>) => {
    const current = get().current;
    if (!current) return;
    set({
      current: {
        ...current,
        personal_info: { ...current.personal_info, ...info },
      },
    });
  },

  setCurrent: (resume) => set({ current: resume }),
}));
