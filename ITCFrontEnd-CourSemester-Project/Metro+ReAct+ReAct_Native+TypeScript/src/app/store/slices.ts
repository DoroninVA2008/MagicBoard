import { combineReducers } from '@reduxjs/toolkit'
import { BleFeature } from '@/features/ble'
import { talesSlice } from '@/features/tales'

export const slices = {
  ...BleFeature.reducer,
    ...talesSlice.reducer,
} as const

export const rootReducer = combineReducers(slices)