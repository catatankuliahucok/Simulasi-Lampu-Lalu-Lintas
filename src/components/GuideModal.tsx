import React from 'react';
import { X, Usb, Cpu, Zap, ShieldCheck, Terminal, HelpCircle } from 'lucide-react';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuideModal: React.FC<GuideModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-slate-100">Panduan Interaksi Serial Port & Simulasi 3D</h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-300 leading-relaxed">
          
          {/* Section 1 */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <h3 className="font-bold text-slate-100 text-sm mb-2 flex items-center gap-2">
              <Usb className="w-4 h-4 text-cyan-400" /> 1. Menghubungkan Hardware Asli (Arduino / ESP32)
            </h3>
            <ol className="list-decimal pl-5 space-y-1.5 text-slate-300">
              <li>Colokkan board Arduino atau microcontroller USB-Serial ke komputer Anda.</li>
              <li>Klik tombol <strong>"Kode Arduino C++"</strong> di kanan atas, salin sketsa dan upload menggunakan Arduino IDE.</li>
              <li>Kembali ke aplikasi web ini, pilih Baud Rate yang sesuai (default: <strong>9600 Baud</strong> untuk Arduino, <strong>115200</strong> untuk ESP32).</li>
              <li>Klik tombol <strong>"Connect Hardware Port"</strong> dan pilih port serial USB yang terdeteksi di browser Chrome/Edge.</li>
            </ol>
          </div>

          {/* Section 2 */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <h3 className="font-bold text-slate-100 text-sm mb-2 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" /> 2. Protokol Perintah Serial Port
            </h3>
            <p className="mb-2 text-slate-400">
              Aplikasi ini mendukung dua arah komunikasi (Bidirectional Serial Protocol):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                <span className="text-emerald-400 font-bold block mb-1">Menerima (RX dari Arduino):</span>
                <ul className="space-y-1 text-[11px] text-emerald-200">
                  <li><code className="text-cyan-300 font-bold">STATE:RED</code> - Ubah 3D ke Lampu Merah</li>
                  <li><code className="text-cyan-300 font-bold">STATE:YELLOW</code> - Ubah 3D ke Lampu Kuning</li>
                  <li><code className="text-cyan-300 font-bold">STATE:GREEN</code> - Ubah 3D ke Lampu Hijau</li>
                  <li><code className="text-cyan-300 font-bold">PED_BTN</code> - Sinyal Tombol Penyeberang</li>
                </ul>
              </div>

              <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                <span className="text-cyan-400 font-bold block mb-1">Mengirim (TX ke Arduino):</span>
                <ul className="space-y-1 text-[11px] text-cyan-200">
                  <li><code className="text-emerald-300 font-bold">RED / Y / G</code> - Perintah saklar LED</li>
                  <li><code className="text-emerald-300 font-bold">PED_WALK</code> - Nyalakan LED Penyeberang</li>
                  <li><code className="text-emerald-300 font-bold">GET_STATUS</code> - Minta status hardware</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Section 3 */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <h3 className="font-bold text-slate-100 text-sm mb-2 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" /> 3. Mode Serial Virtual (Tanpa Hardware)
            </h3>
            <p>
              Jika Anda tidak memiliki hardware Arduino fisik saat ini, klik tombol <strong>"Serial Virtual"</strong>. Aplikasi akan mengaktifkan simpul virtual di mana Anda dapat menguji transmisi data, tombol simulator RX, dan siklus otomatis secara penuh.
            </p>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-800 bg-slate-950 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs transition-all shadow-md"
          >
            Saya Mengerti
          </button>
        </div>

      </div>
    </div>
  );
};
