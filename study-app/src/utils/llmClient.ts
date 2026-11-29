import type { AIProvider } from '../types';
import type { AISettings } from './storage';

export interface ProviderMeta {
  id: AIProvider;
  name: string;
  shortName: string;
  badge: string;
  keyPrefix: string;
  keyUrl: string;
  keyUrlLabel: string;
  pricingNote: string;
  onboardingSteps: string[];
  models: { id: string; label: string }[];
}

export const AI_PROVIDERS: Record<AIProvider, ProviderMeta> = {
  gemini: {
    id: 'gemini',
    name: 'Google Gemini',
    shortName: 'Gemini',
    badge: 'Free Tier + Native PDF',
    keyPrefix: 'AIzaSy...',
    keyUrl: 'https://aistudio.google.com/apikey',
    keyUrlLabel: 'Google AI Studio',
    pricingNote: 'Generous free tier available (no credit card required for basic quotas). Also reads scanned PDFs directly!',
    onboardingSteps: [
      'Open Google AI Studio (aistudio.google.com/apikey) and sign in with your Google account.',
      'Click "Create API key" (free tier works out of the box).',
      'Copy the key starting with "AIzaSy..." and paste it below.',
    ],
    models: [
      { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Latest flagship)' },
      { id: 'gemini-3.6-flash', label: 'Gemini 3.6 Flash (Stable balanced)' },
      { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite (Fast & light)' },
      { id: 'gemini-3-flash-preview', label: 'Gemini 3 Flash Preview' },
      { id: 'gemini-3.1-pro-preview', label: 'Gemini 3.1 Pro Preview (Deep reasoning)' },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Legacy stable)' },
    ],
  },
  openai: {
    id: 'openai',
    name: 'OpenAI ChatGPT',
    shortName: 'ChatGPT',
    badge: 'GPT-5 / 4.1 / 4o',
    keyPrefix: 'sk-proj-...',
    keyUrl: 'https://platform.openai.com/api-keys',
    keyUrlLabel: 'OpenAI Platform',
    pricingNote: 'Requires OpenAI API billing credit (separate from ChatGPT Plus; gpt-4.1-mini costs ~$0.01 per full course).',
    onboardingSteps: [
      'Sign in at platform.openai.com and add a small API credit balance (e.g. $5 lasts hundreds of courses).',
      'Go to API Keys → click "Create new secret key".',
      'Copy the key starting with "sk-..." and paste it below.',
    ],
    models: [
      { id: 'gpt-5', label: 'GPT-5 (Flagship reasoning)' },
      { id: 'gpt-4.1-mini', label: 'GPT-4.1 mini (Fast & affordable)' },
      { id: 'gpt-4.1', label: 'GPT-4.1 (High accuracy)' },
      { id: 'gpt-4.1-nano', label: 'GPT-4.1 nano (Ultra-fast)' },
      { id: 'gpt-4o-mini', label: 'GPT-4o mini' },
      { id: 'gpt-4o', label: 'GPT-4o' },
    ],
  },
  claude: {
    id: 'claude',
    name: 'Anthropic Claude',
    shortName: 'Claude',
    badge: 'Claude 5.5 / 4',
    keyPrefix: 'sk-ant-...',
    keyUrl: 'https://console.anthropic.com/settings/keys',
    keyUrlLabel: 'Anthropic Console',
    pricingNote: 'Requires Anthropic API credit (separate from Claude Pro). Calls Anthropic directly from your browser.',
    onboardingSteps: [
      'Sign in at console.anthropic.com and add a small API credit balance.',
      'Go to Settings → API Keys → click "Create Key".',
      'Copy the key starting with "sk-ant-..." and paste it below.',
    ],
    models: [
      { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (Fast & affordable)' },
      { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 (Balanced flagship)' },
      { id: 'claude-opus-5-5', label: 'Claude Opus 5.5 (Deepest reasoning)' },
      { id: 'claude-sonnet-4-20250514', label: 'Claude Sonnet 4' },
    ],
  },
};

export const PROVIDER_LIST: ProviderMeta[] = [
  AI_PROVIDERS.gemini,
  AI_PROVIDERS.openai,
  AI_PROVIDERS.claude,
];

export interface LLMMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface CallLLMParams {
  provider: AIProvider;
  apiKey: string;
  model: string;
  systemPrompt: string;
  messages: LLMMessage[];
  temperature?: number;
  maxTokens?: number;
  expectJson?: boolean;
  /** Optional base64 PDF for Gemini native multimodal reading (e.g., scanned PDFs) */
  inlinePdfBase64?: string;
  /** Optional local dev server proxy for Gemini if no client key is set */
  useGeminiServerProxy?: boolean;
}

export function getActiveApiKey(settings: AISettings, serverGeminiConfigured = false): {
  ready: boolean;
  apiKey: string;
  model: string;
  useServerProxy: boolean;
} {
  const provider = settings.provider;
  const apiKey = (settings.keys[provider] || '').trim();
  const model = settings.models[provider] || AI_PROVIDERS[provider].models[0].id;
  const useServerProxy = provider === 'gemini' && !apiKey && serverGeminiConfigured;
  return {
    ready: Boolean(apiKey || useServerProxy),
    apiKey,
    model,
    useServerProxy,
  };
}

/**
 * Fetches live model IDs directly from the provider's official /models endpoint
 * so users are never stuck with deprecated hardcoded model names.
 */
export async function fetchAvailableModels(
  provider: AIProvider,
  apiKey: string
): Promise<{ id: string; label: string }[]> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error(`Enter your ${AI_PROVIDERS[provider].name} API key first to fetch live models.`);
  }

  if (provider === 'gemini') {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(cleanKey)}`
    );
    if (!res.ok) {
      throw new Error(`Could not list Gemini models (${res.status}): ${(await res.text()).slice(0, 200)}`);
    }
    const data = (await res.json()) as {
      models?: {
        name?: string;
        displayName?: string;
        supportedGenerationMethods?: string[];
      }[];
    };
    const list = (data.models || [])
      .filter((m) => {
        const id = (m.name || '').replace(/^models\//, '');
        const supports = m.supportedGenerationMethods || [];
        return (
          supports.includes('generateContent') &&
          id.startsWith('gemini') &&
          !/(image|tts|audio|embedding|aqa|robotics|computer-use)/i.test(id)
        );
      })
      .map((m) => {
        const id = (m.name || '').replace(/^models\//, '');
        return { id, label: m.displayName ? `${m.displayName} (${id})` : id };
      })
      .sort((a, b) => b.id.localeCompare(a.id));

    if (list.length === 0) throw new Error('No text-generation Gemini models returned for this key.');
    return list;
  }

  if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/models', {
      headers: { Authorization: `Bearer ${cleanKey}` },
    });
    if (!res.ok) {
      throw new Error(`Could not list OpenAI models (${res.status}): ${(await res.text()).slice(0, 200)}`);
    }
    const data = (await res.json()) as { data?: { id?: string }[] };
    const list = (data.data || [])
      .map((m) => m.id || '')
      .filter(
        (id) =>
          /^(gpt-|o1|o3|o4|chatgpt-)/i.test(id) &&
          !/(audio|realtime|transcribe|tts|image|search|whisper|dall-e|embedding)/i.test(id)
      )
      .sort((a, b) => b.localeCompare(a))
      .map((id) => ({ id, label: id }));

    if (list.length === 0) throw new Error('No compatible OpenAI chat models returned for this key.');
    return list;
  }

  // Anthropic Claude
  const res = await fetch('https://api.anthropic.com/v1/models', {
    headers: {
      'x-api-key': cleanKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
  });
  if (!res.ok) {
    throw new Error(`Could not list Claude models (${res.status}): ${(await res.text()).slice(0, 200)}`);
  }
  const data = (await res.json()) as { data?: { id?: string; display_name?: string }[] };
  const list = (data.data || [])
    .filter((m) => m.id)
    .map((m) => ({
      id: m.id!,
      label: m.display_name ? `${m.display_name} (${m.id})` : m.id!,
    }));

  if (list.length === 0) throw new Error('No Claude models returned for this key.');
  return list;
}

export async function callLLM(params: CallLLMParams): Promise<string> {
  const {
    provider,
    apiKey,
    model,
    systemPrompt,
    messages,
    temperature = 0.35,
    maxTokens = 4096,
    expectJson = false,
    inlinePdfBase64,
    useGeminiServerProxy = false,
  } = params;

  const cleanKey = apiKey.trim();
  if (!cleanKey && !(provider === 'gemini' && useGeminiServerProxy)) {
    throw new Error(`No API key configured for ${AI_PROVIDERS[provider].name}.`);
  }

  // ==================== 1. GOOGLE GEMINI ====================
  if (provider === 'gemini') {
    const contents = messages.map((m, idx) => {
      const parts: Array<{ text?: string; inline_data?: { mime_type: string; data: string } }> = [];
      // Attach native PDF to the final user turn when provided
      if (inlinePdfBase64 && idx === messages.length - 1 && m.role === 'user') {
        parts.push({
          inline_data: {
            mime_type: 'application/pdf',
            data: inlinePdfBase64,
          },
        });
      }
      parts.push({ text: m.content });
      return {
        role: m.role === 'user' ? 'user' : 'model',
        parts,
      };
    });

    const payload: Record<string, unknown> = {
      system_instruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
        ...(expectJson ? { responseMimeType: 'application/json' } : {}),
      },
    };

    const response = cleanKey
      ? await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey)}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          }
        )
      : await fetch('/api/gemini/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model, payload }),
        });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 320)}`);
    }

    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!text.trim()) throw new Error('Gemini returned an empty response.');
    return text;
  }

  // ==================== 2. OPENAI (CHATGPT) ====================
  if (provider === 'openai') {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cleanKey}`,
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: maxTokens,
        ...(expectJson ? { response_format: { type: 'json_object' } } : {}),
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${errText.slice(0, 320)}`);
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = data.choices?.[0]?.message?.content || '';
    if (!text.trim()) throw new Error('OpenAI returned an empty response.');
    return text;
  }

  // ==================== 3. ANTHROPIC (CLAUDE) ====================
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': cleanKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      temperature,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Claude API error (${response.status}): ${errText.slice(0, 320)}`);
  }

  const data = (await response.json()) as {
    content?: { type?: string; text?: string }[];
  };
  const text =
    data.content
      ?.filter((c) => c.type === 'text')
      .map((c) => c.text || '')
      .join('') || '';
  if (!text.trim()) throw new Error('Claude returned an empty response.');
  return text;
}
