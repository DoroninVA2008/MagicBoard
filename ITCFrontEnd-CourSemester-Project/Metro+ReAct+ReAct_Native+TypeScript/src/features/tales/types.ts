export interface RoutePoint {
  t: number
  x: number
  y: number
  event: string
}

export interface StoryDetails {
  id: number
  title: string
  author: string
  description: string
  audio_url: string
  cover_url: string
  map_url: string
  route: RoutePoint[]
}

export interface Tale {
  id: number
  inDev: string
  imageUrl: string
  name: string
  author: string
}

export interface TaleHeader {
  forName: string
  linkAll: string
}

export interface TalesResponse {
  header: TaleHeader
  tales: Tale[]
}

export interface TalesState {
  dataSheet: string
  dataTale: Tale[]
  currentStory: StoryDetails | null
  searchQuery: string
  loading: boolean
  error: string | null
}

export interface TalesStackParamList {
  TaleScreen: Tale
}