import { type FC } from 'react'
import { createStackNavigator } from '@react-navigation/stack'
import { View, Platform } from 'react-native'
import { Home } from '@/pages/home/ui'
import { Management } from '@/pages/management/ui'
import { ScreenOfTale } from '@/pages/screen-of-tale/ui'
import type { RootStackParamList } from '@/app/store'

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  const origError = console.error;

  console.error = (...args: any[]) => {
    origError.apply(console, args);
  };
  try {
    const { LogBox } = require('react-native');
    LogBox?.ignoreAllLogs?.(true);
  } 
    catch {
      // ignore LogBox error on web
    }
}

const Index: FC = () => {
  const Stack = createStackNavigator<RootStackParamList>()
  
  return (
      <View style={{ flex: 1 }}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="HomeScreen" component={Home} />
          <Stack.Screen name="ManagementScreen" component={Management} />
          <Stack.Screen name="TaleScreen" component={ScreenOfTale} />
        </Stack.Navigator>
      </View>
  )
}


export default Index