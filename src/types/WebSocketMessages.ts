// Messages of the commentary stream of a job (`/jobs/{id}/ws`): `{ type, payload }`, with the
// types AI_GENERATION_STATUS, AI_COMMENT_UPDATE and COMMENTARY_COMPLETE.

/** Optional structured PV for hover boards in commentary (from job analysis). */
interface AiCommentPvLineEntry {
  san: string
  fen: string
}

/** Backend-resolved inline annotation token (see annotation_tokens.py). */
export interface ResolvedAnnotationToken {
  type: string
  raw: string
  content: string
  start: number
  end: number
  data: Record<string, unknown> | null
}

/** Full LLM debug (mirrors server `llm_debug` on AI_COMMENT_UPDATE). */
/** Loose by design: every field is optional and the panel guards each one. */
export interface AiCommentLlmDebug {
  move_category?: string | null
  key_moment_type?: string | null
  tier?: { steps: number; effort: string; max_tokens?: number }
  rationale?: Record<string, unknown>
  system_prompts?: { name: string; text: string }[]
  user_text?: string
  passes?: { name: string; effort: string }[]
  token_usage_total?: number | null
  // facts-composer fields (v4+)
  facts_renderings?: Record<string, string>
  facts_contract_ok?: boolean
  forbidden_phrase_hits?: number
  claims?: string[]
  feature_refs?: string[]
}

export interface AiCommentUpdateServerPayload {
  moveId: number
  context: 'mainline' | 'preview'
  data: Record<string, unknown> & {
    has_comment?: boolean
    comment_kind?: string
    commentary_status?: string
    commentary_reason?: string | null
    summary?: string
    commentary?: string
    bullets?: string[]
    pv_line?: AiCommentPvLineEntry[]
    resolved_tokens?: ResolvedAnnotationToken[]
    llm_debug?: AiCommentLlmDebug
  }
}

export interface AiGenerationStatusServerPayload {
  moveId: number
  context: 'mainline' | 'preview'
  status: 'start' | 'end'
  startedAt?: number
  endedAt?: number
  model?: string
  effort?: string
}
