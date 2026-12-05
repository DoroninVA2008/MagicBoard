import { reducer, actions, name } from '@/features/tales/slices'
import { selectors } from '@/features/tales/selectors'
import { talesSaga, useTale, useStoryDetails } from '@/features/tales/sagas'

export type {
  RoutePoint,
  StoryDetails,
  Tale,
  TaleHeader,
  TalesResponse,
  TalesState,
  TalesStackParamList,
} from '@/features/tales/types'

export const TalesFeature = {
  reducer: {
    [name]: reducer,
  },
  actions: {
    ...actions,
  },
  rootSaga: talesSaga,
  selectors,
  useTale,
  useStoryDetails,
}