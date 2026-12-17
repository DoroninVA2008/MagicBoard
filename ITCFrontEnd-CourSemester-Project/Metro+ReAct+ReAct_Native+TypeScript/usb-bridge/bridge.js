const { WebSocketServer } = require('ws');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

const WS_PORT = Number(process.env.WS_PORT || 8765);
const COM_PORT = process.env.COM_PORT || 'COM5';
const BAUD_RATE = Number(process.env.BAUD_RATE || 115200);
const IS_MOCK = process.argv.includes('--mock');

// Состояние эмулятора Arduino
const emuState = {
  connected: true,
  state: 'IDLE', // IDLE | PLAYING | PAUSED | STOPPED
  x: 0,
  y: 0,
  limits: { minX: 0, maxX: 330, minY: 0, maxY: 300 },
  motorsEnabled: false,
};

function processEmulatorCommand(rawCmd) {
  const cmd = rawCmd.trim();
  if (!cmd) return null;

  if (cmd === 'PING') {
    return 'PONG';
  }
  if (cmd === 'START') {
    emuState.state = 'PLAYING';
    return 'OK:STARTED';
  }
  if (cmd === 'PAUSE') {
    emuState.state = 'PAUSED';
    return 'OK:PAUSED';
  }
  if (cmd === 'STOP') {
    emuState.state = 'STOPPED';
    emuState.x = 0;
    emuState.y = 0;
    return 'OK:STOPPED';
  }
  if (cmd === 'STATUS') {
    return `STATUS:${emuState.state},X:${emuState.x},Y:${emuState.y},MOTORS:${emuState.motorsEnabled ? 'ON' : 'OFF'}`;
  }
  if (cmd === 'LIMITS') {
    return `LIMITS:X=0..330,Y=0..300`;
  }
  if (cmd.startsWith('MOVE,')) {
    const parts = cmd.split(',');
    if (parts.length !== 3) {
      return `ERR:INVALID_FORMAT (${cmd})`;
    }
    const x = Number(parts[1]);
    const y = Number(parts[2]);

    if (Number.isNaN(x) || Number.isNaN(y)) {
      return `ERR:NAN_COORDINATES (${cmd})`;
    }
    if (x < 0 || x > 330 || y < 0 || y > 300) {
      return `ERR:OUT_OF_BOUNDS (X=${x} [0..330], Y=${y} [0..300])`;
    }
    if (emuState.state === 'PAUSED') {
      return 'ERR:BOARD_PAUSED';
    }

    emuState.x = x;
    emuState.y = y;
    return `OK:MOVED:${x},${y}`;
  }

  return `ERR:UNKNOWN_COMMAND (${cmd})`;
}

const wss = new WebSocketServer({ host: '0.0.0.0', port: WS_PORT });
console.log(`[Bridge] WebSocket сервер запущен на ws://0.0.0.0:${WS_PORT}`);
console.log(`[Bridge] Режим работы: ${IS_MOCK ? 'ЭМУЛЯТОР ARDUINO (--mock)' : `ФИЗИЧЕСКИЙ ПОРТ ${COM_PORT} (${BAUD_RATE} baud)`}`);

let serialPort = null;
let parser = null;

function broadcast(messageObj) {
  const payload = JSON.stringify(messageObj);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(payload);
    }
  });
}

function initSerial() {
  if (IS_MOCK) return;

  serialPort = new SerialPort({
    path: COM_PORT,
    baudRate: BAUD_RATE,
    autoOpen: false,
  });

  parser = serialPort.pipe(new ReadlineParser({ delimiter: '\n' }));

  serialPort.open((err) => {
    if (err) {
      console.error(`[Serial] Не удалось открыть ${COM_PORT}:`, err.message);
      broadcast({ type: 'error', message: `Ошибка открытия ${COM_PORT}: ${err.message}` });
      setTimeout(initSerial, 5000);
      return;
    }
    console.log(`[Serial] Подключено к ${COM_PORT} на скорости ${BAUD_RATE}`);
    broadcast({ type: 'status', status: 'connected', port: COM_PORT });
  });

  parser.on('data', (line) => {
    const trimmed = line.trim();
    console.log(`[Arduino RX <- ${COM_PORT}]: ${trimmed}`);
    broadcast({ type: 'rx', data: trimmed });
  });

  serialPort.on('close', () => {
    console.warn(`[Serial] Порт ${COM_PORT} закрыт. Переподключение через 5с...`);
    broadcast({ type: 'status', status: 'disconnected', message: `Порт ${COM_PORT} отключён` });
    setTimeout(initSerial, 5000);
  });

  serialPort.on('error', (err) => {
    console.error(`[Serial] Ошибка порта:`, err.message);
    broadcast({ type: 'error', message: err.message });
  });
}

initSerial();

wss.on('connection', (ws) => {
  console.log('[Bridge] Клиент (BlueStacks / App) подключился');
  const isReady = IS_MOCK || (serialPort && serialPort.isOpen);
  ws.send(JSON.stringify({
    type: 'status',
    status: isReady ? 'connected' : 'error',
    mode: IS_MOCK ? 'emulator' : 'com',
    port: IS_MOCK ? 'EMULATOR' : COM_PORT,
    message: isReady ? undefined : `Порт ${COM_PORT} не открыт на ПК`,
  }));

  ws.on('message', (raw) => {
    const cmd = raw.toString().trim();
    console.log(`[App TX -> Bridge]: ${cmd}`);

    if (IS_MOCK) {
      const reply = processEmulatorCommand(cmd);
      if (reply) {
        console.log(`[Emulator RX -> App]: ${reply}`);
        ws.send(JSON.stringify({ type: 'rx', data: reply }));
      }
      return;
    }

    if (!serialPort || !serialPort.isOpen) {
      ws.send(JSON.stringify({
        type: 'error',
        message: `Нет соединения с Arduino (${COM_PORT} закрыт)`,
      }));
      return;
    }

    serialPort.write(`${cmd}\n`, (err) => {
      if (err) {
        ws.send(JSON.stringify({
          type: 'error',
          message: `Ошибка отправки в ${COM_PORT}: ${err.message}`,
        }));
      }
    });
  });
});