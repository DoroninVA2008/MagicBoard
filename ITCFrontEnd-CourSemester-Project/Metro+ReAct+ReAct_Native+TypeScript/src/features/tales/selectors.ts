import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '@/app/store/types'
import { filterTales } from '@/shared/filput'

export const selectTalesState = (state: RootState) => state.tales
export const selectTalesData = (state: RootState) => state.tales.dataTale
export const selectDataSheet = (state: RootState) => state.tales.dataSheet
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
  selectSearchQuery,
  selectFilteredTales,
  selectTalesLoading,
  selectTalesError,
}