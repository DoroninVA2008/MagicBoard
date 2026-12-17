import type { Command } from '@/entities/board/types'

interface RoutePoint {
  t: number
  x: number
  y: number
  event?: string
}

export interface PlayerButtonProps {
  taleId?: number
  audioUrl?: string
  routePoints?: RoutePoint[]
  onCommand?: (cmd: Command) => void
  onCoordinates?: (x: number, y: number) => void
  isPlaying?: boolean
}
