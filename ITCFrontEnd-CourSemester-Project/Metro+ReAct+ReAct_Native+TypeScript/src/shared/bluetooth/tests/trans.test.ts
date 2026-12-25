import { boardTransport } from '@/shared/bluetooth/trans'

describe('BoardTransportService (Emulator & Protocol)', () => {
  beforeEach(async () => {
    await boardTransport.disconnect()
  })

  it('возвращает ошибку при попытке отправить команду без подключения', async () => {
    const ok = await boardTransport.sendCommand('PING')
    expect(ok).toBe(false)
  })

  it('принимает валидные координаты внутри поля 330x300 мм', async () => {
    await boardTransport.connect('emulator')
    const ok = await boardTransport.sendCoordinates(165, 150)
    expect(ok).toBe(true)
  })

  it('блокирует координаты за пределами поля (X > 330 или Y > 300)', async () => {
    await boardTransport.connect('emulator')
    const outOfBoundsX = await boardTransport.sendCoordinates(400, 100)
    const outOfBoundsY = await boardTransport.sendCoordinates(100, 350)

    expect(outOfBoundsX).toBe(false)
    expect(outOfBoundsY).toBe(false)
  })
})