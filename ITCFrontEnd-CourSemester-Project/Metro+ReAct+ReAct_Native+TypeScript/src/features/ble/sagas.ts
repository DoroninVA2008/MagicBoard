import { useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import type { EventChannel } from 'redux-saga'
import { eventChannel } from 'redux-saga'
import { takeLatest, call, put, take, fork, cancelled } from 'redux-saga/effects'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { AppDispatch } from '@/app/store'
import { boardTransport } from '@/shared/bluetooth/trans'
import type { BoardState, Command, TransportMode } from '@/features/ble/types'
import { actions } from '@/features/ble/slices'
import { selectors } from '@/features/ble/selectors'

function createTransportPatchChannel(): EventChannel<Partial<BoardState>> {
  return eventChannel((emit) => {
    const unsub = boardTransport.subscribe((patch) => {
      emit(patch)
    })
    return () => unsub()
  })
}

function* watchTransportPatches(): Generator {
  const channel: EventChannel<Partial<BoardState>> = yield call(createTransportPatchChannel)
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

function* handleConnect(
  action: PayloadAction<{ mode?: TransportMode; bridgeUrl?: string } | undefined>,
): Generator {
  try {
    yield call(
      [boardTransport, boardTransport.connect],
      action.payload?.mode,
      action.payload?.bridgeUrl,
    )
  } catch {
    // Ошибка уже записана в errorMessage через emit в boardTransport
  }
}

function* handleDisconnect(): Generator {
  yield call([boardTransport, boardTransport.disconnect])
}

function* handleSendCommand(action: PayloadAction<Command>): Generator {
  yield call([boardTransport, boardTransport.sendCommand], action.payload)
}

function* handleSendCoordinates(action: PayloadAction<{ x: number; y: number }>): Generator {
  yield call([boardTransport, boardTransport.sendCoordinates], action.payload.x, action.payload.y)
}

export function* bleSaga(): Generator {
  yield fork(watchTransportPatches)
  yield takeLatest(actions.connectBoard.type, handleConnect)
  yield takeLatest(actions.disconnectBoard.type, handleDisconnect)
  yield takeLatest(actions.sendCommand.type, handleSendCommand)
  yield takeLatest(actions.sendCoordinates.type, handleSendCoordinates)
}

export const useBle = () => {
  const state = useSelector(selectors.selectBleState)
  const statusLabel = useSelector(selectors.selectStatusLabel)
  const isConnected = useSelector(selectors.selectIsConnected)
  const dispatch = useDispatch<AppDispatch>()

  const connect = useCallback(
    (mode?: TransportMode, bridgeUrl?: string) => {
      dispatch(actions.connectBoard({ mode, bridgeUrl }))
    },
    [dispatch],
  )

  const disconnect = useCallback(() => {
    dispatch(actions.disconnectBoard())
  }, [dispatch])

  const sendCommand = useCallback(
    (cmd: Command) => {
      dispatch(actions.sendCommand(cmd))
    },
    [dispatch],
  )

  const sendCoordinates = useCallback(
    (x: number, y: number) => {
      dispatch(actions.sendCoordinates({ x, y }))
    },
    [dispatch],
  )

  const setTransportMode = useCallback(
    (mode: TransportMode) => {
      boardTransport.setMode(mode)
      dispatch(actions.setTransportMode(mode))
    },
    [dispatch],
  )

  return {
    ...state,
    statusLabel,
    isConnected,
    connect,
    disconnect,
    sendCommand,
    sendCoordinates,
    setTransportMode,
  }
}