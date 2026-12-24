import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit'
import type { Tale, TalesState, StoryDetails } from '@/features/tales/types'

const talesInitial: TalesState = {
  dataSheet: 'Сказки',
  dataTale: [],
  currentStory: null,
  searchQuery: '',
  loading: false,
  error: null,
}

export const talesSlice = createSlice({
  name: 'tales',
  initialState: talesInitial,
  reducers: {
    fetchTales(state) {
      state.loading = true
      state.error = null
    },
    setTales(state, action: PayloadAction<{ dataSheet: string; dataTale: Tale[] }>) {
      state.dataSheet = action.payload.dataSheet
      state.dataTale = action.payload.dataTale
      state.loading = false
      state.error = null
    },
    fetchStoryById(state, _action: PayloadAction<number>) {
      state.loading = true
      state.error = null
      state.currentStory = null
    },
    setCurrentStory(state, action: PayloadAction<StoryDetails | null>) {
      state.currentStory = action.payload
      state.loading = false
      state.error = null
    },
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload
      state.loading = false
    },
  },
})

export const { name, reducer, actions } = talesSlice
export const {
  fetchTales,
  setTales,
  fetchStoryById,
  setCurrentStory,
  setSearchQuery,
  setLoading,
  setError,
} = talesSlice.actions