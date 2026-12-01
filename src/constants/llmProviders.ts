/** Provider keys sent as `llm_provider`: the keys of PROVIDERS in the backend's app/config/llm.py. */
export type LlmProvider = string
export type LlmEffort = 'low' | 'medium' | 'high'

export const DEFAULT_LLM_PROVIDER: LlmProvider = 'openai'
export const DEFAULT_LLM_EFFORT: LlmEffort = 'medium'

export type LlmProviderOption = {
  value: LlmProvider
  label: string
  modelSummary: string
  supportsEffort: boolean
}

/** Shown when the backend cannot be asked for its providers (`GET /jobs/options`, see useJobOptions). */
export const FALLBACK_LLM_PROVIDER_OPTIONS: LlmProviderOption[] = [
  {
    value: 'openai',
    label: 'GPT-6 Luna (OpenAI)',
    modelSummary: 'GPT-6 Luna',
    supportsEffort: true,
  },
  {
    value: 'grok',
    label: 'Grok 4.6 (Cursor)',
    modelSummary: 'Grok 4.6',
    supportsEffort: true,
  },
  {
    value: 'cursor',
    label: 'Composer 2.5 (Cursor)',
    modelSummary: 'Composer 2.5',
    supportsEffort: false,
  },
]

export function modelSummaryForProvider(
  options: LlmProviderOption[],
  provider: string | null | undefined,
): string {
  return options.find((o) => o.value === provider)?.modelSummary ?? '—'
}

export function providerLabel(options: LlmProviderOption[], provider: string): string {
  return options.find((o) => o.value === provider)?.label ?? provider
}
