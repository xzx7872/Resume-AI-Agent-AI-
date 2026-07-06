export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  website: string;
  location: string;
}

export interface ResumeSection {
  type: string;
  title: string;
  content: string;
  order: number;
}

export interface Resume {
  id: string;
  title: string;
  personal_info: PersonalInfo;
  sections: ResumeSection[];
  template_id: string;
  ats_score: number | null;
  created_at: string;
  updated_at: string;
}

export interface ResumeBrief {
  id: string;
  title: string;
  ats_score: number | null;
  updated_at: string;
}

export interface ResumeCreate {
  title: string;
  personal_info: PersonalInfo;
  sections: ResumeSection[];
  template_id: string;
}

export const emptyPersonalInfo: PersonalInfo = {
  name: '', email: '', phone: '', linkedin: '', website: '', location: '',
};

export const sectionTypes: Record<string, string> = {
  summary: '个人总结',
  experience: '工作经历',
  education: '教育背景',
  skills: '技能专长',
  projects: '项目经验',
  custom: '自定义',
};
