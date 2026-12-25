import React from 'react'
import { screen, fireEvent, waitFor } from '@testing-library/react-native'
import { renderWithProviders } from '../../../../test-utils'
import { Management } from '@/pages/management/ui'

describe('Management Page', () => {
  it('отображает статус подключения и выполняет тестовые команды протокола', async () => {
    const mockParams = {
      id: 1,
      inDev: '',
      imageUrl: 'https://example.com',
      name: 'Красная Шапочка',
      author: 'Шарль Перро',
    }

    const mockRoute = {
      key: 'ManagementScreen-unit',
      name: 'ManagementScreen' as const,
      params: mockParams,
    }

    renderWithProviders(
      <Management route={mockRoute} navigation={{} as any} />,
      mockParams,
    )

    // Подключаемся в режиме встроенного эмулятора
    fireEvent.press(screen.getByText('Подключиться'))
    fireEvent.press(screen.getByText('Подключить'))

    // Проверяем команду LIMITS
    fireEvent.press(screen.getByText('LIMITS'))
    await waitFor(() => {
      expect(screen.getByText(/LIMITS:X=0\.\.330,Y=0\.\.300/)).toBeTruthy()
    })

    // Проверяем тестовое перемещение MOVE (165,150)
    fireEvent.press(screen.getByText('Тест MOVE (165,150)'))
    await waitFor(() => {
      expect(screen.getByText(/X: 165 мм, Y: 150 мм/)).toBeTruthy()
    })
  })
})