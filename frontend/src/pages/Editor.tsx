import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import ResumeEditor from '../components/resume/ResumeEditor';
import AIChatPanel from '../components/ai/AIChatPanel';
import DiffViewer from '../components/ai/DiffViewer';
import { useResumeStore } from '../stores/resumeStore';
import { aiService } from '../services/aiService';
import { toast } from '../stores/toastStore';
import { useAIStore } from '../stores/aiStore';
import { EditorSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import { FileEdit } from 'lucide-react';
import type { OptimizeResponse } from '../types/ai';

export default function Editor() {
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get('id');

  const { current, loading, error, fetchOne, updateSection } = useResumeStore();
  const selectedModel = useAIStore((s) => s.selectedModel);

  const [aiLoading, setAiLoading] = useState(false);
  const [optimizingIndex, setOptimizingIndex] = useState<number | null>(null);
  const [diffModal, setDiffModal] = useState<{
    response: OptimizeResponse;
    sectionIndex: number;
  } | null>(null);

  useEffect(() => {
    if (resumeId) fetchOne(resumeId);
  }, [resumeId, fetchOne]);

  const handleAIEnhance = useCallback(
    async (content: string, type: string, index: number) => {
      setAiLoading(true);
      setOptimizingIndex(index);
      try {
        const result = await aiService.optimize({
          section_content: content,
          section_type: type,
          model: selectedModel,
        });
        setDiffModal({ response: result, sectionIndex: index });
        toast('info', 'AI 优化建议已生成，请查看对比');
      } catch (e: any) {
        const msg = e.response?.status === 503
          ? 'AI 服务未配置，请在 backend/.env 中设置 API Key'
          : e.response?.data?.detail || '优化失败，请重试';
        toast('error', msg);
      } finally {
        setAiLoading(false);
        setOptimizingIndex(null);
      }
    },
    [selectedModel],
  );

  const handleAcceptDiff = useCallback(() => {
    if (!diffModal || !current) return;
    const { response, sectionIndex } = diffModal;
    const section = current.sections[sectionIndex];
    if (section) {
      updateSection(sectionIndex, {
        ...section,
        content: response.optimized_text,
      });
      toast('success', '已应用 AI 优化');
    }
    setDiffModal(null);
  }, [diffModal, current, updateSection]);

  const handleRejectDiff = useCallback(() => {
    setDiffModal(null);
    toast('info', '已取消优化');
  }, []);

  // ── No resume selected ──
  if (!resumeId) {
    return (
      <EmptyState
        icon={<FileEdit size={28} className="text-slate-400" />}
        title="请选择一份简历"
        description="从仪表盘选择或创建一份简历开始编辑"
      />
    );
  }

  // ── Loading ──
  if (loading) return <EditorSkeleton />;

  // ── Error ──
  if (error) {
    return (
      <EmptyState
        title="加载失败"
        description={error}
        action={
          <button onClick={() => fetchOne(resumeId)} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium">
            重试
          </button>
        }
      />
    );
  }

  // ── Not found ──
  if (!current) {
    return (
      <EmptyState
        title="简历未找到"
        description="该简历可能已被删除"
      />
    );
  }

  return (
    <div className="flex h-full">
      {/* Editor area */}
      <div className="flex-1 p-6 overflow-y-auto">
        <ResumeEditor
          onAIEnhance={handleAIEnhance}
          aiLoading={aiLoading}
          optimizingIndex={optimizingIndex}
        />
      </div>

      {/* AI Chat side panel */}
      <div className="w-96 border-l border-slate-200 dark:border-slate-700 h-full hidden xl:block">
        <AIChatPanel resumeId={current.id} />
      </div>

      {/* Diff Modal */}
      {diffModal && current && (
        <DiffViewer
          originalText={current.sections[diffModal.sectionIndex]?.content || ''}
          optimized={diffModal.response.optimized_text}
          changes={diffModal.response.changes}
          scoreBefore={diffModal.response.score_before}
          scoreAfter={diffModal.response.score_after}
          tips={diffModal.response.tips}
          onAccept={handleAcceptDiff}
          onReject={handleRejectDiff}
          loading={false}
        />
      )}
    </div>
  );
}
