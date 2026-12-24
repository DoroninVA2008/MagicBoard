import 'react-native-gesture-handler/jestSetup'

jest.mock('react-native-ble-plx', () => ({
  BleManager: jest.fn(() => ({
    state: jest.fn().mockResolvedValue('PoweredOn'),
    startDeviceScan: jest.fn(),
    stopDeviceScan: jest.fn(),
    connectToDevice: jest.fn(),
  })),
}));

jest.mock('expo-audio', () => ({
  useAudioPlayer: jest.fn(() => ({
    play: jest.fn(),
    pause: jest.fn(),
    duration: 0,
    currentTime: 0,
  })),
  useAudioPlayerStatus: jest.fn(() => ({
    duration: 0,
    currentTime: 0,
    playing: false,
  })),
}));
