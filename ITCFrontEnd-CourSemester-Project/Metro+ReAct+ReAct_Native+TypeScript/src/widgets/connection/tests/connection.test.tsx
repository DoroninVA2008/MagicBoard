import React from 'react'
import { screen, fireEvent } from '@testing-library/react-native'
import { renderWithProviders } from '../../../../test-utils'
import { ConnectionModal } from '@/widgets/connection'

describe('ConnectionModal Widget', () => {
  it('отображает варианты подключения и показывает поле адреса для USB Bridge', () => {
    const mockOnClose = jest.fn()

    renderWithProviders(<ConnectionModal visible={true} onClose={mockOnClose} />)

    // Проверяем заголовок и пункты режимов
    expect(screen.getByText('Подключение к MagicBoard')).toBeTruthy()
    expect(screen.getByText('1. Режим эмуляции Arduino (без доски)')).toBeTruthy()
    expect(screen.getByText('2. Windows USB Bridge (BlueStacks → COM5)')).toBeTruthy()

    // Переключаемся на режим USB Bridge и проверяем появление поля ввода адреса
    fireEvent.press(screen.getByText('2. Windows USB Bridge (BlueStacks → COM5)'))
    expect(screen.getByPlaceholderText('ws://10.0.2.2:8765')).toBeTruthy()

    // Проверяем закрытие модального окна
    fireEvent.press(screen.getByText('Закрыть'))
    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })
})
