export type BleCommand = 'START' | 'PAUSE' | (string & {})
export type BlePatch = Partial<BoardState>
export type BleStatus = 'idle' | 'scanning' | 'connecting' | 'connected' | 'disconnected' | 'error'
export type TransportMode = 'bridge' | 'emulator' | 'web-serial'

export type Command =
  | 'PING'
  | 'START'
  | 'PAUSE'
  | 'STOP'
  | 'STATUS'
  | 'LIMITS'
  | `MOVE,${number},${number}`
  | (string & {})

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

export interface BleFeatureState {
  ble: BoardState
}

export interface IBoardTransport {
  connect(mode?: TransportMode, bridgeUrl?: string): Promise<void>
  disconnect(): Promise<void>
  sendCommand(cmd: Command): Promise<boolean>
  sendCoordinates(x: number, y: number): Promise<boolean>
  getStatus(): Promise<void>
  setMode(mode: TransportMode): void
  getMode(): TransportMode
  subscribe(cb: (patch: Partial<BoardState>) => void): () => void
}

export const BLE_SEND_COMMAND = 'ble/sendCommand' as const
export const BLE_SEEK = 'ble/seek' as const