export type BleCommand = 'START' | 'PAUSE'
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
  [name]: BoardState
}

export const BLE_SEND_COMMAND = 'ble/sendCommand' as const
export const BLE_SEEK = 'ble/seek' as const