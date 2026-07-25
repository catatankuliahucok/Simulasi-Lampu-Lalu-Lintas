import React, { useState } from 'react';
import { ARDUINO_BASIC_SKETCH, ARDUINO_CONTROLLER_MASTER_SKETCH } from '../lib/arduinoCode';
import { X, Copy, Check, Download, Cpu, BookOpen } from 'lucide-react';

interface ArduinoCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArduinoCodeModal: React.FC<ArduinoCodeModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'basic' | 'master'>('basic');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentCode = activeTab === 'basic' ? ARDUINO_BASIC_SKETCH : ARDUINO_CONTROLLER_MASTER_SKETCH;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([currentCode], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = activeTab === 'basic' ? 'TrafficLight_Slave.ino' : 'TrafficLight_Master.ino';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="text-base font-bold text-slate-100">Kode C++ Arduino IDE (Serial Port Interface)</h2>
              <p className="text-xs text-slate-400">Upload kode ini ke board Arduino Uno/Nano/ESP32 untuk terhubung langsung</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-6 pt-3 bg-slate-950/60 border-b border-slate-800 flex items-center gap-4">
          <button
            onClick={() => setActiveTab('basic')}
            className={`pb-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'basic'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Sketsa 1: Arduino Slave (Menerima Perintah & Tombol Pushbutton)
          </button>

          <button
            onClick={() => setActiveTab('master')}
            className={`pb-3 text-xs font-semibold border-b-2 flex items-center gap-1.5 transition-all ${
              activeTab === 'master'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Sketsa 2: Arduino Master Kontroler (Timer Otomatis & Serial Push)
          </button>
        </div>

        {/* Code Content View */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-950/90 font-mono text-xs">
          <pre className="text-emerald-300 leading-relaxed whitespace-pre-wrap">{currentCode}</pre>
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>Baud Rate: <strong className="text-cyan-300 font-mono">{activeTab === 'basic' ? '9600' : '115200'}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all border border-slate-700"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Tersalin!' : 'Salin Kode'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-emerald-950"
            >
              <Download className="w-4 h-4" />
              <span>Unduh File .ino</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
