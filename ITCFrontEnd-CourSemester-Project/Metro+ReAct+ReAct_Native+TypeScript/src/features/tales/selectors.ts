import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '@/app/store/types'
import type { RoutePoint } from '@/features/tales/types'
import { filterTales } from '@/shared/filput'

const EMPTY_ROUTE: RoutePoint[] = []

export const selectTalesState = (state: RootState) => state.tales
export const selectTalesData = (state: RootState) => state.tales.dataTale
export const selectDataSheet = (state: RootState) => state.tales.dataSheet
export const selectCurrentStory = (state: RootState) => state.tales.currentStory
export const selectCurrentRoute = (state: RootState) => state.tales.currentStory?.route ?? EMPTY_ROUTE
export const selectSearchQuery = (state: RootState) => state.tales.searchQuery
export const selectTalesLoading = (state: RootState) => state.tales.loading
export const selectTalesError = (state: RootState) => state.tales.error

export const selectFilteredTales = createSelector(
  [selectTalesData, selectSearchQuery],
  (tales, query) => filterTales(tales, query),
)

export const selectors = {
  selectTalesState,
  selectTalesData,
  selectDataSheet,
  selectCurrentStory,
  selectCurrentRoute,
  selectSearchQuery,
  selectFilteredTales,
  selectTalesLoading,
  selectTalesError,
}