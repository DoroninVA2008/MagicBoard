import React, { type FC } from 'react'
import { ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { Tale } from '@/views/tale/ui'
import { Footer } from '@/widgets/footer'
import { SearPut } from '@/views/searput'
import { COLORS } from '@/constant'
import { TalesFeature, type Tale as TaleItem, type TalesStackParamList } from '@/features/tales'
import { BackgroundSun } from '@/views/background/Sun'
import { BackgroundMoon } from '@/views/background/Moon'
import { styles } from '@/pages/home/ui/styles'

export const Home: React.FC = () => {
  const { dataSheet, filteredTales, query, setQuery } = TalesFeature.useTale()
  const navigation = useNavigation<NativeStackNavigationProp<TalesStackParamList>>()
  const dateLogin = new Date().getHours()
  const isDay = dateLogin < 19 && dateLogin > 7

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: isDay ? COLORS.HOME_BACKGROUND_SUN : COLORS.HOME_BACKGROUND_MOON,
      }}
    >
      {isDay ? <BackgroundSun /> : <BackgroundMoon />}

      <View style={{ marginTop: 40, marginBottom: 10 }}>
        <SearPut value={query} onChangeText={setQuery} />
      </View>

      <ScrollView>
        <View style={{ marginTop: 20, marginHorizontal: '6%' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={styles.text}>{`${dataSheet}`}</Text>
            <Text style={styles.text}>Все</Text>
          </View>
          <ScrollView
            horizontal={true}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ columnGap: 20 }}
            style={{ marginVertical: 10 }}
          >
            {filteredTales.map((item: TaleItem, index: number) => (
              <TouchableOpacity
                key={item.id ? String(item.id) : `${item.name}-${index}`}
                onPress={() => {
                  navigation.navigate('TaleScreen', {
                    id: item.id,
                    inDev: item.inDev,
                    imageUrl: item.imageUrl,
                    name: item.name,
                    author: item.author,
                  })
                }}
              >
                <Tale
                  inDev={item.inDev}
                  imageUrl={item.imageUrl}
                  name={item.name}
                  author={item.author}
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>
      <Footer />
    </View>
  )
}