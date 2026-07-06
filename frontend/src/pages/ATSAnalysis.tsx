import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp, AlertTriangle, CheckCircle, Loader2, Target, Zap,
  ArrowRight, BarChart3, FileSearch,
} from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Radar, ResponsiveContainer, Tooltip,
} from 'recharts';
import { useResumeStore } from '../stores/resumeStore';
import { useAI } from '../hooks/useAI';
import { toast } from '../stores/toastStore';
import { PageSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import type { ATSResult } from '../types/ai';

const dimensionLabels: Record<string, string> = {
  keywords: '关键词',
  format: '格式兼容',
  completeness: '完整性',
  quantification: '量化度',
  language: '语言专业度',
  length: '篇幅控制',
};

const severityConfig = {
  high: { label: '严重', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  medium: { label: '中等', cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  low: { label: '建议', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
};

export default function ATSAnalysis() {
  const { resumes, loading: resumesLoading, fetchList } = useResumeStore();
  const { atsAnalyze, selectedModel } = useAI();
  const navigate = useNavigate();

  const [selectedId, setSelectedId] = useState('');
  const [result, setResult] = useState<ATSResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { fetchList(); }, [fetchList]);

  const handleAnalyze = async () => {
    if (!selectedId) return;
    setAnalyzing(true);
    setError('');
    setResult(null);
    try {
      const r = await atsAnalyze(selectedId);
      setResult(r);
      toast('success', `分析完成，总分 ${r.overall_score}`);
    } catch (e: any) {
      const msg = e.response?.status === 503
        ? 'AI 服务未配置，请在 backend/.env 中设置 API Key'
        : e.response?.data?.detail || '分析失败，请重试';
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

  const radarData = result
    ? Object.entries(result.dimensions).map(([k, v]) => ({
        dimension: dimensionLabels[k] || k,
        score: v.score,
      }))
    : [];

  // ── Loading ──
  if (resumesLoading) return <PageSkeleton rows={3} />;

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <FileSearch size={24} className="text-blue-600" />
          ATS 评分分析
        </h2>
        <p className="text-slate-500 mt-1">分析简历在招聘系统中的竞争力，获取具体改进建议</p>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 mb-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="flex-1 px-3 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
          >
            <option value="">选择一份简历开始分析...</option>
            {resumes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title} {r.ats_score != null ? `(上次: ${r.ats_score}分)` : ''}
              </option>
            ))}
          </select>
          <button
            onClick={handleAnalyze}
            disabled={!selectedId || analyzing}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm disabled:opacity-50 flex items-center justify-center gap-2 min-w-[140px] shadow-sm"
          >
            {analyzing ? (
              <><Loader2 size={16} className="animate-spin" />分析中...</>
            ) : (
              <><TrendingUp size={16} />开始分析</>
            )}
          </button>
        </div>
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

      {/* Empty state before analysis */}
      {!result && !analyzing && !error && (
        <div className="text-center py-16">
          <BarChart3 size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
          <p className="text-slate-500 mb-2">选择一份简历，然后点击「开始分析」</p>
          <p className="text-sm text-slate-400">AI 将从 6 个维度评估你的简历 ATS 通过率</p>
        </div>
      )}

      {/* Analyzing skeleton */}
      {analyzing && !result && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center animate-pulse">
            <div className="w-20 h-20 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-4" />
            <div className="h-4 w-48 bg-slate-200 dark:bg-slate-700 rounded mx-auto mb-2" />
            <div className="h-3 w-64 bg-slate-100 dark:bg-slate-700 rounded mx-auto" />
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Overall Score Card */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 text-center shadow-sm">
            <p className="text-sm text-slate-500 mb-3">总体 ATS 评分</p>
            <div className="relative inline-flex items-center justify-center">
              <svg className="w-36 h-36 transform -rotate-90">
                <circle cx="72" cy="72" r="64" fill="none" stroke="currentColor" className="text-slate-100 dark:text-slate-700" strokeWidth="10" />
                <circle
                  cx="72" cy="72" r="64" fill="none"
                  className={scoreRing(result.overall_score)}
                  strokeWidth="10"
                  strokeDasharray={`${(result.overall_score / 100) * 402} 402`}
                  strokeLinecap="round"
                  opacity="0.9"
                />
              </svg>
              <span className={`absolute text-4xl font-bold ${scoreColor(result.overall_score)}`}>
                {result.overall_score}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-3">
              模型: {result.model_used} · Token: {result.tokens_used}
            </p>
            <button
              onClick={() => navigate(`/editor?id=${selectedId}`)}
              className="mt-3 inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline font-medium"
            >
              去修改 <ArrowRight size={14} />
            </button>
          </div>

          {/* Radar Chart */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-2">各维度得分</h3>
            <ResponsiveContainer width="100%" height={340}>
              <RadarChart data={radarData}>
                <PolarGrid strokeDasharray="3 3" opacity={0.3} />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip />
                <Radar dataKey="score" stroke="#2563eb" fill="#2563eb" fillOpacity={0.15} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Dimensions Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(result.dimensions).map(([key, val]) => (
              <div key={key} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-sm">
                <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  {dimensionLabels[key] || key}
                </h4>
                <p className={`text-2xl font-bold mt-1 ${scoreColor(val.score)}`}>{val.score}</p>
                <div className="mt-2 w-full bg-slate-100 dark:bg-slate-700 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${val.score >= 80 ? 'bg-green-500' : val.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                    style={{ width: `${val.score}%` }}
                  />
                </div>
                {val.gaps.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {val.gaps.map((g, i) => (
                      <li key={i} className="text-xs text-red-500 flex items-start gap-1">
                        <AlertTriangle size={10} className="mt-0.5 flex-shrink-0" />{g}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          {/* Top Issues */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-4">
              <Zap size={18} className="text-orange-500" />
              关键问题清单
            </h3>
            <div className="space-y-3">
              {result.top_issues.map((issue, i) => (
                <div key={i} className="flex gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-100 dark:border-slate-700/50">
                  <span className={`px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0 h-fit ${severityConfig[issue.severity].cls}`}>
                    {severityConfig[issue.severity].label}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{issue.issue}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{issue.suggestion}</p>
                  </div>
                  <button
                    onClick={() => navigate(`/editor?id=${selectedId}`)}
                    className="text-xs text-blue-600 hover:underline flex-shrink-0 mt-1"
                  >
                    去修改
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Keywords Cloud */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 shadow-sm">
            <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-4">
              <Target size={18} className="text-blue-500" />
              检测到的关键词
            </h3>
            <div className="flex flex-wrap gap-2">
              {result.keyword_cloud.map((kw, i) => (
                <span key={i} className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-sm rounded-full border border-blue-100 dark:border-blue-800">
                  {kw}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
