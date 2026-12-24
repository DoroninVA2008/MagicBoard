import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit'
import type { BoardState, BleStatus, BleCommand, TransportMode } from '@/features/ble/types'

const bleInitial: BoardState = {
  status: 'idle',
  transportMode: 'emulator',
  battery: null,
  progress: 0,
  duration: 0,
  isPlaying: false,
  lastCoordinates: null,
  lastResponse: null,
  errorMessage: null,
}

export const { reducer, actions, name } = createSlice({
  name: 'ble',
  initialState: bleInitial,
  reducers: {
    patchBoardState(state, action: PayloadAction<Partial<BoardState>>) {
      Object.assign(state, action.payload)
    },
    setStatus(state, action: PayloadAction<BleStatus>) {
      state.status = action.payload
    },
    setTransportMode(state, action: PayloadAction<TransportMode>) {
      state.transportMode = action.payload
    },
    setBattery(state, action: PayloadAction<number | null>) {
      state.battery = action.payload
    },
    resetBoard(state) {
      Object.assign(state, bleInitial)
    },
    connectBoard(_state, _action: PayloadAction<{ mode?: TransportMode; bridgeUrl?: string } | undefined>) {},
    disconnectBoard(_state) {},
    sendCommand(_state, _action: PayloadAction<BleCommand>) {},
    sendCoordinates(_state, _action: PayloadAction<{ x: number; y: number }>) {},
    seek(_state, _action: PayloadAction<number>) {},
  },
})