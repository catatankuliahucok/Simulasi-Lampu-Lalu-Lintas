import React from 'react';
import { TrafficCone, Usb, Cpu, HelpCircle, Code2 } from 'lucide-react';

interface HeaderProps {
  isSerialConnected: boolean;
  isSerialVirtual: boolean;
  onOpenArduinoModal: () => void;
  onToggleGuide: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  isSerialConnected,
  isSerialVirtual,
  onOpenArduinoModal,
  onToggleGuide,
}) => {
  return (
    <header className="bg-slate-900/80 border-b border-slate-800 backdrop-blur-xl sticky top-0 z-40 px-4 py-3 shadow-xl">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        
        {/* Brand & Title */}
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-amber-500 via-emerald-500 to-cyan-500 text-slate-950 shadow-lg shadow-cyan-950">
            <TrafficCone className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-slate-100 tracking-tight flex items-center gap-2">
              Simulasi Lampu Lalu Lintas 3D
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800">
                BabylonJS & Serial Port
              </span>
            </h1>
            <p className="text-xs text-slate-400">
              Interaksi 3D Real-time dengan Web Serial API (Arduino, ESP32, USB Serial)
            </p>
          </div>
        </div>

        {/* Action Buttons & Status */}
        <div className="flex items-center gap-2.5">
          {/* Status Badge */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono">
            <Usb className={`w-4 h-4 ${isSerialConnected ? 'text-emerald-400' : 'text-slate-500'}`} />
            <span className={isSerialConnected ? 'text-emerald-300 font-semibold' : 'text-slate-400'}>
              {isSerialConnected ? (isSerialVirtual ? 'Virtual Serial Active' : 'Hardware Connected') : 'Hardware Offline'}
            </span>
          </div>

          <button
            onClick={onOpenArduinoModal}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-950"
          >
            <Code2 className="w-4 h-4" />
            <span>Sketsa Arduino C++</span>
          </button>

          <button
            onClick={onToggleGuide}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-all"
            title="Panduan Penggunaan"
          >
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline">Panduan</span>
          </button>
        </div>

      </div>
    </header>
  );
};
