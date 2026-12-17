import { createSelector } from '@reduxjs/toolkit'
import { name } from '@/features/ble/slices'
import type { BleFeatureState } from '@/features/ble/types'

const STATUS_LABELS: Record<string, string> = {
  connected: 'Подключено',
  connecting: 'Соединение…',
  scanning: 'Поиск…',
  disconnected: 'Отключено',
  error: 'Ошибка связи',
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
  (status) => status === 'connected',
)

export const selectors = {
  selectBleState,
  selectBleStatus,
  selectBattery,
  selectIsPlaying,
  selectStatusLabel,
  selectIsConnected,
}