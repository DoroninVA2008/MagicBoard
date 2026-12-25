import React from 'react'
import { screen } from '@testing-library/react-native'
import { renderWithProviders } from '../../../../test-utils'
import { Tale } from '@/views/tale/ui'

describe('Tale Card View', () => {
  it('рендерит карточку сказки без ошибок', () => {
    renderWithProviders(
      <Tale
        id={1}
        name="Красная Шапочка"
        author="Шарль Перро"
        imageUrl="https://example.com"
        inDev=""
      />,
    )

    expect(screen.toJSON()).not.toBeNull()
  })
})