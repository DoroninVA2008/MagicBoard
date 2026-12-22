import { all, fork } from 'redux-saga/effects'
import { BleFeature } from '@/features/ble'
import { TalesFeature } from '@/features/tales'

export function* rootSaga() {
  yield all([
    fork(BleFeature.rootSaga),
    fork(TalesFeature.rootSaga),
  ])
}

export default function IgnoreRoute() {
  return null
}