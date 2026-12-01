import { useEffect, useState } from 'react'
import { jobService, type JobOptions } from '@/services/JobService'
import {
  DEFAULT_LLM_PROVIDER,
  FALLBACK_LLM_PROVIDER_OPTIONS,
  type LlmProviderOption,
} from '@/constants/llmProviders'

type ProviderMenu = {
  /** Providers a job can be sent to: those the backend has a key and a model for. */
  providers: LlmProviderOption[]
  /** Every provider the backend knows, for naming the provider of an earlier job. */
  allProviders: LlmProviderOption[]
  /** Selected when the remembered provider is not offered. */
  defaultProvider: string
}

/** `loaded` turns true once the backend has answered or the request has failed. */
export type LoadedProviderMenu = ProviderMenu & { loaded: boolean }

const FALLBACK: ProviderMenu = {
  providers: FALLBACK_LLM_PROVIDER_OPTIONS,
  allProviders: FALLBACK_LLM_PROVIDER_OPTIONS,
  defaultProvider: DEFAULT_LLM_PROVIDER,
}

function toMenu(options: JobOptions): ProviderMenu {
  const option = (p: JobOptions['providers'][number]): LlmProviderOption => ({
    value: p.key,
    label: p.model ? `${p.label} · ${p.model}` : p.label,
    modelSummary: p.model ?? '—',
    supportsEffort: p.supports_effort,
  })
  const providers = options.providers.filter((p) => p.configured).map(option)
  if (providers.length === 0) return FALLBACK
  return {
    providers,
    allProviders: options.providers.map(option),
    defaultProvider: providers.some((p) => p.value === options.default_provider)
      ? options.default_provider
      : providers[0].value,
  }
}

// One request per page load; a failed request is not remembered, so the next mount asks again.
let pending: Promise<ProviderMenu> | null = null

function loadProviderMenu(): Promise<ProviderMenu> {
  if (!pending) {
    pending = jobService
      .getJobOptions()
      .then(toMenu)
      .catch(() => {
        pending = null
        return FALLBACK
      })
  }
  return pending
}

/**
 * The provider menu, from the backend's `GET /jobs/options`. Until the answer arrives, and
 * when the backend cannot be reached or does not have the route, the built-in list is used.
 */
export function useJobOptions(): LoadedProviderMenu {
  const [menu, setMenu] = useState<LoadedProviderMenu>({ ...FALLBACK, loaded: false })

  useEffect(() => {
    let alive = true
    loadProviderMenu().then((answer) => {
      if (alive) setMenu({ ...answer, loaded: true })
    })
    return () => {
      alive = false
    }
  }, [])

  return menu
}
