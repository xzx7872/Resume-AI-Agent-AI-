import { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, Trash2, Loader2 } from 'lucide-react';
import type { ResumeSection } from '../../types/resume';

interface Props {
  section: ResumeSection;
  index: number;
  onChange: (index: number, section: ResumeSection) => void;
  onRemove: (index: number) => void;
  onAIEnhance: (content: string, type: string) => void;
  aiLoading: boolean;
}

const sectionTypeOptions = [
  { value: 'summary', label: '个人总结' },
  { value: 'experience', label: '工作经历' },
  { value: 'education', label: '教育背景' },
  { value: 'skills', label: '技能专长' },
  { value: 'projects', label: '项目经验' },
  { value: 'custom', label: '自定义' },
];

export default function SectionPanel({
  section,
  index,
  onChange,
  onRemove,
  onAIEnhance,
  aiLoading,
}: Props) {
  const [collapsed, setCollapsed] = useState(false);

  const wordCount = section.content.trim().split(/\s+/).filter(Boolean).length;
  const charCount = section.content.length;

  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700/50">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition rounded"
        >
          {collapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
        </button>

        <input
          type="text"
          value={section.title}
          onChange={(e) => onChange(index, { ...section, title: e.target.value })}
          className="flex-1 bg-transparent font-medium text-sm outline-none text-slate-700 dark:text-slate-200 min-w-0"
          placeholder="模块标题"
        />

        {/* Type selector */}
        <select
          value={section.type}
          onChange={(e) => onChange(index, { ...section, type: e.target.value })}
          className="text-xs bg-transparent border border-slate-200 dark:border-slate-600 rounded-md px-2 py-1 outline-none text-slate-500 dark:text-slate-400"
        >
          {sectionTypeOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <button
          onClick={() => onAIEnhance(section.content, section.type)}
          disabled={aiLoading || !section.content.trim()}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {aiLoading ? (
            <Loader2 size={12} className="animate-spin" />
          ) : (
            <Sparkles size={12} />
          )}
          AI 优化
        </button>

        <button
          onClick={() => onRemove(index)}
          className="p-1 text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition rounded"
          title="删除模块"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Content */}
      {!collapsed && (
        <>
          <textarea
            value={section.content}
            onChange={(e) => onChange(index, { ...section, content: e.target.value })}
            className="w-full min-h-[140px] resize-y bg-transparent outline-none text-sm leading-relaxed placeholder-slate-400 dark:placeholder-slate-500 px-4 py-3 text-slate-700 dark:text-slate-200"
            placeholder="在此输入内容... 完成后可以点击「AI 优化」按钮让 AI 帮你润色。"
          />
          {/* Footer stats */}
          <div className="px-4 py-2 border-t border-slate-100 dark:border-slate-700/50 flex items-center gap-3 text-xs text-slate-400">
            <span>{charCount} 字符</span>
            <span>·</span>
            <span>{wordCount} 词</span>
          </div>
        </>
      )}
    </div>
  );
}
