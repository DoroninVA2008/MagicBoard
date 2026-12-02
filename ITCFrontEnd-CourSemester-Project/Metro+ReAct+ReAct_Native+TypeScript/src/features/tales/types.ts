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
  searchQuery: string
  loading: boolean
  error: string | null
}

export type TalesStackParamList = {
  TaleScreen: Tale
}