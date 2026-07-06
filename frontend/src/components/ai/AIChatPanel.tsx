import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import ModelSelector from './ModelSelector';
import { useAIStore } from '../../stores/aiStore';
import { useSSE } from '../../hooks/useSSE';

interface Props {
  resumeId: string;
}

export default function AIChatPanel({ resumeId }: Props) {
  const { chatHistory, addMessage, streaming, streamContent, selectedModel } = useAIStore();
  const { streamChat } = useSSE();
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, streamContent]);

  const handleSend = async () => {
    if (!input.trim() || streaming) return;
    const msg = input.trim();
    setInput('');
    addMessage({ role: 'user', content: msg });
    await streamChat(resumeId, msg, chatHistory, selectedModel);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <Bot size={18} className="text-blue-600" />
          <span className="font-semibold text-sm">AI 顾问</span>
        </div>
      </div>
      <ModelSelector />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {chatHistory.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : ''}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Bot size={14} className="text-blue-600" />
              </div>
            )}
            <div
              className={`max-w-[85%] px-3 py-2 rounded-xl text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-sm'
                  : 'bg-slate-100 dark:bg-slate-800 rounded-tl-sm'
              }`}
            >
              {msg.content}
            </div>
            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                <User size={14} />
              </div>
            )}
          </div>
        ))}

        {/* Streaming content */}
        {streamContent && (
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Bot size={14} className="text-blue-600" />
            </div>
            <div className="max-w-[85%] px-3 py-2 rounded-xl rounded-tl-sm bg-slate-100 dark:bg-slate-800 text-sm leading-relaxed">
              {streamContent}
              <span className="inline-block w-1.5 h-4 bg-blue-600 animate-pulse ml-0.5 align-middle" />
            </div>
          </div>
        )}

        {streaming && !streamContent && (
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Bot size={14} className="text-blue-600" />
            </div>
            <div className="px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl rounded-tl-sm">
              <Loader2 size={16} className="animate-spin text-slate-400" />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-700">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={2}
            placeholder="输入问题，如：优化我的工作经历..."
            className="flex-1 px-3 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg resize-none outline-none focus:border-blue-500 transition"
            disabled={streaming}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || streaming}
            className="self-end p-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex-shrink-0"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
