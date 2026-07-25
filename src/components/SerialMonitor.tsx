import React, { useState, useRef, useEffect } from 'react';
import { SerialConfig, SerialLogMessage } from '../types';
import { serialManager } from '../lib/webSerial';
import { 
  Terminal, 
  Usb, 
  Send, 
  Trash2, 
  Copy, 
  Check, 
  Wifi, 
  WifiOff, 
  Sliders, 
  Code2, 
  Zap,
  ArrowDownCircle,
  ArrowUpCircle
} from 'lucide-react';

interface SerialMonitorProps {
  logs: SerialLogMessage[];
  setLogs: React.Dispatch<React.SetStateAction<SerialLogMessage[]>>;
  isSerialConnected: boolean;
  isSerialVirtual: boolean;
  onOpenArduinoModal: () => void;
}

export const SerialMonitor: React.FC<SerialMonitorProps> = ({
  logs,
  setLogs,
  isSerialConnected,
  isSerialVirtual,
  onOpenArduinoModal,
}) => {
  const [inputData, setInputData] = useState('');
  const [config, setConfig] = useState<SerialConfig>({
    baudRate: 9600,
    dataBits: 8,
    stopBits: 1,
    parity: 'none',
    flowControl: 'none',
    lineEnding: 'LF',
  });

  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showHex, setShowHex] = useState(false);
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll log output
  useEffect(() => {
    if (autoScroll && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const handleConnectHardware = async () => {
    await serialManager.connect(config);
  };

  const handleConnectVirtual = () => {
    serialManager.connectVirtual();
  };

  const handleDisconnect = async () => {
    await serialManager.disconnect();
  };

  const handleSend = () => {
    if (!inputData.trim()) return;
    serialManager.send(inputData, config.lineEnding);
    setInputData('');
  };

  const handleQuickCommand = (cmd: string) => {
    serialManager.send(cmd, config.lineEnding);
  };

  const handleSimulateIncoming = (data: string) => {
    serialManager.simulateIncoming(data);
  };

  const handleClear = () => {
    setLogs([]);
  };

  const handleCopyLogs = () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.direction}] ${l.data}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-4 shadow-2xl flex flex-col gap-4 text-slate-200 h-full">
      
      {/* Header & Connection Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-bold tracking-wide uppercase text-slate-100">
            Terminal Serial Port (Hardware / Virtual)
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {/* Baud Rate Selector */}
          <select
            value={config.baudRate}
            disabled={isSerialConnected}
            onChange={(e) => setConfig({ ...config, baudRate: parseInt(e.target.value) })}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-cyan-300 focus:outline-none focus:border-cyan-500 disabled:opacity-50"
          >
            <option value="4800">4800 Baud</option>
            <option value="9600">9600 Baud (Arduino Standard)</option>
            <option value="19200">19200 Baud</option>
            <option value="38400">38400 Baud</option>
            <option value="57600">57600 Baud</option>
            <option value="115200">115200 Baud (ESP32 High-Speed)</option>
          </select>

          {/* Connection Toggle Buttons */}
          {!isSerialConnected ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleConnectHardware}
                className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-cyan-950"
              >
                <Usb className="w-4 h-4" /> Connect Hardware Port
              </button>

              <button
                onClick={handleConnectVirtual}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <Wifi className="w-3.5 h-3.5 text-emerald-400" /> Serial Virtual
              </button>
            </div>
          ) : (
            <button
              onClick={handleDisconnect}
              className="px-3 py-1.5 rounded-xl bg-red-600/20 border border-red-500/60 hover:bg-red-600/30 text-red-300 text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <WifiOff className="w-3.5 h-3.5" /> Putuskan Port
            </button>
          )}

          <button
            onClick={onOpenArduinoModal}
            className="p-1.5 rounded-lg bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 hover:bg-emerald-900 text-xs font-medium flex items-center gap-1.5 transition-all"
            title="Lihat Kode Arduino C++"
          >
            <Code2 className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Kode Arduino C++</span>
          </button>
        </div>
      </div>

      {/* Connection Status Badge Bar */}
      <div className="flex items-center justify-between text-xs font-mono bg-slate-950/60 px-3 py-2 rounded-xl border border-slate-800">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${isSerialConnected ? (isSerialVirtual ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400 animate-pulse') : 'bg-slate-600'}`} />
          <span className="text-slate-300">
            {isSerialConnected
              ? isSerialVirtual
                ? 'Mode Virtual Active (Bridge Sinyal)'
                : `Terhubung ke Device USB Serial (${config.baudRate} 8N1)`
              : 'Port Disconnected'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1 cursor-pointer text-slate-400 hover:text-slate-200">
            <input
              type="checkbox"
              checked={showHex}
              onChange={(e) => setShowHex(e.target.checked)}
              className="accent-cyan-500 rounded"
            />
            Hex View
          </label>
          <label className="flex items-center gap-1 cursor-pointer text-slate-400 hover:text-slate-200">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
              className="accent-cyan-500 rounded"
            />
            Autoscroll
          </label>
        </div>
      </div>

      {/* Log Output Display Area */}
      <div
        ref={logContainerRef}
        className="bg-black/90 rounded-xl p-3 border border-slate-800 font-mono text-xs overflow-y-auto h-64 flex flex-col gap-1.5 shadow-inner"
      >
        {logs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-slate-600 italic">
            Belum ada komunikasi serial. Silakan hubungkan serial port atau kirim perintah.
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex items-start gap-2 leading-relaxed">
              <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
              
              {log.direction === 'RX' && (
                <span className="px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/60 font-bold shrink-0 flex items-center gap-1">
                  <ArrowDownCircle className="w-3 h-3 text-emerald-400" /> RX
                </span>
              )}
              {log.direction === 'TX' && (
                <span className="px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/60 font-bold shrink-0 flex items-center gap-1">
                  <ArrowUpCircle className="w-3 h-3 text-cyan-400" /> TX
                </span>
              )}
              {log.direction === 'SYS' && (
                <span className="px-1.5 py-0.2 rounded bg-slate-800 text-amber-300 font-bold shrink-0">
                  SYS
                </span>
              )}

              <span className={`break-all ${log.direction === 'RX' ? 'text-emerald-300 font-medium' : log.direction === 'TX' ? 'text-cyan-200 font-medium' : 'text-slate-400'}`}>
                {log.data}
                {showHex && log.hex && (
                  <span className="ml-2 text-slate-500 text-[10px]">({log.hex})</span>
                )}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Terminal Tools & Quick Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-slate-400 font-semibold mr-1">Quick TX:</span>
          {['RED', 'YELLOW', 'GREEN', 'PED_WALK', 'GET_STATUS'].map((cmd) => (
            <button
              key={cmd}
              onClick={() => handleQuickCommand(cmd)}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono border border-slate-700 hover:border-cyan-500/50 transition-all"
            >
              {cmd}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyLogs}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 flex items-center gap-1 transition-all"
            title="Salin Log Serial"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>Salin</span>
          </button>
          <button
            onClick={handleClear}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-red-400 border border-slate-700 flex items-center gap-1 transition-all"
            title="Bersihkan Log"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Virtual Arduino Input Simulator (triggers simulated incoming hardware signals) */}
      <div className="bg-amber-950/20 border border-amber-800/40 rounded-xl p-2.5 flex items-center justify-between gap-2 text-xs">
        <span className="text-amber-300 font-semibold flex items-center gap-1 shrink-0">
          <Zap className="w-3.5 h-3.5" /> Simulator RX Arduino:
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => handleSimulateIncoming('STATE:RED')}
            className="px-2 py-1 rounded bg-red-950/80 border border-red-800 text-red-300 hover:bg-red-900 font-mono"
          >
            + RX STATE:RED
          </button>
          <button
            onClick={() => handleSimulateIncoming('STATE:YELLOW')}
            className="px-2 py-1 rounded bg-amber-950/80 border border-amber-800 text-amber-300 hover:bg-amber-900 font-mono"
          >
            + RX STATE:YELLOW
          </button>
          <button
            onClick={() => handleSimulateIncoming('STATE:GREEN')}
            className="px-2 py-1 rounded bg-emerald-950/80 border border-emerald-800 text-emerald-300 hover:bg-emerald-900 font-mono"
          >
            + RX STATE:GREEN
          </button>
          <button
            onClick={() => handleSimulateIncoming('PED_BTN')}
            className="px-2 py-1 rounded bg-indigo-950/80 border border-indigo-800 text-indigo-300 hover:bg-indigo-900 font-mono"
          >
            + RX PED_BTN
          </button>
        </div>
      </div>

      {/* Command Send Box */}
      <div className="flex items-center gap-2">
        <select
          value={config.lineEnding}
          onChange={(e) => setConfig({ ...config, lineEnding: e.target.value as any })}
          className="bg-slate-800 border border-slate-700 rounded-xl px-2.5 py-2 text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-500 shrink-0"
        >
          <option value="LF">LF (\n)</option>
          <option value="CRLF">CRLF (\r\n)</option>
          <option value="CR">CR (\r)</option>
          <option value="NONE">Tanpa Akhiran</option>
        </select>

        <input
          type="text"
          value={inputData}
          onChange={(e) => setInputData(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ketik perintah serial (misal: RED, GREEN, PED_WALK)..."
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-500 placeholder-slate-600"
        />

        <button
          onClick={handleSend}
          className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-cyan-950"
        >
          <Send className="w-3.5 h-3.5" /> Kirim
        </button>
      </div>

    </div>
  );
};
