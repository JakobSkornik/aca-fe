/** The writers a job can choose (backend `commentary_writer`). */
export type CommentaryWriter = 'b' | 'p' | 't'

export const DEFAULT_COMMENTARY_WRITER: CommentaryWriter = 'b'

export const COMMENTARY_WRITER_OPTIONS: {
  value: CommentaryWriter
  label: string
  hint: string
  explanation: string
}[] = [
  {
    value: 'b',
    label: 'B · Model with features',
    hint: 'free text from position, lines and features',
    explanation:
      'The language model reads the position, the engine lines and the measured features along both lines, and writes the comment freely.',
  },
  {
    value: 'p',
    label: 'P · Checked statements',
    hint: 'text from the statements of the rules',
    explanation:
      'The language model writes only from the statements the rules produced. Every sentence cites its statements and the program checks the text.',
  },
  {
    value: 't',
    label: 'T · Template',
    hint: 'fixed sentences, no language model',
    explanation: 'Fixed sentences built from the same statements, without a language model.',
  },
]

/** Display name of a stored writer value; empty when the game does not record one. */
export function commentaryWriterLabel(value: string | null | undefined): string {
  return COMMENTARY_WRITER_OPTIONS.find((o) => o.value === value)?.label ?? ''
}
