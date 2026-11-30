import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { put, takeLatest } from 'redux-saga/effects'
import type { AppDispatch } from '@/app/store/types'
import { TALES_RESPONSE } from '../../../mocks/db'
import { fetchTales, setTales, setError } from '@/features/tales/slices'
import { selectTalesState } from '@/features/tales/selectors'

function* handleFetchTales() {
  try {
    yield put(
      setTales({
        dataSheet: TALES_RESPONSE.header.forName,
        dataTale: TALES_RESPONSE.tales,
      }),
    )
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Ошибка загрузки сказок'
    yield put(setError(message))
  }
}

export function* talesSaga() {
  yield takeLatest(fetchTales.type, handleFetchTales)
}

export const useTale = () => {
  const { dataSheet, dataTale, loading, error } = useSelector(selectTalesState)
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    dispatch(fetchTales())
  }, [dispatch])

  return { dataSheet, dataTale, loading, error }
}
