import React, { type FC } from 'react'
import { Provider } from 'react-redux'
import { store } from '@/app/store'
import { Stack } from 'expo-router'

export default function RootLayout(): React.FC {
  return (
    <Provider store={store}>
      <Stack screenOptions={{ headerShown: false }} />
    </Provider>
  )
}