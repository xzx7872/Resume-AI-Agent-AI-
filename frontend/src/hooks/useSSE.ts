import { useCallback } from 'react';
import { useAIStore } from '../stores/aiStore';

export function useSSE() {
  const appendToken = useAIStore(s => s.appendStreamToken);
  const setStreaming = useAIStore(s => s.setStreaming);
  const flushStream = useAIStore(s => s.flushStream);

  const streamChat = useCallback(async (resumeId: string, message: string, history: any[], model?: string) => {
    setStreaming(true);
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resume_id: resumeId, message, history, model }),
      });

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const parsed = JSON.parse(line.slice(6));
              if (parsed.token) appendToken(parsed.token);
            } catch {}
          }
        }
      }
    } catch (e) {
      console.error('SSE error:', e);
    } finally {
      flushStream();
      setStreaming(false);
    }
  }, [appendToken, setStreaming, flushStream]);

  return { streamChat };
}
