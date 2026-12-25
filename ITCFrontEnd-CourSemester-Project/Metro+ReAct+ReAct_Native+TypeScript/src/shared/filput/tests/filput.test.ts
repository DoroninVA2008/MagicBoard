import { filterTales } from '@/shared/filput'

describe('filterTales Helper', () => {
  const sampleTales = [
    { id: 1, name: 'Красная шапочка', author: 'Шарль Перро', imageUrl: '' },
    { id: 2, name: 'Винни-Пух', author: 'Алан Милн', imageUrl: '' },
    { id: 3, name: 'Золотой ключик', author: 'Алексей Толстой', imageUrl: '' },
  ]

  it('возвращает весь список при пустом поисковом запросе', () => {
    expect(filterTales(sampleTales, '')).toHaveLength(3)
  })

  it('фильтрует сказки по названию и автору без учёта регистра', () => {
    expect(filterTales(sampleTales, 'винни')).toHaveLength(1)
    expect(filterTales(sampleTales, 'толстой')[0]?.name).toBe('Золотой ключик')
  })
})
