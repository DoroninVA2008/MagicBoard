import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import type { BoardState, BleStatus, BleCommand } from '@/features/ble'

const bleInitial: BoardState = {
  status: 'idle',
  battery: null,
  progress: 0,
  duration: 0,
  isPlaying: false,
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
    setBattery(state, action: PayloadAction<number | null>) {
      state.battery = action.payload
    },
    resetBoard(state) {
      Object.assign(state, bleInitial)
    },
    // Триггеры для саг (редьюсер стор не меняет, но экшен попадает в saga middleware)
    sendCommand(_state, _action: PayloadAction<BleCommand>) {},
    seek(_state, _action: PayloadAction<number>) {},
  },
})