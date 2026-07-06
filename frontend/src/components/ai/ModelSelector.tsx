import { useAIStore } from '../../stores/aiStore';

const modelLabels: Record<string, string> = {
  'claude-opus-4-8': 'Claude Opus (最强)',
  'claude-sonnet-5': 'Claude Sonnet (推荐)',
  'claude-haiku-4-5': 'Claude Haiku (快速)',
  'gpt-4o': 'GPT-4o',
  'gpt-4o-mini': 'GPT-4o Mini',
};

export default function ModelSelector() {
  const { selectedModel, availableModels, setModel } = useAIStore();

  return (
    <div className="px-4 py-2">
      <label className="text-xs text-slate-400 block mb-1.5">AI 模型</label>
      <select
        value={selectedModel}
        onChange={e => setModel(e.target.value)}
        className="w-full px-2.5 py-1.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:border-blue-500 transition"
      >
        {availableModels.map(m => (
          <option key={m} value={m}>
            {modelLabels[m] || m}
          </option>
        ))}
      </select>
    </div>
  );
}
