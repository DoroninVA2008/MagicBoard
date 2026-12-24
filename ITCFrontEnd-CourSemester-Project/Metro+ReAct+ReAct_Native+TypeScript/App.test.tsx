import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native'
import App from './App'
import { renderWithProviders } from './test-utils'
import { Management } from '@/pages/management/ui'

describe('MagicBoard App Integration Tests', () => {
  it('успешно рендерит корневое приложение App без падений', async () => {
    render(<App />)
    await waitFor(() => {
      expect(screen.toJSON()).not.toBeNull()
    })
  })

  it('отображает экран управления MagicBoard и отправляет тестовую команду PING', async () => {
    const mockParams = {
      id: 1,
      inDev: '',
      imageUrl: 'https://example.com',
      name: 'Красная Шапочка',
      author: 'Шарль Перро',
    }

    const mockRoute = {
      key: 'ManagementScreen-test',
      name: 'ManagementScreen' as const,
      params: mockParams,
    }

    renderWithProviders(
      <Management route={mockRoute} navigation={{} as any} />,
      mockParams,
    )

    expect(screen.getAllByText('MagicBoard v2').length).toBeGreaterThan(0)
    expect(screen.getByText('Красная Шапочка')).toBeTruthy()

    // Подключаемся в режиме встроенного эмулятора Arduino
    fireEvent.press(screen.getByText('Подключиться'))
    fireEvent.press(screen.getByText('Подключить'))

    // Нажимаем кнопку PING и ждём ответ PONG от эмулятора
    fireEvent.press(screen.getByText('PING'))
    await waitFor(() => {
      expect(screen.getByText(/PONG/)).toBeTruthy()
    })
  })
})