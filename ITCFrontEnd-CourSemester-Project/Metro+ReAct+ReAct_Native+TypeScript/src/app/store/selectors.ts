import { BleFeature } from '@/features/ble'
import { TalesFeature } from '@/features/tales'

export const {
  selectBleState,
  selectBleStatus,
  selectBattery,
  selectIsPlaying,
} = BleFeature.selectors

export const {
  selectTalesState,
  selectTalesData,
  selectDataSheet,
  selectTalesLoading,
  selectTalesError,
} = TalesFeature.selectors

export default function IgnoreRoute() {
  return null
}