export type JobStatus = 'waiting' | 'processing' | 'engine_complete' | 'completed' | 'failed'

/** Mirrors backend `PgnMetadata`. */
export interface JobPgnHeaders {
  whiteName: string
  blackName: string
  whiteElo: number | null
  blackElo: number | null
  event: string
  site: string
  /** [Round] header — the game number identifying the game within a match. */
  round: string
  opening: string
  eco: string | null
  result: string
}

export interface JobResponse {
  job_id: string
  status: JobStatus
  queue_position: number | null
  progress: number | null
  message: string | null
  created_at: number
  pgn_headers: JobPgnHeaders | null
  move_count: number | null
  llm_provider: string | null
  llm_effort: string | null
  commentary_level?: string | null
  comment_side?: string | null
  commentary_writer?: string | null
  error: string | null
  queued_ahead: number | null
  pgn_preview: string | null
}
