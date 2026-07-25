import React from 'react';
import { CameraPreset, LightState, OperatingMode, PedestrianState, TrafficTimers, VehicleType } from '../types';
import { 
  RefreshCw, 
  Sun, 
  Moon, 
  Car, 
  UserCheck, 
  Clock, 
  Sliders, 
  Camera, 
  Cpu, 
  Zap,
  Bus,
  Truck,
  Siren,
  Bike,
  Trash2,
  Activity
} from 'lucide-react';

interface ControlPanelProps {
  mode: OperatingMode;
  setMode: (mode: OperatingMode) => void;
  lightState: LightState;
  pedestrianState: PedestrianState;
  timers: TrafficTimers;
  setTimers: React.Dispatch<React.SetStateAction<TrafficTimers>>;
  onManualStateChange: (state: LightState) => void;
  onPedestrianRequest: () => void;
  onSpawnVehicle: (type?: VehicleType) => void;
  onSpawnConvoy: () => void;
  onResetTraffic: () => void;
  autoTrafficActive: boolean;
  setAutoTrafficActive: (active: boolean) => void;
  isNight: boolean;
  setIsNight: (night: boolean) => void;
  cameraPreset: CameraPreset;
  setCameraPreset: (preset: CameraPreset) => void;
  isSerialConnected: boolean;
  isSerialVirtual: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  mode,
  setMode,
  lightState,
  pedestrianState,
  timers,
  setTimers,
  onManualStateChange,
  onPedestrianRequest,
  onSpawnVehicle,
  onSpawnConvoy,
  onResetTraffic,
  autoTrafficActive,
  setAutoTrafficActive,
  isNight,
  setIsNight,
  cameraPreset,
  setCameraPreset,
}) => {
  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl backdrop-blur-lg flex flex-col gap-6 text-slate-200">
      
      {/* 1. Mode Selector */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Cpu className="w-4 h-4 text-cyan-400" /> Mode Operasi Lalu Lintas
          </label>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/50">
            {mode.replace('_', ' ')}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setMode('AUTO_CYCLE')}
            className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              mode === 'AUTO_CYCLE'
                ? 'bg-cyan-600/20 border-cyan-500 text-cyan-300 shadow-lg shadow-cyan-950'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${mode === 'AUTO_CYCLE' ? 'animate-spin' : ''}`} />
            Siklus Otomatis
          </button>

          <button
            onClick={() => setMode('MANUAL')}
            className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              mode === 'MANUAL'
                ? 'bg-amber-600/20 border-amber-500 text-amber-300 shadow-lg shadow-amber-950'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            Kontrol Manual
          </button>

          <button
            onClick={() => setMode('RUSH_HOUR')}
            className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              mode === 'RUSH_HOUR'
                ? 'bg-purple-600/20 border-purple-500 text-purple-300 shadow-lg shadow-purple-950'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-purple-400" />
            Jam Padat (Rush Hour)
          </button>

          <button
            onClick={() => setMode('NIGHT_CAUTION')}
            className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              mode === 'NIGHT_CAUTION'
                ? 'bg-yellow-600/20 border-yellow-500 text-yellow-300 shadow-lg shadow-yellow-950'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Moon className="w-3.5 h-3.5 text-yellow-400" />
            Kuning Hati-Hati
          </button>

          <button
            onClick={() => setMode('SERIAL_SLAVE')}
            className={`col-span-2 p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              mode === 'SERIAL_SLAVE'
                ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 shadow-lg shadow-emerald-950'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Cpu className="w-4 h-4 text-emerald-400" />
            Diberdayakan oleh Serial Arduino (Hardware Master)
          </button>
        </div>
      </div>

      {/* 2. Manual Signal Override Controls */}
      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 block">
          Saklar Lampu Manual
        </label>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onManualStateChange('RED')}
            className={`py-2.5 rounded-xl border font-bold text-xs flex flex-col items-center gap-1 transition-all ${
              lightState === 'RED'
                ? 'bg-red-500 text-white border-red-400 shadow-lg shadow-red-900/50 scale-[1.02]'
                : 'bg-slate-800/80 border-slate-700 text-red-400 hover:bg-red-950/30'
            }`}
          >
            <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
            MERAH
          </button>

          <button
            onClick={() => onManualStateChange('YELLOW')}
            className={`py-2.5 rounded-xl border font-bold text-xs flex flex-col items-center gap-1 transition-all ${
              lightState === 'YELLOW' || lightState === 'FLASHING_YELLOW'
                ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-lg shadow-amber-900/50 scale-[1.02]'
                : 'bg-slate-800/80 border-slate-700 text-amber-400 hover:bg-amber-950/30'
            }`}
          >
            <span className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
            KUNING
          </button>

          <button
            onClick={() => onManualStateChange('GREEN')}
            className={`py-2.5 rounded-xl border font-bold text-xs flex flex-col items-center gap-1 transition-all ${
              lightState === 'GREEN'
                ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-lg shadow-emerald-900/50 scale-[1.02]'
                : 'bg-slate-800/80 border-slate-700 text-emerald-400 hover:bg-emerald-950/30'
            }`}
          >
            <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            HIJAU
          </button>
        </div>
      </div>

      {/* 3. SIMULASI MOBIL & JALAN RAYA */}
      <div className="space-y-3 bg-slate-950/70 border border-slate-800/80 p-3.5 rounded-2xl">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
            <Activity className="w-4 h-4" /> Simulasi Mobil Jalan Raya
          </label>
          <button
            onClick={() => setAutoTrafficActive(!autoTrafficActive)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition-all border ${
              autoTrafficActive
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60'
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}
          >
            {autoTrafficActive ? '● Otomatis ON' : '○ Otomatis OFF'}
          </button>
        </div>

        {/* Vehicle Spawn Palette */}
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => onSpawnVehicle('sedan')}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5"
          >
            <Car className="w-3.5 h-3.5 text-blue-400" />
            Mobil Sedan
          </button>

          <button
            onClick={() => onSpawnVehicle('bus')}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5"
          >
            <Bus className="w-3.5 h-3.5 text-amber-400" />
            Bus Kota
          </button>

          <button
            onClick={() => onSpawnVehicle('truck')}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5"
          >
            <Truck className="w-3.5 h-3.5 text-slate-400" />
            Truk Kontainer
          </button>

          <button
            onClick={() => onSpawnVehicle('police')}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5"
          >
            <Siren className="w-3.5 h-3.5 text-cyan-400" />
            Mobil Polisi
          </button>

          <button
            onClick={() => onSpawnVehicle('ambulance')}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5"
          >
            <Siren className="w-3.5 h-3.5 text-red-400" />
            Ambulans
          </button>

          <button
            onClick={() => onSpawnVehicle('motorcycle')}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-1.5"
          >
            <Bike className="w-3.5 h-3.5 text-emerald-400" />
            Sepeda Motor
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={onSpawnConvoy}
            className="p-2 rounded-xl bg-cyan-600/20 border border-cyan-500/60 hover:bg-cyan-600/30 text-cyan-200 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            Konvoi Padat (Rush)
          </button>

          <button
            onClick={onResetTraffic}
            className="p-2 rounded-xl bg-red-600/20 border border-red-500/60 hover:bg-red-600/30 text-red-200 text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5 text-red-400" />
            Kosongkan Jalan
          </button>
        </div>
      </div>

      {/* 4. Interactive Triggers (Pedestrian Request) */}
      <div>
        <button
          onClick={onPedestrianRequest}
          className="w-full p-3 rounded-xl bg-indigo-600/20 border border-indigo-500/60 hover:bg-indigo-600/30 text-indigo-200 text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md"
        >
          <UserCheck className="w-4 h-4 text-indigo-400" />
          Minta Penyeberangan Pejalan Kaki
        </button>
      </div>

      {/* 5. Timer Settings */}
      {mode === 'AUTO_CYCLE' && (
        <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-3.5 space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" /> Durasi Timer Siklus (Detik)
          </label>
          
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-red-400 font-mono text-[11px] block mb-1">Merah</span>
              <input
                type="number"
                min="3"
                max="60"
                value={timers.redDuration}
                onChange={(e) => setTimers((prev) => ({ ...prev, redDuration: parseInt(e.target.value) || 5 }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-1.5 text-center font-mono text-slate-100 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <span className="text-amber-400 font-mono text-[11px] block mb-1">Kuning</span>
              <input
                type="number"
                min="1"
                max="10"
                value={timers.yellowDuration}
                onChange={(e) => setTimers((prev) => ({ ...prev, yellowDuration: parseInt(e.target.value) || 2 }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-1.5 text-center font-mono text-slate-100 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <span className="text-emerald-400 font-mono text-[11px] block mb-1">Hijau</span>
              <input
                type="number"
                min="3"
                max="60"
                value={timers.greenDuration}
                onChange={(e) => setTimers((prev) => ({ ...prev, greenDuration: parseInt(e.target.value) || 5 }))}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-1.5 text-center font-mono text-slate-100 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* 6. Camera & Atmosphere Quick Toggles */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-800">
        <div className="flex items-center gap-1">
          <Camera className="w-3.5 h-3.5 text-slate-400 mr-1" />
          <select
            value={cameraPreset}
            onChange={(e) => setCameraPreset(e.target.value as CameraPreset)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-medium"
          >
            <option value="ORBIT">Kamera Orbit 3D</option>
            <option value="TOP_DOWN">Pandangan Atas (Top-Down)</option>
            <option value="DRIVER">Pandangan Pengemudi</option>
            <option value="PEDESTRIAN">Pandangan Penyeberang</option>
            <option value="SIGNAL_CLOSEUP">Zoom Lampu Lalu Lintas</option>
          </select>
        </div>

        <button
          onClick={() => setIsNight(!isNight)}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs flex items-center gap-1.5 transition-all"
        >
          {isNight ? <Moon className="w-3.5 h-3.5 text-amber-300" /> : <Sun className="w-3.5 h-3.5 text-amber-400" />}
          <span>{isNight ? 'Malam' : 'Siang'}</span>
        </button>
      </div>

    </div>
  );
};

