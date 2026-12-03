import { Platform } from 'react-native'

const LOCAL_IP = '192.168.43.217'
const USE_MOCKS = true
const PORT = USE_MOCKS ? 3000 : 8000

const MOCK_URL = Platform.select({
  android: `http://${LOCAL_IP}:${PORT}`,
  ios: `http://${LOCAL_IP}:${PORT}`,
  web: `http://localhost:${PORT}`,
  default: `http://localhost:${PORT}`,
}) as string

const PROD_URL = 'https://magicboard.ru'

export const API_CONFIG = {
  USE_MOCKS,
  MOCK_URL,
  PROD_URL,
  BASE_URL: USE_MOCKS ? MOCK_URL : PROD_URL,
  TIMEOUT: 10000,
  ENDPOINTS: {
    TALES: '/tale',
    STORY_BY_ID: (id: number) => (USE_MOCKS && id === 1 ? '/red-hood' : `/stories/${id}`),
  },
}

export const BASE_URL = API_CONFIG.BASE_URL