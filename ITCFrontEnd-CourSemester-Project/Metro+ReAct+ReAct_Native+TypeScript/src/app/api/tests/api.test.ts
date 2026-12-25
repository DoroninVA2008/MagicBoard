import { getTalesList, getStoryRoute } from '@/app/api'

describe('API Layer (Embedded Mocks)', () => {
  it('возвращает список сказок из встроенного db.json', async () => {
    const tales = await getTalesList()
    expect(Array.isArray(tales)).toBe(true)
    expect(tales.length).toBeGreaterThan(0)
  })

  it('возвращает маршрут для сказки #1 (Красная Шапочка)', async () => {
    const story = await getStoryRoute(1)
    expect(story).not.toBeNull()
    expect(story?.route?.length).toBeGreaterThan(0)
  })
})