import React, { useState } from 'react'
import { View, Text, Image, TouchableOpacity, ScrollView } from 'react-native'
import BluetoothIcon from '#/images/bluetooth.svg'
import BlueToothIcon from '#/images/bluetooth-icon.svg'
import { COLORS } from '@/constant'
import { BleFeature } from '@/features/ble'
import { TalesFeature } from '@/features/tales'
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

  const {
    status,
    statusLabel,
    transportMode,
    deviceName,
    isConnected,
    isPlaying,
    lastCoordinates,
    lastResponse,
    errorMessage,
    sendCommand,
    sendCoordinates,
  } = BleFeature.useBle()

  const { id, title, author, coverUrl, audioUrl, storyRoute, isTaleSelected } =
    TalesFeature.useStoryDetails(route.params)

  const [showConnect, setShowConnect] = useState(false)

  const modeBadge =
    transportMode === 'emulator'
      ? 'Эмулятор'
      : transportMode === 'bridge'
        ? 'USB Bridge (COM5)'
        : 'Web Serial'

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: isDay ? COLORS.HOME_BACKGROUND_SUN : COLORS.HOME_BACKGROUND_MOON,
      }}
    >
      {isDay ? <BackgroundSun /> : <BackgroundMoon />}

      <ScrollView
        style={{ flex: 1, marginTop: 45, marginHorizontal: '6%' }}
        contentContainerStyle={{ rowGap: 10, paddingBottom: 90 }}
      >
        {/* Строка статуса подключения */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', columnGap: 6 }}>
            {isConnected ? (
              <BlueToothIcon width={20} height={20} />
            ) : (
              <BluetoothIcon width={20} height={20} />
            )}
            <Text style={{ color: COLORS.TEXT, fontSize: 12, fontWeight: '600' }}>
              {statusLabel} ({modeBadge})
            </Text>
          </View>

          <TouchableOpacity onPress={() => setShowConnect(true)}>
            <Text style={{ color: COLORS.TEXT, fontSize: 13, textDecorationLine: 'underline' }}>
              {status === 'connected' ? 'Настроить' : 'Подключиться'}
            </Text>
          </TouchableOpacity>
        </View>

        {deviceName && isConnected && (
          <Text style={{ color: COLORS.TEXT, fontSize: 11, opacity: 0.85 }}>
            Устройство: {deviceName}
          </Text>
        )}

        {/* Блок отображения ошибок связи */}
        {errorMessage && (
          <View
            style={{
              backgroundColor: 'rgba(231, 76, 60, 0.2)',
              borderColor: '#e74c3c',
              borderWidth: 1,
              borderRadius: 8,
              padding: 8,
            }}
          >
            <Text style={{ color: '#ff7675', fontSize: 12 }}>⚠ {errorMessage}</Text>
          </View>
        )}

        {/* Телеметрия: последние координаты и ответ Arduino */}
        <View
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.14)',
            borderRadius: 10,
            padding: 10,
            rowGap: 4,
          }}
        >
          <Text style={{ color: COLORS.TEXT, fontSize: 12 }}>
            Последние координаты: <Text style={{ fontWeight: '700' }}>{lastCoordinates ?? '—'}</Text>
          </Text>
          <Text style={{ color: COLORS.TEXT, fontSize: 12 }}>
            Ответ Arduino: <Text style={{ fontWeight: '700' }}>{lastResponse ?? '—'}</Text>
          </Text>

          {/* Тест протокола без движения двигателей */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
            {(['PING', 'STATUS', 'LIMITS'] as const).map((cmd) => (
              <TouchableOpacity
                key={cmd}
                onPress={() => sendCommand(cmd)}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 6,
                }}
              >
                <Text style={{ color: COLORS.TEXT, fontSize: 11, fontWeight: '600' }}>{cmd}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              onPress={() => sendCoordinates(165, 150)}
              style={{
                backgroundColor: 'rgba(46, 204, 113, 0.35)',
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 6,
              }}
            >
              <Text style={{ color: COLORS.TEXT, fontSize: 11, fontWeight: '600' }}>
                Тест MOVE (165,150)
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={{ fontSize: 16, fontWeight: '700', color: COLORS.TEXT }}>MagicBoard v2</Text>

        <Image
          source={require('#/images/crasnaya_shapochka-tale.jpg')}
          style={styles.imageBoard}
        />

        <View
          style={{
            backgroundColor: COLORS.MANAGEMENR_BACKGROUND_BIG,
            borderRadius: 20,
            paddingVertical: 16,
            marginTop: 8,
          }}
        >
          <View
            style={{
              backgroundColor: COLORS.MANAGEMENR_BACKGROUND_SMALE,
              borderRadius: 20,
              width: '90%',
              marginHorizontal: 'auto',
              paddingVertical: 14,
            }}
          >
            <View
              style={{ flexDirection: 'row', marginHorizontal: '8%', columnGap: 14 }}
            >
              <Image
                source={{ uri: coverUrl }}
                style={{ width: 110, height: 110, borderRadius: 10 }}
              />
              <View style={{ flex: 1 }}>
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
              <View style={{ marginHorizontal: 'auto', marginTop: 12 }}>
                <PlayerButton
                  taleId={id}
                  audioUrl={audioUrl}
                  routePoints={storyRoute}
                  onCommand={sendCommand}
                  onCoordinates={sendCoordinates}
                  isPlaying={isPlaying}
                />
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <ConnectionModal visible={showConnect} onClose={() => setShowConnect(false)} />
      <Footer />
    </View>
  )
}