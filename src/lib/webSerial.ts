import { SerialConfig, SerialLogMessage } from '../types';

export class SerialPortManager {
  private port: any = null;
  private reader: any = null;
  private writer: any = null;
  private readableStreamClosed: Promise<void> | null = null;
  private writableStreamClosed: Promise<void> | null = null;
  
  private isConnected: boolean = false;
  private isVirtual: boolean = false;
  private virtualIntervalId: any = null;

  private onDataReceivedCallback: ((data: string) => void) | null = null;
  private onLogCallback: ((msg: SerialLogMessage) => void) | null = null;
  private onStatusChangeCallback: ((connected: boolean, isVirtual: boolean) => void) | null = null;

  constructor() {}

  public isSupported(): boolean {
    return 'serial' in navigator;
  }

  public setCallbacks(
    onDataReceived: (data: string) => void,
    onLog: (msg: SerialLogMessage) => void,
    onStatusChange: (connected: boolean, isVirtual: boolean) => void
  ) {
    this.onDataReceivedCallback = onDataReceived;
    this.onLogCallback = onLog;
    this.onStatusChangeCallback = onStatusChange;
  }

  public async connect(config: SerialConfig): Promise<boolean> {
    if (!this.isSupported()) {
      this.log('SYS', 'Web Serial API tidak didukung di browser ini. Mengaktifkan Mode Serial Virtual.');
      return this.connectVirtual();
    }

    try {
      // Prompt user to select physical serial port
      this.port = await (navigator as any).serial.requestPort();
      
      await this.port.open({
        baudRate: config.baudRate,
        dataBits: config.dataBits || 8,
        stopBits: config.stopBits || 1,
        parity: config.parity || 'none',
        flowControl: config.flowControl || 'none',
      });

      this.isConnected = true;
      this.isVirtual = false;
      this.log('SYS', `Terhubung ke Hardware Serial Port pada ${config.baudRate} baud.`);
      
      if (this.onStatusChangeCallback) {
        this.onStatusChangeCallback(true, false);
      }

      this.startReading();
      return true;
    } catch (error: any) {
      if (error.name !== 'NotFoundError') {
        this.log('SYS', `Gagal menghubungkan serial port: ${error.message || error}`);
      } else {
        this.log('SYS', 'Pemilihan port dibatalkan oleh pengguna.');
      }
      return false;
    }
  }

  public connectVirtual(): boolean {
    this.disconnect();
    this.isConnected = true;
    this.isVirtual = true;
    
    this.log('SYS', 'Virtual Serial Bridge Diaktifkan. Mensimulasikan data dari Arduino.');

    if (this.onStatusChangeCallback) {
      this.onStatusChangeCallback(true, true);
    }

    return true;
  }

  private async startReading() {
    while (this.port && this.port.readable && this.isConnected && !this.isVirtual) {
      const textDecoder = new TextDecoderStream();
      this.readableStreamClosed = this.port.readable.pipeTo(textDecoder.writable);
      this.reader = textDecoder.readable.getReader();

      let buffer = '';

      try {
        while (true) {
          const { value, done } = await this.reader.read();
          if (done) {
            this.reader.releaseLock();
            break;
          }
          if (value) {
            buffer += value;
            let lines = buffer.split(/\r?\n/);
            buffer = lines.pop() || ''; // Keep partial line in buffer

            for (const line of lines) {
              const trimmed = line.trim();
              if (trimmed) {
                this.log('RX', trimmed);
                if (this.onDataReceivedCallback) {
                  this.onDataReceivedCallback(trimmed);
                }
              }
            }
          }
        }
      } catch (error: any) {
        this.log('SYS', `Error membaca data serial: ${error.message || error}`);
      } finally {
        if (this.reader) {
          this.reader.releaseLock();
        }
      }
    }
  }

  public async send(data: string, ending: 'LF' | 'CRLF' | 'CR' | 'NONE' = 'LF') {
    if (!this.isConnected) {
      this.log('SYS', 'Gagal mengirim: Port serial belum terhubung.');
      return;
    }

    let suffix = '\n';
    if (ending === 'CRLF') suffix = '\r\n';
    else if (ending === 'CR') suffix = '\r';
    else if (ending === 'NONE') suffix = '';

    const payload = data + suffix;

    if (this.isVirtual) {
      this.log('TX', data);
      // Respond or simulate response if needed
      return;
    }

    if (this.port && this.port.writable) {
      try {
        const textEncoder = new TextEncoderStream();
        this.writableStreamClosed = textEncoder.readable.pipeTo(this.port.writable);
        const writer = textEncoder.writable.getWriter();
        await writer.write(payload);
        writer.close();
        await this.writableStreamClosed;
        this.log('TX', data);
      } catch (err: any) {
        this.log('SYS', `Gagal mengirim data: ${err.message || err}`);
      }
    }
  }

  // Simulate an incoming data packet from Arduino to the app
  public simulateIncoming(data: string) {
    this.log('RX', data);
    if (this.onDataReceivedCallback) {
      this.onDataReceivedCallback(data);
    }
  }

  public async disconnect() {
    if (this.virtualIntervalId) {
      clearInterval(this.virtualIntervalId);
      this.virtualIntervalId = null;
    }

    if (this.reader) {
      try {
        await this.reader.cancel();
      } catch (_) {}
      this.reader = null;
    }

    if (this.port) {
      try {
        await this.port.close();
      } catch (_) {}
      this.port = null;
    }

    this.isConnected = false;
    this.isVirtual = false;

    this.log('SYS', 'Port serial telah terputus.');

    if (this.onStatusChangeCallback) {
      this.onStatusChangeCallback(false, false);
    }
  }

  public getIsConnected() {
    return this.isConnected;
  }

  public getIsVirtual() {
    return this.isVirtual;
  }

  private log(direction: 'RX' | 'TX' | 'SYS', data: string) {
    if (this.onLogCallback) {
      const now = new Date();
      const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}.${now.getMilliseconds().toString().padStart(3, '0')}`;
      
      // Calculate Hex string representation
      const hexStr = Array.from(new TextEncoder().encode(data))
        .map(b => b.toString(16).padStart(2, '0').toUpperCase())
        .join(' ');

      this.onLogCallback({
        id: Math.random().toString(36).substring(2, 9),
        timestamp: timeStr,
        direction,
        data,
        hex: hexStr
      });
    }
  }
}

export const serialManager = new SerialPortManager();
