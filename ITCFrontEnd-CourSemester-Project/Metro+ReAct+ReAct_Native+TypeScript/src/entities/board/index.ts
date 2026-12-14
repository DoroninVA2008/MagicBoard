import { bleService, BleService } from '@/entities/board/ble'
export * from '@/entities/board/ble'
export { getManager } from '@/shared/bluetooth/helpers'
export * from '@/entities/board/types'

export const BleEntity = {
  bleService,
    BleService,
}