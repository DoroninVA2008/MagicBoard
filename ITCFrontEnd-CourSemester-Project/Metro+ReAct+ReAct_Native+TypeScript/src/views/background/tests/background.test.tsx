import React from 'react'
import { render, screen } from '@testing-library/react-native'
import { BackgroundSun } from '@/views/background/Sun/BackgroundSun'
import { BackgroundMoon } from '@/views/background/Moon/BackgroundMoon'

describe('Background Views', () => {
  it('рендерит дневной и ночной фоны без ошибок', () => {
    const sunTree = render(<BackgroundSun />)
    expect(sunTree.toJSON()).not.toBeNull()

    const moonTree = render(<BackgroundMoon />)
    expect(moonTree.toJSON()).not.toBeNull()
  })
})
