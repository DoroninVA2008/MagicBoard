import React, { useState } from 'react'
import { View, Text, TouchableOpacity, Modal, TextInput, Platform } from 'react-native'
import { BleFeature } from '@/features/ble'
import { boardTransport } from '@/shared/bluetooth/trans'
import type { TransportMode } from '@/entities/board/types'
import type { Props } from '@/widgets/connection/types'
import { styles } from '@/shared/bluetooth/styles'

export const ConnectionModal: React.FC<Props> = ({ visible, onClose }) => {
  const { transportMode, status, errorMessage, connect, disconnect } = BleFeature.useBle()
  const [selectedMode, setSelectedMode] = useState<TransportMode>(transportMode)
  const [bridgeUrl, setBridgeUrl] = useState<string>(boardTransport.getDefaultBridgeUrl())

  const handleConnect = () => {
    connect(selectedMode, bridgeUrl)
    if (selectedMode === 'emulator') {
      onClose()
    }
  }

  return (
    <Modal visible={visible} onRequestClose={onClose} animationType="slide">
      <View style={styles.container}>
        <Text style={styles.title}>Подключение к MagicBoard</Text>

        {/* Выбор режима транспорта */}
        <TouchableOpacity
          style={[
            styles.item,
            selectedMode === 'emulator' && { borderColor: '#2ecc71', borderWidth: 2 },
          ]}
          onPress={() => setSelectedMode('emulator')}
        >
          <Text style={styles.itemText}>1. Режим эмуляции Arduino (без доски)</Text>
          <Text style={styles.itemSub}>Проверка протокола и границ 330×300 мм</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.item,
            selectedMode === 'bridge' && { borderColor: '#2ecc71', borderWidth: 2 },
          ]}
          onPress={() => setSelectedMode('bridge')}
        >
          <Text style={styles.itemText}>2. Windows USB Bridge (BlueStacks → COM5)</Text>
          <Text style={styles.itemSub}>Через bridge.js на ПК (115200 baud)</Text>
        </TouchableOpacity>

        {Platform.OS === 'web' && (
          <TouchableOpacity
            style={[
              styles.item,
              selectedMode === 'web-serial' && { borderColor: '#2ecc71', borderWidth: 2 },
            ]}
            onPress={() => setSelectedMode('web-serial')}
          >
            <Text style={styles.itemText}>3. Прямой USB-порт (Web Serial)</Text>
            <Text style={styles.itemSub}>Только при запуске в Chrome / Edge на ПК</Text>
          </TouchableOpacity>
        )}

        {selectedMode === 'bridge' && (
          <View style={{ marginVertical: 10 }}>
            <Text style={{ color: '#fff', fontSize: 12, marginBottom: 4 }}>
              Адрес USB Bridge (для BlueStacks: ws://10.0.2.2:8765):
            </Text>
            <TextInput
              value={bridgeUrl}
              onChangeText={setBridgeUrl}
              style={{
                backgroundColor: '#fff',
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 8,
                color: '#000',
              }}
              placeholder="ws://10.0.2.2:8765"
            />
          </View>
        )}

        {errorMessage && (
          <Text style={{ color: '#ff6b6b', fontSize: 13, marginVertical: 8 }}>
            Ошибка: {errorMessage}
          </Text>
        )}

        <TouchableOpacity style={styles.button} onPress={handleConnect}>
          <Text style={styles.buttonText}>
            {status === 'connecting' ? 'Подключение…' : 'Подключить'}
          </Text>
        </TouchableOpacity>

        {status === 'connected' && (
          <TouchableOpacity
            style={[styles.button, { backgroundColor: '#e74c3c', marginTop: 8 }]}
            onPress={() => {
              disconnect()
              onClose()
            }}
          >
            <Text style={styles.buttonText}>Отключиться</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.close} onPress={onClose}>
          <Text style={styles.closeText}>Закрыть</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  )
}