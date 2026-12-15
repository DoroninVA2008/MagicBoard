import { create } from 'axios'
import { API_CONFIG } from '../../../api.config'
import mockDb from '../../../mocks/db.json' // <-- Путь до твоего db.json

const API = create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
})

export const getTalesList = async () => {
  if (API_CONFIG.USE_MOCKS) {
    return mockDb.tale
  }
  try {
    const response = await API.get(API_CONFIG.ENDPOINTS.TALES)
    return response.data
  } catch (error) {
    console.warn('Сервер недоступен, берём локальные моки:', error)
    return mockDb.tale
  }
}

export const getStoryRoute = async (id: number) => {
  const key = (id === 1 ? 'red-hood' : `stories/${id}`) as keyof typeof mockDb
  if (API_CONFIG.USE_MOCKS) {
    return mockDb[key] ?? null
  }
  try {
    const response = await API.get(API_CONFIG.ENDPOINTS.STORY_BY_ID(id))
    return response.data
  } catch (error) {
    console.warn(`Сервер недоступен, берём локальный маршрут #${id}:`, error)
    return mockDb[key] ?? null
  }
}
