import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Briefcase, Loader2, Target, Lightbulb, ChevronRight, AlertTriangle,
  FileSearch, ArrowRight,
} from 'lucide-react';
import { useResumeStore } from '../stores/resumeStore';
import { useAI } from '../hooks/useAI';
import { toast } from '../stores/toastStore';
import { PageSkeleton } from '../components/ui/Skeleton';
import type { MatchResult } from '../types/ai';

const dimLabels: Record<string, string> = {
  skills: '技能匹配',
  experience: '经验匹配',
  education: '教育匹配',
  projects: '项目经验',
  soft_skills: '软技能',
};

const impConfig: Record<string, string> = {
  high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
};

export default function JobMatch() {
  const { resumes, loading: resumesLoading, fetchList } = useResumeStore();
  const { matchAnalyze, selectedModel } = useAI();
  const navigate = useNavigate();

  const [selectedId, setSelectedId] = useState('');
  const [jd, setJd] = useState('');
  const [result, setResult] = useState<MatchResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchList(); }, [fetchList]);

  const handleAnalyze = async () => {
    if (!selectedId || !jd.trim()) return;
    setAnalyzing(true);
    setError('');
    setResult(null);
    try {
      const r = await matchAnalyze(selectedId, jd.trim());
      setResult(r);
      toast('success', `匹配分析完成，匹配度 ${r.match_score}%`);
    } catch (e: any) {
      const msg = e.response?.status === 503
        ? 'AI 服务未配置，请在 backend/.env 中设置 API Key'
        : e.response?.data?.detail || '匹配分析失败';
      setError(msg);
      toast('error', msg);
    } finally {
      setAnalyzing(false);
    }
  };

  const scoreColor = (s: number) =>
    s >= 80 ? 'text-green-600 dark:text-green-400' : s >= 60 ? 'text-yellow-600 dark:text-yellow-400' : 'text-red-600 dark:text-red-400';
  const scoreRing = (s: number) =>
    s >= 80 ? 'stroke-green-500' : s >= 60 ? 'stroke-yellow-500' : 'stroke-red-500';

  const dimBarColor = (s: number) =>
    s >= 80 ? 'bg-green-500' : s >= 60 ? 'bg-yellow-500' : 'bg-red-500';

  if (resumesLoading) return <PageSkeleton rows={2} />;

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Briefcase size={24} className="text-blue-600" />
          岗位匹配分析
        </h2>
        <p className="text-slate-500 mt-1">将简历与目标职位深度比对，找到差距和提升方向</p>
      </div>

      {/* Input panel */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 mb-6 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2 block">选择简历</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
            >
              <option value="">选择一份简历...</option>
              {resumes.map((r) => (
                <option key={r.id} value={r.id}>{r.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2 block">职位描述 (JD)</label>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows={4}
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm resize-y outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
              placeholder="粘贴目标职位的完整描述..."
            />
          </div>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={!selectedId || !jd.trim() || analyzing}
          className="mt-4 w-full py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-medium disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm"
        >
          {analyzing ? (
            <><Loader2 size={18} className="animate-spin" />分析中...</>
          ) : (
            <><FileSearch size={18} />开始匹配分析</>
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-sm text-red-600 dark:text-red-400 mb-6 flex items-start gap-3">
          <AlertTriangle size={16} className="flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">分析失败</p>
            <p className="text-red-500 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* No result yet */}
      {!result && !analyzing && !error && (
        <div className="text-center py-16">
          <Target size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
          <p className="text-slate-500 mb-2">选择简历并粘贴职位描述，点击分析</p>
          <p className="text-sm text-slate-400">AI 将从 5 个维度分析你与该岗位的匹配程度</p>
        </div>
      )}

      {analyzing && !result && (
        <div className="space-y-6 animate-pulse">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center">
            <div className="w-20 h-20 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-4" />
            <div className="h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded mx-auto" />
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Match Score */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 text-center shadow-sm">
            <p className="text-sm text-slate-500 mb-3">匹配度</p>
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-36 h-36 transform -rotate-90">
                <circle cx="72" cy="72" r="64" fill="none" stroke="currentColor" className="text-slate-100 dark:text-slate-700" strokeWidth="10" />
                <circle cx="72" cy="72" r="64" fill="none" className={scoreRing(result.match_score)} strokeWidth="10"
                  strokeDasharray={`${(result.match_score / 100) * 402} 402`} strokeLinecap="round" opacity="0.9" />
              </svg>
              <span className={`absolute text-4xl font-bold ${scoreColor(result.match_score)}`}>
                {result.match_score}%
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-3">
              模型: {result.model_used} · Token: {result.tokens_used}
            </p>
          </div>

          {/* Dimensions */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {Object.entries(result.dimensions).map(([key, val]) => (
              <div key={key} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-sm text-center">
                <h4 className="text-xs font-medium text-slate-500 mb-2">{dimLabels[key] || key}</h4>
                <p className={`text-xl font-bold ${scoreColor(val.score)}`}>{val.score}<span className="text-xs font-normal">分</span></p>
                <div className="mt-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5">
                  <div className={`h-1.5 rounded-full ${dimBarColor(val.score)}`} style={{ width: `${val.score}%` }} />
                </div>
                {val.missing.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1 justify-center">
                    {val.missing.slice(0, 3).map((m, i) => (
                      <span key={i} className="px-1.5 py-0.5 text-[10px] bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded">
                        {m}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Gap Analysis */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-4">
              <Target size={18} className="text-orange-500" />差距分析
            </h3>
            <div className="space-y-3">
              {result.gap_analysis.map((gap, i) => (
                <div key={i} className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{gap.gap}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${impConfig[gap.importance]}`}>
                      {gap.importance === 'high' ? '重要' : gap.importance === 'medium' ? '中等' : '建议'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">{gap.suggestion}</p>
                  <p className="text-xs text-slate-400 mt-1">预计填补: {gap.time_to_fill}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Improvement Plan */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-4">
              <Lightbulb size={18} className="text-blue-500" />改进计划
            </h3>
            <div className="space-y-2">
              {result.improvement_plan.map((plan, i) => (
                <div
                  key={i}
                  onClick={() => navigate(`/editor?id=${selectedId}`)}
                  className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-700/50 cursor-pointer hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50/30 dark:hover:bg-blue-900/10 transition group"
                >
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center flex-shrink-0 font-medium">
                    {plan.priority}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{plan.action}</p>
                    <p className="text-xs text-slate-500">
                      编辑「{plan.section_to_edit}」· 预计 +{plan.expected_score_gain} 分
                    </p>
                  </div>
                  <ChevronRight size={16} className="text-slate-300 group-hover:text-blue-500 transition-colors flex-shrink-0" />
                </div>
              ))}
            </div>
          </div>

          {/* Competitive Analysis */}
          {result.competitive_analysis && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 text-sm text-blue-700 dark:text-blue-300">
              💬 {result.competitive_analysis}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
