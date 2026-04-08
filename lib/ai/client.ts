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
  allowModelSwitching?: boolean;
  switchOnTimeoutOnly?: boolean;
  reasoning?: boolean;
  responseFormat?:
    | {
        type: 'json_object';
      }
    | {
        type: 'json_schema';
        json_schema: {
          name: string;
          schema: Record<string, unknown>;
          strict?: boolean;
        };
      };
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

function isRetryableStatus(status: number | null): boolean {
  return status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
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

function parseModelList(value: string | undefined): string[] {
  if (!value) return [];

  return value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function unique(models: string[]): string[] {
  return Array.from(new Set(models));
}

const DEFAULT_FREE_MODELS = [
  'nvidia/llama-3.1-nemotron-nano-8b-v1:free',
  'qwen/qwen-2.5-7b-instruct:free',
  'stepfun/step-3.5-flash:free',
];

export class QwenClient {
  private apiKey: string;
  private baseURL: string;
  private candidateModels: string[];

  constructor() {
    const apiKey = process.env.QWEN_API_KEY;
    const baseURL = process.env.QWEN_API_URL || 'https://openrouter.ai/api/v1';

    if (!apiKey) {
      throw new Error('Missing QWEN_API_KEY');
    }

    this.apiKey = apiKey;
    this.baseURL = baseURL.replace(/\/$/, '');

    const envPrimary = process.env.QWEN_MODEL?.trim();
    const envFallback = process.env.QWEN_FALLBACK_MODEL?.trim();
    const envList = parseModelList(process.env.QWEN_FREE_MODELS);
    const envOrdered = [envPrimary, envFallback, ...envList].filter(
      (item): item is string => typeof item === 'string' && item.length > 0
    );

    const acceptedEnvModels = envOrdered.filter((model) => {
      if (!model.endsWith(':free')) {
        console.warn('[AI] Ignoring non-free model from env chain', {
          model,
        });
        return false;
      }

      return true;
    });

    this.candidateModels =
      acceptedEnvModels.length > 0
        ? unique(acceptedEnvModels)
        : unique(DEFAULT_FREE_MODELS);

    console.info('[AI] Initialized free model chain', {
      models: this.candidateModels,
    });
  }

  private async createChatCompletion(
    model: string,
    messages: QwenMessage[],
    options: ChatOptions
  ): Promise<OpenRouterAssistantMessage> {
    const controller = new AbortController();
    const timeoutMs = options.timeoutMs ?? 3500;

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
          temperature: options.temperature ?? 0.5,
          max_tokens: options.maxTokens ?? 180,
          ...(options.responseFormat ? { response_format: options.responseFormat } : {}),
          ...(options.reasoning ? { reasoning: { enabled: true } } : {}),
        }),
      });

      const payload = (await response.json()) as OpenRouterChatResponse;

      if (!response.ok) {
        const errorMessage = payload?.error?.message || `Provider returned error (${response.status})`;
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
      timeoutMs: 3500,
      maxRetries: 1,
      allowModelSwitching: true,
      switchOnTimeoutOnly: false,
      reasoning: false,
      ...options,
    };

    const requestedModel =
      mergedOptions.model && mergedOptions.model.endsWith(':free')
        ? mergedOptions.model
        : undefined;

    if (mergedOptions.model && !requestedModel) {
      console.warn('[AI] Ignoring unsupported requested model in call options', {
        model: mergedOptions.model,
      });
    }

    const fullModelOrder = requestedModel
      ? unique([requestedModel, ...this.candidateModels.filter((m) => m !== requestedModel)])
      : this.candidateModels;

    const orderedModels = mergedOptions.allowModelSwitching
      ? fullModelOrder
      : fullModelOrder.slice(0, 1);

    const attemptedModels: string[] = [];
    let lastError: unknown = null;
    let lastStatus: number | null = null;
    let lastTimeout = false;

    for (let modelIndex = 0; modelIndex < orderedModels.length; modelIndex += 1) {
      const model = orderedModels[modelIndex];
      attemptedModels.push(model);

      for (let retry = 0; retry <= (mergedOptions.maxRetries ?? 0); retry += 1) {
        try {
          console.info('[AI] Attempting model request', {
            model,
            retry,
            timeoutMs: mergedOptions.timeoutMs,
          });

          const message = await this.createChatCompletion(model, messages, mergedOptions);
          const content = extractMessageContent(message.content);

          if (!content.trim()) {
            throw new Error('Model returned no visible content');
          }

          return {
            content,
            diagnostics: {
              source: 'provider',
              usedModel: model,
              attemptedModels,
              switchedModels: attemptedModels.length > 1,
              timeoutMs: mergedOptions.timeoutMs ?? 3500,
            },
          };
        } catch (error) {
          lastError = error;
          lastStatus = getStatusCode(error);
          lastTimeout = isTimeoutError(error);
          const reason = classifyFailureReason(error, lastStatus, lastTimeout);

          console.warn('[AI] Model request failed', {
            model,
            retry,
            reason,
            status: lastStatus,
            message: error instanceof Error ? error.message : 'Unknown error',
          });

          const canRetrySameModel = (lastTimeout || isRetryableStatus(lastStatus)) && retry < (mergedOptions.maxRetries ?? 0);
          if (canRetrySameModel) {
            await sleep(200 * (retry + 1));
            continue;
          }

          break;
        }
      }

      const nextModel = orderedModels[modelIndex + 1];
      if (!mergedOptions.allowModelSwitching) {
        break;
      }

      if (mergedOptions.switchOnTimeoutOnly && !lastTimeout) {
        console.warn('[AI] Not switching model because failure was not timeout', {
          model,
          reason: classifyFailureReason(lastError, lastStatus, lastTimeout),
        });
        break;
      }

      if (nextModel) {
        console.warn('[AI] Switching model after failure', {
          fromModel: model,
          toModel: nextModel,
          reason: classifyFailureReason(lastError, lastStatus, lastTimeout),
        });
      }
    }

    const providerMessage = lastError instanceof Error ? lastError.message : 'Unknown error';
    const finalModel = attemptedModels[attemptedModels.length - 1] || orderedModels[0] || 'unknown';

    throw new QwenChatError(providerMessage, {
      reason: classifyFailureReason(lastError, lastStatus, lastTimeout),
      status: lastStatus,
      model: finalModel,
      attemptedModels,
      timeoutMs: mergedOptions.timeoutMs ?? 3500,
      switchedModels: attemptedModels.length > 1,
      providerMessage,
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
    const model =
      options?.model && options.model.endsWith(':free')
        ? options.model
        : this.candidateModels[0];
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
