import { useState, useCallback } from 'react';

interface UseClaudeOptions {
  apiKey: string;
  selectedModel: string;
  maxTokens?: number;
}

export type GenerateStatus = 'idle' | 'loading' | 'done' | 'error';

export const MODELS = [
  { id: 'anthropic/claude-sonnet-4-5', label: 'Claude Sonnet 4.5' },
  { id: 'openai/gpt-4o', label: 'GPT-4o' },
  { id: 'google/gemini-2.0-flash-001', label: 'Gemini 2.0 Flash' },
  { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B' },
  { id: 'mistralai/mistral-large', label: 'Mistral Large' },
] as const;

export type ModelId = typeof MODELS[number]['id'];

export function useClaude({ apiKey, selectedModel, maxTokens = 2000 }: UseClaudeOptions) {
  const [status, setStatus] = useState<GenerateStatus>('idle');
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async (prompt: string): Promise<string> => {
    if (!apiKey) {
      setError('No API key. Add it in Settings.');
      setStatus('error');
      return '';
    }

    setStatus('loading');
    setError(null);

    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': 'chrome-extension://YOUR_EXTENSION_ID',
          'X-Title': 'Apply Kazi',
        },
        body: JSON.stringify({
          model: selectedModel, // e.g. 'anthropic/claude-sonnet-4-5'
          max_tokens: maxTokens,
          messages: [{ role: 'user', content: prompt }],
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const msg = (errData as any)?.error?.message || `HTTP ${res.status}`;
        throw new Error(msg);
      }

      const data = await res.json();
      const text = data.choices?.[0]?.message?.content ?? '';
      setStatus('done');
      return text;
    } catch (e: any) {
      const msg = e?.message || 'Request failed. Check your API key and connection.';
      setError(msg);
      setStatus('error');
      return '';
    }
  }, [apiKey, selectedModel, maxTokens]);

  const reset = useCallback(() => {
    setStatus('idle');
    setError(null);
  }, []);

  return { generate, status, error, reset };
}
