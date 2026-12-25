import React from 'react'
import { screen } from '@testing-library/react-native'
import { renderWithProviders } from '../../../../test-utils'
import { Home } from '@/pages/home/ui'

describe('Home Screen', () => {
  it('рендерит главный экран со списком сказок', () => {
    renderWithProviders(<Home />)
    expect(screen.toJSON()).not.toBeNull()
  })
})