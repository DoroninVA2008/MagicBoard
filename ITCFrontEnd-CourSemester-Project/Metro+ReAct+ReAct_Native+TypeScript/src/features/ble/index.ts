import { reducer, actions, name } from '@/features/ble/slices'
import { selectors } from '@/features/ble/selectors'
import { bleSaga, bleSendCommand, bleSeek, useBle } from '@/features/ble/sagas'

export const BleFeature = {
  reducer: {
    [name]: reducer,
  },
  actions: {
    ...actions,
    bleSendCommand,
    bleSeek,
  },
  rootSaga: bleSaga,
  selectors,
  useBle,
}