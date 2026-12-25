import React from 'react'
import { render, waitFor } from '@testing-library/react-native'
import { MusicSlider } from '../muslider'

describe('MusicSlider View', () => {
  it('передаёт длительность сказки через onDurationChange при инициализации', async () => {
    const mockOnDurationChange = jest.fn()

    render(
      <MusicSlider
        taleId={1}
        isActive={false}
        onDurationChange={mockOnDurationChange}
      />,
    )

    await waitFor(() => {
      expect(mockOnDurationChange).toHaveBeenCalledWith(350000)
    })
  })
})