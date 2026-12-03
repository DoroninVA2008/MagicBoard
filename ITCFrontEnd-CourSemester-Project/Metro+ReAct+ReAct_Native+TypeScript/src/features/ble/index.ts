export type {
  BleCommand,
  BlePatch,
  BleStatus,
  BoardState,
  BleFeatureState,
} from '@/features/ble/types'

import { reducer, actions, name } from '@/features/ble/slices'
import { selectors } from '@/features/ble/selectors'
import { bleSaga, useBle } from '@/features/ble/sagas'

export const BleFeature = {
  reducer: {
    [name]: reducer,
  },
  actions: {
    ...actions,
    bleSendCommand: actions.sendCommand,
    bleSeek: actions.seek,
  },
  rootSaga: bleSaga,
  selectors,
  useBle,
}