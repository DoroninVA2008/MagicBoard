import { Platform } from 'react-native'
import type { BoardState, Command, TransportMode } from '@/entities/board/types'
import { usbSerial } from '@/shared/bluetooth/usb'

export interface IBoardTransport {
  connect(mode?: TransportMode, bridgeUrl?: string): Promise<void>
  disconnect(): Promise<void>
  sendCommand(cmd: Command): Promise<boolean>
  sendCoordinates(x: number, y: number): Promise<boolean>
  getStatus(): Promise<void>
  setMode(mode: TransportMode): void
  getMode(): TransportMode
  subscribe(cb: (patch: Partial<BoardState>) => void): () => void
}

class BoardTransportService implements IBoardTransport {
  private mode: TransportMode = 'emulator'
  private ws: WebSocket | null = null
  private isConnectedFlag = false
  private listeners = new Set<(patch: Partial<BoardState>) => void>()
  private pendingAckResolver: ((ok: boolean) => void) | null = null

  // Состояние встроенного эмулятора (когда нет платы и моста)
  private emuX = 0
  private emuY = 0
  private emuState: 'IDLE' | 'PLAYING' | 'PAUSED' | 'STOPPED' = 'IDLE'

  private emit(patch: Partial<BoardState>) {
    this.listeners.forEach((l) => l(patch))
  }

  subscribe(cb: (patch: Partial<BoardState>) => void) {
    this.listeners.add(cb)
    return () => {
      this.listeners.delete(cb)
    }
  }

  getMode(): TransportMode {
    return this.mode
  }

  setMode(mode: TransportMode) {
    this.mode = mode
    this.emit({ transportMode: mode, errorMessage: null })
  }

  getDefaultBridgeUrl(): string {
    // В BlueStacks / Android-эмуляторе хост-машина Windows доступна по 10.0.2.2
    if (Platform.OS === 'android') {
      return 'ws://10.0.2.2:8765'
    }
    return 'ws://localhost:8765'
  }

  async connect(mode?: TransportMode, customBridgeUrl?: string): Promise<void> {
    const targetMode = mode ?? this.mode
    this.mode = targetMode
    this.emit({ status: 'connecting', transportMode: targetMode, errorMessage: null })

    if (targetMode === 'emulator') {
      this.isConnectedFlag = true
      this.emuState = 'IDLE'
      this.emit({
        status: 'connected',
        deviceName: 'Arduino Emulator (330x300 мм)',
        lastResponse: 'READY:EMULATOR',
        errorMessage: null,
      })
      return
    }

    if (targetMode === 'web-serial') {
      try {
        const portName = await usbSerial.requestAndConnect(115200, (line) => {
          this.handleIncomingLine(line)
        })
        this.isConnectedFlag = true
        this.emit({
          status: 'connected',
          deviceName: portName,
          errorMessage: null,
        })
      } catch (err: any) {
        this.isConnectedFlag = false
        const msg = err?.message ?? 'Не удалось открыть COM-порт'
        this.emit({ status: 'error', errorMessage: msg })
        throw err
      }
      return
    }

    // Режим 'bridge' (WebSocket -> Windows USB Bridge -> COM5)
    const url = customBridgeUrl || this.getDefaultBridgeUrl()
    return new Promise((resolve, reject) => {
      try {
        if (this.ws) {
          this.ws.close()
          this.ws = null
        }

        const socket = new WebSocket(url)
        const timeout = setTimeout(() => {
          socket.close()
          const msg = `Таймаут подключения к USB Bridge (${url}). Убедитесь, что bridge.js запущен на ПК.`
          this.emit({ status: 'error', errorMessage: msg })
          reject(new Error(msg))
        }, 5000)

        socket.onopen = () => {
          clearTimeout(timeout)
          this.ws = socket
          this.isConnectedFlag = true
          this.emit({
            status: 'connected',
            deviceName: 'Windows USB Bridge (COM5)',
            errorMessage: null,
          })
          resolve()
        }

        socket.onmessage = (event) => {
          try {
            const msg = JSON.parse(String(event.data))
            if (msg.type === 'rx' && msg.data) {
              this.handleIncomingLine(msg.data)
            } else if (msg.type === 'error') {
              this.emit({ status: 'error', errorMessage: msg.message })
              this.resolveAck(false)
            } else if (msg.type === 'status') {
              if (msg.status === 'disconnected') {
                this.isConnectedFlag = false
                this.emit({ status: 'disconnected', errorMessage: msg.message ?? 'COM5 отключён' })
              } else if (msg.status === 'error') {
                this.emit({ status: 'error', errorMessage: msg.message })
              }
            }
          } catch {
            this.handleIncomingLine(String(event.data))
          }
        }

        socket.onerror = () => {
          clearTimeout(timeout)
          this.isConnectedFlag = false
          const msg = `Ошибка связи с USB Bridge (${url})`
          this.emit({ status: 'error', errorMessage: msg })
          reject(new Error(msg))
        }

        socket.onclose = () => {
          this.isConnectedFlag = false
          this.ws = null
          this.emit({ status: 'disconnected' })
        }
      } catch (err: any) {
        const msg = err?.message ?? 'Ошибка WebSocket'
        this.emit({ status: 'error', errorMessage: msg })
        reject(err)
      }
    })
  }

  private handleIncomingLine(line: string) {
    const trimmed = line.trim()
    console.log('[Arduino RX]:', trimmed)
    const isError = trimmed.startsWith('ERR:')
    this.emit({
      lastResponse: trimmed,
      errorMessage: isError ? trimmed : null,
    })
    this.resolveAck(!isError)
  }

  private resolveAck(ok: boolean) {
    if (this.pendingAckResolver) {
      const fn = this.pendingAckResolver
      this.pendingAckResolver = null
      fn(ok)
    }
  }

  private waitForAck(timeoutMs = 2000): Promise<boolean> {
    return new Promise((resolve) => {
      this.pendingAckResolver = resolve
      setTimeout(() => {
        if (this.pendingAckResolver === resolve) {
          this.pendingAckResolver = null
          this.emit({ errorMessage: 'Arduino не отвечает (таймаут ответа)' })
          resolve(false)
        }
      }, timeoutMs)
    })
  }

  async disconnect(): Promise<void> {
    this.isConnectedFlag = false
    if (this.mode === 'web-serial') {
      await usbSerial.disconnect()
    }
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.emit({ status: 'idle', errorMessage: null })
  }

  async sendCommand(cmd: Command): Promise<boolean> {
    const cleanCmd = cmd.trim() as Command

    if (!this.isConnectedFlag) {
      this.emit({ errorMessage: 'Нет соединения с Arduino. Нажмите «Подключиться».' })
      return false
    }

    // Режим встроенного эмулятора (без ПК-моста и платы)
    if (this.mode === 'emulator') {
      return this.executeEmulatorCommand(cleanCmd)
    }

    if (this.mode === 'web-serial') {
      try {
        const ackPromise = this.waitForAck(2000)
        await usbSerial.send(`${cleanCmd}\n`)
        return await ackPromise
      } catch (err: any) {
        this.emit({ errorMessage: err?.message ?? 'Ошибка отправки по USB' })
        return false
      }
    }

    // Режим 'bridge' (WebSocket)
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.isConnectedFlag = false
      this.emit({ status: 'error', errorMessage: 'Соединение с USB Bridge потеряно' })
      return false
    }

    const ackPromise = this.waitForAck(2000)
    this.ws.send(`${cleanCmd}\n`)
    return await ackPromise
  }

  async sendCoordinates(x: number, y: number): Promise<boolean> {
    const cmd: Command = `MOVE,${Math.round(x)},${Math.round(y)}`
    const ok = await this.sendCommand(cmd)
    if (ok) {
      this.emit({ lastCoordinates: `X: ${Math.round(x)} мм, Y: ${Math.round(y)} мм` })
    }
    return ok
  }

  async getStatus(): Promise<void> {
    await this.sendCommand('STATUS')
  }

  private executeEmulatorCommand(cmd: Command): boolean {
    if (cmd === 'PING') {
      this.handleIncomingLine('PONG')
      return true
    }
    if (cmd === 'START') {
      this.emuState = 'PLAYING'
      this.handleIncomingLine('OK:STARTED')
      return true
    }
    if (cmd === 'PAUSE') {
      this.emuState = 'PAUSED'
      this.handleIncomingLine('OK:PAUSED')
      return true
    }
    if (cmd === 'STOP') {
      this.emuState = 'STOPPED'
      this.emuX = 0
      this.emuY = 0
      this.handleIncomingLine('OK:STOPPED')
      return true
    }
    if (cmd === 'STATUS') {
      this.handleIncomingLine(`STATUS:${this.emuState},X:${this.emuX},Y:${this.emuY},MOTORS:OFF`)
      return true
    }
    if (cmd === 'LIMITS') {
      this.handleIncomingLine('LIMITS:X=0..330,Y=0..300')
      return true
    }
    if (cmd.startsWith('MOVE,')) {
      const [, rawX, rawY] = cmd.split(',')
      const x = Number(rawX)
      const y = Number(rawY)

      if (Number.isNaN(x) || Number.isNaN(y)) {
        this.handleIncomingLine(`ERR:INVALID_COORDS (${cmd})`)
        return false
      }
      if (x < 0 || x > 330 || y < 0 || y > 300) {
        this.handleIncomingLine(`ERR:OUT_OF_BOUNDS (X=${x} [0..330], Y=${y} [0..300])`)
        return false
      }
      if (this.emuState === 'PAUSED') {
        this.handleIncomingLine('ERR:PAUSED')
        return false
      }

      this.emuX = x
      this.emuY = y
      this.handleIncomingLine(`OK:MOVED:${x},${y}`)
      return true
    }

    this.handleIncomingLine(`ERR:UNKNOWN (${cmd})`)
    return false
  }
}

export const boardTransport = new BoardTransportService()