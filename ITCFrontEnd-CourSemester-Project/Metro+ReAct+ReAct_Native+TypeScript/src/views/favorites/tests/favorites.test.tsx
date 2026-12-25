import React from 'react'
import { render, screen } from '@testing-library/react-native'
import { FavoritesIcon } from '@/views/favorites'

describe('Favorites View', () => {
  it('успешно рендерит компонент избранного', () => {
    render(<FavoritesIcon />)
    expect(screen.toJSON()).not.toBeNull()
  })
})