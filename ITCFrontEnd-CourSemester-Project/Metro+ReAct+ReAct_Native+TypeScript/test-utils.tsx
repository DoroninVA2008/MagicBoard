import React, { type ReactElement } from 'react'
import { render, type RenderOptions } from '@testing-library/react-native'
import { Provider } from 'react-redux'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { store } from '@/app/store'

const Stack = createStackNavigator()

export const renderWithProviders = (
  ui: ReactElement,
  initialParams: Record<string, any> = {},
  options?: Omit<RenderOptions, 'wrapper'>,
) => {
  const ScreenComponent = () => ui

  return render(
    <Provider store={store}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="TestScreen"
            component={ScreenComponent}
            initialParams={initialParams}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>,
    options,
  )
}

export * from '@testing-library/react-native'