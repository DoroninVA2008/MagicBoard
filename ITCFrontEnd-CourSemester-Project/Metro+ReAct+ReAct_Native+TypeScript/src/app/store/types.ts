import type { store } from '@/app/store/store'
import type { rootReducer, slices } from '@/app/store/slices'

export type RootState = ReturnType<typeof rootReducer>
export type AppDispatch = typeof store.dispatch
export type SliceName = keyof typeof slices

export interface RootStackParamList {
  HomeScreen: undefined
  ManagementScreen: {
    id: number
    inDev: string
    imageUrl: string
    name: string
    author: string
  }
  TaleScreen: {
    id: number
    inDev: string
    imageUrl: string
    name: string
    author: string
  }
}

export default function IgnoreRoute() {
  return null
}