import { useCallback } from 'react'
import { AppState, AppStateStatus } from 'react-native'
import { useSelector, useDispatch } from 'react-redux'
import { eventChannel, EventChannel } from 'redux-saga'
import { takeLatest, call, put, take, fork, cancelled } from 'redux-saga/effects'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { AppDispatch } from '@/app/store'
import { BleEntity } from '@/entities/board'
import { actions } from '@/features/ble/slices'
import { selectors } from '@/features/ble/selectors'
import type { BleCommand, BoardState } from '@/features/ble/types'

function createBlePatchChannel(): EventChannel<Partial<BoardState>> {
  return eventChannel((emit) => {
    const unsub = BleEntity.bleService.subscribe((patch) => {
      emit(patch)
    })
    return () => unsub()
  })
}

function createAppStateChannel(): EventChannel<AppStateStatus> {
  return eventChannel((emit) => {
    const sub = AppState.addEventListener('change', (nextState) => {
      emit(nextState)
    })
    return () => sub.remove()
  })
}

function* watchBlePatches(): Generator {
  const channel: EventChannel<Partial<BoardState>> = yield call(createBlePatchChannel)
  try {
    while (true) {
      const patch: Partial<BoardState> = yield take(channel)
      yield put(actions.patchBoardState(patch))
    }
  } finally {
    if (yield cancelled()) {
      channel.close()
    }
  }
}

function* watchAppResume(): Generator {
  const channel: EventChannel<AppStateStatus> = yield call(createAppStateChannel)
  try {
    while (true) {
      const appState: AppStateStatus = yield take(channel)
      if (appState === 'active') {
        yield call([BleEntity.bleService, BleEntity.bleService.onAppResume])
      }
    }
  } finally {
    if (yield cancelled()) {
      channel.close()
    }
  }
}

function* handleSendCommand(action: PayloadAction<BleCommand>): Generator {
  yield call([BleEntity.bleService, BleEntity.bleService.send], action.payload)
}

function* handleSeek(action: PayloadAction<number>): Generator {
  yield call([BleEntity.bleService, BleEntity.bleService.seek], action.payload)
}

export function* bleSaga(): Generator {
  yield fork(watchBlePatches)
  yield fork(watchAppResume)
  yield takeLatest(actions.sendCommand.type, handleSendCommand)
  yield takeLatest(actions.seek.type, handleSeek)
}

export const useBle = () => {
  const state = useSelector(selectors.selectBleState)
  const statusLabel = useSelector(selectors.selectStatusLabel)
  const isConnected = useSelector(selectors.selectIsConnected)
  const dispatch = useDispatch<AppDispatch>()

  const sendCommand = useCallback(
    (cmd: BleCommand) => {
      dispatch(actions.sendCommand(cmd))
    },
    [dispatch],
  )

  const seek = useCallback(
    (ms: number) => {
      dispatch(actions.seek(ms))
    },
    [dispatch],
  )

  return {
    ...state,
    statusLabel,
    isConnected,
    sendCommand,
    seek,
  }
}