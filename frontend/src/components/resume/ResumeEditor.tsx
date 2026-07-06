import { useState } from 'react';
import { Plus, Save, Sparkles, Loader2 } from 'lucide-react';
import SectionPanel from './SectionPanel';
import { useResumeStore } from '../../stores/resumeStore';
import { toast } from '../../stores/toastStore';

interface Props {
  onAIEnhance: (content: string, type: string, index: number) => void;
  aiLoading: boolean;
  optimizingIndex: number | null;
}

export default function ResumeEditor({ onAIEnhance, aiLoading, optimizingIndex }: Props) {
  const { current, updateSection, addSection, removeSection, updatePersonalInfo, update } = useResumeStore();
  const [saving, setSaving] = useState(false);

  if (!current) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      await update(current.id, current);
      toast('success', '简历已保存');
    } catch {
      toast('error', '保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const personal = current.personal_info;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Personal Info Card */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-5 shadow-sm">
        <h3 className="font-semibold text-sm mb-4 text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <span className="w-1.5 h-4 bg-blue-600 rounded-full" />
          个人信息
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {[
            ['name', '姓名', 'text'],
            ['email', '邮箱', 'email'],
            ['phone', '电话', 'tel'],
            ['linkedin', 'LinkedIn', 'url'],
            ['website', '个人网站', 'url'],
            ['location', '所在地', 'text'],
          ].map(([key, label, type]) => (
            <div key={key}>
              <label className="text-xs text-slate-400 mb-1 block">{label}</label>
              <input
                type={type}
                value={(personal as Record<string, string>)[key] || ''}
                onChange={(e) => updatePersonalInfo({ [key]: e.target.value })}
                className="w-full mt-0.5 px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                placeholder={label}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Title + Save */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={current.title}
          onChange={(e) => update(current.id, { ...current, title: e.target.value })}
          className="flex-1 text-xl font-bold bg-transparent outline-none text-slate-900 dark:text-white placeholder-slate-400"
          placeholder="简历标题"
        />
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium disabled:opacity-50 shadow-sm"
        >
          <Save size={14} />
          {saving ? '保存中...' : '保存'}
        </button>
      </div>

      {/* Sections */}
      {current.sections.map((s, i) => (
        <SectionPanel
          key={i}
          section={s}
          index={i}
          onChange={(idx, sec) => updateSection(idx, sec)}
          onRemove={(idx) => {
            updateSection(idx, { ...current.sections[idx], content: '' });
            removeSection(idx);
          }}
          onAIEnhance={(content, type) => onAIEnhance(content, type, i)}
          aiLoading={aiLoading && optimizingIndex === i}
        />
      ))}

      {/* Empty state for no sections */}
      {current.sections.length === 0 && (
        <div className="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
          <p className="text-slate-400 text-sm mb-4">还没有添加简历模块</p>
          <button
            onClick={addSection}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
          >
            <Plus size={14} />添加第一个模块
          </button>
        </div>
      )}

      {/* Add Section */}
      {current.sections.length > 0 && (
        <button
          onClick={addSection}
          className="w-full py-3 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl text-slate-400 hover:text-blue-500 hover:border-blue-400 transition text-sm font-medium flex items-center justify-center gap-2"
        >
          <Plus size={16} />
          添加模块
        </button>
      )}
    </div>
  );
}
