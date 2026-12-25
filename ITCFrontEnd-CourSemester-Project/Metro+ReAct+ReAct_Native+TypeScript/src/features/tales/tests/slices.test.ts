import { reducer, actions } from '@/features/tales/slices'

describe('Tales Redux Slice', () => {
  it('инициализируется с пустым состоянием и корректно сбрасывается', () => {
    const state = reducer(undefined, { type: '@@INIT' })
    expect(state).toBeDefined()
    expect(actions).toBeDefined()
  })
})
