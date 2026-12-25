import React from 'react'
import { screen } from '@testing-library/react-native'
import { renderWithProviders } from '../../../../test-utils'
import { ScreenOfTale } from '@/pages/screen-of-tale/ui/screen-of-tale'

describe('ScreenOfTale Page', () => {
  it('отображает информацию о выбранной сказке', () => {
    const mockParams = {
      id: 1,
      inDev: '',
      imageUrl: 'https://example.com',
      name: 'Красная Шапочка',
      author: 'Шарль Перро',
    }

    const mockRoute = {
      key: 'TaleScreen-test',
      name: 'TaleScreen' as const,
      params: mockParams,
    }

    renderWithProviders(
      <ScreenOfTale route={mockRoute} navigation={{} as any} />,
      mockParams,
    )

    expect(screen.getByText('Красная Шапочка')).toBeTruthy()
    expect(screen.getByText('Шарль Перро')).toBeTruthy()
  })
})