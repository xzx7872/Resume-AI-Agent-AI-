export interface OptimizeRequest {
  section_content: string;
  section_type: string;
  model?: string;
}

export interface OptimizeResponse {
  optimized_text: string;
  changes: ChangeItem[];
  score_before?: number;
  score_after?: number;
  tips?: string[];
  model_used: string;
  tokens_used: number;
}

export interface ChangeItem {
  before: string;
  after: string;
  reason: string;
}

export interface ChatRequest {
  resume_id: string;
  message: string;
  history: ChatMessage[];
  model?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ATSResult {
  overall_score: number;
  dimensions: Record<string, {
    score: number;
    strengths: string[];
    gaps: string[];
  }>;
  top_issues: Issue[];
  keyword_cloud: string[];
  ats_tips: string[];
  model_used?: string;
  tokens_used?: number;
}

export interface Issue {
  severity: 'high' | 'medium' | 'low';
  section: string;
  issue: string;
  suggestion: string;
}

export interface MatchResult {
  match_score: number;
  dimensions: Record<string, {
    score: number;
    matched: string[];
    missing: string[];
  }>;
  gap_analysis: GapItem[];
  improvement_plan: PlanItem[];
  competitive_analysis: string;
  model_used?: string;
  tokens_used?: number;
}

export interface GapItem {
  gap: string;
  importance: 'high' | 'medium' | 'low';
  suggestion: string;
  time_to_fill: string;
}

export interface PlanItem {
  priority: number;
  action: string;
  section_to_edit: string;
  expected_score_gain: number;
}
