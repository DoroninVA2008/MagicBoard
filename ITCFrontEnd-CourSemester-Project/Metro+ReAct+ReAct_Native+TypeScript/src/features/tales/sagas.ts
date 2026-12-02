import { useEffect, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { put, takeLatest } from 'redux-saga/effects'
import type { AppDispatch } from '@/app/store/types'
import { TALES_RESPONSE } from '../../../mocks/db'
import { fetchTales, setTales, setSearchQuery, setError } from '@/features/tales/slices'
import { selectTalesState, selectFilteredTales } from '@/features/tales/selectors'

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
  const { dataSheet, dataTale, searchQuery, loading, error } = useSelector(selectTalesState)
  const filteredTales = useSelector(selectFilteredTales)
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    dispatch(fetchTales())
  }, [dispatch])

  const setQuery = useCallback(
    (value: string) => {
      dispatch(setSearchQuery(value))
    },
    [dispatch],
  )

  return {
    dataSheet,
    dataTale,
    filteredTales,
    query: searchQuery,
    setQuery,
    loading,
    error,
  }
}