import { Tale } from '@/features/tales'
import type { TaleHeader, TalesResponse } from '@/app/store'

const RAW_TALES = [
  {
    forName: 'Для всей семьи',
    linkAll: 'https://',
  },
  {
    id: 1,
    inDev: 'В разработке',
    imageUrl: 'https://www.radionetplus.ru/uploads/posts/2013-12/1387478876_krasivye-fotki-1.jpeg',
    name: 'Красная шапочка',
    author: 'Шарль Перро',
  },
  {
    id: 2,
    inDev: 'В разработке',
    imageUrl: 'https://www.radionetplus.ru/uploads/posts/2013-12/thumbs/1387478932_krasivye-fotki-1.jpg',
    name: 'Винни-Пух',
    author: 'Алан Милн',
  },
  {
    id: 3,
    inDev: 'В разработке',
    imageUrl: 'https://www.radionetplus.ru/uploads/posts/2013-12/thumbs/1387478932_krasivye-fotki-1.jpg',
    name: 'Золотой ключик',
    author: 'Алексей Толстой',
  },
];

const RED_HOOD = {
    "id": 1,
    "title": "Красная Шапочка",
    "author": "Шарль Перро",
    "description": "Интерактивная история о приключении в лесу.",
    "audio_url": "http://192.168.43",
    "cover_url": "https://www.radionetplus.ru/uploads/posts/2013-12/1387478876_krasivye-fotki-1.jpeg",
    "map_url": "http://192.168.43",
    "route": [
      { "t": 0, "x": 10, "y": 10, "event": "Начало: Описание Красной Шапочки" },
      { "t": 72000, "x": 40, "y": 50, "event": "Дом: Мама дает корзинку (1:12)" },
      { "t": 126000, "x": 100, "y": 120, "event": "Лес: Встреча с Волком (2:06)" },
      { "t": 180000, "x": 180, "y": 80, "event": "Поляна: Сбор цветов (3:00)" },
      { "t": 240000, "x": 250, "y": 200, "event": "Домик бабушки: Прибытие (4:00)" },
      { "t": 310000, "x": 280, "y": 280, "event": "Кульминация: \"Почему такие зубы?\" (5:10)" },
      { "t": 348000, "x": 300, "y": 300, "event": "Финал: Спасение (5:48)" }
    ]
};

const STORIES_1 = {
    "id": 1,
    "title": "Красная Шапочка",
    "author": "Шарль Перро",
    "description": "Интерактивная история о приключении в лесу.",
    "audio_url": "http://192.168.43",
    "cover_url": "https://www.radionetplus.ru/uploads/posts/2013-12/1387478876_krasivye-fotki-1.jpeg",
    "map_url": "http://192.168.43",
    "route": [
      { "t": 0, "x": 10, "y": 10, "event": "Начало: Описание Красной Шапочки" },
      { "t": 72000, "x": 40, "y": 50, "event": "Дом: Мама дает корзинку (1:12)" },
      { "t": 126000, "x": 100, "y": 120, "event": "Лес: Встреча с Волком (2:06)" },
      { "t": 180000, "x": 180, "y": 80, "event": "Поляна: Сбор цветов (3:00)" },
      { "t": 240000, "x": 250, "y": 200, "event": "Домик бабушки: Прибытие (4:00)" },
      { "t": 310000, "x": 280, "y": 280, "event": "Кульминация: \"Почему такие зубы?\" (5:10)" },
      { "t": 348000, "x": 300, "y": 300, "event": "Финал: Спасение (5:48)" }
    ]
};

export const TALES_RESPONSE: TalesResponse = {
  header: RAW_TALES.find((item) => 'forName' in item) as TaleHeader,
  tales: RAW_TALES.filter(
    (item) => 'id' in item && 'imageUrl' in item && 'name' in item,
  ) as Tale[],
};
export const TALES_DATA: Tale[] = TALES_RESPONSE.tales;
export const TALES_HEADER: TaleHeader = TALES_RESPONSE.header;
export const TALES_HEADER_NAME: string = TALES_RESPONSE.header.forName;