import { create } from 'zustand';
import type { ChatMessage } from '../types/ai';
import { aiService } from '../services/aiService';

interface AIState {
  selectedModel: string;
  availableModels: string[];
  chatHistory: ChatMessage[];
  streaming: boolean;
  streamContent: string;

  setModel: (model: string) => void;
  fetchModels: () => Promise<void>;
  addMessage: (msg: ChatMessage) => void;
  clearChat: () => void;
  setStreaming: (v: boolean) => void;
  appendStreamToken: (token: string) => void;
  flushStream: () => void;
}

export const useAIStore = create<AIState>((set, get) => ({
  selectedModel: 'claude-sonnet-5',
  availableModels: ['claude-sonnet-5', 'claude-haiku-4-5', 'gpt-4o'],
  chatHistory: [],
  streaming: false,
  streamContent: '',

  setModel: (model) => set({ selectedModel: model }),

  fetchModels: async () => {
    try {
      const data = await aiService.getModels();
      set({ availableModels: data.models, selectedModel: data.default });
    } catch { /* use defaults */ }
  },

  addMessage: (msg) =>
    set(s => ({ chatHistory: [...s.chatHistory, msg] })),

  clearChat: () => set({ chatHistory: [], streamContent: '' }),

  setStreaming: (v) => set({ streaming: v }),

  appendStreamToken: (token) =>
    set(s => ({ streamContent: s.streamContent + token })),

  flushStream: () => {
    const content = get().streamContent;
    if (content.trim()) {
      set(s => ({
        chatHistory: [...s.chatHistory, { role: 'assistant', content }],
        streamContent: '',
      }));
    }
  },
}));
