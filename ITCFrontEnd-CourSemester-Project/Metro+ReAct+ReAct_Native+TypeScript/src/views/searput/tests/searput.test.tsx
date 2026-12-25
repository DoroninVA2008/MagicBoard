import React from 'react'
import { render, screen } from '@testing-library/react-native'
import * as SearputModule from '@/views/searput'

const SearchComponent =
  (SearputModule as Record<string, any>).SearchInput ??
  (SearputModule as Record<string, any>).default ??
  Object.values(SearputModule).find((v) => typeof v === 'function')

describe('SearchInput View', () => {
  it('успешно рендерит поле поиска', () => {
    const Component = SearchComponent as React.ComponentType<any>
    render(<Component value="" onChangeText={jest.fn()} />)
    expect(screen.toJSON()).not.toBeNull()
  })
})