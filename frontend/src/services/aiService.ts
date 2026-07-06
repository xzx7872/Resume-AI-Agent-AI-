import api from './api';
import type {
  OptimizeRequest,
  OptimizeResponse,
  ChatRequest,
  ATSResult,
  MatchResult,
} from '../types/ai';

export const aiService = {
  getModels: () =>
    api.get<{ models: string[]; default: string }>('/ai/models').then(r => r.data),

  optimize: (data: OptimizeRequest) =>
    api.post<OptimizeResponse>('/ai/optimize', data).then(r => r.data),

  atsAnalyze: (resumeId: string, model?: string) =>
    api.post<ATSResult>('/ats/analyze', { resume_id: resumeId, model }).then(r => r.data),

  matchAnalyze: (resumeId: string, jobDescription: string, model?: string) =>
    api.post<MatchResult>('/match/analyze', {
      resume_id: resumeId,
      job_description: jobDescription,
      model,
    }).then(r => r.data),

  exportPdfUrl: (resumeId: string) => `/api/export/${resumeId}/pdf`,
};
