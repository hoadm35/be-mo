/** Where telling a meeting's speakers apart has got to (voices/index.ts says it; the list and the meeting page show it) */
export type VoicesProgress =
  /** in the queue behind other work, or stopped by a recording and waiting to start again */
  | { phase: 'waiting' }
  /** listening to the recording: fraction of it read, 0 to 1 */
  | { phase: 'listening'; fraction: number }
  /** all heard; the voices are being grouped and the lines named */
  | { phase: 'grouping' }
  /** the person skipped it for this meeting: the summary does not wait, and it is not run again by itself */
  | { phase: 'skipped' }
