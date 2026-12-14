import { Platform } from 'react-native'

export interface UsbPortInfo {
  id: string
  name: string
  port: any
}

class UsbSerialDriver {
  private port: any = null
  private writer: WritableStreamDefaultWriter<Uint8Array> | null = null
  private reader: ReadableStreamDefaultReader<Uint8Array> | null = null
  private isReading = false
  private encoder = new TextEncoder()
  private decoder = new TextDecoder()

  isSupported(): boolean {
    return (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      'serial' in navigator
    )
  }

  async requestAndConnect(baudRate = 115200, onData?: (line: string) => void): Promise<string> {
    if (!this.isSupported()) {
      throw new Error('Web Serial API не поддерживается. Откройте приложение в Chrome или Edge.')
    }

    const nav = navigator as any
    const selectedPort = await nav.serial.requestPort()
    await selectedPort.open({ baudRate })

    this.port = selectedPort
    this.writer = selectedPort.writable.getWriter()

    if (selectedPort.readable && onData) {
      this.startReading(selectedPort.readable, onData)
    }

    const info = selectedPort.getInfo?.()
    return info?.usbProductId
      ? `Arduino USB (PID: ${info.usbProductId})`
      : 'MagicBoard USB (115200)'
  }

  private async startReading(
    readable: ReadableStream<Uint8Array>,
    onData: (line: string) => void,
  ) {
    this.isReading = true
    this.reader = readable.getReader()
    let buffer = ''

    try {
      while (this.isReading && this.reader) {
        const { value, done } = await this.reader.read()
        if (done) break
        if (value) {
          buffer += this.decoder.decode(value, { stream: true })
          const lines = buffer.split(/\r?\n/)
          buffer = lines.pop() ?? ''
          lines.forEach((line) => {
            const trimmed = line.trim()
            if (trimmed) onData(trimmed)
          })
        }
      }
    } catch (err) {
      console.warn('[USB] Ошибка чтения из порта:', err)
    } finally {
      this.reader?.releaseLock()
      this.reader = null
    }
  }

  async send(text: string): Promise<void> {
    if (!this.writer) {
      console.log('[USB] send skipped (порт не подключен):', text.trim())
      return
    }
    const payload = text.endsWith('\n') ? text : `${text}\n`
    await this.writer.write(this.encoder.encode(payload))
    console.log('[USB TX -> Arduino]:', payload.trim())
  }

  async disconnect(): Promise<void> {
    this.isReading = false
    try {
      if (this.reader) {
        await this.reader.cancel()
      }
      if (this.writer) {
        this.writer.releaseLock()
        this.writer = null
      }
      if (this.port) {
        await this.port.close()
        this.port = null
      }
    } catch (err) {
      console.warn('[USB] Ошибка при закрытии порта:', err)
    }
  }

  isConnected(): boolean {
    return Boolean(this.port && this.writer)
  }
}

export const usbSerial = new UsbSerialDriver()