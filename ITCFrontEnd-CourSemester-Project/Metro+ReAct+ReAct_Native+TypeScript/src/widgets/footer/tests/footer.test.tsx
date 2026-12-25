import React from 'react'
import { screen } from '@testing-library/react-native'
import { renderWithProviders } from '../../../../test-utils'
import { Footer } from '@/widgets/footer'

describe('Footer Widget', () => {
  it('успешно рендерит нижнюю панель навигации внутри стека экранов', () => {
    renderWithProviders(<Footer />)
    expect(screen.toJSON()).not.toBeNull()
  })
})