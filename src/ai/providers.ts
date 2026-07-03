import { GoogleGenAI } from "@google/genai";

export type AiProviderType = "gemini" | "openrouter";

export interface ModelInfo {
  id: string;
  name: string;
  provider: AiProviderType;
  free: boolean;
}

export interface GenerateOptions {
  model: string;
  systemInstruction?: string;
  temperature?: number;
  responseMimeType?: string;
}

export interface AiProvider {
  readonly type: AiProviderType;
  readonly name: string;
  getModels(): ModelInfo[];
  generateContent(prompt: string, options: GenerateOptions): Promise<string>;
}

// --- Gemini Provider ---
export class GeminiProvider implements AiProvider {
  readonly type: AiProviderType = "gemini";
  readonly name = "Google Gemini";
  private client: GoogleGenAI | null = null;

  private readonly models: ModelInfo[] = [
    { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", provider: "gemini", free: true },
    { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash", provider: "gemini", free: true },
    { id: "gemini-1.5-flash", name: "Gemini 1.5 Flash", provider: "gemini", free: true },
    { id: "gemini-1.5-pro", name: "Gemini 1.5 Pro", provider: "gemini", free: false },
    { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", provider: "gemini", free: false },
  ];

  constructor(private apiKey: string) {}

  getModels(): ModelInfo[] {
    return this.models;
  }

  private getClient(): GoogleGenAI {
    if (!this.client) {
      if (!this.apiKey || this.apiKey === "MY_GEMINI_API_KEY") {
        throw new Error("GEMINI_API_KEY is not configured properly.");
      }
      this.client = new GoogleGenAI({
        apiKey: this.apiKey,
        httpOptions: {
          headers: { "User-Agent": "aistudio-build" },
        },
      });
    }
    return this.client;
  }

  async generateContent(prompt: string, options: GenerateOptions): Promise<string> {
    const ai = this.getClient();
    const config: Record<string, any> = {
      temperature: options.temperature ?? 0.3,
    };
    if (options.systemInstruction) {
      config.systemInstruction = options.systemInstruction;
    }
    if (options.responseMimeType) {
      config.responseMimeType = options.responseMimeType;
    }

    const response = await ai.models.generateContent({
      model: options.model,
      contents: prompt,
      config,
    });

    return response.text?.trim() || "";
  }
}

// --- OpenRouter Provider ---
export class OpenRouterProvider implements AiProvider {
  readonly type: AiProviderType = "openrouter";
  readonly name = "OpenRouter";
  private readonly baseUrl = "https://openrouter.ai/api/v1";

  private readonly models: ModelInfo[] = [
    { id: "google/gemini-2.5-flash:free", name: "Gemini 2.5 Flash (Free)", provider: "openrouter", free: true },
    { id: "google/gemini-2.0-flash:free", name: "Gemini 2.0 Flash (Free)", provider: "openrouter", free: true },
    { id: "anthropic/claude-3.5-haiku:free", name: "Claude 3.5 Haiku (Free)", provider: "openrouter", free: true },
    { id: "meta-llama/llama-3.3-70b-instruct:free", name: "Llama 3.3 70B (Free)", provider: "openrouter", free: true },
    { id: "mistralai/mistral-small-3.1:free", name: "Mistral Small 3.1 (Free)", provider: "openrouter", free: true },
    { id: "deepseek/deepseek-chat:free", name: "DeepSeek V3 (Free)", provider: "openrouter", free: true },
    { id: "qwen/qwen-2.5-72b-instruct:free", name: "Qwen 2.5 72B (Free)", provider: "openrouter", free: true },
    { id: "nousresearch/hermes-3-llama-3.1-405b:free", name: "Hermes 3 405B (Free)", provider: "openrouter", free: true },
    { id: "google/gemini-2.5-flash", name: "Gemini 2.5 Flash", provider: "openrouter", free: false },
    { id: "openai/gpt-4o", name: "GPT-4o", provider: "openrouter", free: false },
    { id: "openai/gpt-4o-mini", name: "GPT-4o Mini", provider: "openrouter", free: false },
    { id: "anthropic/claude-3.5-sonnet", name: "Claude 3.5 Sonnet", provider: "openrouter", free: false },
    { id: "anthropic/claude-3-opus", name: "Claude 3 Opus", provider: "openrouter", free: false },
    { id: "meta-llama/llama-3.1-405b", name: "Llama 3.1 405B", provider: "openrouter", free: false },
    { id: "deepseek/deepseek-chat", name: "DeepSeek V3", provider: "openrouter", free: false },
  ];

  constructor(private apiKey: string) {}

  getModels(): ModelInfo[] {
    return this.models;
  }

  async generateContent(prompt: string, options: GenerateOptions): Promise<string> {
    if (!this.apiKey) {
      throw new Error("OPENROUTER_API_KEY is not configured.");
    }

    const messages: Record<string, any>[] = [
      { role: "user", content: prompt },
    ];

    const body: Record<string, any> = {
      model: options.model,
      messages,
      temperature: options.temperature ?? 0.3,
    };

    if (options.systemInstruction) {
      messages.unshift({ role: "system", content: options.systemInstruction });
    }

    if (options.responseMimeType === "application/json") {
      body.response_format = { type: "json_object" };
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
        "HTTP-Referer": "https://techanim.app",
        "X-Title": "TechAnim",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenRouter API error (${response.status}): ${errText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || "";
  }
}

// --- Provider Registry ---
export class ProviderRegistry {
  private providers = new Map<AiProviderType, AiProvider>();

  register(provider: AiProvider): void {
    this.providers.set(provider.type, provider);
  }

  get(type: AiProviderType): AiProvider {
    const provider = this.providers.get(type);
    if (!provider) {
      throw new Error(`AI provider '${type}' is not registered. Check your configuration.`);
    }
    return provider;
  }

  getAllProviders(): AiProvider[] {
    return Array.from(this.providers.values());
  }

  getAllModels(): { provider: AiProviderType; providerName: string; models: ModelInfo[] }[] {
    return this.getAllProviders().map((p) => ({
      provider: p.type,
      providerName: p.name,
      models: p.getModels(),
    }));
  }
}

// Singleton registry
let registry: ProviderRegistry | null = null;

export function getProviderRegistry(): ProviderRegistry {
  if (!registry) {
    registry = new ProviderRegistry();
  }
  return registry;
}

export function initProviders(): void {
  const reg = getProviderRegistry();

  const geminiKey = process.env.GEMINI_API_KEY || "";
  if (geminiKey && geminiKey !== "MY_GEMINI_API_KEY") {
    reg.register(new GeminiProvider(geminiKey));
  }

  const openrouterKey = process.env.OPENROUTER_API_KEY || "";
  if (openrouterKey) {
    reg.register(new OpenRouterProvider(openrouterKey));
  }
}
