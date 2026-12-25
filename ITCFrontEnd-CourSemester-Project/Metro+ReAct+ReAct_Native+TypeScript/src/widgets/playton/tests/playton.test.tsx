import React from 'react'
import { render, fireEvent } from '@testing-library/react-native'
import { PlayerButton } from '@/widgets/playton'

describe('PlayerButton Widget', () => {
  it('отправляет START при первом нажатии и PAUSE при повторном', () => {
    const mockOnCommand = jest.fn()

    const { getByRole } = render(
      <PlayerButton
        taleId={1}
        routePoints={[{ t: 0, x: 10, y: 10, event: 'Старт' }]}
        onCommand={mockOnCommand}
      />,
    )

    // Находим кнопку плеера и нажимаем Play
    const button = getByRole('button')
    fireEvent.press(button)
    expect(mockOnCommand).toHaveBeenCalledWith('START')

    // Нажимаем ещё раз (Pause)
    fireEvent.press(button)
    expect(mockOnCommand).toHaveBeenCalledWith('PAUSE')
  })
})
