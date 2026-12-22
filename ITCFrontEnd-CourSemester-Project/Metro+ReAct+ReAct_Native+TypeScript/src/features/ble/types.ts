import type { Command, TransportMode } from '@/entities/board/types'

export type BleCommand = 'START' | 'PAUSE' | string
export type BlePatch = Partial<BoardState>
export type BleStatus = 'idle' | 'scanning' | 'connecting' | 'connected' | 'disconnected' | 'error'

export type BoardState = {
  status: BleStatus
  battery: number | null
  progress: number
  duration: number
  isPlaying: boolean
  deviceName?: string
}

export type BleFeatureState = {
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