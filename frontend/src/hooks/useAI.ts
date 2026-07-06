import { useEffect } from 'react';
import { useAIStore } from '../stores/aiStore';
import { aiService } from '../services/aiService';
import type { OptimizeResponse, ATSResult, MatchResult } from '../types/ai';

export function useAI() {
  const store = useAIStore();

  useEffect(() => { store.fetchModels(); }, []);

  const optimize = async (
    content: string,
    sectionType: string,
    model?: string,
  ): Promise<OptimizeResponse> => {
    return aiService.optimize({
      section_content: content,
      section_type: sectionType,
      model: model || store.selectedModel,
    });
  };

  const atsAnalyze = async (resumeId: string, model?: string): Promise<ATSResult> => {
    return aiService.atsAnalyze(resumeId, model || store.selectedModel);
  };

  const matchAnalyze = async (
    resumeId: string,
    jobDescription: string,
    model?: string,
  ): Promise<MatchResult> => {
    return aiService.matchAnalyze(resumeId, jobDescription, model || store.selectedModel);
  };

  return {
    ...store,
    optimize,
    atsAnalyze,
    matchAnalyze,
  };
}
