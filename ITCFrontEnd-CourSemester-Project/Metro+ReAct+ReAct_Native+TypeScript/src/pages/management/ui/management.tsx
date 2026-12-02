import React, { useState, useCallback } from 'react'
import { View, Text, Image, TouchableOpacity } from 'react-native'
import { useSelector, useDispatch } from 'react-redux'
import type { AppDispatch } from '@/app/store'
import { COLORS } from '@/constant'
import { BackgroundSun } from '@/views/background/Sun'
import { BackgroundMoon } from '@/views/background/Moon'
import BatteryIcon from '#/images/battery.svg'
import BluetoothIcon from '#/images/bluetooth.svg'
import BlueToothIcon from '#/images/bluetooth-icon.svg'
import { PlayerButton } from '@/widgets/playton'
import { Footer } from '@/widgets/footer'
import { type BleCommand, BleFeature } from '@/features/ble'
import { ConnectionModal } from '@/widgets/connection'
import type { TaleListProps } from '@/pages/management/ui'
import { styles } from '@/pages/management/ui/styles'

export const Management = ({ route }: TaleListProps) => {
  const {
    id = 0,
    inDev = 'В разработке',
    imageUrl = 'https://radionetplus.ru',
    name = 'Unknown Tale',
    author = 'Unknown Author',
  } = route.params || {};

  const dateLogin = new Date().getHours()
  const dispatch = useDispatch<AppDispatch>()
  const { status, battery, isPlaying } = useSelector(BleFeature.selectors.selectBleState)
  const [showConnect, setShowConnect] = useState(false)

  const handleSendCommand = useCallback(
    (cmd: BleCommand) => {
      dispatch(BleFeature.actions.sendCommand(cmd))
    },
    [dispatch],
  )

  const handleSeek = useCallback(
    (ms: number) => {
      dispatch(BleFeature.actions.seek(ms))
    },
    [dispatch],
  )

  // Проверяем, выбрана ли сказка. Если нет — плеер не показываем.
  const isTaleSelected = name !== 'Unknown Tale' && author !== 'Unknown Author';

  const statusLabel =
    status === 'connected' ? 'Подключено' :
    status === 'connecting' ? 'Соединение…' :
    status === 'disconnected' ? 'Отключено' :
    status === 'error' ? 'Ошибка' :
    'Не подключено';

  const isConnected = status === 'connected' || status === 'connecting';

  return (
    <View style={{ flex: 1, backgroundColor: dateLogin < 19 && dateLogin > 7 ? COLORS.HOME_BACKGROUND_SUN : COLORS.HOME_BACKGROUND_MOON }}>
      {dateLogin < 19 && dateLogin > 7 ? <BackgroundSun /> : <BackgroundMoon />}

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

        <View style={{ backgroundColor: COLORS.MANAGEMENR_BACKGROUND_BIG, borderRadius: 20, height: '40%', marginTop: 20 }}>
          <View style={{ backgroundColor: COLORS.MANAGEMENR_BACKGROUND_SMALE, borderRadius: 20, height: '80%', width: '90%', margin: 'auto' }}>
            <View style={{ flexDirection: 'row', marginHorizontal: '8%', marginTop: 18, columnGap: 14 }}>
              <Image source={{ uri: imageUrl }} style={{ width: 136, height: 136, borderRadius: 10 }} />
              <View>
                <Text style={{ fontSize: 11, fontWeight: '400', color: COLORS.MANAGEMENT_AUTOR }}>MagicBoard v2</Text>
                <Text style={{ fontSize: 13, fontWeight: '800', color: COLORS.BLACK_TEXT }}>{name}</Text>
                <Text style={{ fontSize: 11, fontWeight: '600', color: COLORS.MANAGEMENT_AUTOR }}>{author}</Text>
              </View>
            </View>
            
            {isTaleSelected && (
              <View style={{ marginHorizontal: 'auto', marginTop: 15 }}>
                <PlayerButton
                  taleId={id}
                  onCommand={handleSendCommand}
                  onSeek={handleSeek}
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
  );
}