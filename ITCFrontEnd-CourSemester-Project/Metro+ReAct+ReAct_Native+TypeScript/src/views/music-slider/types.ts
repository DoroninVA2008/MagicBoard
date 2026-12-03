export interface MusicSliderProps {
  taleId?: number
  audioUrl?: string
  isActive: boolean
  duration?: number
  initialProgress?: number
  onProgressChange?: (ms: number) => void
  onDurationChange?: (durationMs: number) => void
}