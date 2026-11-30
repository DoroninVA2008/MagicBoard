import { all, fork } from 'redux-saga/effects'
import { BleFeature } from '@/features/ble'

export function* rootSaga() {
  yield all([fork(BleFeature.rootSaga)])
}