import React, { useState } from 'react'
import { View, Text, TouchableOpacity, FlatList, Modal, Alert, Platform } from 'react-native'
import { bleService } from '@/entities/board/ble'
import { getManager } from '@/shared/bluetooth/helpers'
import { requestBlePermissions } from '@/shared/bluetooth/permissions'
import type { Scanned, Props } from '@/widgets/connection/types'
import { styles } from '@/shared/bluetooth/styles'

export const ConnectionModal: React.FC<Props> = ({ visible, onClose }) => {
  const [devices, setDevices] = useState<Scanned[]>([]);
  const [scanning, setScanning] = useState(false);

  const connectUsbWeb = async () => {
    try {
      await bleService.connectUsb();
      onClose();
    } catch (err: any) {
      if (err?.name !== 'NotFoundError') {
        const msg = err?.message ?? 'Не удалось открыть COM-порт';
        if (Platform.OS === 'web') {
          window.alert(`Ошибка USB: ${msg}`);
        } else {
          Alert.alert('Ошибка USB', msg);
        }
      }
    }
  };

  const scan = async () => {
    if (Platform.OS === 'web') {
      await connectUsbWeb();
      return;
    }

    const ok = await requestBlePermissions();
    if (!ok) {
      Alert.alert('Нет разрешений', 'Разрешите Bluetooth для поиска доски');
      return;
    }
    let manager;
    try {
      manager = getManager();
    } catch {
      Alert.alert('Web', 'Bluetooth недоступен в браузере');
      return;
    }
    const adapterState = await manager.state();
    if (adapterState !== 'PoweredOn') {
      Alert.alert('Bluetooth выключен', 'Включите Bluetooth и попробуйте снова');
      return;
    }

    setDevices([]);
    setScanning(true);
    manager.startDeviceScan(null, null, (err, dev) => {
      if (err) {
        setScanning(false);
        Alert.alert('Ошибка сканирования', err.message);
        return;
      }
      const name = dev?.name ?? dev?.localName ?? '';
      if (name.startsWith('MagicBoard') && dev) {
        setDevices((prev) =>
          prev.some((d) => d.id === dev.id) ? prev : [...prev, { id: dev.id, name: dev.name }],
        );
      }
    });

    setTimeout(() => {
      manager.stopDeviceScan();
      setScanning(false);
    }, 10000);
  };

  const connect = async (id: string) => {
    if (Platform.OS === 'web') {
      await connectUsbWeb();
      return;
    }
    getManager().stopDeviceScan();
    await bleService.connectById(id);
    onClose();
  };

  return (
    <Modal visible={visible} onRequestClose={onClose} animationType="slide">
      <View style={styles.container}>
        <Text style={styles.title}>
          {Platform.OS === 'web'
            ? 'Подключение доски по USB'
            : scanning
              ? 'Поиск доски…'
              : devices.length
                ? 'Найденные доски:'
                : 'Доски не найдены'}
        </Text>
        <FlatList
          data={devices}
          keyExtractor={(d) => d.id}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item} onPress={() => connect(item.id)}>
              <Text style={styles.itemText}>{item.name ?? 'Без имени'}</Text>
              <Text style={styles.itemSub}>{item.id}</Text>
            </TouchableOpacity>
          )}
        />
        <TouchableOpacity style={styles.button} onPress={scan}>
          <Text style={styles.buttonText}>
            {Platform.OS === 'web'
              ? 'Выбрать USB-порт Arduino'
              : scanning
                ? 'Сканирование…'
                : 'Искать снова'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.close} onPress={onClose}>
          <Text style={styles.closeText}>Закрыть</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};