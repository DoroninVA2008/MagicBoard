import React, { type FC, useState } from 'react'
import { View, Text, Image, TouchableOpacity } from 'react-native'
import BatteryIcon from '#/images/battery.svg'
import BluetoothIcon from '#/images/bluetooth.svg'
import BlueToothIcon from '#/images/bluetooth-icon.svg'
import { COLORS } from '@/constant'
import { BleFeature } from '@/features/ble'
import { TalesFeature } from '@/features/tales'
import { bleService } from '@/entities/board/ble'
import { getManager } from '@/shared/bluetooth/helpers'
import { BackgroundSun } from '@/views/background/Sun'
import { BackgroundMoon } from '@/views/background/Moon'
import { PlayerButton } from '@/widgets/playton'
import { Footer } from '@/widgets/footer'
import { ConnectionModal } from '@/widgets/connection'
import type { TaleListProps } from '@/pages/management/ui'
import { styles } from '@/pages/management/ui/styles'

export const Management: React.FC<TaleListProps> = ({ route }) => {
  const dateLogin = new Date().getHours()
  const isDay = dateLogin < 19 && dateLogin > 7

  const { status, statusLabel, isConnected, battery, isPlaying, sendCommand, seek } =
    BleFeature.useBle()
  const { id, title, author, coverUrl, audioUrl, storyRoute, isTaleSelected } =
    TalesFeature.useStoryDetails(route.params)

  const [showConnect, setShowConnect] = useState(false)

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: isDay ? COLORS.HOME_BACKGROUND_SUN : COLORS.HOME_BACKGROUND_MOON,
      }}
    >
      {isDay ? <BackgroundSun /> : <BackgroundMoon />}

      <View style={{ flex: 1, marginTop: 50, marginHorizontal: '6%', rowGap: 10 }}>
        <View style={{ flexDirection: 'row', columnGap: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 5 }}>
            {isConnected ? (
              <BlueToothIcon width={20} height={20} />
            ) : (
              <BluetoothIcon width={20} height={20} />
            )}
            <Text style={{ color: COLORS.TEXT, fontSize: 12 }}>{statusLabel}</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 5 }}>
            <BatteryIcon width={20} height={20} />
            <Text style={{ color: COLORS.TEXT, fontSize: 12 }}>
              {battery !== null ? `${battery}%` : '--'}
            </Text>
          </View>
        </View>

        {status !== 'connected' && (
          <TouchableOpacity onPress={() => setShowConnect(true)}>
            <Text style={{ color: COLORS.TEXT, fontSize: 14, textDecorationLine: 'underline' }}>
              Подключиться
            </Text>
          </TouchableOpacity>
        )}

        <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.TEXT }}>MagicBoard v2</Text>

        <Image
          source={require('#/images/crasnaya_shapochka-tale.jpg')}
          style={styles.imageBoard}
        />

        <View
          style={{
            backgroundColor: COLORS.MANAGEMENR_BACKGROUND_BIG,
            borderRadius: 20,
            height: '40%',
            marginTop: 20,
          }}
        >
          <View
            style={{
              backgroundColor: COLORS.MANAGEMENR_BACKGROUND_SMALE,
              borderRadius: 20,
              height: '80%',
              width: '90%',
              margin: 'auto',
            }}
          >
            <View
              style={{ flexDirection: 'row', marginHorizontal: '8%', marginTop: 18, columnGap: 14 }}
            >
              <Image
                source={{ uri: coverUrl }}
                style={{ width: 136, height: 136, borderRadius: 10 }}
              />
              <View>
                <Text style={{ fontSize: 11, fontWeight: '400', color: COLORS.MANAGEMENT_AUTOR }}>
                  MagicBoard v2
                </Text>
                <Text style={{ fontSize: 13, fontWeight: '800', color: COLORS.BLACK_TEXT }}>
                  {title}
                </Text>
                <Text style={{ fontSize: 11, fontWeight: '600', color: COLORS.MANAGEMENT_AUTOR }}>
                  {author}
                </Text>
              </View>
            </View>

            {isTaleSelected && (
              <View style={{ marginHorizontal: 'auto', marginTop: 15 }}>
                <PlayerButton
                  taleId={id}
                  audioUrl={audioUrl}
                  routePoints={storyRoute}
                  onCommand={sendCommand}
                  onSeek={seek}
                  isPlaying={isPlaying}
                />
              </View>
            )}
          </View>
        </View>
      </View>

      <ConnectionModal visible={showConnect} onClose={() => setShowConnect(false)} />
      <Footer />
    </View>
  )
}