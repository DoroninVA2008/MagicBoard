import axios from 'axios'
import { API_CONFIG } from '../../../api.config'

const API = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
})

export const getTalesList = async () => {
  try {
    const response = await API.get(API_CONFIG.ENDPOINTS.TALES)
    return response.data
  } catch (error) {
    console.error('Ошибка загрузки списка сказок:', error)
    return []
  }
}

export const getStoryRoute = async (id: number) => {
  try {
    const response = await API.get(API_CONFIG.ENDPOINTS.STORY_BY_ID(id))
    return response.data
  } catch (error) {
    console.error(`Ошибка загрузки маршрута сказки #${id}:`, error)
    return null
  }
}