import { usbSerial } from '../usb'

describe('UsbSerialDriver', () => {
  it('возвращает false для isSupported() вне браузера с Web Serial API', () => {
    expect(usbSerial.isSupported()).toBe(false)
    expect(usbSerial.isConnected()).toBe(false)
  })
})