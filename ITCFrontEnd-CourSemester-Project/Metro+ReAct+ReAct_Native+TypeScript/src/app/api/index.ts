import { create } from 'axios'
import { API_CONFIG } from '../../../api.config'
import mockDB from '../../../mocks/db.json'

const API = create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
})

export const getTalesList = async () => {
  if (API_CONFIG.USE_MOCKS) {
    return mockDB.tale
  }
  try {
    const response = await API.get(API_CONFIG.ENDPOINTS.TALES)
    return response.data
  } catch (error) {
    console.warn('Сервер недоступен, берём локальные моки:', error)
    return mockDB.tale
  }
}

export const getStoryRoute = async (id: number) => {
  const key = (id === 1 ? 'red-hood' : `stories/${id}`) as keyof typeof mockDB
  if (API_CONFIG.USE_MOCKS) {
    return mockDB[key] ?? null
  }
  try {
    const response = await API.get(API_CONFIG.ENDPOINTS.STORY_BY_ID(id))
    return response.data
  } catch (error) {
    console.warn(`Сервер недоступен, берём локальный маршрут #${id}:`, error)
    return mockDB[key] ?? null
  }
}

export default function IgnoreRoute() {
  return null
}