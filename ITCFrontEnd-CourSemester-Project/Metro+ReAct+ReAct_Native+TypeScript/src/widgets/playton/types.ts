export interface PlayerButtonProps {
  taleId?: number
  audioUrl?: string
  routePoints?: RoutePoint[]
  onCommand?: (cmd: BleCommand) => void
  onSeek?: (ms: number) => void
  isPlaying?: boolean
}