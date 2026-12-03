import { useEffect, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { put, call, takeLatest } from 'redux-saga/effects'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { AppDispatch } from '@/app/store/types'
import { getTalesList, getStoryRoute } from '@/app/api'
import {
  fetchTales,
  setTales,
  fetchStoryById,
  setCurrentStory,
  setSearchQuery,
  setError,
} from '@/features/tales/slices'
import {
  selectTalesState,
  selectFilteredTales,
  selectCurrentRoute,
} from '@/features/tales/selectors'
import type { Tale, StoryDetails } from '@/features/tales/types'

function* handleFetchTales(): Generator {
  try {
    const rawData = (yield call(getTalesList)) as Array<Record<string, any>>

    if (!Array.isArray(rawData) || rawData.length === 0) {
      throw new Error('Пустой ответ от сервера сказок')
    }

    const headerItem = rawData.find((item) => 'forName' in item)
    const defaultInDev = headerItem?.InDev || headerItem?.inDev || 'В разработке'

    const tales: Tale[] = rawData
      .filter((item) => 'id' in item && 'name' in item)
      .map((item) => ({
        id: item.id,
        inDev: item.inDev || item.InDev || defaultInDev,
        imageUrl: item.imageUrl,
        name: item.name,
        author: item.author,
      }))

    yield put(
      setTales({
        dataSheet: headerItem?.forName || 'Сказки',
        dataTale: tales,
      }),
    )
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Ошибка загрузки сказок'
    yield put(setError(message))
  }
}

function* handleFetchStoryById(action: PayloadAction<number>): Generator {
  try {
    const story = (yield call(getStoryRoute, action.payload)) as StoryDetails | null
    if (!story) {
      throw new Error(`Сказка #${action.payload} не найдена`)
    }
    yield put(setCurrentStory(story))
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Ошибка загрузки маршрута сказки'
    yield put(setError(message))
  }
}

export function* talesSaga(): Generator {
  yield takeLatest(fetchTales.type, handleFetchTales)
  yield takeLatest(fetchStoryById.type, handleFetchStoryById)
}

export const useTale = () => {
  const { dataSheet, dataTale, currentStory, searchQuery, loading, error } =
    useSelector(selectTalesState)
  const filteredTales = useSelector(selectFilteredTales)
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    if (!dataTale.length) {
      dispatch(fetchTales())
    }
  }, [dataTale.length, dispatch])

  const loadStory = useCallback(
    (id: number) => {
      dispatch(fetchStoryById(id))
    },
    [dispatch],
  )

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
    currentStory,
    loadStory,
    query: searchQuery,
    setQuery,
    loading,
    error,
  }
}

// Изолированный хук для экрана Management: грузит сказку по id и готовит данные для плеера
export const useStoryDetails = (params?: Partial<Tale>) => {
  const {
    id = 0,
    imageUrl = 'https://radionetplus.ru',
    name = 'Unknown Tale',
    author = 'Unknown Author',
  } = params || {}

  const { currentStory, loading, error } = useSelector(selectTalesState)
  const storyRoute = useSelector(selectCurrentRoute)
  const dispatch = useDispatch<AppDispatch>()

  useEffect(() => {
    if (id > 0) {
      dispatch(fetchStoryById(id))
    }
  }, [id, dispatch])

  const isTaleSelected = name !== 'Unknown Tale' && author !== 'Unknown Author'

  return {
    id,
    title: currentStory?.title || name,
    author: currentStory?.author || author,
    coverUrl: currentStory?.cover_url || imageUrl,
    audioUrl: currentStory?.audio_url,
    storyRoute,
    isTaleSelected,
    loading,
    error,
  }
}