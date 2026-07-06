import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileEdit, Trash2, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import { useResumeStore } from '../stores/resumeStore';
import { toast } from '../stores/toastStore';
import { CardSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';

export default function Dashboard() {
  const { resumes, loading, error, fetchList, create, remove } = useResumeStore();
  const navigate = useNavigate();

  useEffect(() => { fetchList(); }, []);

  const onCreate = async () => {
    try {
      const resume = await create();
      toast('success', '简历已创建');
      navigate(`/editor?id=${resume.id}`);
    } catch {
      toast('error', '创建失败，请重试');
    }
  };

  const onDelete = async (id: string, title: string) => {
    if (!confirm(`确定要删除「${title}」吗？此操作不可撤销。`)) return;
    try {
      await remove(id);
      toast('success', `「${title}」已删除`);
    } catch {
      toast('error', '删除失败，请重试');
    }
  };

  const scoreBg = (s: number) =>
    s >= 80 ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
    s >= 60 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
    'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';

  // ── Loading ──
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="h-8 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-700 mb-2" />
        <div className="h-4 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700 mb-8" />
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  // ── Error ──
  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <EmptyState
          icon={<AlertTriangle size={28} className="text-red-400" />}
          title="加载失败"
          description={error}
          action={
            <button onClick={fetchList} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
              重试
            </button>
          }
        />
      </div>
    );
  }

  // ── Empty ──
  if (resumes.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">我的简历</h2>
            <p className="text-slate-500 mt-1">管理和优化你的简历</p>
          </div>
        </div>
        <EmptyState
          icon={<FileEdit size={28} className="text-slate-400" />}
          title="还没有简历"
          description="创建你的第一份简历，开始 AI 驱动的求职之旅"
          action={
            <button onClick={onCreate} className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-medium text-sm shadow-lg shadow-blue-600/20">
              <Plus size={16} />创建第一份简历
            </button>
          }
        />
      </div>
    );
  }

  // ── Data ──
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">我的简历</h2>
          <p className="text-slate-500 mt-1">
            {resumes.length} 份简历 · 平均 ATS {
              (() => {
                const scores = resumes.filter(r => r.ats_score != null).map(r => r.ats_score!);
                return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : '-';
              })()
            } 分
          </p>
        </div>
        <button
          onClick={onCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-medium text-sm shadow-lg shadow-blue-600/20"
        >
          <Plus size={16} />新建简历
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {resumes.map((r) => (
          <div
            key={r.id}
            onClick={() => navigate(`/editor?id=${r.id}`)}
            className="group bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-700 transition-all cursor-pointer"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-slate-900 dark:text-white truncate">{r.title}</h3>
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-400">
                  <Clock size={12} />
                  <span>{new Date(r.updated_at).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {r.ats_score != null && (
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${scoreBg(r.ats_score)}`}>
                    {r.ats_score} 分
                  </span>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(r.id, r.title); }}
                  className="p-1.5 text-slate-300 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition opacity-0 group-hover:opacity-100"
                  title="删除"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className="text-xs text-blue-600 dark:text-blue-400 font-medium group-hover:underline">
                编辑简历 →
              </span>
              {r.ats_score == null && (
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <TrendingUp size={12} />待分析
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
