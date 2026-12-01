import { JobResponse } from '@/types/Job'
import { GameJson } from '@/types/GameJson'

export type ProviderAlert = { provider: string; kind: 'credits'; since: number; last_seen: number; message: string }

/** What a job may choose and the backend's defaults (`GET /jobs/options`). */
export type JobOptions = {
  providers: {
    key: string
    label: string
    model: string | null
    /** The backend has the provider's API key and knows a model for it. */
    configured: boolean
    supports_effort: boolean
  }[]
  default_provider: string
  efforts: string[]
  default_effort: string
  writers: { key: string; description: string }[]
  default_writer: string
  levels: string[]
  default_level: string
  sides: string[]
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

function apiUrlToWsBase(apiUrl: string): string {
  if (apiUrl.startsWith('https://')) {
    return `wss://${apiUrl.slice('https://'.length)}`
  }
  if (apiUrl.startsWith('http://')) {
    return `ws://${apiUrl.slice('http://'.length)}`
  }
  return apiUrl
}

class JobService {
  async submitJob(
    pgn: string,
    opts?: {
      llm_provider?: string
      llm_effort?: string
      commentary_level?: string
      comment_side?: string
      commentary_writer?: string
    },
  ): Promise<JobResponse> {
    const res = await fetch(`${API_URL}/jobs/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pgn_string: pgn,
        llm_provider: opts?.llm_provider,
        llm_effort: opts?.llm_effort,
        commentary_level: opts?.commentary_level,
        comment_side: opts?.comment_side,
        commentary_writer: opts?.commentary_writer,
      }),
    })
    if (!res.ok) {
      throw new Error(`Submission failed: ${res.statusText}`)
    }
    return res.json()
  }

  async listJobs(limit = 20): Promise<JobResponse[]> {
    const res = await fetch(`${API_URL}/jobs?limit=${limit}`)
    if (!res.ok) {
      throw new Error(`Failed to list jobs: ${res.statusText}`)
    }
    return res.json()
  }

  async retryJob(jobId: string): Promise<JobResponse> {
    const res = await fetch(`${API_URL}/jobs/${jobId}/retry`, {
      method: 'POST',
    })
    if (!res.ok) {
      const t = await res.text()
      throw new Error(t || `Retry failed: ${res.statusText}`)
    }
    return res.json()
  }

  /** Providers, models and defaults of the backend (its app/config/llm.py and .env). */
  async getJobOptions(): Promise<JobOptions> {
    const res = await fetch(`${API_URL}/jobs/options`)
    if (!res.ok) {
      throw new Error(`Failed to get job options: ${res.statusText}`)
    }
    return res.json()
  }

  /** Providers whose last call failed for lack of credits; cleared by the next successful call. */
  async getProviderAlerts(): Promise<ProviderAlert[]> {
    const res = await fetch(`${API_URL}/jobs/provider-alerts`)
    if (!res.ok) {
      throw new Error(`Failed to get provider alerts: ${res.statusText}`)
    }
    return res.json()
  }

  async getJobStatus(jobId: string): Promise<JobResponse> {
    const res = await fetch(`${API_URL}/jobs/${jobId}/status`)
    if (!res.ok) {
      throw new Error(`Failed to get status: ${res.statusText}`)
    }
    return res.json()
  }

  async getGameJson(jobId: string): Promise<GameJson> {
    const res = await fetch(`${API_URL}/jobs/${jobId}/game`)
    if (!res.ok) {
      throw new Error(`Failed to get game JSON: ${res.statusText}`)
    }
    return res.json()
  }

  /** Annotated PGN export (comments, [%eval], NAGs, variations). */
  async getGamePgn(jobId: string): Promise<string> {
    const res = await fetch(`${API_URL}/jobs/${jobId}/pgn`)
    if (!res.ok) {
      throw new Error(`Failed to get PGN: ${res.statusText}`)
    }
    return res.text()
  }

  /** WebSocket URL for streaming LLM commentary (`/jobs/{id}/ws`). */
  getCommentaryWsUrl(jobId: string): string {
    const wsBase = process.env.NEXT_PUBLIC_WS_URL || apiUrlToWsBase(API_URL)
    const base = wsBase.replace(/\/$/, '')
    return `${base}/jobs/${jobId}/ws`
  }
}

export const jobService = new JobService()
