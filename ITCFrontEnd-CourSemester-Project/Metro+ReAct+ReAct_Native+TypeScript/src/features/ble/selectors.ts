import { createSelector } from '@reduxjs/toolkit'
import { name } from '@/features/ble/slices'
import type { BleFeatureState, BleStatus } from '@/features/ble/types'

const STATUS_LABELS: Record<BleStatus, string> = {
  connected: 'Подключено',
  connecting: 'Соединение…',
  scanning: 'Поиск…',
  disconnected: 'Отключено',
  error: 'Ошибка',
  idle: 'Не подключено',
}

export const selectBleState = (state: BleFeatureState) => state[name]
export const selectBleStatus = (state: BleFeatureState) => state[name].status
export const selectBattery = (state: BleFeatureState) => state[name].battery
export const selectIsPlaying = (state: BleFeatureState) => state[name].isPlaying

export const selectStatusLabel = createSelector(
  [selectBleStatus],
  (status) => STATUS_LABELS[status] ?? 'Не подключено',
)

export const selectIsConnected = createSelector(
  [selectBleStatus],
  (status) => status === 'connected' || status === 'connecting',
)

export const selectors = {
  selectBleState,
  selectBleStatus,
  selectBattery,
  selectIsPlaying,
  selectStatusLabel,
  selectIsConnected,
}