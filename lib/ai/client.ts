import 'server-only';

type QwenMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
  reasoning_details?: unknown;
};

export type ChatOptions = {
  temperature?: number;
  maxTokens?: number;
  model?: string;
  reasoning?: boolean;
  timeoutMs?: number;
  maxRetries?: number;
};

export type AISuccessDiagnostics = {
  source: 'provider';
  usedModel: string;
  attemptedModels: string[];
  switchedModels: boolean;
  timeoutMs: number;
};

export type AIFailureReason =
  | 'timeout'
  | 'rate-limit'
  | 'provider-http-error'
  | 'invalid-response-format'
  | 'empty-content'
  | 'unknown';

export type AIFailureDiagnostics = {
  reason: AIFailureReason;
  status: number | null;
  model: string;
  attemptedModels: string[];
  timeoutMs: number;
  switchedModels: boolean;
  providerMessage: string;
};

type OpenRouterAssistantMessage = {
  role: 'assistant';
  content: unknown;
  reasoning?: unknown;
  reasoning_details?: unknown;
};

type OpenRouterChatResponse = {
  choices?: Array<{
    message?: OpenRouterAssistantMessage;
    finish_reason?: string | null;
  }>;
  error?: {
    message?: string;
    code?: number;
    metadata?: Record<string, unknown>;
  };
};

class OpenRouterHttpError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'OpenRouterHttpError';
    this.status = status;
  }
}

export class QwenChatError extends Error {
  public readonly diagnostics: AIFailureDiagnostics;

  constructor(message: string, diagnostics: AIFailureDiagnostics) {
    super(message);
    this.name = 'QwenChatError';
    this.diagnostics = diagnostics;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getStatusCode(error: unknown): number | null {
  if (!error || typeof error !== 'object') return null;
  const status = (error as { status?: unknown }).status;
  return typeof status === 'number' ? status : null;
}

function isTimeoutError(error: unknown): boolean {
  return error instanceof Error && error.message.toLowerCase().includes('timed out');
}

function classifyFailureReason(
  error: unknown,
  status: number | null,
  timeout: boolean
): AIFailureReason {
  if (timeout) return 'timeout';
  if (status === 429) return 'rate-limit';

  if (error instanceof Error) {
    if (error.message === 'Invalid OpenRouter response format') {
      return 'invalid-response-format';
    }

    if (error.message === 'Model returned no visible content') {
      return 'empty-content';
    }
  }

  if (typeof status === 'number') {
    return 'provider-http-error';
  }

  return 'unknown';
}

function extractMessageContent(content: unknown): string {
  if (typeof content === 'string' && content.trim()) {
    return content.trim();
  }

  if (Array.isArray(content)) {
    const text = content
      .map((part) => {
        if (!part || typeof part !== 'object') return '';
        const candidate = part as { text?: unknown; content?: unknown };
        if (typeof candidate.text === 'string') return candidate.text;
        if (typeof candidate.content === 'string') return candidate.content;
        return '';
      })
      .join(' ')
      .trim();

    if (text) return text;
  }

  if (content && typeof content === 'object') {
    const candidate = content as { text?: unknown; content?: unknown };
    if (typeof candidate.text === 'string' && candidate.text.trim()) {
      return candidate.text.trim();
    }
    if (typeof candidate.content === 'string' && candidate.content.trim()) {
      return candidate.content.trim();
    }
  }

  throw new Error('Model returned no visible content');
}

function summarizeUnknownContent(content: unknown): Record<string, unknown> {
  if (Array.isArray(content)) {
    return {
      kind: 'array',
      length: content.length,
      sample: content.slice(0, 2),
    };
  }

  if (content && typeof content === 'object') {
    return {
      kind: 'object',
      keys: Object.keys(content as Record<string, unknown>).slice(0, 10),
    };
  }

  return {
    kind: typeof content,
    value: content === null ? 'null' : String(content),
  };
}

export class QwenClient {
  private apiKey: string;
  private baseURL: string;
  private model: string;
  private fallbackModel: string | null;
  private candidateModels: string[];

  constructor() {
    const apiKey = process.env.QWEN_API_KEY;
    const baseURL = process.env.QWEN_API_URL || 'https://openrouter.ai/api/v1';

    if (!apiKey) {
      throw new Error('Missing QWEN_API_KEY');
    }

    this.apiKey = apiKey;
    this.baseURL = baseURL.replace(/\/$/, '');
    this.model = process.env.QWEN_MODEL || 'stepfun/step-3.5-flash:free';
    this.fallbackModel = process.env.QWEN_FALLBACK_MODEL || null;

    const envCandidates = process.env.QWEN_FREE_MODELS
      ?.split(',')
      .map((value) => value.trim())
      .filter(Boolean);

    this.candidateModels = Array.from(
      new Set([
        this.model,
        ...(this.fallbackModel ? [this.fallbackModel] : []),
        ...(envCandidates ?? []),
      ])
    );
  }

  private async createChatCompletion(
    model: string,
    messages: QwenMessage[],
    options: ChatOptions
  ): Promise<OpenRouterAssistantMessage> {
    const controller = new AbortController();
    const timeoutMs = options.timeoutMs ?? 3000;

    const timeoutId = setTimeout(() => {
      controller.abort();
    }, timeoutMs);

    try {
      const response = await fetch(`${this.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages,
          temperature: options.temperature ?? 0.6,
          max_tokens: options.maxTokens ?? 180,
          ...(options.reasoning ? { reasoning: { enabled: true } } : {}),
        }),
      });

      const payload = (await response.json()) as OpenRouterChatResponse;

      if (!response.ok) {
        const errorMessage =
          payload?.error?.message || `Provider returned error (${response.status})`;
        throw new OpenRouterHttpError(response.status, errorMessage);
      }

      const message = payload.choices?.[0]?.message;
      if (!message) {
        throw new Error('Invalid OpenRouter response format');
      }

      return message;
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`Qwen chat completion timed out after ${timeoutMs}ms`);
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  async chat(messages: QwenMessage[], options?: ChatOptions): Promise<string> {
    const result = await this.chatWithDiagnostics(messages, options);
    return result.content;
  }

  async chatWithDiagnostics(
    messages: QwenMessage[],
    options?: ChatOptions
  ): Promise<{ content: string; diagnostics: AISuccessDiagnostics }> {
    const mergedOptions: ChatOptions = {
      timeoutMs: 3000,
      maxRetries: 0,
      reasoning: false,
      ...options,
    };

    let activeModel = mergedOptions.model || this.model;
    let attempts = 0;
    let modelIndex = this.candidateModels.indexOf(activeModel);
    if (modelIndex < 0) modelIndex = 0;
    const attemptedModels: string[] = [activeModel];

    while (attempts <= (mergedOptions.maxRetries ?? 0)) {
      try {
        const message = await this.createChatCompletion(activeModel, messages, mergedOptions);
        const content = extractMessageContent(message.content);
        return {
          content,
          diagnostics: {
            source: 'provider',
            usedModel: activeModel,
            attemptedModels,
            switchedModels: attemptedModels.length > 1,
            timeoutMs: mergedOptions.timeoutMs ?? 3000,
          },
        };
      } catch (error) {
        const status = getStatusCode(error);
        const nextModel = this.candidateModels[modelIndex + 1];
        const timeout = isTimeoutError(error);

        if ((status === 429 || timeout) && nextModel) {
          console.warn('[AI] Switching model', {
            reason: timeout ? 'timeout' : 'rate-limit',
            fromModel: activeModel,
            toModel: nextModel,
          });
          activeModel = nextModel;
          modelIndex += 1;
          attempts += 1;
          attemptedModels.push(nextModel);
          continue;
        }

        if (
          status === 429 ||
          status === 500 ||
          status === 502 ||
          status === 503
        ) {
          console.warn('[AI] Provider failure without more model fallbacks', {
            model: activeModel,
            status,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }

        console.warn('[AI] Could not parse or fetch model response', {
          model: activeModel,
          error: error instanceof Error ? error.message : 'Unknown error',
          summary:
            error instanceof Error && error.message === 'Model returned no visible content'
              ? summarizeUnknownContent(null)
              : undefined,
        });

        const providerMessage = error instanceof Error ? error.message : 'Unknown error';
        throw new QwenChatError(providerMessage, {
          reason: classifyFailureReason(error, status, timeout),
          status,
          model: activeModel,
          attemptedModels,
          timeoutMs: mergedOptions.timeoutMs ?? 3000,
          switchedModels: attemptedModels.length > 1,
          providerMessage,
        });
      }
    }

    throw new QwenChatError('Qwen chat request failed after retries', {
      reason: 'unknown',
      status: null,
      model: activeModel,
      attemptedModels,
      timeoutMs: mergedOptions.timeoutMs ?? 3000,
      switchedModels: attemptedModels.length > 1,
      providerMessage: 'Retry limit reached without a successful model response',
    });
  }

  async complete(
    prompt: string,
    systemPrompt?: string,
    options?: ChatOptions
  ): Promise<string> {
    const result = await this.completeWithDiagnostics(prompt, systemPrompt, options);
    return result.content;
  }

  async completeWithDiagnostics(
    prompt: string,
    systemPrompt?: string,
    options?: ChatOptions
  ): Promise<{ content: string; diagnostics: AISuccessDiagnostics }> {
    const messages: QwenMessage[] = [];

    if (systemPrompt) {
      messages.push({
        role: 'system',
        content: systemPrompt,
      });
    }

    messages.push({
      role: 'user',
      content: prompt,
    });

    return this.chatWithDiagnostics(messages, options);
  }

  async chatWithReasoning(
    messages: QwenMessage[],
    options?: ChatOptions
  ): Promise<{ content: string; reasoningDetails?: unknown }> {
    const model = options?.model || this.model;
    const message = await this.createChatCompletion(model, messages, {
      ...options,
      reasoning: true,
      timeoutMs: options?.timeoutMs ?? 5000,
    });

    return {
      content: extractMessageContent(message.content),
      reasoningDetails: message.reasoning_details,
    };
  }
}

export const qwenClient = new QwenClient();