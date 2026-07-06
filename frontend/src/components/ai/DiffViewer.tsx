import { Check, X, Sparkles, ArrowRight, Lightbulb, Loader2 } from 'lucide-react';
import type { ChangeItem } from '../../types/ai';

interface Props {
  originalText: string;
  optimized: string;
  changes: ChangeItem[];
  scoreBefore?: number;
  scoreAfter?: number;
  tips?: string[];
  onAccept: () => void;
  onReject: () => void;
  loading: boolean;
}

export default function DiffViewer({
  originalText,
  optimized,
  changes,
  scoreBefore,
  scoreAfter,
  tips,
  onAccept,
  onReject,
  loading,
}: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex-shrink-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
              <Sparkles size={20} className="text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">AI 优化建议</h3>
              <p className="text-xs text-slate-500">
                {changes.length} 处改动 · 请选择接受或拒绝
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onReject}
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition text-sm font-medium text-slate-600 dark:text-slate-300"
            >
              <X size={14} />拒绝
            </button>
            <button
              onClick={onAccept}
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium shadow-sm disabled:opacity-50"
            >
              {loading ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              接受并应用
            </button>
          </div>
        </div>

        {/* Score bar */}
        {(scoreBefore != null || scoreAfter != null) && (
          <div className="flex-shrink-0 px-6 py-3 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/10 dark:to-green-900/10 flex items-center gap-3 text-sm">
            <span className="text-slate-500">内容评分</span>
            <div className="flex items-center gap-2 font-semibold">
              <span className="text-slate-600">{scoreBefore ?? '-'}</span>
              <ArrowRight size={14} className="text-green-600" />
              <span className="text-green-600 text-lg">{scoreAfter ?? '-'}</span>
            </div>
            <span className="text-xs text-green-600 ml-auto">
              +{(scoreAfter ?? 0) - (scoreBefore ?? 0)} 分
            </span>
          </div>
        )}

        {/* Side by side diff */}
        <div className="flex-1 overflow-y-auto grid grid-cols-2 divide-x divide-slate-200 dark:divide-slate-700 min-h-0">
          <div className="p-5 bg-slate-50/50 dark:bg-slate-900/30">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">原文</h4>
            <pre className="text-sm leading-relaxed whitespace-pre-wrap font-sans text-slate-600 dark:text-slate-400">
              {originalText}
            </pre>
          </div>
          <div className="p-5 bg-green-50/20 dark:bg-green-900/5">
            <h4 className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-3">优化版</h4>
            <pre className="text-sm leading-relaxed whitespace-pre-wrap font-sans text-slate-800 dark:text-slate-200">
              {optimized}
            </pre>
          </div>
        </div>

        {/* Changes breakdown */}
        {changes.length > 0 && (
          <div className="flex-shrink-0 border-t border-slate-200 dark:border-slate-700 px-6 py-4 max-h-40 overflow-y-auto">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb size={14} className="text-yellow-500" />
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">改动明细</h4>
            </div>
            <div className="space-y-2">
              {changes.map((c, i) => (
                <div key={i} className="text-sm bg-slate-50 dark:bg-slate-900/50 rounded-lg p-3 border border-slate-100 dark:border-slate-700/50">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="line-through text-red-500 bg-red-50 dark:bg-red-900/20 px-1.5 py-0.5 rounded text-xs font-mono">
                      {c.before}
                    </span>
                    <ArrowRight size={12} className="text-slate-300 flex-shrink-0" />
                    <span className="text-green-600 bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 rounded text-xs font-mono">
                      {c.after}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5">{c.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        {tips && tips.length > 0 && (
          <div className="flex-shrink-0 border-t border-slate-200 dark:border-slate-700 px-6 py-3 bg-blue-50/50 dark:bg-blue-900/10">
            <p className="text-xs text-blue-600 dark:text-blue-400">
              💡 {tips[0]}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
