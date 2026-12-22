import { combineReducers } from '@reduxjs/toolkit'
import { BleFeature } from '@/features/ble'
import { TalesFeature } from '@/features/tales'

export const slices = {
  ...BleFeature.reducer,
  ...TalesFeature.reducer,
} as const

export const rootReducer = combineReducers(slices)

export default function IgnoreRoute() {
  return null
}