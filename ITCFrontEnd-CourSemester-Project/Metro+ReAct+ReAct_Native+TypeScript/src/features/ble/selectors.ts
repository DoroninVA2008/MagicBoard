import { createSelector } from '@reduxjs/toolkit'
import { name } from '@/features/ble/slices'
import type { BoardState } from '@/features/ble/types'

type BleFeatureState = {
    [name]: BoardState
}

const root = (state: BleFeatureState) => state[name];

const selectBleState = createSelector([root], rootData => rootData) // rootData.ble
const selectBleStatus = createSelector([root], rootData => rootData.status)
const selectBattery = createSelector([root], rootData => rootData.battery)
const selectIsPlaying = createSelector([root], rootData => rootData.isPlaying)

export const selectors = {
    selectBleState,
    selectBleStatus,
    selectBattery,
    selectIsPlaying
}