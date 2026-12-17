export const BLE_UUIDS = {
  SERVICE: '0000FFE0-0000-1000-8000-00805F9B34FB',
  COMMAND_CHAR: '0000FFE1-0000-1000-8000-00805F9B34FB',
  STATUS_CHAR: '0000FFE2-0000-1000-8000-00805F9B34FB',
  BATTERY_CHAR: '0000FFE3-0000-1000-8000-00805F9B34FB',
  PROGRESS_CHAR: '0000FFE4-0000-1000-8000-00805F9B34FB',
} as const

export type TransportMode = 'bridge' | 'emulator' | 'web-serial'

export type Command =
  | 'PING'
  | 'START'
  | 'PAUSE'
  | 'STOP'
  | 'STATUS'
  | 'LIMITS'
  | `MOVE,${number},${number}`
  | string

export type BleStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error'

export interface BoardState {
  status: BleStatus
  transportMode: TransportMode
  deviceName?: string
  battery: number | null
  progress: number
  duration: number
  isPlaying: boolean
  lastCoordinates: string | null
  lastResponse: string | null
  errorMessage: string | null
}